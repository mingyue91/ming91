---
title: "df 命令详解：查看磁盘空间使用情况"
description: "从零掌握 df 命令：查看磁盘分区容量与使用率、理解 inode、以人类可读格式显示，以及 -h -i -T 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-df-command
categories: ["Linux"]
tags: ["linux", "df", "命令详解", "磁盘管理"]
draft: false
docs:
  - title: "df(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/df.1.html"
    desc: "df 命令的官方 man 手册页"
  - title: "GNU coreutils · df"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#df-invocation"
    desc: "GNU coreutils 官方手册中 df 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 14

---

`df`（disk free）查看**文件系统**（磁盘分区/挂载点）的容量和剩余空间。磁盘满了会导致服务挂掉，`df` 是运维日常体检的必查项。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
df             # 查看所有已挂载文件系统的空间
df -h          # 以人类可读格式显示（GB/MB），最常用
```

```bash
df -h
# Filesystem      Size  Used Avail Use% Mounted on
# /dev/sda1        50G   30G   18G  63% /
# tmpfs           7.8G     0  7.8G   0% /dev/shm
# /dev/sdb1       100G   80G   20G  80% /data
```

关键列：

| 列 | 含义 |
|----|------|
| `Filesystem` | 文件系统（分区） |
| `Size` | 总容量 |
| `Used` | 已用 |
| `Avail` | 可用 |
| `Use%` | 使用率（**重点看这个**） |
| `Mounted on` | 挂载点 |

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-h` / `--human-readable` | 以人类可读格式显示（K/M/G） |
| `-H` / `--si` | 同上，但按 1000 进制（不是 1024） |
| `-i` / `--inodes` | 显示 inode 使用情况（而不是空间） |
| `-T` / `--print-type` | 显示文件系统类型（ext4/xfs 等） |
| `-t TYPE` / `--type=TYPE` | 只显示指定类型的文件系统 |
| `-x TYPE` / `--exclude-type=TYPE` | 排除指定类型的文件系统 |
| `-a` / `--all` | 显示所有文件系统（含 0 块的、虚拟的） |
| `-l` / `--local` | 只显示本地文件系统（排除网络盘） |
| `-P` / `--portability` | 用 POSIX 标准格式输出 |
| `--total` | 在末尾加一行总计 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、核心参数详解

### `-h`：人类可读（最常用）

默认 `df` 输出的数字是字节或 KB 块，很难读。加 `-h` 自动转成 K/M/G：

```bash
df          # 一堆 52428800 这样的数字
df -h       # 50G、30G 这样，一目了然
```

### `-T`：看文件系统类型

```bash
df -Th
# Filesystem     Type   Size  Used Avail Use% Mounted on
# /dev/sda1      xfs     50G   30G   18G  63% /
# tmpfs          tmpfs  7.8G     0  7.8G   0% /dev/shm
```

### `-i`：看 inode 使用情况（重要！）

磁盘空间没满，但**文件数量**也可能先满——每个文件/目录都要占用一个 inode。`df -i` 看 inode 使用率：

```bash
df -i
# Filesystem      Inodes  IUsed  IFree IUse% Mounted on
# /dev/sda1      3276800 120000 3156800    4% /
```

> 常见事故：磁盘还有空间，但报「No space left on device」，往往是 **inode 用完了**（比如塞了海量小文件）。`df -i` 能看到 `IUse%` 接近 100%。

### `-t` / `-x`：按类型筛选

```bash
df -hT -t xfs          # 只看 xfs 类型
df -hT -x tmpfs        # 排除 tmpfs（临时文件系统，通常不用管）
```

### 指定目录

`df` 也可以跟一个路径，只看它所在的文件系统：

```bash
df -h /data            # 看 /data 所在分区的空间
df -h /var/log         # 看日志目录所在分区还剩多少
```

## 四、df 与 du 的分工

| 命令 | 作用 |
|------|------|
| `df` | 看**整个文件系统/分区**的空间（宏观） |
| `du` | 看**具体目录/文件**占了多少空间（微观） |

磁盘满了先 `df -h` 定位是哪个分区满，再用 `du -sh` 找到底是哪个目录占了空间。

## 五、实战

```bash
# 1. 体检：所有分区使用率
df -h

# 2. 只看真实磁盘（排除临时文件系统）
df -h -x tmpfs

# 3. 检查 inode 是否耗尽
df -i

# 4. 排查磁盘快满的分区（脚本里常用）
df -h | awk 'NR>1 && $5+0 > 80 {print $1" "$5}'
```

## 六、小结

- `df -h` 看磁盘空间，`Use%` 列关注使用率
- `-T` 看文件系统类型，`-i` 看 inode（磁盘没满但报错先查它）
- `df` 看分区整体，`du` 看具体目录，两者配合排查磁盘问题
