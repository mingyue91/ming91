---
title: "chown 命令详解：修改文件属主"
description: "从零掌握 chown 命令：修改文件的所有者（属主）和属组、递归修改目录、chown 与 chmod 的区别，以及全部参数与实战"
date: 2026-12-28T00:00:00+08:00
slug: linux-chown-command
categories: ["Linux"]
tags: ["linux", "chown", "命令详解", "权限管理"]
draft: false
docs:
  - title: "chown(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/chown.1.html"
    desc: "chown 命令的官方 man 手册页"
  - title: "GNU coreutils 手册 · chown"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#chown-invocation"
    desc: "GNU chown 的完整官方文档"
series: ["Linux用户与权限"]
series_weight: 12

---

`chown`（change owner）用来**修改文件或目录的所有者（属主）和所属组（属组）**。文件「归谁所有」决定了谁能对它做什么，是 Linux 权限体系里和 `chmod`（改权限）配套的另一半。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
chown 用户 文件             # 把文件的属主改成某用户
chown 用户:组 文件          # 同时改属主和属组
chown :组 文件              # 只改属组（属主不变）
chown -R 用户 目录          # 递归修改整个目录
```

```bash
chown root /data/app.log       # 属主改成 root
chown zhangsan:dev file.txt    # 属主 zhangsan，属组 dev
chown -R nginx:nginx /www      # 递归把 /www 全改成 nginx
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-R` / `--recursive` | 递归处理目录及其下所有文件和子目录 |
| `-c` / `--changes` | 只在**发生变化**时显示报告（类似 verbose 但更精简） |
| `-v` / `--verbose` | 显示每个文件的处理过程 |
| `-f` / `--silent` / `--quiet` | 静默，不显示错误信息 |
| `--dereference` | 跟随符号链接（改链接指向的目标文件，默认行为） |
| `-h` / `--no-dereference` | 不跟随符号链接（改链接本身而非目标文件） |
| `--reference=RFILE` | 把文件改成和 RFILE **相同的属主/属组** |
| `--from=当前属主:当前属组` | 只改**当前属主/属组匹配**的文件（安全保护） |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

> 最常用就 3 个：`-R`（递归）、`-v`（看过程）、`--reference`（照抄某个文件的归属）。

## 三、核心用法详解

### 属主、属组怎么指定

`chown` 的格式是 `属主:属组`，两者可以省略其一：

```bash
chown zhangsan file          # 只改属主
chown zhangsan:dev file      # 改属主 + 属组
chown :dev file              # 只改属组（冒号前留空）
chown zhangsan: file         # 属主改成 zhangsan，属组改成 zhangsan 的主组
```

### 递归修改整个目录

网站文件、应用目录常需要整体换归属：

```bash
chown -R nginx:nginx /var/www
```

> `-R` 会递归处理所有子目录和文件，务必确认路径没错再执行，改错目录会很麻烦。

### 照抄某个文件的归属

让 A 文件和 B 文件「一模一样归属」：

```bash
chown --reference=参考文件 目标文件
# 例如让 file2 的属主属组和 file1 完全一致
chown --reference=file1 file2
```

### 只改匹配的文件（安全防护）

`--from` 可以限定「只有当文件当前属主是 XXX 时才改」，防止误改：

```bash
chown --from=root:root zhangsan:zhangsan file
# 只有 file 当前是 root:root 时才改成 zhangsan
```

## 四、chown 和 chmod 的区别

新手常把这两个搞混，一句话分清：

| 命令 | 管什么 | 例子 |
|------|--------|------|
| `chown` | 文件**属于谁**（属主、属组） | `chown zhangsan file` |
| `chmod` | 文件**谁能做什么**（读/写/执行权限） | `chmod 755 file` |

> `chown` 回答「这是谁的文件」，`chmod` 回答「谁能读、写、执行」。两者配合才完整。详见《[chmod 命令详解]({{< ref "linux-chmod-command" >}})》。

## 五、实战场景

### 1. 网站部署后统一归属

```bash
# 部署完网站，把文件全交给 web 服务账号
chown -R www-data:www-data /var/www/site
```

### 2. 修正用户 UID 改动后的遗留文件

改用户 UID（`usermod -u`）后，旧文件的属主 UID 不会自动变，需手动修正：

```bash
find /home/zhangsan -uid 旧UID -exec chown zhangsan {} \;
# 或者简单点：递归重设
chown -R zhangsan:zhangsan /home/zhangsan
```

> 这就是《[usermod 命令详解]({{< ref "linux-usermod-command" >}})》里提到的坑——改 UID 后要用 chown 补刀。

### 3. 移动文件后修正归属

```bash
# root 操作产生的文件，交还给应用用户
chown appuser:appuser /opt/app/config.yaml
```

## 六、常见坑

- **普通用户不能随便 chown**：把文件属主改成别人，通常需要 root 权限（防止越权）。
- **`-R` 慎用**：递归改错目录，可能把系统目录归属改乱。
- **符号链接**：默认 `chown` 会改链接指向的目标文件；要改链接本身，加 `-h`。

## 七、小结

- `chown 用户:组 文件` 改属主/属组，`-R` 递归改目录
- `chown :组` 只改属组，`chown 用户:` 属组随用户主组
- `--reference=文件` 照抄归属，`--from=` 限定条件改，防误操作
- `chown` 管「属于谁」，`chmod` 管「谁能做什么」
- 改 UID 后、部署后、移动文件后，都要记得用 chown 修正归属
