---
title: "date 命令详解：查看与设置日期时间"
description: "从零掌握 date 命令：查看当前时间、格式化输出、设置系统时间、时间戳转换，以及全部参数与格式符号"
date: 2026-12-21T00:00:00+08:00
slug: linux-date-command
categories: ["Linux"]
tags: ["linux", "date", "命令详解", "系统管理"]
draft: false
docs:
  - title: "date(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/date.1.html"
    desc: "date 命令的官方 man 手册页"
  - title: "GNU coreutils · date"
    url: "https://www.gnu.org/software/coreutils/manual/coreutils.html#date-invocation"
    desc: "GNU coreutils 官方手册中 date 的章节说明"
series: ["Linux系统与进程"]
series_weight: 3

---

`date` 查看或设置系统的**日期和时间**。最常用的是自定义格式输出时间——脚本里生成时间戳、日志文件名都靠它。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9、SSH 远程操作。

## 一、基础用法

```bash
date                 # 查看当前日期时间（默认格式）
date +格式           # 自定义格式输出
```

```bash
date
# Mon Dec 21 14:16:00 CST 2026
```

## 二、全部参数

| 参数 | 含义 |
|------|------|
| `-d STRING` / `--date=STRING` | 显示指定时间（而非当前时间） |
| `-s STRING` / `--set=STRING` | 设置系统时间（需 root） |
| `-u` / `--utc` / `--universal` | 显示 UTC 时间（而非本地时间） |
| `-r FILE` / `--reference=FILE` | 显示某个文件的最后修改时间 |
| `-R` / `--rfc-email` | 输出 RFC 5322 格式（邮件头部时间） |
| `-I[FMT]` / `--iso-8601[=FMT]` | 输出 ISO 8601 格式 |
| `--help` | 显示帮助 |
| `--version` | 显示版本 |

## 三、格式化输出（核心）

`date` 的精髓在 `+` 后面的格式串。常用格式符号：

| 符号 | 含义 | 示例 |
|------|------|------|
| `%Y` | 四位年份 | 2026 |
| `%y` | 两位年份 | 26 |
| `%m` | 月份（01-12） | 12 |
| `%d` | 日期（01-31） | 21 |
| `%H` | 小时（00-23） | 14 |
| `%M` | 分钟 | 16 |
| `%S` | 秒 | 00 |
| `%F` | 完整日期 `%Y-%m-%d` | 2026-12-21 |
| `%T` | 完整时间 `%H:%M:%S` | 14:16:00 |
| `%s` | Unix 时间戳（秒） | 176... |
| `%j` | 一年中的第几天 | 355 |
| `%u` | 星期几（1-7） | 1 |
| `%A` | 星期全名 | Monday |
| `%a` | 星期缩写 | Mon |
| `%B` | 月份全名 | December |
| `%Z` | 时区 | CST |

```bash
date +%F              # 2026-12-21
date +%T              # 14:16:00
date +%Y-%m-%d        # 2026-12-21（等价 %F）
date +%H:%M:%S        # 14:16:00（等价 %T）
date +%s              # Unix 时间戳
```

格式串里可以自由加普通字符：

```bash
date +"%Y年%m月%d日 %H:%M:%S"       # 2026年12月21日 14:16:00
date +"今天星期%u"                    # 今天星期1
```

### 实战：脚本里的时间戳

```bash
# 生成日志文件名：app-2026-12-21.log
echo "app-$(date +%F).log"

# 备份文件加时间戳：backup_20261221_141600.tar.gz
tar -czf "backup_$(date +%Y%m%d_%H%M%S).tar.gz" /data
```

## 四、核心参数详解

### `-d`：显示指定时间（做时间计算）

`-d` 不只是「指定时间」，还能做**时间加减运算**，非常强大：

```bash
date -d "2026-01-01" +%F          # 指定日期：2026-01-01
date -d "yesterday" +%F           # 昨天
date -d "tomorrow" +%F            # 明天
date -d "2 days ago" +%F          # 2 天前
date -d "next monday" +%F         # 下周一
date -d "1 hour ago" +%T          # 1 小时前
```

### `-s`：设置系统时间（需 root）

```bash
sudo date -s "2026-12-21 14:30:00"     # 手动设置时间
```

> 注意：CentOS 9 默认用 `chronyd` 自动同步时间，一般**不需要**手动设置。手动设时间要谨慎，会影响日志、证书校验等。

### `-u`：看 UTC 时间

```bash
date -u +%T          # UTC 时间
date +%T             # 本地时间（CST，比 UTC 快 8 小时）
```

### `-r`：看文件的修改时间

```bash
date -r /etc/hostname +%F     # 该文件最后修改日期
```

## 五、时间戳转换

Unix 时间戳（`%s`）和日期互转，脚本里很常用：

```bash
date +%s                        # 当前时间戳
date -d @1766312160 +"%F %T"    # 时间戳转日期（@ 开头）
```

## 六、小结

- `date` 看时间，`date +格式` 自定义输出，`%F` 日期、`%T` 时间、`%s` 时间戳
- `-d` 做时间运算（昨天/明天/N 天前），`-u` 看 UTC，`-r` 看文件时间
- 脚本里生成时间戳文件名：`$(date +%Y%m%d_%H%M%S)`
- 设置时间用 `-s`（需 root），但一般由 chrony 自动同步，别乱改
