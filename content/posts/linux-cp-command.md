---
title: "cp 命令详解：复制文件与目录"
description: "从零掌握 cp 命令：复制文件、递归复制目录、保留属性、覆盖与交互提示、软硬链接的区别"
date: 2026-12-17T00:00:00+08:00
slug: linux-cp-command
categories: ["Linux"]
tags: ["linux", "cp", "命令详解", "文件管理"]
draft: false
docs:
  - title: "cp(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/cp.1.html"
    desc: "cp 命令的官方 man 手册页"
  - title: "GNU coreutils · cp"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#cp-invocation"
    desc: "GNU coreutils 官方手册中 cp 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 7

---

`cp`（copy）用来复制文件或目录。它是最基础的文件操作命令之一。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
cp 源文件 目标文件          # 复制文件
cp 源文件 目标目录/         # 复制到目录里（保留原名）
cp a.txt b.txt              # 复制 a.txt 为 b.txt
cp a.txt /tmp/              # 复制 a.txt 到 /tmp/ 下
```

## 二、复制目录

`cp` 默认**不能直接复制目录**，要加 `-r`（recursive，递归）：

```bash
cp -r 源目录 目标目录       # 递归复制整个目录
cp -r /etc/nginx /backup/   # 把 nginx 目录整个复制到 /backup/ 下
```

> 常见报错：`cp: -r not specified; omitting directory 'xxx'`。看到这句话就是忘了加 `-r`。

## 三、全部参数

| 参数 | 含义 |
|------|------|
| `-a` / `--archive` | 归档复制，等价 `-dR --preserve=all`，保留所有属性 |
| `-r` / `-R` / `--recursive` | 递归复制目录 |
| `-i` / `--interactive` | 覆盖前询问 |
| `-f` / `--force` | 强制覆盖（无法打开目标时先删除再试） |
| `-n` / `--no-clobber` | 目标已存在则不覆盖 |
| `-v` / `--verbose` | 显示复制过程 |
| `-u` / `--update` | 仅在源比目标新、或目标不存在时复制 |
| `-b` / `--backup` | 覆盖前先备份目标（生成 `~` 结尾的备份） |
| `-d` | 复制软链接本身而非其指向的文件（等价 `-P --preserve=links`） |
| `-P` / `--no-dereference` | 不跟随软链接，复制链接本身 |
| `-L` / `--dereference` | 跟随软链接，复制实际文件 |
| `-l` / `--link` | 建硬链接代替复制 |
| `-s` / `--symbolic-link` | 建软链接代替复制 |
| `-p` / `--preserve` | 保留权限、时间戳等属性 |
| `-t` / `--target-directory=DIR` | 指定目标目录（源写在前面） |
| `-T` / `--no-target-directory` | 把目标当作普通文件处理 |
| `-x` / `--one-file-system` | 不跨文件系统 |
| `--parents` | 保留源路径的目录结构 |
| `--preserve=ATTR` | 指定保留哪些属性（`mode`/`ownership`/`timestamps` 等） |
| `-S` / `--sparse=always` | 稀疏文件处理 |
| `-Z` / `--context` | 保留 SELinux 安全上下文 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

**重点记 `-a` 和 `-r`**：
- 复制目录用 `-r`；
- 做备份、要完整保留文件属性（权限、时间戳、软链接）用 `-a`，它几乎包含了 `-r` 的能力。

## 四、覆盖提示与别名陷阱

很多发行版（含 CentOS）默认给 `cp` 配了别名 `cp -i`，所以覆盖已有文件时会**先问你**：

```bash
cp a.txt b.txt
# 如果 b.txt 已存在，会提示：
# cp: overwrite 'b.txt'? (输入 y 覆盖，n 跳过)
```

这在交互式操作里是保护，但在**脚本里会卡住**（因为没人输入 y/n）。脚本里要么用 `cp -f`，要么用绝对路径 `/bin/cp`（绕过别名）。

## 五、软链接 vs 硬链接（`-l` 与 `-s`）

进阶一点，`cp` 还能不复制内容、只建链接：

```bash
cp -l 源 目标     # 建硬链接（共享同一份数据）
cp -s 源 目标     # 建软链接（符号链接，指向源文件）
```

- **硬链接**：目标指向同一份数据，删除任一个，数据仍在（另一个还能访问）。
- **软链接**：类似 Windows 快捷方式，删除源文件后链接就失效。

日常更常用 `ln` 命令来建链接（见 `ln` 命令详解），这里了解即可。

## 六、小结

- `cp 源 目标` 复制文件，复制目录加 `-r`
- 备份/保留属性用 `-a`，覆盖前询问是 `-i`，强制覆盖 `-f`
- 脚本里小心 `cp -i` 别名导致的「卡住」
