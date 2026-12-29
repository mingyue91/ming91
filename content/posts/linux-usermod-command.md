---
title: "usermod 命令详解：修改用户账号"
description: "从零掌握 usermod 命令：修改用户家目录、登录 shell、UID/GID、附加组、锁定与解锁账号，以及全部参数与实战"
date: 2026-12-28T00:00:00+08:00
slug: linux-usermod-command
categories: ["Linux"]
tags: ["linux", "usermod", "命令详解", "用户管理"]
draft: false
docs:
  - title: "usermod(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/usermod.8.html"
    desc: "usermod 命令的官方 man 手册页"
  - title: "shadow-utils 项目"
    url: "https://github.com/shadow-maint/shadow"
    desc: "usermod 所属的 shadow 工具集"
series: ["Linux用户与权限"]
series_weight: 2

---

`usermod` 用来**修改已存在用户账号的各种属性**——改家目录、改登录 shell、改所属组、锁定账号等。和 `useradd`（创建）配套，是用户管理的两个核心命令。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
usermod 选项 用户名         # 修改指定用户的属性
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-d DIR` / `--home DIR` | 修改家目录路径 |
| `-m` / `--move-home` | 配合 `-d` 使用，把原家目录内容**移动**到新目录 |
| `-s SHELL` / `--shell SHELL` | 修改登录 shell |
| `-u UID` / `--uid UID` | 修改用户 ID（UID） |
| `-g GROUP` / `--gid GROUP` | 修改**主组** |
| `-G GROUPS` / `--groups GROUPS` | 修改**附加组**（会**覆盖**原有附加组，见下方 `-a`） |
| `-a` / `--append` | 配合 `-G`，**追加**附加组而不覆盖原有组 |
| `-c COMMENT` / `--comment COMMENT` | 修改注释/说明 |
| `-e DATE` / `--expiredate DATE` | 修改账号过期日期 |
| `-f DAYS` / `--inactive DAYS` | 修改密码过期后的宽限天数 |
| `-l NAME` / `--login NAME` | 修改**登录名**（重命名用户） |
| `-L` / `--lock` | **锁定**账号（在密码前加 `!`，禁止登录） |
| `-U` / `--unlock` | **解锁**账号 |
| `-p PASSWORD` / `--password` | 修改加密密码（不推荐，用 `passwd`） |
| `-R DIR` / `--root DIR` | 在指定目录作为根目录操作 |
| `-h` / `--help` | 显示帮助 |

## 三、核心用法详解

### 修改登录 shell

```bash
usermod -s /bin/bash zhangsan          # 改成 bash
usermod -s /sbin/nologin zhangsan      # 禁止该用户登录（封禁）
```

### 修改家目录

```bash
usermod -d /data/home/zhangsan zhangsan          # 只改路径，内容不搬
usermod -d /data/home/zhangsan -m zhangsan       # 改路径并把原内容搬过去
```

> 只加 `-d` 不改家目录内容，容易导致用户登录后「找不到家目录」。要搬家必须加 `-m`。

### 修改/追加附加组

```bash
usermod -G docker zhangsan             # 把附加组【设成】docker（覆盖原有）
usermod -aG docker zhangsan            # 把 docker【追加】到现有附加组（推荐）
```

> 新手最容易踩的坑：`-G` 是**覆盖**，不是追加。想给用户加组又保留原组，一定要用 `-aG`。

### 锁定 / 解锁账号

```bash
usermod -L zhangsan                    # 锁定，禁止登录
usermod -U zhangsan                    # 解锁，恢复登录
```

锁定的原理是在 `/etc/shadow` 里该用户的密码哈希前加一个 `!`，让密码失效。要**彻底禁用**一个账号，锁定比删除更安全（保留数据、可随时恢复）。

### 重命名用户

```bash
usermod -l newname oldname             # 改登录名
```

### 修改 UID

```bash
usermod -u 2000 zhangsan               # 把 UID 改成 2000
```

> 改 UID 后，该用户原有文件的属主 UID 不会自动跟着变，需用 `find` + `chown` 手动修正（见《[chown 命令详解]({{< ref "linux-chown-command" >}})》）。

## 四、实战：常用场景

### 1. 给用户加 sudo 权限

CentOS 里 `wheel` 组的用户可以用 sudo：

```bash
usermod -aG wheel zhangsan             # 追加到 wheel 组，获得 sudo 权限
```

### 2. 禁用一个用户但保留数据

```bash
usermod -L zhangsan                    # 锁定账号（比 userdel 更温和）
```

### 3. 改完验证

```bash
id zhangsan                            # 看 UID/GID/组是否生效
grep zhangsan /etc/passwd              # 看 passwd 记录
```

## 五、小结

- `usermod` 修改已存在用户的属性，需 root 权限
- `-s` 改 shell（`/sbin/nologin` 禁登录）、`-d -m` 搬家目录、`-l` 改名
- `-G` 是**覆盖**附加组，`-aG` 才是**追加**（最易踩坑）
- `-L` 锁定、`-U` 解锁账号；禁用账号优先用锁定而非删除
- 改完后用 `id`、`grep /etc/passwd` 验证
