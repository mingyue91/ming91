---
title: "wc 命令详解：统计行数、字数与字节"
description: "从零掌握 wc 命令：统计文件的行数、单词数、字节数、字符数，重点讲解 -l 统计行数及全部参数，配合管道统计命令输出"
date: 2026-12-23T00:00:00+08:00
slug: linux-wc-command
categories: ["Linux"]
tags: ["linux", "wc", "命令详解", "文本处理"]
draft: false
docs:
  - title: "wc(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/wc.1.html"
    desc: "wc 命令的官方 man 手册页"
  - title: "GNU coreutils 手册 · wc"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#wc-invocation"
    desc: "GNU wc 的完整官方文档，全部选项的权威说明"
series: ["Linux文本处理"]
series_weight: 4

---

`wc`（word count）用来**统计文本的行数、单词数、字节数、字符数**。日常最常用的就是 `wc -l` **统计行数**——数文件有多少行、日志有多少条、进程有多少个，都靠它。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
wc 文件名          # 统计一个文件
wc 文件1 文件2     # 统计多个文件，最后会多一行「总计」
```

默认输出四列：**行数、单词数、字节数、文件名**。

```bash
wc /etc/passwd
# 45  68  2650 /etc/passwd
# │   │    │     └─ 文件名
# │   │    └─────── 字节数
# │   └──────────── 单词数
# └──────────────── 行数
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-l` / `--lines` | 只统计**行数** |
| `-w` / `--words` | 只统计**单词数** |
| `-c` / `--bytes` | 只统计**字节数** |
| `-m` / `--chars` | 只统计**字符数**（多字节字符按「字」计，不是字节） |
| `-L` / `--max-line-length` | 显示**最长一行的长度**（字符数） |
| `--files0-from=FILE` | 从 FILE 读取文件名列表（用 NUL 分隔，配合 `find -print0`） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

> 不加任何参数时，等价于 `-l -w -c` 三者一起输出。

## 三、核心：统计行数 `-l`

### 数文件行数

```bash
wc -l /var/log/messages      # 日志有多少行
wc -l *.txt                  # 每个 txt 各有多少行
```

### 数命令输出的行数（配合管道）

`wc -l` 最常见的用法是接在管道后面，统计「某个命令输出了多少行」：

```bash
ps aux | wc -l               # 当前有多少个进程
ls | wc -l                   # 目录里有多少个文件/子目录
cat file | grep error | wc -l  # file 里有几行含 error
find . -name "*.py" | wc -l    # 项目里有多少个 .py 文件
```

> 注意：`ps aux | wc -l` 的结果会**多 1**（因为 `ps aux` 第一行是表头）。要精确进程数，用 `ps aux | wc -l` 减去 1，或用 `ps -e | wc -l`。

## 四、其它统计

### `-w`：单词数

```bash
wc -w article.txt            # 文章有多少个单词
```

### `-c` / `-m`：字节数 vs 字符数

```bash
echo "你好" | wc -c          # 6（UTF-8 下每个汉字 3 字节，加换行 1 字节）
echo "你好" | wc -m          # 3（2 个汉字 + 1 个换行 = 3 个字符）
```

> `-c` 按**字节**算，`-m` 按**字符**算。处理中文等非 ASCII 内容时，两者结果不同，别搞混。

### `-L`：最长行长度

```bash
wc -L file                   # 文件里最长的一行有多少字符（排错对齐问题好用）
```

## 五、实战：脚本里的行数判断

`wc -l` 在脚本里常用来判断「有没有数据」：

```bash
# 判断目录是否为空（0 行 = 空）
if [ "$(ls -A /some/dir | wc -l)" -eq 0 ]; then
    echo "目录为空"
fi

# 统计错误日志条数，超过 100 就告警
count=$(grep -c error app.log)
if [ "$count" -gt 100 ]; then
    echo "错误过多：$count 条"
fi
```

> 判断「是否含匹配」时，`grep -q` 或 `grep -c` 通常比 `wc -l` 更合适（见《[grep 命令详解]({{< ref "linux-grep-command" >}})》）。

## 六、小结

- `wc 文件` 默认输出行数、单词数、字节数、文件名
- `wc -l` 统计**行数**（最常用），`-w` 单词数，`-c` 字节数，`-m` 字符数，`-L` 最长行
- 配合管道统计命令输出行数：`ps aux | wc -l`、`ls | wc -l`
- `-c` 按字节、`-m` 按字符，处理中文要注意区分
