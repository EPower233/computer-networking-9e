# Wireshark 实验——HTTP 与 DNS

原版第 245 页 · [English](../en/net-2-extra-245-0.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-2-extra-245-0.html)

<a id="b0"></a>

在实验 <span style="border-bottom:1px dotted currentColor" data-gap="245-1">1</span> 中初步熟悉了 Wireshark 分组嗅探器后，我们现在可以用 Wireshark 研究实际运行中的协议了。本实验将探索 HTTP 协议的几个方面，包括基本的 GET 请求与回答交互、HTTP 报文格式、大型 HTML 文件的获取、内嵌 URL 的 HTML 文件的获取、持久连接和非持久连接，以及 HTTP 身份鉴别和安全性。

<a id="b1"></a>

与所有 Wireshark 实验一样，本实验的完整说明可在本书网站 www.pearsonhighered.com/cs-resources 查阅。
