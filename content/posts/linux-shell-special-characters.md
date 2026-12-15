---
title: "Shell 符号与特殊用法大全"
description: "从新手到进阶，系统梳理 Shell 里所有特殊符号：重定向、管道、逻辑运算、通配符、变量引用、数组、子 shell、heredoc……附速查表与实战"
date: 2026-12-15T00:00:00+08:00
slug: linux-shell-special-characters
categories: ["Linux"]
tags: ["linux", "shell", "bash", "命令行"]
draft: false
docs:
  - title: "GNU Bash 官方手册"
    url: "https://www.gnu.org/software/bash/manual/bash.html"
    desc: "Bash 的完整官方参考，本文所有展开规则、特殊参数都以它为准"
  - title: "Bash 手册 · 特殊参数"
    url: "https://www.gnu.org/software/bash/manual/html_node/Special-Parameters.html"
    desc: "$?、$$、$!、$#、$@、$* 等特殊变量的权威定义"
  - title: "Bash 手册 · 展开（Expansion）"
    url: "https://www.gnu.org/software/bash/manual/html_node/Shell-Expansions.html"
    desc: "花括号、波浪号、变量、命令替换、算术、单词分割、通配符的展开顺序"
---

## 写在前面

这是《[Linux 命令速查目录](/posts/linux-command-cheatsheet/)》中「〇、符号与特殊用法」的**完整详解版**。

命令行里的各种符号，是新手最容易卡住、也最能拉开效率差距的地方。本文把所有常用符号按用途归类，**每一块都分「基础」和「进阶」两层**：新手先掌握基础，进阶部分等你熟悉了再回头看也不迟。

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

## 总结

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
