---
title: "yum 命令详解：老牌软件包管理器的完整指南"
description: "从零掌握 yum 命令：全部参数、安装/更新/卸载/搜索、仓库管理、yum 与 dnf 的关系，以及老系统升级建议，附新手易踩的坑"
date: 2026-12-17T00:00:00+08:00
slug: linux-yum-command
categories: ["Linux"]
tags: ["linux", "yum", "dnf", "命令详解", "软件包管理"]
draft: false
docs:
  - title: "yum(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/yum.8.html"
    desc: "yum 命令的官方 man 手册页，完整子命令与参数"
  - title: "DNF 官方文档"
    url: "https://dnf.readthedocs.io/"
    desc: "yum 的后继者 DNF 官方文档，两者语法兼容"
series: ["Linux软件包与存储"]
series_weight: 2

---

`yum`（Yellowdog Updater, Modified）是 Red Hat 系发行版（CentOS、RHEL、Fedora 早期）长期使用的软件包管理器。从 2003 年诞生到 CentOS 7 时代，它一直是装软件的标准工具。

如今在 CentOS 8/9 上，`yum` 已被 `dnf` 取代——但 `yum` 命令依然保留，并且**实际上是指向 dnf 的别名**。你在 CentOS 9 敲 `yum install`，背后执行的是 `dnf`。

不过，仍有很多老服务器跑着 CentOS 7 甚至更早的系统，那里 `yum` 是货真价实的默认包管理器。所以这篇把 `yum` 单独讲清楚。

## 一、yum 的核心概念

和 dnf 完全一致（因为它们本就是同一套东西的前后身）：

| 概念 | 说明 |
|------|------|
| **软件包（package）** | 可安装的软件单元，`.rpm` 结尾 |
| **仓库（repository）** | 存放软件包的服务器 |
| **依赖（dependency）** | 软件运行所需的其他包，yum 自动处理 |
| **元数据（metadata）** | 仓库索引，yum 靠它搜索软件 |

`yum` 同样是「联网从仓库下载安装」，换国内镜像源同样重要（见第五节）。

## 二、全部子命令速查

| 子命令 | 作用 | 示例 |
|--------|------|------|
| `install` | 安装软件包 | `yum install nginx` |
| `remove` / `erase` | 卸载软件包 | `yum remove nginx` |
| `update` / `upgrade` | 升级软件包 | `yum update` / `yum update nginx` |
| `check-update` | 查看可升级的包 | `yum check-update` |
| `search` | 搜索软件包 | `yum search nginx` |
| `info` | 查看包详情 | `yum info nginx` |
| `list` | 列出软件包 | `yum list installed` / `yum list available` |
| `provides` / `whatprovides` | 反查文件属于哪个包 | `yum provides /usr/bin/vi` |
| `group` | 软件包组管理 | `yum group list` / `yum groupinstall "开发工具"` |
| `groupinstall` | 安装软件包组 | `yum groupinstall "开发工具"` |
| `groupremove` | 卸载软件包组 | `yum groupremove "开发工具"` |
| `grouplist` | 列出软件包组 | `yum grouplist` |
| `history` | 查看操作历史（较新版本才有） | `yum history` |
| `clean` | 清理缓存 | `yum clean all` |
| `makecache` | 生成缓存 | `yum makecache` |
| `repolist` | 列出仓库 | `yum repolist` |
| `reinstall` | 重装软件包 | `yum reinstall nginx` |
| `downgrade` | 降级软件包 | `yum downgrade nginx` |
| `localinstall` | 安装本地 rpm | `yum localinstall ./foo.rpm` |
| `localupdate` | 用本地 rpm 升级 | `yum localupdate ./foo.rpm` |
| `deplist` | 查看依赖列表 | `yum deplist nginx` |
| `version` | 查看 yum 版本 | `yum version` |

## 三、全部通用选项（参数）

| 选项 | 作用 |
|------|------|
| `-y` / `--assumeyes` | 所有提问自动回答 yes |
| `-q` / `--quiet` | 安静模式 |
| `-v` / `--verbose` | 详细输出 |
| `--version` | 显示版本 |
| `--installroot=PATH` | 指定根目录 |
| `--releasever=VERSION` | 指定发行版版本号 |
| `-C` / `--cacheonly` | 只使用缓存，不联网 |
| `-c FILE` / `--config=FILE` | 指定配置文件 |
| `--setopt=KEY=VALUE` | 临时覆盖配置 |
| `--noplugins` | 禁用插件 |
| `--disableplugin=LIST` | 禁用指定插件 |
| `--enableplugin=LIST` | 启用指定插件 |
| `--exclude=PACKAGE` | 排除软件包 |
| `--nogpgcheck` | 跳过 GPG 校验（不推荐） |
| `--skip-broken` | 跳过有依赖问题的包 |
| `--showduplicates` | 显示重复版本 |
| `--disablerepo=LIST` | 临时禁用仓库 |
| `--enablerepo=LIST` | 临时启用仓库 |
| `--color` / `--nocolor` | 控制输出颜色 |
| `-R MIN` / `--randomwait=MIN` | 随机等待（多机并发更新防雪崩） |

## 四、最常用的五类操作

### 1. 搜索与查看

```bash
yum search nginx              # 搜索
yum info nginx                # 查看详情
yum list installed            # 已安装的包
yum list available            # 可安装的包
yum provides /usr/bin/vi      # 反查文件属于哪个包
```

### 2. 安装与卸载

```bash
sudo yum install nginx        # 安装
sudo yum install -y htop      # 安装并自动确认
sudo yum remove nginx         # 卸载
```

### 3. 更新系统

```bash
sudo yum check-update         # 查看可更新
sudo yum update               # 更新所有包
sudo yum update nginx         # 只更新指定包
```

### 4. 仓库管理

```bash
yum repolist                  # 列出启用仓库
yum repolist all              # 列出所有仓库
sudo yum-config-manager --add-repo URL   # 添加第三方仓库
```

> 注意：`yum-config-manager` 由 `yum-utils` 包提供，老系统可能要先 `yum install yum-utils`。

### 5. 清理与缓存

```bash
sudo yum clean all            # 清空缓存
sudo yum makecache            # 重建缓存
```

## 五、配置国内镜像源

老系统（CentOS 7 及更早）的默认仓库同样在国外，换国内源能大幅提速。以 CentOS 7 为例：

### 1. 备份

```bash
sudo cp -a /etc/yum.repos.d /etc/yum.repos.d.bak
```

### 2. 下载阿里云镜像源配置

CentOS 7 的阿里云源：

```bash
sudo wget -O /etc/yum.repos.d/CentOS-Base.repo \
  https://mirrors.aliyun.com/repo/Centos-7.repo
```

> 或者手动编辑 `CentOS-Base.repo`，把 `baseurl` 改为 `http://mirrors.aliyun.com/centos/7/os/x86_64/` 等阿里云地址（具体路径以官方为准）。

### 3. 清缓存并重建

```bash
sudo yum clean all
sudo yum makecache
```

### 4. 验证

```bash
yum repolist                  # 看仓库是否正常
sudo yum update               # 观察下载速度
```

**其他镜像源**：清华 `mirrors.tuna.tsinghua.edu.cn`、中科大 `mirrors.ustc.edu.cn`。

## 六、yum 与 dnf 的关系

| | yum | dnf |
|---|---|---|
| 适用系统 | CentOS 7 及更早、RHEL 7 及更早 | CentOS 8/9、RHEL 8/9、Fedora |
| 依赖解析 | 传统，较慢 | libsolv，更快更准 |
| 内存占用 | 较高 | 低 |
| 历史回滚 | 早期版本无 | `history undo` 强大 |
| API | 无 | 有完整 Python API |

**结论**：
- 在 CentOS 9 上，`yum` 是 `dnf` 的别名，两者效果完全一样。
- 在老系统（CentOS 7）上，`yum` 是唯一默认的包管理器。
- 如果你在维护新老混合环境，建议新系统用 `dnf`，老系统继续用 `yum`，语法基本一致、切换成本很低。

## 小结

- `yum` 是 Red Hat 系的老牌包管理器，CentOS 7 及更早系统的默认工具。
- 核心子命令：`install` / `remove` / `update` / `search` / `info` / `list` / `group`。
- 老系统换国内镜像源同样重要，能显著提速。
- CentOS 9 里 `yum` 就是 `dnf` 的别名，学 dnf 即可覆盖两者。
- 如果还在用 CentOS 7，建议尽快规划升级到 CentOS 9（或迁移到其他仍维护的发行版），因为 CentOS 7 已停止维护。
