---
title: "su 命令详解：切换用户的完整指南"
description: "从零掌握 su：切换用户、全部参数、su 与 su - 的区别（环境变量关键差异）、su 与 sudo 的对比，附安全建议"
date: 2026-12-29T00:00:00+08:00
slug: linux-su-command
categories: ["Linux"]
tags: ["linux", "su", "切换用户", "用户管理", "命令详解"]
draft: false
docs:
  - title: "su(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/su.1.html"
    desc: "su 命令的官方 man 手册页"
series: ["Linux用户与权限"]
series_weight: 6

---

`su`（switch user）用于**切换用户身份**。默认不带参数是切换到 root，也可以切换到任意指定用户。它是比 `sudo` 更老、更「彻底」的提权方式。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。su 与 sudo 的对比、现代为什么更推荐 sudo，见《[Linux 基础命令通览]({{< ref "linux-basic-commands-overview" >}})》和 [sudo 命令详解]({{< ref "linux-sudo-command" >}})。

## 一、最基础的用法

```bash
su              # 切换到 root（需 root 密码）
su alice        # 切换到 alice（需 alice 密码）
```

切换后，你就进入了目标用户的 Shell，`whoami` 会显示新身份。退出切换用 `exit`（或 Ctrl+D）。

```bash
su              # 输入 root 密码
whoami          # root
exit            # 退回原用户
```

> 关键：`su` 要的是**目标用户的密码**（切 root 要 root 密码，切 alice 要 alice 密码），而 `sudo` 要的是**你自己的密码**。这是两者最本质的区别之一。

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-` / `-l` / `--login` | 以「登录 Shell」方式切换，加载目标用户的完整环境 |
| `-c CMD` / `--command=CMD` | 切换后执行一条命令，然后退出（不进入交互 Shell） |
| `-m` / `-p` / `--preserve-environment` | 保留当前环境变量（不重置） |
| `-s SHELL` / `--shell=SHELL` | 指定切换后使用的 Shell |
| `-g GROUP` / `--group=GROUP` | 指定主组 |
| `--help` / `--version` | 帮助 / 版本 |

最常用：

```bash
su -                    # 完整切换到 root 的登录环境
su - alice              # 完整切换到 alice
su -c "whoami" alice    # 以 alice 身份执行一条命令
```

## 三、`su` 和 `su -` 的区别（最重要的一节）

这是 su 命令最经典、最容易踩的坑。**`su` 和 `su -` 差别巨大**：

| 用法 | 是否加载登录环境 | 效果 |
|------|----------------|------|
| `su` | ❌ 不加载 | 只换身份，`HOME`、`PATH` 等环境变量还是原来的 |
| `su -` | ✅ 完整加载 | 完全模拟目标用户登录，环境变量、家目录、PATH 全部切换 |

**实际体会**：

```bash
su          # 切到 root，但 pwd 还在原来的目录，$PATH 还是普通用户的
su -        # 切到 root，pwd 变成 /root，$PATH 是 root 的完整路径
```

**为什么 `su -` 更常用？**

root 的一些命令在系统路径 `/usr/sbin`、`/sbin` 里，这些路径只有 root 的 `PATH` 才包含。用 `su`（不加 `-`）切过去后 `PATH` 没变，可能敲 `ifconfig`、`fdisk` 这类命令会「找不到命令」；用 `su -` 就不会。

> 记住：**切 root 干活，几乎总是用 `su -`，而不是 `su`**。这条习惯能避免一堆「command not found」的诡异问题。

## 四、`-c`：临时以某用户执行一条命令

不想进入交互 Shell，只想以某用户身份跑一条命令，用 `-c`：

```bash
su -c "whoami" - alice      # 以 alice 身份执行 whoami，输出 alice
su -c "ls /root" -          # 以 root 身份执行 ls /root
```

> 注：`-c` 后面的 `-` 是告诉 su 用登录环境。`su - alice -c "命令"` 也能写。

## 五、su 和 sudo 怎么选

| 维度 | `su` | `sudo` |
|------|-----|--------|
| 密码 | 目标用户的密码 | 你自己的密码 |
| 范围 | 进入一个持续的身份 | 只提权一条命令 |
| 审计 | 较难（只知道 root 在操作） | 每条都有日志，能追责 |
| 现代推荐 | 老方式，逐渐少用 | ✅ 现代标准 |

**什么时候还用 su？**

- 没有配置 sudo、只有 root 密码可用时。
- 需要临时「变成」某个**非 root** 用户（比如 postgres、nginx）干一堆活时，`su - postgres` 比反复 `sudo -u postgres` 方便。

**日常运维还是优先 sudo**：用完即退、有审计日志、不用泄露 root 密码。

## 六、安全建议

1. **能 `sudo 单条命令` 就绝不 `su` 常驻 root**，避免「忘了退」一路裸奔。
2. 切 root 用 `su -`（带横杠），环境才完整。
3. `su -c` 执行临时命令，别老进交互 Shell。
4. 服务器上**禁用 root 的 SSH 登录 + 用 sudo**，是最常见的安全加固组合。

## 七、小结

- `su` 切到 root（默认）、`su 用户` 切到指定用户，退出用 `exit`。
- **`su -` 加载完整登录环境，`su` 不加载**——切 root 干活用 `su -`。
- `-c` 临时执行一条命令、`-m` 保留环境、`-s` 指定 Shell。
- `su` 要目标用户密码、`sudo` 要自己密码；日常优先 `sudo`，`su` 主要用于切非 root 服务用户。
