---
title: "shutdown 命令详解：安全关机、重启与定时任务"
description: "从零搞懂 shutdown 命令：关机、重启、定时、取消、广播消息，以及它和 systemctl、poweroff、reboot、halt 的区别"
date: 2026-12-16T00:00:00+08:00
slug: linux-shutdown-command
categories: ["Linux"]
tags: ["linux", "shutdown", "命令详解", "系统管理"]
draft: false
docs:
  - title: "shutdown(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/shutdown.8.html"
    desc: "shutdown 命令的官方 man 手册页，完整参数与用法"
  - title: "systemd 官方文档 · shutdown"
    url: "https://www.freedesktop.org/software/systemd/man/latest/shutdown.html"
    desc: "systemd 项目维护的 shutdown 说明（CentOS 9 的 shutdown 由 systemd 提供）"
  - title: "systemctl(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/systemctl.1.html"
    desc: "systemctl 的官方手册页——CentOS 9 上关机/重启更推荐用 systemctl"
series: ["Linux系统与进程"]
series_weight: 9

---

`shutdown` 是 Linux 里最经典的「关机 / 重启」命令。它名字直白、参数好记，几乎所有发行版都内置。这篇讲清楚它的常用用法，以及它和 `systemctl`、`poweroff`、`reboot`、`halt` 这几个容易混淆命令的关系。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、通过 SSH 远程操作。示例都在真实可用的命令基础上讲解。

## 一、先记住最常用的三条

```bash
shutdown -h now      # 立即关机
shutdown -r now      # 立即重启
shutdown -c          # 取消（还没执行的）关机/重启计划
```

- `-h` = halt，关机（系统停止运行）
- `-r` = reboot，重启
- `-c` = cancel，取消之前定下的关机/重启

`now` 可以换成具体时间，比如 `shutdown -h 23:00`（今晚 11 点关机）。

## 二、全部参数

| 参数 | 含义 | 示例 |
|------|------|------|
| `-h` | 关机（halt，等同 `--poweroff`） | `shutdown -h now` |
| `-r` / `--reboot` | 重启 | `shutdown -r now` |
| `-c` | 取消计划 | `shutdown -c` |
| `-P` / `--poweroff` | 关机并断电（`-h` 默认已含） | `shutdown -P now` |
| `-H` / `--halt` | 停机但不一定断电 | `shutdown -H now` |
| `-k` | 只发消息不真执行（测试用） | `shutdown -k now` |
| `-a` | 用 `/etc/shutdown.allow` 控制谁能关机 | `shutdown -a` |
| `--no-wall` | 不向用户广播消息 | `shutdown --no-wall -h now` |
| `时间` | 定时执行 | `shutdown -h 23:00` |
| `+分钟` | N 分钟后执行 | `shutdown -h +10` |
| `now` | 立即执行 | `shutdown -r now` |
| `消息` | 广播给在线用户的提示 | `shutdown -h +5 "5 分钟后关机"` |

> 说明：`-P`（断电）在大多数系统上已经是 `-h` 的默认行为，日常用 `-h` 就够；`-k` 常用于测试，只给在线用户发一条「即将关机」的消息，实际上什么也不做。`-a` 依赖 `/etc/shutdown.allow` 文件（列出允许执行关机命令的用户），日常很少用到。

## 三、定时关机 / 重启

`shutdown` 支持三种时间写法：

```bash
shutdown -h 23:00              # 今晚 23:00 关机（24 小时制）
shutdown -h +10                # 10 分钟后关机
shutdown -h now                # 立即关机
```

设置定时后，系统会向所有在线用户广播提示。如果后悔了，趁时间没到：

```bash
shutdown -c                   # 取消定时关机/重启
```

### 广播消息

定时关机时可以顺带发一条说明给在线用户：

```bash
shutdown -h +10 "服务器 10 分钟后维护，请保存工作"
```

已登录的用户终端会收到这条消息。对于多人共用的服务器，这是基本礼仪——先提醒再关机，避免同事的工作被突然中断。

## 四、SSH 远程操作时的注意事项

你大概率是**通过 SSH 连上去**执行这些命令的（和入门教程的环境一致）。这里有个新手最容易踩的坑：

```bash
ssh root@10.255.30.xxx        # 先 SSH 连上去
shutdown -r now                # 在远程主机上执行重启
```

执行 `shutdown -r now` 后，**你的 SSH 连接会立刻断开**——因为远程主机正在重启。这是正常的，不是连接出了故障。等几十秒到几分钟后重新 `ssh` 连回去即可。

同理，`shutdown -h now` 关机会直接断线，之后机器就真的关机了，需要物理或带外管理（如 ESXi 控制台）才能再开起来。

> 提醒：在**远程执行关机**前，务必想清楚——一旦 `-h now` 关机，如果没有带外管理手段（ESXi 控制台、IPMI 等），你就没法再远程把它开起来了。测试环境没问题，生产服务器要格外小心。

## 五、shutdown 和这些命令的关系

在 CentOS 9（以及大多数现代 Linux）里，`shutdown`、`poweroff`、`reboot`、`halt` 这些命令**底层都由 systemd 统一接管**。理解它们的关系，能帮你少记很多东西：

| 命令 | 作用 | 底层对应 |
|------|------|----------|
| `shutdown -h now` | 关机 | 最终调用 systemd 的关机流程 |
| `shutdown -r now` | 重启 | 最终调用 systemd 的重启流程 |
| `poweroff` | 关机断电 | 等价于 `systemctl poweroff` |
| `reboot` | 重启 | 等价于 `systemctl reboot` |
| `halt` | 停机（不保证断电） | 等价于 `systemctl halt` |

所以，在 CentOS 9 上你其实有**两套等价写法**：

```bash
# 传统写法（各发行版通用，兼容性最好）
shutdown -h now
shutdown -r now

# systemd 写法（CentOS 8/9、RHEL 8/9 等推荐）
systemctl poweroff
systemctl reboot
```

**什么时候用哪个？**

- 写脚本、写教程、追求跨发行版通用 → 用 `shutdown`
- 在 systemd 系统（CentOS 9 就是）上日常手敲 → `systemctl poweroff` / `systemctl reboot` 更现代、更明确
- 需要**定时**或**发广播消息** → 只有 `shutdown` 支持，`systemctl` 没有这个能力

一句话：**`shutdown` 胜在「定时 + 广播 + 通用」，`systemctl` 胜在「语义清晰 + systemd 原生」。**

## 六、小结

- 最常用：`shutdown -h now`（关机）、`shutdown -r now`（重启）、`shutdown -c`（取消）
- 定时：`shutdown -h 23:00` 或 `shutdown -h +10`
- 广播：`shutdown -h +5 "消息"`，多人服务器先提醒再关机
- SSH 远程操作时，关机/重启会立刻断开你的连接，属正常现象
- 现代 Linux 里 `shutdown` 底层走 systemd，和 `poweroff`/`reboot`/`systemctl` 等价；需要「定时 + 广播」时只有 `shutdown` 能做
