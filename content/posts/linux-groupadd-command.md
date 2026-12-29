---
title: "groupadd 命令详解：创建用户组的完整指南"
description: "从零掌握 groupadd：创建用户组、全部参数、指定 GID、系统组与普通组的区别，配合 useradd/usermod 理解组管理"
date: 2026-12-29T00:00:00+08:00
slug: linux-groupadd-command
categories: ["Linux"]
tags: ["linux", "groupadd", "用户组", "用户管理", "命令详解"]
draft: false
docs:
  - title: "groupadd(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/groupadd.8.html"
    desc: "groupadd 命令的官方 man 手册页"
series: ["Linux用户与权限"]
series_weight: 5

---

`groupadd` 用于**创建用户组**。Linux 的权限模型里，除了「属主」还有「属组」——把一个文件共享给一组人，靠的就是组。创建组是用户管理的基础操作之一。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。组相关的概念（主组、附加组）见 [usermod 命令详解]({{< ref "linux-usermod-command" >}})。

## 一、最基础的用法

```bash
sudo groupadd dev        # 创建一个名为 dev 的组
```

创建后可以查看：

```bash
getent group dev         # 查看 dev 组的信息
# dev:x:1001:
cat /etc/group | grep dev
```

组的完整信息记在 `/etc/group` 文件里，每行格式是 `组名:密码占位: GID:成员列表`。

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-g GID` / `--gid GID` | 指定 GID（组 ID） |
| `-r` / `--system` | 创建系统组（GID 从系统范围分配，通常 < 1000） |
| `-f` / `--force` | 配合 `-g`：若 GID 已存在则静默退出不报错；否则若组已存在则失败 |
| `-K KEY=VALUE` / `--key` | 覆盖 `/etc/login.defs` 里的默认配置 |
| `-o` / `--non-unique` | 允许 GID 重复（一般不用） |

最常用：

```bash
sudo groupadd -g 1500 dev      # 指定 GID 为 1500
sudo groupadd -r mysql         # 创建系统组（给服务账号用）
```

## 三、普通组 vs 系统组（`-r`）

Linux 里组分两类，区别在 GID 范围：

| 类型 | GID 范围 | 用途 |
|------|---------|------|
| **普通组** | ≥ 1000（CentOS 默认） | 给「人」用，比如开发组、运维组 |
| **系统组** | < 1000 | 给「服务/程序」用，比如 mysql、nginx、docker |

```bash
sudo groupadd dev            # 普通组，GID 自动从 1000 往上分
sudo groupadd -r app         # 系统组，GID 在系统范围内分
```

> 规律：**给人建组用普通组（默认），给服务软件建组加 `-r`**。安装 MySQL、Nginx 这类服务时，软件包通常会自己 `groupadd -r` 建好系统组。

## 四、组和用户怎么配合

组建好之后，通过 `useradd`/`usermod` 把用户加进组：

```bash
# 建用户时指定主组
sudo useradd -g dev alice          # alice 的主组是 dev

# 把已有用户加进附加组（推荐用 -aG 追加，别用 -G 覆盖）
sudo usermod -aG dev bob           # bob 加入 dev 附加组
```

验证：

```bash
id bob
# uid=1002(bob) gid=1002(bob) groups=1002(bob),1001(dev)
```

> 常见坑：`usermod -G dev bob` 会**覆盖**掉 bob 原有的附加组；想「追加」必须加 `-a`，写成 `-aG`。详见 usermod 那篇。

## 五、典型实战：建一个项目组并共享目录

```bash
# 1. 建组
sudo groupadd project

# 2. 把成员加进组
sudo usermod -aG project alice
sudo usermod -aG project bob

# 3. 建共享目录，属组设为 project
sudo mkdir /srv/project
sudo chgrp -R project /srv/project

# 4. 给组开读写权限
sudo chmod -R g+rwx /srv/project

# 5. 让新建文件自动归 project 组（setgid）
sudo chmod g+s /srv/project
```

这样 `alice`、`bob` 都能在 `/srv/project` 里读写，实现了「组内共享」。

## 六、小结

- `groupadd 组名` 建组，`-g` 指定 GID，`-r` 建系统组。
- 普通组（GID ≥ 1000）给人用，系统组（< 1000）给服务用。
- 组信息在 `/etc/group`，用 `getent group` 或 `id` 查看。
- 配合 `usermod -aG` 把用户加进组，注意 `-a` 追加、别覆盖。
- 建组 → 加人 → `chgrp`+`chmod g+s`，是共享目录的标准套路。
