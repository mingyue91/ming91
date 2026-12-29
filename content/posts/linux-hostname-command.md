---
title: "hostname 命令详解：查看与设置主机名"
description: "从零掌握 hostname 命令：查看主机名、临时/永久设置主机名、理解主机名与 DNS 的关系，以及全部参数"
date: 2026-12-21T00:00:00+08:00
slug: linux-hostname-command
categories: ["Linux"]
tags: ["linux", "hostname", "命令详解", "系统管理"]
draft: false
docs:
  - title: "hostname(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/hostname.1.html"
    desc: "hostname 命令的官方 man 手册页"
  - title: "hostnamectl · systemd 手册"
    url: "https://www.freedesktop.org/software/systemd/man/latest/hostnamectl.html"
    desc: "systemd 下管理主机名的推荐工具 hostnamectl 的官方说明"
series: ["Linux系统与进程"]
series_weight: 1

---

`hostname` 查看或设置系统的**主机名**（hostname）。主机名是这台机器在网络上的「名字」，在多台服务器之间操作时，先确认主机名能避免「操作错机器」的悲剧。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
hostname               # 查看当前主机名
hostname 新名字        # 临时设置主机名（重启失效）
```

```bash
hostname
# web-server-01
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-s` / `--short` | 只显示主机名（去掉域名部分） |
| `-f` / `--fqdn` / `--long` | 显示完整限定域名（FQDN） |
| `-d` / `--domain` | 显示域名部分 |
| `-i` / `--ip-address` | 显示主机名对应的 IP 地址 |
| `-I` / `--all-ip-addresses` | 显示主机的所有 IP 地址 |
| `-a` / `--alias` | 显示主机别名 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

> 说明：早期 `hostname` 还负责「读/写主机名」，现代 systemd 发行版（CentOS 9）推荐用 `hostnamectl` 管理主机名，`hostname` 更多用于查看。

## 三、核心参数详解

### 查看完整信息

```bash
hostname            # 完整主机名，如 web-server-01
hostname -s         # 短名，去掉域名：web-server-01
hostname -f         # FQDN 完整域名：web-server-01.example.com
hostname -d         # 域名部分：example.com
hostname -I         # 本机所有 IP（空格分隔）
```

`-I` 很有用：快速知道本机 IP，不用 `ifconfig`/`ip addr` 到处找。

### 临时设置主机名

```bash
sudo hostname web-server-02     # 立即生效，但重启后丢失
```

临时改主机名只在当前运行期间有效，重启会恢复。要永久修改，用下面的方法。

## 四、永久修改主机名：hostnamectl

CentOS 9（systemd）下，永久设置主机名推荐用 `hostnamectl`：

```bash
sudo hostnamectl set-hostname web-server-02     # 永久生效
hostnamectl                                     # 查看主机名及系统信息
```

`hostnamectl` 会同时更新 `/etc/hostname` 配置文件，重启也保留。查看时还会输出操作系统、内核、硬件等丰富信息：

```bash
hostnamectl
#  Static hostname: web-server-02
#  Operating System: CentOS Stream 9
#  Kernel: Linux 5.14.0
```

## 五、主机名与 hosts 文件

主机名要能被本机正确解析，通常还需在 `/etc/hosts` 里加一行：

```bash
# 编辑 /etc/hosts，加入
10.255.30.101   web-server-02 web-server-02.example.com
```

这样 `hostname -f` 才能正确解析出完整域名。多机互访时，各机器的 `/etc/hosts` 里互相登记，比配 DNS 更简单直接。

## 六、小结

- `hostname` 查看主机名，`-s` 短名、`-f` 完整域名、`-I` 看 IP
- 临时改用 `hostname 名字`，永久改用 `hostnamectl set-hostname 名字`
- 主机名解析配合 `/etc/hosts` 使用，多机运维先确认主机名防误操作
