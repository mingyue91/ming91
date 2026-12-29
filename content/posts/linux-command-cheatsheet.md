---
title: "Linux 命令速查目录"
description: "按大类整理的 Linux 命令索引：每条命令都配有本站详解文章与 man7.org 官方手册 + 项目官方文档双入口，持续更新"
date: 2026-12-15T00:00:00+08:00
slug: linux-command-cheatsheet
categories: ["Linux"]
tags: ["linux", "命令行", "速查"]
pinned: true
draft: false
---

## 写在前面

这是本站 Linux 命令的**总目录**。命令按大类分组，每条命令提供三个入口：

- **本站详解**：本博客中该命令的专篇讲解（逐步补充中）；
- **man 手册**：man7.org 的 man 手册页；
- **官方文档**：命令所属项目的官方文档（GNU 项目给 gnu.org，其余给各自官网）。

> 当前状态：官方文档链接已全部就位，本站详解文章正逐篇编写。每发布一篇，这里会同步补上对应链接。灰色「待补充」表示该命令的详解文章尚未完成。

---

## 〇、符号与流程控制

在接触具体命令前，先认识命令行里的各种符号、以及 Shell 脚本的流程控制——它们是组合命令、构建复杂操作、写出真正脚本的基础。

- **本站详解**：[Shell 编程完全指南](/posts/linux-shell-guide/)（含「符号与特殊用法」+「流程控制」两大篇，见下方索引）
- **官方文档**：[Bash 手册 · 特殊参数](https://www.gnu.org/software/bash/manual/html_node/Special-Parameters.html)

**索引**：

- **上篇 · 符号**：重定向、管道、逻辑运算、通配符、变量、数组、子 shell、heredoc、算术、特殊变量
- **下篇 · 流程控制**：`if`/`elif`/`else`、`case`、`for`/`while`/`until` 循环、`break`/`continue`、`select` 交互菜单

常用符号速查：

| 符号 | 名称 | 作用 | 示例 |
|------|------|------|------|
| `\|` | 管道 | 把前一个命令的输出，作为后一个命令的输入 | `ls -l \| grep "^d"` |
| `>` | 重定向（覆盖） | 把输出写入文件，覆盖原内容 | `echo hi > a.txt` |
| `>>` | 重定向（追加） | 把输出追加到文件末尾 | `echo hi >> a.txt` |
| `<` | 输入重定向 | 把文件内容作为命令的输入 | `sort < list.txt` |
| `2>` | 错误重定向 | 把错误输出写入文件 | `ls nope 2> err.log` |
| `&` | 后台运行 | 让命令在后台执行 | `sleep 100 &` |
| `&&` | 逻辑与 | 前一条成功才执行后一条 | `cd /tmp && ls` |
| `\|\|` | 逻辑或 | 前一条失败才执行后一条 | `cmd \|\| echo 失败` |
| `;` | 顺序分隔 | 依次执行，互不影响 | `cd /tmp; ls` |
| `*` | 通配符（任意串） | 匹配任意多个字符 | `ls *.txt` |
| `?` | 通配符（单字符） | 匹配单个字符 | `ls file?.txt` |
| `~` | 家目录 | 代表当前用户的家目录 | `cd ~` |
| `.` | 当前目录 | 代表当前所在目录 | `./script.sh` |
| `..` | 上一级目录 | 代表父目录 | `cd ..` |
| `$` | 变量引用 | 引用变量的值 | `echo $HOME` |
| `#` | 注释 | 行首 # 后内容不执行 | `# 这是注释` |
| `` ` `` | 命令替换 | 把命令输出嵌入命令 | `` echo `date` `` |

---

## Shell 内置命令

Shell（Bash）自己带了一批「内置命令」，它们不是磁盘上的独立程序，而是由 Shell 直接解释执行，速度更快、且能直接访问 Shell 内部状态（变量、目录等）。这些命令没有单独的 man 手册页（属于 Bash 内建），官方文档统一指向 Bash 手册。

| 命令 | 本站详解 | 官方文档 |
|------|---------|---------|
| `echo` | [详解]({{< ref "linux-echo-command" >}}) | [Bash 内建](https://www.gnu.org/software/bash/manual/html_node/Bash-Builtins.html) |
| `cd` | [详解]({{< ref "linux-cd-command" >}}) | [Bash 内建](https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html) |

> 说明：`cd`、`echo` 这类内建命令，用 `type 命令` 可查看它是「内建」还是「外部程序」（如 `type echo` 会显示 `echo is a shell builtin`）。

---

## 一、Linux 系统常用命令

这些是日常使用频率最高的核心命令，新手先掌握这一批，就能应对绝大多数操作。

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `ls` | [详解]({{< ref "linux-ls-command" >}}) | [ls(1)](https://man7.org/linux/man-pages/man1/ls.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#ls-invocation) |
| `cd` | [详解]({{< ref "linux-cd-command" >}}) | [cd(1p)](https://man7.org/linux/man-pages/man1/cd.1p.html) | [bash](https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html) |
| `pwd` | [详解]({{< ref "linux-pwd-command" >}}) | [pwd(1)](https://man7.org/linux/man-pages/man1/pwd.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#pwd-invocation) |
| `cat` | [详解]({{< ref "linux-cat-command" >}}) | [cat(1)](https://man7.org/linux/man-pages/man1/cat.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#cat-invocation) |
| `cp` | [详解]({{< ref "linux-cp-command" >}}) | [cp(1)](https://man7.org/linux/man-pages/man1/cp.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#cp-invocation) |
| `mv` | [详解]({{< ref "linux-mv-command" >}}) | [mv(1)](https://man7.org/linux/man-pages/man1/mv.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#mv-invocation) |
| `rm` | [详解]({{< ref "linux-rm-command" >}}) | [rm(1)](https://man7.org/linux/man-pages/man1/rm.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#rm-invocation) |
| `mkdir` | [详解]({{< ref "linux-mkdir-command" >}}) | [mkdir(1)](https://man7.org/linux/man-pages/man1/mkdir.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#mkdir-invocation) |
| `touch` | [详解]({{< ref "linux-touch-command" >}}) | [touch(1)](https://man7.org/linux/man-pages/man1/touch.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#touch-invocation) |
| `grep` | [详解]({{< ref "linux-grep-command" >}}) | [grep(1)](https://man7.org/linux/man-pages/man1/grep.1.html) | [GNU grep](https://www.gnu.org/software/grep/manual/grep.html) |
| `head` | [详解]({{< ref "linux-head-command" >}}) | [head(1)](https://man7.org/linux/man-pages/man1/head.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#head-invocation) |
| `tail` | [详解]({{< ref "linux-tail-command" >}}) | [tail(1)](https://man7.org/linux/man-pages/man1/tail.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#tail-invocation) |
| `chmod` | [详解]({{< ref "linux-chmod-command" >}}) | [chmod(1)](https://man7.org/linux/man-pages/man1/chmod.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#chmod-invocation) |
| `ps` | [详解]({{< ref "linux-ps-command" >}}) | [ps(1)](https://man7.org/linux/man-pages/man1/ps.1.html) | [procps-ng](https://gitlab.com/procps-ng/procps) |
| `df` | [详解]({{< ref "linux-df-command" >}}) | [df(1)](https://man7.org/linux/man-pages/man1/df.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#df-invocation) |
| `du` | [详解]({{< ref "linux-du-command" >}}) | [du(1)](https://man7.org/linux/man-pages/man1/du.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#du-invocation) |
| `tar` | [详解]({{< ref "linux-tar-command" >}}) | [tar(1)](https://man7.org/linux/man-pages/man1/tar.1.html) | [GNU tar](https://www.gnu.org/software/tar/manual/tar.html) |
| `man` | [详解]({{< ref "linux-man-command" >}}) | [man(1)](https://man7.org/linux/man-pages/man1/man.1.html) | [man-db](https://man-db.nongnu.org/) |
| `shutdown` | [详解]({{< ref "linux-shutdown-command" >}}) | [shutdown(8)](https://man7.org/linux/man-pages/man8/shutdown.8.html) | [systemd](https://www.freedesktop.org/software/systemd/man/latest/shutdown.html) |

> 上面部分命令也会在后续对应的大类里再次出现（比如 `ls` 在「文件与目录命令」），这里是为了让新手有一个「先背这批」的集中入口。每条命令的两个官方链接一致，便于交叉对照。

---

## 二、系统操作命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `shutdown` | [详解]({{< ref "linux-shutdown-command" >}}) | [shutdown(8)](https://man7.org/linux/man-pages/man8/shutdown.8.html) | [systemd](https://www.freedesktop.org/software/systemd/man/latest/shutdown.html) |
| `reboot` | [本站详解]({{< ref "linux-reboot-command" >}}) | [reboot(8)](https://man7.org/linux/man-pages/man8/reboot.8.html) | [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) |
| `hostname` | [详解]({{< ref "linux-hostname-command" >}}) | [hostname(1)](https://man7.org/linux/man-pages/man1/hostname.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#hostname-invocation) |
| `uname` | [详解]({{< ref "linux-uname-command" >}}) | [uname(1)](https://man7.org/linux/man-pages/man1/uname.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#uname-invocation) |
| `date` | [详解]({{< ref "linux-date-command" >}}) | [date(1)](https://man7.org/linux/man-pages/man1/date.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#date-invocation) |
| `uptime` | [本站详解]({{< ref "linux-uptime-command" >}}) | [uptime(1)](https://man7.org/linux/man-pages/man1/uptime.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#uptime-invocation) |
| `df` | [详解]({{< ref "linux-df-command" >}}) | [df(1)](https://man7.org/linux/man-pages/man1/df.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#df-invocation) |
| `du` | [详解]({{< ref "linux-du-command" >}}) | [du(1)](https://man7.org/linux/man-pages/man1/du.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#du-invocation) |
| `free` | [本站详解]({{< ref "linux-free-command" >}}) | [free(1)](https://man7.org/linux/man-pages/man1/free.1.html) | [procps-ng](https://gitlab.com/procps-ng/procps) |
| `top` | [本站详解]({{< ref "linux-top-command" >}}) | [top(1)](https://man7.org/linux/man-pages/man1/top.1.html) | [procps-ng](https://gitlab.com/procps-ng/procps) |

---

## 三、用户管理命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `useradd` | [本站详解]({{< ref "linux-useradd-command" >}}) | [useradd(8)](https://man7.org/linux/man-pages/man8/useradd.8.html) | [shadow](https://github.com/shadow-maint/shadow) |
| `usermod` | [本站详解]({{< ref "linux-usermod-command" >}}) | [usermod(8)](https://man7.org/linux/man-pages/man8/usermod.8.html) | [shadow](https://github.com/shadow-maint/shadow) |
| `userdel` | [本站详解]({{< ref "linux-userdel-command" >}}) | [userdel(8)](https://man7.org/linux/man-pages/man8/userdel.8.html) | [shadow](https://github.com/shadow-maint/shadow) |
| `passwd` | [本站详解]({{< ref "linux-passwd-command" >}}) | [passwd(1)](https://man7.org/linux/man-pages/man1/passwd.1.html) | [shadow](https://github.com/shadow-maint/shadow) |
| `groupadd` | [本站详解]({{< ref "linux-groupadd-command" >}}) | [groupadd(8)](https://man7.org/linux/man-pages/man8/groupadd.8.html) | [shadow](https://github.com/shadow-maint/shadow) |
| `su` | [本站详解]({{< ref "linux-su-command" >}}) | [su(1)](https://man7.org/linux/man-pages/man1/su.1.html) | [util-linux](https://www.kernel.org/pub/linux/utils/util-linux/) |
| `sudo` | [本站详解]({{< ref "linux-sudo-command" >}}) | [sudo(8)](https://man7.org/linux/man-pages/man8/sudo.8.html) | [sudo.ws](https://www.sudo.ws/) |
| `whoami` | [本站详解]({{< ref "linux-whoami-command" >}}) | [whoami(1)](https://man7.org/linux/man-pages/man1/whoami.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#whoami-invocation) |
| `id` | [本站详解]({{< ref "linux-id-command" >}}) | [id(1)](https://man7.org/linux/man-pages/man1/id.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#id-invocation) |
| `who` | [本站详解]({{< ref "linux-who-command" >}}) | [who(1)](https://man7.org/linux/man-pages/man1/who.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#who-invocation) |

---

## 四、文件与目录命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `ls` | [详解]({{< ref "linux-ls-command" >}}) | [ls(1)](https://man7.org/linux/man-pages/man1/ls.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#ls-invocation) |
| `cd` | [详解]({{< ref "linux-cd-command" >}}) | [cd(1p)](https://man7.org/linux/man-pages/man1/cd.1p.html) | [bash](https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html) |
| `pwd` | [详解]({{< ref "linux-pwd-command" >}}) | [pwd(1)](https://man7.org/linux/man-pages/man1/pwd.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#pwd-invocation) |
| `cp` | [详解]({{< ref "linux-cp-command" >}}) | [cp(1)](https://man7.org/linux/man-pages/man1/cp.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#cp-invocation) |
| `mv` | [详解]({{< ref "linux-mv-command" >}}) | [mv(1)](https://man7.org/linux/man-pages/man1/mv.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#mv-invocation) |
| `rm` | [详解]({{< ref "linux-rm-command" >}}) | [rm(1)](https://man7.org/linux/man-pages/man1/rm.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#rm-invocation) |
| `mkdir` | [详解]({{< ref "linux-mkdir-command" >}}) | [mkdir(1)](https://man7.org/linux/man-pages/man1/mkdir.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#mkdir-invocation) |
| `touch` | [详解]({{< ref "linux-touch-command" >}}) | [touch(1)](https://man7.org/linux/man-pages/man1/touch.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#touch-invocation) |
| `find` | [本站详解]({{< ref "linux-find-command" >}}) | [find(1)](https://man7.org/linux/man-pages/man1/find.1.html) | [GNU findutils](https://www.gnu.org/software/findutils/manual/find.html) |
| `ln` | [本站详解]({{< ref "linux-ln-command" >}}) | [ln(1)](https://man7.org/linux/man-pages/man1/ln.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#ln-invocation) |

---

## 五、文本处理命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `cat` | [详解]({{< ref "linux-cat-command" >}}) | [cat(1)](https://man7.org/linux/man-pages/man1/cat.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#cat-invocation) |
| `less` | {{< todo >}} | [less(1)](https://man7.org/linux/man-pages/man1/less.1.html) | [less 官网](https://www.greenwoodsoftware.com/less/) |
| `more` | {{< todo >}} | [more(1)](https://man7.org/linux/man-pages/man1/more.1.html) | [util-linux](https://www.kernel.org/pub/linux/utils/util-linux/) |
| `head` | [详解]({{< ref "linux-head-command" >}}) | [head(1)](https://man7.org/linux/man-pages/man1/head.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#head-invocation) |
| `tail` | [详解]({{< ref "linux-tail-command" >}}) | [tail(1)](https://man7.org/linux/man-pages/man1/tail.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#tail-invocation) |
| `grep` | [详解]({{< ref "linux-grep-command" >}}) | [grep(1)](https://man7.org/linux/man-pages/man1/grep.1.html) | [GNU grep](https://www.gnu.org/software/grep/manual/grep.html) |
| `awk` | [本站详解]({{< ref "linux-awk-command" >}}) | [awk(1p)](https://man7.org/linux/man-pages/man1/awk.1p.html) | [GNU gawk](https://www.gnu.org/software/gawk/manual/gawk.html) |
| `sed` | {{< todo >}} | [sed(1)](https://man7.org/linux/man-pages/man1/sed.1.html) | [GNU sed](https://www.gnu.org/software/sed/manual/sed.html) |
| `sort` | {{< todo >}} | [sort(1)](https://man7.org/linux/man-pages/man1/sort.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#sort-invocation) |
| `uniq` | {{< todo >}} | [uniq(1)](https://man7.org/linux/man-pages/man1/uniq.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#uniq-invocation) |
| `wc` | [本站详解]({{< ref "linux-wc-command" >}}) | [wc(1)](https://man7.org/linux/man-pages/man1/wc.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#wc-invocation) |

---

## 六、软件包管理命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `dnf` | [详解]({{< ref "linux-dnf-command" >}}) | [dnf(8)](https://man7.org/linux/man-pages/man8/dnf.8.html) | [dnf 文档](https://dnf.readthedocs.io/) |
| `yum` | [详解]({{< ref "linux-yum-command" >}}) | [yum(8)](https://man7.org/linux/man-pages/man8/yum.8.html) | [dnf 文档](https://dnf.readthedocs.io/) |
| `rpm` | [本站详解]({{< ref "linux-rpm-command" >}}) | [rpm(8)](https://man7.org/linux/man-pages/man8/rpm.8.html) | [rpm.org](https://rpm.org/) |

---

## 七、权限管理命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `chmod` | [详解]({{< ref "linux-chmod-command" >}}) | [chmod(1)](https://man7.org/linux/man-pages/man1/chmod.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#chmod-invocation) |
| `chown` | [本站详解]({{< ref "linux-chown-command" >}}) | [chown(1)](https://man7.org/linux/man-pages/man1/chown.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#chown-invocation) |
| `chgrp` | {{< todo >}} | [chgrp(1)](https://man7.org/linux/man-pages/man1/chgrp.1.html) | [GNU](https://www.gnu.org/software/coreutils/manual/coreutils.html#chgrp-invocation) |

---

## 八、网络命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `ping` | [本站详解]({{< ref "linux-ping-command" >}}) | [ping(8)](https://man7.org/linux/man-pages/man8/ping.8.html) | [iputils](https://github.com/iputils/iputils) |
| `curl` | [本站详解]({{< ref "linux-curl-command" >}}) | [curl(1)](https://man7.org/linux/man-pages/man1/curl.1.html) | [curl.se](https://curl.se/docs/manpage.html) |
| `wget` | [本站详解]({{< ref "linux-wget-command" >}}) | [wget(1)](https://man7.org/linux/man-pages/man1/wget.1.html) | [GNU wget](https://www.gnu.org/software/wget/manual/wget.html) |
| `ss` | [本站详解]({{< ref "linux-ss-command" >}}) | [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html) | [iproute2](https://wiki.linuxfoundation.org/networking/iproute2) |
| `ip` | [本站详解]({{< ref "linux-ip-command" >}}) | [ip(8)](https://man7.org/linux/man-pages/man8/ip.8.html) | [iproute2](https://wiki.linuxfoundation.org/networking/iproute2) |
| `ssh` | [本站详解]({{< ref "linux-ssh-command" >}}) | [ssh(1)](https://man7.org/linux/man-pages/man1/ssh.1.html) | [OpenSSH](https://man.openbsd.org/ssh.1) |
| `scp` | [本站详解]({{< ref "linux-scp-command" >}}) | [scp(1)](https://man7.org/linux/man-pages/man1/scp.1.html) | [OpenSSH](https://man.openbsd.org/scp.1) |

---

## 九、进程与任务命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `ps` | [详解]({{< ref "linux-ps-command" >}}) | [ps(1)](https://man7.org/linux/man-pages/man1/ps.1.html) | [procps-ng](https://gitlab.com/procps-ng/procps) |
| `kill` | {{< todo >}} | [kill(1)](https://man7.org/linux/man-pages/man1/kill.1.html) | [procps-ng](https://gitlab.com/procps-ng/procps) |
| `jobs` | {{< todo >}} | [jobs(1p)](https://man7.org/linux/man-pages/man1/jobs.1p.html) | [bash](https://www.gnu.org/software/bash/manual/html_node/Job-Control-Builtins.html) |

---

## 十、编辑与帮助命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `vi` | [本站详解]({{< ref "linux-vi-command" >}}) | [vi(1p)](https://man7.org/linux/man-pages/man1/vi.1p.html) | [vim](https://www.vim.org/docs.php) |
| `nano` | {{< todo >}} | [nano(1)](https://manpages.debian.org/bookworm/nano/nano.1.en.html) | [nano 官网](https://www.nano-editor.org/docs.php) |
| `man` | [详解]({{< ref "linux-man-command" >}}) | [man(1)](https://man7.org/linux/man-pages/man1/man.1.html) | [man-db](https://man-db.nongnu.org/) |

---

## 十一、压缩与打包命令

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `tar` | [详解]({{< ref "linux-tar-command" >}}) | [tar(1)](https://man7.org/linux/man-pages/man1/tar.1.html) | [GNU tar](https://www.gnu.org/software/tar/manual/tar.html) |
| `gzip` | {{< todo >}} | [gzip(1)](https://manpages.debian.org/bookworm/gzip/gzip.1.en.html) | [GNU gzip](https://www.gnu.org/software/gzip/manual/gzip.html) |
| `unzip` | {{< todo >}} | [unzip(1)](https://manpages.debian.org/bookworm/unzip/unzip.1.en.html) | [Info-ZIP](https://infozip.sourceforge.net/) |

---

## 十二、服务器管理常用命令

面向服务器运维场景的高频命令，覆盖服务、日志、定时任务、磁盘与硬件信息等。

| 命令 | 本站详解 | man 手册 | 官方文档 |
|------|---------|---------|---------|
| `systemctl` | {{< todo >}} | [systemctl(1)](https://man7.org/linux/man-pages/man1/systemctl.1.html) | [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) |
| `journalctl` | {{< todo >}} | [journalctl(1)](https://man7.org/linux/man-pages/man1/journalctl.1.html) | [systemd](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) |
| `firewall-cmd` | {{< todo >}} | [firewall-cmd(1)](https://firewalld.org/documentation/man-pages/firewall-cmd.html) | [firewalld](https://firewalld.org/) |
| `crontab` | {{< todo >}} | [crontab(1)](https://man7.org/linux/man-pages/man1/crontab.1.html) | [cronie](https://github.com/cronie-crond/cronie) |
| `timedatectl` | {{< todo >}} | [timedatectl(1)](https://man7.org/linux/man-pages/man1/timedatectl.1.html) | [systemd](https://www.freedesktop.org/software/systemd/man/latest/timedatectl.html) |
| `lsblk` | {{< todo >}} | [lsblk(8)](https://man7.org/linux/man-pages/man8/lsblk.8.html) | [util-linux](https://www.kernel.org/pub/linux/utils/util-linux/) |
| `mount` | {{< todo >}} | [mount(8)](https://man7.org/linux/man-pages/man8/mount.8.html) | [util-linux](https://www.kernel.org/pub/linux/utils/util-linux/) |
| `lsof` | {{< todo >}} | [lsof(8)](https://man7.org/linux/man-pages/man8/lsof.8.html) | [lsof](https://github.com/lsof-org/lsof) |
| `dmesg` | {{< todo >}} | [dmesg(1)](https://man7.org/linux/man-pages/man1/dmesg.1.html) | [util-linux](https://www.kernel.org/pub/linux/utils/util-linux/) |
| `htop` | {{< todo >}} | [htop(1)](https://man7.org/linux/man-pages/man1/htop.1.html) | [htop.dev](https://htop.dev/) |

---

## 使用说明

- **怎么查**：先到对应大类找命令；man 手册可直接点开看原始 man 页，官方文档看更完整的项目说明；等本站详解文章补全后，优先看详解（更贴近新手，有示例和踩坑）。
- **怎么用 man 手册**：手册页里按 `/` 搜关键词、`q` 退出，`n` / `N` 上下翻匹配项。
- **目录会持续更新**：每发布一篇命令详解，这里对应行的「本站详解」就会从灰色占位变为可点击链接。
