---
title: "Compose 文件怎么写：一份 compose.yaml 的完整语法拆解"
description: "从 services 到 depends_on、healthcheck、profiles，把每个字段为什么存在讲清楚，配一份可直接跑的多服务示例"
date: 2026-11-30T09:15:00+08:00
slug: docker-compose-file
categories: ["容器技术"]
tags: ["compose", "yaml", "编排"]
draft: false
series: ["Docker从入门到实战"]
series_weight: 13
docs:
  - title: "Compose file reference"
    url: "https://docs.docker.com/reference/compose-file/"
    desc: "顶层结构、services / networks / volumes / secrets 的完整字段规范"
  - title: "services 参考"
    url: "https://docs.docker.com/reference/compose-file/services/"
    desc: "单个服务的全部可用字段，含 ports 与 volumes 的短/长语法差异"
  - title: "Docker Compose overview"
    url: "https://docs.docker.com/compose/"
    desc: "Compose 的定位、安装方式与基本工作流"
  - title: "docker compose CLI"
    url: "https://docs.docker.com/reference/cli/docker/compose/"
    desc: "up / down / ps / logs / exec 等子命令，以及 -f 多文件叠加规则"
---

## 会敲命令，不等于会写文件

很多人用 Compose 是这样的：项目里有个 `compose.yaml`，能 `docker compose up -d` 跑起来，但从没打开看过里面写了什么。一旦要加个服务、改个端口、让数据库先于应用启动，就只能照着旧文件抄一遍，抄错一个缩进就报一堆看不懂的错。

`docker compose up` 是**执行**，`compose.yaml` 是**声明**。这篇文章只讲后者——文件里每个字段在表达什么，为什么需要它。

## 先看一份完整可跑的文件

后面所有字段都会在这份文件里出现，先有个整体印象：

```yaml
name: shop

services:
  web:
    image: nginx:1.27-alpine
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - ./html:/usr/share/nginx/html:ro
    networks:
      - frontend
    depends_on:
      - api
    restart: unless-stopped

  api:
    build:
      context: ./api
      dockerfile: Dockerfile
    environment:
      DB_HOST: db
      DB_PORT: "3306"
      DB_PASSWORD: ${DB_PASSWORD:?请在 .env 中设置 DB_PASSWORD}
    env_file:
      - .env
    networks:
      - frontend
      - backend
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-fsS", "http://localhost:3000/health"]
      interval: 10s
      timeout: 3s
      retries: 5
      start_period: 20s

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD:?请在 .env 中设置 DB_PASSWORD}
      MYSQL_DATABASE: shop
    volumes:
      - db-data:/var/lib/mysql
    networks:
      - backend
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "127.0.0.1", "-p$$MYSQL_ROOT_PASSWORD"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 30s

  adminer:
    image: adminer:latest
    ports:
      - "127.0.0.1:8081:8080"
    networks:
      - backend
    profiles:
      - debug

networks:
  frontend:
  backend:

volumes:
  db-data:
```

跑起来：

```bash
docker compose up -d
docker compose ps
```

## 顶层结构只有几块

| 顶层键 | 作用 | 是否必需 |
|---|---|---|
| `name` | 项目名，决定容器/网络/卷的前缀（`shop-web-1`） | 可选，默认取目录名 |
| `services` | **核心**，定义每个容器怎么起 | 必需 |
| `networks` | 声明自定义网络 | 可选 |
| `volumes` | 声明命名卷 | 可选 |
| `secrets` / `configs` | 挂载敏感文件 / 配置文件 | 可选 |
| `include` | 引入其他 compose 文件 | 可选 |

### 第一个坑：`version` 字段已经废弃

老教程里开头总是 `version: "3.8"`。现在**不要写**——Compose V2 会直接告警：

```
the attribute `version` is obsolete, it will be ignored
```

文件格式早已统一到 Compose Spec，不再需要版本号。

## services：一个服务就是一组"怎么起这个容器"的声明

`docker run` 的每个参数，在 Compose 里都有一个对应字段。对照表：

| `docker run` 参数 | compose.yaml 字段 |
|---|---|
| `nginx:alpine` | `image: nginx:alpine` |
| `-p 8080:80` | `ports: ["8080:80"]` |
| `-v webdata:/data` | `volumes: ["webdata:/data"]` |
| `-e KEY=VALUE` | `environment:` |
| `--env-file .env` | `env_file:` |
| `--name web` | `container_name: web` |
| `--network appnet` | `networks: [appnet]` |
| `--restart always` | `restart: always` |
| `--memory 512m --cpus 1` | `deploy.resources.limits` |
| `--entrypoint sh` | `entrypoint: sh` |

### `image` 与 `build` 二选一

```yaml
# 用现成镜像
services:
  db:
    image: mysql:8.0

# 或者自己构建
services:
  api:
    build:
      context: ./api          # 构建上下文目录
      dockerfile: Dockerfile  # 可选，默认就是 Dockerfile
      args:                   # 构建参数，对应 ARG
        NODE_ENV: production
      target: runtime         # 多阶段构建时只构建到某个阶段
```

两个都写时，`build` 负责构建，`image` 给构建结果命名（`build` + `image: shop-api:1.0` 会构造成这个 tag）。

### `ports`：短语法够用，长语法更明确

```yaml
ports:
  - "8080:80"                    # 宿主机 8080 → 容器 80
  - "127.0.0.1:8081:8080"        # 只绑回环，不对外
  - "9000-9005:9000-9005"        # 端口段
  - "53:53/udp"                  # 指定协议
```

长语法等价写法，可读性更好：

```yaml
ports:
  - target: 80          # 容器内端口
    published: "8080"   # 宿主机端口（字符串，避免 YAML 把 8080 当数字）
    host_ip: 127.0.0.1  # 绑定地址
    protocol: tcp
```

> `published` 建议加引号。YAML 会把纯数字解析成整数，某些场景下会被当成端口范围处理，加上引号最稳妥。

注意 `expose` 和 `ports` 不是一回事：`expose` 只是声明"这个端口给同一网络内的服务用"，**不会**发布到宿主机。同一网络内的容器本来就端口全通，所以 `expose` 更多是文档性质。

### `environment` 与 `env_file`：优先级要分清

```yaml
services:
  api:
    env_file:
      - .env          # 从文件批量读取
    environment:
      DB_HOST: db     # 单独指定，优先级更高
```

**`environment` 会覆盖 `env_file` 里的同名变量。** 所以常见写法是：公共配置放 `.env`，需要针对性改的写在 `environment`。

两种语法：

```yaml
environment:
  # 映射写法（推荐，可读）
  DB_HOST: db
  DEBUG: "false"

  # 列表写法（等价的另一种风格）
  # - DB_HOST=db
  # - DEBUG=false
```

> 值里含 `: # { }` 等字符时记得加引号，否则 YAML 解析会出错。

### `.env` 和变量替换：Compose 自带一层模板

Compose 会自动读取**项目目录下的 `.env`**，用于文件里的 `${...}` 替换：

```bash
# .env
DB_PASSWORD=s3cr3t
TAG=1.27
```

```yaml
services:
  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
  web:
    image: nginx:${TAG:-alpine}   # 没设置时用默认值 alpine
```

常用写法：

| 语法 | 含义 |
|---|---|
| `${VAR}` | 取变量，未设置则为空 |
| `${VAR:-default}` | 未设置或为空时用默认值 |
| `${VAR-default}` | 未设置时用默认值（空值仍用空） |
| `${VAR:?错误提示}` | **未设置就报错退出**，适合必填项 |

最后那个在示例里用在了数据库密码上——漏配时直接报错，比启动后连不上数据库好排查得多。

⚠️ 区分两件事：`.env` 是给 **Compose 做变量替换**的；`env_file:` 是把变量**注入容器环境**的。前者在宿主机解析，后者在容器里生效。

### `volumes`：三种挂载

```yaml
volumes:
  - db-data:/var/lib/mysql                    # 命名卷，Docker 管理
  - ./html:/usr/share/nginx/html:ro           # 绑定挂载，只读
  - /tmp/cache:/cache                         # 宿主机绝对路径
```

长语法能表达更多细节：

```yaml
volumes:
  - type: volume            # volume | bind | tmpfs
    source: db-data
    target: /var/lib/mysql
    read_only: false
  - type: bind
    source: ./html
    target: /usr/share/nginx/html
    read_only: true
    bind:
      propagation: rshared
  - type: tmpfs             # 内存文件系统，容器停止即消失
    target: /tmp
```

命名卷必须先在顶层 `volumes:` 声明（写个空键就行），否则 Compose 会报未定义：

```yaml
volumes:
  db-data:
```

### `depends_on`：只管顺序，不等于"等它就绪"

短语法只保证**启动顺序**：

```yaml
depends_on:
  - db
```

`db` 容器"开始启动"了，`api` 就会启动——但数据库可能还在初始化，此时 `api` 连过去照样失败。这是新手最常撞的坑。

要真正等"就绪"，得配 `healthcheck` 和条件语法：

```yaml
services:
  api:
    depends_on:
      db:
        condition: service_healthy          # 等 db 健康检查通过
      migrate:
        condition: service_completed_successfully  # 等迁移任务跑完退出
```

三个可选条件：

| condition | 含义 |
|---|---|
| `service_started` | 容器已启动（等同于短语法） |
| `service_healthy` | 健康检查通过 |
| `service_completed_successfully` | 容器正常退出（退出码 0），适合一次性任务 |

### `healthcheck`：健康检查怎么写

```yaml
healthcheck:
  test: ["CMD", "curl", "-fsS", "http://localhost:3000/health"]
  interval: 10s      # 每 10 秒查一次
  timeout: 3s        # 单次超时
  retries: 5         # 连续失败 5 次判定 unhealthy
  start_period: 20s  # 启动宽限期，此期间的失败不计入 retries
```

`test` 有三种写法：

| 写法 | 说明 |
|---|---|
| `["CMD", "curl", "-f", "http://localhost/"]` | 直接执行命令，**不经过 shell** |
| `["CMD-SHELL", "curl -f http://localhost/ || exit 1"]` | 通过 shell 执行，可用管道、`||` |
| `["NONE"]` | 禁用基础镜像自带的健康检查 |

`start_period` 特别值得配——应用启动要 30 秒，而健康检查每 10 秒查一次，不设宽限期就会被误判。

> 注意示例里 `-p$$MYSQL_ROOT_PASSWORD` 的双 `$`：Compose 会先做变量替换，写 `$$` 才是把 `$` 传给容器内的 shell。

### `restart`：重启策略

| 值 | 行为 |
|---|---|
| `no` | 不自动重启（默认） |
| `always` | 总是重启，包括宿主机重启后 |
| `on-failure[:次数]` | 非 0 退出时重启，可限制次数 |
| `unless-stopped` | 总是重启，除非被手动 stop |

生产环境常用 `unless-stopped`——意外崩溃会自动拉起，你手动停的不会被强行重启。

### `networks`：服务接入哪个网络

```yaml
services:
  api:
    networks:
      - frontend
      - backend
    # 需要别名时用长语法
  db:
    networks:
      backend:
        aliases:
          - mysql

networks:
  frontend:
  backend:
```

同一网络内的服务可以直接用**服务名**当主机名访问——Compose 会为项目自动创建网络并注册 DNS。这也是为什么 `api` 里 `DB_HOST: db` 能直接连上。

### `deploy.resources`：资源限制

```yaml
services:
  api:
    deploy:
      resources:
        limits:
          cpus: "1.5"
          memory: 512M
        reservations:
          memory: 128M
```

`docker compose up` 会应用 `deploy.resources.limits`（不需要 Swarm）。旧的 `mem_limit` / `cpus` 字段仍然可用，但属于早期格式，新文件建议统一用 `deploy.resources`，别混着写。

### `profiles`：按需启动可选服务

示例里的 `adminer` 带了个 `profiles: [debug]`，意味着**默认 `up` 不会启动它**：

```bash
docker compose up -d                    # 只起 web / api / db
docker compose --profile debug up -d    # 连 adminer 一起起
```

数据库管理界面、mock 服务、一次性迁移任务都适合这么做——不污染默认启动集。

## 多环境：用叠加文件，不要复制粘贴

Compose 支持多文件合并，**后加载的覆盖先加载的**：

```bash
docker compose -f compose.yaml -f compose.prod.yaml up -d
```

而且如果目录下存在 `compose.override.yaml`，它会**自动**叠加在 `compose.yaml` 之上——开发机上的端口、挂载写在 override 里，生产用的基础文件保持干净：

```yaml
# compose.override.yaml（仅本地开发生效）
services:
  api:
    volumes:
      - ./api:/app        # 挂载源码，热更新
    environment:
      DEBUG: "true"
```

合并规则要记牢：**标量覆盖、列表追加（`ports`、`volumes` 这类）、映射深合并**。所以 override 里加端口是"再多一个"，不是"替换掉"。

## 常用校验命令

写完先用 `config` 检查，不用真启动：

```bash
docker compose config              # 渲染出最终合并后的完整配置
docker compose config --services   # 只列出服务名
docker compose config --quiet      # 只做语法校验，有问题才输出
```

`config` 会把变量替换后的结果打印出来——排查"为什么环境变量没生效"时，这一步最快。

## 一张对照表收尾

| 你想做的事 | 该写的字段 |
|---|---|
| 改容器内跑的镜像 | `image` |
| 改启动命令 / 入口 | `command` / `entrypoint` |
| 对外暴露端口 | `ports`（只给内部用写 `expose`） |
| 数据不丢 | `volumes` + 顶层 `volumes:` 声明 |
| 注入配置 | `env_file`（文件）+ `environment`（覆盖） |
| 保证依赖先就绪 | `healthcheck` + `depends_on.condition` |
| 崩溃自动拉起 | `restart: unless-stopped` |
| 限制 CPU / 内存 | `deploy.resources.limits` |
| 可选服务不默认启动 | `profiles` |
| 区分开发 / 生产 | `compose.override.yaml` 或 `-f` 叠加 |

## 总结

Compose 文件的价值不在于"少敲几条 `docker run`"，而在于**把整套运行环境写成可提交、可复现的声明**。判断一份文件写得好不好，就看三个问题：

1. 换一台机器 `docker compose up` 能不能一次起来？
2. 服务之间的启动依赖，是靠 `depends_on` 顺序保证，还是靠健康检查真正等到就绪？
3. 开发环境和生产环境的差异，是写在叠加文件里，还是散落在一堆手改的注释里？

下一篇是《Compose 命令速查》，把 `up` / `down` / `logs` / `exec` 这些子命令整理成手册；再往后用一个真实数据库部署，把前面所有内容串起来。
