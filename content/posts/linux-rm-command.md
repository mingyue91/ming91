---
title: "rm 命令详解：删除文件与目录（谨慎使用）"
description: "从零掌握 rm 命令：删除文件、递归删目录、强制删除、交互确认，以及 rm 无回收站的高危警示与安全习惯"
date: 2026-12-17T00:00:00+08:00
slug: linux-rm-command
categories: ["Linux"]
tags: ["linux", "rm", "命令详解", "文件管理"]
draft: false
docs:
  - title: "rm(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/rm.1.html"
    desc: "rm 命令的官方 man 手册页"
  - title: "GNU coreutils · rm"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#rm-invocation"
    desc: "GNU coreutils 官方手册中 rm 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 9

---

`rm`（remove）用来删除文件或目录。它是**最需要谨慎**的命令——Linux 里 `rm` 删除的文件**没有回收站**，删了就真没了。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
rm 文件名           # 删除文件
rm a.txt b.txt      # 一次删多个文件
rm -r 目录          # 递归删除目录及其所有内容
rm -f 文件          # 强制删除，不提示（force）
rm -rf 目录         # 强制递归删除目录
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-r` / `-R` / `--recursive` | 递归删除（删目录必需） |
| `-f` / `--force` | 强制删除，不询问，忽略不存在的文件 |
| `-i` | 每个文件删除前都询问确认 |
| `-I` | 删除 3 个以上文件、或递归删除时只询问一次 |
| `-v` / `--verbose` | 显示删除过程 |
| `-d` / `--dir` | 删除空目录（等价 `rmdir`） |
| `--preserve-root` | 拒绝删除根目录 `/`（默认已开启） |
| `--no-preserve-root` | 关闭上面的保护（危险） |
| `--one-file-system` | 递归删除时不跨文件系统 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、无回收站，务必小心

这是 `rm` 最关键的认知，值得单独强调：

> **`rm` 删除的文件不进回收站，无法恢复。** 没有「撤销」，没有「后悔药」。

因此养成几个安全习惯：

1. **删之前先 `ls` 看清楚**要删的是什么；
2. **用 `rm -i`** 让系统逐个确认（CentOS 通常已默认别名）；
3. **慎用 `rm -rf`**，尤其是带通配符或变量时；
4. **永远不要敲** `rm -rf /` 或 `rm -rf /*`（会尝试删掉整个系统）。

## 四、`rm -rf` 的高危场景

```bash
rm -rf /tmp/backup        # 删除整个 backup 目录，无提示
rm -rf *                  # 删除当前目录下所有内容
```

`rm -rf` 配合通配符、变量时最危险。比如：

```bash
rm -rf $DIR/*             # 如果 $DIR 是空值，会变成 rm -rf /*
```

> 这条命令在 `$DIR` 未定义时，实际执行的是 `rm -rf /*`，会尝试删除根目录下所有文件。**脚本里务必先确认变量非空**。

## 五、删除空目录：rmdir

只删**空**目录，可以用更安全的 `rmdir`（只能删空目录，删非空会报错，反而更安全）：

```bash
rmdir 空目录名           # 只删除空目录
rm -d 空目录名           # rm 的等价写法
```

## 六、小结

- `rm 文件` 删文件，`rm -r 目录` 删目录，`rm -f` 强制，`rm -rf` 强制递归
- **rm 无回收站，删了无法恢复**，务必先确认再删
- 养成 `rm -i` 确认、删前 `ls` 核对的习惯
- 极端危险的 `rm -rf /`、`rm -rf /*`、空变量导致的 `rm -rf $DIR/*` 要绝对避免
