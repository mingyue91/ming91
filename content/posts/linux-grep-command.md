---
title: "grep 命令详解：强大的文本搜索"
description: "从零掌握 grep 命令：搜索文件内容、忽略大小写、反向匹配、递归搜索、正则表达式，以及 -i -v -r -n -o -E 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-grep-command
categories: ["Linux"]
tags: ["linux", "grep", "命令详解", "文本处理"]
draft: false
docs:
  - title: "grep(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/grep.1.html"
    desc: "grep 命令的官方 man 手册页"
  - title: "GNU grep 官方手册"
    url: "https://www.gnu.org/software/grep/manual/grep.html"
    desc: "GNU grep 的完整官方文档，正则表达式与全部选项的权威说明"
series: ["Linux文本处理"]
series_weight: 3

---

`grep`（global regular expression print）在文件或输入流中搜索**匹配某模式**的行，并把匹配的行打印出来。它是 Linux 里最常用的文本搜索工具，看日志、查配置、找代码都离不开它。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
grep 关键词 文件名          # 在文件里找包含关键词的行
grep 关键词 文件1 文件2    # 在多个文件里找
grep 关键词                # 省略文件，从标准输入读（常配合管道）
```

```bash
grep error /var/log/messages    # 在日志里找含 error 的行
cat app.log | grep error        # 管道用法，效果相同
```

## 二、全部参数

`grep` 参数众多，按用途归类完整列出：

### 匹配方式

| 参数 | 含义 |
|------|------|
| `-i` / `--ignore-case` | 忽略大小写 |
| `-v` / `--invert-match` | 反向匹配：输出**不含**关键词的行 |
| `-w` / `--word-regexp` | 整词匹配（关键词前后是单词边界） |
| `-x` / `--line-regexp` | 整行匹配（整行完全等于关键词） |
| `-E` / `--extended-regexp` | 用扩展正则表达式（等价 `egrep`） |
| `-F` / `--fixed-strings` | 按字面字符串匹配，不解释正则（等价 `fgrep`） |
| `-e PATTERN` | 指定匹配模式（多个 `-e` 表示「或」关系） |
| `-f FILE` | 从文件读取模式（每行一个模式） |

### 输出控制

| 参数 | 含义 |
|------|------|
| `-n` / `--line-number` | 显示行号 |
| `-c` / `--count` | 只输出匹配的行数（不打印具体行） |
| `-l` / `--files-with-matches` | 只输出「匹配到的文件名」，不打印行内容 |
| `-L` / `--files-without-match` | 只输出「没匹配到的文件名」 |
| `-o` / `--only-matching` | 只输出匹配到的部分（不是整行） |
| `-m NUM` / `--max-count` | 最多匹配 NUM 行就停止 |
| `-q` / `--quiet` | 静默，不输出任何东西，只用退出码表示是否匹配 |
| `-s` / `--no-messages` | 不显示文件不存在等错误信息 |
| `-H` / `--with-filename` | 显示文件名（搜索多个文件时默认行为） |
| `-h` / `--no-filename` | 不显示文件名 |
| `--color` | 高亮显示匹配到的部分 |

### 上下文（Context）

| 参数 | 含义 |
|------|------|
| `-A NUM` / `--after-context` | 同时显示匹配行**后面** NUM 行 |
| `-B NUM` / `--before-context` | 同时显示匹配行**前面** NUM 行 |
| `-C NUM` / `--context` | 同时显示匹配行**前后各** NUM 行 |

### 目录与递归

| 参数 | 含义 |
|------|------|
| `-r` / `-R` / `--recursive` | 递归搜索子目录 |
| `--include=GLOB` | 只搜索匹配的文件（如 `--include="*.log"`） |
| `--exclude=GLOB` | 跳过匹配的文件 |
| `--exclude-dir=DIR` | 跳过指定目录 |

### 其它

| 参数 | 含义 |
|------|------|
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、核心参数详解

### `-i`：忽略大小写

```bash
grep error log            # 只匹配小写 error
grep -i error log         # 同时匹配 error / Error / ERROR
```

日志里大小写常不统一，`-i` 是搜日志的保命参数。

### `-v`：反向匹配（排除）

```bash
grep -v "#" nginx.conf    # 排除注释行，只看有效配置
grep -v "^$" file         # 排除空行（^$ 表示空行）
```

`-v` 配合正则，常用于「过滤掉不想要的内容」。

### `-r`：递归搜索整个目录

```bash
grep -r "TODO" ./project/          # 在整个项目里找 TODO
grep -r "error" /var/log/          # 在所有日志里找 error
grep -r --include="*.py" "def" .   # 只搜 .py 文件
```

### `-n`：显示行号

找到后能直接定位到第几行，配合 `vi` 打开改：

```bash
grep -n "error" app.log
# 12:2026-12-19 error: connection failed
# 35:2026-12-19 error: timeout
```

### `-E`：扩展正则

`grep` 默认用「基本正则」，很多符号要转义。用 `-E` 切换成「扩展正则」后，`+`、`?`、`|`、`()` 这些直接写：

```bash
grep "error\|fail" log              # 基本正则：| 要转义
grep -E "error|fail" log            # 扩展正则：直接写 |，更清爽
grep -E "warn(ing)?" log            # 匹配 warn 或 warning
```

> 日常写正则，推荐一律用 `grep -E`（或 `egrep`），少踩转义的坑。

## 四、grep 家族：egrep / fgrep

grep 其实是个家族，三个命令对应三种匹配模式：

| 命令 | 等价写法 | 匹配模式 |
|------|----------|----------|
| `grep` | `grep` | 基本正则（默认） |
| `egrep` | `grep -E` | 扩展正则 |
| `fgrep` | `grep -F` | 字面字符串（不解释正则） |

当你要搜的内容里含 `.`、`*`、`[` 这类特殊字符、不想被当正则时，用 `fgrep`：

```bash
grep "1.2.3" file          # 这里的 . 会匹配任意字符，可能误匹配
fgrep "1.2.3" file         # 精确匹配字符串 1.2.3
```

## 五、实战：组合管道

`grep` 和管道、其它文本命令组合，威力巨大：

```bash
# 统计访问日志里每个 IP 出现次数，取前 10
cat access.log | grep -oE "^[0-9.]+" | sort | uniq -c | sort -rn | head -10

# 看错误日志，只要最后 20 条，忽略大小写
grep -i error app.log | tail -20

# 判断文件里是否存在某内容（脚本里常用）
if grep -q "ready" app.log; then
    echo "已就绪"
fi
```

## 六、小结

- `grep 关键词 文件` 搜索匹配行，`-i` 忽略大小写，`-v` 反向排除
- `-r` 递归搜目录，`-n` 显示行号，`-E` 用扩展正则
- `-A/-B/-C` 看上下文，`-o` 只取匹配部分，`-q` 静默判断
- 搜特殊字符用 `fgrep`，看日志配管道和 `tail`/`sort`/`uniq` 组合
