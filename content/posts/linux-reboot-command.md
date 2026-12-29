---
title: "reboot 命令详解：安全重启系统"
description: "从零掌握 reboot 命令：重启系统、强制重启、写入 wtmp 日志，以及 -f -p --halt 等全部参数，配合 shutdown 的对比说明"
date: 2026-12-23T00:00:00+08:00
slug: linux-reboot-command
categories: ["Linux"]
tags: ["linux", "reboot", "命令详解", "系统操作"]
draft: false
docs:
  - title: "reboot(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/reboot.8.html"
    desc: "reboot 命令的官方 man 手册页"
  - title: "systemd systemctl 手册"
    url: "https://www.freedesktop.org/software/systemd/man/systemctl.html"
    desc: "现代 Linux 推荐用 systemctl reboot 重启，权威说明见 systemctl 手册"
series: ["Linux系统与进程"]
series_weight: 8

---

`reboot` 用来**重启系统**。它是 `shutdown` 系列命令之一，底层现在大多交给 systemd 完成。日常重启服务器时，它是最直接的命令。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
reboot                 # 立即重启（当前用户需有权限，通常 root）
sudo reboot            # 普通用户用 sudo 提权重启
```

执行后系统会正常走一遍关机流程：停止服务 → 卸载文件系统 → 重启。SSH 连接会被断开，等系统起来后再重新连。

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-f` / `--force` | 强制重启，不调用 shutdown，不干净地卸载文件系统（危险，慎用） |
| `-p` / `--poweroff` | 重启后**关机**（等价 `poweroff`，即不重启而是关掉） |
| `-w` / `--wtmp-only` | 只把重启事件写入 `/var/log/wtmp`，**不真正重启** |
| `-d` / `--no-wtmp` | 不写入 wtmp 日志 |
| `--halt` | 停机（不重启、不断电，等价 `halt`） |
| `--reboot` | 重启（默认行为，显式写出） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

> 说明：不同发行版 / init 系统下，`reboot` 的参数略有差异。现代 CentOS 9（systemd）下，`reboot` 其实就是 `systemctl reboot` 的薄封装，很多参数由 systemd 解释。

## 三、核心用法详解

### 立即重启 vs 强制重启

```bash
reboot          # 正常重启：走完整关机流程，安全
reboot -f       # 强制重启：跳过服务停止、直接重启，可能丢数据/损坏文件系统
```

`-f` 只在「系统卡死、正常命令无响应」这种极端情况才用，平时一律用普通 `reboot`。

### `-p`：重启后关机

```bash
reboot -p       # 效果等于 poweroff，机器会断电而不是重新启动
```

## 四、重启前必做的检查

重启服务器不是小事，动手前先确认三件事，避免把生产搞挂：

```bash
# 1. 确认当前有谁在线（别把人挤下去）
who

# 2. 确认磁盘/负载正常，没在跑大任务
uptime && df -h

# 3. 重启前同步磁盘缓存，减少数据丢失风险
sync
```

## 五、reboot vs shutdown vs systemctl

重启系统有三个等价写法，按场景选：

| 命令 | 说明 | 特点 |
|------|------|------|
| `reboot` | 立即重启 | 最直接 |
| `shutdown -r now` | 立即重启 | 可指定时间，如 `shutdown -r 22:00` 定时重启 |
| `systemctl reboot` | 立即重启 | systemd 原生，最规范 |

```bash
reboot                    # 马上重启
shutdown -r now           # 马上重启（等价）
shutdown -r 02:00         # 凌晨 2 点重启
shutdown -r +5 "要更新了" # 5 分钟后重启，并广播通知
systemctl reboot          # systemd 方式重启
```

> 定时重启、给用户广播提示，用 `shutdown` 更合适；单纯立刻重启，`reboot` 最顺手。

## 六、小结

- `reboot` 立即重启系统，普通用户要加 `sudo`
- `-f` 强制重启跳过清理流程，危险慎用；`-p` 是「重启后关机」
- 重启前先 `who`/`uptime`/`df` 检查，再 `sync` 落盘
- 定时重启、广播通知用 `shutdown -r`；systemd 下推荐 `systemctl reboot`
