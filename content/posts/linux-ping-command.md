---
title: "ping 命令详解：网络连通性测试的完整指南"
description: "从零掌握 ping：测试网络连通性、全部参数、ICMP 原理、丢包与延迟解读，附常见问题排查"
date: 2026-12-29T00:00:00+08:00
slug: linux-ping-command
categories: ["Linux"]
tags: ["linux", "ping", "网络", "命令详解", "连通性"]
draft: false
docs:
  - title: "ping(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/ping.8.html"
    desc: "ping 命令的官方 man 手册页"
series: ["Linux网络与远程"]
series_weight: 1

---

`ping` 是**测试网络连通性**最基础的工具——向目标主机发一个探测包，看对方是否回应，从而判断「网络通不通、延迟多少、丢包率如何」。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
ping 目标地址
```

```bash
ping 8.8.8.8             # ping 一个 IP
ping baidu.com           # ping 一个域名（顺带测 DNS 解析）
```

输出长这样：

```
64 bytes from 8.8.8.8: icmp_seq=1 ttl=117 time=38.2 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=117 time=37.9 ms
```

关键字段：

| 字段 | 含义 |
|------|------|
| `time=38.2 ms` | 往返延迟（RTT），越小越好 |
| `ttl=117` | 生存时间，大致反映经过多少跳 |
| `icmp_seq` | 第几个包 |

> ⚠️ 注意：Linux 的 `ping` 默认**一直 ping 不停**（不像 Windows 只发 4 个），要按 `Ctrl+C` 停止。

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-c N` / `--count` | 只发 N 个包就停止（最常用） |
| `-i SEC` / `--interval` | 每个包间隔多少秒（默认 1 秒） |
| `-w SEC` / `--deadline` | 整体超时多少秒后退出 |
| `-W SEC` | 等待每个回复的超时秒数 |
| `-s SIZE` / `--size` | 指定包大小（字节，默认 56） |
| `-t TTL` / `--ttl` | 设置 TTL 值 |
| `-q` / `--quiet` | 安静模式，只显示最后汇总 |
| `-n` / `--numeric` | 不解析主机名（只显示 IP，更快） |
| `-f` / `--flood` | 疯狂发包（需 root，慎用） |
| `-4` / `-6` | 强制用 IPv4 / IPv6 |
| `-I IFACE` | 指定网络接口 |
| `--help` / `--version` | 帮助 / 版本 |

最常用：

```bash
ping -c 4 baidu.com          # 只 ping 4 次
ping -c 4 -i 0.5 baidu.com   # 每 0.5 秒一个，共 4 个
ping -c 4 -q baidu.com       # 只要最后汇总结果
```

## 三、`-c`：控制次数（必须会用）

因为 Linux 的 ping 默认不停，所以**日常一定要加 `-c`**：

```bash
ping -c 4 192.168.1.1
# --- 192.168.1.1 ping statistics ---
# 4 packets transmitted, 4 received, 0% packet loss, time 3002ms
# rtt min/avg/max/mdev = 0.412/0.523/0.671/0.092 ms
```

结尾汇总里两个关键指标：

- **`0% packet loss`（丢包率）**：丢包率越高网络越差，`100%` 就是完全不通。
- **`avg`（平均延迟）**：越大越慢。

## 四、怎么解读结果

| 现象 | 含义 | 可能原因 |
|------|------|---------|
| 正常返回，time 小 | 网络好 | — |
| `time` 很大 | 延迟高 | 距离远、网络拥塞、跨洋链路 |
| 部分 `Request timeout` | 丢包 | 网络不稳定、拥塞、无线干扰 |
| 全部超时 | 不通 | 目标关机、防火墙屏蔽 ICMP、断网 |
| `ping: unknown host` | 域名解析失败 | DNS 有问题、域名写错 |

> 重要认知：**ping 不通 ≠ 目标一定挂**。很多服务器/防火墙会屏蔽 ICMP（ping 协议），导致 ping 不通，但服务其实正常。所以 ping 只能证明「通」，不能 100% 证明「不通」。

## 五、典型排查流程

网络出问题时，按这个顺序 ping，能快速定位问题在哪一层：

```bash
ping 127.0.0.1          # 1. ping 自己：测本机网络栈是否正常
ping 192.168.1.1        # 2. ping 网关：测内网通不通
ping 8.8.8.8            # 3. ping 公网 IP：测外网通不通（绕过 DNS）
ping baidu.com          # 4. ping 域名：测 DNS 解析是否正常
```

- 第 1 步不通 → 本机网络配置有问题。
- 第 2 步不通 → 内网/网线/交换机问题。
- 第 3 步通、第 4 步不通 → **DNS 问题**（能上 IP 上不了域名）。
- 第 3 步也不通 → 外网出口/路由问题。

## 六、小结

- `ping 目标` 测连通性，Linux 默认不停，**用 `-c N` 控制次数**。
- 关键看 `time`（延迟）和 `packet loss`（丢包率）。
- `-c` 次数、`-i` 间隔、`-q` 只看汇总、`-n` 不解析域名。
- ping 不通不代表目标挂（可能屏蔽 ICMP），但 ping 通一定能证明网络可达。
- 排查顺序：ping 自己 → 网关 → 公网 IP → 域名。
