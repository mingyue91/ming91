---
title: "cd 命令详解：在目录之间自由切换"
description: "从零掌握 cd 命令：绝对路径与相对路径、特殊目录符号、cd - 快速返回，以及 shell 内建命令的概念"
date: 2026-12-16T00:00:00+08:00
slug: linux-cd-command
categories: ["Linux"]
tags: ["linux", "cd", "命令详解", "文件管理"]
draft: false
docs:
  - title: "cd(1p) 手册页"
    url: "https://man7.org/linux/man-pages/man1/cd.1p.html"
    desc: "cd 命令的 POSIX 手册页"
  - title: "Bash 手册 · 内建命令"
    url: "https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html"
    desc: "Bash 官方手册，cd 是 shell 内建命令（Builtin）的说明"
series: ["Linux文件与目录操作"]
series_weight: 2

---

`cd`（change directory）用来切换当前所在目录。它虽然简单，却是理解「路径」和「shell 内建命令」这两个核心概念的入口。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
cd /etc         # 切换到 /etc 目录
cd              # 不带参数，回到当前用户的家目录（等价于 cd ~）
cd ..           # 回到上一级目录
cd -            # 回到上一次所在的目录
```

### cd 的全部参数

`cd` 是 shell 内建命令，参数只有两个：

| 参数 | 含义 |
|------|------|
| `-L` | 逻辑路径（默认行为）：按符号链接的路径处理 |
| `-P` | 物理路径：解析符号链接，切换到真实目录 |

```bash
cd -L /data     # 默认，等价 cd /data
cd -P /data     # 若 /data 是软链接，切到它指向的真实目录
```

日常几乎用不到这两个参数，直接用 `cd 路径` 即可。了解它们是给脚本和「符号链接」场景准备的。

## 二、绝对路径 vs 相对路径

这是新手必须分清的概念：

- **绝对路径**：从根目录 `/` 开始写，如 `/etc/nginx/nginx.conf`，无论当前在哪都能定位。
- **相对路径**：从当前目录开始写，如 `./config`（当前目录下）、`../logs`（上一级的 logs）。

```bash
cd /etc/nginx           # 绝对路径，任何位置都有效
cd ../logs              # 相对路径，取决于当前在哪
```

> 判断技巧：以 `/` 开头的是绝对路径，其余是相对路径。`.` 表示当前目录、`..` 表示上一级。

## 三、特殊目录符号

| 符号 | 含义 | 示例 |
|------|------|------|
| `~` | 当前用户的家目录 | `cd ~` |
| `-` | 上一次所在的目录 | `cd -` |
| `.` | 当前目录 | `cd .`（原地不动） |
| `..` | 上一级目录 | `cd ..` |
| `/` | 根目录 | `cd /` |

`cd -` 是最常用的「后悔药」——在两个目录之间来回切换特别方便：

```bash
cd /etc/nginx        # 去 nginx 目录
cd /var/log          # 去日志目录
cd -                 # 立刻回到 /etc/nginx
cd -                 # 又回到 /var/log
```

## 四、cd 是 shell 内建命令

敲 `which cd` 你会发现它没有独立的可执行文件路径——因为 `cd` 是 **shell 内建命令（builtin）**，由 bash 直接实现，不是磁盘上的独立程序。

这带来一个关键区别：

```bash
cd /tmp              # 改变「当前 shell」的工作目录，持久有效
```

像 `ls`、`cat` 这类是外部命令（磁盘上有独立程序），而 `cd`、`pwd`（部分）、`echo`、`export` 等是内建命令。理解这个区别，能帮你明白为什么「脚本里 cd 之后，脚本外面的目录没变」这类问题——因为脚本是在**子 shell**里运行的，子 shell 的 cd 不影响父 shell。详见《[Shell 编程完全指南]({{< ref "linux-shell-guide" >}})》的子 shell 一节。

## 五、常见误区

1. **`cd` 后忘了自己在哪** → 随时 `pwd` 确认（见 `pwd` 命令详解）。
2. **相对路径搞反** → `cd ..` 是向上，不是进入子目录。
3. **目录名有空格** → 要加引号：`cd "my dir"` 或 `cd my\ dir`（用 `\` 转义空格）。

## 六、小结

- `cd 路径` 切换目录，`cd` 回家目录，`cd ..` 上一级，`cd -` 回上一次
- 以 `/` 开头是绝对路径，否则是相对路径
- `cd` 是 shell 内建命令，脚本里的 cd 不影响父 shell
