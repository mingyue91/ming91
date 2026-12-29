---
title: "rpm 命令详解：软件包管理的完整指南"
description: "从零掌握 rpm：查询、安装、升级、卸载软件包，全部参数、rpm 与 dnf/yum 的关系与分工，附常见排查"
date: 2026-12-29T00:00:00+08:00
slug: linux-rpm-command
categories: ["Linux"]
tags: ["linux", "rpm", "软件包", "命令详解"]
draft: false
docs:
  - title: "rpm(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/rpm.8.html"
    desc: "rpm 命令的官方 man 手册页"
  - title: "RPM 官方文档"
    url: "https://rpm.org/"
    desc: "RPM Package Manager 官方网站"
series: ["Linux软件包与存储"]
series_weight: 3

---

`rpm`（RPM Package Manager）是 RedHat/CentOS 系**最底层的软件包管理工具**——直接操作 `.rpm` 安装包，负责安装、卸载、查询、校验单个软件包。`dnf`/`yum` 其实是**建立在 rpm 之上**的更高层工具。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、rpm 和 dnf/yum 的关系

先搞清楚分工，否则容易乱：

| | `rpm` | `dnf` / `yum` |
|--|-------|---------------|
| 层级 | 底层工具 | 高层工具（基于 rpm） |
| 操作对象 | 单个 `.rpm` 文件 | 软件仓库（自动解决依赖） |
| 依赖处理 | ❌ 不自动处理依赖 | ✅ 自动下载依赖 |
| 典型用途 | 查询、装离线包、校验 | 日常安装/升级（`dnf install`） |

> 一句话：**日常装软件用 `dnf install`（自动处理依赖）；rpm 主要用于「查询已装包信息」「安装离线/单个 .rpm」「校验文件完整性」**。rpm 装包不解决依赖，会报「依赖缺失」。

## 二、最基础的用法

rpm 的核心操作分四大类：**查询 `-q`、安装 `-i`、升级 `-U`、卸载 `-e`**。

```bash
rpm -qa                 # 查询所有已安装的包（最常用）
rpm -q 包名             # 查某个包是否已装
rpm -qi 包名            # 查包的详细信息
rpm -ql 包名            # 查包安装了哪些文件
```

## 三、全部参数

rpm 的参数要**组合使用**，主操作 + 修饰参数：

### 主操作

| 参数 | 含义 |
|------|------|
| `-q` / `--query` | 查询 |
| `-i` / `--install` | 安装 |
| `-U` / `--upgrade` | 升级（不存在则安装） |
| `-F` / `--freshen` | 只升级已存在的包 |
| `-e` / `--erase` | 卸载 |
| `-V` / `--verify` | 校验（检查文件是否被改动） |
| `-K` / `--checksig` | 检查签名 |

### 查询修饰（配合 `-q`）

| 参数 | 含义 |
|------|------|
| `-a` / `--all` | 所有已安装的包 |
| `-i` / `--info` | 详细信息 |
| `-l` / `--list` | 包包含的文件列表 |
| `-f FILE` / `--file` | 查某文件属于哪个包 |
| `-p FILE.rpm` / `--package` | 查询未安装的 .rpm 文件 |
| `--requires` | 查看包的依赖 |
| `--provides` | 查看包提供的能力 |
| `-c` / `--configfiles` | 只列出配置文件 |
| `-d` / `--docfiles` | 只列出文档 |

### 安装修饰（配合 `-i`/`-U`）

| 参数 | 含义 |
|------|------|
| `-v` / `--verbose` | 显示详细信息 |
| `-h` / `--hash` | 显示进度条（`#`） |
| `--nodeps` | 忽略依赖强制安装（危险） |
| `--force` | 强制覆盖 |
| `--test` | 只测试不真正安装 |
| `--prefix=DIR` | 指定安装目录 |

## 四、查询：rpm 最常用的部分

**1. 列出所有已装的包**

```bash
rpm -qa                     # 全部包
rpm -qa | grep nginx        # 过滤，找 nginx 相关的包
rpm -qa | wc -l             # 数一共装了多少个包
```

**2. 查某个包装没装、版本**

```bash
rpm -q nginx                # nginx 装了吗
rpm -qi nginx               # 装了的详细信息（版本、大小、安装时间等）
```

**3. 查某个包安装了哪些文件**

```bash
rpm -ql nginx               # nginx 的所有文件路径
```

**4. 查某个文件属于哪个包（反查，很实用）**

```bash
rpm -qf /etc/ssh/sshd_config     # 这个文件是哪个包装的
rpm -qf /usr/bin/which           # → which-2.21-...
```

> `rpm -qf 文件` 是排查「这个文件从哪来、是不是系统自带的」的神器。比如发现一个可疑文件，`rpm -qf` 查不到归属，说明它是被人为放进去的。

## 五、安装离线包

rpm 装单个 `.rpm` 文件（离线场景、内网）：

```bash
rpm -ivh 包名.rpm             # 安装 + 详细 + 进度条
rpm -Uvh 包名.rpm             # 升级安装
```

> 记住 `-ivh` 这个经典组合：`i` 安装、`v` 详细、`h` 进度条。

**坑**：rpm 不解决依赖，可能报错：

```
error: Failed dependencies:
    libxxx.so.1()(64bit) is needed by 包名
```

说明缺少依赖库。这时**优先改用 `dnf install ./包名.rpm`**（dnf 能自动从仓库补依赖），而不是硬着头皮 `--nodeps` 强装。

## 六、卸载

```bash
rpm -e 包名                  # 卸载
rpm -e --nodeps 包名         # 忽略依赖强制卸载（危险，可能搞坏系统）
```

```bash
rpm -e nginx
```

> 卸载也优先用 `dnf remove 包名`（能一并处理依赖）。rpm -e 适合卸载单个、无复杂依赖的包。

## 七、校验文件完整性

```bash
rpm -V 包名                  # 校验某包的文件有没有被改动
rpm -Va                      # 校验所有包
```

如果文件被改动过，会输出变化标记（如 `S.5....T. c /etc/xxx`），表示大小、校验和、时间等发生了变化。**排查「系统文件是不是被人篡改过」用 `rpm -Va`**。

## 八、小结

- rpm 是底层包工具，dnf/yum 是建立在其上的高层工具（自动处理依赖）。
- 四大操作：`-q` 查询、`-i` 安装、`-U` 升级、`-e` 卸载。
- 查询最常用：`rpm -qa` 全部、`-qi` 详情、`-ql` 文件列表、`-qf 文件` 反查归属。
- 安装 `-ivh`、卸载 `-e`，依赖问题优先用 dnf 解决，别滥用 `--nodeps`。
- 校验 `-V` 检查文件是否被篡改。
