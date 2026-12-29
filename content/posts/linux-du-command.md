---
title: "du 命令详解：查看目录/文件占用空间"
description: "从零掌握 du 命令：统计目录或文件占用的磁盘空间、按大小排序找出大文件，以及 -s -h -a 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-du-command
categories: ["Linux"]
tags: ["linux", "du", "命令详解", "磁盘管理"]
draft: false
docs:
  - title: "du(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/du.1.html"
    desc: "du 命令的官方 man 手册页"
  - title: "GNU coreutils · du"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#du-invocation"
    desc: "GNU coreutils 官方手册中 du 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 13

---

`du`（disk usage）统计**目录或文件**占用的磁盘空间。磁盘满了，先用 `df` 定位是哪个分区满，再用 `du` 找出到底是谁占的空间。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
du 目录/文件         # 显示该目录（含子目录）每个子目录的占用
du -sh 目录          # 只看整个目录总共占多少（最常用）
```

```bash
du -sh /var/log      # 看日志目录总共多大
du -sh *             # 看当前目录下每个文件/子目录多大
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-s` / `--summarize` | 只显示总计（不列出每个子目录） |
| `-h` / `--human-readable` | 人类可读格式（K/M/G） |
| `-a` / `--all` | 显示所有文件（默认只统计目录） |
| `-c` / `--total` | 在末尾加一个总计行 |
| `-d N` / `--max-depth=N` | 只统计到第 N 层子目录 |
| `-L` / `--dereference` | 跟随符号链接统计 |
| `-x` / `--one-file-system` | 不跨越文件系统边界 |
| `-b` / `--bytes` | 以字节显示 |
| `-k` | 以 KB 显示（默认） |
| `-m` | 以 MB 显示 |
| `--exclude=PATTERN` | 排除匹配的文件/目录 |
| `--time` | 显示每个目录的修改时间 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、核心参数详解

### `-s`：只显示总计

默认 `du` 会把目录下**每个子目录**都列一遍，输出很长。加 `-s`（summarize）只看总数：

```bash
du /var/log          # 列出一大堆子目录的占用
du -s /var/log       # 只有一行：整个 /var/log 的总大小
```

### `-h`：人类可读

和 `df -h` 一样，把字节转成 K/M/G：

```bash
du -sh /data         # 1.2G，而不是 1234567890
```

### `-a`：也统计文件

默认 `du` 只统计目录。想看每个文件的大小，加 `-a`：

```bash
du -ah 目录          # 目录和文件都列出来
```

### `-d N`：控制层级

`-d 1` 只统计第一层子目录，`-d 2` 统计到第二层……适合逐层定位：

```bash
du -h -d 1 /var      # 只看 /var 下一层每个目录多大
du -h -d 2 /var      # 看到第二层
```

### `--exclude`：排除某些项

```bash
du -sh --exclude="*.log" /data     # 统计时排除日志文件
```

## 四、实战：找出谁占满了磁盘

排查磁盘满的标准套路：

```bash
# 1. 看哪个分区满
df -h

# 2. 进入该分区，逐层找大目录
cd /data
du -h -d 1          # 看第一层各目录大小

# 3. 深入最大的那个目录，继续 -d 1，直到定位

# 4. 或一步到位：列出最大的 10 个目录/文件
du -ah /data | sort -rh | head -10
```

```bash
# 找出当前目录下最大的 10 个文件（配合 find/sort）
du -ah /data 2>/dev/null | sort -rh | head -10
```

## 五、df 与 du 的分工

| 命令 | 作用 |
|------|------|
| `df` | 看**分区**整体空间（宏观） |
| `du` | 看**目录/文件**具体占用（微观） |

先 `df` 定位满的分区，再 `du` 定位占空间的目录，是排查磁盘问题的标准流程。

## 六、小结

- `du -sh 目录` 看总大小，`-a` 也看文件，`-d N` 控制层级
- 磁盘满了：先 `df -h` 找分区，再 `du -h -d 1` 逐层找大目录
- 直接排大文件：`du -ah 目录 | sort -rh | head`
