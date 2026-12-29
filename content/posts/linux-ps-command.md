---
title: "ps 命令详解：查看进程状态"
description: "从零掌握 ps 命令：查看进程、理解 aux 与 -ef 两种风格、按用户/CPU/内存排序，以及全部常用参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-ps-command
categories: ["Linux"]
tags: ["linux", "ps", "命令详解", "进程管理"]
draft: false
docs:
  - title: "ps(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/ps.1.html"
    desc: "ps 命令的官方 man 手册页"
  - title: "procps-ng 官方仓库"
    url: "https://gitlab.com/procps-ng/procps"
    desc: "ps 所属的 procps-ng 项目源码与文档"
series: ["Linux系统与进程"]
series_weight: 7

---

`ps`（process status）查看系统当前运行的**进程**。它是排查「系统在跑什么、哪个进程占资源、进程卡没卡」的核心命令。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
ps               # 只显示当前终端里的进程（很少用）
ps -ef           # 显示所有进程（Unix 风格）
ps aux           # 显示所有进程，带 CPU/内存占用（BSD 风格，最常用）
```

```bash
ps aux | head    # 看最前面的几个进程
```

## 二、先认识两种风格

`ps` 历史悠久，参数有**两套风格**，容易绕晕：

| 风格 | 写法 | 特点 |
|------|------|------|
| Unix 风格 | `ps -ef`（带 `-`） | 简洁，配合 `grep` 常用 |
| BSD 风格 | `ps aux`（不带 `-`） | 信息更全，带 CPU/内存百分比 |

日常看进程占用、排查资源问题，用 `ps aux` 最多。

## 三、全部参数

### Unix 风格（带 `-`）

| 参数 | 含义 |
|------|------|
| `-e` / `-A` | 显示所有进程 |
| `-f` | 完整格式（显示父进程、启动时间等更多列） |
| `-l` | 长格式（更详细，含优先级、状态码） |
| `-u USER` | 只看指定用户的进程 |
| `-p PID` | 只看指定 PID 的进程 |
| `-C CMD` | 只看指定命令名的进程 |
| `-o FORMAT` | 自定义输出列 |
| `--sort` | 指定排序列 |

### BSD 风格（不带 `-`）

| 参数 | 含义 |
|------|------|
| `a` | 显示所有终端的进程（不仅当前终端） |
| `u` | 以用户为中心的格式（含 CPU/内存） |
| `x` | 显示无终端的进程（守护进程等） |
| `e` | 显示环境变量 |
| `f` | 显示进程树（父子关系） |

> 记忆：`ps aux` 里的 `a`（所有终端）+ `u`（用户格式）+ `x`（无终端进程）三连，等于「看全系统所有进程的详细情况」。

## 四、核心用法详解

### `ps aux`：最常用，看全部进程资源占用

```bash
ps aux
# USER  PID  %CPU %MEM   VSZ   RSS TTY  STAT START   TIME COMMAND
# root    1   0.0  0.2 16900 12300 ?    Ss   09:00   0:01 /usr/lib/systemd/systemd
# ...
```

关键列说明：

| 列 | 含义 |
|----|------|
| `USER` | 进程属于谁 |
| `PID` | 进程 ID |
| `%CPU` / `%MEM` | CPU / 内存占用百分比 |
| `VSZ` / `RSS` | 虚拟内存 / 实际物理内存（KB） |
| `STAT` | 进程状态（见下） |
| `START` | 启动时间 |
| `TIME` | 累计占用 CPU 时间 |
| `COMMAND` | 启动命令 |

### `ps -ef`：简洁版，配合 grep 查特定进程

```bash
ps -ef | grep nginx     # 找 nginx 进程
ps -ef | grep sshd
```

### STAT 状态码（排查进程卡没卡的钥匙）

`ps aux` 的 STAT 列，字母代表进程状态：

| 状态 | 含义 |
|------|------|
| `R` | 正在运行 |
| `S` | 睡眠（可被唤醒，最常见） |
| `D` | 不可中断睡眠（通常在等 IO，**杀不掉**） |
| `Z` | 僵尸进程（已结束但父进程没回收） |
| `T` | 停止（被挂起） |
| 附加 `s` | 会话领导者 |
| 附加 `l` | 多线程 |
| 附加 `<` | 高优先级 |
| 附加 `+` | 前台进程组 |

> 常见问题：进程是 `D` 状态（等 IO 卡住）时，`kill` 也杀不掉，只能等 IO 恢复或重启。`Z` 僵尸进程本身不占资源，但太多说明父进程没写好 `wait`。

### 按 CPU / 内存排序

```bash
ps aux --sort=-%cpu | head    # 按 CPU 占用降序，找最耗 CPU 的进程
ps aux --sort=-%mem | head    # 按内存占用降序
```

### 看进程树（父子关系）

```bash
ps auxf          # BSD 风格：树形显示
ps -ef --forest  # Unix 风格：同样树形显示
```

## 五、实战

```bash
# 1. 找最耗内存的 5 个进程
ps aux --sort=-%mem | head -6

# 2. 查某个进程是否在跑
ps -ef | grep nginx | grep -v grep

# 3. 看某个进程的 PID（脚本里常用）
pgrep nginx          # 直接输出 PID，比 ps+grep 更简洁

# 4. 看进程树，理清父子关系
ps -ef --forest
```

## 六、小结

- `ps aux` 看全部进程资源占用，`ps -ef` 简洁配合 grep
- 记住 `-e/-A`（所有）、`-f`（完整）、`-u`（用户）、`-p`（PID）
- 关注 `%CPU %MEM` 找资源大户，`STAT` 列判断进程卡没卡
- 排序用 `--sort=-%cpu`，找 PID 用 `pgrep` 更简单
