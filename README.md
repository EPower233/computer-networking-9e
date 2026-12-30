# 计算机网络：自顶向下方法（原书第 9 版）

[在线阅读](https://epower233.github.io/computer-networking-9e/) · [版本说明与校对记录](https://epower233.github.io/computer-networking-9e/proof/index.html) · [无脚本版目录](https://epower233.github.io/computer-networking-9e/书库/静态/index.html) · [Markdown 文稿](./public/书库/文稿/目录.md) · [EPower 的计算机书架](https://github.com/EPower233/EPower-Books)

James F. Kurose、Keith W. Ross 著。中文依据英文第 9 版新译，参校中文第 8 版。全书 8 章，目录中的 215 个编号小节均有对应正文。作者对本版内容的说明见[前言](https://epower233.github.io/computer-networking-9e/read/net-preface.html)和[致谢](https://epower233.github.io/computer-networking-9e/read/net-acknowledgments.html)。

从 [6.7 一次网页请求的全过程](https://epower233.github.io/computer-networking-9e/read/net-6-7.html)回顾各层如何协作，或分别查阅 [2.2 万维网与 HTTP](https://epower233.github.io/computer-networking-9e/read/net-2-2.html)、[3.5.1 TCP 连接](https://epower233.github.io/computer-networking-9e/read/net-3-5.html#b1)和[图 3.27 发送缓冲区与接收缓冲区](https://epower233.github.io/computer-networking-9e/read/net-3-5.html#b15)。

## 缺文与校补

英文底本止于第 911 页的 [IPsec 实验](https://epower233.github.io/computer-networking-9e/read/net-8-extra-911-9.html)。[原书目录](https://epower233.github.io/computer-networking-9e/read/net-contents.html)所列的各章作业、第 1 章 Wireshark 实验、第 2 章套接字编程作业、部分访谈和参考文献没有独立正文。

- 共记录 4,266 处空缺。其中 3,653 处依据本版上下文或中文第 8 版校补，另有 10 处确认为表格留空。详见[校补与留空记录](https://epower233.github.io/computer-networking-9e/proof/fixed-1.html)。
- [603 处待核空缺](https://epower233.github.io/computer-networking-9e/proof/missing-1.html)仍用 `[…]` 标出。校补文字及公式可能与英文印本有出入。展开正文中的“校勘依据”可查看对应说明。
- 另有 [56 条原书校注](https://epower233.github.io/computer-networking-9e/proof/notes-1.html)、[216 条版本参校记录](https://epower233.github.io/computer-networking-9e/proof/compare-1.html)和 [24 处保留英文的段落](https://epower233.github.io/computer-networking-9e/proof/kept-1.html)。页码从底本第 1 页算起。译文和推导尚未逐项复核。

## 阅读与检索

有两种语言的章节可选“中文”“English”或“中英对照”。对照时，宽屏左右并排，窄屏上下排列，两种语言随页面一起滚动。

按 `Ctrl+K`、`⌘K` 或 `/` 搜索全书。打开 **Aa** 可调字号、行距和纸色，也可打开“单页与打印版”。用“书签与笔记”标记段落，回到首页可继续阅读。进度、书签和笔记保存在当前浏览器。

## 本地预览

在仓库根目录使用 Node.js 22，以下命令适用于 Bash。

```sh
npm ci
export PAGES_BASE_PATH=/computer-networking-9e/
npm run build
npm run preview
```

打开终端显示的预览地址。若从网站根路径提供内容，将 `PAGES_BASE_PATH` 设为 `/`。
