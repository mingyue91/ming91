---
title: "free 命令详解：查看内存与交换分区"
description: "从零掌握 free 命令：查看物理内存、交换分区（swap）使用情况，理解 buffer/cache 与 available 的区别，以及 -h -m -g -s 等全部参数"
date: 2026-12-23T00:00:00+08:00
slug: linux-free-command
categories: ["Linux"]
tags: ["linux", "free", "命令详解", "系统操作"]
draft: false
docs:
  - title: "free(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/free.1.html"
    desc: "free 命令的官方 man 手册页"
  - title: "procps-ng 项目"
    url: "https://gitlab.com/procps-ng/procps"
    desc: "free 所属的 procps-ng 工具集"
series: ["Linux系统与进程"]
series_weight: 5

---

`free` 用来**查看系统内存（RAM）和交换分区（swap）的使用情况**。服务器变慢、怀疑内存不够时，它是第一个要敲的命令。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
free -h
#                total        used        free      shared  buff/cache   available
# Mem:           7.6Gi       2.1Gi       1.2Gi       214Mi       4.3Gi       5.1Gi
# Swap:          2.0Gi       0.0Gi       2.0Gi
```

加 `-h`（human）用人类可读的单位（Ki/Mi/Gi）显示，不加则默认是 KiB。

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-b` / `--bytes` | 以字节为单位显示 |
| `-k` / `--kibi` | 以 KiB 为单位（默认） |
| `-m` / `--mebi` | 以 MiB 为单位 |
| `-g` / `--gibi` | 以 GiB 为单位 |
| `--tebi` | 以 TiB 为单位 |
| `--pebi` | 以 PiB 为单位 |
| `-h` / `--human` | 自动选择合适单位，人类可读（最常用） |
| `-w` / `--wide` | 宽格式，把 buff/cache 拆成两列显示 |
| `-c N` / `--count N` | 连续显示 N 次后退出 |
| `-s N` / `--seconds N` | 每隔 N 秒刷新一次（配合 `-c` 使用） |
| `-t` / `--total` | 增加一行总计（Mem + Swap 之和） |
| `-s` 不带 `-c` 时 | 持续刷新，直到手动 Ctrl+C |
| `--si` | 用 1000 进制（KB/MB/GB）而非 1024 进制 |
| `-l` / `--lohi` | 显示最低/最高内存统计 |
| `-L` / `--line` | 只显示一行（适合脚本解析） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、核心：看懂每一列

`free` 的列名是最容易让新手困惑的地方，尤其 `free` 列「几乎为 0」其实是**正常现象**：

| 列 | 含义 |
|------|------|
| `total` | 总内存 |
| `used` | 已用内存（不含 buffer/cache） |
| `free` | 完全空闲、未被使用的内存 |
| `shared` | 多个进程共享的内存（tmpfs 等） |
| `buff/cache` | 内核用来做磁盘缓冲和页面缓存的内存 |
| `available` | **真正还能拿给新程序用的内存**（最重要的一列） |

### 关键认知：`free` 低不代表内存不够

Linux 会把空闲内存拿去做**缓存（cache）**加速磁盘读写。这部分内存在「内存不够用时」会被自动释放，所以：

> **判断内存够不够，看 `available`，而不是 `free`。**

```bash
# 这台机器 free 只有 200Mi，但 available 有 5Gi，其实很宽裕
free -h
#               total        used        free  buff/cache   available
# Mem:           7.6Gi       2.1Gi       200Mi       5.3Gi       5.1Gi
```

只有当 `available` 也很小、同时 swap 占用飙高时，才真正内存紧张。

## 四、实战：持续监控内存

```bash
# 每 2 秒刷新一次，连续 5 次
free -h -s 2 -c 5

# 只看一行（写脚本/监控告警用）
free -h -t | head -2
```

配合 `-t` 看总计：

```bash
free -ht
#                total        used        free      shared  buff/cache   available
# Mem:           7.6Gi       2.1Gi       200Mi       214Mi       5.3Gi       5.1Gi
# Swap:          2.0Gi       0.0Gi       2.0Gi
# Total:         9.6Gi       2.1Gi       2.2Gi
```

## 五、swap 交换分区是什么

`Swap` 那行显示交换分区。当物理内存不够时，系统会把不常用的内存数据挪到磁盘上的 swap 区「换出」，腾出内存。

- **swap 用得多**：说明物理内存紧张，靠硬盘顶着（会变慢）
- **swap 几乎不用**：正常，说明内存够用

```bash
free -h          # 看 Swap 的 used 是不是很大
```

## 六、小结

- `free -h` 查看内存和 swap，`-h` 用人类可读单位
- 判断内存够不够看 **`available`** 列，不是 `free` 列（cache 会自动释放）
- `-s N` 定时刷新、`-c N` 限次数、`-t` 加总计，适合监控和脚本
- swap 占用高 = 物理内存紧张的信号
