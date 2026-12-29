---
title: "top 命令详解：实时监控系统与进程"
description: "从零掌握 top 命令：实时查看 CPU、内存、负载和进程排行，理解各字段含义、交互式按键（排序/杀进程）、按 CPU/内存排序，以及 htop 对比"
date: 2026-12-23T00:00:00+08:00
slug: linux-top-command
categories: ["Linux"]
tags: ["linux", "top", "命令详解", "系统操作"]
draft: false
docs:
  - title: "top(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/top.1.html"
    desc: "top 命令的官方 man 手册页"
  - title: "procps-ng 项目"
    url: "https://gitlab.com/procps-ng/procps"
    desc: "top 所属的 procps-ng 工具集"
series: ["Linux系统与进程"]
series_weight: 6

---

`top` 是 Linux 的**实时进程监控工具**：动态刷新显示系统负载、CPU/内存占用、以及哪些进程最耗资源。机器卡了、负载高了，`top` 是揪出「元凶进程」的第一工具。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
top          # 启动，进入实时监控界面，按 q 退出
```

启动后界面分上下两部分：

```
top - 10:52:31 up 45 days,  3:14,  2 users,  load average: 0.08, 0.15, 0.10
Tasks: 203 total,   1 running, 202 sleeping,   0 stopped,   0 zombie
%Cpu(s):  1.2 us,  0.5 sy,  0.0 ni, 98.0 id,  0.2 wa,  0.0 hi,  0.1 si,  0.0 st
MiB Mem :   7788.0 total,   1230.5 free,   2140.0 used,   4417.5 buff/cache
MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   5100.0 avail Mem

  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
 1234 root      20   0  400000  80000  30000 S   5.3   1.0   0:12.34 java
```

上半部分是**系统汇总**，下半部分是**进程列表**。

## 二、全部参数（命令行选项）

| 参数 | 含义 |
|------|------|
| `-b` / `--batch` | 批处理模式，输出适合重定向/脚本，不交互 |
| `-c` / `--command` | 显示完整命令行（含参数） |
| `-d N` / `--delay N` | 刷新间隔，单位秒（默认 3 秒） |
| `-n N` / `--iterations N` | 刷新 N 次后退出（常配合 `-b`） |
| `-p PID` / `--pid PID` | 只监控指定 PID 的进程 |
| `-u USER` / `--user USER` | 只看某用户的进程 |
| `-H` / `--threads` | 显示线程而非进程 |
| `-i` / `--idle` | 不显示空闲/僵尸进程 |
| `-o FIELD` / `--sort FIELD` | 按指定字段排序（如 `-o %MEM`） |
| `-O` / `--list-fields` | 列出所有可排序的字段名 |
| `-1` | 单 CPU 模式（汇总所有核） |
| `-h` / `--help` | 显示帮助 |
| `-v` / `--version` | 显示版本 |

### 常用组合

```bash
top -b -n 1 > top.txt       # 抓一次快照存文件（脚本/监控常用）
top -d 1                    # 每 1 秒刷新一次
top -p 1234                 # 只看 PID 1234
top -u nginx                # 只看 nginx 用户的进程
top -o %MEM                 # 按内存占用排序启动
```

## 三、核心：看懂上半部分（系统汇总）

### 第一行：任务概况

```
top - 10:52:31 up 45 days,  3:14,  2 users,  load average: 0.08, 0.15, 0.10
```

就是 `uptime` 的信息：当前时间、开机时长、在线用户、平均负载。

### CPU 行

```
%Cpu(s):  1.2 us,  0.5 sy,  0.0 ni, 98.0 id,  0.2 wa,  0.0 hi,  0.1 si,  0.0 st
```

| 缩写 | 含义 |
|------|------|
| `us` | 用户态 CPU（用户程序占用） |
| `sy` | 内核态 CPU（系统调用占用） |
| `ni` | 低优先级（nice）进程占用 |
| `id` | **空闲**（idle），越高越闲 |
| `wa` | **等待 IO**（wait），高说明磁盘是瓶颈 |
| `hi` / `si` | 硬中断 / 软中断 |
| `st` | 被虚拟机偷走的时间（云主机关注） |

> 两个最有用：`id` 高 = 不忙；`wa` 高 = 磁盘 IO 是瓶颈（CPU 在等硬盘，不是 CPU 不够）。

### 内存行

```
MiB Mem :   7788.0 total,   1230.5 free,   2140.0 used,   4417.5 buff/cache
MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   5100.0 avail Mem
```

和 `free` 同理，看 `avail Mem`（可用内存）判断够不够。

## 四、核心：看懂下半部分（进程列表）

| 列 | 含义 |
|------|------|
| `PID` | 进程 ID |
| `USER` | 所属用户 |
| `PR` / `NI` | 优先级 / nice 值 |
| `VIRT` | 虚拟内存（进程申请的全部内存） |
| `RES` | 常驻内存（实际占用的物理内存） |
| `SHR` | 共享内存 |
| `S` | 状态（`R`运行 `S`睡眠 `D`不可中断 `Z`僵尸 `T`停止） |
| `%CPU` | CPU 占用百分比 |
| `%MEM` | 内存占用百分比 |
| `TIME+` | 累计消耗的 CPU 时间 |
| `COMMAND` | 命令名 |

**看进程看三列就够了**：`%CPU`、`%MEM`、`COMMAND`——谁吃资源最多，一眼便知。

## 五、交互式按键（进 top 后按）

top 是个交互工具，运行中按这些键实时操作：

| 按键 | 作用 |
|------|------|
| `q` | 退出 |
| `h` | 帮助 |
| `P` | 按 CPU 占用排序（默认） |
| `M` | 按内存占用排序 |
| `T` | 按运行时间排序 |
| `N` | 按 PID 排序 |
| `k` | 杀掉进程（会提示输入 PID） |
| `r` | 修改进程优先级（renice） |
| `1` | 显示每个 CPU 核的单独占用 |
| `c` | 切换显示完整命令 |
| `f` | 选择要显示的列 |
| `s` / `d` | 修改刷新间隔 |
| `Space` | 立即刷新一次 |

最常用的三个：`P`（按 CPU 排）、`M`（按内存排）、`k`（杀进程）。

## 六、top 和 htop 的区别

`htop` 是 `top` 的增强版，界面更友好，支持鼠标、彩色、树状进程：

| 特性 | top | htop |
|------|-----|------|
| 界面 | 文本，朴素 | 彩色、图形化 |
| 鼠标操作 | 不支持 | 支持 |
| 杀进程 | 按 `k` 输 PID | 选中按 `F9` |
| 树状视图 | 需按键 | 直接支持 |
| 默认安装 | 几乎都有 | 常需 `dnf install htop` |

```bash
dnf install -y htop     # 安装 htop
htop                    # 运行
```

## 七、小结

- `top` 实时监控系统，上半部分是系统汇总，下半部分是进程列表
- 看系统看 `load average`、CPU 的 `id`/`wa`、内存的 `avail Mem`
- 看进程看 `%CPU`、`%MEM`、`COMMAND` 三列
- 交互按键：`P` 按 CPU 排、`M` 按内存排、`k` 杀进程、`q` 退出
- 脚本抓快照用 `top -b -n 1`，想要更好体验装 `htop`
