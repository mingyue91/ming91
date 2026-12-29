---
title: "head 命令详解：查看文件开头"
description: "从零掌握 head 命令：查看文件前几行、指定行数或字节数，以及 -n -c -q -v 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-head-command
categories: ["Linux"]
tags: ["linux", "head", "命令详解", "文本处理"]
draft: false
docs:
  - title: "head(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/head.1.html"
    desc: "head 命令的官方 man 手册页"
  - title: "GNU coreutils · head"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#head-invocation"
    desc: "GNU coreutils 官方手册中 head 的章节说明"
series: ["Linux文本处理"]
series_weight: 1

---

`head` 输出文件的**开头部分**（默认前 10 行）。快速看一眼文件长啥样、确认格式时最常用。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
head 文件名           # 输出前 10 行
head 文件1 文件2     # 一次看多个文件（会带文件名标题）
```

```bash
head /etc/passwd     # 看看 passwd 文件开头长什么样
```

## 二、全部参数

`head` 参数很少，完整列出：

| 参数 | 含义 |
|------|------|
| `-n NUM` / `--lines=NUM` | 输出前 NUM 行（默认 10） |
| `-c NUM` / `--bytes=NUM` | 输出前 NUM 个字节 |
| `-q` / `--quiet` / `--silent` | 多文件时不打印文件名标题 |
| `-v` / `--verbose` | 总是打印文件名标题（单文件也打印） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、核心参数详解

### `-n`：指定行数

```bash
head file              # 默认前 10 行
head -n 20 file        # 前 20 行
head -5 file           # 简写：前 5 行（-n 可省略）
head -n -3 file        # 负数：去掉最后 3 行，输出其余全部
```

> 负数用法很实用：`head -n -1` 输出「除了最后一行」的所有内容。

### `-c`：指定字节数

```bash
head -c 100 file       # 前 100 个字节
head -c 1K file        # 前 1KB（支持 K/M/G 后缀）
```

字节和行的区别：`-n` 按「行」算，`-c` 按「字节」算，适合处理二进制或需要精确截取的场景。

### `-q` / `-v`：控制文件名标题

默认看多个文件时，`head` 会在每个文件内容前加一行文件名标题：

```bash
head a.txt b.txt
# ==> a.txt <==
# ...a 的内容...
# ==> b.txt <==
# ...b 的内容...
```

`-q` 去掉这些标题，`-v` 强制单文件也显示标题。

## 四、head 与 tail / cat / less 的分工

| 命令 | 适用场景 |
|------|----------|
| `head` | 只看**开头** |
| `tail` | 只看**结尾**（如日志最新内容） |
| `cat` | 文件短，一次看完 |
| `less` | 文件长，翻页浏览 |

## 五、实战：配合管道

```bash
# 只看日志文件前 20 行
head -n 20 app.log

# 取命令输出的前几条
ls -lt | head -5        # 最近修改的 5 个文件
ps aux | head           # 看进程表头（前 10 行）

# 统计访问量最高的 10 个 IP（head 取前 10）
cat access.log | awk '{print $1}' | sort | uniq -c | sort -rn | head -10
```

## 六、小结

- `head 文件` 看前 10 行，`-n` 指定行数，`-c` 指定字节数
- `-n -N` 去掉末尾 N 行，`-q`/`-v` 控制文件名标题
- 看开头用 `head`，看结尾用 `tail`，长文件用 `less`
