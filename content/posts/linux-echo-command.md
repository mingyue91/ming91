---
title: "echo 命令详解：输出文本与转义"
description: "从零掌握 echo 命令：输出文本、变量、不换行、转义字符，以及 -n -e -E 等全部参数，含 echo 与 printf 的对比"
date: 2026-12-23T00:00:00+08:00
slug: linux-echo-command
categories: ["Linux"]
tags: ["linux", "echo", "命令详解", "文本处理", "shell"]
draft: false
docs:
  - title: "Bash 手册 · Bash 内建命令（echo）"
    url: "https://www.gnu.org/software/bash/manual/html_node/Bash-Builtins.html"
    desc: "echo 是 Bash 内建命令，权威说明见 Bash 内建命令章节"
  - title: "echo(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/echo.1.html"
    desc: "echo 命令的 man 手册页（外部命令版本，coreutils）"
series: ["Linux文本处理"]
series_weight: 6

---

`echo` 用来**在屏幕上输出一行文本**，是写脚本时最常用、也最先接触的命令——调试时打印变量、提示用户、生成输出，几乎都靠它。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
echo hello                 # 输出 hello
echo "hello world"         # 输出 hello world（含空格要加引号）
echo $HOME                 # 输出变量值，如 /root
echo "今天是 $(date)"       # 命令替换，先执行 date 再输出
```

```bash
echo "hello world"
# hello world
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-n` | **不**在末尾输出换行符（默认会换行） |
| `-e` | 解释反斜杠转义字符（如 `\n` `\t`） |
| `-E` | 不解释转义字符（默认行为，可显式写出） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

> 说明：`echo` 有「内建命令」和「外部命令」两个版本。在 Bash 里用的是内建版（更快），上面 5 个参数就是 bash 内建 echo 的完整参数。外部版（`/usr/bin/echo`，来自 coreutils）参数略有差异，但日常不区分，用内建版即可。

## 三、核心参数详解

### `-n`：不换行

默认 `echo` 输出后会**自动换行**。加 `-n` 就不换行，常用来在同一行拼内容：

```bash
echo "用户名："
echo -n "用户名："; echo "root"
# 用户名：root        ← 两段拼在同一行
```

```bash
echo -n "进度：50%"
echo -n " -> 100%"     # 继续接在同一行
```

### `-e`：解释转义字符

默认 `echo` 会**原样输出** `\n` 这些反斜杠。加 `-e` 才会把 `\n` 解释成换行、`\t` 解释成 Tab：

```bash
echo "第一行\n第二行"       # 原样输出：第一行\n第二行
echo -e "第一行\n第二行"    # 真正换行：
# 第一行
# 第二行
```

常用的转义字符：

| 转义 | 含义 |
|------|------|
| `\n` | 换行 |
| `\t` | 制表符（Tab） |
| `\\` | 反斜杠本身 |
| `\b` | 退格 |
| `\c` | 不再输出后续内容 |
| `\e` / `\033` | ESC（配合做颜色输出，见下） |

### `-E`：不解释（默认）

```bash
echo -E "a\nb"     # 等价 echo "a\nb"，原样输出 a\nb
```

日常默认就不解释，`-E` 一般不用显式写。

## 四、进阶：输出带颜色的文字

配合 `-e` 和 ANSI 颜色码，可以输出彩色文字（脚本提示「成功/失败」时很实用）：

```bash
echo -e "\033[32m成功\033[0m"       # 绿色「成功」
echo -e "\033[31m失败\033[0m"       # 红色「失败」
echo -e "\033[33m警告\033[0m"       # 黄色「警告」
```

规律：`\033[颜色码m` 开始上色，`\033[0m` 恢复默认。常用颜色码：

| 码 | 颜色 |
|----|------|
| `31` | 红 |
| `32` | 绿 |
| `33` | 黄 |
| `34` | 蓝 |
| `36` | 青 |

## 五、echo 的常见坑

### 1. 引号：空格和特殊字符要加引号

```bash
echo hello world          # 也正常，多个参数 echo 会拼起来
echo hello   world        # 多个空格会被压成一个（echo 把多个空格合并）
echo "hello   world"      # 加引号才能保留多个空格
```

### 2. 引号里的 `$` 和反引号会被展开

```bash
echo "$HOME"              # 展开成 /root
echo '$HOME'              # 单引号：原样输出 $HOME，不展开
```

想原样输出变量名，用**单引号**。

### 3. 输出以 `-` 开头的内容可能被当参数

```bash
echo -n hello             # -n 被当参数，不换行
echo -- -n                # 用 -- 明确告诉 echo 后面都是内容
```

## 六、echo vs printf

需要**精确控制格式**（对齐、补零、小数位数）时，用 `printf` 更合适：

```bash
echo "价格：3.1 元"
printf "价格：%.2f 元\n" 3.1     # 精确控制小数位：3.10
```

| 特性 | echo | printf |
|------|------|--------|
| 简单输出 | ✅ 方便 | 略繁琐 |
| 格式控制 | 弱 | ✅ 强（类 C 的格式） |
| 转义 | 需 `-e` | 默认解释 |
| 默认换行 | 自动 | 需手动 `\n` |

> 日常「随便打印一行」用 `echo`；要「精确排版、补零、对齐」用 `printf`。

## 七、小结

- `echo 内容` 输出一行文本，输出变量用 `$变量`，命令替换用 `$(命令)`
- `-n` 不换行，`-e` 解释转义（`\n` `\t` 等），默认 `-E` 不解释
- 空格/特殊字符要加引号；想原样输出变量名用单引号
- 彩色输出用 `\033[颜色码m`，`\033[0m` 复位
- 需要精确格式用 `printf` 替代
