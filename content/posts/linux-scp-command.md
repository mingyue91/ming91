---
title: "scp 命令详解：远程文件传输的完整指南"
description: "从零掌握 scp：本地与远程互传文件、全部参数、递归传目录、限速，附 scp 与 rsync 的区别"
date: 2026-12-29T00:00:00+08:00
slug: linux-scp-command
categories: ["Linux"]
tags: ["linux", "scp", "文件传输", "网络", "命令详解"]
draft: false
docs:
  - title: "scp(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/scp.1.html"
    desc: "scp 命令的官方 man 手册页"
series: ["Linux网络与远程"]
series_weight: 7

---

`scp`（secure copy）用于**在本地和远程服务器之间传输文件**——基于 SSH 加密通道，安全地复制文件。它是 `cp`（本地复制）的远程版，也是运维传文件最常用的命令之一。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
scp 源 目标
```

四个方向都要掌握：

```bash
# 1. 本地 → 远程
scp ./file.txt user@host:/home/user/

# 2. 远程 → 本地
scp user@host:/home/user/file.txt ./

# 3. 远程 → 远程（经过本地中转）
scp user1@host1:/path/file user2@host2:/path/
```

> 记忆规律：**和 `cp` 一样是「源 → 目标」，只是路径里可以带 `用户@主机:` 前缀表示远程**。

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-r` / `--recursive` | 递归复制整个目录（传目录必加） |
| `-P PORT` | 指定端口（注意是大写 `P`，小写 `-p` 是别的意思） |
| `-p` | 保留文件属性（时间戳、权限等） |
| `-C` | 传输时压缩 |
| `-q` / `--quiet` | 静默模式，不显示进度 |
| `-v` / `--verbose` | 显示详细过程 |
| `-i KEY` | 指定私钥文件 |
| `-l LIMIT` | 限速（单位 Kbit/s，如 `-l 8192` 约 1MB/s） |
| `-4` / `-6` | 强制 IPv4 / IPv6 |
| `--help` | 帮助 |

最常用：

```bash
scp -r 目录 user@host:/path/        # 传整个目录
scp -P 2222 file.txt user@host:/    # 指定端口 2222
scp -r -C 目录 user@host:/path/     # 传目录 + 压缩加速
```

## 三、传文件 vs 传目录

```bash
scp file.txt user@host:/tmp/            # 传单个文件
scp -r mydir user@host:/tmp/            # 传整个目录（-r 必须）
```

> 传目录**忘了加 `-r` 会报错**（`not a regular file`），这是最常见的坑。

## 四、配合通配符批量传

```bash
scp *.log user@host:/var/log/           # 传所有 .log 文件
scp file*.txt user@host:/tmp/           # 传 file 开头的 .txt
```

## 五、指定端口和私钥

服务器改了 SSH 端口，或用了非默认私钥：

```bash
scp -P 2222 file.txt user@host:/tmp/                    # 指定端口 2222
scp -i ~/.ssh/mykey file.txt user@host:/tmp/            # 指定私钥
```

> 注意：`scp` 的端口参数是**大写 `-P`**，`ssh` 的是小写 `-p`。两个命令记混容易错。

## 六、scp 和 rsync 的区别

| | `scp` | `rsync` |
|--|-------|---------|
| 定位 | 简单文件复制 | 同步工具（增量、镜像） |
| 增量传输 | ❌ 每次都全量传 | ✅ 只传差异部分 |
| 断点续传 | ❌ 没有 | ✅ `--partial` 支持 |
| 删除同步 | ❌ 不能 | ✅ `--delete` 能同步删除 |
| 简单程度 | ✅ 更简单 | 参数多，稍复杂 |

一句话：**传一两个文件用 scp（简单直接）；大量文件、定期同步、目录镜像用 rsync（高效增量）。**

## 七、常见问题

**1. 传输慢**

- 加 `-C` 压缩（文本类文件提速明显）。
- 大量小文件用 rsync 更好。

**2. 权限拒绝**

- 确认目标目录有写权限、账号能 ssh 登录。
- 免密登录没配好时，会提示输密码，属正常。

**3. 传目录报 `not a regular file`**

- 忘了加 `-r`，加上即可。

## 八、小结

- `scp 源 目标`，路径带 `用户@主机:` 表示远程，四个方向都要会。
- 传目录必加 `-r`，指定端口用大写 `-P`，加速用 `-C`。
- 配合通配符批量传，`-i` 指定私钥。
- 简单传文件用 scp，大量/同步用 rsync。
