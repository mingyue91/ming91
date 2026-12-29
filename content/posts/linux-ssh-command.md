---
title: "ssh 命令详解：远程登录的完整指南"
description: "从零掌握 ssh：远程登录服务器、全部参数、密钥认证、端口转发、免密登录配置，附安全建议"
date: 2026-12-29T00:00:00+08:00
slug: linux-ssh-command
categories: ["Linux"]
tags: ["linux", "ssh", "远程登录", "网络", "命令详解"]
draft: false
docs:
  - title: "ssh(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/ssh.1.html"
    desc: "ssh 命令的官方 man 手册页"
  - title: "OpenSSH 官方文档"
    url: "https://man.openbsd.org/ssh.1"
    desc: "OpenSSH 的 ssh 命令完整说明"
series: ["Linux网络与远程"]
series_weight: 6

---

`ssh`（Secure Shell）是**远程登录服务器**的标准工具——加密连接、安全地在远程机器上执行命令。它是 Linux 运维最核心的技能，几乎一切远程操作都从 `ssh` 开始。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
ssh 用户@主机
```

```bash
ssh root@192.168.1.100          # 用 root 登录 192.168.1.100
ssh alice@server.example.com    # 用 alice 登录
```

- 不写用户名默认用**当前本地用户名**：`ssh 192.168.1.100`。
- 第一次连接会提示确认主机指纹，输入 `yes` 即可。
- 密码登录：输入对方账号的密码；密钥登录：免密直接进。

## 二、全部参数（按用途）

### 连接与认证

| 参数 | 含义 |
|------|------|
| `-p PORT` / `--port` | 指定端口（默认 22） |
| `-i KEY` / `--identity-file` | 指定私钥文件 |
| `-l USER` / `--login-name` | 指定用户名 |
| `-o OPTION` | 传递配置选项（如 `-o StrictHostKeyChecking=no`） |

### 执行命令

| 参数 | 含义 |
|------|------|
| `ssh host 命令` | 登录后执行一条命令并返回（不进入交互） |
| `-t` | 强制分配伪终端（执行需要交互的命令时用） |

### 转发与其它

| 参数 | 含义 |
|------|------|
| `-L [本地:]本地端口:目标:目标端口` | 本地端口转发 |
| `-R 远程端口:目标:目标端口` | 远程端口转发 |
| `-N` | 只转发不执行命令（配合 `-L/-R`） |
| `-f` | 后台运行 |
| `-C` | 压缩传输 |
| `-v` | 详细输出（调试连接问题用） |
| `-X` / `-Y` | 启用 X11 转发（图形界面） |
| `--help` | 帮助 |

## 三、远程执行命令（不登录）

`ssh` 不仅能登录，还能**直接在远程执行一条命令**：

```bash
ssh user@host "ls -la /var/log"        # 远程执行并返回结果
ssh user@host "df -h"                  # 看远程磁盘
ssh user@host "uptime"                 # 看远程负载
```

这在脚本里极有用——一条命令就能查远程机器状态，不用真的登录进去。

## 四、密钥认证（免密登录）

密码登录又慢又不安全，生产环境都用**密钥认证**：

```bash
# 1. 本地生成密钥对（一路回车即可）
ssh-keygen -t ed25519 -C "your@email.com"

# 2. 把公钥复制到远程服务器
ssh-copy-id user@host        # 自动把公钥追加到远程 ~/.ssh/authorized_keys

# 3. 之后直接 ssh 免密登录
ssh user@host
```

原理：本地持私钥、远程存公钥，连接时用私钥证明身份，无需输密码。

> 常见坑：`~/.ssh` 目录权限必须是 700、`authorized_keys` 是 600，否则免密不生效。

## 五、端口转发（隧道）

**本地转发**：把本地的端口流量，通过 ssh 隧道转发到远程某端口：

```bash
# 把本机 8080 端口转发到远程 192.168.1.50 的 80 端口
ssh -L 8080:192.168.1.50:80 user@跳板机
# 之后访问本机 localhost:8080，等于访问远程内网的 80
```

典型场景：**跳板机**——你只能 ssh 到一台公网机器，但想访问它背后内网的服务，用 `-L` 就能把内网服务「映射」到本地。

```bash
ssh -N -f -L 3306:内网数据库IP:3306 user@跳板机
# -N 不执行命令、-f 后台，纯做隧道
```

## 六、常见问题排查

**1. 连不上**

```bash
ssh -v user@host        # 加 -v 看详细过程，定位卡在哪一步
```

- `Connection refused`：端口没开、sshd 没起（检查 `ss -tlnp | grep :22`）。
- `Connection timed out`：网络不通或防火墙拦截（ping 测试连通性）。
- `Permission denied`：密码错、或账号被禁。

**2. 连接很慢**

通常是被远程的 DNS 反向解析卡住，可在远程 `/etc/ssh/sshd_config` 加 `UseDNS no`。

## 七、安全建议

| 建议 | 说明 |
|------|------|
| 用密钥登录 | 比密码安全，禁用密码登录（`PasswordAuthentication no`） |
| 禁用 root 直登 | 用普通用户 + sudo（`PermitRootLogin no`） |
| 改默认端口 | 把 22 改成别的，减少扫描 |
| 用密钥保护短语 | 私钥加 passphrase，丢了也不怕 |

## 八、小结

- `ssh 用户@主机` 远程登录，`ssh 用户@主机 命令` 远程执行单条命令。
- `-p` 端口、`-i` 私钥、`-v` 调试、`-L` 端口转发。
- 免密登录：`ssh-keygen` + `ssh-copy-id`，注意 `~/.ssh` 权限。
- 跳板机访问内网用 `-L` 本地端口转发。
- 连不上用 `-v` 排查，安全上优先密钥 + 禁用 root 直登。
