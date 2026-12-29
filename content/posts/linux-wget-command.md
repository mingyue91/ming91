---
title: "wget 命令详解：下载文件的完整指南"
description: "从零掌握 wget：下载文件、全部参数、断点续传、后台下载、递归下载整站，附 wget 与 curl 的区别"
date: 2026-12-29T00:00:00+08:00
slug: linux-wget-command
categories: ["Linux"]
tags: ["linux", "wget", "网络", "下载", "命令详解"]
draft: false
docs:
  - title: "wget(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/wget.1.html"
    desc: "wget 命令的官方 man 手册页"
  - title: "GNU wget 手册"
    url: "https://www.gnu.org/software/wget/manual/wget.html"
    desc: "GNU wget 官方完整说明"
series: ["Linux网络与远程"]
series_weight: 5

---

`wget` 是**专注于下载文件**的命令行工具——下载单个文件、批量下载、断点续传、后台下载、甚至递归抓取整个网站。和 `curl` 相比，它更「专」于下载这件事。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
wget 网址
```

```bash
wget https://nginx.org/download/nginx-1.24.0.tar.gz
```

和 `curl` 的关键区别：**`wget` 默认就把文件下载到当前目录**（用网址里的文件名），不用加参数。

## 二、全部参数（按用途）

### 下载控制

| 参数 | 含义 |
|------|------|
| `-O FILE` / `--output-document` | 保存为指定文件名（`-O -` 输出到终端） |
| `-c` / `--continue` | 断点续传（接着上次没下完的继续） |
| `-t N` / `--tries` | 重试次数（`-t 0` 无限重试） |
| `-P DIR` / `--directory-prefix` | 保存到指定目录 |
| `-N` / `--timestamping` | 只下载比本地新的文件 |
| `-nc` / `--no-clobber` | 已存在则不覆盖 |

### 后台与静默

| 参数 | 含义 |
|------|------|
| `-b` / `--background` | 后台下载 |
| `-q` / `--quiet` | 静默模式（不显示进度） |
| `-nv` / `--no-verbose` | 简洁输出（少打印） |

### 递归与镜像

| 参数 | 含义 |
|------|------|
| `-r` / `--recursive` | 递归下载（抓整站） |
| `-l N` / `--level` | 递归深度 |
| `-p` / `--page-requisites` | 下载页面依赖的资源（图片、CSS） |
| `-k` / `--convert-links` | 把链接改成本地相对路径 |
| `-np` / `--no-parent` | 不往上级目录爬 |
| `-A LIST` / `--accept` | 只下载指定扩展名（如 `-A jpg,png`） |
| `-R LIST` / `--reject` | 排除指定扩展名 |

### 其它

| 参数 | 含义 |
|------|------|
| `--limit-rate=RATE` | 限速（如 `--limit-rate=1m`） |
| `--user=U` / `--password=P` | FTP/HTTP 认证 |
| `--timeout=N` | 超时秒数 |
| `--no-check-certificate` | 跳过 HTTPS 证书校验 |
| `--help` / `--version` | 帮助 / 版本 |

## 三、常用场景

**1. 断点续传（大文件下载必备）**

```bash
wget -c https://example.com/bigfile.iso      # 中断后重新执行，接着下
```

**2. 后台下载**

```bash
wget -b https://example.com/bigfile.iso      # 后台下载，输出到 wget-log
tail -f wget-log                             # 看进度
```

**3. 保存为指定文件名**

```bash
wget -O my.tar.gz https://example.com/xxx.tar.gz
```

**4. 限速下载（不占满带宽）**

```bash
wget --limit-rate=1m https://example.com/bigfile.iso
```

**5. 递归镜像一个网站**

```bash
wget -r -l 2 -p -k -np https://example.com/docs/    # 抓 2 层深度，含资源，改本地链接
```

> 镜像网站要谨慎：不加 `-np` 可能爬到整个域名的上层，加 `--limit-rate` 避免给目标服务器造成压力。只抓自己需要的内容。

## 四、wget 和 curl 的区别

| | `wget` | `curl` |
|--|--------|--------|
| 定位 | 专注下载 | 发送请求的瑞士军刀 |
| 默认行为 | 直接下载存文件 | 输出到终端 |
| 断点续传 | ✅ `-c` | 需 `-C -` 手动 |
| 递归下载 | ✅ `-r` | ❌ 不支持 |
| 调 API/发请求 | ❌ 不便 | ✅ 强大 |

一句话：**下载文件（尤其大文件、批量、断点续传、镜像网站）用 wget；调接口、发各种 HTTP 请求用 curl。**

## 五、小结

- `wget 网址` 直接下载到当前目录，`-O` 指定文件名。
- 大文件用 `-c` 断点续传、`-b` 后台下载、`--limit-rate` 限速。
- `-r` 递归下载整站，配合 `-l` 深度、`-p` 资源、`-k` 改链接、`-np` 不爬上级。
- 下载用 wget，调接口用 curl。
