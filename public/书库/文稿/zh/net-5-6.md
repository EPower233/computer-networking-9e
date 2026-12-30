# 5.6 ICMP——网际控制报文协议

原版第 545–547 页 · [English](../en/net-5-6.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-5-6.html)

参校 · 中文第 8 版第 296 页 · 5.6 ICMP

<a id="b0"></a>

主机和路由器使用 \[RFC 792\] 规定的网际控制报文协议（ICMP）相互传递网络层信息。ICMP 最典型的用途是报告差错。例如，在进行 HTTP 会话时，你可能遇到过“目的网络不可达”之类的错误消息。这条消息就源于 ICMP。在某个时刻，一台 IP 路由器无法找到通往你的 HTTP 请求中指定的主机的路径，于是它创建了一条 ICMP 报文并发送给你的主机，指明发生了这一差错。

<a id="b1"></a>

ICMP 常被视为 IP 的一部分，但从体系结构上看，它位于紧邻 IP 的上方，因为 ICMP 报文承载在 IP 数据报中。也就是说，ICMP 报文和 TCP 或 UDP 报文段一样，都是作为 IP 的有效载荷传送的。同样，主机收到一个指明上层协议为 ICMP（上层协议号为 <span style="border-bottom:1px dotted currentColor" data-gap="545-1">1</span>）的 IP 数据报时，就会将数据报的内容分解给 ICMP，正如它会将相应数据报的内容分解给 TCP 或 UDP 一样。

> 中文第 8 版第 297 页　（仅供参校）第 8 版在这里列出的 ICMP 协议号为 1，随后说明差错报文带回原 IP 数据报的首部和其后的前 8 字节。

<a id="b2"></a>

ICMP 报文中有类型和代码两个字段，还包含引发这条 ICMP 报文的原 IP 数据报的首部和开头的 <span style="border-bottom:1px dotted currentColor" data-gap="545-2">8 个字节</span>（以便发送方确定是哪一个数据报引起了差错）。[图 5.19](net-5-6.md#b4) 列出了部分 ICMP 报文类型。注意，ICMP 报文的用途并不限于指示差错情况。

<a id="b4"></a>

| ICMP 类型 | 代码 | 说明 |
| --- | --- | --- |
| 0 | 0 | 回显回答（响应 ping） |
| 3 | 0 | 目的网络不可达 |
| 3 | 1 | 目的主机不可达 |
| 3 | 2 | 目的协议不可达 |
| 3 | 3 | 目的端口不可达 |
| 3 | 6 | 目的网络未知 |
| 3 | 7 | 目的主机未知 |
| 4 | 0 | 源抑制（拥塞控制） |
| 8 | 0 | 回显请求 |
| 9 | 0 | 路由器通告 |
| 10 | 0 | 路由器发现 |
| 11 | 0 | TTL 到期 |
| 12 | 0 | IP 首部有误 |

<a id="b3"></a>

[图 5.19](net-5-6.md#b4)： ICMP 报文类型

<a id="b5"></a>

大家熟悉的 ping 程序向指定主机发送一条类型为 <span style="border-bottom:1px dotted currentColor" data-gap="546-1">8</span>、代码为 <span style="border-bottom:1px dotted currentColor" data-gap="546-2">0</span> 的 ICMP 报文。目的主机看到这个回显请求后，就发回一条类型为 <span style="border-bottom:1px dotted currentColor" data-gap="546-3">0</span>、代码为 <span style="border-bottom:1px dotted currentColor" data-gap="546-4">0</span> 的 ICMP 回显回答。大多数 TCP/IP 实现都直接在操作系统中支持 ping 服务器，也就是说，服务器并非一个独立进程。\[Stevens 1990\] 的第 11 章给出了 ping 客户端程序的源代码。注意，客户端程序必须能够指示操作系统生成类型为 <span style="border-bottom:1px dotted currentColor" data-gap="546-5">8</span>、代码为 <span style="border-bottom:1px dotted currentColor" data-gap="546-6">0</span> 的 ICMP 报文。

<a id="b6"></a>

在 [第 1 章](net-1.md) 中，我们介绍过 Traceroute 程序，它能让我们跟踪从一台主机到世界上其他任意一台主机的路由。有趣的是，Traceroute 是用 ICMP 报文实现的。为了确定从源到目的地之间各台路由器的名称和地址，源主机上的 Traceroute 向目的地发送一系列普通的 IP 数据报。每个数据报都携带一个 UDP 报文段，其 UDP 端口号选用一个几乎不可能有人使用的值。第一个数据报的 TTL 为 <span style="border-bottom:1px dotted currentColor" data-gap="546-7">1</span>，第二个为 <span style="border-bottom:1px dotted currentColor" data-gap="546-8">2</span>，第三个为 <span style="border-bottom:1px dotted currentColor" data-gap="546-9">3</span>，依此类推。源主机还为每个数据报分别启动定时器。当第 <span style="border-bottom:1px dotted currentColor" data-gap="546-10"><em>n</em></span> 个数据报到达第 <span style="border-bottom:1px dotted currentColor" data-gap="546-11"><em>n</em></span> 台路由器时，第 <span style="border-bottom:1px dotted currentColor" data-gap="546-12"><em>n</em></span> 台路由器发现该数据报的 TTL 刚好到期。根据 IP 协议的规定，路由器必须丢弃 TTL 已到期的数据报。此外，路由器通常还会向源主机发送一条 ICMP 警告报文（类型为 <span style="border-bottom:1px dotted currentColor" data-gap="546-13">11</span>，代码为 <span style="border-bottom:1px dotted currentColor" data-gap="546-14">0</span>）。这条警告报文包含路由器的名称和 IP 地址。该 ICMP 报文返回源主机时，源主机从定时器得到往返时间，从 ICMP 报文得到第 <em>n</em> 台路由器的名称和 IP 地址。

<a id="b7"></a>

Traceroute 的源主机怎么知道何时停止发送 UDP 报文段呢？回想一下，源主机每发送一个数据报，都会递增 TTL 字段的值。因此，最终会有一个数据报一路到达目的主机。由于这个数据报包含的 UDP 报文段使用了一个极少有人使用的端口号，目的主机便向源主机发回一条端口不可达的 ICMP 报文（类型为 <span style="border-bottom:1px dotted currentColor" data-gap="547-1">3</span>，代码为 <span style="border-bottom:1px dotted currentColor" data-gap="547-2">3</span>）。源主机收到这条特定的 ICMP 报文时，就知道无须再发送探测分组了。（标准的 Traceroute 程序实际上会为每个 TTL 值发送一组 3 个分组，因此 Traceroute 的输出中每个 TTL 都对应 3 个结果。）

<a id="b8"></a>

通过这种方式，源主机就知道了自己与目的主机之间有多少台路由器、分别是哪些路由器，以及两台主机之间的往返时间。注意，Traceroute 客户端程序必须能够指示操作系统生成具有特定 TTL 值的 UDP 数据报，还必须能在 ICMP 报文到达时接收操作系统的通知。现在你已经理解了 Traceroute 的工作原理，不妨回过头去多试几次。

<a id="b9"></a>

RFC 4443 为 <span style="border-bottom:1px dotted currentColor" data-gap="547-3">IPv6</span> 定义了新版 ICMP。除了重新组织已有的 ICMP 类型和代码定义，<span style="border-bottom:1px dotted currentColor" data-gap="547-4">ICMPv6</span> 还加入了 <span style="border-bottom:1px dotted currentColor" data-gap="547-5">IPv6</span> 新功能所需的新类型和新代码。其中包括“分组过大”类型和“无法识别的 <span style="border-bottom:1px dotted currentColor" data-gap="547-6">IPv6</span> 选项”差错代码。

> 中文第 8 版第 298 页　（仅供参校）第 8 版将 RFC 4443 针对 IPv6 定义的协议记为 ICMPv6。
