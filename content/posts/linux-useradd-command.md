---
title: "useradd 命令详解：创建用户账号"
description: "从零掌握 useradd 命令：创建用户、指定家目录与登录 shell、设置 UID/GID、创建用户组，以及全部参数和 useradd 与 adduser 的区别"
date: 2026-12-28T00:00:00+08:00
slug: linux-useradd-command
categories: ["Linux"]
tags: ["linux", "useradd", "命令详解", "用户管理"]
draft: false
docs:
  - title: "useradd(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/useradd.8.html"
    desc: "useradd 命令的官方 man 手册页"
  - title: "shadow-utils 项目"
    url: "https://github.com/shadow-maint/shadow"
    desc: "useradd 所属的 shadow 工具集（含 usermod、userdel、passwd、groupadd 等）"
series: ["Linux用户与权限"]
series_weight: 1

---

`useradd` 用来**创建新用户账号**。服务器上给新同事开账号、给服务创建专用运行用户（如 `nginx`、`mysql`），都靠它。通常需要 root 权限。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
useradd 用户名              # 创建用户（用系统默认配置）
useradd -m 用户名           # 创建用户并自动建立家目录
useradd -m -s /bin/bash 用户名   # 同时指定登录 shell
```

创建后，还需要用 `passwd` 给用户设密码才能登录：

```bash
passwd 用户名               # 为刚建的用户设置密码
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-m` / `--create-home` | 自动创建家目录（默认不会，CentOS 需显式加） |
| `-d DIR` / `--home-dir DIR` | 指定家目录路径（默认 `/home/用户名`） |
| `-s SHELL` / `--shell SHELL` | 指定登录 shell（默认 `/bin/bash`，设 `/sbin/nologin` 禁止登录） |
| `-u UID` / `--uid UID` | 指定用户 ID（UID） |
| `-g GROUP` / `--gid GROUP` | 指定主组（组名或 GID） |
| `-G GROUPS` / `--groups GROUPS` | 指定附加组（逗号分隔，可多个） |
| `-c COMMENT` / `--comment COMMENT` | 添加注释/说明（通常填真实姓名） |
| `-e DATE` / `--expiredate DATE` | 账号过期日期（`YYYY-MM-DD`，到期禁用） |
| `-f DAYS` / `--inactive DAYS` | 密码过期后宽限天数，`-1` 表示永不禁用 |
| `-k DIR` / `--skel DIR` | 指定骨架目录（新用户家目录的初始内容来源，默认 `/etc/skel`） |
| `-M` / `--no-create-home` | **不**创建家目录（`-m` 的反面） |
| `-N` / `--no-user-group` | 不创建同名用户组 |
| `-r` / `--system` | 创建系统账号（UID 在系统保留范围内，用于服务） |
| `-R DIR` / `--root DIR` | 在指定目录作为根目录操作（chroot 场景） |
| `-b DIR` / `--base-dir DIR` | 指定家目录的**基础目录**（默认 `/home`） |
| `-D` / `--defaults` | 显示/修改新建用户的默认配置 |
| `-p PASSWORD` / `--password` | 指定加密后的密码（不推荐，明文风险，用 `passwd` 更安全） |
| `-h` / `--help` | 显示帮助 |

> 最常用的就 4 个：`-m`（建家目录）、`-s`（指定 shell）、`-g`（主组）、`-G`（附加组）。

## 三、核心用法详解

### 创建普通可登录用户

```bash
useradd -m zhangsan                     # 建用户 + 家目录 /home/zhangsan
passwd zhangsan                         # 设密码
```

### 创建「不能登录」的服务账号

很多服务（nginx、mysql）需要一个账号来跑进程，但**不允许它 SSH 登录**：

```bash
useradd -r -s /sbin/nologin myapp      # 系统账号 + 禁止登录 shell
```

- `-r`：创建系统账号（低 UID，不占用普通用户 UID 段）
- `-s /sbin/nologin`：登录 shell 设为 nologin，无法交互登录

### 指定主组和附加组

```bash
useradd -m -g dev -G docker,wheel zhangsan
# 主组 dev，附加组 docker 和 wheel（wheel 组通常可 sudo）
```

### 查看默认配置

```bash
useradd -D                             # 显示新建用户的默认值（家目录、shell、过期策略等）
```

```bash
# 典型输出
GROUP=100
HOME=/home
INACTIVE=-1
EXPIRE=
SHELL=/bin/bash
SKEL=/etc/skel
```

### 修改默认值

```bash
useradd -D -s /bin/bash                # 把默认 shell 改成 bash
useradd -D -b /data/home               # 把默认家目录基础路径改到 /data/home
```

## 四、useradd 与 adduser 的区别

在 CentOS/RHEL 系里，`adduser` 是 `useradd` 的一个符号链接，两者等价：

```bash
ls -l /usr/sbin/adduser                # 常看到 -> useradd
```

> 注意：Debian/Ubuntu 里 `adduser` 是一个**交互式**的 Perl 脚本（会一步步问你密码、姓名等），和 `useradd` 不同。CentOS 里两者一样。

## 五、创建用户的完整流程

创建用户背后，`useradd` 实际做了这些事：

1. 在 `/etc/passwd` 增加一行用户记录
2. 在 `/etc/shadow` 增加密码记录（初始为锁定状态，需 `passwd` 设置）
3. 在 `/etc/group` 增加同名用户组（除非 `-N`）
4. 创建家目录（除非 `-M`），并从 `/etc/skel` 复制默认文件
5. 在 `/var/spool/mail/` 建用户邮箱文件

```bash
# 验证用户是否创建成功
id zhangsan                            # 看 UID/GID/组
ls -ld /home/zhangsan                  # 看家目录
cat /etc/passwd | grep zhangsan        # 看 passwd 记录
```

## 六、小结

- `useradd 用户名` 创建用户，加 `-m` 建家目录，之后用 `passwd` 设密码
- `-s /sbin/nologin` 建禁止登录的服务账号，`-r` 建系统账号
- `-g` 指定主组，`-G` 指定附加组（`wheel` 组通常能 sudo）
- `useradd -D` 查看/修改默认配置
- CentOS 里 `adduser` 等价 `useradd`；创建后用 `id`、`cat /etc/passwd` 验证
