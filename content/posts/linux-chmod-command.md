---
title: "chmod 命令详解：修改文件权限"
description: "从零掌握 chmod 命令：理解 rwx 权限、符号模式与数字模式、递归修改，以及 -R -v -c 等全部参数"
date: 2026-12-19T00:00:00+08:00
slug: linux-chmod-command
categories: ["Linux"]
tags: ["linux", "chmod", "命令详解", "权限管理"]
draft: false
docs:
  - title: "chmod(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/chmod.1.html"
    desc: "chmod 命令的官方 man 手册页"
  - title: "GNU coreutils · chmod"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#chmod-invocation"
    desc: "GNU coreutils 官方手册中 chmod 的章节说明"
series: ["Linux用户与权限"]
series_weight: 11

---

`chmod`（change mode）用来修改文件或目录的**权限**。Linux 的权限体系是安全的基础，`chmod` 是入门必学、也最常用错的命令之一。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、先搞懂权限模型

用 `ls -l` 看一个文件，最前面那串字符就是权限：

```bash
ls -l script.sh
# -rwxr-xr-x 1 root root 0 Dec 19 12:00 script.sh
#  └─┬─┘└─┬─┘└─┬─┘
#    │    │    └─ 其他用户权限 r-x
#    │    └────── 属主所在组权限 r-x
#    └─────────── 属主（owner）权限 rwx
```

这串 `rwxr-xr-x` 分成三段，每段三个字符：

| 字符 | 含义 |
|------|------|
| `r` | 读（read） |
| `w` | 写（write） |
| `x` | 执行（execute） |
| `-` | 无此权限 |

三段分别对应三类人：

| 段 | 代表 | 说明 |
|----|------|------|
| 第一段 `rwx` | owner（属主） | 文件的主人 |
| 第二段 `r-x` | group（属组） | 和文件同组的人 |
| 第三段 `r-x` | others（其他人） | 除上面两类外所有人 |

**目录的权限含义和文件不同**（容易搞混）：

| 权限 | 对文件 | 对目录 |
|------|--------|--------|
| `r` | 能读内容 | 能列出目录里的文件名（`ls`） |
| `w` | 能改内容 | 能在目录里增删文件 |
| `x` | 能运行 | 能进入目录（`cd`） |

> 关键坑：目录要有 `x` 权限才能 `cd` 进去。很多人把目录设成 `666`，结果自己都进不去了。

## 二、基础用法

chmod 有两种写法：**符号模式**（字母）和**数字模式**（三位数）。

### 符号模式

```bash
chmod [ugoa][+-=][rwx] 文件
```

- `u`=属主，`g`=属组，`o`=其他人，`a`=全部（默认就是 a）
- `+`=加权限，`-`=减权限，`=`=设为指定权限

```bash
chmod u+x script.sh        # 给属主加执行权限
chmod g-w file.txt         # 去掉属组的写权限
chmod o= file.txt          # 其他人清空所有权限
chmod a+r file.txt         # 所有人加读权限
chmod +x script.sh         # 等价 a+x，所有人加执行权限
```

### 数字模式（最常用）

用三位数字分别表示 u/g/o 的权限，每位的值：

| 权限 | 数值 |
|------|------|
| r（读） | 4 |
| w（写） | 2 |
| x（执行） | 1 |

三者相加：`7`=rwx，`6`=rw-，`5`=r-x，`4`=r--，`0`=无权限。

```bash
chmod 755 script.sh    # rwxr-xr-x：属主全权限，其它人只读+执行
chmod 644 file.txt     # rw-r--r--：属主可读写，其它人只读
chmod 700 secret.sh    # rwx------：只有属主能访问
chmod 600 key.pem      # rw-------：只有属主能读写（SSH 私钥常用）
```

常见组合速记：

| 数字 | 权限 | 典型用途 |
|------|------|----------|
| `755` | rwxr-xr-x | 可执行脚本、目录 |
| `644` | rw-r--r-- | 普通文件 |
| `700` | rwx------ | 私密脚本/目录 |
| `600` | rw------- | 密钥、敏感配置 |
| `777` | rwxrwxrwx | 完全开放（**慎用**） |

## 三、全部参数

| 参数 | 含义 |
|------|------|
| `-R` / `--recursive` | 递归修改目录及其所有子目录、文件 |
| `-c` / `--changes` | 只在权限**实际改变**时报告 |
| `-v` / `--verbose` | 显示每个文件的处理结果 |
| `-f` / `--silent` / `--quiet` | 不显示错误信息（静默） |
| `--reference=RFILE` | 把权限设成和 RFILE 文件一样 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 四、核心参数详解

### `-R`：递归修改

对目录加 `-R`，会连里面所有子目录、文件一起改：

```bash
chmod -R 755 project/       # 把整个 project 目录树都设为 755
```

> 注意：`chmod -R` 会把目录和文件**统一**设成同一个权限。但文件通常不该有执行权限、目录通常该有。更精细的做法是分开处理，或用 `find`：
> ```bash
> find project -type d -exec chmod 755 {} \;   # 目录 755
> find project -type f -exec chmod 644 {} \;   # 文件 644
> ```

### `-c` / `-v`：查看改了什么

```bash
chmod -c 644 file.txt     # 权限变了才提示
# mode of 'file.txt' changed from 755 (rwxr-xr-x) to 644 (rw-r--r--)

chmod -v 755 script.sh    # 每个文件都提示
```

### `--reference`：抄别的文件的权限

让目标文件和参考文件权限一致：

```bash
chmod --reference=good.txt new.txt   # new.txt 权限变得和 good.txt 一样
```

## 五、实战

```bash
# 1. 写了个脚本，加执行权限再运行
vi backup.sh
chmod +x backup.sh
./backup.sh

# 2. 部署网站，目录 755、文件 644
chmod -R 755 /var/www/html/
find /var/www/html -type f -exec chmod 644 {} \;

# 3. 保护 SSH 私钥
chmod 600 ~/.ssh/id_rsa

# 4. 开放一个共享目录
chmod 777 /data/share/
```

## 六、小结

- `chmod` 改权限，符号模式（`u+x`）直观，数字模式（`755`）简洁
- 权限分 owner/group/others 三段，各含 r/w/x；目录的 r/w/x 含义与文件不同
- `-R` 递归修改（注意目录文件最好分开设），`-c`/`-v` 看结果
- 常用：脚本 755、文件 644、密钥 600、私有 700
