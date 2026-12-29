---
title: "curl 命令详解：发送 HTTP 请求的完整指南"
description: "从零掌握 curl：下载、发送 GET/POST 请求、全部参数、调试 API、上传下载，附 curl 与 wget 的区别"
date: 2026-12-29T00:00:00+08:00
slug: linux-curl-command
categories: ["Linux"]
tags: ["linux", "curl", "网络", "http", "命令详解"]
draft: false
docs:
  - title: "curl(1) 手册页"
    url: "https://man7.org/linux/man-pages/man1/curl.1.html"
    desc: "curl 命令的官方 man 手册页"
  - title: "curl 官方文档"
    url: "https://curl.se/docs/manpage.html"
    desc: "curl 官方完整参数说明"
series: ["Linux网络与远程"]
series_weight: 4

---

`curl` 是**用命令行发送 HTTP 请求**的瑞士军刀——下载文件、调 API、发 POST、带 Header、测试接口，几乎无所不能。它是后端开发、运维、调试接口最常用的命令之一。

> 本文延续《[Linux 零基础入门]({{< ref "linux-beginner-guide" >}})》的环境约定：CentOS 9。

## 一、最基础的用法

```bash
curl 网址
```

```bash
curl https://baidu.com          # 把网页源码打印到终端
curl https://api.github.com     # 调 API，返回 JSON
```

默认 `curl` 把内容**输出到终端**（不存文件），加 `-o` 才存文件。

## 二、下载文件

```bash
curl -o 文件名 网址             # 下载并保存为指定文件名
curl -O 网址                    # 下载并用网址里的文件名保存
curl -L 网址                    # 跟随重定向（-L 很重要，很多网址会跳转）
```

```bash
curl -o nginx.tar.gz https://nginx.org/download/nginx-1.24.0.tar.gz
curl -LO https://github.com/xxx/repo/releases/download/v1.0/app.tar.gz   # 跟随跳转 + 保留原文件名
```

> `-L`（follow redirects）经常必需——GitHub 下载、短链接都会 302 跳转，不加 `-L` 可能只下到个空壳。

## 三、全部参数（按用途）

### 请求相关

| 参数 | 含义 |
|------|------|
| `-X METHOD` / `--request` | 指定请求方法（GET/POST/PUT/DELETE 等） |
| `-d DATA` / `--data` | 发送 POST 数据（自动变 POST） |
| `-H "Header"` / `--header` | 添加请求头 |
| `-A UA` / `--user-agent` | 指定 User-Agent |
| `-u user:pass` / `--user` | HTTP 基本认证 |
| `-e URL` / `--referer` | 指定 Referer |
| `-b COOKIE` / `--cookie` | 发送 Cookie |

### 输出相关

| 参数 | 含义 |
|------|------|
| `-o FILE` / `--output` | 输出到文件 |
| `-O` / `--remote-name` | 用远程文件名保存 |
| `-s` / `--silent` | 静默模式（不显示进度条） |
| `-S` / `--show-error` | 出错时显示错误（配合 `-s`） |
| `-i` / `--include` | 显示响应头 |
| `-I` / `--head` | 只请求响应头（HEAD 请求） |
| `-w FORMAT` / `--write-out` | 输出自定义信息（状态码等） |

### 其它

| 参数 | 含义 |
|------|------|
| `-L` / `--location` | 跟随重定向 |
| `-v` / `--verbose` | 显示详细过程（调试用） |
| `-k` / `--insecure` | 跳过 HTTPS 证书校验（自签名证书用） |
| `-F` / `--form` | 上传表单/文件（multipart） |
| `-T FILE` / `--upload-file` | 上传文件 |
| `--connect-timeout N` | 连接超时秒数 |
| `-m N` / `--max-time` | 整体超时秒数 |
| `--retry N` | 失败重试次数 |
| `--help` / `--version` | 帮助 / 版本 |

## 四、调 API 的常用姿势

**1. 发 GET 请求**

```bash
curl https://api.example.com/users          # 基础 GET
curl -H "Authorization: Bearer xxx" https://api.example.com/users   # 带认证头
```

**2. 发 POST 请求（JSON）**

```bash
curl -X POST https://api.example.com/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"123456"}'
```

**3. 看响应头和状态码**

```bash
curl -i https://api.example.com          # 响应头 + 响应体
curl -I https://baidu.com                # 只看响应头
curl -s -o /dev/null -w "%{http_code}" https://baidu.com   # 只看状态码（200/404...）
```

> `-w "%{http_code}"` 非常实用——脚本里判断接口是否正常，就靠它拿状态码。

**4. 调试（看完整交互过程）**

```bash
curl -v https://api.example.com          # 显示请求/响应的完整细节
```

## 五、上传文件

```bash
curl -F "file=@./test.png" https://upload.example.com/upload    # 上传文件
curl -F "file=@./test.png;type=image/png" https://...           # 指定类型
```

## 六、curl 和 wget 的区别

| | `curl` | `wget` |
|--|--------|--------|
| 定位 | 发送请求的瑞士军刀（调 API、发请求） | 专注下载文件 |
| 下载 | 要 `-o` 才存文件 | 默认就下载存文件 |
| 递归下载 | ❌ 不支持 | ✅ `-r` 能抓整个站点 |
| 协议 | 支持极多（HTTP/HTTPS/FTP/...） | 主要是 HTTP/HTTPS/FTP |
| 调试 API | ✅ 强大 | ❌ 不便 |

一句话：**调接口、发请求用 `curl`；批量下载文件、镜像网站用 `wget`。**

## 七、小结

- `curl 网址` 输出到终端，`-o` 存文件、`-O` 用原名、`-L` 跟随重定向。
- 发请求：`-X` 方法、`-d` 数据、`-H` 头、`-u` 认证、`-b` Cookie。
- 看响应：`-i` 带头、`-I` 只要头、`-w "%{http_code}"` 只要状态码、`-v` 调试。
- 上传：`-F "file=@路径"`。
- 调接口用 curl，批量下载用 wget。
