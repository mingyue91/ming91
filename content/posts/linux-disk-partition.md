---
title: "Linux 硬盘分区：从概念到挂载的完整指南"
description: "系统掌握 Linux 磁盘管理：MBR/GPT 分区表、磁盘设备命名、lsblk 查看磁盘、fdisk/parted 分区、mkfs 格式化、mount 挂载与 /etc/fstab 开机自动挂载，附完整实操流程"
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
---

给服务器加了一块新硬盘、或者装系统时要规划磁盘，都绕不开「分区」。这篇从**概念到实操**系统讲一遍 Linux 磁盘管理：看懂分区表、认识设备名、给磁盘分区、格式化、挂载，最后落地成一套完整流程。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、先搞懂基础概念

### 磁盘、分区、文件系统、挂载的关系

一个磁盘（物理硬盘），要被系统使用，要经过四步：

```
物理磁盘 → 分区 → 格式化（建文件系统）→ 挂载
   │          │           │              │
  /dev/sda   /dev/sda1   ext4/xfs      /mnt/data
```

- **分区**：把一块盘切成若干「区域」，每块当独立磁盘用
- **格式化**：在分区上建立**文件系统**（ext4、xfs 等），才能存文件
- **挂载**：把分区「接到」某个目录上，之后访问该目录就是访问该分区

> 关键认知：Linux 里**没有 Windows 的 C 盘、D 盘**。所有分区都挂载到目录树下的某个目录，看起来像一个大目录树。

### 两种分区表：MBR 和 GPT

| 特性 | MBR | GPT |
|------|-----|-----|
| 全称 | Master Boot Record | GUID Partition Table |
| 分区数量 | 最多 4 个主分区 | 最多 128 个分区 |
| 支持磁盘 | ≤ 2TB | > 2TB 无压力 |
| 启动方式 | 传统 BIOS | UEFI |
| 现状 | 老旧，逐步淘汰 | **现代标准** |

> 结论：**新磁盘一律用 GPT**。只有老机器、小于 2TB 且要兼容老 BIOS 时才考虑 MBR。

### 磁盘设备命名规则

Linux 用 `/dev/` 下的文件代表磁盘和分区：

```bash
/dev/sda        # 第一块 SATA/SAS 盘
/dev/sdb        # 第二块盘
/dev/sda1       # 第一块盘的第一个分区
/dev/sda2       # 第一块盘的第二个分区

/dev/nvme0n1    # 第一块 NVMe 固态盘
/dev/nvme0n1p1  # 它的第一个分区（注意是 p1）
```

命名规律：`sd` 开头是 SATA/SAS，`nvme` 开头是 NVMe 固态，`vd` 是虚拟化磁盘（虚拟机里常见）。

## 二、第一步：查看磁盘和分区

### lsblk：看磁盘分区树

```bash
lsblk                 # 树状显示所有磁盘和分区、挂载点
lsblk -f              # 加文件系统类型、UUID
```

```bash
# 典型输出
NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS
sda           8:0    0   100G  0 disk
├─sda1        8:1    0     1G  0 part /boot
└─sda2        8:2    0    99G  0 part /
sdb           8:16   0   200G  0 disk        ← 新加的盘，还没分区
```

- `disk` = 整块磁盘，`part` = 分区，`MOUNTPOINTS` 列是挂载点
- 上面 `sdb` 是块 200G 的新盘，还没有任何分区，正是接下来要处理的

### 其它查看命令

```bash
fdisk -l              # 列出所有磁盘和分区详情
df -h                 # 看已挂载文件系统的使用情况
blkid                 # 看分区的 UUID 和文件系统类型
```

## 三、第二步：给磁盘分区

### 方案 A：fdisk（传统，适合 MBR 和一般 GPT）

```bash
fdisk /dev/sdb        # 进入 fdisk 交互界面
```

进入后常用交互命令：

| 按键 | 作用 |
|------|------|
| `m` | 帮助菜单 |
| `p` | 打印当前分区表 |
| `n` | 新建分区 |
| `d` | 删除分区 |
| `t` | 修改分区类型 |
| `w` | **保存并退出**（写入磁盘） |
| `q` | 不保存退出 |

典型流程（建一个 GPT 主分区占满整盘）：

```bash
fdisk /dev/sdb
# g         → 创建 GPT 分区表
# n         → 新建分区，一路回车用默认（分区号 1、起始和结束默认即整盘）
# w         → 保存退出
```

> 注意：`fdisk` 里改动要按 `w` 才真正写入，`q` 直接放弃。写入后分区就生效了。

### 方案 B：parted（适合大磁盘、脚本化，支持 GPT 更好）

```bash
parted /dev/sdb mklabel gpt            # 建 GPT 分区表
parted /dev/sdb mkpart primary 1 100%  # 建一个主分区，从 1 到 100%（整盘）
parted /dev/sdb print                  # 查看结果
```

`parted` 一条命令就能搞定，适合大磁盘（>2TB 必须用它）和写脚本。

### 分区后确认

```bash
lsblk /dev/sdb
# sdb         8:16   0   200G  0 disk
# └─sdb1      8:17   0   200G  0 part        ← 分区建好了
```

## 四、第三步：格式化（建立文件系统）

分区只是「划了块地」，还要在分区上建文件系统才能存文件。用 `mkfs`：

```bash
mkfs.ext4 /dev/sdb1        # 格式化为 ext4
mkfs.xfs  /dev/sdb1        # 格式化为 xfs（CentOS 7+ 默认推荐）
```

选哪个文件系统：

| 文件系统 | 特点 | 适用 |
|---------|------|------|
| `xfs` | CentOS 7+ 默认，大文件强，支持大容量 | 服务器数据盘（推荐） |
| `ext4` | 通用、稳定、工具丰富 | 兼容性好，通用场景 |

> 服务器数据盘在 CentOS 9 上推荐 `xfs`；需要缩容等高级操作时 `ext4` 工具更成熟。

```bash
# 格式化前确认没格错盘！（sdb1 是分区，不是整盘 sdb）
mkfs.xfs -f /dev/sdb1      # -f 强制（覆盖已有文件系统）
```

## 五、第四步：挂载

### 临时挂载

```bash
mkdir -p /data             # 先建挂载点目录
mount /dev/sdb1 /data      # 把分区挂到 /data
df -h /data                # 验证
```

挂载后，往 `/data` 写文件，实际就写到了 `/dev/sdb1` 这个分区上。

### 永久挂载（开机自动挂载）

上面的 `mount` 重启后就失效。要开机自动挂载，写入 `/etc/fstab`：

```bash
# 先查分区的 UUID（比设备名稳定，重启不会变）
blkid /dev/sdb1
# /dev/sdb1: UUID="a1b2c3d4-..." TYPE="xfs"
```

编辑 `/etc/fstab`，加一行：

```bash
UUID=a1b2c3d4-...  /data  xfs  defaults  0 0
# 设备(用UUID)      挂载点  类型  选项     备份 自检
```

```bash
mount -a               # 重新读取 /etc/fstab，立即生效（不用重启）
df -h /data            # 验证
```

> `fstab` 各字段：`设备(UUID)  挂载点  文件系统类型  挂载选项  dump  fsck`。用 UUID 而非 `/dev/sdb1`，因为设备名在加盘后可能变化，UUID 永远不变。

### 卸载

```bash
umount /data           # 卸载（注意是 umount，不是 unmount）
umount -l /data        # 懒卸载，有进程占用时用
```

## 六、完整实操：一块新盘从零到可用

把整篇串成一条可照抄的命令流（假设新盘是 `/dev/sdb`，要挂到 `/data`）：

```bash
# 1. 查看新盘
lsblk

# 2. 分区（GPT + 一个整盘分区）
parted /dev/sdb mklabel gpt
parted /dev/sdb mkpart primary 1 100%

# 3. 格式化
mkfs.xfs -f /dev/sdb1

# 4. 建挂载点并临时挂载
mkdir -p /data
mount /dev/sdb1 /data

# 5. 写入 fstab 实现开机自动挂载
UUID=$(blkid -s UUID -o value /dev/sdb1)
echo "UUID=$UUID /data xfs defaults 0 0" >> /etc/fstab

# 6. 验证
mount -a && df -h /data
```

## 七、常见坑与注意事项

1. **格错盘是灾难**：格式化前务必用 `lsblk`、`blkid` 反复确认设备名，别把系统盘格了。
2. **`/dev/sdb` 是整盘，`/dev/sdb1` 是分区**：格式化、挂载针对的是**分区**，不是整盘。
3. **设备名可能变**：加硬盘后 `sda` 可能变 `sdb`。fstab 里用 **UUID** 最稳。
4. **挂载点目录要存在**：`mount` 前先 `mkdir`。
5. **`umount` 拼写**：是 `umount`，少一个 n，很多人栽在这。
6. **数据盘已用别乱分区**：给已有数据的盘重新分区会清空数据，先备份。

## 八、小结

- 四步流程：**分区 → 格式化 → 挂载**（+ fstab 实现永久挂载）
- 分区表用 **GPT**（现代标准），老机器才用 MBR
- 查看用 `lsblk`，分区用 `fdisk` 或 `parted`（大磁盘用后者）
- 格式化用 `mkfs.xfs` / `mkfs.ext4`，CentOS 推荐 xfs
- 挂载用 `mount`，永久挂载写 `/etc/fstab`（用 UUID）
- 动磁盘前**反复确认设备名**，格错盘是灾难
