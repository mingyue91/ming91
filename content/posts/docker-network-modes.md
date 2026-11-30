---
title: "Docker 网络模式：bridge、host、none、container 到底怎么选"
description: "四种网络模式的行为差异、容器名解析规则与端口发布原理，用三组实验看清"
date: 2026-11-30T09:10:00+08:00
slug: docker-network-modes
categories: ["容器技术"]
tags: ["网络", "bridge", "端口映射"]
draft: false
series: ["Docker从入门到实战"]
series_weight: 10
docs:
  - title: "Networking overview"
    url: "https://docs.docker.com/engine/network/"
    desc: "容器网络的全景：驱动类型、端口发布、DNS 与服务发现"
  - title: "Network drivers"
    url: "https://docs.docker.com/engine/network/drivers/"
    desc: "bridge / host / overlay / macvlan / none 各自的定位与选用建议"
  - title: "Bridge network driver"
    url: "https://docs.docker.com/engine/network/drivers/bridge/"
    desc: "默认 bridge 与自定义 bridge 的五点差异，含容器名解析的实测对比"
  - title: "Host network driver"
    url: "https://docs.docker.com/engine/network/drivers/host/"
    desc: "host 模式为何会让 -p 失效，以及 Docker Desktop 4.34+ 的开启方式"
---

## 最容易踩的一个坑

两个容器，想互相访问，直觉上会写容器名：

```bash
docker run -d --name web nginx:alpine
docker run --rm alpine ping -c 1 web
```

结果大概率是：

```
ping: bad address 'web'
```

但换成 IP 就能通：

```bash
docker inspect web --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'
# 172.17.0.2
docker run --rm alpine ping -c 1 172.17.0.2
```

这不是 DNS 坏了，而是**默认 bridge 网络本来就不提供容器名解析**。要名字能解析，得自己建一个网络。这就是理解 Docker 网络的第一个关键分界点。

## 四种网络模式一张表

| 模式 | 指定方式 | 容器有独立 IP 吗 | 容器名能解析吗 | 典型用途 |
|---|---|---|---|---|
| 默认 bridge | 不指定（默认） | 有 | **不能**（仅遗留 `--link` 可） | 单机试跑，不建议生产 |
| 自定义 bridge | `--network mynet` | 有 | **能** | 单机多容器协作，最常用 |
| host | `--network host` | **没有**（共享宿主机网络栈） | — | 高性能、大端口段，Linux 为主 |
| none | `--network none` | 只有 `lo` | — | 完全隔离的计算任务 |
| container | `--network container:<名字>` | 共享目标容器网络栈 | 与目标一致 | Sidecar、共享网络命名空间 |

下面逐个用实验验证。

## 实验一：默认 bridge 只能靠 IP

```bash
docker run -d --name web nginx:alpine
docker run -d --name api alpine sleep 3600
```

从 `api` 去访问 `web`：

```bash
docker exec api ping -c 1 web
# ping: bad address 'web'

docker exec api ping -c 1 172.17.0.2
# 64 bytes from 172.17.0.2: seq=0 ttl=64 time=0.083 ms
```

原因：默认 `bridge` 网络上没有内置 DNS。每个容器只有一个自动生成的 IP，容器重启后 IP 还可能变。所以"用 IP 写死"在生产上完全不可行。

## 实验二：自定义 bridge 带 DNS

```bash
docker network create appnet
docker run -d --name web --network appnet nginx:alpine
docker run -d --name api --network appnet alpine sleep 3600
docker exec api ping -c 1 web
# 64 bytes from 172.18.0.2: seq=0 ttl=64 time=0.091 ms
```

名字解析直接生效。自定义 bridge 相比默认 bridge 有五个实质差异：

1. **自动 DNS 解析**——容器名、网络别名都能解析（这点最有用）
2. **更好的隔离性**——不在同一网络的容器天然互不可见
3. **可动态接入**——运行中的容器能 `docker network connect` 加进来
4. **可独立配置**——每个网络能单独设 MTU、iptables 规则、IPv6
5. **不需要 `--link`**——`--link` 是遗留特性，官方不推荐

### 别名：给容器多个名字

```bash
docker run -d --name db --network appnet --network-alias mysql --network-alias primary mysql:8.0
```

这样 `mysql` 和 `primary` 都指向这个容器。好处是应用配置里写 `mysql:3306`，以后换实现（比如换 MariaDB）只改别名，不动配置。

### 隔离是双向的

```bash
docker run -d --name other alpine sleep 3600      # 在默认 bridge 上
docker exec other ping -c 1 web                    # 不通
```

不在同一网络，连 IP 都到不了。这条规则很好用：把数据库和外部服务放进不同的网络，前端容器只连自己的业务网络。

## 实验三：host 模式没有独立 IP

```bash
docker run -d --name nginx-host --network host nginx:alpine
```

同时用它和普通模式做个对比：

```bash
docker run -d --name nginx-bridge -p 8080:80 nginx:alpine
```

| 对比项 | `--network host` | `-p 8080:80` |
|---|---|---|
| 容器 IP | 无，直接用宿主机网卡 | 有独立 IP |
| 端口占用 | 直接占用宿主机的 80 | 占用宿主机 8080 |
| 能不能再启动一个用 80 的 | **不能**，端口冲突 | 能，换映射端口即可 |
| `-p` 参数 | **被忽略并告警** | 生效 |

host 模式的告警长这样：

```
WARNING: Published ports are discarded when using host network mode
```

因为容器直接共享宿主机网络命名空间，根本没有"转发"这回事，`-p` 自然无从谈起。

**host 模式适合什么**：不需要 NAT、不需要 userland-proxy 的场景——追求网络性能，或者一个容器要吃掉一大段连续端口（比如 RTC、游戏服务）。代价是失去端口隔离，和宿主机抢端口。

**平台限制要记住**：Linux 原生支持；Docker Desktop 需要 4.34 及以上版本，并在 Settings → Resources → Network 里手动勾选 "Enable host networking"；Windows 容器不支持。

## 实验四：none 与 container

`none` 模式给容器只留一个回环接口：

```bash
docker run -d --name isolated --network none alpine sleep 3600
docker exec isolated ip addr
# 只有 lo
```

适合纯计算任务——数据处理、批处理，完全不需要网络，也就没有出网风险。

`container` 模式让新容器直接复用另一个容器的网络栈：

```bash
docker run -d --name app alpine sleep 3600
docker run -d --name sidecar --network container:app alpine sleep 3600
docker exec sidecar ip addr     # 和 app 完全一样的 IP
```

两个容器共享同一个 IP 和端口空间，所以 `sidecar` 里监听 8080，`app` 里就连不上 8080 了——是同一份。这种模式常见于 sidecar 代理、网络抓包调试。

## `-p` 到底做了什么

这是新手最容易忽略原理的一环。执行：

```bash
docker run -d -p 8080:80 nginx:alpine
```

Docker 在背后做了两件事：

1. 在宿主机 iptables 的 `nat` 表里加一条 DNAT 规则，把到 `8080` 的流量转到容器的 `80`
2. 启动一个 `docker-proxy` 进程做用户态转发（兜底，处理一些 iptables 覆盖不到的情况）

可以自己验证：

```bash
sudo iptables -t nat -L DOCKER -n | grep 8080
# DNAT  tcp -- 0.0.0.0/0  0.0.0.0/0  tcp dpt:8080 to:172.17.0.2:80
```

### 一个安全隐患：默认绑 0.0.0.0

`-p 8080:80` 等价于 `-p 0.0.0.0:8080:80`——**监听所有网卡**。如果你的机器在公网或有公网 IP，这个端口就对外了。

只给本机用，就显式绑回环：

```bash
docker run -d -p 127.0.0.1:8080:80 nginx:alpine
```

数据库、管理后台这类服务，强烈建议这么写。

### 端口发布的两种查看方式

```bash
docker port nginx-bridge          # 8080/tcp -> 0.0.0.0:8080
docker ps --format 'table {{.Names}}\t{{.Ports}}'
```

## 一个容易误判的场景

在 **Docker Desktop（macOS / Windows）** 上，宿主机 ping 不通容器 IP，也访问不了 `172.17.0.2:80`。这不是配置错了——容器跑在一层轻量虚拟机里，`172.17.0.0/16` 只在那层网络内有效。

| 环境 | 宿主机能否直连容器 IP |
|---|---|
| Linux 上的 Docker Engine | 可以 |
| Docker Desktop（Mac/Win） | **不可以**，只能通过 `-p` 发布端口 |

所以在 Mac 上调试，一律用 `localhost:映射端口`，别拿容器 IP 试。

## 选择建议

| 场景 | 选择 |
|---|---|
| 单机多个服务互相调用（web + api + db） | 自定义 bridge，用容器名当主机名 |
| 追求网络性能、需要大端口段 | host（注意端口冲突） |
| 批处理、完全不需要网络 | none |
| sidecar、共享网络命名空间调试 | container |
| 跨主机通信 | overlay（Swarm/K8s 范畴，单机用不上） |

实际项目里最常见的组合是：**一个自定义 bridge 网络 + 容器名解析 + 只对必要端口做 `-p 127.0.0.1:` 绑定**。Compose 默认就是这么干的——它会给项目建一个专用网络，服务之间直接用服务名互访。

## 常用命令速查

```bash
docker network ls                          # 列出网络
docker network create appnet               # 创建自定义 bridge
docker network inspect appnet              # 查看网络内有哪些容器
docker network connect appnet 容器名        # 运行中动态接入
docker network disconnect appnet 容器名     # 断开
docker network rm appnet                   # 删除（需先断开所有容器）
docker network prune                       # 清理未使用的网络

docker run --network appnet ...            # 指定网络
docker run --network host ...              # host 模式
docker run --network none ...              # 无网络
docker run --network container:目标 ...    # 共享另一容器网络
docker run --network-alias mysql ...       # 设置网络别名
```

## 总结

四句话记住四种模式：

1. **默认 bridge**：能通，但只能靠 IP，容器重启 IP 就变——不适合任何正式协作
2. **自定义 bridge**：带 DNS，容器名直接当主机名用，**日常首选**
3. **host**：不隔离网络，性能最好但会抢端口，`-p` 失效
4. **none / container**：极端场景——完全断网，或共享别人的网络栈

还有一条安全习惯现在就可以养成：**需要发布端口时，能写 `127.0.0.1:端口:端口` 就别省略前面的地址**。

下一篇是《存储与网络命令速查》，把这四类网络操作整理成手册；之后用一次实验搞清数据持久化，再进入 Compose 的语法。
