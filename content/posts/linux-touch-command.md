---
title: "touch 命令详解：创建空文件与修改时间戳"
description: "从零掌握 touch 命令：创建空文件、修改访问/修改时间、把时间改成指定值，以及 -a -m -c -d -r -t 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-touch-command
categories: ["Linux"]
tags: ["linux", "touch", "命令详解", "文件管理"]
draft: false
docs:
  - title: "touch(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/touch.1.html"
    desc: "touch 命令的官方 man 手册页"
  - title: "GNU coreutils · touch"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#touch-invocation"
    desc: "GNU coreutils 官方手册中 touch 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 5

---

`touch` 的本职是**更新文件的时间戳**；当文件不存在时，它顺便创建一个空文件。所以它既是「改时间」的工具，也是最常用的「建空文件」命令。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
touch 文件名           # 文件不存在则创建空文件；存在则把时间更新为当前时间
```

```bash
touch note.txt        # 创建（或更新时间）note.txt
ls -l note.txt        # 查看，能看到最新的修改时间
```

日常最常用的场景就是「快速创建一个空文件」：

```bash
touch .gitkeep        # 在空目录里放个占位文件，让 git 能跟踪这个目录
touch log/access.log  # 预创建一个空日志文件
```

## 二、全部参数

`touch` 的参数完整列出：

| 参数 | 含义 |
|------|------|
| `-a` | 只改**访问时间**（atime） |
| `-m` | 只改**修改时间**（mtime） |
| `-c` / `--no-create` | 文件不存在时**不创建**（默认会创建） |
| `-d` / `--date=STRING` | 把时间设为指定日期时间（如 `-d "2026-01-01 12:00"`） |
| `-r` / `--reference=FILE` | 把时间设为**和指定文件一样** |
| `-t STAMP` | 用 `[[CC]YY]MMDDhhmm[.ss]` 格式指定时间 |
| `-h` / `--no-dereference` | 操作**符号链接本身**的时间，而不是它指向的目标 |
| `-f` | 忽略（为兼容保留，无实际作用） |
| `--time=WORD` | 配合 `-a`/`-m` 指定改哪种时间：`atime`/`access`/`use` 或 `mtime`/`modify` |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、核心参数详解

### 一个文件有三个时间

先搞清楚概念。Linux 里每个文件记录三个时间：

| 时间 | 含义 | 查看方式 |
|------|------|----------|
| atime | 访问时间（上次读取） | `ls -lu` |
| mtime | 修改时间（内容改动，**最常用**） | `ls -l`（默认显示的就是它） |
| ctime | 状态改动时间（权限/属主等元信息变化） | `ls -lc` |

日常说「文件时间」几乎都指 mtime。`touch` 默认把 atime 和 mtime 一起更新。

### `-a` / `-m`：只改其中一个

```bash
touch file            # atime 和 mtime 都更新为当前时间
touch -a file         # 只更新 atime
touch -m file         # 只更新 mtime（最常用：让文件「看起来刚改过」）
```

### `-d` / `-t`：把时间改成指定值

```bash
touch -d "2026-01-01 12:00:00" file       # 改成指定时间
touch -d "yesterday" file                 # 改成昨天（支持相对日期）
touch -d "2 hours ago" file               # 改成 2 小时前

touch -t 202601011200.00 file             # 等价，用 -t 的固定格式
```

> `-d` 用人类可读的日期（灵活），`-t` 用 `MMDDhhmm` 这种紧凑格式。新手用 `-d` 更直观。

### `-r`：时间抄另一个文件

让两个文件时间一致，常用于「批量造出和源文件同时间戳的文件」：

```bash
touch -r 源文件 目标文件      # 目标文件的时间变得和源文件一样
```

### `-c`：不存在就不创建

默认 `touch 不存在的文件` 会创建它。加了 `-c` 就只更新已存在的文件、绝不新建：

```bash
touch -c existing.txt    # 更新；若不存在则什么都不做
```

## 四、实战：批量造测试文件

```bash
# 一次创建 10 个空文件 file1.txt ~ file10.txt
touch file{1..10}.txt

# 把这些文件的时间都改成昨天
touch -d "yesterday" file*.txt
```

## 五、小结

- `touch 文件`：不存在则建空文件，存在则更新时间
- `-m` 只改修改时间，`-a` 只改访问时间
- `-d`/`-t` 改指定时间，`-r` 抄别的文件的时间
- `-c` 存在才改、不新建
