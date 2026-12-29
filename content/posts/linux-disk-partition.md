---
title: "Linux 硬盘分区：从概念到挂载的完整指南"
description: "用大白话讲清 Linux 磁盘管理：为什么要分区、MBR 和 GPT 的区别、磁盘设备名怎么看、lsblk 查看磁盘、fdisk/parted 分区、mkfs 格式化、mount 挂载与 /etc/fstab 开机自动挂载，附完整实操"
date: 2026-12-28T00:00:00+08:00
slug: linux-disk-partition
categories: ["Linux"]
tags: ["linux", "磁盘", "分区", "fdisk", "parted", "mount", "mkfs", "lsblk"]
draft: false
docs:
  - title: "fdisk(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/fdisk.8.html"
    desc: "fdisk 磁盘分区工具的官方 man 手册页"
  - title: "parted(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/parted.8.html"
    desc: "parted 分区工具的官方 man 手册页，支持 GPT 与大容量磁盘"
  - title: "mount(8) 手册页"
    url: "https://man7.org/linux/man-pages/man8/mount.8.html"
    desc: "mount 挂载命令的官方 man 手册页"
series: ["Linux软件包与存储"]
series_weight: 4

---

给服务器加了一块新硬盘，怎么让它能被系统用起来？这篇用**大白话 + 类比**，把「为什么要做、每一步在干嘛、命令怎么敲」讲清楚，读完你就能独立完成一次磁盘分区。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、先建立整体认识

### 1. 新硬盘要过哪几关，才能存文件？

拿到一块**没处理过的**新硬盘，它现在还是「白纸」，系统不认识它。要让它能存文件，必须依次走完这三步：

| 步骤 | 做什么 | 打个比方 |
|------|--------|---------|
| **① 分区** | 把整块盘划成一块或几块区域 | 给一块空地**画格子**，决定分成几块 |
| **② 格式化** | 在分区上建立「文件系统」 | 给画好的地**铺上地板**，才能摆家具 |
| **③ 挂载** | 把分区接到某个目录下 | 给房间**装上门**，你才能走进去 |

> 一句话记住顺序：**先分区（画格子），再格式化（铺地板），最后挂载（装门）**。顺序不能乱。

### 2. 最重要的一个认知：Linux 没有「盘符」

Windows 里你看到 C 盘、D 盘，每个盘是独立的。**Linux 没有盘符**，所有硬盘、分区都被「挂」到同一个目录树的某个节点上：

```
/（根目录）
├── boot/        ← 挂的是 sda1 分区
├── data/        ← 挂的是 sdb1 分区（新硬盘）
└── var/
```

你访问 `/data` 目录，实际就是在访问那块新硬盘。对用户来说，**根本感觉不到「这是另一块盘」**，好像整个系统就是一棵大树。

### 3. 磁盘设备名怎么看？

Linux 里每块硬盘、每个分区，都用一个文件路径来表示：

```bash
/dev/sda     # 第一块 SATA/SAS 硬盘
/dev/sdb     # 第二块硬盘
/dev/sda1    # sda 这块盘上的第 1 个分区
/dev/sda2    # sda 这块盘上的第 2 个分区
```

看规律就懂：

| 开头 | 是什么 |
|------|--------|
| `sd` | SATA / SAS 硬盘（服务器最常见） |
| `nvme` | NVMe 固态硬盘（如 `/dev/nvme0n1`） |
| `vd` | 虚拟机里的虚拟磁盘 |

> **整块盘叫 `/dev/sdb`，它里面的分区叫 `/dev/sdb1`**。数字后缀 `1`、`2` 表示这是第几个分区。后面操作时千万别搞混「整盘」和「分区」。

## 二、分区表：MBR 还是 GPT？

分区之前要先选「分区表格式」，它决定这块盘能怎么分。就两种，记住结论即可：

| 对比项 | MBR（老） | GPT（新） |
|--------|-----------|-----------|
| 最多几个分区 | 4 个主分区 | 128 个 |
| 支持多大硬盘 | 最多 2TB | 2TB 以上没压力 |
| 配套启动方式 | 传统 BIOS | UEFI |
| 现在还用吗 | 几乎淘汰 | **当前标准** |

> **结论：新硬盘无脑选 GPT。** 只有极少数老机器（小硬盘 + 老 BIOS）才用 MBR。后面实操里我们默认建 GPT。

## 三、第一步：先看清磁盘现状

动手前，必须先搞清楚「有哪些盘、哪块是新加的、有没有被占用」。别上来就分区，否则容易格错盘。

### 用 lsblk 看磁盘树

```bash
lsblk
```

输出长这样：

```bash
NAME        SIZE TYPE MOUNTPOINTS
sda         100G disk
├─sda1        1G part /boot
└─sda2       99G part /
sdb         200G disk            ← 新加的盘，TYPE 是 disk，下面没有分区
```

**怎么看**：

- `TYPE=disk` 是整块硬盘，`TYPE=part` 是分区
- `MOUNTPOINTS` 有值（如 `/`、`/boot`）说明已挂载在用
- 上面 `sdb` 是 200G 的新盘，**下面没有 `sdb1` 之类的东西**，说明它还没分区 —— 这就是我们要处理的

### 加 -f 看文件系统和 UUID

```bash
lsblk -f        # 多出 FSTYPE（文件系统类型）和 UUID 两列
```

## 四、第二步：分区（画格子）

现在给新盘 `sdb` 分区。两种工具，任选其一。

### 方法 A：fdisk（交互式，最常见）

```bash
fdisk /dev/sdb
```

敲回车后进入 fdisk 的交互界面，光标停在一个 `Command (m for help):` 提示符前。**这不是报错，是等你输入命令**。

按顺序敲这几个字母（每一步后回车）：

| 输入 | 作用 |
|------|------|
| `g` | 新建 GPT 分区表（把空盘初始化成 GPT 格式） |
| `n` | 新建一个分区（它会问你分区号、起始位置，**全部直接回车用默认**，默认就是占满整盘） |
| `w` | **保存并退出**（把上面的操作真正写进磁盘） |

```bash
Command (m for help): g        # 建 GPT 分区表
Command (m for help): n        # 新建分区，一路回车
Command (m for help): w        # 保存退出
```

> **关键**：最后必须按 `w` 才真正生效；按 `q` 是放弃所有修改直接退出。很多人改了没保存，就是因为忘了 `w`。

### 方法 B：parted（一条命令，适合大磁盘）

`parted` 不用进交互界面，一条命令完成一件事，大硬盘（>2TB）必须用它：

```bash
parted /dev/sdb mklabel gpt            # 1. 建 GPT 分区表
parted /dev/sdb mkpart primary 1 100%  # 2. 建主分区，从 1 到 100% 即占满整盘
```

### 分区后确认

```bash
lsblk /dev/sdb
# sdb   200G disk
# └─sdb1 200G part     ← 出现 sdb1，说明分区建好了
```

## 五、第三步：格式化（铺地板）

分区只是「划了格子」，格子上还不能存文件，得先建**文件系统**（相当于铺地板）。用 `mkfs`：

```bash
mkfs.xfs  /dev/sdb1    # 建 xfs 文件系统（CentOS 7+ 推荐）
mkfs.ext4 /dev/sdb1    # 或者建 ext4 文件系统
```

**选哪个**：

| 文件系统 | 一句话 | 推荐场景 |
|---------|--------|---------|
| `xfs` | CentOS 默认，大文件、大容量表现好 | **服务器数据盘首选** |
| `ext4` | 老牌通用，工具齐全 | 追求兼容性时用 |

> 服务器上（CentOS 9）直接 `mkfs.xfs` 就好。

```bash
# 如果分区上已有旧文件系统，会提示，加 -f 强制覆盖
mkfs.xfs -f /dev/sdb1
```

> ⚠️ **格式化前再确认一遍设备名**：这里操作的是 `sdb1`（分区），不是 `sdb`（整盘）。格错盘 = 数据全没。

## 六、第四步：挂载（装门）

格式化完，分区能存文件了，但系统还不知道「从哪个目录进去」。挂载就是把它接到一个目录上。

### 临时挂载

```bash
mkdir -p /data          # 1. 先建一个目录当「入口」（挂载点）
mount /dev/sdb1 /data   # 2. 把 sdb1 挂到这个目录
df -h /data             # 3. 验证：能看到 sdb1 就说明挂上了
```

挂载后，你往 `/data` 里放文件，实际就存到了 `sdb1` 这块分区上。

### 永久挂载（重启不失效）

上面的 `mount` **重启后就没了**。要开机自动挂载，得写进配置文件 `/etc/fstab`。

**第一步：先拿到分区的 UUID**（UUID 是分区的「身份证号」，永远不变；设备名 `/dev/sdb1` 在加盘后可能变，所以用 UUID 更稳）：

```bash
blkid /dev/sdb1
# /dev/sdb1: UUID="a1b2c3d4-xxxx-xxxx" TYPE="xfs"
```

**第二步：把这一行写进 `/etc/fstab`**：

```bash
UUID=a1b2c3d4-xxxx-xxxx  /data  xfs  defaults  0 0
```

这一行 6 个字段，含义是：

| 字段 | 含义 | 例子 |
|------|------|------|
| 第 1 个 | 要挂载的分区（用 UUID 标识） | `UUID=...` |
| 第 2 个 | 挂载到哪个目录 | `/data` |
| 第 3 个 | 文件系统类型 | `xfs` |
| 第 4 个 | 挂载选项 | `defaults`（默认即可） |
| 第 5 个 | 是否备份（0 表示不） | `0` |
| 第 6 个 | 是否开机自检（0 表示不） | `0` |

**第三步：让配置立即生效（不用重启）**：

```bash
mount -a        # 重新读取 /etc/fstab
df -h /data     # 验证
```

### 卸载

```bash
umount /data     # 卸载（注意拼写是 umount，没有 n）
```

## 七、完整实操：新盘从零到可用（照着敲）

假设新盘是 `/dev/sdb`，要挂到 `/data`，六条命令搞定：

```bash
# 1. 看清磁盘现状（找到新盘 sdb）
lsblk

# 2. 分区：建 GPT 分区表 + 一个占满整盘的分区
parted /dev/sdb mklabel gpt
parted /dev/sdb mkpart primary 1 100%

# 3. 格式化：建 xfs 文件系统
mkfs.xfs -f /dev/sdb1

# 4. 建挂载点并挂载
mkdir -p /data
mount /dev/sdb1 /data

# 5. 写入 fstab，实现开机自动挂载
echo "UUID=$(blkid -s UUID -o value /dev/sdb1) /data xfs defaults 0 0" >> /etc/fstab

# 6. 生效并验证
mount -a && df -h /data
```

## 八、最容易犯的错（务必看）

1. **格错盘**：`mkfs` 前一定用 `lsblk` 反复确认，别把系统盘（`/dev/sda`）格了。
2. **整盘 vs 分区搞混**：格式化、挂载针对的是**分区** `/dev/sdb1`，不是整盘 `/dev/sdb`。
3. **忘了 fdisk 里按 `w`**：改了半天没保存就退出了，白忙活。
4. **`umount` 拼写**：是 `umount`，没有中间的 n。
5. **`mount` 后重启失效**：临时挂载不持久，要永久挂载必须写 `/etc/fstab`。
6. **设备名会变**：加盘后 `sdb` 可能变 `sdc`，所以 fstab 里用 **UUID** 不用设备名。

## 九、小结

- 三步流程：**分区 → 格式化 → 挂载**，顺序不能乱
- 类比记忆：分区=画格子，格式化=铺地板，挂载=装门
- 分区表用 **GPT**（新标准），老机器才用 MBR
- 查看用 `lsblk`，分区用 `fdisk`（交互）或 `parted`（一条命令，大盘用）
- 格式化用 `mkfs.xfs`（CentOS 推荐）或 `mkfs.ext4`
- 挂载用 `mount`，永久挂载写 `/etc/fstab`（用 UUID 而非设备名）
- 动磁盘前**反复确认设备名**，格错盘是灾难
