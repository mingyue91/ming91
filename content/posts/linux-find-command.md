---
title: "find 命令详解：查找文件的完整指南"
description: "从零掌握 find：按名称/类型/大小/时间/权限查找文件、全部参数、条件组合、-exec 对结果执行操作，附实战场景"
date: 2026-12-29T00:00:00+08:00
slug: linux-find-command
categories: ["Linux"]
tags: ["linux", "find", "查找文件", "文件管理", "命令详解"]
draft: false
docs:
  - title: "find(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/find.1.html"
    desc: "find 命令的官方 man 手册页"
  - title: "GNU findutils · find"
    url: "https://www.gnu.org/software/findutils/manual/find.html"
    desc: "GNU findutils 官方手册中 find 的完整说明"
series: ["Linux文件与目录操作"]
series_weight: 10

---

`find` 是 Linux 里**最强力的文件查找工具**——按名称、类型、大小、时间、权限等几乎任意条件定位文件，还能对找到的结果执行操作。它是 `ls`（只能列一个目录）的强力进阶版，能递归搜索整个目录树。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
find 路径 条件
```

最简单的两个例子：

```bash
find /etc -name "*.conf"        # 在 /etc 下找所有 .conf 结尾的文件
find / -name "nginx"            # 全盘找名为 nginx 的文件
```

> 注意：`find` 默认**递归**搜索（会进所有子目录），这跟 `ls` 不一样。不加路径默认搜当前目录 `.`。

## 二、最常用条件（测试项）

find 的「条件」叫**测试（test）**，按用途分类：

### 按名称

| 条件 | 含义 |
|------|------|
| `-name "模式"` | 按文件名匹配（区分大小写） |
| `-iname "模式"` | 同上，忽略大小写 |

```bash
find . -name "*.log"          # 找所有 .log 文件
find . -iname "*.JPG"         # 忽略大小写，jpg/JPG 都能匹配
```

> `-name` 支持通配符 `*`（任意字符）、`?`（单个字符）、`[abc]`（字符集），但要用**引号**包起来，防止被 Shell 先展开。

### 按类型

```bash
find . -type f                # 只找普通文件
find . -type d                # 只找目录
find . -type l                # 只找符号链接
```

`-type` 常用值：`f` 文件、`d` 目录、`l` 符号链接、`b` 块设备、`c` 字符设备、`s` 套接字、`p` 管道。

### 按大小

```bash
find . -size +100M            # 大于 100M 的文件
find . -size -1k              # 小于 1K 的文件
find . -size +1G -size -5G    # 1G 到 5G 之间
```

单位：`c` 字节、`k` KB、`M` MB、`G` GB。`+` 表示大于、`-` 表示小于、不加表示精确等于。

### 按时间

```bash
find . -mtime -7              # 7 天内修改过的文件
find . -mtime +30             # 30 天前修改过的文件
find . -mmin -60              # 60 分钟内修改过的文件
```

| 条件 | 含义 |
|------|------|
| `-mtime N` | 修改时间（按天，`+N` 超过、`-N` 以内） |
| `-mmin N` | 修改时间（按分钟） |
| `-atime N` | 访问时间（按天） |
| `-ctime N` | 状态改变时间（按天） |
| `-newer 文件` | 比某文件更新的文件 |

### 按权限 / 属主

```bash
find . -perm 777             # 权限恰好是 777 的
find . -user alice           # 属主是 alice 的
find . -group dev            # 属组是 dev 的
```

### 按文件为空

```bash
find . -empty                # 找空文件或空目录
find . -type f -empty        # 只找空文件
```

## 三、逻辑组合：多个条件

用 `-a`（与，默认）、`-o`（或）、`!`（非）组合条件：

```bash
find . -name "*.log" -a -size +10M      # 名字是 .log 且大于 10M
find . -name "*.txt" -o -name "*.md"    # .txt 或 .md
find . ! -name "*.log"                  # 非 .log 的所有文件
find . -name "*.log" -size +10M -a ! -path "*/node_modules/*"   # 排除某目录
```

> `-a` 是默认，`find . -name "*.log" -size +10M` 就自动是「与」的关系，不用显式写 `-a`。

## 四、`-exec`：对找到的结果执行操作

这是 find 最强大的地方——**找到之后直接对结果做点什么**（删除、复制、改权限等）：

```bash
# 语法：find ... -exec 命令 {} \;
find . -name "*.tmp" -exec rm {} \;          # 删除所有 .tmp 文件
find . -name "*.log" -exec chmod 644 {} \;   # 给所有 .log 改权限
```

- `{}` 是**占位符**，代表找到的每个文件。
- `\;` 是结束符（`;` 要转义），表示命令到此结束。

**批量处理用 `+` 结尾**（一次传多个文件，更高效）：

```bash
find . -name "*.log" -exec rm {} +          # 一次性删，比 \; 快
```

### 删除的更安全写法：`-delete`

```bash
find . -name "*.tmp" -delete                # 等价于 -exec rm，但更简洁
```

> ⚠️ 删除前一定要**先不带 `-exec`/`-delete` 跑一遍**，确认列出的就是要删的，再加删除动作。find + rm 是「批量误删」的高发区。

## 五、其它常用选项

| 选项 | 含义 |
|------|------|
| `-maxdepth N` | 限制搜索深度（`-maxdepth 1` 只搜当前层） |
| `-mindepth N` | 从第 N 层开始搜 |
| `-print` | 输出结果（默认就有，一般不用写） |
| `-print0` | 输出用 NUL 分隔（配合 `xargs -0` 处理含空格文件名） |

```bash
find . -maxdepth 1 -type d        # 只看当前目录下的一级子目录
find . -name "*.txt" -print0 | xargs -0 rm    # 安全处理含空格的文件名
```

## 六、实战场景

**1. 清理 30 天前的日志**

```bash
find /var/log -name "*.log" -mtime +30 -delete
```

**2. 找出大文件（磁盘满了排查）**

```bash
find / -type f -size +1G -exec ls -lh {} \; 2>/dev/null
```

**3. 批量删除空目录**

```bash
find . -type d -empty -delete
```

**4. 找出属于某用户的所有文件**

```bash
find /home -user alice
```

**5. 查找最近 1 小时改动的文件（查「刚才动了什么」）**

```bash
find / -mmin -60 -type f 2>/dev/null
```

## 七、小结

- `find 路径 条件`，默认递归搜索。
- 条件：`-name`/`-iname` 名称、`-type` 类型、`-size` 大小、`-mtime`/`-mmin` 时间、`-perm`/`-user` 权限属主。
- 组合：`-a`（与，默认）、`-o`（或）、`!`（非）。
- 执行：`-exec 命令 {} \;` 或 `{} +`，删除用 `-delete`。
- **删除前先不带动作跑一遍确认**，find + rm 是批量误删高发区。
