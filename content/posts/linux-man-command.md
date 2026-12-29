---
title: "man 命令详解：查阅手册页"
description: "从零掌握 man 命令：查看命令帮助手册、理解手册章节编号、搜索手册，以及 -k -f 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-man-command
categories: ["Linux"]
tags: ["linux", "man", "命令详解", "帮助文档"]
draft: false
docs:
  - title: "man(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/man.1.html"
    desc: "man 命令的官方 man 手册页"
  - title: "man-db 官方主页"
    url: "https://man-db.nongnu.org/"
    desc: "man 命令所属的 man-db 项目主页"
series: ["Linux文件与目录操作"]
series_weight: 15

---

`man`（manual）查看命令的**帮助手册**。它是 Linux 最权威、最完整的文档来源——遇到任何命令不会用，第一反应就该是 `man`。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
man 命令名           # 打开该命令的手册页
```

```bash
man ls               # 查看 ls 的手册
man tar              # 查看 tar 的手册
```

打开后进入分页浏览（默认用 `less`），常用操作：

| 按键 | 作用 |
|------|------|
| `j` / `↓` | 向下翻一行 |
| `k` / `↑` | 向上翻一行 |
| `空格` / `f` | 向下翻一页 |
| `b` | 向上翻一页 |
| `/关键词` | 搜索，`n` 下一个、`N` 上一个 |
| `g` | 跳到开头 |
| `G` | 跳到结尾 |
| `q` | 退出 |

## 二、理解手册章节编号

`man` 手册分很多「章节（section）」，同一个名字可能出现在不同章节，含义不同。看命令后的数字：

```bash
man ls        # 打开 ls(1)，1 是章节号
man 5 passwd  # 明确打开第 5 章的 passwd（配置文件格式）
```

常见章节：

| 章节 | 内容 |
|------|------|
| 1 | 用户命令（`ls`、`cd` 等） |
| 2 | 系统调用 |
| 3 | 库函数 |
| 4 | 设备文件 |
| 5 | 配置文件格式 |
| 6 | 游戏 |
| 7 | 杂项/协议 |
| 8 | 系统管理命令（`mount`、`shutdown` 等，需 root） |

> 典型例子：`passwd` 既是命令（第 1 章），也是 `/etc/passwd` 文件格式（第 5 章）。`man passwd` 默认打开命令；要查文件格式用 `man 5 passwd`。

## 三、全部参数

| 参数 | 含义 |
|------|------|
| `-k KEYWORD` / `--apropos` | 按关键词搜索手册（列出所有相关条目） |
| `-f NAME` / `--whatis` | 简短说明一个命令是干嘛的 |
| `-a` | 依次显示所有匹配章节的手册 |
| `-w` / `--where` | 只显示手册文件路径，不打开 |
| `-s SECTION` | 指定章节 |
| `-P PAGER` | 指定分页器（默认 less） |
| `-M PATH` | 指定手册搜索路径 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 四、核心参数详解

### `-f`：一句话说明命令是干嘛的

```bash
man -f ls
# ls (1) - list directory contents
```

等价于 `whatis` 命令。

### `-k`：不知道命令名，按关键词搜

忘了命令叫什么、只记得是「看磁盘空间的」，用 `-k` 搜：

```bash
man -k disk        # 列出所有和 disk 相关的手册条目
man -k "list directory"   # 搜「列出目录」
```

等价于 `apropos` 命令。

### `-a`：查看所有章节

```bash
man -a passwd      # 先看第 1 章（命令），按 q 后再看第 5 章（文件格式）
```

### `-w`：只看手册文件在哪

```bash
man -w ls
# /usr/share/man/man1/ls.1.gz
```

## 五、手册页的结构

一篇 man 手册通常长这样，学会按需跳读：

| 段落 | 内容 |
|------|------|
| NAME | 命令名 + 一句话说明 |
| SYNOPSIS | 语法格式（**重点看，看参数怎么用**） |
| DESCRIPTION | 详细说明 |
| OPTIONS | 全部参数（**最常查的部分**） |
| EXAMPLES | 示例 |
| SEE ALSO | 相关命令 |

> 用 `/OPTIONS` 可以直接跳到参数部分，是查 man 的高效技巧。

## 六、小结

- `man 命令` 查手册，`q` 退出，`/关键词` 搜索，`/OPTIONS` 跳参数
- 章节号有讲究：命令在 1 章，配置文件在 5 章，系统管理在 8 章
- 忘了命令名用 `man -k 关键词`，只想知道是干嘛的用 `man -f 命令`
- man 是「授人以渔」的工具，学会用它比背任何命令都重要
