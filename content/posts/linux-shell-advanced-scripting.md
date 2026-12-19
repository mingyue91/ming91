---
title: "Shell 脚本高级用法与实战示例"
description: "从新手到进阶，掌握 Shell 脚本的高级写法：函数与返回值、错误处理、set 选项、调试、参数解析、日志、并发、锁文件等，附 10 个可直接上手的运维实战脚本"
date: 2026-12-19T00:00:00+08:00
slug: linux-shell-advanced-scripting
categories: ["Linux"]
tags: ["linux", "shell", "bash", "脚本", "高级"]
draft: false
docs:
  - title: "GNU Bash 官方手册"
    url: "https://www.gnu.org/software/bash/manual/bash.html"
    desc: "Bash 的完整官方参考，本文所有语法与内置命令都以它为准"
  - title: "Bash 手册 · Shell 函数（Shell Functions）"
    url: "https://www.gnu.org/software/bash/manual/html_node/Shell-Functions.html"
    desc: "函数定义、参数与返回值的权威定义"
  - title: "Bash 手册 · set 内建命令"
    url: "https://www.gnu.org/software/bash/manual/html_node/The-Set-Builtin.html"
    desc: "set -e、set -u、set -x 等脚本健壮性选项的权威说明"
---

已经会写流程控制了？那说明你能让脚本「跑起来」了。但从「能跑」到「敢在生产环境里跑」，中间还隔着一段路：**健壮性**。

这篇文章讲的是让脚本变得**可靠、可维护、可调试**的高级写法——函数、错误处理、参数解析、日志、并发等，最后附上 10 个能直接上手的运维实战脚本。建议先看完《[Shell 符号与特殊用法大全]({{< ref "linux-shell-special-characters" >}})》和《[Shell 流程控制详解]({{< ref "linux-shell-flow-control" >}})》再来读这篇。

> 环境约定：全文示例基于 **CentOS 9 + Bash**，与本站其它 Linux 文章一致。

---

## 一、函数：把代码组织起来

脚本写长了，重复的代码会越来越多。函数就是给一段代码起个名字，需要时反复调用。

### 定义与调用

```bash
# 两种写法等价，推荐第一种
hello() {
    echo "Hello, $1"
}

function hello {
    echo "Hello, $1"
}

hello world      # 调用：Hello, world
```

函数有自己的「局部参数」：`$1`、`$2` 表示传给函数的参数，而不是脚本的参数。函数内部用 `local` 声明局部变量，避免污染全局：

```bash
greet() {
    local name="$1"     # 局部变量，函数外看不到
    echo "Hi, $name"
}
```

> 关键区别：脚本的参数 `$1` 是「运行脚本时传的」，函数的 `$1` 是「调用函数时传的」。函数一被调用，`$1` 就临时变成函数的第一个参数了。

### 返回值

函数的「返回值」有两个概念，容易混：

**1. 退出状态码**：`return` 返回的是状态码（0~255），不是数据。用 `$?` 拿：

```bash
is_number() {
    [[ "$1" =~ ^[0-9]+$ ]]
}

if is_number "123"; then
    echo "是数字"
fi
```

**2. 真正的「结果」**：函数要「返回」数据，用 `echo` 输出，再用命令替换 `$( )` 接收：

```bash
double() {
    echo $(( $1 * 2 ))
}

result=$(double 5)     # result = 10
```

> 记住：`return` 返回「成败」，`echo` 返回「数据」。别指望 `return 42` 能把数字 42 塞进变量。

### 实战：封装一个可复用的日志函数

```bash
log() {
    local level="$1"
    shift                        # 把 $1 移走，剩下的都是消息内容
    echo "[$(date '+%F %T')] [$level] $*"
}

log INFO "服务启动完成"
log ERROR "数据库连接失败"
```

---

## 二、错误处理：让脚本「遇错即停」

默认情况下，脚本里某条命令失败了，脚本会**继续往下跑**——这往往是最危险的：前一步没成功，后一步基于错误状态继续，越错越远。

### set 选项（健壮性三件套）

```bash
set -e     # 任一命令失败（返回非 0）就立即退出
set -u     # 使用未定义变量时报错退出（而不是当空字符串）
set -o pipefail   # 管道里任一环节失败，整个管道算失败
```

这三件套几乎是生产脚本的标配，通常写在脚本开头：

```bash
#!/bin/bash
set -euo pipefail
```

逐个解释：

**`set -e`（errexit）**：默认下 `cd 不存在的目录; echo "继续"` 会继续执行 echo。开了 `-e` 后，`cd` 一失败脚本就退出。

**`set -u`（nounset）**：默认下未定义变量当空串，拼错变量名很难发现。开了 `-u` 后，用未定义变量直接报错。

**`set -o pipefail`**：默认下 `grep x 大文件 | head -1` 的退出码是 `head` 的（通常是 0），`grep` 失败根本看不出来。开了 pipefail，任一环节失败整体失败。

### 哪些情况不能简单 set -e

`set -e` 有个坑：**用在 `if` / `while` / `&&` / `||` 条件里的命令失败，不会触发退出**——这是刻意的，因为那里本来就预期它可能失败：

```bash
set -e
if grep "x" file; then   # grep 失败也不会让脚本退出，因为它在 if 条件里
    echo "找到了"
fi
```

如果你**希望某条命令允许失败**，有几种办法：

```bash
set -e

# 办法一：加 || true，明确「允许失败」
rm -f /tmp/may_not_exist || true

# 办法二：临时关掉 -e
set +e
可能失败的命令
set -e
```

### 捕获错误：trap

`trap` 可以在脚本退出、被中断、出错时执行清理动作：

```bash
#!/bin/bash
set -euo pipefail

# 不管脚本正常结束还是报错退出，都执行清理
cleanup() {
    rm -f /tmp/lockfile
    echo "清理完成"
}
trap cleanup EXIT

# 出错时打印行号，方便定位
trap 'echo "脚本在第 $LINENO 行出错" >&2' ERR

# 被 Ctrl+C 中断时执行
trap 'echo "收到中断信号，正在退出..."' INT
```

`trap` 常见信号：`EXIT`（退出）、`ERR`（命令失败）、`INT`（Ctrl+C）、`TERM`（终止）。

---

## 三、参数解析：让脚本像命令一样接受选项

新手脚本常用位置参数 `$1 $2`，但参数一多、顺序一乱就容易出错。用 `getopts` 可以解析 `-a -b value` 这种标准选项。

```bash
#!/bin/bash
set -euo pipefail

usage() {
    echo "用法：$0 -h <主机> -p <端口> [-v]"
    exit 1
}

host=""
port=""
verbose=false

while getopts "h:p:v" opt; do
    case "$opt" in
        h) host="$OPTARG" ;;
        p) port="$OPTARG" ;;
        v) verbose=true ;;
        *) usage ;;
    esac
done

# 必填参数校验
if [ -z "$host" ] || [ -z "$port" ]; then
    usage
fi

echo "连接 $host:$port"
```

要点：`getopts "h:p:v"` 里，带 `:` 的选项（`h:`、`p:`）表示需要跟参数，参数值通过 `$OPTARG` 拿；不带 `:` 的（`v`）是开关。`getopts` 不支持长选项 `--host`，长选项要用 `getopt`（注意多一个 t）或手动解析。

---

## 四、日志：脚本的可观测性

生产脚本必须会「说话」——把关键动作、错误、耗时都记下来，出问题时才能排查。

### 一个规范的三级日志函数

```bash
#!/bin/bash
LOG_FILE="/var/log/myapp.log"

log() {
    local level="$1"
    shift
    local msg="[$(date '+%F %T')] [$level] $*"
    echo "$msg"            # 同时打到屏幕
    echo "$msg" >> "$LOG_FILE"   # 也写进日志文件
}

log INFO  "开始备份数据库"
log WARN  "磁盘使用率超过 80%"
log ERROR "备份失败：文件不存在"
```

### 日志级别与落盘约定

- **INFO**：正常流程信息
- **WARN**：需要关注但不影响运行
- **ERROR**：错误，需要处理

配合 `exec` 可以整体重定向，把整个脚本的输出都落盘：

```bash
exec >> /var/log/myapp.log 2>&1   # 从这行起，所有输出都进日志
```

### 日志轮转

日志一直追加会无限膨胀。可以简单按天切分：

```bash
LOG_FILE="/var/log/myapp-$(date '+%Y%m%d').log"   # 每天一个文件
```

或者交给系统工具 `logrotate` 统一管理。

---

## 五、调试：出了问题怎么查

脚本行为不对时，三个调试利器：

### 1. 语法检查（不执行）

```bash
bash -n script.sh      # 只检查语法，不运行
```

### 2. 逐行跟踪执行过程

```bash
bash -x script.sh      # 每执行一条命令前打印出来（前面带 + 号）
```

或在脚本里局部开启：

```bash
set -x      # 从这里开始跟踪
... 要调试的代码 ...
set +x      # 关掉跟踪
```

`-x` 会把**实际展开后的命令**打印出来，看变量到底变成了什么，非常有用。

### 3. 加断点打印

最简单粗暴：在关键处 `echo "到这里了，变量值是 $var"`。虽然土，但定位问题最快。

### 推荐：shellcheck

`shellcheck` 是脚本静态检查工具，能查出大量常见坑（未引号变量、拼写错误、危险写法）：

```bash
# CentOS/RHEL 安装
sudo dnf install -y ShellCheck

shellcheck script.sh
```

它会直接指出第几行有什么问题、该怎么改。强烈建议每个脚本都过一遍。

---

## 六、并发：让慢任务并行跑

有些任务天生是慢的（下载、批量处理），一个个串行等很浪费时间。用 `&` 和 `wait` 做简单的并行。

### 基础并行

```bash
#!/bin/bash

process() {
    local id="$1"
    echo "开始处理 $id"
    sleep 3
    echo "完成 $id"
}

# 5 个任务并行跑
for i in {1..5}; do
    process "$i" &
done

wait     # 等所有后台任务结束
echo "全部完成"
```

### 控制并发数（防止一下起太多把机器压垮）

```bash
#!/bin/bash

MAX_JOBS=3
running=0

for i in {1..10}; do
    # 等空位
    while [ "$running" -ge "$MAX_JOBS" ]; do
        sleep 1
        # 统计还在跑的后台任务数
        running=$(jobs -r | wc -l)
    done

    ( process "$i"; ) &
    running=$((running + 1))
done

wait
echo "全部完成"
```

> 更优雅的并发控制可以用 `xargs -P`，后面实战脚本里会用到。

### 后台任务与日志分离

并发时如果所有任务都把日志打到同一个地方，输出会乱。给每个任务独立日志：

```bash
process "$i" > "log_$i.log" 2>&1 &
```

---

## 七、锁文件：防止脚本重复运行

定时任务（cron）可能上一个还没跑完，下一个又启动了，造成冲突。用锁文件解决：

```bash
#!/bin/bash
set -euo pipefail

LOCK_FILE="/tmp/mytask.lock"

# 原子地创建锁文件，创建失败说明已有实例在跑
if ! ( set -o noclobber; echo "$$" > "$LOCK_FILE" ) 2>/dev/null; then
    echo "已有实例在运行，退出"
    exit 1
fi

trap 'rm -f "$LOCK_FILE"' EXIT   # 无论怎么退出都释放锁

# ... 真正的任务 ...
sleep 30
```

关键技巧：`set -o noclobber` 让 `>` 重定向到已存在文件时失败，这就成了一个「原子加锁」操作——多个进程同时抢，只有一个能成功。

---

## 八、实战脚本集（10 个）

下面 10 个脚本都是运维中高频场景，可直接拿去改。

### 1. 磁盘告警脚本

```bash
#!/bin/bash
set -euo pipefail

THRESHOLD=80
df -h | awk 'NR>1 {gsub(/%/,"",$5); if ($5+0 > '"$THRESHOLD"') print $1" "$5"%"}' |
while read -r part usage; do
    log WARN "分区 $part 使用率 $usage 超过阈值"
done
```

### 2. 批量重命名文件

```bash
#!/bin/bash
# 把当前目录所有 .txt 改成 .md
for f in *.txt; do
    [ -f "$f" ] || continue        # 跳过不存在的情况（没有 .txt 时）
    mv "$f" "${f%.txt}.md"
    echo "已重命名：$f -> ${f%.txt}.md"
done
```

### 3. 定期清理过期日志

```bash
#!/bin/bash
set -euo pipefail

LOG_DIR="/var/log/myapp"
DAYS=7

find "$LOG_DIR" -name "*.log" -mtime +"$DAYS" -exec rm -f {} \;
echo "已清理 $DAYS 天前的日志"
```

### 4. 服务健康检查与自动重启

```bash
#!/bin/bash
set -euo pipefail

SERVICE="nginx"
CHECK_URL="http://localhost/health"

if ! curl -fs --max-time 5 "$CHECK_URL" > /dev/null 2>&1; then
    log WARN "$SERVICE 健康检查失败，尝试重启"
    sudo systemctl restart "$SERVICE"
    sleep 5
    curl -fs "$CHECK_URL" > /dev/null && log INFO "重启成功" || log ERROR "重启后仍失败"
fi
```

### 5. 备份目录并保留最近 N 份

```bash
#!/bin/bash
set -euo pipefail

SRC="/data/app"
BAK_DIR="/backup"
KEEP=7

STAMP=$(date '+%Y%m%d_%H%M%S')
tar -czf "$BAK_DIR/app_$STAMP.tar.gz" -C "$SRC" . 

# 只保留最近 KEEP 份，多余的删掉
ls -1t "$BAK_DIR"/app_*.tar.gz | tail -n +$((KEEP + 1)) | xargs -r rm -f
```

### 6. 批量 SSH 执行命令

```bash
#!/bin/bash
set -euo pipefail

HOSTS="10.255.30.101 10.255.30.102 10.255.30.103"
CMD="uptime"

for host in $HOSTS; do
    echo "===== $host ====="
    ssh "$host" "$CMD" 2>&1
done
```

### 7. 用 xargs 并行下载

```bash
#!/bin/bash
# urls.txt 每行一个 URL，-P 4 表示 4 个并发
xargs -P 4 -I {} curl -fs -O {} < urls.txt
```

### 8. 统计访问日志 TOP10 IP

```bash
#!/bin/bash
set -euo pipefail

ACCESS_LOG="/var/log/nginx/access.log"
awk '{print $1}' "$ACCESS_LOG" | sort | uniq -c | sort -rn | head -10
```

### 9. 定时同步文件（增量）

```bash
#!/bin/bash
set -euo pipefail

SRC="/data/files/"
DST="user@10.255.30.200:/backup/files/"

rsync -avz --delete "$SRC" "$DST"
```

### 10. 发送告警通知

```bash
#!/bin/bash
set -euo pipefail

notify() {
    local msg="$1"
    # 这里换成你的告警通道：企业微信/钉钉/邮件等
    curl -fs -X POST "https://your-webhook-url" \
         -H 'Content-Type: application/json' \
         -d "{\"msgtype\":\"text\",\"text\":{\"content\":\"$msg\"}}"
}

notify "服务器 CPU 使用率超过 90%，请检查"
```

---

## 九、脚本模板：一键套用

把前面讲的最佳实践整合成一个「生产级」模板，新脚本直接复制改：

```bash
#!/bin/bash
set -euo pipefail

# ===== 配置区 =====
LOG_FILE="/var/log/script.log"
LOCK_FILE="/tmp/script.lock"

# ===== 日志函数 =====
log() {
    local level="$1"; shift
    local msg="[$(date '+%F %T')] [$level] $*"
    echo "$msg"
    echo "$msg" >> "$LOG_FILE"
}

# ===== 清理函数 =====
cleanup() {
    rm -f "$LOCK_FILE"
}
trap cleanup EXIT

# ===== 锁 =====
if ! ( set -o noclobber; echo "$$" > "$LOCK_FILE" ) 2>/dev/null; then
    log ERROR "已有实例在运行，退出"
    exit 1
fi

# ===== 主逻辑 =====
main() {
    log INFO "脚本开始执行"
    # ... 你的业务代码 ...
    log INFO "脚本执行完成"
}

main "$@"
```

---

## 总结

| 主题 | 核心要点 |
|------|---------|
| 函数 | `local` 局部变量；`return` 返状态、`echo` 返数据 |
| 错误处理 | `set -euo pipefail` 三件套；`trap` 捕获退出/中断 |
| 参数解析 | `getopts` 解析短选项，`$OPTARG` 取值 |
| 日志 | 三级日志函数；`exec` 重定向；按天切分 |
| 调试 | `bash -n` 查语法、`bash -x` 跟踪、`shellcheck` 静态检查 |
| 并发 | `&` + `wait`；控制并发数；`xargs -P` |
| 锁 | `noclobber` 原子加锁，`trap` 释放 |

写脚本的最高境界不是「能用」，而是「**在半夜两点自动跑，第二天起来日志干净、问题自愈**」。把这些健壮性习惯养成肌肉记忆，你的脚本才能放心交给生产环境。
