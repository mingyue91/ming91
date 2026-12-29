---
title: "mv 命令详解：移动与重命名文件"
description: "从零掌握 mv 命令：移动文件、重命名、覆盖提示、跨目录移动，以及与 cp 的区别"
date: 2026-12-17T00:00:00+08:00
slug: linux-mv-command
categories: ["Linux"]
tags: ["linux", "mv", "命令详解", "文件管理"]
draft: false
docs:
  - title: "mv(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/mv.1.html"
    desc: "mv 命令的官方 man 手册页"
  - title: "GNU coreutils · mv"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#mv-invocation"
    desc: "GNU coreutils 官方手册中 mv 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 8

---

`mv`（move）用来移动文件，同时兼任「重命名」——因为移动和改名在 Linux 里本质是同一件事：改变文件的路径。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
mv 源 目标          # 移动或重命名
mv a.txt b.txt      # 重命名：a.txt → b.txt
mv a.txt /tmp/      # 移动：a.txt 移到 /tmp/ 下
mv a.txt /tmp/b.txt # 移动并重命名
```

`mv` 没有 `-r` 这种参数——移动目录和移动文件一样，直接 `mv 目录 目标` 即可。

## 二、移动 vs 重命名的本质

对新手来说，记住这一条就够：

- 源和目标是**同一目录**下 → 效果是「重命名」；
- 源和目标在**不同目录** → 效果是「移动」。

```bash
mv a.txt b.txt        # 同一目录，重命名
mv a.txt /backup/     # 不同目录，移动
```

## 三、全部参数

| 参数 | 含义 |
|------|------|
| `-i` / `--interactive` | 覆盖前询问（CentOS 默认别名） |
| `-f` / `--force` | 强制覆盖，不询问 |
| `-n` / `--no-clobber` | 目标已存在则不覆盖 |
| `-v` / `--verbose` | 显示移动过程 |
| `-b` / `--backup` | 覆盖前先备份目标（生成 `~` 结尾的备份） |
| `-u` / `--update` | 仅在源比目标新、或目标不存在时移动 |
| `-t` / `--target-directory=DIR` | 指定目标目录（源写在前面） |
| `-T` / `--no-target-directory` | 把目标当作普通文件处理 |
| `--strip-trailing-slashes` | 去掉源路径末尾的 `/` |
| `-S` / `--suffix=SUFFIX` | 指定备份文件后缀（默认 `~`） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

和 `cp` 一样，CentOS 通常给 `mv` 配了 `mv -i` 别名，覆盖时会提示确认。

## 四、批量移动（配合通配符）

```bash
mv *.log /backup/logs/    # 把所有 .log 文件移到日志目录
mv file?.txt /tmp/        # 移动 file1.txt、fileA.txt 等单字符名
```

通配符的用法见《[Shell 编程完全指南]({{< ref "linux-shell-guide" >}})》。

## 五、mv 和 cp 的关键区别

| 对比 | `cp` | `mv` |
|------|-----|-----|
| 源文件 | 保留 | 被移走（原位置消失） |
| 本质 | 复制一份 | 改路径 |
| 同盘移动 | 需要读写数据 | 几乎瞬间（只改路径） |
| 跨文件系统 | 直接复制 | 实际是先复制再删源 |

> 实用提示：**同一个磁盘内**移动大文件/大目录，`mv` 几乎瞬间完成（只改路径指针）；`cp` 则要实打实读一遍写一遍。所以「整理文件位置」用 `mv` 更快。

## 六、小结

- `mv 源 目标` 既移动又重命名，本质是改路径
- 同目录=重命名，跨目录=移动
- 移动目录不需要 `-r`
- 同盘移动比 `cp` 快得多（只改路径指针）
