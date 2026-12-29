---
title: "cat 命令详解：查看与拼接文件内容"
description: "从零掌握 cat 命令：查看文件、拼接文件、显示行号、创建文件，以及和 less/head/tail 的分工"
date: 2026-12-17T00:00:00+08:00
slug: linux-cat-command
categories: ["Linux"]
tags: ["linux", "cat", "命令详解", "文本处理"]
draft: false
docs:
  - title: "cat(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/cat.1.html"
    desc: "cat 命令的官方 man 手册页"
  - title: "GNU coreutils · cat"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#cat-invocation"
    desc: "GNU coreutils 官方手册中 cat 的章节说明"
series: ["Linux文件与目录操作"]
series_weight: 6

---

`cat`（concatenate，拼接）用来查看文件内容、把多个文件拼在一起输出。它是 Linux 里最常用的「看文件」命令之一。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
cat 文件名          # 查看单个文件内容
cat a.txt b.txt    # 依次输出多个文件（拼接）
```

```bash
cat /etc/hostname  # 查看主机名
```

## 二、全部参数

`cat` 的参数不多，完整列出：

| 参数 | 含义 |
|------|------|
| `-n` / `--number` | 所有行都显示行号 |
| `-b` / `--number-nonblank` | 只给非空行显示行号 |
| `-s` / `--squeeze-blank` | 连续的空行压缩为一行 |
| `-v` / `--show-nonprinting` | 显示不可见字符（`^` 和 `M-` 记号） |
| `-E` / `--show-ends` | 在每行末尾显示 `$` |
| `-T` / `--show-tabs` | 制表符显示为 `^I` |
| `-A` / `--show-all` | 等价于 `-vET`，显示所有不可见字符 |
| `-e` | 等价于 `-vE` |
| `-t` | 等价于 `-vT` |
| `-u` | 忽略（为兼容保留，无实际作用） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

最常用的是 `-n` 显示行号，看配置文件、定位报错行时特别有用：

```bash
cat -n /etc/nginx/nginx.conf
```

## 三、创建文件（cat 的另类用法）

```bash
cat > 新文件.txt <<EOF
第一行内容
第二行内容
EOF
```

上面用 here-doc（`<<EOF`）把多行内容写入文件，是快速创建小文件的常用技巧。here-doc 的详细用法见《[Shell 编程完全指南]({{< ref "linux-shell-guide" >}})》。

## 四、拼接文件

`cat` 名字本意就是「拼接」：

```bash
cat 文件1 文件2 > 合并后.txt    # 把两个文件拼成一个
cat a.txt >> b.txt              # 把 a.txt 追加到 b.txt 末尾
```

## 五、cat 和 less / head / tail 的分工

新手常问：看文件到底用哪个？记住这个原则：

| 命令 | 适用场景 |
|------|----------|
| `cat` | 文件**短**，一次看完；或拼接、创建文件 |
| `less` | 文件**长**，要上下翻页、搜索 |
| `head` | 只看**开头**几行 |
| `tail` | 只看**结尾**几行（如日志最新内容） |

> 关键：**大文件别用 `cat` 直接刷屏**。一个几万行的日志，`cat` 会把整个终端刷满，应该用 `less` 分页看，或 `head`/`tail` 只看需要的部分。

## 六、小结

- `cat 文件` 查看内容，`cat a b` 拼接，`cat -n` 显示行号
- 短文件用 `cat`，长文件用 `less`，看头尾用 `head`/`tail`
- `cat > 文件 <<EOF` 快速创建小文件
