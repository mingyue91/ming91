---
title: "容器起不来怎么查：一套可复用的排障路径"
description: "从退出码到日志、从配置到网络，按固定顺序定位容器故障，不用靠猜"
date: 2026-11-30T09:20:00+08:00
slug: docker-troubleshooting
categories: ["容器技术"]
tags: ["排障", "调试", "日志"]
draft: false
series: ["Docker从入门到实战"]
series_weight: 16
docs:
  - title: "docker container logs"
    url: "https://docs.docker.com/reference/cli/docker/container/logs/"
    desc: "--tail / --since / --timestamps 等日志查看选项"
  - title: "docker container inspect"
    url: "https://docs.docker.com/reference/cli/docker/container/inspect/"
    desc: "用 --format 提取状态、退出码、环境变量、挂载与网络信息"
  - title: "docker container exec"
    url: "https://docs.docker.com/reference/cli/docker/container/exec/"
    desc: "在运行中的容器里执行命令，支持选用户与工作目录"
  - title: "Logging drivers"
    url: "https://docs.docker.com/engine/logging/"
    desc: "日志驱动的工作方式，解释为什么有时 docker logs 是空的"
---

## 排障最怕的是"随便试"

容器起不来时，最常见的反应是：改改参数再 `docker run` 一次、换个镜像再试、删了重建……折腾半小时，还是不知道问题在哪。

其实容器故障的排查是可以有**固定顺序**的。因为容器从"启动"到"可用"只有几个环节会出问题，按顺序过一遍，基本不会漏：

```
① 容器活着吗？      → docker ps -a、退出码
② 为什么死的？      → docker logs
③ 里面到底什么样？  → docker exec / 覆盖入口
④ 配置对不对？      → docker inspect
⑤ 外面能连上吗？    → 端口、网络、监听地址
⑥ 是不是被资源杀了？ → OOM、磁盘
```

下面按这个顺序走。

## ① 先看状态和退出码

```bash
docker ps -a
```

```
CONTAINER ID   IMAGE         STATUS                     NAMES
a1b2c3d4e5f6   myapp:1.0     Exited (1) 2 minutes ago   app
f6e5d4c3b2a1   nginx:alpine  Up 3 hours                 web
7a8b9c0d1e2f   myapp:1.0     Restarting (1) 5 seconds ago  app2
```

`STATUS` 里括号中的数字就是**退出码**，它比日志更早给出方向：

| 退出码 | 含义 | 常见原因 |
|---|---|---|
| `0` | 正常退出 | 一次性任务跑完了、主进程本来就会退出 |
| `1` | 应用级错误 | 代码抛异常、配置文件读不到、连不上数据库 |
| `125` | **Docker 自己出错** | `docker run` 参数写错了，容器根本没建起来 |
| `126` | 命令不可执行 | 脚本没有 `+x` 权限、shebang 路径不对 |
| `127` | 命令不存在 | `CMD` 写的可执行文件不在 PATH 里 |
| `137` | 被 SIGKILL 杀掉（128+9） | **八成是 OOM**，或 `docker stop` 超时被强杀 |
| `139` | 段错误（128+11） | 原生库崩溃、架构不匹配（x86 镜像跑在 arm 上） |
| `143` | 收到 SIGTERM（128+15） | `docker stop` 正常终止，通常不算故障 |

`Restarting` 状态要特别注意：说明容器起来了又挂、挂了又被 `restart` 策略拉起，在死循环。

拿到退出码后，能省掉一大半盲目猜测：

- `125` → 别再翻日志了，是命令本身写错，去看 `docker run` 的参数
- `127` → 检查 `CMD` 和镜像里有没有这个可执行文件
- `137` → 直接跳去第 ⑥ 步查内存

## ② 看日志

```bash
docker logs app                # 全部日志
docker logs --tail 100 app     # 最后 100 行
docker logs -f app             # 持续跟踪（类似 tail -f）
docker logs --since 10m app    # 最近 10 分钟
docker logs --timestamps app   # 带时间戳，排查时序问题必加
```

### 日志是空的怎么办

`docker logs` 只能看到容器主进程输出到 **stdout / stderr** 的内容。日志为空通常有三种原因：

1. **进程根本没启动**——比如 `CMD` 里的命令找不到，此时退出码往往是 127。改用第 ③ 步。
2. **应用把日志写进了文件**——比如写到 `/var/log/app.log`。`docker logs` 抓不到，得 `exec` 进去看。
3. **日志驱动不是默认的 `json-file`**——被配成了 `none` 之类的驱动。用 `docker inspect app --format '{{.HostConfig.LogConfig.Type}}'` 确认。

### 一个反直觉的事实

很多应用默认把日志写文件，在容器里这是反模式——文件日志会撑爆可写层，且 `docker logs` 看不见。容器里应该**输出到 stdout**，由 Docker 收集。排查时如果发现日志文件越写越大，那本身就是个待修的问题。

## ③ 进容器看现场

容器还活着：

```bash
docker exec -it app sh
```

常见参数：

| 参数 | 作用 |
|---|---|
| `-i` | 保持标准输入，不加就没法交互 |
| `-t` | 分配伪终端，不加就没法正常显示提示符 |
| `-u root` | 以指定用户进入（默认镜像的 `USER`） |
| `-w /app` | 指定工作目录 |

### 容器起不来，exec 也进不去

`docker exec` 只能进**运行中**的容器。容器已经退出时，用覆盖入口的方式起一个临时 shell：

```bash
docker run --rm -it --entrypoint sh myapp:1.0
```

这会绕过镜像原本的 `CMD`/`ENTRYPOINT`，直接给你一个 shell，用来确认文件在不在、权限对不对：

```bash
ls -l /app
whoami
cat /app/config.yml
```

### 镜像里连 sh 都没有

用 `scratch`、distroless 或精简 alpine 构建的镜像可能没有 shell，`--entrypoint sh` 会报 `executable file not found`。这时有两个办法：

```bash
# 办法一：把调试工具作为容器挂进同一个进程命名空间
docker run --rm -it \
  --pid=container:app \
  --network=container:app \
  --cap-add SYS_PTRACE \
  nicolaka/netshoot

# 办法二：Docker Desktop 的 docker debug（需要该功能可用）
docker debug app
```

netshoot 那套工具集很适合排网络问题——里面 `curl`、`dig`、`tcpdump`、`ss` 都有。

## ④ 检查配置

很多"起不来"其实是环境变量、命令、挂载写错了。`docker inspect` 一次看全：

```bash
# 环境变量
docker inspect app --format '{{range .Config.Env}}{{println .}}{{end}}'

# 实际执行的命令与入口
docker inspect app --format 'ENTRYPOINT={{json .Config.Entrypoint}} CMD={{json .Config.Cmd}}'

# 挂载
docker inspect app --format '{{range .Mounts}}{{.Type}} {{.Source}} -> {{.Destination}} (rw={{.RW}}){{println}}{{end}}'

# 状态与退出码
docker inspect app --format 'Status={{.State.Status}} ExitCode={{.State.ExitCode}} OOMKilled={{.State.OOMKilled}} Restarts={{.RestartCount}}'

# 网络
docker inspect app --format '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} ip={{$v.IPAddress}}{{println}}{{end}}'
```

几个高频配置错误：

| 现象 | 检查点 |
|---|---|
| 环境变量没生效 | `--env-file` 文件里有空行/注释写错；`-e` 用了单引号但值里需要展开 |
| 路径找不到 | 镜像 `WORKDIR` 和你以为的不一样，`pwd` 确认一下 |
| 挂载目录是空的 | 绑定挂载把镜像里的内容**整个覆盖**了——宿主机目录空，容器里就空 |
| 权限被拒 | 容器内 `USER` 不是 root，写宿主机挂载目录时没权限（注意 UID 映射） |

最后那条特别隐蔽：镜像里 `USER app`（uid 1000），宿主机目录属于 root，写不进去，报 `permission denied`。解决办法是宿主机 `chown 1000:1000` 该目录，或容器里指定 `user:`。

## ⑤ 网络与端口

容器起来了、日志正常，但访问不到——问题通常在三个地方。

### 第一层：容器内服务真的在听吗

```bash
docker exec app sh -c 'ss -lntp || netstat -lntp'
```

```
LISTEN 0  128  127.0.0.1:3000  0.0.0.0:*
```

**这里的关键是监听地址**。`127.0.0.1:3000` 意味着只有容器内部能访问，`-p` 发布到宿主机也连不上——因为容器内的回环地址和宿主机不是同一个。应用必须监听 `0.0.0.0`。

这是"端口映射了却连不上"的第一大原因。

### 第二层：容器内自测

```bash
docker exec app sh -c 'curl -fsS http://127.0.0.1:3000/health'
```

通说明应用正常，问题在发布或外部；不通说明服务本身有问题，回到第 ② 步。

### 第三层：宿主机侧

```bash
docker port app                              # 看实际映射
curl -fsS http://127.0.0.1:8080/health       # 从宿主机访问
ss -lntp | grep 8080                         # 端口真被监听了吗
```

| 现象 | 原因 |
|---|---|
| `docker port` 没有输出 | 没写 `-p`，或容器用的是 `--network host`（此时 `-p` 被忽略） |
| 宿主机端口被占 | 另一个进程/容器已经在用，`ss -lntp` 能看到占用者 |
| 从容器的 `localhost:端口` 不通 | 端口发布只作用于宿主机，容器内要访问自己用容器内端口 |
| 容器之间用名字不通 | 不在同一自定义网络，见网络那篇 |
| Mac/Windows 上访问容器 IP 不通 | Docker Desktop 的限制，只能用 `localhost:映射端口` |

## ⑥ 是不是被资源杀了

退出码 137 + 反复重启，基本就是内存不够：

```bash
docker inspect app --format 'OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}}'
# OOMKilled=true
```

确认后调整限制，或者查应用是不是内存泄漏：

```bash
docker stats app          # 实时看 CPU / 内存占用
```

磁盘满也会让容器行为诡异（写入失败、数据库崩溃）：

```bash
docker system df                          # Docker 占用总览
df -h /var/lib/docker                     # 宿主机磁盘
docker system df -v                       # 明细：镜像 / 容器 / 卷 / 构建缓存
```

回收空间：

```bash
docker system prune            # 清理停止的容器、悬空镜像、未用网络
docker builder prune           # 清构建缓存
docker image prune -a          # 清未使用的镜像（谨慎）
```

## 五类高频故障速查

| 症状 | 最可能的原因 | 先查什么 |
|---|---|---|
| 容器立刻 `Exited (127)` | `CMD` 里的命令不存在 | `docker run --rm -it --entrypoint sh 镜像` 进去 `which 命令` |
| 容器 `Exited (1)`，日志报连接失败 | 依赖服务没就绪就开始连 | 加 `depends_on` + `healthcheck`，或应用加重试 |
| 端口映射了但访问不到 | 应用只监听 `127.0.0.1` | `ss -lntp` 看监听地址，改成 `0.0.0.0` |
| 反复重启 / `Exited (137)` | 内存超限被杀 | `inspect` 看 `OOMKilled`，调 `--memory` |
| 挂载目录里原有文件不见了 | 绑定挂载覆盖了镜像内容 | 挂载前先把文件拷到宿主机，或改用命名卷 |
| 容器间用容器名 ping 不通 | 默认 bridge 无 DNS | 建自定义网络，`--network` 指定 |
| 构建时报 `no space left on device` | 磁盘或构建缓存占满 | `docker system df`，`builder prune` |

## 一套可以直接抄的诊断命令

容器出问题时，把这串按顺序跑一遍，信息基本就齐了：

```bash
APP=你的容器名

docker ps -a --filter "name=$APP"
docker inspect $APP --format 'Status={{.State.Status}} ExitCode={{.State.ExitCode}} OOMKilled={{.State.OOMKilled}} Restarts={{.RestartCount}}'
docker logs --tail 60 --timestamps $APP
docker inspect $APP --format '{{range .Config.Env}}{{println .}}{{end}}'
docker inspect $APP --format '{{range .Mounts}}{{.Type}} {{.Source}} -> {{.Destination}} rw={{.RW}}{{println}}{{end}}'
docker port $APP
docker stats --no-stream $APP
```

## 总结

排障的关键不是记住多少命令，而是**别跳步**：

1. **先拿退出码**——`125` 是命令错、`127` 是找不到、`137` 是内存，光这一条就能砍掉一半无效排查
2. **日志为空不是没出错**——可能是进程没起来，也可能是应用在写文件而不是 stdout
3. **exec 进不去就用 `--entrypoint` 覆盖入口**——静态镜像没 shell 时换 netshoot
4. **`inspect --format` 比图形界面快**——环境变量、挂载、网络一次看全
5. **"端口通不了"先看监听地址**——`127.0.0.1` 还是 `0.0.0.0`，这是最高频的一处

把这套顺序用熟，八成问题能在两三分钟内定位。真正的麻烦往往不是"不知道用哪个命令"，而是没有顺序，在东试西试里耗掉时间。
