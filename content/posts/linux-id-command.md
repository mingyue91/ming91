---
title: "id 命令详解：查看用户和组身份的完整指南"
description: "从零掌握 id：查看 UID/GID、全部参数、查看任意用户身份、id 与 whoami 的区别，附权限排查技巧"
date: 2026-12-29T00:00:00+08:00
slug: linux-id-command
categories: ["Linux"]
tags: ["linux", "id", "用户身份", "用户管理", "命令详解"]
draft: false
docs:
  - title: "id(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/id.1.html"
    desc: "id 命令的官方 man 手册页"
series: ["Linux用户与权限"]
series_weight: 9

---

`id` 用于**查看用户和组的身份信息**——用户 ID（UID）、组 ID（GID）、以及用户所属的所有组。它是排查「权限为什么不对」「我到底属于哪些组」的第一工具。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
id                 # 查看当前用户自己的身份
id alice           # 查看指定用户 alice 的身份
```

输出长这样：

```bash
$ id
uid=1000(alice) gid=1000(alice) groups=1000(alice),10(wheel),1001(dev)
```

从左到右解读：

| 字段 | 含义 |
|------|------|
| `uid=1000(alice)` | 用户 ID 是 1000，用户名 alice |
| `gid=1000(alice)` | 主组 ID 是 1000，主组名 alice |
| `groups=...` | 所属的**所有组**（主组 + 附加组） |

> 关键概念：`gid` 是**主组**（一个用户只有一个），`groups` 里除了主组，还有若干**附加组**。一个用户可以同时属于多个组。

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-u` / `--user` | 只显示用户 ID（UID） |
| `-g` / `--group` | 只显示主组 ID（GID） |
| `-G` / `--groups` | 只显示所有组 ID（含附加组） |
| `-n` / `--name` | 显示名字而不是数字（配合 `-u -g -G` 用） |
| `-r` / `--real` | 显示真实 ID 而非有效 ID（配合 `-u -g -G`） |
| `-Z` / `--context` | 显示 SELinux 安全上下文 |
| `--help` / `--version` | 帮助 / 版本 |

常用组合：

```bash
id -u              # 1000（只看 UID）
id -un             # alice（UID 对应的名字，等价 whoami）
id -g              # 1000（只看主组 GID）
id -gn             # alice（主组名）
id -G              # 1000 10 1001（所有组 ID）
id -Gn             # alice wheel dev（所有组名）
```

## 三、`-n`：名字 vs 数字

`id` 默认同时给名字和数字。想只要其中一种，用 `-n` 或不用：

```bash
id -u              # 1000        ← 数字
id -un             # alice       ← 名字（-n 加名字）
id -G              # 1000 10 1001
id -Gn             # alice wheel dev
```

> 脚本里很常用：`id -un` 拿用户名、`id -u` 拿 UID、`id -gn` 拿主组名。

## 四、查看任意用户身份

root 或普通用户都能用 `id` 查别人（只要该用户存在）：

```bash
id root
# uid=0(root) gid=0(root) groups=0(root)

id nginx
# uid=998(nginx) gid=996(nginx) groups=996(nginx)
```

> 排查权限问题时的常见操作：`id 用户名` 看对方属于哪些组，判断他有没有某组的权限。比如 `id bob` 看 bob 在不在 `wheel` 组（决定他能不能 sudo）。

## 五、`id` 在权限排查里的实战

场景：某用户说「我访问不了某个目录」，先看他的组身份：

```bash
# 1. 看这个用户属于哪些组
id alice
# groups=1000(alice),1001(dev)

# 2. 看目标目录属于哪个组、什么权限
ls -ld /srv/project
# drwxrwx--- 2 root dev 4096 ... /srv/project

# 3. 对比：alice 在 dev 组里，目录属组也是 dev，且组有 rwx → 应该能进
```

这个「id 看身份 → ls -l 看权限 → 对比」的套路，是排查 Linux 权限问题最常用的流程。

## 六、id 和 whoami 的区别

| 命令 | 输出 | 用途 |
|------|------|------|
| `id` | uid/gid/groups 完整信息 | 看完整身份、排查权限 |
| `whoami` | 只一个用户名 | 快速确认「我是谁」 |

简单记：**`whoami` 是 `id -un` 的简化版**。要详细身份用 `id`，要快速看一眼用 `whoami`。

## 七、小结

- `id` 看 UID/GID/所有组，`id 用户` 看指定用户。
- `-u`/`-g`/`-G` 分别看 UID/主组/所有组，加 `-n` 显示名字、`-r` 看真实 ID。
- `id -un` 等价 `whoami`。
- 排查权限：`id 用户` 看组身份 + `ls -ld` 看目标权限，对比判断。
