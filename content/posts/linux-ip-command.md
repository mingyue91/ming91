---
title: "ip 命令详解：网络配置的完整指南"
description: "从零掌握 ip：查看网卡地址、配置 IP、路由管理、全部参数，附 ip 与 ifconfig 的区别"
date: 2026-12-29T00:00:00+08:00
slug: linux-ip-command
categories: ["Linux"]
tags: ["linux", "ip", "网络", "命令详解"]
draft: false
docs:
  - title: "ip(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/ip.8.html"
    desc: "ip 命令的官方 man 手册页"
series: ["Linux网络与远程"]
series_weight: 2

---

`ip` 是**配置和查看网络**的现代标准命令——看网卡地址、配 IP、管理路由、查看邻居等。它是老命令 `ifconfig` 的替代品，功能更强、更统一。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
ip addr            # 查看所有网卡的 IP 地址（最常用，可简写 ip a）
ip link            # 查看网卡状态（可简写 ip l）
ip route           # 查看路由表（可简写 ip r）
```

```bash
ip a
# 1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 ...
#    inet 127.0.0.1/8 scope host lo
# 2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 ...
#    inet 192.168.1.100/24 brd 192.168.1.255 scope global eth0
```

关键信息：

| 字段 | 含义 |
|------|------|
| `lo` | 回环接口（本机） |
| `eth0` | 第一个网卡 |
| `inet 192.168.1.100/24` | IPv4 地址和子网掩码（`/24` = 255.255.255.0） |
| `state UP` | 网卡已启用 |

## 二、全部参数（按子命令）

`ip` 用**子命令**组织功能，不像别的命令靠一堆 `-x` 参数：

| 子命令 | 作用 |
|--------|------|
| `ip addr` / `a` | 查看/配置 IP 地址 |
| `ip link` / `l` | 查看/配置网卡状态 |
| `ip route` / `r` | 查看/配置路由 |
| `ip neigh` / `n` | 查看 ARP 邻居表 |
| `ip -s link` | 查看网卡流量统计 |

常用的详细参数：

```bash
ip -4 a             # 只看 IPv4 地址
ip -6 a             # 只看 IPv6 地址
ip -s link          # 带流量统计（收发字节数）
ip a show eth0      # 只看 eth0 这块网卡
```

## 三、查看 IP 和网卡

```bash
ip addr                    # 全部网卡的 IP
ip addr show eth0          # 单块网卡
ip -br addr                # 简洁表格形式（推荐，一眼看清）
```

`ip -br addr` 输出很清爽：

```
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0             UP             192.168.1.100/24 fe80::xxxx/64
```

```bash
ip link show               # 网卡状态（UP/DOWN、MAC 地址）
ip -s link                 # 流量统计（查「网卡跑了多少流量」）
```

## 四、临时配置 IP（重启失效）

```bash
sudo ip addr add 192.168.1.200/24 dev eth0      # 给 eth0 加一个 IP
sudo ip addr del 192.168.1.200/24 dev eth0      # 删除 IP
sudo ip link set eth0 up                        # 启用网卡
sudo ip link set eth0 down                      # 禁用网卡
```

> ⚠️ 注意：`ip` 配的 IP **重启就失效**（临时配置）。要永久生效得改网卡配置文件（CentOS 是 `/etc/sysconfig/network-scripts/ifcfg-eth0`，或新版的 NetworkManager）。`ip` 适合临时调试、快速加 IP。

## 五、路由管理

```bash
ip route                    # 查看路由表
ip route add default via 192.168.1.1           # 加默认网关
ip route del default                           # 删默认网关
ip route add 10.0.0.0/8 via 192.168.1.1 dev eth0   # 加静态路由
```

> 路由表里 `default via 192.168.1.1` 这一条就是「默认网关」——所有不知道往哪发的包都走它。排查「能上内网上不了外网」，多半是这条默认网关有问题。

## 六、其它实用子命令

```bash
ip neigh                    # ARP 表（IP 和 MAC 的对应关系）
ip -s link | head           # 网卡流量统计
```

## 七、ip 和 ifconfig 的区别

`ip` 是 `ifconfig` 的**现代替代**：

| | `ip` | `ifconfig` |
|--|------|-----------|
| 现状 | ✅ 现代标准 | 老工具，很多系统已不带 |
| 查看 IP | `ip addr` | `ifconfig` |
| 配 IP | `ip addr add` | `ifconfig eth0 1.2.3.4` |
| 路由 | `ip route` | `route` |
| 功能 | 更全（含 neigh、link 统计） | 较基础 |

> 新系统（CentOS 7+）里 `ifconfig` 默认可能没装（在 net-tools 包里）。**直接学 `ip` 就对了**，它是未来的方向。

## 八、小结

- `ip a` 看 IP、`ip l` 看网卡、`ip r` 看路由、`ip n` 看邻居。
- `ip -br a` 简洁看所有 IP，`ip -s link` 看流量。
- 临时配 IP：`ip addr add/del`；永久配置要改网卡配置文件。
- 路由：`ip route add default via 网关` 设默认网关。
- `ip` 是 `ifconfig` 的现代替代，直接学 ip。
