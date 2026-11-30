---
title: "Docker 镜像分层：为什么改一行代码，构建从 3 分钟变成 3 秒"
description: "把 layer、写时复制和构建缓存讲透，顺带搞清镜像体积到底花在哪"
date: 2026-11-30T09:05:00+08:00
slug: docker-image-layers
categories: ["容器技术"]
tags: ["镜像", "layer", "构建缓存"]
draft: false
series: ["Docker从入门到实战"]
series_weight: 5
docs:
  - title: "How image layers and the build cache work"
    url: "https://docs.docker.com/learn/content/how-image-layers-and-the-build-cache-work/"
    desc: "官方实操：层的增删如何影响镜像体积，缓存命中与失效怎么判定"
  - title: "Build cache"
    url: "https://docs.docker.com/build/cache/"
    desc: "构建缓存的匹配规则、缓存后端，以及 --no-cache 与 --pull 的用法"
  - title: "Dockerfile reference"
    url: "https://docs.docker.com/reference/dockerfile/"
    desc: "逐条指令的语义，含哪些指令会真正产生新层"
  - title: "Building best practices"
    url: "https://docs.docker.com/build/building/best-practices/"
    desc: "官方推荐写法：层顺序、合并 RUN、缩小构建上下文"
---

## 先看一个反直觉的现象

两个 Dockerfile，做的事情完全一样：

```dockerfile
# 写法 A：一次性拷进来
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install
CMD ["node", "server.js"]
```

```dockerfile
# 写法 B：先拷依赖清单，再拷源码
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["node", "server.js"]
```

第一次构建，两者耗时差不多。但如果改一行 `server.js` 再构建一次：

| 写法 | 第二次构建发生了什么 | 耗时量级 |
|---|---|---|
| A | `COPY . .` 变了，后面 `npm install` 全部重跑 | 几十秒到几分钟 |
| B | 只有最后一次 `COPY . .` 重做，`npm install` 直接命中缓存 | 一两秒 |

差别不在"命令怎么写得好不好看"，而在于：**镜像是由一层层只读层拼起来的，而构建缓存的单位也是层**。层的规则搞不清，镜像体积和构建速度就永远是玄学。

## 层（layer）到底是什么

Dockerfile 里绝大多数指令执行时，都会在上一层之上**叠一个新层**。层里只记录"相比上一层，文件系统发生了什么变化"——新增了哪些文件、修改了哪些、删除了哪些。

```dockerfile
FROM node:20-alpine       # 基础镜像自带的一堆层（可能是别人构建好的）
WORKDIR /app              # 设置工作目录，几乎不产生实际内容
COPY package*.json ./     # 第 1 层：新增 package.json、package-lock.json
RUN npm install           # 第 2 层：新增 node_modules/
COPY . .                  # 第 3 层：新增 server.js 等源码
CMD ["node", "server.js"] # 只记录启动命令，不产生文件层
```

几个关键事实：

1. **层只读**。镜像一旦构建完成，任何一层都不能再改。
2. **层可以共享**。所有基于 `node:20-alpine` 的镜像，都在共用同一批基础层，磁盘上只存一份。
3. **删除文件不会让镜像变小**。在某一层删掉上一层的文件，实际是在新层里记一条"此文件已删除"的白化记录（whiteout），底层数据仍然在。这就是为什么"镜像里删了东西却不瘦"。
4. **容器启动时，会在最上面加一个可写层**。你对容器的所有写操作都落在这个薄薄的可写层里，容器删除，它跟着消失——这也是容器"数据不持久"的根本原因。

### 亲手看一眼层

```bash
docker history nginx:alpine
```

输出类似：

```
IMAGE          CREATED       CREATED BY                                      SIZE
<missing>      2 weeks ago   CMD ["nginx" "-g" "daemon off;"]                0B
<missing>      2 weeks ago   STOPSIGNAL SIGQUIT                              0B
<missing>      2 weeks ago   EXPOSE map[80/tcp:{}]                           0B
<missing>      2 weeks ago   RUN /bin/sh -c set -x && addgroup -g 101 ...    2.1MB
<missing>      2 weeks ago   COPY docker-entrypoint.sh /                    6.2KB
<missing>      2 weeks ago   /bin/sh -c #(nop) ADD file:... in /            7.8MB
```

两件事值得注意：

- **SIZE 为 0B 的指令不产生层**。`CMD`、`EXPOSE`、`ENV`、`WORKDIR`、`LABEL`、`USER` 这类只写元数据的指令，只记录配置，不占空间。
- **`<missing>` 不是错误**。它表示这一层来自其他镜像，本地没有独立的构建记录（BuildKit 构建时常看到）。

## 构建缓存怎么判断"能不能复用"

每次构建，Docker 会对每条指令做一次判断：**这条指令 + 它的输入**算出的校验和，和缓存里某一条对得上，就直接复用那层，输出里显示 `CACHED`。

```bash
docker build -t myapp:1.0 .
```

```
 => [2/4] COPY package*.json ./      0.0s
 => CACHED [3/4] RUN npm install     0.0s
 => [4/4] COPY . .                   0.1s
```

校验和的输入包括：指令本身、指令用到的文件内容、以及**上一层的缓存结果**。这最后一条是关键——**一旦某层失效，它后面所有层都跟着失效**，无论后面的指令有没有变。

这就完整解释了开头那个对比：写法 A 里 `COPY . .` 排在第 2 步，改一行源码就让第 2 层失效，后面的 `RUN npm install` 被动重跑；写法 B 把"变化频繁的源码"挪到最后，让"变化很少的依赖安装"稳定待在前面的层里。

### 一句话记住优化方向

> **越不容易变的东西，越往前放。**

依赖清单比源码稳定 → `package.json` 放前面；源码经常改 → 放最后。

## 实验：验证缓存与体积

### 1. 准备一个最小项目

```bash
mkdir -p layer-demo && cd layer-demo
printf '{"name":"demo","version":"1.0.0"}\n' > package.json
printf 'console.log("v1");\n' > server.js
```

### 2. 用写法 A 构建两次

```bash
cat > Dockerfile <<'EOF'
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install --omit=dev
CMD ["node", "server.js"]
EOF

docker build -t demo:a .
# 改一行源码
printf 'console.log("v2");\n' > server.js
docker build -t demo:a .
```

第二次构建的输出里，`RUN npm install` **不会**出现 `CACHED`。

### 3. 换成写法 B，再来一次

```bash
cat > Dockerfile <<'EOF'
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
CMD ["node", "server.js"]
EOF

docker build -t demo:b .
printf 'console.log("v3");\n' > server.js
docker build -t demo:b .
```

这一次 `RUN npm install` 显示 `CACHED`，构建在一秒内结束。

### 4. 什么时候必须让缓存失效

缓存太好用，也会带来麻烦——比如升级基础镜像、或者 `RUN apt-get install` 的软件源里有了新版本。

```bash
# 强制整轮重建
docker build --no-cache -t demo:b .

# 只拉取最新基础镜像，其余缓存照用
docker build --pull -t demo:b .
```

## 四个高频误区

### 误区一：`apt-get update` 和 `install` 写成两条 RUN

```dockerfile
# 错误：两条指令 = 两层
RUN apt-get update
RUN apt-get install -y curl
```

如果 `install` 那层的缓存命中了，但软件源索引已经过期，就会装到旧版本、甚至 404 报错。正确写法是**合并成一条**，让索引和安装在同一个层里原子完成：

```dockerfile
RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/*
```

顺带补一句：结尾清理 `apt` 缓存必须写在同一层里，否则清理只是在新层记了一条删除记录，体积一点没省。

### 误区二：`COPY . .` 放在最前面

这是最常见的问题，也是本文开头那个对比的根源。除了慢，它还有个隐患：一个几百 MB 的 `node_modules` 或 `.git` 目录被带进构建上下文，构建光传输就要很久。解决办法是**先写 `.dockerignore`**。

### 误区三：删了文件，以为镜像会变小

```dockerfile
RUN curl -O https://example.com/big.tar.gz
RUN tar xf big.tar.gz
RUN rm big.tar.gz          # 镜像并不变小
```

三层各自留档，第三层只是标记删除。压缩包仍然实实在在占着前两层的位置。正确做法是三步合并成一条 `RUN`。

### 误区四：把所有东西塞进一个镜像

如果镜像里既有编译工具链，又有运行时——编译工具在运行阶段完全用不上，纯属白占体积。这就是多阶段构建要解决的问题，详见进阶篇。

## 一张表总结

| 现象 | 背后的原因 |
|---|---|
| 改一行代码，构建要几分钟 | 失效的层之后所有层都重建 |
| 镜像里删了文件，体积没变 | 删除只是新层的白化记录，底层数据仍在 |
| 多个镜像加起来没占用成倍磁盘 | 相同内容的层在本地只存一份 |
| 容器删了数据就没了 | 写入发生在容器顶部的可写层，随容器销毁 |
| 同样的 Dockerfile，别人构建更快 | 他的缓存命中了，你的没命中（顺序或上下文不同） |

## 总结

三句话：

1. **层是只读的、可共享的，删除不会回收空间**——这决定了镜像体积的算法。
2. **缓存的单位是层，某层失效则其后全部失效**——这决定了构建速度。
3. **不变的往前放，变化的往后放，清理和写入放同一层**——这三条规律能解决 90% 的构建慢和镜像胖。

下一篇是篇手册：《Dockerfile 指令速查》——写镜像时随时对照翻，不用按顺序读完。等你开始跑多个容器、发现它们互相访问不了，再回来看网络那篇。
