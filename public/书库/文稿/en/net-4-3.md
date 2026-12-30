# 4.3 The Internet Protocol (IP): IPV4, Addressing, IPV6, and More

原版第 428–458 页 · [中文](../zh/net-4-3.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-4-3.html)

参校 · 中文第 8 版第 235 页 · 4.3 网际协议

<a id="b0"></a>

Our study of the network layer thus far in [Chapter 4](net-4.md)— the notion of the data and control plane component of the network layer, our distinction between forwarding and routing, the identification of various network service models, and our look inside a router—have often been without reference to any specific computer network architecture or protocol. In this section, we’ll focus on key aspects of the network layer on today’s Internet and the celebrated Internet Protocol (IP).

<a id="b1"></a>

There are two versions of IP in use today. We’ll first examine the widely deployed IP protocol version <span style="border-bottom:1px dotted currentColor" data-gap="428-1">4,</span> which is usually referred to simply as <span style="border-bottom:1px dotted currentColor" data-gap="428-2">IPv4</span> \[RFC 791\] in [Section 4.3.1](net-4-3.md#b2). We’ll examine IP version <span style="border-bottom:1px dotted currentColor" data-gap="428-3">6</span> \[RFC 2460; RFC 4291\], which has been proposed to replace <span style="border-bottom:1px dotted currentColor" data-gap="428-4">IPv4,</span> in [Section 4.3.4](net-4-3.md#b83). In between, we’ll primarily cover Internet addressing—a topic that might seem rather dry and detail-oriented but we’ll see is crucial to understanding how the Internet’s network layer works. To master IP addressing is to master the Internet’s network layer itself!

<a id="b2"></a>

## 4.3.1 IPV4 Datagram Format

<a id="b3"></a>

Recall that the Internet’s network-layer packet is referred to as a <em>datagram</em>. We begin our study of <span style="border-bottom:1px dotted currentColor" data-gap="428-5">IP</span> with an overview of the syntax and semantics of the <span style="border-bottom:1px dotted currentColor" data-gap="428-6">IPv4</span> datagram. You might be thinking that nothing could be drier than the syntax and semantics of a packet’s bits. Nevertheless, the datagram plays a central role in the Internet—every networking student and professional needs to see it, absorb it, and master it. (And just to see that protocol headers can indeed be fun to study, check out \[Pomeranz 2010\]). The <span style="border-bottom:1px dotted currentColor" data-gap="429-1">IPv4</span> datagram format is shown in [Figure 4.17](net-4-3.md#b15). The key fields in the <span style="border-bottom:1px dotted currentColor" data-gap="429-2">IPv4</span> datagram are the following:

<a id="b4"></a>

- <em>Version number.</em> These <span style="border-bottom:1px dotted currentColor" data-gap="429-3">4 bits</span> specify the IP protocol version of the datagram. By looking at the version number, the router can determine how to interpret the remainder of the IP datagram. Different versions of IP use different datagram formats. The datagram format for <span style="border-bottom:1px dotted currentColor" data-gap="429-4">IPv4</span> is shown in [Figure 4.17](net-4-3.md#b15). The datagram format for the new version of IP(IPv6) is discussed in [Section 4.3.4](net-4-3.md#b83).

<a id="b5"></a>

- <em>Header length.</em> Because an <span style="border-bottom:1px dotted currentColor" data-gap="429-5">IPv4</span> datagram can contain a variable number of options (which are included in the <span style="border-bottom:1px dotted currentColor" data-gap="429-6">IPv4</span> datagram header), these <span style="border-bottom:1px dotted currentColor" data-gap="429-7">4 bits</span> are needed to determine where in the IP datagram the payload (for example, the transport-layer segment being encapsulated in this datagram) actually begins. Most IP datagrams do not contain options, so the typical IP datagram has a <span style="border-bottom:1px dotted currentColor" data-gap="429-8">20-byte</span> header.

> 中文第 8 版第 236 页　（仅供参校）第 8 版的 IPv4 首部长度字段占 4 比特，不含选项时首部通常为 20 字节。

<a id="b6"></a>

- <em>Type of service.</em> The type of service <span style="border-bottom:1px dotted currentColor" data-gap="429-9">(TOS)</span> bits were included in the <span style="border-bottom:1px dotted currentColor" data-gap="429-10">IPv4</span> header to allow different types of IP datagrams to be distinguished from each other. For example, it might be useful to distinguish real-time datagrams (such as those used by an IP telephony application) from non-real-time traffic (e.g., <span style="border-bottom:1px dotted currentColor" data-gap="429-11">FTP)</span>. The specific level of service to be provided is a policy issue determined and configured by the network administrator for that router. We also learned in [Section 3.7](net-3-7.md) that two of the <span style="border-bottom:1px dotted currentColor" data-gap="429-12">TOS</span> bits are used for Explicit Congestion Notification.

<a id="b7"></a>

- <em>Datagram length.</em> This is the total length of the IP datagram (header plus data), measured in bytes. Since this field is <span style="border-bottom:1px dotted currentColor" data-gap="429-13">16 bits</span> long, the theoretical maximum size of the IP datagram is <span style="border-bottom:1px dotted currentColor" data-gap="429-14">65,535 bytes.</span> However, datagrams are rarely larger than <span style="border-bottom:1px dotted currentColor" data-gap="429-15">1,500 bytes,</span> which allows an IP datagram to fit in the payload field of a maximally sized Ethernet frame.

> 中文第 8 版第 236 页　（仅供参校）第 8 版中总长度字段占 16 比特，数据报的理论上限为 65 535 字节，而以太网示例中的常见上限为 1 500 字节。

<a id="b8"></a>

- <em>Identifier, flags, fragmentation offset.</em> These three fields have to do with so-called IP fragmentation, when a large IP datagram is broken into several smaller IP datagrams which are then forwarded independently to the destination, where they are reassembled before their payload data (see below) is passed up to the transport layer at the destination host. Interestingly, the new version of IP, <span style="border-bottom:1px dotted currentColor" data-gap="430-1">IPv6,</span> does not allow for fragmentation. We’ll not cover fragmentation here; but readers can find a detailed discussion online, among the “retired” material from earlier versions of this book.

<a id="b9"></a>

- <em>Time-to-live.</em> The time-to-live (TTL) field is included to ensure that datagrams do not circulate forever (due to, for example, a long-lived routing loop) in the network. This field is decremented by one each time the datagram is processed by a router. If the TTL field reaches <span style="border-bottom:1px dotted currentColor" data-gap="430-2">0,</span> a router must drop that datagram.

> 中文第 8 版第 236 页　（仅供参校）第 8 版中，TTL 字段递减至 0 时，路由器必须丢弃该数据报。

<a id="b10"></a>

- <em>Protocol.</em> This field is typically used only when an IP datagram reaches its final destination. The value of this field indicates the specific transport-layer protocol to which the data portion of this IP datagram should be passed. For example, a value of <span style="border-bottom:1px dotted currentColor" data-gap="430-3">6</span> indicates that the data portion is passed to TCP, while a value of <span style="border-bottom:1px dotted currentColor" data-gap="430-4">17</span> indicates that the data is passed to UDP. For a list of all possible values, see \[IANA Protocol Numbers 2025\]. Note that the protocol number in the IP datagram has a role that is analogous to the role of the port number field in the transport-layer segment. The protocol number is the glue that binds the network and transport layers together, whereas the port number is the glue that binds the transport and application layers together. We’ll see in [Chapter 6](net-6.md) that the link-layer frame also has a special field that binds the link layer to the network layer.

> 中文第 8 版第 236 页　（仅供参校）第 8 版举出的两个 IP 协议号为 6 和 17，分别对应 TCP 和 UDP。

<a id="b11"></a>

- <em>Header checksum.</em> The header checksum aids a router in detecting bit errors in a received IP datagram. The header checksum is computed by treating each <span style="border-bottom:1px dotted currentColor" data-gap="431-1">2 bytes</span> in the header as a number and summing these numbers using <span style="border-bottom:1px dotted currentColor" data-gap="431-2">1s</span> complement arithmetic. As discussed in [Section 3.3](net-3-3.md), the <span style="border-bottom:1px dotted currentColor" data-gap="431-3">1s</span> complement of this sum, known as the Internet checksum, is stored in the checksum field. A router computes the header checksum for each received IP datagram and detects an error condition if the checksum carried in the datagram header does not equal the computed checksum. Routers typically discard datagrams for which an error has been detected. Note that the checksum must be recomputed and stored again at each router, since the TTL field, and possibly the options field as well, will change. An interesting discussion of fast algorithms for computing the Internet checksum is \[RFC 1071\]. A question often asked at this point is, why does TCP/IP perform error checking at both the transport and network layers? There are several reasons for this repetition. First, note that only the IP header is checksummed at the IP layer, while the TCP/UDP checksum is computed over the entire TCP/UDP segment. Second, TCP/UDP and IP do not necessarily both have to belong to the same protocol stack. TCP can, in principle, run over a different network-layer protocol (for example, ATM) \[Black 1995\]) and IP can carry data that will not be passed to TCP/UDP.

> 中文第 8 版第 237 页　（仅供参校）第 8 版按每 2 字节一个数对 IP 首部做反码加法，再取和的反码作为首部检验和。

<a id="b12"></a>

- <em>Source and destination IP addresses.</em> When a source creates a datagram, it inserts its IP address into the source IP address field and inserts the address of the ultimate destination into the destination IP address field. Often the source host determines the destination address via a DNS lookup, as discussed in [Chapter 2](net-2.md). We’ll discuss IP addressing in detail in [Section 4.3.2](net-4-3.md#b17).

<a id="b13"></a>

- <em>Options.</em> The options fields allow an IP header to be extended. Header options were meant to be used rarely—hence the decision to save overhead <span style="border-bottom:1px dotted currentColor" data-gap="432-7">by omitting option information from the headers of datagrams that do not need it.</span>

<a id="b15"></a>

<table><caption>32 bits</caption><tbody><tr><td>Version</td><td>Header length</td><td colspan="2">Type of service</td><td colspan="4">Datagram length (bytes)</td></tr><tr><td colspan="4">16-bit Identifier</td><td>Flags</td><td colspan="3">13-bit Fragmentation offset</td></tr><tr><td colspan="2">Time-to-live</td><td colspan="2">Upper-layer protocol</td><td colspan="4">Header checksum</td></tr><tr><td colspan="8">32-bit Source IP address</td></tr><tr><td colspan="8">32-bit Destination IP address</td></tr><tr><td colspan="8">Options (if any)</td></tr><tr><td colspan="8">Data</td></tr></tbody></table>

<a id="b14"></a>

[Figure 4.17](net-4-3.md#b15): IPV4 datagram format

<a id="b16"></a>

Note that an IP datagram has a total of <span style="border-bottom:1px dotted currentColor" data-gap="432-1">20 bytes</span> of header (assuming no options). If the datagram carries a TCP segment, then each datagram carries a total of <span style="border-bottom:1px dotted currentColor" data-gap="432-2">40 bytes</span> of header <span style="border-bottom:1px dotted currentColor" data-gap="432-3">(20 bytes</span> of IP header plus <span style="border-bottom:1px dotted currentColor" data-gap="432-4">20 bytes</span> of TCP header) along with the application-layer message.

> 中文第 8 版第 237 页　（仅供参校）第 8 版以无选项、无分片为例，IP 首部与 TCP 首部各占 20 字节，合计 40 字节。

<a id="b17"></a>

## 4.3.2 IPV4 Addressing

<a id="b18"></a>

We now turn our attention to <span style="border-bottom:1px dotted currentColor" data-gap="432-5">IPv4</span> addressing. Although you may be thinking that addressing must be a straightforward topic, hopefully by the end of this section you’ll be convinced that Internet addressing is not only a juicy, subtle, and interesting topic but also one that is of central importance to the Internet. An excellent treatment of <span style="border-bottom:1px dotted currentColor" data-gap="432-6">IPv4</span> addressing can be found in the first chapter in \[Stewart 1999\].

<a id="b19"></a>

Before discussing IP addressing, however, we’ll need to say a few words about how hosts and routers are connected into the Internet. A host typically has only a single link into the network; when IP in the host wants to send a datagram, it does so over this link. The boundary between the host and the physical link is called an <strong>interface</strong>. Now consider a router and its interfaces. Because a router’s job is to receive a datagram on one link and forward the datagram on some other link, a router necessarily has two or more links to which it is connected. The boundary between the router and any one of its links is also called an interface. A router thus has multiple interfaces, one for each of its links. Because every host and router is capable of sending and receiving IP datagrams, IP requires each host and router interface to have its own IP address. <em>Thus, an IP address is technically associated with an interface, rather than with the host or router containing that interface.</em>

<a id="b20"></a>

Each IP address is <span style="border-bottom:1px dotted currentColor" data-gap="433-1">32 bits</span> long (equivalently, <span style="border-bottom:1px dotted currentColor" data-gap="433-2">4</span> bytes), and there are thus a total of $2^{32}$ (or approximately <span style="border-bottom:1px dotted currentColor" data-gap="433-4">4</span> billion) possible IP addresses. These addresses are typically written in so-called <strong>dotted-decimal notation</strong>, in which each byte of the address is written in its decimal form and is separated by a period (dot) from other bytes in the address. For example, consider the IP address <span style="border-bottom:1px dotted currentColor" data-gap="433-5">193.32.216.9.</span> The <span style="border-bottom:1px dotted currentColor" data-gap="433-6">193</span> is the decimal equivalent of the first <span style="border-bottom:1px dotted currentColor" data-gap="433-7">8 bits</span> of the address; the <span style="border-bottom:1px dotted currentColor" data-gap="433-8">32</span> is the decimal equivalent of the second <span style="border-bottom:1px dotted currentColor" data-gap="433-9">8 bits</span> of the address, and so on. Thus, the address <span style="border-bottom:1px dotted currentColor" data-gap="433-10">193.32.216.9</span> in binary notation is

> 中文第 8 版第 238 页　（仅供参校）第 8 版给出的 IPv4 地址总数为 2³²，约 40 亿。

<a id="b21"></a>

```
11000001 00100000 11011000 00001001
```

<a id="b22"></a>

Each interface on every host and router in the global Internet must have an IP address that is globally unique (except for interfaces behind NATs, as discussed in [Section 4.3.3](net-4-3.md#b66)). These addresses cannot be chosen in a willy-nilly manner, however. A portion of an interface’s IP address will be determined by the subnet to which it is connected.

<a id="b23"></a>

[Figure 4.18](net-4-3.md#b26) provides an example of IP addressing and interfaces. In this figure, one router (with three interfaces) is used to interconnect seven hosts. Take a close look at the IP addresses assigned to the host and router interfaces, as there are several things to notice. The three hosts in the upper-left portion of [Figure 4.18](net-4-3.md#b26), and the router interface to which they are connected, all have an IP address of the form <span style="border-bottom:1px dotted currentColor" data-gap="433-11">223.1.1.xxx.</span> That is, they all have the same leftmost <span style="border-bottom:1px dotted currentColor" data-gap="433-12">24 bits</span> in their IP address.

<a id="b24"></a>

These four interfaces are also interconnected to each other by a network <em>that contains no routers</em>. This network could be interconnected by an Ethernet LAN, in which case the interfaces would be interconnected by an Ethernet switch (as we’ll discuss in [Chapter 6](net-6.md)), or by a wireless access point (as we’ll discuss in [Chapter 7](net-7.md)). We’ll represent this routerless network connecting these hosts as a cloud for now, and dive into the internals of such networks in [Chapters 6](net-6.md) and [7](net-7.md).

<a id="b26"></a>

![Figure 4.18 · Interface addresses and subnets — The router connects the left, right and bottom subnets through interfaces 223.1.1.4, 223.1.2.9 and 223.1.3.27, respectively.](../../assets/net/drawings/fig-4-18-en.svg)

<a id="b25"></a>

[Figure 4.18](net-4-3.md#b26): Interface addresses and subnets

<a id="b27"></a>

In IP terms, this network interconnecting three host interfaces and one router interface forms a <strong>subnet</strong> \[RFC 950\]. (A subnet is also called an <em>IP network</em> or simply a <em>network</em> in the Internet literature.) IP addressing assigns an address to this subnet: <span style="border-bottom:1px dotted currentColor" data-gap="434-1">223.1.1.0/24,</span> where the <span style="border-bottom:1px dotted currentColor" data-gap="434-2">/24</span> <span style="border-bottom:1px dotted currentColor" data-gap="434-3">("slash-24")</span> notation, sometimes known as a <strong>subnet mask</strong>, indicates that the leftmost <span style="border-bottom:1px dotted currentColor" data-gap="434-4">24 bits</span> of the <span style="border-bottom:1px dotted currentColor" data-gap="434-5">32-bit</span> quantity define the subnet address. The <span style="border-bottom:1px dotted currentColor" data-gap="434-6">223.1.1.0/24</span> subnet thus consists of the three host interfaces <span style="border-bottom:1px dotted currentColor" data-gap="434-7">(223.1.1.1, 223.1.1.2,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="434-8">223.1.1.3)</span> and one router interface <span style="border-bottom:1px dotted currentColor" data-gap="434-9">(223.1.1.4).</span> Any additional hosts attached to the <span style="border-bottom:1px dotted currentColor" data-gap="434-10">223.1.1.0/24</span> subnet would be <em>required</em> to have an address of the form <span style="border-bottom:1px dotted currentColor" data-gap="434-11">223.1.1.xxx.</span> There are two additional subnets shown in [Figure 4.18](net-4-3.md#b26): the <span style="border-bottom:1px dotted currentColor" data-gap="434-12">223.1.2.0/24</span> network and the <span style="border-bottom:1px dotted currentColor" data-gap="434-13">223.1.3.0/24</span> subnet. [Figure 4.19](net-4-3.md#b29) illustrates the three IP subnets present in [Figure 4.18](net-4-3.md#b26).

> 中文第 8 版第 238 页　（仅供参校）第 8 版使用 /24（读作 slash-24）表示由地址最左侧的 24 比特确定子网。

<a id="b29"></a>

![Figure 4.19 · Subnet addresses — The left, right and bottom subnets are 223.1.1.0/24, 223.1.2.0/24 and 223.1.3.0/24.](../../assets/net/drawings/fig-4-19-en.svg)

<a id="b28"></a>

[Figure 4.19](net-4-3.md#b29): Subnet addresses

<a id="b30"></a>

The IP definition of a subnet is not restricted to Ethernet segments that connect multiple hosts to a router interface. To get some insight here, consider [Figure 4.20](net-4-3.md#b33), which shows three routers that are interconnected with each other by point-to-point links. Each router has three interfaces, one for each point-to-point link and one for the broadcast link that directly connects the router to a pair of hosts. What subnets are present here? Three subnets, <span style="border-bottom:1px dotted currentColor" data-gap="435-1">223.1.1.0/24,</span> <span style="border-bottom:1px dotted currentColor" data-gap="435-2">223.1.2.0/24,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="435-3">223.1.3.0/24,</span> are similar to the subnets we encountered in [Figure 4.18](net-4-3.md#b26). But note that there are three additional subnets in this example as well: one subnet, <span style="border-bottom:1px dotted currentColor" data-gap="435-4">223.1.9.0/24,</span> for the interfaces that connect routers <span style="border-bottom:1px dotted currentColor" data-gap="435-5">R1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="435-6">R2</span>; another subnet, <span style="border-bottom:1px dotted currentColor" data-gap="435-7">223.1.8.0/24,</span> for the interfaces that connect routers <span style="border-bottom:1px dotted currentColor" data-gap="435-8">R2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="435-9">R3</span>; and a third subnet, <span style="border-bottom:1px dotted currentColor" data-gap="435-10">223.1.7.0/24,</span> for the interfaces that connect routers <span style="border-bottom:1px dotted currentColor" data-gap="435-11">R3</span> and <span style="border-bottom:1px dotted currentColor" data-gap="435-12">R1</span>. For a general interconnected system of routers and hosts, we can use the following recipe to define the subnets in the system:

> 中文第 8 版第 239 页　（仅供参校）第 8 版图 4-20 的三个主机子网为 223.1.1.0/24、223.1.2.0/24、223.1.3.0/24，R1–R2、R2–R3、R3–R1 的点对点子网依次为 223.1.9.0/24、223.1.8.0/24、223.1.7.0/24。

<a id="b31"></a>

> <em>To determine the subnets, detach each interface from its host or router, creating islands of isolated networks, with interfaces terminating the end points of the isolated networks. Each of these isolated networks is called a subnet</em>.

<a id="b33"></a>

![Figure 4.20 · Three routers interconnecting six subnets — Each router has one interface to a subnet with two hosts. The three point-to-point links connecting R1, R2 and R3 form three more subnets.](../../assets/net/drawings/fig-4-20-en.svg)

<a id="b32"></a>

[Figure 4.20](net-4-3.md#b33): Three routers interconnecting six subnets

<a id="b34"></a>

If we apply this procedure to the interconnected system in [Figure 4.20](net-4-3.md#b33), we get six islands or subnets.

<a id="b35"></a>

From the discussion above, it’s clear that an organization (such as a company or academic institution) with multiple Ethernet segments and point-to-point links will have multiple subnets, with all of the devices on a given subnet having the same subnet address. In principle, the different subnets could have quite different subnet addresses. In practice, however, their subnet addresses often have much in common. To understand why, let’s next turn our attention to how addressing is handled in the global Internet.

<a id="b36"></a>

The Internet’s address assignment strategy is known as <strong>Classless Interdomain Routing</strong> (<strong>CIDR</strong>—pronounced <em>cider</em>) \[RFC 4632\]. CIDR generalizes the notion of subnet addressing. As with subnet addressing, the <span style="border-bottom:1px dotted currentColor" data-gap="436-1">32-bit</span> IP address is divided into two parts and again has the dotted-decimal form <span style="border-bottom:1px dotted currentColor" data-gap="436-2">a.b.c.d/x,</span> where <span style="border-bottom:1px dotted currentColor" data-gap="436-3"><em>x</em></span> indicates the number of bits in the first part of the address.

> 中文第 8 版第 240 页　（仅供参校）第 8 版用 a.b.c.d/x 表示地址，x 指示网络前缀的比特数。

<a id="b37"></a>

The <em>x</em> most significant bits of an address of the form <span style="border-bottom:1px dotted currentColor" data-gap="436-4">a.b.c.d/x</span> constitute the network portion of the IP address, and are often referred to as the <strong>prefix</strong> (or <em>network prefix</em>) of the address. An organization is typically assigned a block of contiguous addresses, that is, a range of addresses with a common prefix (see the Principles in Practice feature). In this case, the IP addresses of devices within the organization will share the common prefix. When we cover the Internet’s BGP routing protocol in [Section 5.4](net-5-4.md), we’ll see that only these <span style="border-bottom:1px dotted currentColor" data-gap="437-1"><em>x</em></span> leading prefix bits are considered by routers outside the organization’s network. That is, when a router outside the organization forwards a datagram whose destination address is inside the organization, only the leading <span style="border-bottom:1px dotted currentColor" data-gap="437-2"><em>x</em></span> bits of the address need be considered. This considerably reduces the size of the forwarding table in these routers, since a <em>single</em> entry of the form <span style="border-bottom:1px dotted currentColor" data-gap="437-3">a.b.c.d/x</span> will be sufficient to forward packets to <em>any</em> destination within the organization

<a id="b38"></a>

The remaining $32-x\ \text{bits}$ of an address can be thought of as distinguishing among the devices <em>within</em> the organization, all of which have the same network prefix. These are the bits that will be considered when forwarding packets at routers <em>within</em> the organization. These lower-order bits may (or may not) have an additional subnetting structure, such as that discussed above. For example, suppose the first <span style="border-bottom:1px dotted currentColor" data-gap="437-5">21 bits</span> of the CIDRized address <span style="border-bottom:1px dotted currentColor" data-gap="437-6">a.b.c.d/21</span> specify the organization’s network prefix and are common to the IP addresses of all devices in that organization. The remaining <span style="border-bottom:1px dotted currentColor" data-gap="437-7">11 bits</span> then identify the specific hosts in the organization. The organization’s internal structure might be such that these <span style="border-bottom:1px dotted currentColor" data-gap="437-8">11</span> rightmost bits are used for subnetting within the organization, as discussed above. For example, <span style="border-bottom:1px dotted currentColor" data-gap="437-9">a.b.c.d/24</span> might refer to a specific subnet within the organization.

> 中文第 8 版第 241 页　（仅供参校）第 8 版以 a.b.c.d/21 为例，网络前缀占 21 比特，其余 11 比特可用来区分主机或继续划分子网，例如划出一个 /24 子网。

<a id="b39"></a>

Before CIDR was adopted, the network portions of an IP address were constrained to be <span style="border-bottom:1px dotted currentColor" data-gap="437-10">8, 16,</span> or <span style="border-bottom:1px dotted currentColor" data-gap="437-11">24 bits</span> in length, an addressing scheme known as <strong>classful addressing</strong>, since subnets with <span style="border-bottom:1px dotted currentColor" data-gap="437-12">8-</span>, <span style="border-bottom:1px dotted currentColor" data-gap="437-13">16-</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="437-14">24-bit</span> subnet addresses were known as class A, B, and C networks, respectively. The requirement that the subnet portion of an IP address be exactly <span style="border-bottom:1px dotted currentColor" data-gap="437-15">1, 2,</span> or <span style="border-bottom:1px dotted currentColor" data-gap="437-16">3 bytes</span> long turned out to be problematic for supporting the rapidly growing number of organizations with small and medium-sized subnets. A class C <span style="border-bottom:1px dotted currentColor" data-gap="437-17">(/24)</span> subnet could accommodate only up to $2^8-2=254$ hosts (two of the $2^8=256$ addresses are reserved for special use)—too small for many organizations. However, a class B <span style="border-bottom:1px dotted currentColor" data-gap="437-20">(/16)</span> subnet, which supports up to <span style="border-bottom:1px dotted currentColor" data-gap="437-21">65,534</span> hosts, was too large. Under classful addressing, an organization with, say, <span style="border-bottom:1px dotted currentColor" data-gap="437-22">2,000</span> hosts was typically allocated a class B <span style="border-bottom:1px dotted currentColor" data-gap="437-23">(/16)</span> subnet address. This led to a rapid depletion of the class B address space and poor utilization of the assigned address space. For example, the organization that used a class B address for its <span style="border-bottom:1px dotted currentColor" data-gap="438-1">2,000</span> hosts was allocated enough of the address space for up to <span style="border-bottom:1px dotted currentColor" data-gap="438-2">65,534</span> interfaces—leaving more than <span style="border-bottom:1px dotted currentColor" data-gap="438-3">63,000</span> addresses that could not be used by other organizations.

> 中文第 8 版第 242 页　（仅供参校）第 8 版按预留两个特殊地址计算，C 类 /24 可容纳 2⁸ − 2 = 254 台主机，B 类 /16 可容纳 65 534 台，示例机构仅需 2 000 个地址，闲置超过 63 000 个。

<a id="b40"></a>

### Principles in Practice

<a id="b41"></a>

This example of an ISP that connects eight organizations to the Internet nicely illustrates how carefully allocated CIDRized addresses facilitate routing. Suppose, as shown in [Figure 4.21](net-4-3.md#b43), that the ISP (which we’ll call Fly-By-Night-ISP) advertises to the outside world that it should be sent any datagrams whose first <span style="border-bottom:1px dotted currentColor" data-gap="438-4">20</span> address bits match <span style="border-bottom:1px dotted currentColor" data-gap="438-5">200.23.16.0/20.</span> The rest of the world need not know that within the address block <span style="border-bottom:1px dotted currentColor" data-gap="438-6">200.23.16.0/20</span> there are in fact eight other organizations, each with its own subnets. This ability to use a single prefix to advertise multiple networks is often referred to as <strong>address aggregation</strong> (also <strong>route aggregation</strong> or <strong>route summarization</strong>).

<a id="b43"></a>

![Figure 4.21 · Hierarchical addressing and route aggregation — Fly-By-Night-ISP aggregates eight prefixes as 200.23.16.0/20. ISPs-R-Us announces 199.31.0.0/16.](../../assets/net/drawings/fig-4-21-en.svg)

<a id="b42"></a>

[Figure 4.21](net-4-3.md#b43): Hierarchical addressing and route aggregation

<a id="b44"></a>

Address aggregation works extremely well when addresses are allocated in blocks to ISPs and then from ISPs to client organizations. But what happens when addresses are not allocated in such a hierarchical manner? What would happen, for example, if Fly-By-Night-ISP acquires ISPs-R-Us and then has Organization <span style="border-bottom:1px dotted currentColor" data-gap="439-1">1</span> connect to the Internet through its subsidiary ISPs-R-Us? As shown in [Figure 4.21](net-4-3.md#b43), the subsidiary ISPs-R-Us owns the address block <span style="border-bottom:1px dotted currentColor" data-gap="439-2">199.31.0.0/16,</span> but Organization <span style="border-bottom:1px dotted currentColor" data-gap="439-3">1’s</span> IP addresses are unfortunately outside of this address block. What should be done here? Certainly, Organization <span style="border-bottom:1px dotted currentColor" data-gap="439-4">1</span> could renumber all of its routers and hosts to have addresses within the ISPs-R-Us address block. But this is a costly solution, and Organization <span style="border-bottom:1px dotted currentColor" data-gap="439-5">1</span> might well be reassigned to another subsidiary in the future. The solution typically adopted is for Organization <span style="border-bottom:1px dotted currentColor" data-gap="439-6">1</span> to keep its IP addresses in <span style="border-bottom:1px dotted currentColor" data-gap="439-7">200.23.18.0/23.</span> In this case, as shown in [Figure 4.22](net-4-3.md#b46), Fly-By-Night-ISP continues to advertise the address block <span style="border-bottom:1px dotted currentColor" data-gap="439-8">200.23.16.0/20</span> and ISPs-R-Us continues to advertise <span style="border-bottom:1px dotted currentColor" data-gap="439-9">199.31.0.0/16.</span> However, ISPs-R-Us now <em>also</em> advertises the block of addresses for Organization <span style="border-bottom:1px dotted currentColor" data-gap="439-10">1,</span> <span style="border-bottom:1px dotted currentColor" data-gap="439-11">200.23.18.0/23.</span> When other routers in the larger Internet see the address blocks <span style="border-bottom:1px dotted currentColor" data-gap="439-12">200.23.16.0/20</span> (from Fly-By-Night-ISP) and <span style="border-bottom:1px dotted currentColor" data-gap="439-13">200.23.18.0/23</span> (from ISPs-R-Us) and want to route to an address in the block <span style="border-bottom:1px dotted currentColor" data-gap="439-14">200.23.18.0/23,</span> they will use <em>longest prefix matching</em> (see [Section 4.2.1](net-4-2.md#b16)), and route toward ISPs-R-Us, as it advertises the longest (i.e., most-specific) address prefix that matches the destination address.

<a id="b46"></a>

![Figure 4.22 · A more specific route to organization 1 — ISPs-R-Us advertises both 199.31.0.0/16 and the more specific 200.23.18.0/23.](../../assets/net/drawings/fig-4-22-en.svg)

<a id="b45"></a>

[Figure 4.22](net-4-3.md#b46): ISPs-R-Us has a more specific route to Organization 1

<a id="b47"></a>

We would be remiss if we did not mention yet another type of IP address, the IP broadcast address <span style="border-bottom:1px dotted currentColor" data-gap="441-1">255.255.255.255.</span> When a host sends a datagram with destination address <span style="border-bottom:1px dotted currentColor" data-gap="441-2">255.255.255.255,</span> the message is delivered to all hosts on the same subnet. Routers optionally forward the message into neighboring subnets as well (although they usually don’t).

<a id="b48"></a>

Having now studied IP addressing in detail, we need to know how hosts and subnets get their addresses in the first place. Let’s begin by looking at how an organization gets a block of addresses for its devices, and then look at how a device (such as a host) is assigned an address from within the organization’s block of addresses.

<a id="b49"></a>

### Obtaining a Block of Addresses

<a id="b50"></a>

In order to obtain a block of IP addresses for use within an organization’s subnet, a network administrator might first contact its ISP, which would provide addresses from a larger block of addresses that had already been allocated to the ISP. For example, the ISP may itself have been allocated the address block <span style="border-bottom:1px dotted currentColor" data-gap="441-3">200.23.16.0/20.</span> The ISP, in turn, could divide its address block into eight equal-sized contiguous address blocks and give one of these address blocks out to each of up to eight organizations that are supported by this ISP, as shown below. (We have underlined the subnet part of these addresses for your convenience.)

<a id="b51"></a>

|   |   |   |
| --- | --- | --- |
| ISP’s block: | <span style="border-bottom:1px dotted currentColor" data-gap="441-4">200.23.16.0/20</span> | <code><u>11001000 00010111 0001</u>0000 00000000</code> |
| Organization 0 | <span style="border-bottom:1px dotted currentColor" data-gap="441-5">200.23.16.0/23</span> | <code><u>11001000 00010111 0001000</u>0 00000000</code> |
| Organization 1 | <span style="border-bottom:1px dotted currentColor" data-gap="441-6">200.23.18.0/23</span> | <code><u>11001000 00010111 0001001</u>0 00000000</code> |
| Organization 2 | <span style="border-bottom:1px dotted currentColor" data-gap="441-7">200.23.20.0/23</span> | <code><u>11001000 00010111 0001010</u>0 00000000</code> |
| … … |   | … |
| Organization 7 | <span style="border-bottom:1px dotted currentColor" data-gap="441-8">200.23.30.0/23</span> | <code><u>11001000 00010111 0001111</u>0 00000000</code> |

<a id="b52"></a>

While obtaining a set of addresses from an ISP is one way to get a block of addresses, it is not the only way. Clearly, there must also be a way for the ISP itself to get a block of addresses. Is there a global authority that has ultimate responsibility for managing the IP address space and allocating address blocks to ISPs and other organizations? Indeed there is! IP addresses are managed under the authority of the Internet Corporation for Assigned Names and Numbers (ICANN) \[ICANN 2025\], based on guidelines set forth in \[RFC 7020\]. The role of the nonprofit ICANN organization is not only to allocate IP addresses, but also to manage the DNS root servers. It also has the very contentious job of assigning domain names and resolving domain name disputes. The ICANN allocates addresses to regional Internet registries (for example, ARIN, RIPE, APNIC, and LACNIC, which together form the Address Supporting Organization of ICANN \[ASO-ICANN 2025\]), and handle the allocation/management of addresses within their regions.

<a id="b53"></a>

### Obtaining a Host Address: The Dynamic Host Configuration Protocol

<a id="b54"></a>

Once an organization has obtained a block of addresses, it can assign individual IP addresses to the host and router interfaces in its organization. A system administrator will typically manually configure the IP addresses into the router (often remotely, with a network management tool). Host addresses can also be configured manually, but typically this is done using the <strong>Dynamic Host Configuration Protocol (DHCP)</strong> \[RFC 2131\]. DHCP allows a host to obtain (be allocated) an IP address automatically. A network administrator can configure DHCP so that a given host receives the same IP address each time it connects to the network, or a host may be assigned a <strong>temporary IP address</strong> that will be different each time the host connects to the network. In addition to host IP address assignment, DHCP also allows a host to learn additional information, such as its subnet mask, the address of its first-hop router (often called the default gateway), and the address of its local DNS server.

<a id="b55"></a>

Because of DHCP’s ability to automate the network-related aspects of connecting a host into a network, it is often referred to as a <strong>plug-and-play</strong> or <strong>zeroconf</strong> (zero-configuration) protocol. This capability makes it <em>very</em> attractive to the network administrator who would otherwise have to perform these tasks manually! DHCP is also enjoying widespread use in residential Internet access networks, enterprise networks, and in wireless LANs, where hosts join and leave the network frequently. Consider, for example, the student who carries a laptop from a dormitory room to a library to a classroom. It is likely that in each location, the student will be connecting into a new subnet and hence will need a new IP address at each location. DHCP is ideally suited to this situation, as there are many users coming and going, and addresses are needed for only a limited amount of time. The value of DHCP’s plug-and-play capability is clear, since it’s unimaginable that a system administrator would be able to reconfigure laptops at each location, and few students (except those taking a computer networking class!) would have the expertise to configure their laptops manually.

<a id="b56"></a>

DHCP is a client-server protocol. A client is typically a newly arriving host wanting to obtain network configuration information, including an IP address for itself. In the simplest case, each subnet (in the addressing sense of [Figure 4.20](net-4-3.md#b33)) will have a DHCP server. If no server is present on the subnet, a DHCP relay agent (typically a router) that knows the address of a DHCP server for that network is needed. [Figure 4.23](net-4-3.md#b58) shows a DHCP server attached to subnet <span style="border-bottom:1px dotted currentColor" data-gap="443-1">223.1.2/24,</span> with the router serving as the relay agent for arriving clients attached to subnets <span style="border-bottom:1px dotted currentColor" data-gap="443-2">223.1.1/24</span> and <span style="border-bottom:1px dotted currentColor" data-gap="443-3">223.1.3/24.</span> In our discussion below, we’ll assume that a DHCP server is available on the subnet.

<a id="b58"></a>

![Figure 4.23 · DHCP client and server — The arriving client joins the subnet on the right with DHCP server 223.1.2.5 and router interface 223.1.2.9.](../../assets/net/drawings/fig-4-23-en.svg)

<a id="b57"></a>

[Figure 4.23](net-4-3.md#b58): DHCP client and server

<a id="b59"></a>

For a newly arriving host, the DHCP protocol is a four-step process, as shown in [Figure 4.24](net-4-3.md#b63) for the network setting shown in [Figure 4.23](net-4-3.md#b58). In this figure, `yiaddr` (as in “your Internet address”) indicates the address being allocated to the newly arriving client. The four steps are:

<a id="b60"></a>

- <em>DHCP server discovery.</em> The first task of a newly arriving host is to find a DHCP server with which to interact. This is done using a <strong>DHCP discover message</strong>, which a client sends within a UDP packet to port 67. The UDP packet is encapsulated in an IP datagram. But to whom should this datagram be sent? The host doesn’t even know the IP address of the network to which it is attaching, much less the address of a DHCP server for this network. Given this, the DHCP client creates an IP datagram containing its DHCP discover message along with the broadcast destination IP address of <span style="border-bottom:1px dotted currentColor" data-gap="444-1">255.255.255.255</span> and a “this host” source IP address of <span style="border-bottom:1px dotted currentColor" data-gap="444-2">0.0.0.0.</span> The DHCP client passes the IP datagram to the link layer, which then broadcasts this frame to all nodes attached to the subnet (we will cover the details of link-layer broadcasting in [Section 6.4](net-6-4.md)).

<a id="b61"></a>

- <em>DHCP server offer(s).</em> A DHCP server receiving a DHCP discover message responds to the client with a <strong>DHCP offer message</strong> that is broadcast to all nodes on the subnet, again using the IP broadcast address of <span style="border-bottom:1px dotted currentColor" data-gap="445-1">255.255.255.255.</span> (You might want to think about why this server reply must also be broadcast). Since several DHCP servers can be present on the subnet, the client may find itself in the enviable position of being able to choose from among several offers. Each server offer message contains the transaction ID of the received discover message, the proposed IP address for the client, the network mask, and an IP <strong>address lease time</strong>— the amount of <span style="border-bottom:1px dotted currentColor" data-gap="445-2">time for which the IP address will be valid.</span>

<a id="b63"></a>

![Figure 4.24 · DHCP client-server interaction — The arriving client and server 223.1.2.5 use transaction ID 654 for discovery and offer, then 655 for request and acknowledgment. The lease for 223.1.2.4 lasts 3600 seconds.](../../assets/net/drawings/fig-4-24-en.svg)

**Data from the figure**

DHCP messages

| Field | DHCPDISCOVER | DHCPOFFER | DHCPREQUEST | DHCPACK |
| --- | --- | --- | --- | --- |
| src | 0.0.0.0, 68 | 223.1.2.5, 67 | 0.0.0.0, 68 | 223.1.2.5, 67 |
| dest | 255.255.255.255,67 | 255.255.255.255,68 | 255.255.255.255, 67 | 255.255.255.255,68 |
| yiaddr | 0.0.0.0 | 223.1.2.4 | 223.1.2.4 | 223.1.2.4 |
| transaction ID | 654 | 654 | 655 | 655 |
| DHCP server ID |   | 223.1.2.5 | 223.1.2.5 | 223.1.2.5 |
| Lifetime |   | 3600 secs | 3600 secs | 3600 secs |

<a id="b62"></a>

[Figure 4.24](net-4-3.md#b63): DHCP client-server interaction

<a id="b64"></a>

Once the client receives the DHCP ACK, the interaction is complete and the client can use the DHCP-allocated IP address for the lease duration. Since a client may want to use its address beyond the lease’s expiration, DHCP also provides a mechanism that allows a client to renew its lease on an IP address.

<a id="b65"></a>

From a mobility aspect, DHCP does have one very significant shortcoming. Since a new IP address is obtained from DHCP each time a node connects to a new subnet, a TCP connection to a remote application cannot be maintained as a mobile node moves between subnets. In [Chapter 7](net-7.md), we will learn how mobile cellular networks allow a host to retain its IP address and ongoing TCP connections as it moves between base stations in a provider’s cellular network. Additional details about DHCP can be found in \[Droms 2002\] and \[dhc 2025\]. An open source reference implementation of DHCP is available from the Internet Systems Consortium \[ISC 2025\].

<a id="b66"></a>

## 4.3.3 Network Address Translation (NAT)

<a id="b67"></a>

Given our discussion about Internet addresses and the <span style="border-bottom:1px dotted currentColor" data-gap="446-1">IPv4</span> datagram format, we’re now well aware that every IP-capable device needs an IP address. With the proliferation of small office, home office (SOHO) subnets, this would seem to imply that whenever a SOHO wants to install a LAN to connect multiple machines, a range of addresses would need to be allocated by the ISP to cover all of the SOHO’s IP devices (including phones, tablets, gaming devices, IP TVs, printers and more). If the subnet grew bigger, a larger block of addresses would have to be allocated. But what if the ISP had already allocated the contiguous portions of the SOHO network’s current address range? And what typical homeowner wants (or should need) to know how to manage IP addresses in the first place? Fortunately, there is a simpler approach to address allocation that has found increasingly widespread use in such scenarios: <strong>network address translation (NAT)</strong> \[RFC 2663; RFC 3022; Huston 2004, Zhang 2007; Huston 2017\].

<a id="b68"></a>

[Figure 4.25](net-4-3.md#b70) shows the operation of a NAT-enabled router. The NAT-enabled router, residing in the home, has an interface that is part of the home network on the right of [Figure 4.25](net-4-3.md#b70). Addressing within the home network is exactly as we have seen above—all four interfaces in the home network have the same subnet address of <span style="border-bottom:1px dotted currentColor" data-gap="447-1">10.0.0.0/24.</span> The address space <span style="border-bottom:1px dotted currentColor" data-gap="447-2">10.0.0.0/8</span> is one of three portions of the IP address space that is reserved in \[RFC 1918\] for a <strong>private network</strong> or a <strong>realm with private addresses</strong>, such as the home network in [Figure 4.25](net-4-3.md#b70). A realm with private addresses refers to a network whose addresses only have meaning to devices within that network. To see why this is important, consider the fact that there are hundreds of thousands of home networks, many using the same address space, <span style="border-bottom:1px dotted currentColor" data-gap="447-3">10.0.0.0/24.</span> Devices within a given home network can send packets to each other using <span style="border-bottom:1px dotted currentColor" data-gap="447-4">10.0.0.0/24</span> addressing. However, packets forwarded <em>beyond</em> the home network into the larger global Internet clearly cannot use these addresses (as either a source or a destination address) because there are hundreds of thousands of networks using this block of addresses. That is, the <span style="border-bottom:1px dotted currentColor" data-gap="447-5">10.0.0.0/24</span> addresses can only have meaning within the given home network. But if private addresses only have meaning within a given network, how is addressing handled when packets are sent to or received from the global Internet, where addresses are necessarily unique? The answer lies in understanding NAT.

> 中文第 8 版第 245 页　（仅供参校）第 8 版将家庭子网标为 10.0.0.0/24，它位于 RFC 1918 保留的专用地址块 10.0.0.0/8 中。

<a id="b70"></a>

![Figure 4.25 · Network address translation — The NAT router maps 10.0.0.1 port 3345 to 138.76.29.7 port 5001 for a request to 128.119.40.186 port 80. The reverse mapping rewrites the destination of the reply.](../../assets/net/drawings/fig-4-25-en.svg)

**Data from the figure**

NAT translation table

| WAN side | LAN side |
| --- | --- |
| 138.76.29.7, 5001 | 10.0.0.1, 3345 |
| . . . | . . . |

<a id="b69"></a>

[Figure 4.25](net-4-3.md#b70): Network address translation

<a id="b71"></a>

The NAT-enabled router does not <em>look</em> like a router to the outside world. Instead the NAT router behaves to the outside world as a <em>single</em> device with a <em>single</em> IP address. In [Figure 4.25](net-4-3.md#b70), all traffic leaving the home router for the larger Internet has a source IP address of <span style="border-bottom:1px dotted currentColor" data-gap="447-6">138.76.29.7,</span> and all traffic entering the home router must have a destination address of <span style="border-bottom:1px dotted currentColor" data-gap="447-7">138.76.29.7.</span> In essence, the NAT-enabled router is hiding the details of the home network from the outside world. (As an aside, you might wonder where the home network computers get their addresses and where the router gets its single IP address. Often, the answer is the same—DHCP! The router gets its address from the ISP’s DHCP server, and the router runs a DHCP server to provide addresses to computers within the NAT-DHCP-router-controlled home network’s address space.)

<a id="b72"></a>

If all datagrams arriving at the NAT router from the WAN have the same destination IP address (specifically, that of the WAN-side interface of the NAT router), then how does the router know the internal host to which it should forward a given datagram? The trick is to use a <strong>NAT translation table</strong> at the NAT router, and to include port numbers as well as IP addresses in the table entries.

<a id="b73"></a>

Consider the example in [Figure 4.25](net-4-3.md#b70). Suppose a user sitting in a home network behind host <span style="border-bottom:1px dotted currentColor" data-gap="448-1">10.0.0.1</span> requests a Web page on some Web server (port <span style="border-bottom:1px dotted currentColor" data-gap="448-2">80</span>) with IP address <span style="border-bottom:1px dotted currentColor" data-gap="448-3">128.119.40.186.</span> The host <span style="border-bottom:1px dotted currentColor" data-gap="448-4">10.0.0.1</span> assigns the (arbitrary) source port number <span style="border-bottom:1px dotted currentColor" data-gap="448-5">3345</span> and sends the datagram into the LAN. The NAT router receives the datagram, generates a new source port number <span style="border-bottom:1px dotted currentColor" data-gap="448-6">5001</span> for the datagram, replaces the source IP address with its WAN-side IP address <span style="border-bottom:1px dotted currentColor" data-gap="448-7">138.76.29.7,</span> and replaces the original source port number <span style="border-bottom:1px dotted currentColor" data-gap="448-8">3345</span> with the new source port number <span style="border-bottom:1px dotted currentColor" data-gap="448-9">5001.</span> When generating a new source port number, the NAT router can select any source port number that is not currently in the NAT translation table. (Note that because a port number field is <span style="border-bottom:1px dotted currentColor" data-gap="448-10">16 bits</span> long, the NAT protocol can support over <span style="border-bottom:1px dotted currentColor" data-gap="448-11">60,000</span> simultaneous connections with a single WAN-side IP address for the router!) NAT in the router also adds an entry to its NAT translation table. The Web server, blissfully unaware that the arriving datagram containing the HTTP request has been manipulated by the NAT router, responds with a datagram whose destination address is the IP address of the NAT router, and whose destination port number is <span style="border-bottom:1px dotted currentColor" data-gap="448-12">5001.</span> When this datagram arrives at the NAT router, the router indexes the NAT translation table using the destination IP address and destination port number to obtain the appropriate IP address <span style="border-bottom:1px dotted currentColor" data-gap="448-13">(10.0.0.1)</span> and destination port number <span style="border-bottom:1px dotted currentColor" data-gap="448-14">(3345)</span> for the browser in the home network. The router then rewrites the datagram’s <span style="border-bottom:1px dotted currentColor" data-gap="449-1">destination address and destination port number and forwards the datagram into the home network.</span>

> 中文第 8 版第 246 页　（仅供参校）第 8 版举例时指出端口号占 16 比特，单个外网地址可对应超过 60 000 条并发连接，回包的目的地址和端口在本例中还原为 10.0.0.1 和 3345。

<a id="b74"></a>

As suggested in [Figure 4.25](net-4-3.md#b70), NAT is widely used in home and enterprise networks, that is, the edge network to which user devices are directly attached. Indeed, the IP address assigned to your laptop or phone in almost any network that you join will have a private network prefix of <span style="border-bottom:1px dotted currentColor" data-gap="449-2">10.0.0.0/8,</span> <span style="border-bottom:1px dotted currentColor" data-gap="449-3">172.16.0.0/12,</span> or <span style="border-bottom:1px dotted currentColor" data-gap="449-4">192.168.0.0/16.</span> But NAT is useful for ISPs as well. Consider, for example, a cable-based access network provider that needs to assign IP addresses to the interfaces of tens of thousands of home gateway routers in its network (with each of those home networks also using NAT internally, as in [Figure 4.25](net-4-3.md#b70)). Rather than assign public addresses to all of these home routers, the ISP would also prefer to use NAT to assign private IP addresses to these routers. In this case, a datagram sourced at a device within the home would pass through <em>two</em> NAT’ed networks on its way to the larger Internet—the home network, and the ISP network. So-called <strong>Carrier-grade NAT</strong> implements NAT translation at high-speeds for a large number of devices within ISPs. Additionally, \[RFC 6598\] created a new private address block, <span style="border-bottom:1px dotted currentColor" data-gap="449-5">100.64.0.0/10,</span> for ISP-only use. This was done to avoid the case of a first hop home/enterprise NAT and an ISP NAT choosing to use overlapping private IP address spaces.

<a id="b75"></a>

NAT has enjoyed widespread deployment in recent years. But NAT is not without detractors. First, one might argue that, port numbers are meant to be used for addressing processes, not for addressing hosts. This violation can indeed cause problems for servers running on the home network, since, as we have seen in [Chapter 2](net-2.md), server processes wait for incoming requests at well-known port numbers and peers in a <span style="border-bottom:1px dotted currentColor" data-gap="449-6">P2P</span> protocol need to accept incoming connections when acting as servers. How can one peer connect to another peer that is behind a NAT server, and has a DHCP-provided NAT address? Technical solutions to these problems include <strong>NAT traversal</strong> tools \[RFC 5389, RFC 5128, Ford 2005\].

<a id="b76"></a>

More “philosophical” arguments have also been raised against NAT by architectural purists. Here, the concern is that routers are meant to be layer 3 (i.e., network-layer) devices, and should process packets only up to the network layer. NAT violates this principle that hosts should be talking directly with each other, without interfering nodes modifying IP addresses, much less port numbers. We’ll return to this debate later in [Section 4.5](net-4-5.md), when we cover middleboxes.

> See also  [Section 4.4.4](net-4-4.md#b47) The debate over NAT and network layering

<a id="b77"></a>

### Focus on Security

<a id="b78"></a>

#### Inspecting Datagrams: Firewalls and Intrusion Detection Systems

<a id="b79"></a>

Suppose you are assigned the task of administering a home, departmental, university, or corporate network. Attackers, knowing the IP address range of your network, can easily send IP datagrams to addresses in your range. These datagrams can do all kinds of devious things, including mapping your network with ping sweeps and port scans, crashing vulnerable hosts with malformed packets, scanning for open <span style="border-bottom:1px dotted currentColor" data-gap="450-1">TCP/UDP</span> ports on servers in your network, and infecting hosts by including malware in the packets. As the network administrator, what are you going to do about all those bad guys out there, each capable of sending malicious packets into your network? Two popular defense mechanisms to malicious packet attacks are firewalls and intrusion detection systems (IDSs).

<a id="b80"></a>

As a network administrator, you may first try installing a firewall between your network and the Internet. (Most access routers today have firewall capability.) Firewalls inspect the datagram and segment header fields, denying suspicious datagrams entry into the internal network. For example, a firewall may be configured to block all ICMP echo request packets (see [Section 5.6](net-5-6.md)), thereby preventing an attacker from doing a traditional port scan across your IP address range. Firewalls can also block packets based on source and destination IP addresses and port numbers. Additionally, firewalls can be configured to track TCP connections, granting entry only to datagrams that belong to approved connections.

<a id="b81"></a>

Additional protection can be provided with an IDS. An IDS, typically situated at the network boundary, performs “deep packet inspection,” examining not only header fields but also the payloads in the datagram (including application-layer data). An IDS has a database of packet signatures that are known to be part of attacks. This database is automatically updated as new attacks are discovered. As packets pass through the IDS, the IDS attempts to match header fields and payloads to the signatures in its signature database. If such a match is found, an alert is created. An intrusion prevention system (IPS) is similar to an IDS, except that it actually blocks packets in addition to creating alerts. We’ll explore firewalls and IDSs in more detail in [Section 4.5](net-4-5.md) and in again [Chapter 8](net-8.md).

> See also  [Section 4.4.4](net-4-4.md#b47) Security services provided by middleboxes · [Section 8.9](net-8-9.md) Firewalls and intrusion detection systems

<a id="b82"></a>

Can firewalls and IDSs fully shield your network from all attacks? The answer is clearly no, as attackers continually find new attacks for which signatures are not yet available. But firewalls and traditional signature-based IDSs are useful in protecting your network from known attacks.

<a id="b83"></a>

## 4.3.4 IPV6

<a id="b84"></a>

In the early 1990s, the Internet Engineering Task Force began an effort to develop a successor to the <span style="border-bottom:1px dotted currentColor" data-gap="451-1">IPv4</span> protocol. A prime motivation for this effort was the realization that the <span style="border-bottom:1px dotted currentColor" data-gap="451-2">32-bit</span> <span style="border-bottom:1px dotted currentColor" data-gap="451-3">IPv4</span> address space was beginning to be used up, with new subnets and IP nodes being attached to the Internet (and being allocated unique IP addresses) at a breathtaking rate. To respond to this need for a large IP address space, a new IP protocol, <span style="border-bottom:1px dotted currentColor" data-gap="451-4">IPv6,</span> was developed. The designers of <span style="border-bottom:1px dotted currentColor" data-gap="451-5">IPv6</span> also took this opportunity to tweak and augment other aspects of <span style="border-bottom:1px dotted currentColor" data-gap="451-6">IPv4,</span> based on the accumulated operational experience with <span style="border-bottom:1px dotted currentColor" data-gap="451-7">IPv4.</span>

<a id="b85"></a>

The point in time when <span style="border-bottom:1px dotted currentColor" data-gap="451-8">IPv4</span> addresses would be completely allocated (and hence no new networks could attach to the Internet) was the subject of considerable debate. The estimates of the two leaders of the IETF’s Address Lifetime Expectations working group were that addresses would become exhausted in 2008 and 2018, respectively \[Solensky 1996\]. In February 2011, IANA allocated out the last remaining pool of unassigned <span style="border-bottom:1px dotted currentColor" data-gap="452-1">IPv4</span> addresses to a regional registry. While these registries still have available <span style="border-bottom:1px dotted currentColor" data-gap="452-2">IPv4</span> addresses within their pool, once these addresses are exhausted, there are no more available address blocks that can be allocated from a central pool \[Huston 2011a\]. A recent survey of <span style="border-bottom:1px dotted currentColor" data-gap="452-3">IPv4</span> address-space exhaustion, and the steps taken to prolong the life of the address space is \[Richter 2015\]; a recent analysis of <span style="border-bottom:1px dotted currentColor" data-gap="452-4">IPv4</span> address use is \[Huston 2025\].

<a id="b86"></a>

Although the mid-1990s estimates of <span style="border-bottom:1px dotted currentColor" data-gap="452-5">IPv4</span> address depletion suggested that a considerable amount of time might be left until the <span style="border-bottom:1px dotted currentColor" data-gap="452-6">IPv4</span> address space was exhausted, it was realized that considerable time would be needed to deploy a new technology on such an extensive scale, and so the process to develop IP version 6 <span style="border-bottom:1px dotted currentColor" data-gap="452-7">(IPv6)</span> \[RFC 2460\] was begun \[RFC 1752\]. (An often-asked question is what happened to <span style="border-bottom:1px dotted currentColor" data-gap="452-8">IPv5?</span> It was initially envisioned that the <span style="border-bottom:1px dotted currentColor" data-gap="452-9">ST-2</span> protocol would become <span style="border-bottom:1px dotted currentColor" data-gap="452-10">IPv5,</span> but <span style="border-bottom:1px dotted currentColor" data-gap="452-11">ST-2</span> was later dropped.) An excellent source of information about <span style="border-bottom:1px dotted currentColor" data-gap="452-12">IPv6</span> is \[Huitema 1998\].

<a id="b87"></a>

### IPV6 Datagram Format

<a id="b88"></a>

The format of the <span style="border-bottom:1px dotted currentColor" data-gap="452-13">IPv6</span> datagram is shown in [Figure 4.26](net-4-3.md#b93). The most important changes introduced in <span style="border-bottom:1px dotted currentColor" data-gap="452-14">IPv6</span> are evident in the datagram format:

<a id="b89"></a>

- <em>Expanded addressing capabilities.</em> <span style="border-bottom:1px dotted currentColor" data-gap="452-15">IPv6</span> increases the size of the IP address from <span style="border-bottom:1px dotted currentColor" data-gap="452-16">32</span> to <span style="border-bottom:1px dotted currentColor" data-gap="452-17">128 bits.</span> This ensures that the world won’t run out of IP addresses. Now, every grain of sand on the planet can be IP-addressable. In addition to unicast and multicast addresses, <span style="border-bottom:1px dotted currentColor" data-gap="452-18">IPv6</span> has introduced a new type of address, called an <strong>anycast address</strong>, that allows a datagram to be delivered to any one of a group of hosts. (This feature could be used, for example, to send an HTTP GET to the nearest of a number of mirror sites that contain a given document.)

<a id="b90"></a>

- <em>A streamlined</em> <span style="border-bottom:1px dotted currentColor" data-gap="453-1">40-byte</span> <em>header.</em> As discussed below, a number of <span style="border-bottom:1px dotted currentColor" data-gap="453-2">IPv4</span> fields have been dropped or made optional. The resulting <span style="border-bottom:1px dotted currentColor" data-gap="453-3">40-byte</span> fixed-length header allows for faster processing of the IP datagram by a router. A new encoding of options allows for more flexible options processing.

<a id="b91"></a>

- <em>Flow labeling.</em> <span style="border-bottom:1px dotted currentColor" data-gap="453-4">IPv6</span> has an elusive definition of a <strong>flow</strong>. RFC 2460 states that this allows “labeling of packets belonging to particular flows for which the sender requests special handling, such as a non-default quality of service or real-time service.” For example, audio and video transmission might likely be treated as a flow. On the other hand, the more traditional applications, such as file transfer and e-mail, might not be treated as flows. It is possible that the traffic carried by a high-priority user (for example, someone paying for better service for their traffic) might also be treated as a <span style="border-bottom:1px dotted currentColor" data-gap="453-14">flow.</span>

<a id="b93"></a>

<table><caption>32 bits</caption><tbody><tr><td>Version</td><td colspan="2">Traffic class</td><td colspan="5">Flow label</td></tr><tr><td colspan="4">Payload length</td><td colspan="2">Next hdr</td><td colspan="2">Hop limit</td></tr><tr><td colspan="8">Source address (128 bits)</td></tr><tr><td colspan="8">Destination address (128 bits)</td></tr><tr><td colspan="8">Data</td></tr></tbody></table>

<a id="b92"></a>

[Figure 4.26](net-4-3.md#b93): IPV6 datagram format

<a id="b94"></a>

As noted above, a comparison of [Figure 4.26](net-4-3.md#b93) with [Figure 4.17](net-4-3.md#b15) reveals the simpler, more streamlined structure of the <span style="border-bottom:1px dotted currentColor" data-gap="453-5">IPv6</span> datagram. The following fields are defined in <span style="border-bottom:1px dotted currentColor" data-gap="453-6">IPv6:</span>

<a id="b95"></a>

- <em>Version.</em> This <span style="border-bottom:1px dotted currentColor" data-gap="453-7">4-bit</span> field identifies the IP version number. Not surprisingly, <span style="border-bottom:1px dotted currentColor" data-gap="453-8">IPv6</span> carries a value of <span style="border-bottom:1px dotted currentColor" data-gap="453-9">6</span> in this field. Note that putting a <span style="border-bottom:1px dotted currentColor" data-gap="453-10">4</span> in this field does not create a valid <span style="border-bottom:1px dotted currentColor" data-gap="453-11">IPv4</span> datagram. (If it did, life would be a lot simpler—see the discussion below regarding the transition from <span style="border-bottom:1px dotted currentColor" data-gap="453-12">IPv4</span> to <span style="border-bottom:1px dotted currentColor" data-gap="453-13">IPv6.)</span>

<a id="b96"></a>

- <em>Traffic class.</em> The <span style="border-bottom:1px dotted currentColor" data-gap="454-1">8-bit</span> traffic class field, like the TOS field in <span style="border-bottom:1px dotted currentColor" data-gap="454-2">IPv4,</span> can be used to give priority to certain datagrams within a flow, or it can be used to give priority to datagrams from certain applications (for example, voice-over-IP) over datagrams from other applications (for example, SMTP e-mail).

<a id="b97"></a>

- <em>Flow label.</em> As discussed above, this <span style="border-bottom:1px dotted currentColor" data-gap="454-3">20-bit</span> field is used to identify a flow of datagrams.

<a id="b98"></a>

- <em>Payload length.</em> This <span style="border-bottom:1px dotted currentColor" data-gap="454-4">16-bit</span> value is treated as an unsigned integer giving the number of bytes in the <span style="border-bottom:1px dotted currentColor" data-gap="454-5">IPv6</span> datagram following the fixed-length, <span style="border-bottom:1px dotted currentColor" data-gap="454-6">40-byte</span> datagram header.

> 中文第 8 版第 249 页　（仅供参校）第 8 版中 IPv6 的流量类型、流标签、有效载荷长度字段依次占 8、20、16 比特，有效载荷长度不计固定的 40 字节基本首部。

<a id="b99"></a>

- <em>Next header.</em> This field identifies the protocol to which the contents (data field) of this datagram will be delivered (for example, to TCP or UDP). The field uses the same values as the protocol field in the <span style="border-bottom:1px dotted currentColor" data-gap="454-7">IPv4</span> header.

<a id="b100"></a>

- <em>Hop limit.</em> The contents of this field are decremented by one by each router that forwards the datagram. If the hop limit count reaches zero, a router must discard that datagram.

<a id="b101"></a>

- <em>Source and destination addresses.</em> The various formats of the <span style="border-bottom:1px dotted currentColor" data-gap="454-8">IPv6</span> <span style="border-bottom:1px dotted currentColor" data-gap="454-9">128-bit</span> address are described in RFC 4291.

<a id="b102"></a>

- <em>Data.</em> This is the payload portion of the <span style="border-bottom:1px dotted currentColor" data-gap="454-10">IPv6</span> datagram. When the datagram reaches its destination, the payload will be removed from the IP datagram

<a id="b103"></a>

The discussion above identified the purpose of the fields that are included in the <span style="border-bottom:1px dotted currentColor" data-gap="454-11">IPv6</span> datagram. Comparing the <span style="border-bottom:1px dotted currentColor" data-gap="454-12">IPv6</span> datagram format in [Figure 4.26](net-4-3.md#b93) with the <span style="border-bottom:1px dotted currentColor" data-gap="454-13">IPv4</span> datagram format that we saw in [Figure 4.17](net-4-3.md#b15), we notice that several fields appearing in the <span style="border-bottom:1px dotted currentColor" data-gap="454-14">IPv4</span> datagram are no longer present in the <span style="border-bottom:1px dotted currentColor" data-gap="454-15">IPv6</span> datagram:

<a id="b104"></a>

- <em>Fragmentation/reassembly.</em> <span style="border-bottom:1px dotted currentColor" data-gap="455-1">IPv6</span> does not allow for fragmentation and reassembly at intermediate routers; these operations can be performed only by the source and destination. If an <span style="border-bottom:1px dotted currentColor" data-gap="455-2">IPv6</span> datagram received by a router is too large to be forwarded over the outgoing link, the router simply drops the datagram and sends a “Packet Too Big” ICMP error message (see [Section 5.6](net-5-6.md)) back to the sender. The sender can then resend the data, using a smaller IP datagram size. Fragmentation and reassembly is a time-consuming operation; removing this functionality from the routers and placing it squarely in the end systems considerably speeds up IP forwarding within the network.

<a id="b105"></a>

- <em>Header checksum.</em> Because the transport-layer (for example, TCP and UDP) and link-layer (for example, Ethernet) protocols in the Internet layers perform checksumming, the designers of IP probably felt that this functionality was sufficiently redundant in the network layer that it could be removed. Once again, fast processing of IP packets was a central concern. Recall from our discussion of <span style="border-bottom:1px dotted currentColor" data-gap="455-3">IPv4</span> in [Section 4.3.1](net-4-3.md#b2) that since the <span style="border-bottom:1px dotted currentColor" data-gap="455-4">IPv4</span> header contains a TTL field (similar to the hop limit field in <span style="border-bottom:1px dotted currentColor" data-gap="455-5">IPv6),</span> the <span style="border-bottom:1px dotted currentColor" data-gap="455-6">IPv4</span> header checksum needed to be recomputed at every router. As with fragmentation and reassembly, this too was a costly operation in <span style="border-bottom:1px dotted currentColor" data-gap="455-7">IPv4.</span>

<a id="b106"></a>

- <em>Options.</em> An options field is no longer a part of the standard IP header. However, it has not gone away. Instead, the options field is one of the possible next headers pointed to from within the <span style="border-bottom:1px dotted currentColor" data-gap="455-8">IPv6</span> header. That is, just as TCP or UDP protocol headers can be the next header within an IP packet, so too can an options field. The removal of the options field results in a fixed-length, <span style="border-bottom:1px dotted currentColor" data-gap="455-9">40-byte</span> IP header.

<a id="b107"></a>

### Transitioning from IPV4 to IPV6

<a id="b108"></a>

Now that we have seen the technical details of <span style="border-bottom:1px dotted currentColor" data-gap="455-10">IPv6,</span> let us consider a very practical matter: How will the public Internet, which is based on <span style="border-bottom:1px dotted currentColor" data-gap="455-11">IPv4,</span> be transitioned to <span style="border-bottom:1px dotted currentColor" data-gap="455-12">IPv6?</span> The problem is that while new <span style="border-bottom:1px dotted currentColor" data-gap="455-13">IPv6</span>-capable systems can be made backward-compatible, that is, can send, route, and receive <span style="border-bottom:1px dotted currentColor" data-gap="456-1">IPv4</span> datagrams, already deployed <span style="border-bottom:1px dotted currentColor" data-gap="456-2">IPv4</span>-capable systems are not capable of handling <span style="border-bottom:1px dotted currentColor" data-gap="456-3">IPv6</span> datagrams. Several options are possible \[Huston 2011b, RFC 4213\].

<a id="b109"></a>

One option would be to declare a flag day—a given time and date when all Internet machines would be turned off and upgraded from <span style="border-bottom:1px dotted currentColor" data-gap="456-4">IPv4</span> to <span style="border-bottom:1px dotted currentColor" data-gap="456-5">IPv6.</span> The last major technology transition (from using NCP to using TCP for reliable transport service) occurred almost 40 years ago. Even back then \[RFC 801\], when the Internet was tiny and still being administered by a small number of “wizards,” it was realized that such a flag day was not possible. A flag day involving billions of devices is even more unthinkable today.

<a id="b110"></a>

The approach to <span style="border-bottom:1px dotted currentColor" data-gap="456-6">IPv4-to-IPv6</span> transition that has been most widely adopted in practice involves <strong>tunneling</strong> \[RFC 4213\]. The basic idea behind tunneling—a key concept with applications in many other scenarios beyond <span style="border-bottom:1px dotted currentColor" data-gap="456-7">IPv4-to-IPv6</span> transition, including wide use in the all-IP cellular networks that we’ll cover in [Chapter 7](net-7.md)—is the following. Suppose two <span style="border-bottom:1px dotted currentColor" data-gap="456-8">IPv6</span> nodes (in this example, <span style="border-bottom:1px dotted currentColor" data-gap="456-9">B</span> and <span style="border-bottom:1px dotted currentColor" data-gap="456-10">E</span> in [Figure 4.27](net-4-3.md#b112)) want to interoperate using <span style="border-bottom:1px dotted currentColor" data-gap="456-11">IPv6</span> datagrams but are connected to each other by intervening <span style="border-bottom:1px dotted currentColor" data-gap="456-12">IPv4</span> routers. We refer to the intervening set of <span style="border-bottom:1px dotted currentColor" data-gap="456-13">IPv4</span> routers between two <span style="border-bottom:1px dotted currentColor" data-gap="456-14">IPv6</span> routers as a <strong>tunnel</strong>, as illustrated in [Figure 4.27](net-4-3.md#b112). With tunneling, the <span style="border-bottom:1px dotted currentColor" data-gap="456-15">IPv6</span> node on the sending side of the tunnel (in this example, <span style="border-bottom:1px dotted currentColor" data-gap="456-16">B)</span> takes the <em>entire</em> <span style="border-bottom:1px dotted currentColor" data-gap="456-17">IPv6</span> datagram and puts it in the data (payload) field of an <span style="border-bottom:1px dotted currentColor" data-gap="456-18">IPv4</span> datagram. This <span style="border-bottom:1px dotted currentColor" data-gap="456-19">IPv4</span> datagram is then addressed to the <span style="border-bottom:1px dotted currentColor" data-gap="456-20">IPv6</span> node on the receiving side of the tunnel (in this example, <span style="border-bottom:1px dotted currentColor" data-gap="456-21">E)</span> and sent to the first node in the tunnel (in this example, <span style="border-bottom:1px dotted currentColor" data-gap="456-22">C).</span> The intervening <span style="border-bottom:1px dotted currentColor" data-gap="456-23">IPv4</span> routers in the tunnel route this <span style="border-bottom:1px dotted currentColor" data-gap="456-24">IPv4</span> datagram among themselves, just as they would any other datagram, blissfully unaware that the <span style="border-bottom:1px dotted currentColor" data-gap="456-25">IPv4</span> datagram itself contains a complete <span style="border-bottom:1px dotted currentColor" data-gap="456-26">IPv6</span> datagram. The <span style="border-bottom:1px dotted currentColor" data-gap="456-27">IPv6</span> node on the receiving side of the tunnel eventually receives the <span style="border-bottom:1px dotted currentColor" data-gap="456-28">IPv4</span> datagram (it is the destination of the <span style="border-bottom:1px dotted currentColor" data-gap="456-29">IPv4</span> datagram!), determines that the <span style="border-bottom:1px dotted currentColor" data-gap="456-30">IPv4</span> datagram contains an <span style="border-bottom:1px dotted currentColor" data-gap="456-31">IPv6</span> datagram (by observing that the protocol number field in the <span style="border-bottom:1px dotted currentColor" data-gap="456-32">IPv4</span> datagram is <span style="border-bottom:1px dotted currentColor" data-gap="456-33">41</span> \[RFC 4213\], indicating that the <span style="border-bottom:1px dotted currentColor" data-gap="456-34">IPv4</span> payload is a <span style="border-bottom:1px dotted currentColor" data-gap="456-35">IPv6</span> datagram), extracts the <span style="border-bottom:1px dotted currentColor" data-gap="456-36">IPv6</span> datagram, and then routes the <span style="border-bottom:1px dotted currentColor" data-gap="456-37">IPv6</span> datagram exactly as it would if it had received the <span style="border-bottom:1px dotted currentColor" data-gap="456-38">IPv6</span> datagram from a directly connected <span style="border-bottom:1px dotted currentColor" data-gap="456-39">IPv6</span> neighbor.

<a id="b112"></a>

![Figure 4.27 · Tunneling — An IPv6 datagram from A to F is carried inside IPv4 from B to E. Routers C and D see the outer IPv4 header.](../../assets/net/drawings/fig-4-27-en.svg)

<a id="b111"></a>

[Figure 4.27](net-4-3.md#b112): Tunneling

<a id="b113"></a>

We end this section by noting that while the adoption of <span style="border-bottom:1px dotted currentColor" data-gap="457-1">IPv6</span> was initially slow to take off \[Lawton 2001; Huston 2008b\], momentum has been building. \[NIST IPv6 2025\] surveyed nearly <span data-gap="457-2">[…]</span> US government domains and found approximately <span data-gap="457-3">[…]</span> percent of mail, web and DNS services were configured for <span style="border-bottom:1px dotted currentColor" data-gap="457-4">IPv6.</span> On the client side, Google reports that nearly <span data-gap="457-5">[…]</span> percent of the clients accessing Google services do so via <span style="border-bottom:1px dotted currentColor" data-gap="457-6">IPv6</span> \[Google IPv6 2025\]. In 2022, Akamai noted that end-user adoption levels of approximately <span data-gap="457-7">[…]</span> to <span data-gap="457-8">[…]</span> percent range for <span data-gap="457-9">[…]</span> of the top <span data-gap="457-10">[…]</span> global economies, based on the percentage of requests to the Akamai CDN to <span data-gap="457-11">[…]</span> dual-stacked content. \[Nygren 2022\] To put the growth of these numbers in perspective, Google reported an <span style="border-bottom:1px dotted currentColor" data-gap="457-12">IPv6</span> adoption rate of just <span data-gap="457-13">[…]</span> percent in 2012. The proliferation of devices such as IP-enabled phones and other portable devices provides an additional push for more widespread deployment of <span style="border-bottom:1px dotted currentColor" data-gap="457-14">IPv6.</span>

<a id="b114"></a>

One important lesson that we can learn from the <span style="border-bottom:1px dotted currentColor" data-gap="457-15">IPv6</span> experience is that it is enormously difficult to change network-layer protocols. Since the early 1990s, numerous new network-layer protocols have been trumpeted as the next major revolution for the Internet, but most of these protocols have had limited penetration to date. These protocols include <span style="border-bottom:1px dotted currentColor" data-gap="458-1">IPv6,</span> multicast protocols, and resource reservation protocols; a discussion of these latter two classes of protocols can be found in the online supplement to this text. Indeed, introducing new protocols into the network layer is like replacing the foundation of a house—it is difficult to do without tearing the whole house down or at least temporarily relocating the house’s residents. On the other hand, the Internet has witnessed rapid deployment of new protocols at the application layer. The classic examples, of course, are the Web, messaging, streaming media, video conferencing, distributed games, and various forms of social media. Introducing new application-layer protocols is like adding a new layer of paint to a house—it is relatively easy to do, and if you choose an attractive color, others in the neighborhood will copy you. In summary, in the future, we can certainly expect to see changes in the Internet’s network layer, but these changes will likely occur on a time scale that is much slower than the changes that will occur at the application layer.
