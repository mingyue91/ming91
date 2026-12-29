---
title: "tar 命令详解：打包与解包"
description: "从零掌握 tar 命令：打包压缩文件、解包解压、查看压缩包内容，以及 -c -x -t -z -j -f -v -C 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-tar-command
categories: ["Linux"]
tags: ["linux", "tar", "命令详解", "压缩打包"]
draft: false
docs:
  - title: "tar(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/tar.1.html"
    desc: "tar 命令的官方 man 手册页"
  - title: "GNU tar 官方手册"
    url: "https://www.gnu.org/software/tar/manual/tar.html"
    desc: "GNU tar 的完整官方文档，全部选项与归档格式的权威说明"
series: ["Linux文件与目录操作"]
series_weight: 12

---

`tar`（tape archive）把多个文件/目录**打包**成一个归档文件，常配合压缩工具（gzip/bzip2）一起用。它是 Linux 备份、分发文件的标准工具。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、先分清「打包」和「压缩」

`tar` 本身**只打包、不压缩**——它把一堆文件合成一个 `.tar` 文件，大小几乎不变。压缩是另一层，用 gzip（`.gz`）或 bzip2（`.bz2`）等完成。日常说的「tar 压缩」其实是「打包 + 压缩」两步合起来了。

| 后缀 | 含义 |
|------|------|
| `.tar` | 仅打包，未压缩 |
| `.tar.gz` / `.tgz` | 打包 + gzip 压缩（最常用） |
| `.tar.bz2` | 打包 + bzip2 压缩 |

## 二、基础用法

```bash
tar -czf 归档名.tar.gz 文件/目录     # 打包压缩
tar -xzf 归档名.tar.gz               # 解压
```

```bash
tar -czf backup.tar.gz /data/app      # 把 /data/app 打包成 backup.tar.gz
tar -xzf backup.tar.gz                # 解压到当前目录
```

## 三、全部参数

### 主操作（四选一，必选其一）

| 参数 | 含义 |
|------|------|
| `-c` / `--create` | 创建归档（打包） |
| `-x` / `--extract` | 解包归档 |
| `-t` / `--list` | 列出归档内容（不解压，只看） |
| `-r` / `--append` | 往已有归档里追加文件 |
| `-u` / `--update` | 更新归档（追加较新的文件） |

### 压缩方式（可选）

| 参数 | 含义 |
|------|------|
| `-z` / `--gzip` | 用 gzip 压缩（`.tar.gz`） |
| `-j` / `--bzip2` | 用 bzip2 压缩（`.tar.bz2`） |
| `-J` / `--xz` | 用 xz 压缩（`.tar.xz`） |
| `-a` / `--auto-compress` | 根据后缀自动选择压缩方式 |

### 常用辅助

| 参数 | 含义 |
|------|------|
| `-f` / `--file=ARCHIVE` | 指定归档文件名（**必须**，紧跟文件名） |
| `-v` / `--verbose` | 显示处理过程（列出每个文件） |
| `-C DIR` / `--directory=DIR` | 先切换到 DIR 目录再操作 |
| `-p` / `--preserve-permissions` | 保留文件权限 |
| `-P` / `--absolute-names` | 保留绝对路径（默认会去掉开头的 `/`） |
| `--exclude=PATTERN` | 排除匹配的文件 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

> 记忆技巧：`-czf` = c（create 打包）+ z（gzip 压缩）+ f（文件名）。`-xzf` = x（extract 解压）+ z + f。`-t`（list）配合 `-z`/`-f` 就能查看压缩包内容。

## 四、核心用法详解

### 打包 + 压缩（最常用）

```bash
tar -czvf backup.tar.gz /data/app     # c 打包 + z 压缩 + v 显示过程 + f 文件名
tar -czf backup.tar.gz /data/app      # 省略 v，不显示过程，更干净
```

### 解压

```bash
tar -xzf backup.tar.gz                # 解压到当前目录
tar -xzf backup.tar.gz -C /opt/       # 解压到指定目录 /opt
```

### 查看压缩包内容（不解压）

```bash
tar -tzf backup.tar.gz                # 列出里面有哪些文件
```

### 解压到指定目录：`-C`

```bash
tar -xzf backup.tar.gz -C /tmp/restore/
```

`-C` 必须放在归档名**之后**，表示「解压到这里」。

### 排除某些文件

```bash
tar -czf app.tar.gz /data/app --exclude="*.log" --exclude="cache"
```

### 用 `-a` 自动识别压缩格式

懒得记 `-z -j -J`？用 `-a`，根据文件名后缀自动选：

```bash
tar -caf backup.tar.gz /data/app   # 自动用 gzip
tar -caf backup.tar.xz  /data/app   # 自动用 xz
tar -xaf backup.tar.gz              # 解压也自动识别
```

## 五、实战

```bash
# 1. 备份一个目录（含权限）
tar -czpf backup.tar.gz /data/app

# 2. 备份整个网站，排除缓存和日志
tar -czf site.tar.gz /var/www/html --exclude="*.log" --exclude="cache/*"

# 3. 解压 .tar.xz（很多源码包是这种格式）
tar -xJf source.tar.xz

# 4. 只看压缩包里有什么，不真正解压
tar -tzf backup.tar.gz | head
```

## 六、小结

- `tar` 只打包，配合 `-z/-j/-J` 才压缩；`.tar.gz` 最常用
- `-c` 打包、`-x` 解压、`-t` 查看、`-f` 指定文件名、`-C` 指定目录
- 记 `-czf` 打包、`-xzf` 解压；怕记错就用 `-a` 自动识别
- `-v` 看过程，`--exclude` 排除，`-p` 保留权限
