---
title: "dnf 命令详解：CentOS 的软件包管理核心"
description: "从零掌握 dnf 命令：全部参数、安装/更新/卸载/搜索、仓库管理、历史回滚、自动补全与国内镜像源，附新手易踩的坑"
date: 2026-12-17T00:00:00+08:00
slug: linux-dnf-command
categories: ["Linux"]
tags: ["linux", "dnf", "yum", "命令详解", "软件包管理"]
draft: false
docs:
  - title: "dnf(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/dnf.8.html"
    desc: "dnf 命令的官方 man 手册页，完整子命令与参数"
  - title: "DNF 官方文档"
    url: "https://dnf.readthedocs.io/"
    desc: "DNF 项目官方文档，含各子命令详细说明"
series: ["Linux软件包与存储"]
series_weight: 1

---

`dnf`（Dandified YUM）是 CentOS 8 / 9 及 RHEL 8 / 9 的默认软件包管理器，可以理解为「Linux 的应用商店」：用一条命令就能安装、升级、卸载、搜索软件。

它由旧版的 `yum` 重写而来，语法几乎完全兼容。在 CentOS 9 里，`yum` 命令依然能用，但它实际上只是指向 `dnf` 的一个兼容入口——背后执行的还是 `dnf`。

## 一、先搞懂 dnf 的核心概念

在记命令之前，先理解这几个词，后面所有命令都围绕它们展开：

| 概念 | 说明 |
|------|------|
| **软件包（package）** | 一个可安装的软件单元，如 `nginx`、`vim`、`htop`，文件名形如 `nginx-1.20.1-14.el9.x86_64.rpm` |
| **仓库（repository / repo）** | 存放大量软件包的服务器，dnf 从仓库里查找、下载软件 |
| **依赖（dependency）** | 一个软件运行所需的其他软件包，dnf 会自动帮你装上 |
| **元数据（metadata）** | 仓库里「有哪些软件、版本是多少」的索引信息，dnf 靠它搜索软件 |
| **缓存（cache）** | dnf 下载到本地的元数据和软件包，加速后续操作 |

**关键点**：dnf 装软件是「联网从仓库下载」，不是「本地就有」。所以换国内镜像源（见下文）能显著加快速度。

## 二、全部子命令速查

`dnf` 用「子命令」而非「参数」来组织功能。下面是完整的常用子命令（`dnf help` 可查看全部）：

| 子命令 | 作用 | 示例 |
|--------|------|------|
| `install` | 安装软件包 | `dnf install nginx` |
| `remove` / `erase` | 卸载软件包 | `dnf remove nginx` |
| `update` / `upgrade` | 升级所有或指定软件包 | `dnf update` / `dnf update nginx` |
| `upgrade-minimal` | 只升级到最新补丁，不跨大版本 | `dnf upgrade-minimal` |
| `check-update` | 查看有哪些可升级 | `dnf check-update` |
| `search` | 按名称/描述搜索 | `dnf search nginx` |
| `info` | 查看软件包详情 | `dnf info nginx` |
| `list` | 列出软件包 | `dnf list installed` / `dnf list available` |
| `provides` | 反查某个文件属于哪个包 | `dnf provides /usr/bin/nginx` |
| `repoquery` | 查询仓库中的包信息 | `dnf repoquery --requires nginx` |
| `group` | 软件包组管理 | `dnf group list` / `dnf group install "开发工具"` |
| `history` | 查看/回滚操作历史 | `dnf history` / `dnf history undo 5` |
| `autoremove` | 自动卸载不再需要的依赖 | `dnf autoremove` |
| `clean` | 清理缓存 | `dnf clean all` |
| `makecache` | 重新生成缓存 | `dnf makecache` |
| `repolist` | 列出已启用的仓库 | `dnf repolist` |
| `reinstall` | 重装（修复损坏） | `dnf reinstall nginx` |
| `downgrade` | 降级到旧版本 | `dnf downgrade nginx` |
| `download` | 只下载不安装 | `dnf download nginx` |
| `localinstall` | 安装本地 rpm 文件 | `dnf localinstall ./foo.rpm` |
| `repolist` | 查看仓库列表 | `dnf repolist all` |
| `whatprovides` | 同 `provides`，反查文件/功能 | `dnf whatprovides */bin/vi` |
| `grouplist` | 列出软件包组 | `dnf grouplist` |

## 三、全部通用选项（参数）

这些选项可加在任何子命令前后，控制 dnf 的行为：

| 选项 | 作用 |
|------|------|
| `-y` / `--assumeyes` | 所有提问自动回答 yes（无人值守脚本常用） |
| `-q` / `--quiet` | 安静模式，减少输出 |
| `-v` / `--verbose` | 详细输出，便于排查 |
| `--version` | 显示 dnf 版本 |
| `--installroot=PATH` | 指定根目录（容器/chroot 场景） |
| `--releasever=VERSION` | 指定发行版版本号 |
| `-C` / `--cacheonly` | 只使用缓存，不联网 |
| `-c FILE` / `--config=FILE` | 指定配置文件 |
| `--setopt=KEY=VALUE` | 临时覆盖配置项 |
| `--noplugins` | 禁用所有插件 |
| `--disableplugin=LIST` | 禁用指定插件 |
| `--enableplugin=LIST` | 启用指定插件 |
| `--refresh` | 强制刷新元数据 |
| `--exclude=PACKAGE` | 排除某些软件包 |
| `--disableexcludes=LIST` | 解除排除 |
| `--nogpgcheck` | 跳过 GPG 签名校验（不推荐） |
| `--best` | 优先选择最高版本 |
| `--allowerasing` | 允许卸载冲突的包 |
| `--skip-broken` | 跳过有依赖问题的包 |
| `--showduplicates` | 显示重复版本 |
| `-b` / `--best` | 同 `--best` |

## 四、最常用的五类操作

### 1. 搜索与查看

```bash
dnf search nginx              # 搜索名称/描述含 nginx 的包
dnf info nginx                # 查看 nginx 详情（版本、大小、来源仓库）
dnf list installed            # 列出所有已安装的包
dnf list available            # 列出仓库里可安装的包
dnf provides /usr/bin/vi      # 反查 vi 命令属于哪个包
```

### 2. 安装与卸载

```bash
sudo dnf install nginx        # 安装（普通用户需加 sudo）
sudo dnf install -y htop      # 安装并自动确认
sudo dnf remove nginx         # 卸载
sudo dnf autoremove           # 清理孤儿依赖
```

### 3. 更新系统

```bash
sudo dnf check-update         # 先看有哪些可更新
sudo dnf update               # 更新所有包
sudo dnf update nginx         # 只更新指定包
```

### 4. 仓库管理

```bash
dnf repolist                  # 列出启用的仓库
dnf repolist all              # 列出所有仓库（含禁用的）
sudo dnf config-manager --set-enabled crb   # 启用 CRB 仓库
sudo dnf config-manager --add-repo URL      # 添加第三方仓库
```

### 5. 历史回滚（dnf 的杀手锏）

```bash
dnf history                   # 查看操作历史（每步有编号）
dnf history info 5            # 查看第 5 步做了什么
sudo dnf history undo 5       # 撤销第 5 步（把那次安装/卸载反转）
sudo dnf history redo 5       # 重做第 5 步
```

## 五、配置国内镜像源

默认仓库在国外，国内直连很慢甚至超时。换成阿里云/清华镜像能明显提速。以 CentOS 9 为例：

### 1. 备份原有仓库配置

```bash
sudo cp -a /etc/yum.repos.d /etc/yum.repos.d.bak
```

### 2. 替换为阿里云镜像

先把原仓库改名为禁用（CentOS 9 默认仓库文件是 `centos.repo` 等），再新建一个指向阿里云的文件：

```bash
# 编辑 /etc/yum.repos.d/CentOS-Base.repo，把 baseurl 指向阿里云
sudo vi /etc/yum.repos.d/CentOS-Base.repo
```

以阿里云为例，核心内容如下：

```ini
[base]
name=CentOS-9 - Base
baseurl=https://mirrors.aliyun.com/centos-stream/9-stream/BaseOS/x86_64/os/
gpgcheck=1
enabled=1

[appstream]
name=CentOS-9 - AppStream
baseurl=https://mirrors.aliyun.com/centos-stream/9-stream/AppStream/x86_64/os/
gpgcheck=1
enabled=1
```

> 也可以直接下载现成的镜像源配置：阿里云提供 `wget -O /etc/yum.repos.d/CentOS-Base.repo https://mirrors.aliyun.com/repo/Centos-9.repo`（注意 URL 以官方发布为准）。

### 3. 清缓存并重建

```bash
sudo dnf clean all            # 清空旧缓存
sudo dnf makecache            # 重新生成元数据缓存
```

### 4. 验证

```bash
dnf repolist                  # 应能看到启用的仓库，且速度变快
sudo dnf update               # 尝试更新，观察下载速度
```

**其他常用镜像源**：
- 阿里云：`mirrors.aliyun.com`
- 清华：`mirrors.tuna.tsinghua.edu.cn`
- 中科大：`mirrors.ustc.edu.cn`

## 六、dnf 与 yum 的关系

| | dnf | yum |
|---|---|---|
| 出现时间 | 2015 年（Fedora 22 起默认） | 2003 年起 |
| 依赖解析 | 用 libsolv，更快更准 | 传统解析器，较慢 |
| 内存占用 | 低 | 高 |
| API | 有完整 Python API | 无 |
| 在 CentOS 9 | **默认包管理器** | 保留，实际是 dnf 的别名 |

**结论**：CentOS 9 里 `yum` 命令输入后，实际执行的就是 `dnf`（`/usr/bin/yum` 是指向 dnf 的符号链接）。所以两个命令效果一样，日常用哪个都行，但学一个就建议直接学 `dnf`。

## 小结

- `dnf` 是 CentOS 8/9 的「应用商店」，靠联网从仓库装软件。
- 核心子命令：`install` / `remove` / `update` / `search` / `info` / `list` / `history`。
- `dnf history undo` 能撤销任意一次安装/卸载，是它相比 yum 的一大亮点。
- 国内务必换镜像源（阿里云/清华/中科大），否则下载极慢。
- `yum` 在 CentOS 9 里就是 `dnf` 的别名，两者效果相同。
