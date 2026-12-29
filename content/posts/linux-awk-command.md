---
title: "awk 命令详解：文本处理与数据提取利器"
description: "从零掌握 awk：记录与字段模型、模式-动作结构、全部参数、内建变量（NR/NF/FS/OFS）、常用函数与实战统计，配合日志分析、数据汇总场景"
date: 2026-12-23T00:00:00+08:00
slug: linux-awk-command
categories: ["Linux"]
tags: ["linux", "awk", "gawk", "命令详解", "文本处理"]
draft: false
docs:
  - title: "awk(1p) 手册页"
    url: "https://man7.org/linux/man-pages/man1/awk.1p.html"
    desc: "awk 的 POSIX 官方 man 手册页"
  - title: "GNU gawk 官方手册"
    url: "https://www.gnu.org/software/gawk/manual/gawk.html"
    desc: "GNU awk（gawk）的完整官方文档，变量、函数、内置特性的权威说明"
series: ["Linux文本处理"]
series_weight: 5

---

`awk` 是一个**按「记录」和「字段」处理文本**的程序语言兼命令行工具。如果说 `grep` 负责「找到行」，那 `awk` 负责「把行拆开、挑出想要的字段、再算一算」——做日志分析、数据提取、报表汇总时，它是三件套（`grep`/`sed`/`awk`）里最能干活的。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、核心模型：记录与字段

`awk` 处理文本时，有两个基础概念，理解了它们，awk 就懂了一大半：

- **记录（Record）**：默认一行就是一条记录，用内建变量 `NR` 记录「当前是第几条」。
- **字段（Field）**：一行按分隔符切开，每一段就是一个字段，用 `$1 $2 $3 ...` 引用，`$0` 是整行。

```bash
# 默认以「空白（空格/Tab）」为分隔符
echo "root x 0 0" | awk '{print $1, $3}'
# root 0
```

上面这行，`root`、`x`、`0`、`0` 被空格切成 4 个字段，`$1` 是 `root`，`$3` 是 `0`。

## 二、程序结构：模式 + 动作

awk 程序由「模式 + 动作」组成，语法是：

```bash
awk '模式 { 动作 }' 文件
```

- **模式（pattern）**：条件，满足才执行。省略表示「每行都执行」。
- **动作（action）**：用 `{ }` 包起来，里面是要做的事，常见的是 `print`。

```bash
awk '{print $1}' file                 # 每行都打印第 1 个字段
awk '$3 > 100 {print $1, $3}' file    # 只有第 3 字段 > 100 才打印
awk '/error/ {print}' file            # 匹配 error 的行才打印（等价 grep error）
```

还有一个 `BEGIN` / `END` 特殊模式：

```bash
awk 'BEGIN { 处理前执行一次 } { 每行执行 } END { 处理后执行一次 }' 文件
```

`BEGIN` 用于初始化变量、打印表头；`END` 用于打印汇总结果。

## 三、全部参数

| 参数 | 含义 |
|------|------|
| `-F fs` / `--field-separator=fs` | 指定字段分隔符（等价内建变量 `FS`） |
| `-f progfile` / `--file=progfile` | 从文件读取 awk 程序（而非命令行内联） |
| `-v var=val` / `--assign=var=val` | 在执行前给变量赋值（把 shell 变量传进 awk） |
| `-b` / `--characters-as-bytes` | 按字节处理（用于 locale 环境下的多字节字符） |
| `-c` / `--traditional` | 兼容旧版 awk 的「传统模式」，禁用 gawk 扩展 |
| `-C` / `--copyright` | 显示版权信息 |
| `-d` / `--dump-variables` | 程序结束后，把全局变量 dump 到文件 `awkvars.out` |
| `-D` / `--debug` | 进入 gawk 调试器 |
| `-e prog` / `--source=prog` | 指定 awk 程序代码（可与 `-f` 混用） |
| `-E file` / `--exec=file` | 类似 `-f`，但更安全（禁用命令行上的额外赋值） |
| `-g` / `--gen-pot` | 生成 PO 文件（国际化，一般用不到） |
| `-i file` / `--include=file` | 预加载一个 awk 源文件（gawk 扩展库） |
| `-l lib` / `--load=lib` | 加载一个动态扩展库 |
| `-L` / `--lint` | 打印对「不可移植/可疑」写法的警告 |
| `-M` / `--bignum` | 启用高精度大数运算（gawk 扩展） |
| `-n` / `--non-decimal-data` | 识别输入里的八进制/十六进制数（老特性） |
| `-N` / `--use-lc-numeric` | 使用 locale 的小数点约定 |
| `-o file` / `--pretty-print=file` | 把程序美化排版后写到文件 |
| `-O` / `--optimize` | 启用内部优化（默认已开） |
| `-p` / `--profile=file` | 生成 profiling 报告 |
| `-P` / `--posix` | 严格 POSIX 模式，禁用所有 gawk 扩展 |
| `-r` / `--re-interval` | 允许正则里使用区间表达式 `{n,m}` |
| `-s` / `--no-optimize` | 关闭优化 |
| `-S` / `--sandbox` | 沙箱模式，禁用系统调用（`system`、重定向等） |
| `-t` / `--lint-old` | 打印对旧版 awk 不可移植写法的警告 |
| `-V` / `--version` | 显示版本并退出 |

> 日常真正高频的就 3 个：`-F`（分隔符）、`-v`（传变量）、`-f`（从文件读程序）。其余是 gawk 的高级/调试选项，按需查阅即可。

## 四、内建变量速查

| 变量 | 含义 |
|------|------|
| `$0` | 当前整条记录（整行） |
| `$1 $2 ...` | 第 1、2、… 个字段 |
| `NF` | 当前记录的**字段数** |
| `NR` | 已读的**记录数**（当前是第几行） |
| `FNR` | 当前文件内的记录号（多文件时每个文件重新计数） |
| `FS` | 输入字段分隔符（默认空白） |
| `OFS` | 输出字段分隔符（`print` 用，默认空格） |
| `RS` | 输入记录分隔符（默认换行） |
| `ORS` | 输出记录分隔符（默认换行） |
| `FILENAME` | 当前正在处理的文件名 |

`NF` 和 `NR` 是最常用的两个，`$NF` 表示「最后一个字段」：

```bash
awk '{print $NF}' file          # 打印每行最后一个字段
awk '{print NR, $0}' file       # 打印行号 + 整行（等价 cat -n）
```

## 五、字段分隔符

### `-F`：指定分隔符

```bash
awk -F: '{print $1, $7}' /etc/passwd     # 按冒号切，打印用户名和登录 shell
awk -F'[, ]' '{print $1}' file           # 分隔符可以是多个字符（逗号或空格）
```

### `FS` / `OFS`：输入、输出分隔符

```bash
# 输入按冒号切，输出用逗号拼
awk 'BEGIN{FS=":"; OFS=","} {print $1, $3}' /etc/passwd
```

## 六、常用运算符

awk 支持完整的算术、比较、逻辑运算，条件判断里大量使用：

| 类型 | 运算符 |
|------|--------|
| 算术 | `+ - * / % ^`（`^` 是乘方） |
| 比较 | `== != < <= > >=` |
| 逻辑 | `&&`（与）`\|\|`（或）`!`（非） |
| 匹配 | `~`（匹配正则）`!~`（不匹配） |
| 赋值 | `= += -= *= /=` |

```bash
awk '$3 >= 90 && $3 <= 100 {print $1, "优秀"}' score.txt   # 逻辑与
awk '$2 ~ /^192/ {print}' access.log                        # 字段匹配正则
```

## 七、常用内置函数

| 函数 | 作用 |
|------|------|
| `length(s)` | 字符串长度（省略参数则是当前行 `$0`） |
| `substr(s, m, n)` | 取子串，从第 m 位取 n 个 |
| `index(s, t)` | 子串 t 在 s 中的位置（找不到返回 0） |
| `split(s, arr, sep)` | 按 sep 把 s 拆成数组 arr |
| `tolower(s)` / `toupper(s)` | 转小写 / 大写 |
| `int(x)` / `sprintf(fmt, ...)` | 取整 / 格式化输出 |
| `systime()` / `strftime(fmt, t)` | 时间戳 / 格式化时间 |
| `gsub(r, s)` / `sub(r, s)` | 全局替换 / 替换首个（类似 sed） |

## 八、实战：日志分析与数据汇总

### 1. 统计访问日志每个 IP 的请求次数

```bash
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -10
```

更进阶：直接用 awk 数组统计，不借助 sort/uniq：

```bash
awk '{count[$1]++} END {for (ip in count) print count[ip], ip}' access.log | sort -rn
```

### 2. 计算一列数字的总和 / 平均值

```bash
awk '{sum += $1} END {print "总和:", sum, "平均值:", sum/NR}' data.txt
```

### 3. 求磁盘占用：`df` 输出的过滤与汇总

```bash
df -h | awk 'NR>1 && $5 ~ /%/ {print $1, $5}'   # 跳过表头，打印文件系统和使用率
```

### 4. 提取 `ps` 里 CPU 占用最高的进程

```bash
ps aux | awk '$3 > 50 {print $2, $11, $3"%"}'   # PID、命令、CPU 占比
```

### 5. 从 `/etc/passwd` 提取用户名和 UID

```bash
awk -F: '{print $1, $3}' /etc/passwd
```

### 6. 统计日志里每个状态码的数量

```bash
awk '{print $9}' access.log | sort | uniq -c | sort -rn
```

## 九、小结

- `awk` 按「记录 + 字段」处理文本，`$1 $2 ...` 是字段，`$0` 是整行，`NF` 是字段数，`NR` 是行号
- 结构是「模式 + 动作」：`awk '模式 {动作}'`，`BEGIN`/`END` 用于初始化和收尾
- 三个高频参数：`-F` 指定分隔符、`-v` 传变量、`-f` 从文件读程序
- 运算符覆盖算术、比较、逻辑、正则匹配，函数覆盖字符串、时间、替换
- 实战核心：用 `$1` 之类的字段定位 + `awk` 数组统计 + `END` 汇总，替代 `sort`/`uniq` 的组合
