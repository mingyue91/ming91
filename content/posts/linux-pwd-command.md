---
title: "pwd 命令详解：随时知道自己在哪"
description: "从零掌握 pwd 命令：打印当前工作目录、理解 -P 与 -L 的区别、以及 PWD 环境变量"
date: 2026-12-16T00:00:00+08:00
slug: linux-pwd-command
categories: ["Linux"]
tags: ["linux", "pwd", "命令详解", "文件管理"]
draft: false
docs:
  - title: "pwd(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/pwd.1.html"
    desc: "pwd 命令的官方 man 手册页"
  - title: "GNU coreutils · pwd"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#pwd-invocation"
    desc: "GNU coreutils 官方手册中 pwd 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 3

---

`pwd`（print working directory）打印当前所在目录的完整路径。它本身极简单，但配合 `cd` 使用，是新手「不迷路」的保命命令。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
pwd             # 打印当前目录的绝对路径
```

输出类似：

```
/var/log/nginx
```

每次 `cd` 之后不确定自己在哪，敲一下 `pwd` 立刻清楚。SSH 登录后也建议先 `pwd` 确认落点（通常在家目录）。

## 二、`pwd` 输出的两种形式：`-L` 与 `-P`

`pwd` 有两个参数，涉及「符号链接」时的显示差异：

```bash
pwd             # 默认，等价于 pwd -L（逻辑路径）
pwd -L          # 逻辑路径：按你 cd 进来的路径显示（可能含符号链接）
pwd -P          # 物理路径：显示真实路径（符号链接被解析成实际位置）
```

举例：假设 `/data` 是指向 `/mnt/sdb1/data` 的符号链接：

```bash
cd /data
pwd -L          # 输出 /data（你 cd 进来的样子）
pwd -P          # 输出 /mnt/sdb1/data（真实物理位置）
```

日常绝大多数情况两者一样，只有在目录涉及符号链接时才需要区分。新手用默认的 `pwd` 即可。

## 三、pwd 也是内建命令

和 `cd` 类似，bash 也内置了一个 `pwd`，但系统里同时存在 `/usr/bin/pwd` 这个独立程序。敲 `pwd` 时用的是内建版本（更快），两者输出通常一致。

## 四、和 `PWD` 环境变量的关系

shell 里有个环境变量 `PWD`，记录当前目录：

```bash
echo $PWD        # 输出当前目录，和 pwd 结果一致
```

`pwd` 命令本质就是读取/确认这个信息。了解它，对后面写脚本、理解「当前工作目录」这个状态很有帮助。

## 五、小结

- `pwd` 打印当前目录绝对路径，`cd` 之后用它确认位置
- 默认 `-L` 显示逻辑路径，`-P` 显示物理路径（仅符号链接场景有区别）
- 新手记住「迷路了就 pwd」即可
