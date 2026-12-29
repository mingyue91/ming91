---
title: "Shell 编程完全指南：符号与流程控制"
description: "系统掌握 Shell 编程：从特殊符号（重定向、管道、逻辑运算、变量、数组）到流程控制（if/case/for/while/until/select），附速查表与实战脚本，新手到进阶全覆盖"
date: 2026-12-22T00:00:00+08:00
slug: linux-shell-guide
categories: ["Linux"]
tags: ["linux", "shell", "bash", "脚本", "符号", "流程控制"]
draft: false
docs:
  - title: "GNU Bash 官方手册"
    url: "https://www.gnu.org/software/bash/manual/bash.html"
    desc: "Bash 的完整官方参考，本文所有展开规则、语法与特殊参数都以它为准"
  - title: "Bash 手册 · 条件结构（Conditional Constructs）"
    url: "https://www.gnu.org/software/bash/manual/html_node/Conditional-Constructs.html"
    desc: "if、case 等条件结构的权威定义"
  - title: "Bash 手册 · 循环结构（Looping Constructs）"
    url: "https://www.gnu.org/software/bash/manual/html_node/Looping-Constructs.html"
    desc: "for、while、until、select 等循环结构的权威定义"
series: ["Shell编程"]
series_weight: 1

---

# Shell 编程完全指南

这是《[Linux 命令速查目录]({{< ref "linux-command-cheatsheet" >}})》中「〇、符号与特殊用法」的**完整详解版**，并在此基础上扩展了完整的**流程控制**（if/case/循环/select），合成一篇从零到进阶的 Shell 编程指南。

## 目录

### 上篇 · 符号与特殊用法

1. [先搞懂一个底层概念：符号是 shell 解释的](#先搞懂一个底层概念符号是-shell-解释的)
2. [重定向：把输出送到别处](#一重定向把输出送到别处)
3. [管道与命令连接](#二管道与命令连接)
4. [逻辑运算符与条件判断](#三逻辑运算符与条件判断)
5. [通配符与花括号展开](#四通配符与花括号展开)
6. [变量、参数与引用](#五变量参数与引用)
7. [数组](#六数组)
8. [路径、目录与历史符号](#七路径目录与历史符号)
9. [子 shell 与命令分组](#八子-shell-与命令分组)
10. [here-doc 与 here-string](#九here-doc-与-here-string)
11. [算术、进程与状态](#十算术进程与状态)
12. [特殊变量速查表](#十一特殊变量速查表)
13. [组合实战](#十二组合实战)

### 下篇 · 流程控制

14. [为什么需要流程控制](#十三为什么需要流程控制)
15. [if 基本语法](#十四if-基本语法)
16. [if / elif / else 多分支](#十五if--elif--else-多分支)
17. [条件测试：test 与 [ ]](#十六条件测试test-与--)
18. [进阶：[[ ]] 增强测试](#十七进阶--增强测试)
19. [进阶：退出码与 if](#十八进阶退出码与-if)
20. [case 多路匹配](#十九case-多路匹配)
21. [for 循环](#二十for-循环)
22. [while 循环](#二十一while-循环)
23. [until 循环](#二十二until-循环)
24. [循环控制：break / continue](#二十三循环控制break--continue)
25. [select 交互菜单](#二十四select-交互菜单)
26. [常见坑](#二十五常见坑)
27. [实战脚本](#二十六实战脚本)

---

## 上篇 · 符号与特殊用法

这一部分是《[Linux 命令速查目录](/posts/linux-command-cheatsheet/)》中「〇、符号与特殊用法」的**完整详解版**。

命令行里的各种符号，是新手最容易卡住、也最能拉开效率差距的地方。上篇把所有常用符号按用途归类，**每一块都分「基础」和「进阶」两层**：新手先掌握基础，进阶部分等你熟悉了再回头看也不迟。

> 环境约定：全文示例基于 **CentOS 9 + Bash**，与本站其它 Linux 文章一致。绝大多数符号在所有主流发行版通用。

---

## 〇、先搞懂一个底层概念：符号是 shell 解释的

在看任何符号之前，先建立一个关键认知：

**你敲的命令，shell 不是原样交给系统执行的。** shell 会先「展开（expand）」命令里的特殊符号，把结果替换进去，再执行。

比如你敲：

```bash
echo *.txt
```

shell 会先把 `*.txt` 展开成当前目录下所有 `.txt` 文件名，再执行 `echo`。所以 `echo` 看到的根本不是 `*.txt`，而是一串真实文件名。**`*` 是 shell 展开的，不是 echo 处理的**——这是理解所有符号的钥匙。

### Bash 的展开顺序（重要）

Bash 按固定顺序展开，顺序搞错了就会得到意想不到的结果：

```
1. 花括号展开        {a,b}  {1..5}
2. 波浪号展开        ~  ~user
3. 参数与变量展开    $var  ${var}
4. 命令替换          $( )  反引号
5. 算术展开          $(( ))
6. 单词分割          （按 IFS 切分）
7. 通配符展开        *  ?  [...]
```

记住这条顺序，后面每个符号「什么时候生效」都能对上号。

---

## 一、重定向：把输出送到别处

程序默认有三个「通道」：标准输入（0）、标准输出（1）、标准错误（2）。重定向就是改变这些通道的去向。

### 基础

| 符号 | 作用 | 示例 |
|------|------|------|
| `>` | 输出覆盖写入文件 | `echo hi > a.txt` |
| `>>` | 输出追加到文件末尾 | `echo hi >> a.txt` |
| `<` | 从文件读取输入 | `sort < list.txt` |
| `2>` | 错误信息写入文件 | `ls nope 2> err.log` |
| `2>&1` | 错误合并到标准输出 | `cmd 2>&1` |
| `&>` | 输出和错误都写入同一文件 | `cmd &> all.log` |

最容易搞混的是「标准输出」和「标准错误」：正常结果走 stdout，报错走 stderr。所以：

```bash
ls 存在的目录    # 正常结果 → stdout（屏幕）
ls 不存在的目录  # 报错 → stderr（也显示在屏幕，但通道不同）
```

这就是为什么 `ls nope > out.log` 时，错误信息**依然显示在屏幕**、而 `out.log` 是空的——因为 `>` 只重定向了 stdout，没碰 stderr。要连错误一起抓，用 `2>&1` 或 `&>`。

### 进阶

**here-doc（`<<`）**：把多行文本作为输入传给命令（详见第九块）。

**here-string（`<<<`）**：把一行字符串作为输入：

```bash
grep error <<< "this line has error in it"
```

**进程替换（`<( )` / `>( )`）**：把命令的输出当成一个「临时文件」来用：

```bash
diff <(ls dir1) <(ls dir2)   # 比较两个目录的列表，无需先写临时文件
```

**重定向顺序陷阱**：`>` 和 `2>&1` 的先后顺序会改变结果：

```bash
cmd > file 2>&1    # 正确：stdout 先指向 file，stderr 再并到 stdout → 都进 file
cmd 2>&1 > file    # 错误：stderr 先并到「当时的 stdout」（屏幕），之后 stdout 才改到 file → 错误仍上屏
```

**`/dev/null`**：黑洞，丢弃输出：

```bash
cmd > /dev/null 2>&1   # 彻底静默
```

---

## 二、管道与命令连接

### 基础

| 符号 | 作用 | 示例 |
|------|------|------|
| `\|` | 管道：前一个输出传给后一个输入 | `ls -l \| grep "^d"` |
| `&&` | 前一条成功才执行后一条 | `cd /tmp && ls` |
| `\|\|` | 前一条失败才执行后一条 | `cmd \|\| echo 失败` |
| `;` | 依次执行，互不影响 | `cd /tmp; ls` |
| `&` | 放到后台运行 | `sleep 100 &` |

`&&` 和 `;` 的区别最常考：

```bash
cd 不存在的目录; echo 照样执行   # ; 不管成败都往下走
cd 不存在的目录 && echo 不会执行 # && 上一步失败就停下
```

`&&` / `||` 本质是「短路求值」：`A && B` 中 A 失败就不执行 B；`A || B` 中 A 成功就不执行 B。利用这个可以做「一行判断」：

```bash
[ -f config ] && echo "存在" || echo "不存在"
```

### 进阶

**管道只传 stdout，不传 stderr**：

```bash
cmd 2>/dev/null | grep xxx   # 只让正常输出进管道，错误丢弃
```

**`|&`**（Bash 4+）：连 stderr 一起送进管道，等价于 `2>&1 |`。

**`set -o pipefail`**：默认情况下管道命令的退出码是**最后一个命令**的退出码，前面命令失败也看不出。开启 pipefail 后，任一环节失败整个管道就算失败：

```bash
set -o pipefail
grep x 大文件 | head -1   # grep 若失败，整体退出码非 0
```

**命令组 `{ }` 与 `( )`**：

```bash
{ cd /tmp; ls; }          # 花括号组：当前 shell 内执行，共享变量
( cd /tmp; ls )           # 圆括号组：子 shell 执行（详见第八块）
```

---

## 三、逻辑运算符与条件判断

`&&` / `||` 是「命令级」的逻辑，而判断条件（`[ ]`、`[[ ]]`）是「表达式级」的逻辑。两者常被混用，这里彻底讲清。

### 基础：test 与 `[ ]`

`[ ]` 其实就是 `test` 命令的另一种写法，`[` 和 `test` 是同一个东西：

```bash
test -f /etc/hostname     # 判断文件是否存在
[ -f /etc/hostname ]      # 完全等价，注意 [ 和 ] 两侧必须有空格！
```

> 坑：`[` 是命令，`]` 是它的参数，所以 `[` 和 `]` 两边**必须有空格**，否则报语法错误。

**数值比较**（只能用于整数）：

| 符号 | 含义 |
|------|------|
| `-eq` | 等于 |
| `-ne` | 不等于 |
| `-gt` | 大于 |
| `-lt` | 小于 |
| `-ge` | 大于等于 |
| `-le` | 小于等于 |

```bash
[ 5 -gt 3 ] && echo "5 大于 3"
```

**字符串比较**：

| 符号 | 含义 |
|------|------|
| `=` | 相等 |
| `!=` | 不相等 |
| `-z` | 为空（长度 0） |
| `-n` | 非空 |

```bash
[ "$name" = "root" ] && echo "是 root"
[ -z "$name" ] && echo "变量为空"
```

**文件判断**：

| 符号 | 含义 |
|------|------|
| `-e` | 存在 |
| `-f` | 是普通文件 |
| `-d` | 是目录 |
| `-r` / `-w` / `-x` | 可读 / 可写 / 可执行 |
| `-s` | 非空文件 |

**逻辑组合**（`!` 取反、`-a` 与、`-o` 或，注意 `-a`/`-o` 已不推荐，用 `&&`/`||` 替代）：

```bash
[ ! -f config ] && echo "没有 config"
[ -f a ] && [ -f b ]   # 推荐：用 && 连接两个判断，而不是 -a
```

### 进阶：`[[ ]]` 增强版

`[[ ]]` 是 Bash 专有的增强判断，比 `[ ]` 强大得多，且更不易出错：

**1. 直接支持 `&&` / `||` / `!`，不用写两个 `[ ]`**：

```bash
[[ -f a && -f b ]]   # 一个 [[ ]] 里直接写逻辑
```

**2. 支持正则 `=~`**：

```bash
[[ "hello123" =~ ^[a-z]+[0-9]+$ ]] && echo "匹配字母+数字"
```

**3. 支持 `<` `>` 字符串字典序比较**：

```bash
[[ "apple" < "banana" ]] && echo "apple 在前"
```

**4. 变量不用加引号**（空变量也不会报错）：

```bash
[[ $name = "" ]]   # 即使 $name 为空也不会语法错误
```

### `[ ]` vs `[[ ]]` 核心区别速记

| | `[ ]`（test） | `[[ ]]` |
|---|---|---|
| 来源 | POSIX 标准 | Bash 专有 |
| `&&` / `\|\|` | 不能写在里面 | 可以直接写 |
| 正则 `=~` | 不支持 | 支持 |
| `<`/`>` | 需要转义 `\<` | 直接写 |
| 空变量 | 可能报错 | 安全 |
| 脚本可移植性 | 高 | 仅 Bash |

> 写一次性脚本、要求 Bash 环境时，优先用 `[[ ]]`；写要跨 sh/dash 的可移植脚本，用 `[ ]`。

### 算术条件 `(( ))`

`(( ))` 里可以做算术判断，返回真/假：

```bash
n=10
(( n > 5 )) && echo "n 大于 5"
(( n++ ))       # 顺便还能自增
```

### case 里的通配符匹配

```bash
case "$1" in
  start|restart) echo "启动";;   # | 表示「或」
  stop)          echo "停止";;
  *)             echo "其它";;
esac
```

### 条件判断常见坑

```bash
[ $var = "" ]      # 错！$var 为空时变成 [ = "" ]，语法错误
[ "$var" = "" ]    # 对：加引号
[[ $var = "" ]]    # 也安全
```

---

## 四、通配符与花括号展开

### 基础：通配符（glob）

| 符号 | 作用 | 示例 |
|------|------|------|
| `*` | 匹配任意多个字符 | `ls *.txt` |
| `?` | 匹配单个字符 | `ls file?.txt` |
| `[...]` | 匹配括号内任一字符 | `ls file[123].txt` |
| `[!...]` | 匹配括号外任一字符 | `ls file[!12].txt` |

```bash
ls *.md          # 所有 .md 文件
ls log?          # log 后跟一个字符
ls [abc].txt     # a.txt 或 b.txt 或 c.txt
ls [a-c].txt     # 同上，用范围
```

### 进阶：花括号展开

```bash
echo {a,b,c}     # a b c
echo {1..5}      # 1 2 3 4 5
echo {a..e}      # a b c d e
echo {1..10..2}  # 1 3 5 7 9（步长）
mkdir -p dir{1,2,3}   # 一次建三个目录
```

花括号展开发生在**展开顺序最前面**，比通配符早。

**`**`（globstar）**：开启 `shopt -s globstar` 后，`**` 能递归匹配子目录：

```bash
shopt -s globstar
ls **/*.txt      # 递归找所有 .txt
```

**extglob 扩展**（开启 `shopt -s extglob`）：

```bash
shopt -s extglob
ls !(*.txt)      # 所有「非 .txt」文件
ls @(a|b).txt    # a.txt 或 b.txt
ls +(a).txt      # 一个或多个 a
ls *(a).txt      # 零个或多个 a
ls ?(a).txt      # 零个或一个 a
```

**字符类**：

```bash
ls [[:digit:]]*.txt    # 以数字开头
ls [[:alpha:]]*.txt    # 以字母开头
```

**隐藏文件坑**：`*` **不会**匹配以 `.` 开头的隐藏文件：

```bash
ls *           # 不显示 .bashrc 这类隐藏文件
ls .*          # 才显示（但会误匹配 . 和 ..）
ls .[!.]*      # 更安全：匹配隐藏文件但排除 . 和 ..
```

---

## 五、变量、参数与引用

### 基础

| 写法 | 含义 |
|------|------|
| `$var` | 取变量值 |
| `${var}` | 同上（花括号用于消除歧义） |
| `$(command)` | 命令替换：取命令输出 |
| `` `command` `` | 命令替换（老写法，不推荐） |
| `$?` | 上一条命令的退出码（0=成功） |

```bash
name="world"
echo "hello $name"       # hello world
echo "${name}s"          # worlds（不加花括号会变成 $names）

date_now=$(date)         # 命令替换
echo "现在时间：$date_now"
```

### 三种引号的区别（重点）

| 引号 | 作用 |
|------|------|
| `'单引号'` | 完全原样，**不展开**任何变量/命令 |
| `"双引号"` | 展开变量和命令替换，但保留空格 |
| `` `反引号` `` | 命令替换（等于 `$( )`） |

```bash
echo '$HOME'     # 输出字面 $HOME
echo "$HOME"     # 输出 /root
```

### 进阶：位置参数

脚本里 `$0`~`$9` 表示脚本名和传入的参数：

```bash
# 脚本 demo.sh 内容
echo "脚本名：$0"
echo "第1个参数：$1"
echo "参数个数：$#"
echo "所有参数：$@"
```

```bash
./demo.sh a b c
# 脚本名：./demo.sh
# 第1个参数：a
# 参数个数：3
# 所有参数：a b c
```

**`$@` vs `$*` 的关键区别**（进阶核心）：

```bash
# "$@" 和 "$*" 带引号时行为不同：
# "$@"  → 每个参数作为独立单词（保留参数边界）
# "$*"  → 所有参数拼成一个字符串（用 IFS 首字符连接）
```

**参数展开的高级写法**：

| 写法 | 含义 |
|------|------|
| `${var:-默认}` | var 为空或未定义时用默认值 |
| `${var:=默认}` | 同上，并把默认值赋给 var |
| `${var:+替代}` | var 非空时用替代值 |
| `${var:?提示}` | var 为空时报错并退出 |
| `${#var}` | 字符串长度 |
| `${var#模式}` | 从开头删除最短匹配 |
| `${var##模式}` | 从开头删除最长匹配 |
| `${var%模式}` | 从结尾删除最短匹配 |
| `${var%%模式}` | 从结尾删除最长匹配 |

```bash
file="backup.tar.gz"
echo "${file%.*}"     # backup.tar（去掉最后一个 . 及之后）
echo "${file%%.*}"    # backup（去掉第一个 . 及之后）
echo "${file#*.}"     # tar.gz（去掉第一个 . 及之前）
```

**转义 `\`**：让下一个字符失去特殊含义：

```bash
echo \$HOME     # 输出字面 $HOME
echo a\ b       # 空格被转义，作为整体
```

---

## 六、数组

### 基础

```bash
arr=(apple banana cherry)   # 定义数组（空格分隔）
echo "${arr[0]}"            # 第一个元素：apple
echo "${arr[1]}"            # banana
echo "${arr[@]}"            # 所有元素
echo "${#arr[@]}"           # 元素个数：3
```

> 注意：`${arr}` 等于 `${arr[0]}`，只取第一个元素；要全部元素必须用 `${arr[@]}` 或 `${arr[*]}`。

### 进阶

**遍历数组**：

```bash
for f in "${arr[@]}"; do
  echo "$f"
done
```

**追加与删除**：

```bash
arr+=(date)         # 追加一个
arr+=(elder fig)    # 追加多个
unset arr[0]        # 删除第一个（下标会留空）
```

**关联数组（键值对，Bash 4+）**：

```bash
declare -A map
map[name]=alice
map[age]=30
echo "${map[name]}"     # alice
echo "${!map[@]}"       # 所有键：name age
```

**切片**：

```bash
echo "${arr[@]:1:2}"    # 从下标 1 起取 2 个
```

---

## 七、路径、目录与历史符号

### 基础

| 符号 | 含义 | 示例 |
|------|------|------|
| `~` | 当前用户家目录 | `cd ~` |
| `.` | 当前目录 | `./script.sh` |
| `..` | 上一级目录 | `cd ..` |
| `/` | 根目录 | `cd /` |
| `-` | 上次所在目录 | `cd -` |

### 进阶

**`~user`**：指定用户的家目录：

```bash
ls ~alice      # alice 的家目录
```

**`$OLDPWD`**：`cd -` 背后的变量，记录上次目录：

```bash
cd /etc
cd /tmp
cd -            # 回到 /etc（等价 cd "$OLDPWD"）
```

**历史展开**：

| 写法 | 含义 |
|------|------|
| `!!` | 上一条命令 |
| `!$` | 上一条命令的最后一个参数 |
| `!n` | 第 n 条历史命令 |
| `!ls` | 最近一条以 ls 开头的命令 |

```bash
sudo !!          # 上一条命令忘加 sudo，用这个补
mkdir newdir
cd !$            # 等价 cd newdir（!$ = 上条命令最后一个参数）
```

**`$_`**：上一条命令的最后一个参数（另一种取法）：

```bash
echo hello
echo $_          # hello
```

---

## 八、子 shell 与命令分组

### 基础：`( )` 与 `{ }` 的区别

| 写法 | 行为 |
|------|------|
| `( )` | 在**子 shell** 中执行，变量不传回父 shell |
| `{ }` | 在**当前 shell** 中执行，变量共享 |

```bash
( cd /tmp; pwd )   # 输出 /tmp
pwd                # 仍是原目录（cd 只影响子 shell）

{ cd /tmp; pwd; }  # 输出 /tmp
pwd                # 现在是 /tmp（cd 影响当前 shell）
```

> 注意：`{ }` 的 `{` 和 `}` 是**保留字**，`{` 后必须有空格、`}` 前必须有分号或换行。

### 进阶：子 shell 的典型用途

**1. 临时改目录而不影响当前 shell**：

```bash
( cd /project && tar -czf /tmp/bak.tar.gz . )   # 打包完仍留在原目录
```

**2. 命令替换 `$( )` 本身也是子 shell**：

```bash
echo "文件数：$(ls | wc -l)"   # $( ) 内部在子 shell 运行
```

**3. 隔离变量，避免污染**：

```bash
( IFS=:; read a b c <<< "x:y:z"; echo "$b" )   # IFS 只在子 shell 内改
```

**4. 并行执行一批命令**：

```bash
( sleep 2; echo A ) &
( sleep 1; echo B ) &
wait    # 等所有子 shell 结束
```

---

## 九、here-doc 与 here-string

### 基础：here-doc（`<<`）

把多行文本作为命令的输入，常用于给命令喂一段「脚本」或「配置」：

```bash
cat <<EOF
这是第一行
这是第二行
EOF
```

`EOF` 是自定义的结束标记（任意词都行），两个 `EOF` 之间的内容就是输入。

**`<<-`**：允许用 Tab 缩进结束标记，脚本更美观：

```bash
cat <<-EOF
	内容
	EOF
```

### 进阶

**变量展开 vs 禁止展开**：

```bash
name=world
cat <<EOF
hello $name      # 会展开：hello world
EOF

cat <<'EOF'
hello $name      # 单引号包住标记 → 不展开：hello $name
EOF
```

**用 heredoc 直接写配置文件**（运维高频）：

```bash
sudo cat > /etc/apt/sources.list <<EOF
deb http://mirrors.aliyun.com/ubuntu/ focal main
deb http://mirrors.aliyun.com/ubuntu/ focal universe
EOF
```

**用 heredoc 给命令喂多行输入**：

```bash
mysql -u root <<'SQL'
CREATE DATABASE test;
USE test;
SQL
```

**here-string（`<<<`）**：把一行字符串当输入：

```bash
wc -l <<< "只有一行"
grep error <<< "this line has error"
```

---

## 十、算术、进程与状态

### 基础：算术展开 `$(( ))`

```bash
echo $((3 + 5))       # 8
echo $((10 / 3))      # 3（整数除法）
echo $((2 ** 10))     # 1024（幂）
```

### 进阶

**`(( ))` 与 `let`**：

```bash
n=1
(( n = n + 1 ))    # 求值，不用 echo
(( n++ ))          # 自增
let n=n+1          # 老写法
```

**进程与状态变量**：

| 变量 | 含义 |
|------|------|
| `$$` | 当前 shell 的 PID |
| `$!` | 最近一个后台进程的 PID |
| `$PPID` | 父进程 PID |
| `$?` | 上条命令退出码 |

```bash
sleep 100 &
echo "后台进程 PID：$!"
```

**`wait`**：等待后台任务结束：

```bash
sleep 3 &
wait     # 等后台任务跑完
```

**`trap`**：捕获信号，脚本退出/中断时执行清理：

```bash
trap 'rm -f /tmp/tmpfile; echo "已清理"' EXIT
```

---

## 十一、特殊变量速查表

| 变量 | 含义 |
|------|------|
| `$0` | 脚本名 |
| `$1`~`$9` | 第 1~9 个位置参数 |
| `$#` | 参数个数 |
| `$@` | 所有参数（独立单词） |
| `$*` | 所有参数（拼成一个字符串） |
| `$?` | 上条命令退出码（0 成功） |
| `$$` | 当前 shell PID |
| `$!` | 最近后台进程 PID |
| `$-` | 当前 shell 的选项标志 |
| `$_` | 上条命令的最后一个参数 |
| `$IFS` | 内部字段分隔符（默认空格/制表/换行） |
| `$PATH` | 命令搜索路径 |
| `$HOME` | 家目录 |
| `$PWD` | 当前目录 |
| `$OLDPWD` | 上次目录 |
| `$PS1` | 主提示符（就是你看到的命令行前缀） |
| `$SHELL` | 当前 shell 路径 |

---

## 十二、组合实战

### 新手档

**1. 看日志只看报错行，且只看最后 20 条**：

```bash
cat app.log | grep -i error | tail -20
```

**2. 备份并验证，成功失败都给提示**：

```bash
tar -czf bak.tar.gz dir && echo "备份成功" || echo "备份失败"
```

**3. 批量改后缀**：

```bash
for f in *.txt; do mv "$f" "${f%.txt}.md"; done
```

### 进阶档

**4. 统计访问日志里出现最多的 IP**：

```bash
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -10
```

**5. 找出当前目录下最大的 10 个文件**：

```bash
find . -type f -print0 | xargs -0 du -h | sort -rh | head -10
```

**6. 用进程替换比较两个命令的输出**：

```bash
diff <(ls dir1 | sort) <(ls dir2 | sort)
```

**7. 用 heredoc 批量执行 SQL**：

```bash
mysql -u root <<'SQL'
CREATE DATABASE app;
GRANT ALL ON app.* TO 'user'@'localhost';
SQL
```

**8. 一行命令实现「失败重试 3 次」**：

```bash
for i in {1..3}; do curl -fs https://example.com && break || echo "第 $i 次失败"; done
```

---

## 上篇小结

| 类别 | 新手必会 | 进阶补充 |
|------|---------|---------|
| 重定向 | `>` `>>` `<` `2>` | `2>&1` `&>` `<<` `<<<` 进程替换 |
| 连接 | `\|` `&&` `\|\|` `;` `&` | `\|&` pipefail 命令组 |
| 逻辑 | `[ ]` `-eq` `-f` | `[[ ]]` `=~` `(( ))` `case` |
| 通配符 | `*` `?` `[...]` | `{a,b}` `**` extglob |
| 变量 | `$var` `${var}` `$( )` `$?` | 位置参数 `$@` 参数展开 |
| 数组 | `arr=(...)` `${arr[@]}` | 关联数组 切片 |
| 路径 | `~` `.` `..` `cd -` | `~user` `!!` `!$` `$_` |
| 子 shell | `( )` vs `{ }` | 作用域隔离 并行 |
| heredoc | `<<EOF` | `<<'EOF'` `<<<` |
| 算术 | `$(( ))` | `(( ))` `$!` `wait` `trap` |

符号不是靠背的，是靠「理解展开规则 + 反复敲」掌握的。遇到不认识的符号，先问自己：**它是 shell 在哪个阶段展开的？** 想清楚这点，大部分符号就通了。


---

## 下篇 · 流程控制

掌握了符号之后，你已经会敲单条命令了：`ls`、`cd`、`cat`……但真正让 Shell 从「敲命令」变成「写程序」的，是**流程控制**——让命令根据条件走不同分支，或把一段操作重复执行。

下篇把 Shell 里的条件语句和循环系统讲一遍。前半部分新手友好，后半部分进阶拔高。建议先看完上篇，尤其是里面的「逻辑运算符与条件判断」，再读这部分会更顺。

## 十三、为什么需要流程控制

命令行里，命令是一条条**顺序执行**的。但真实需求往往不是这样：

- 「**如果**磁盘快满了，**就**发告警」
- 「**如果**这个服务没在运行，**就**把它拉起来」
- 「**重复**检查日志，**直到**找到报错为止」
- 「给用户一个菜单，**根据选择**执行不同操作」

这就是流程控制要解决的三个问题：**分支（if/case）**、**循环（for/while/until）**、**交互（select）**。

## 十四、if 基本语法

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

## 十五、if / elif / else 多分支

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

## 十六、条件测试：test 与 [ ]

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

## 十七、进阶：[[ ]] 增强测试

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

## 十八、进阶：退出码与 if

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

## 十九、case 多路匹配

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

## 二十、for 循环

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

## 二十一、while 循环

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

## 二十二、until 循环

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

## 二十三、循环控制：break / continue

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

## 二十四、select 交互菜单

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

## 二十五、常见坑

1. **空变量导致 `[ ]` 报错**：`[ $name = "root" ]` 在 `name` 为空时会报「一元运算符预期」错误。正确写法是 `[ "$name" = "root" ]`（加引号），或用 `[[ ]]`。

2. **`[` 后忘空格**：`[ -f x ]` 正确，`[-f x]` 报错。因为 `[` 是一个命令，后面必须空格分隔。

3. **`=` 与 `==`**：`[ ]` 里两者都行，但 `[ = ]` 是 POSIX 标准写法，`[[ ]]` 里两者也都行。跨平台脚本建议用 `=`。

4. **整数溢出**：`test` 的数值比较用有符号长整型，超大数字会溢出误判。超大数据用 `[[ ]]` 或字符串比较。

5. **`for` 遍历含空格的文件名**：`for f in $(ls)` 遇到文件名带空格会拆开。更稳妥用 `while read` 或 `for f in *`（通配符展开会保留空格）。

6. **`[[ ]]` 不可移植**：`[[ ]]` 是 Bash 专有，如果脚本要跑在 `sh`/`dash`（如 `#!/bin/sh` 或某些系统定时任务），要用 `[ ]`。

## 二十六、实战脚本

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

## 下篇小结

- **分支**：`if/elif/else` 做条件分支，`case` 做多路匹配。
- **条件**：`[ ]` 是 `test` 的别名，注意空格和引号；`[[ ]]` 更安全、支持正则，推荐 Bash 下优先用。
- **循环**：`for` 遍历列表，`while` 条件为真循环，`until` 条件为假循环。
- **控制**：`break` 跳出、`continue` 跳过、`break N` 跳多层。
- **交互**：`select` 自动生成编号菜单，配合 `case` 做选择。
- **本质**：`if` 判断的是命令退出码（`0` 成功、非 `0` 失败），这是理解一切条件判断的钥匙。
