---
title: "mkdir 命令详解：创建目录"
description: "从零掌握 mkdir 命令：创建目录、递归创建多级目录、指定权限，以及 -m -p -v 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-mkdir-command
categories: ["Linux"]
tags: ["linux", "mkdir", "命令详解", "文件管理"]
draft: false
docs:
  - title: "mkdir(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/mkdir.1.html"
    desc: "mkdir 命令的官方 man 手册页"
  - title: "GNU coreutils · mkdir"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#mkdir-invocation"
    desc: "GNU coreutils 官方手册中 mkdir 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 4

---

`mkdir`（make directory）用来创建目录（文件夹）。它是组织文件、搭项目结构的基础命令。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
mkdir 目录名           # 创建单个目录
mkdir a b c           # 一次创建多个目录
```

```bash
mkdir project         # 当前目录下创建 project
ls -d project         # 确认已创建
```

> 注意：`mkdir` 只能创建目录，不能创建文件。创建空文件用 `touch`。

## 二、全部参数

`mkdir` 的参数不多，完整列出：

| 参数 | 含义 |
|------|------|
| `-p` / `--parents` | 递归创建多级目录，父目录不存在时自动补齐 |
| `-m` / `--mode` | 创建时直接指定目录权限（如 `-m 755`） |
| `-v` / `--verbose` | 显示创建过程（每建一个目录打印一条） |
| `-Z` | 设置 SELinux 安全上下文（CentOS 上用到 SELinux 时） |
| `--context[=CTX]` | 同 `-Z`，指定 SELinux 上下文 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、核心参数详解

### `-p`：递归创建多级目录（最常用）

默认情况下，如果父目录不存在，`mkdir` 会报错：

```bash
mkdir a/b/c          # 若 a 不存在，会报「No such file or directory」
```

加 `-p` 后，会一层层把不存在的父目录都建出来：

```bash
mkdir -p a/b/c       # 一次建好 a、a/b、a/b/c 三级目录
```

`-p` 还有一个好处：**目录已存在也不会报错**，直接忽略。这非常适合写在脚本里：

```bash
mkdir -p /var/log/myapp /data/backup   # 确保这两个目录存在，已存在就跳过
```

### `-m`：创建时指定权限

默认新目录权限由 `umask` 决定（通常是 `755`）。想直接指定，用 `-m`：

```bash
mkdir -m 700 secret        # 建一个只有自己可访问的目录
mkdir -m 777 public        # 建一个完全开放的目录
```

`-m` 也可以传符号形式：

```bash
mkdir -m u=rwx,go=rx dir   # 等价于 755
```

### `-v`：显示创建过程

批量创建时想看清楚建了什么：

```bash
mkdir -v a b c
# mkdir: created directory 'a'
# mkdir: created directory 'b'
# mkdir: created directory 'c'
```

## 四、实战：搭建项目目录结构

```bash
mkdir -p project/{src,bin,docs,config}
```

借助花括号展开（详见《[Shell 编程完全指南]({{< ref "linux-shell-guide" >}})》），一条命令就搭好项目的标准结构：

```
project/
├── src/      # 源码
├── bin/      # 可执行文件
├── docs/     # 文档
└── config/   # 配置
```

## 五、小结

- `mkdir 目录` 创建目录，一次可建多个
- `-p` 递归创建多级目录，父目录不存在也能建，已存在不报错
- `-m` 创建时直接指定权限
- 配合花括号展开，一条命令搭好项目结构
