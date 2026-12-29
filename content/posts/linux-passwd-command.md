---
title: "passwd 命令详解：修改用户密码的完整指南"
description: "从零掌握 passwd：修改自己和他人密码、全部参数、密码锁定/解锁、密码过期策略，附密码安全建议"
date: 2026-12-29T00:00:00+08:00
slug: linux-passwd-command
categories: ["Linux"]
tags: ["linux", "passwd", "密码", "用户管理", "命令详解"]
draft: false
docs:
  - title: "passwd(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/passwd.1.html"
    desc: "passwd 命令的官方 man 手册页，完整参数列表"
series: ["Linux用户与权限"]
series_weight: 4

---

`passwd` 用于**修改用户的登录密码**。普通用户用它改自己的密码，root 用它改任何人的密码，还能配合一系列参数做密码管理（锁定、过期、策略等）。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。密码相关的账号管理概念，可配合《[Linux 基础命令通览]({{< ref "linux-basic-commands-overview" >}})》理解。

## 一、最基础的用法

```bash
passwd                # 改当前用户自己的密码
passwd alice          # root 改 alice 的密码（需要 root 权限）
```

改自己密码时，会先让你输**当前密码**（验证身份），再输两遍**新密码**。改别人密码时（root），直接输新密码即可，不需要知道对方旧密码。

```bash
# 典型交互过程（改自己的）
$ passwd
Changing password for user alice.
Current password:        # 输当前密码
New password:            # 输新密码
Retype new password:     # 再输一遍确认
passwd: all authentication tokens updated successfully.
```

> 输入密码时**屏幕上不显示任何字符**（连星号都没有），这是正常的安全设计，不是键盘坏了。

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-l` / `--lock` | 锁定账户，禁止登录 |
| `-u` / `--unlock` | 解锁账户 |
| `-d` / `--delete` | 删除密码（账户变无密码，可直接登录，危险） |
| `-e` / `--expire` | 强制密码立即过期，下次登录必须改密码 |
| `-S` / `--status` | 查看账户密码状态 |
| `-n DAYS` / `--minimum` | 设置密码最短使用天数（此天数内不能改） |
| `-x DAYS` / `--maximum` | 设置密码最长有效天数（到期必须改） |
| `-w DAYS` / `--warning` | 设置密码到期前多少天开始提醒 |
| `-i DAYS` / `--inactive` | 设置密码过期后多少天账户失效 |
| `--stdin` | 从标准输入读取密码（脚本用，见下方注意事项） |

最常用的几个：

```bash
sudo passwd -S alice      # 看 alice 的密码状态
sudo passwd -l alice      # 锁定 alice，禁止登录
sudo passwd -e alice      # 让 alice 下次登录强制改密码
```

## 三、`-S`：查看密码状态

```bash
sudo passwd -S alice
# alice PS 2026-12-01 0 99999 7 -1
```

字段从左到右：

| 字段 | 示例 | 含义 |
|------|------|------|
| 用户名 | `alice` | 谁 |
| 状态 | `PS` | `P`=有密码、`L`=锁定、`NP`=无密码 |
| 最后修改 | `2026-12-01` | 上次改密码日期 |
| 最短天数 | `0` | 此天数内不能改 |
| 最长天数 | `99999` | 到期天数（`99999` 基本等于永不过期） |
| 警告天数 | `7` | 到期前 7 天提醒 |
| 失效天数 | `-1` | 过期后失效天数（`-1` 不失效） |

## 四、锁定与解锁：`-l` / `-u`

```bash
sudo passwd -l alice      # 锁定：账户密码前加 !，禁止用密码登录
sudo passwd -u alice      # 解锁
```

锁定是「临时禁止某账号登录」的常用手段（比如员工离职、账号临时封禁）。注意：

- 锁定只锁**密码登录**，如果用户已经配置了 SSH 密钥登录，可能仍能进来——彻底封禁要用 `usermod -L` 或改 shell。
- 锁定状态用 `-S` 查看，状态会显示 `LK`。

## 五、强制改密码与过期策略

```bash
sudo passwd -e alice      # 强制 alice 下次登录时必须改密码
```

配合 `-n -x -w -i` 能制定完整的密码过期策略：

```bash
sudo passwd -n 1 -x 90 -w 7 -i 14 alice
# 最短 1 天才能改、最长 90 天必须改、提前 7 天提醒、过期后 14 天不登录就失效
```

> 服务器运维常用 `-e`：给新员工开好账号后立即 `passwd -e`，逼他首次登录就改成自己的密码，避免「初始密码满天飞」。

## 六、脚本里改密码：`--stdin`

在脚本中批量改密码，`passwd` 的交互提示会卡住。这时用 `--stdin` 从管道读密码：

```bash
echo "NewPass123" | sudo passwd --stdin alice
```

> ⚠️ 注意：`--stdin` 会把密码暴露在命令行历史（`history`）和进程列表里，不安全。**只在临时脚本/自动化场景用，生产环境优先用 `chpasswd` 或密钥认证**。另外 `--stdin` 是 RedHat/CentOS 系专有参数，Debian/Ubuntu 的 passwd 不支持。

## 七、密码安全建议

| 建议 | 说明 |
|------|------|
| 别用弱密码 | 避免 `123456`、`password`、生日等，容易被暴力破解 |
| 密码够长 | 12 位以上，混合大小写/数字/符号 |
| 定期更换 | 配合 `-x` 设置最长有效天数 |
| 优先密钥登录 | SSH 场景用密钥认证比密码安全得多 |
| 别共享账号 | 每人一个账号，出问题能追责 |

## 八、小结

- `passwd` 改自己密码（要验旧密码）、`sudo passwd 用户` 改别人密码（不用旧密码）。
- `-S` 看状态、`-l`/`-u` 锁定/解锁、`-e` 强制下次改密码、`-d` 删密码（危险）。
- 密码过期策略：`-n -x -w -i` 控制最短/最长/提醒/失效天数。
- 脚本改密码用 `--stdin`（仅 CentOS 系，注意密码泄露风险）。
