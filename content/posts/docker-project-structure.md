---
title: "Docker 项目入门：一个真实应用的项目结构与容器化思路"
description: "不要再背命令了——从一个真实小项目的目录结构出发，搞懂每个文件为什么存在、为什么值得用 Docker 打包应用"
date: 2026-11-30T00:00:00+08:00
slug: docker-project-structure
categories: ["容器技术"]
tags: ["项目结构", "dockerfile", "compose"]
series: ["Docker从入门到实战"]
series_weight: 2
draft: false
docs:
  - title: "Build context"
    url: "https://docs.docker.com/build/building/context/"
    desc: "构建上下文与 .dockerignore 的作用范围、glob 匹配规则和 ! 例外写法"
  - title: "Dockerfile reference"
    url: "https://docs.docker.com/reference/dockerfile/"
    desc: "Dockerfile 的格式、解析器指令，以及全部构建指令的官方定义"
  - title: "Run a multi-container app with Compose"
    url: "https://docs.docker.com/learn/content/run-a-multi-container-app-with-compose/"
    desc: "把「手敲一长串参数」收敛成一个 compose.yaml 的官方实操"
---

学 Docker 最容易走偏的方式，是一上来就背命令：`docker run -d -p`、`docker build -t`……背完发现，真拿到一个项目，还是不知道该把 Dockerfile 放哪、要不要写 `.dockerignore`、`.env` 该不该进镜像。

这篇换个顺序：**先看一个真实项目长什么样，再讲为什么值得容器化**。命令是结果，结构才是原因。

## 为什么用 Docker？先把痛点说清楚

抛开"业界都在用"这种理由，Docker 真正解决的问题只有三类：

**1. 环境不一致。** 你本地 Python 3.12 + 某个库的 2.3 版本跑得好好的，同事是 3.10 + 2.1，拉下来就报错。问题不在代码，在环境。

**2. 依赖冲突。** 机器上同时跑两个项目，一个要 Node 16、一个要 Node 20，全局装哪个都不对。

**3. 交付链路太长。** 交付一个服务，要写一页"安装文档"：装什么版本、配哪些环境变量、先启哪个服务。文档总会漏，人总会错。

Docker 的思路很直接：**把"运行环境"和"应用代码"一起打包成一个镜像**。拿到镜像的人不需要装任何东西，`docker run` 就能跑，跑出来和你本机一模一样。

一句话概括收益：**从"在你机器上能跑"，变成"在哪都能跑"**。

> 也要诚实：如果你只是写个一次性脚本、跑个本地小工具，Docker 反而是负担。它适合的是**要交付、要部署、要多人协作**的项目。

## 先看一个"裸奔"的项目

假设我们有个最简单的 Flask 应用，放在宿主机上直接跑。目录大概是这样：

```
myapp/
├── app/
│   ├── __init__.py
│   └── routes.py
├── requirements.txt
└── README.md
```

要让它跑起来，README 里得写一长串步骤：

```bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
export FLASK_APP=app
export FLASK_ENV=production
flask run --host=0.0.0.0 --port=5000
```

换一台机器，这套流程原样再来一遍；漏掉任何一个环境变量，就可能跑不起来。**问题不在于步骤多，而在于这些"隐性知识"没有跟着代码走。**

## 容器化后，项目里多了什么

Docker 化之后，目录变成这样（新增文件用 `+` 标出）：

```
myapp/
├── app/
│   ├── __init__.py
│   └── routes.py
├── requirements.txt
├── .env.example          +   配置模板（进仓库）
├── .env                  +   真实配置（不进仓库）
├── .dockerignore         +   构建时忽略哪些文件
├── Dockerfile            +   如何构建镜像
├── compose.yaml          +   如何把服务组装起来跑
└── README.md
```

只多了 5 个文件，但它们把"怎么构建、怎么配置、怎么运行"全部写进了代码仓库。这才是容器化的关键——**不是多了一堆命令，而是把运行方式变成了项目的一部分**。

下面逐个说清楚每个文件为什么存在。

### Dockerfile：构建镜像的"施工图"

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["flask", "run", "--host=0.0.0.0", "--port=5000"]
```

每一行的意图其实都对应着"环境一致性"这个目标：

| 指令 | 作用 | 对应解决的问题 |
|------|------|----------------|
| `FROM python:3.12-slim` | 固定 Python 版本和基础系统 | 环境不一致 |
| `COPY requirements.txt` + `RUN pip install` | 依赖装进镜像 | 依赖冲突 |
| `COPY . .` | 代码进镜像 | 交付缺文件 |
| `CMD [...]` | 容器启动就跑它 | 启动步骤靠人记 |

注意顺序：**先拷 `requirements.txt` 再装依赖，最后才 `COPY . .`**。因为 Docker 按层缓存，只要依赖文件没变，重装依赖这一层就会命中缓存，改代码后重新构建只要几秒。这个细节后面讲镜像分层时还会遇到。

### .dockerignore：最容易被忽略，却最影响镜像大小

`.dockerignore` 的语法和 `.gitignore` 一样，作用是**告诉 Docker 构建时别把这些文件打进镜像**：

```
.venv/
__pycache__/
*.pyc
.git/
.env
node_modules/
```

为什么必须要有它？两个原因：

1. **镜像体积**。`.venv` 可能有几百 MB，`COPY . .` 会把它全塞进镜像。
2. **安全**。`.env` 里有密码和密钥，如果不忽略，它会被永久写进镜像层——即使你之后删掉，历史层里依然能扒出来。

> 记住一条：**`.gitignore` 里有的，`.dockerignore` 通常也要有**，而且要多加 `.env` 和本地虚拟环境。

### compose.yaml：把"怎么跑"也写进项目

单容器用 `docker run` 就够了，但只要涉及多个服务（应用 + 数据库 + 缓存），一长串 `docker run` 参数就很难维护。`compose.yaml` 把它们声明化：

```yaml
services:
  web:
    build: .
    ports:
      - "5000:5000"
    env_file:
      - .env
    depends_on:
      - db

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: myapp
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

有了它，启动整个应用只要一句 `docker compose up -d`，不用再记"先启数据库再启应用、端口怎么映射、数据放哪"。

> 文件名用 `compose.yaml`（新标准）或 `docker-compose.yml`（旧标准）都行，新版 Compose 都认。

### .env 与 .env.example：配置和代码分离

这是新手最容易踩坑的地方。原则只有一条：**代码进仓库，配置不进**。

```
# .env（真实值，被 .gitignore 忽略，绝不提交）
DB_PASSWORD=super-secret-123
FLASK_ENV=production
```

```
# .env.example（模板，提交到仓库，给别人参考）
DB_PASSWORD=changeme
FLASK_ENV=production
```

镜像里也不该有 `.env`——它应该在运行时通过 `env_file` 或 `-e` 注入。这样同一个镜像，在测试环境和生产环境可以用不同配置，而**镜像本身不变**。

## 一次完整的"构建 → 运行 → 验证"

结构就绪后，从零跑起来只需要三步：

```bash
# 1. 构建镜像（读 Dockerfile，.dockerignore 生效）
docker build -t myapp:1.0 .

# 2. 用 compose 启动所有服务（读 compose.yaml 和 .env）
docker compose up -d

# 3. 验证
docker compose ps                 # 看服务是否都 Up
curl http://localhost:5000        # 访问应用
docker compose logs -f web        # 看应用日志
```

如果要单独跑一个容器（不用 compose），等价写法是：

```bash
docker run -d --name myapp -p 5000:5000 --env-file .env myapp:1.0
```

两种方式本质一样：**用镜像 + 配置，启动一个隔离的进程**。

## 项目结构的四个常见误区

**1. 把 `.env` 提交进仓库。** 密码一旦进了 Git 历史，删掉也没用，必须当成泄露处理。`.gitignore` 第一行就该写它。

**2. 忘了 `.dockerignore`，镜像动辄 1GB+。** 默认 `COPY . .` 会把 `.git`、虚拟环境、日志全拷进去。构建完用 `docker images` 看一眼体积就知道有没有中招。

**3. Dockerfile 里 `COPY . .` 放在装依赖之前。** 这样改一行代码就会让依赖层缓存失效，每次构建都重新装一遍依赖。正确顺序是：先拷依赖清单 → 装依赖 → 再拷全部代码。

**4. 所有东西塞进一个容器。** 有人把应用和数据库装进同一个镜像，这违背了"一个容器一个进程"的原则，后续扩容、升级都会很难受。多服务就用 compose 拆开。

## 小结

回到最初的问题：为什么用 Docker？因为它把**环境、依赖、启动方式**都变成了项目的一部分，让"跑起来"不再依赖某个人的记忆。

而项目结构的意义在于：

| 文件 | 回答的问题 |
|------|-----------|
| `Dockerfile` | 这个应用怎么构建成镜像？ |
| `.dockerignore` | 构建时哪些东西不该进镜像？ |
| `compose.yaml` | 多个服务怎么一起跑？ |
| `.env` / `.env.example` | 配置从哪来，哪些能进仓库？ |

把这四件事想清楚，命令只是顺手的事。接下来会依次深入用户组权限、Dockerfile 的每一层与每条指令，再往后是命令、存储网络与 Compose 实战。
