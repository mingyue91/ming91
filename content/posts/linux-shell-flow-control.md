---
title: "Shell 流程控制详解：if / case / 循环"
description: "从新手到进阶，系统掌握 Shell 脚本的流程控制：if/elif/else、test 与 [[ ]]、case、for/while/until 循环、break/continue、select 交互菜单，附踩坑与实战脚本"
date: 2026-12-18T00:00:00+08:00
slug: linux-shell-flow-control
categories: ["Linux"]
tags: ["linux", "shell", "bash", "脚本", "流程控制"]
draft: false
docs:
  - title: "GNU Bash 官方手册"
    url: "https://www.gnu.org/software/bash/manual/bash.html"
    desc: "Bash 的完整官方参考，本文所有语法都以它为准"
  - title: "Bash 手册 · 条件结构（Conditional Constructs）"
    url: "https://www.gnu.org/software/bash/manual/html_node/Conditional-Constructs.html"
    desc: "if、case 等条件结构的权威定义"
  - title: "Bash 手册 · 循环结构（Looping Constructs）"
    url: "https://www.gnu.org/software/bash/manual/html_node/Looping-Constructs.html"
    desc: "for、while、until、select 等循环结构的权威定义"
---

你已经会敲单条命令了：`ls`、`cd`、`cat`……但真正让 Shell 从「敲命令」变成「写程序」的，是**流程控制**——让命令根据条件走不同分支，或把一段操作重复执行。

这篇文章把 Shell 里的条件语句和循环系统讲一遍。前半部分新手友好，后半部分进阶拔高。建议先看完《[Shell 符号与特殊用法大全]({{< ref "linux-shell-special-characters" >}})》，尤其是里面的「逻辑运算符与条件判断」，再来读这篇会更顺。

## 一、为什么需要流程控制

命令行里，命令是一条条**顺序执行**的。但真实需求往往不是这样：

- 「**如果**磁盘快满了，**就**发告警」
- 「**如果**这个服务没在运行，**就**把它拉起来」
- 「**重复**检查日志，**直到**找到报错为止」
- 「给用户一个菜单，**根据选择**执行不同操作」

这就是流程控制要解决的三个问题：**分支（if/case）**、**循环（for/while/until）**、**交互（select）**。

## 二、if 基本语法

```bash
if 条件
then
    条件为真时执行的命令
fi
```

`if` 和 `fi`（if 反写）是一对，把条件成立时要执行的命令包起来。

`then` 也可以和 `if` 写在同一行，中间用分号分隔：

```bash
if 条件; then
    命令
fi
```

一个真实例子——判断文件是否存在：

```bash
if [ -f /etc/hostname ]; then
    echo "hostname 文件存在"
fi
```

> 注意：`[` 后面、`]` 前面**都必须有空格**。写成 `[-f` 或 `-f]` 都会报错。这是新手最高频的坑。

## 三、if / elif / else 多分支

完整的分支结构：

```bash
if 条件1; then
    命令1
elif 条件2; then
    命令2
else
    命令3（以上都不成立时执行）
fi
```

用「分数评等级」来理解（假设变量 `score` 已定义）：

```bash
if [ "$score" -ge 90 ]; then
    echo "优秀"
elif [ "$score" -ge 60 ]; then
    echo "及格"
else
    echo "不及格"
fi
```

**关键点**：`if`/`elif` 从上往下**依次判断**，第一个成立的就执行、后面的不再判断。所以上面的 `90`、`60` 顺序不能乱——如果先写 `-ge 60` 再写 `-ge 90`，那 95 分也会被判定成「及格」。

## 四、条件测试：test 与 [ ]

这是新手最容易卡的地方。先记住一个底层事实：

**`[ ]` 本质就是 `test` 命令**，`[` 和 `test` 是同一个东西的两种写法：

```bash
test -f /etc/hostname        # 等价于下面
[ -f /etc/hostname ]         # 注意 [ 后面要有空格
```

`test` 支持三类判断：

### 1. 数值比较

| 写法 | 含义 |
|------|------|
| `-eq` | 等于（equal） |
| `-ne` | 不等于（not equal） |
| `-gt` | 大于（greater than） |
| `-lt` | 小于（less than） |
| `-ge` | 大于等于 |
| `-le` | 小于等于 |

```bash
[ "$n" -gt 10 ]    # n 大于 10
```

> 注意是 `-gt` 不是 `>`。在 `[ ]` 里 `>` 会被当成重定向，不能用。

### 2. 字符串比较

| 写法 | 含义 |
|------|------|
| `=` 或 `==` | 相等 |
| `!=` | 不等 |
| `-z` | 为空（zero length） |
| `-n` | 非空（non-zero） |

```bash
[ "$name" = "root" ]     # name 等于 root
[ -z "$name" ]           # name 是空字符串
```

> 一定要给变量加双引号 `"$name"`！否则变量为空时，`[ = "root" ]` 会语法报错（见第八节坑 1）。

### 3. 文件判断

| 写法 | 含义 |
|------|------|
| `-e` | 存在（exist） |
| `-f` | 是普通文件（file） |
| `-d` | 是目录（directory） |
| `-r` | 可读（read） |
| `-w` | 可写（write） |
| `-x` | 可执行（executable） |
| `-s` | 非空文件（size > 0） |

```bash
[ -d /etc ] && echo "是目录"
```

### 4. 逻辑组合

```bash
[ ! -f a.txt ]              # 取反：a.txt 不存在
[ -f a.txt -a -f b.txt ]    # 与：两个都存在（-a 已不推荐）
[ -f a.txt -o -f b.txt ]    # 或：任一个存在（-o 已不推荐）
```

`-a`、`-o` 虽然能用，但有坑（优先级不清、可移植性差），**建议改用 `[[ ]]` 或 `&&`/`||`**（见下一节）。

## 五、进阶：[[ ]] 增强测试

`[[ ]]` 是 Bash 的增强版测试，比 `[ ]` 更好用、更安全：

| 特性 | `[ ]` | `[[ ]]` |
|------|-------|---------|
| 支持 `&&` / `\|\|` | 不行（要用 `-a`/`-o`） | 直接写 `&&` / `\|\|` |
| 正则匹配 `=~` | 不支持 | 支持 |
| 字符串 `<` `>` | 需要转义 `\<` | 直接写 |
| 空变量 | 可能报错 | 安全，不会报错 |
| 可移植性 | POSIX，通用 | 仅 Bash/Zsh |

```bash
# 用 && || 组合（[[ ]] 里不用转义）
if [[ -f a.txt && -f b.txt ]]; then
    echo "两个文件都在"
fi

# 正则匹配
if [[ "$phone" =~ ^1[3-9][0-9]{9}$ ]]; then
    echo "看起来像手机号"
fi

# 字符串大小比较
if [[ "abc" < "abd" ]]; then
    echo "字典序 abc 在前"
fi
```

**建议**：写 Bash 脚本时，能上 `[[ ]]` 就上 `[[ ]]`，更少踩坑；只有需要 POSIX 兼容（比如目标环境是 `sh`/`dash`）时才退回 `[ ]`。

## 六、进阶：退出码与 if

理解这一节，你就真正懂了 `if` 的底层。

**`if` 判断的其实不是「条件」，而是「命令的退出码」。** 每条命令执行完都会返回一个退出码（`$?`）：`0` 代表成功，非 `0` 代表失败。

```bash
[ -f /etc/hostname ]     # 文件存在，退出码 0
echo $?                  # 输出 0

[ -f /不存在的文件 ]      # 文件不存在，退出码 1
echo $?                  # 输出 1
```

所以 `if [ -f xxx ]` 的真正含义是「**如果 `[` 这个命令成功（退出码 0）**」。明白了这点，你就能把任何命令塞进 `if`：

```bash
if grep -q "error" /var/log/app.log; then
    echo "日志里出现了 error"
fi
```

`grep -q` 找到匹配返回 0，找不到返回 1，所以能直接当 `if` 的条件用。

这也解释了 `&&`/`||` 和 `if` 的关系：

```bash
grep -q "error" app.log && echo "有 error"    # 成功才执行
grep -q "error" app.log || echo "没 error"    # 失败才执行
```

`&&` 相当于「if 成功 then」，`||` 相当于「if 失败 then」。

## 七、case 多路匹配

当分支很多时，一堆 `elif` 会又长又难读。这时用 `case`：

```bash
case 变量 in
    模式1)
        命令
        ;;
    模式2)
        命令
        ;;
    *)
        命令（默认分支）
        ;;
esac
```

真实例子——根据用户输入做不同处理：

```bash
read -p "输入 y/n：" ans
case "$ans" in
    y|Y|yes|YES)
        echo "你选了是"
        ;;
    n|N|no|NO)
        echo "你选了否"
        ;;
    *)
        echo "输入无效"
        ;;
esac
```

**要点**：
- `)` 结尾的是「模式」，模式里可以用**通配符**匹配；
- `|` 表示「或」，一个分支匹配多个值；
- 每个分支末尾必须写 `;;` 结束；
- `*)` 是兜底分支，匹配前面都没命中的情况；
- `esac`（case 反写）结束。

## 八、for 循环

`for` 用于「遍历一个列表，对每个元素执行一次」。

### 基本写法

```bash
for 变量 in 列表; do
    命令（可用 $变量）
done
```

四种常见列表：

```bash
# 1. 直接列举
for name in a b c; do echo "$name"; done

# 2. 通配符
for f in *.txt; do echo "处理 $f"; done

# 3. 序列
for i in {1..10}; do echo "第 $i 次"; done

# 4. 命令输出
for user in $(cat users.txt); do echo "用户：$user"; done
```

### C 风格 for

```bash
for (( i=1; i<=10; i++ )); do
    echo "$i"
done
```

适合需要「计数器」的场景，比如打印 1 到 10 的累加。

## 九、while 循环

`while` 是「**条件为真就继续循环**」，每轮结束重新判断条件。

```bash
while 条件; do
    命令
done
```

### 逐行读文件（最常用）

```bash
while read line; do
    echo "读到：$line"
done < /etc/passwd
```

`read` 每读一行返回成功，读到文件末尾返回失败，循环自然结束。这是处理文本文件的经典写法。

### 计数器

```bash
i=1
while [ "$i" -le 10 ]; do
    echo "$i"
    i=$((i + 1))
done
```

### 无限循环 + 退出

```bash
while true; do
    命令
    if 某个条件; then
        break          # 满足条件就跳出
    fi
    sleep 1
done
```

`while true` 是死循环，必须靠 `break` 或外部信号退出，常用于「守护进程」或「轮询等待」。

## 十、until 循环

`until` 和 `while` 相反：**条件为假才继续循环**，条件为真就停止。

```bash
until 条件; do
    命令
done
```

用「等待某个文件出现」来体会区别：

```bash
# 用 until：文件还没出现（条件为假）就一直等
until [ -f /tmp/ready ]; do
    echo "还没就绪，等待..."
    sleep 1
done
echo "就绪了！"
```

> 大多数 `until` 都能改写成 `while !`。选哪个只是「哪种读起来更顺」的问题，没有对错。

## 十一、循环控制：break / continue

`break` 和 `continue` 让循环更灵活：

- **`break`**：立即**结束整个循环**；
- **`continue`**：跳过**本次**，直接进入下一轮。

```bash
for i in {1..10}; do
    if [ "$i" -eq 3 ]; then
        continue    # 跳过 3
    fi
    if [ "$i" -eq 8 ]; then
        break       # 到 8 就停
    fi
    echo "$i"
done
# 输出：1 2 4 5 6 7
```

**嵌套循环**：`break` 默认只跳出**最近一层**。想跳多层，加数字：

```bash
for i in {1..3}; do
    for j in {1..3}; do
        if [ "$j" -eq 2 ]; then
            break 2    # 跳出两层循环
        fi
    done
done
```

## 十二、select 交互菜单

`select` 专门用来做**交互式菜单**，自动生成带编号的选项并提示输入：

```bash
select 变量 in 选项1 选项2 选项3; do
    命令
done
```

真实例子——一个简单的运维菜单：

```bash
PS3="请选择操作（输入编号）："
select op in 查看磁盘 查看内存 退出; do
    case "$op" in
        查看磁盘) df -h ;;
        查看内存) free -h ;;
        退出)     echo "再见"; break ;;
        *)        echo "无效选择，请重试" ;;
    esac
done
```

运行效果：

```text
1) 查看磁盘
2) 查看内存
3) 退出
请选择操作（输入编号）：
```

**要点**：
- `select` 会把选项自动编号显示，并把用户输入存到 `$REPLY`（编号）、匹配结果存到 `$op`；
- 用户输入非法编号时，`$op` 为空，靠 `*)` 分支兜底；
- 循环不会自动退出，需要 `break`；
- `PS3` 是提示符变量，可自定义「请选择」的提示文字。

## 十三、常见坑

1. **空变量导致 `[ ]` 报错**：`[ $name = "root" ]` 在 `name` 为空时会报「一元运算符预期」错误。正确写法是 `[ "$name" = "root" ]`（加引号），或用 `[[ ]]`。

2. **`[` 后忘空格**：`[ -f x ]` 正确，`[-f x]` 报错。因为 `[` 是一个命令，后面必须空格分隔。

3. **`=` 与 `==`**：`[ ]` 里两者都行，但 `[ = ]` 是 POSIX 标准写法，`[[ ]]` 里两者也都行。跨平台脚本建议用 `=`。

4. **整数溢出**：`test` 的数值比较用有符号长整型，超大数字会溢出误判。超大数据用 `[[ ]]` 或字符串比较。

5. **`for` 遍历含空格的文件名**：`for f in $(ls)` 遇到文件名带空格会拆开。更稳妥用 `while read` 或 `for f in *`（通配符展开会保留空格）。

6. **`[[ ]]` 不可移植**：`[[ ]]` 是 Bash 专有，如果脚本要跑在 `sh`/`dash`（如 `#!/bin/sh` 或某些系统定时任务），要用 `[ ]`。

## 十四、实战脚本

### 新手：服务自愈（没跑就拉起）

```bash
#!/bin/bash
# 检查 nginx 是否在运行，不在就启动

if systemctl is-active --quiet nginx; then
    echo "nginx 运行正常"
else
    echo "nginx 未运行，正在启动..."
    sudo systemctl start nginx
    if systemctl is-active --quiet nginx; then
        echo "启动成功"
    else
        echo "启动失败，请检查日志"
    fi
fi
```

### 进阶：rm 安全壳（二次确认 + 日志）

贴合前面《rm 命令详解》的高危话题——给 `rm` 包一层保护：

```bash
#!/bin/bash
# 安全的删除：默认移到回收目录，-f 才真删，并记录日志
TRASH="$HOME/.trash"
mkdir -p "$TRASH"

for f in "$@"; do
    [ -e "$f" ] || { echo "跳过不存在的 $f"; continue; }

    if [ "$1" = "-f" ]; then
        rm -rf -- "$f"
        echo "$(date '+%F %T') 彻底删除 $f" >> "$HOME/.rm.log"
    else
        mv -- "$f" "$TRASH/"
        echo "$(date '+%F %T') 移入回收站 $f" >> "$HOME/.rm.log"
    fi
done
```

> 这两个脚本可以直接存成文件、`chmod +x` 后运行，作为练习的起点。改一改参数就能用在真实场景。

## 小结

- **分支**：`if/elif/else` 做条件分支，`case` 做多路匹配。
- **条件**：`[ ]` 是 `test` 的别名，注意空格和引号；`[[ ]]` 更安全、支持正则，推荐 Bash 下优先用。
- **循环**：`for` 遍历列表，`while` 条件为真循环，`until` 条件为假循环。
- **控制**：`break` 跳出、`continue` 跳过、`break N` 跳多层。
- **交互**：`select` 自动生成编号菜单，配合 `case` 做选择。
- **本质**：`if` 判断的是命令退出码（`0` 成功、非 `0` 失败），这是理解一切条件判断的钥匙。
