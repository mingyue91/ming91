---
title: "sudo 命令详解：临时提权的完整指南"
description: "从零掌握 sudo：临时以 root 权限执行命令、全部参数、-i/-s/-u 的区别、sudo 的坑与安全实践，配合 visudo 管理授权"
date: 2026-12-29T00:00:00+08:00
slug: linux-sudo-command
categories: ["Linux"]
tags: ["linux", "sudo", "权限", "命令详解", "root"]
draft: false
docs:
  - title: "sudo(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/sudo.8.html"
    desc: "sudo 命令的官方 man 手册页，完整参数列表"
  - title: "sudoers(5) 手册页"
    url: "https://www.sudo.ws/docs/man/sudoers.man/"
    desc: "sudoers 配置文件的权威语法说明，配合 visudo 管理授权"
series: ["Linux用户与权限"]
series_weight: 7

---

`sudo`（superuser do）是 Linux 里「临时提权」的标准工具——**让普通用户以 root（或其他用户）的身份执行某一条命令，用完立即退回原身份**。

它解决了一个老问题：以前要干管理活就得 `su` 切到 root，而一旦切过去就容易「忘了退」，一路用 root 裸奔，误操作就是灾难。`sudo` 让你**平时是普通用户，只在需要的那一条命令上临时借一下 root 权限**，安全又可审计。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。关于「sudo 和普通用户、和基础命令的关系」这种概念层面的梳理，见《[Linux 基础命令通览]({{< ref "linux-basic-commands-overview" >}})》；本文专注讲 sudo 本身怎么用。

## 一、最基础的用法

```bash
sudo 命令 [参数...]
```

最常见的形式，就是「要干 root 的活，就在命令前加 `sudo`」：

```bash
sudo systemctl restart nginx      # 重启服务
sudo useradd alice                # 建用户
sudo yum install -y htop          # 装软件
sudo vim /etc/hosts               # 编辑系统文件
```

执行时会让你输入**当前用户自己的密码**（不是 root 密码），输对后这条命令就以 root 权限运行。输过一次后，默认 **5 分钟内**再 `sudo` 不用重复输密码（这个时间可配置）。

## 二、全部参数

`sudo` 的参数按用途分类列出：

### 身份与 Shell

| 参数 | 含义 |
|------|------|
| `-u USER` / `--user=USER` | 以指定用户身份执行（默认 root） |
| `-g GROUP` / `--group=GROUP` | 以指定组身份执行 |
| `-i` / `--login` | 以目标用户的登录 Shell 启动（模拟完整登录环境） |
| `-s` / `--shell` | 以目标用户的 Shell 启动（不加载登录环境） |
| `-H` / `--set-home` | 将 `HOME` 环境变量设为目标用户的家目录 |
| `-E` / `--preserve-env` | 保留当前用户的环境变量（默认会重置） |

### 行为控制

| 参数 | 含义 |
|------|------|
| `-b` / `--background` | 在后台运行命令 |
| `-n` / `--non-interactive` | 不提示输入密码，密码不可用就直接报错（适合脚本） |
| `-v` / `--validate` | 只更新密码缓存时间戳，不执行命令 |
| `-k` / `--reset-timestamp` | 让缓存失效，下次 sudo 必须重新输密码 |
| `-K` / `--remove-timestamp` | 彻底删除缓存的密码时间戳 |
| `-p PROMPT` / `--prompt` | 自定义密码提示符 |
| `-e` / `--edit` | 编辑文件（而非执行命令，相当于 `sudoedit`） |

### 信息与其它

| 参数 | 含义 |
|------|------|
| `-l` / `--list` | 列出当前用户被授权的 sudo 权限 |
| `-V` / `--version` | 显示版本信息 |
| `-h` / `--help` | 显示帮助 |

最常用的其实就几个：

```bash
sudo -u postgres psql       # 以 postgres 用户身份运行
sudo -i                     # 进入 root 的登录 Shell
sudo -l                     # 看我有哪些 sudo 权限
```

## 三、`-u`：以别的用户身份执行

`sudo` 不仅能变 root，还能变**任意指定用户**——这是它比 `su` 更灵活的地方：

```bash
sudo -u postgres psql                    # 以 postgres 用户跑数据库命令
sudo -u www-data touch /var/www/x.log    # 以 web 服务用户建文件
```

> 典型场景：数据库（postgres）、Web 服务（www-data/nginx）这类系统用户，默认不能登录，但你可以用 `sudo -u 用户名` 以它们的身份跑命令，既安全又方便。

## 四、`-i` vs `-s` vs 直接 sudo：三种「变成 root」的区别

这是最容易搞混的一组。同样是「获得 root 环境」，加载的东西不一样：

| 用法 | 加载什么 | 效果 |
|------|---------|------|
| `sudo 命令` | 几乎不加载 | 只给这一条命令 root 权限，环境变量基本还是你原来的 |
| `sudo -s` | 目标用户的 Shell，但不加载登录环境 | 进入一个 root 的交互 Shell，但 `HOME`、`PATH` 等还是旧的 |
| `sudo -i` | 目标用户的完整登录环境 | 完全模拟「以 root 登录」，`HOME=/root`、`PATH` 是 root 的 |

**实际体会**：

```bash
sudo -s        # 进去后 whoami 是 root，但 echo $HOME 还是 /home/alice（没切家目录）
sudo -i        # 进去后 echo $HOME 是 /root，PATH 也变了，就像真的登录成了 root
```

**什么时候用哪个？**

- 只想跑**一条命令** → 直接 `sudo 命令`，别用 `-i`/`-s`。
- 要**临时进 root 干一堆活** → `sudo -i`（环境最「纯正」，最接近真正登录 root）。
- `sudo -s` 保留原环境，适合「想用 root 权限但还想用我自己的配置/别名」时。

> 注意：`sudo -s` 和 `sudo -i` 都会进入一个交互 Shell，本质又回到了「切到 root」的老路——**能不用就不用，优先单条 `sudo 命令`**，用完即退，最安全。

## 五、`sudo -l`：查看我的授权

想知道「我到底能用 sudo 干什么」，一条命令搞定：

```bash
sudo -l
```

输出会列出你被授权的具体内容，比如：

```
User alice may run the following commands on this host:
    (ALL) ALL
```

这行 `(ALL) ALL` 表示：alice 能以任意身份、执行任意命令（等于「准 root」）。

如果是受限授权，会明确列出只能跑哪些命令：

```
User bob may run the following commands on this host:
    (root) /usr/bin/systemctl restart nginx
```

> `sudo -l` 是排查「为什么我的 sudo 不生效 / 我能不能干这个」的第一工具。

## 六、密码缓存与安全控制

`sudo` 输过一次密码后，默认会**缓存 5 分钟**，这期间再 sudo 不用重输。相关的控制：

```bash
sudo -v          # 提前刷新缓存（现在输密码，接下来 5 分钟免密），常用于脚本开头
sudo -k          # 让缓存立即失效，下次必须重新输密码
sudo -K          # 彻底清除缓存的密码时间戳
sudo -n 命令      # 不交互：密码不可用就直接报错（脚本里判断能不能免密执行）
```

`-n` 特别适合脚本：比如监控脚本想执行 `sudo systemctl status xxx`，又不想卡在密码提示上，就加 `-n`，输不了密码就快速失败。

## 七、sudoedit / `-e`：安全地编辑系统文件

要编辑 root 的文件，别用 `sudo vim /etc/xxx`——更安全的方式是 `sudoedit`（等价于 `sudo -e`）：

```bash
sudoedit /etc/hosts
sudo -e /etc/hosts       # 等价
```

它和 `sudo vim` 的区别在于：**编辑器进程是以「你自己的普通用户身份」跑的，只有最后保存写回时用了 root 权限**。这样编辑器不会带着 root 权限到处跑，更安全。而且 `sudoedit` 会尊重你的 `EDITOR` 环境变量，用你习惯的编辑器。

## 八、sudo 的坑与安全实践

### 坑 1：重定向的坑

```bash
sudo echo "abc" > /etc/protected_file     # 会失败！Permission denied
```

`>` 重定向是由**你当前的 Shell** 完成的，而不是由 `sudo` 后面的命令，所以写不进去。解决办法：

```bash
echo "abc" | sudo tee /etc/protected_file          # 用 tee 配合管道
sudo sh -c 'echo "abc" > /etc/protected_file'      # 或把整条命令交给 root 的 sh 执行
```

### 坑 2：sudo 不继承你的别名

```bash
alias ll='ls -alF'
sudo ll            # 会报 command not found
```

因为 `sudo` 走的是 root 环境，不认你自己 Shell 里的别名。要么用完整命令，要么 `sudo -s` 进 root Shell 后再用别名。

### 坑 3：`sudo su` 等于裸奔

```bash
sudo su            # 从 root 又切到 root，进入一个无限制的 root Shell
```

这基本把 `sudo` 的安全优势全废了——又回到了「一路 root 裸奔」的老路。**能 `sudo 单条命令` 就绝不 `sudo su`/`sudo -i` 常驻**。

### 坑 4：`NOPASSWD: ALL` 是定时炸弹

在 sudoers 里给某用户配 `NOPASSWD: ALL`，等于「任何人拿到这个账号，就拿到了免密 root」。除非是明确需要的自动化场景，否则别这么配；就算要免密，也尽量只对**某一条具体命令**免密。

### 安全实践小结

| 实践 | 说明 |
|------|------|
| 用 `sudo 单条命令` | 用完即退，别常驻 root Shell |
| 最小授权 | sudoers 里只授权必要的命令，别图省事给 `ALL` |
| 用 `visudo` 改授权 | 语法校验防写坏文件 |
| 别对 `ALL` 加 `NOPASSWD` | 需要免密时只对具体命令 |
| 定期 `sudo -l` 自查 | 清楚自己有哪些权限，也知道团队开给了谁 |
| 编辑文件用 `sudoedit` | 编辑器不带 root 权限跑 |

## 九、小结

- `sudo 命令`：以 root（或 `-u 指定用户`）身份执行一条命令，用完即退。
- `-i` 是「完整登录 root 环境」，`-s` 是「root 权限但保留原环境」，日常优先用**单条 sudo**。
- `-l` 查看授权、`-v` 刷新缓存、`-k`/`-K` 让缓存失效、`-n` 非交互（脚本用）。
- `sudoedit`/`-e` 安全编辑系统文件，编辑器不带 root 权限。
- 坑：重定向要配 `tee` 或 `sh -c`、不认别名、别 `sudo su` 裸奔、别 `NOPASSWD: ALL`。
- 授权配置看 `sudoers`，用 `visudo` 编辑——详见《[Linux 基础命令通览]({{< ref "linux-basic-commands-overview" >}})》第五节的 visudo 部分。
