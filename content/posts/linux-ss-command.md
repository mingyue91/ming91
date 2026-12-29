---
title: "ss 命令详解：查看网络连接的完整指南"
description: "从零掌握 ss：查看端口监听、网络连接、全部参数、ss 与 netstat 的区别，附端口排查实战"
date: 2026-12-29T00:00:00+08:00
slug: linux-ss-command
categories: ["Linux"]
tags: ["linux", "ss", "网络", "端口", "命令详解"]
draft: false
docs:
  - title: "ss(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/ss.8.html"
    desc: "ss 命令的官方 man 手册页"
series: ["Linux网络与远程"]
series_weight: 3

---

`ss`（socket statistics）用于**查看网络连接和监听端口**——哪些端口在监听、有哪些 TCP/UDP 连接、连接状态如何。它是 `netstat` 的现代替代品，速度更快、信息更全。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
ss -tlnp          # 查看所有监听的 TCP 端口（最常用）
```

输出：

```
State   Recv-Q Send-Q Local Address:Port   Peer Address:Port  Process
LISTEN  0      128    0.0.0.0:80           0.0.0.0:*          users:(("nginx",pid=1234,fd=6))
LISTEN  0      128    0.0.0.0:22           0.0.0.0:*          users:(("sshd",pid=567,fd=3))
```

关键字段：

| 字段 | 含义 |
|------|------|
| `State` | 连接状态（`LISTEN`=监听、`ESTAB`=已建立） |
| `Local Address:Port` | 本地地址和端口 |
| `Peer Address:Port` | 对端地址和端口 |
| `Process` | 占用这个端口的进程 |

> `0.0.0.0:80` 表示监听**所有网卡**的 80 端口；`127.0.0.1:3306` 表示只监听本机。

## 二、全部参数（按用途）

### 查什么（过滤）

| 参数 | 含义 |
|------|------|
| `-t` / `--tcp` | 只看 TCP |
| `-u` / `--udp` | 只看 UDP |
| `-a` / `--all` | 显示所有（包括监听和非监听） |
| `-l` / `--listening` | 只看监听状态的 |
| `-n` / `--numeric` | 不解析主机名（显示 IP 和端口号） |
| `-p` / `--processes` | 显示占用进程 |
| `-4` / `-6` | 只看 IPv4 / IPv6 |

### 怎么看（状态过滤）

| 参数 | 含义 |
|------|------|
| `state ESTAB` | 只看已建立的连接 |
| `state TIME-WAIT` | 只看指定状态 |
| `-s` / `--summary` | 显示统计汇总 |
| `-i` / `--info` | 显示 TCP 内部信息 |

### 其它

| 参数 | 含义 |
|------|------|
| `-r` / `--resolve` | 解析主机名 |
| `-e` / `--extended` | 显示扩展信息 |
| `-m` / `--memory` | 显示 socket 内存用量 |
| `-o` / `--options` | 显示计时器信息 |
| `--help` / `--version` | 帮助 / 版本 |

## 三、几个黄金组合

```bash
ss -tlnp          # 所有监听的 TCP 端口 + 进程（查「谁在监听哪个端口」）
ss -tn            # 所有 TCP 连接（不显示进程）
ss -tan           # 所有 TCP 连接，含监听和非监听
ss -u             # 所有 UDP
ss -s             # 连接统计汇总
```

**最常用的是 `ss -tlnp`**——想看看某台服务器「开了哪些端口、对应什么服务」，一条命令全清楚。

## 四、实战：端口排查

**1. 查某个端口被谁占用**

```bash
ss -tlnp | grep :80          # 看 80 端口被谁监听
ss -tlnp | grep :3306        # 看 MySQL 端口
```

**2. 查某服务有没有起来**

```bash
ss -tlnp | grep nginx        # nginx 有没有监听端口
ss -tlnp | grep sshd         # ssh 服务在不在
```

**3. 查当前有哪些已建立的连接**

```bash
ss -tn state established      # 所有已建立的 TCP 连接
ss -tn | grep :22             # 看 SSH 连接情况
```

**4. 检查是否有异常外连**

```bash
ss -tnp                       # 看所有连接和进程，留意陌生 IP 和不明进程
```

## 五、ss 和 netstat 的区别

`ss` 是 `netstat` 的**现代替代品**：

| | `ss` | `netstat` |
|--|------|-----------|
| 现状 | ✅ 现代推荐 | 老工具，逐步淘汰 |
| 速度 | 快（直接读内核） | 慢（读 /proc） |
| 信息 | 更全（含 socket 细节） | 较基础 |
| 参数 | `-tlnp` 等 | `-tlnp` 等（参数通用） |

> 好消息：两者参数几乎一样，你会 `netstat -tlnp`，就会 `ss -tlnp`。新系统直接上 `ss` 就行（有些极简系统甚至没装 netstat 了）。

## 六、小结

- `ss -tlnp` 看监听端口 + 进程，是端口排查第一命令。
- 参数：`-t/-u` 协议、`-l` 监听、`-n` 不解析、`-p` 进程、`-a` 全部、`-s` 汇总。
- 查端口占用：`ss -tlnp | grep :端口`。
- `ss` 是 `netstat` 的现代替代，参数通用、更快更全。
