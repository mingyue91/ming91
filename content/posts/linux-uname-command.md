---
title: "uname 命令详解：查看系统与内核信息"
description: "从零掌握 uname 命令：查看内核版本、主机名、系统架构、发行版信息，以及 -a -r -m 等全部参数"
date: 2026-12-21T00:00:00+08:00
slug: linux-uname-command
categories: ["Linux"]
tags: ["linux", "uname", "命令详解", "系统管理"]
draft: false
docs:
  - title: "uname(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/uname.1.html"
    desc: "uname 命令的官方 man 手册页"
  - title: "GNU coreutils · uname"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#uname-invocation"
    desc: "GNU coreutils 官方手册中 uname 的章节说明"
series: ["Linux系统与进程"]
series_weight: 2

---

`uname`（unix name）查看**系统与内核**信息：内核版本、系统名、硬件架构等。排查兼容性问题、确认服务器配置时，第一件事往往就是 `uname`。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
uname            # 默认只输出系统名（Linux）
uname -a         # 输出全部信息（最常用）
```

```bash
uname -a
# Linux web-server-01 5.14.0-284.11.1.el9_2.x86_64 #1 SMP ... x86_64 x86_64 x86_64 GNU/Linux
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-a` / `--all` | 按顺序输出全部信息（等价以下所有组合） |
| `-s` / `--kernel-name` | 内核名称（Linux） |
| `-n` / `--nodename` | 网络节点主机名 |
| `-r` / `--kernel-release` | 内核版本号 |
| `-v` / `--kernel-version` | 内核编译版本/时间 |
| `-m` / `--machine` | 硬件架构（x86_64、aarch64 等） |
| `-p` / `--processor` | 处理器类型 |
| `-i` / `--hardware-platform` | 硬件平台 |
| `-o` / `--operating-system` | 操作系统名称（GNU/Linux） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

> `uname -a` 就相当于 `-s -n -r -v -m -p -i -o` 全开，一次看全。

## 三、核心参数详解

### `-a`：一次看全

```bash
uname -a
```

输出从左到右依次是：内核名、主机名、内核版本、编译信息、架构、操作系统。日常最常用，一条命令摸清机器底细。

### `-r`：只看内核版本

```bash
uname -r
# 5.14.0-284.11.1.el9_2.x86_64
```

装驱动、编译内核模块、判断某个功能是否支持时，常用 `-r` 精确拿到内核版本号。

### `-m`：看硬件架构

```bash
uname -m
# x86_64
```

判断下载软件包该选 x86_64 还是 aarch64（ARM）版本，就看 `uname -m`。

### `-n`：看主机名

```bash
uname -n        # 等价于 hostname 命令
```

### `-o` / `-s`：看系统名称

```bash
uname -s        # Linux
uname -o        # GNU/Linux
```

## 四、uname 与发行版信息的区别

`uname` 只能告诉你「内核」层面的信息，**看不到**具体的发行版（CentOS / Ubuntu 等）。要看发行版，用别的命令：

```bash
uname -r                # 内核版本，如 5.14.0-284.el9_2.x86_64

cat /etc/os-release     # 发行版信息（推荐，标准做法）
# NAME="CentOS Stream"
# VERSION="9"

cat /etc/redhat-release # CentOS/RHEL 专用，更简洁
# CentOS Stream release 9
```

> 记忆：`uname` 管「内核」，`/etc/os-release` 管「发行版」。两者别混。

## 五、实战

```bash
# 1. 摸清一台新服务器的底细
uname -a
cat /etc/os-release

# 2. 确认架构，选对软件包
uname -m          # x86_64 → 下载 amd64 包；aarch64 → 下载 arm64 包

# 3. 脚本里判断系统（跨发行版脚本常用）
uname -s          # 判断是 Linux 还是 Darwin(macOS)
```

## 六、小结

- `uname -a` 一次看全系统信息，`-r` 内核版本，`-m` 架构，`-n` 主机名
- `uname` 看内核，`cat /etc/os-release` 看发行版，两者分工不同
- 装驱动/编译模块看 `-r`，选软件包看 `-m`
