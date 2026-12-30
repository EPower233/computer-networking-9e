# 5.6 ICMP: The Internet Control Message Protocol

原版第 545–547 页 · [中文](../zh/net-5-6.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-5-6.html)

参校 · 中文第 8 版第 296 页 · 5.6 ICMP

<a id="b0"></a>

The Internet Control Message Protocol (ICMP), specified in \[RFC 792\], is used by hosts and routers to communicate network-layer information to each other. The most typical use of ICMP is for error reporting. For example, when running an HTTP session, you may have encountered an error message such as “Destination network unreachable.” This message had its origins in ICMP. At some point, an IP router was unable to find a path to the host specified in your HTTP request. That router created and sent an ICMP message to your host indicating the error.

<a id="b1"></a>

ICMP is often considered part of IP, but architecturally it lies just above IP, as ICMP messages are carried inside IP datagrams. That is, ICMP messages are carried as IP payload, just as TCP or UDP segments are carried as IP payload. Similarly, when a host receives an IP datagram with ICMP specified as the upper-layer protocol (an upper-layer protocol number of <span style="border-bottom:1px dotted currentColor" data-gap="545-1">1</span>), it demultiplexes the datagram’s contents to ICMP, just as it would demultiplex a datagram’s content to TCP or UDP.

> 中文第 8 版第 297 页　（仅供参校）第 8 版在这里列出的 ICMP 协议号为 1，随后说明差错报文带回原 IP 数据报的首部和其后的前 8 字节。

<a id="b2"></a>

ICMP messages have a type and a code field, and contain the header and the first <span style="border-bottom:1px dotted currentColor" data-gap="545-2">8 bytes</span> of the IP datagram that caused the ICMP message to be generated in the first place (so that the sender can determine the datagram that caused the error). Selected ICMP message types are shown in [Figure 5.19](net-5-6.md#b4). Note that ICMP messages are used not only for signaling error conditions.

<a id="b4"></a>

| ICMP Type | Code | Description |
| --- | --- | --- |
| 0 | 0 | echo reply (to ping) |
| 3 | 0 | destination network unreachable |
| 3 | 1 | destination host unreachable |
| 3 | 2 | destination protocol unreachable |
| 3 | 3 | destination port unreachable |
| 3 | 6 | destination network unknown |
| 3 | 7 | destination host unknown |
| 4 | 0 | source quench (congestion control) |
| 8 | 0 | echo request |
| 9 | 0 | router advertisement |
| 10 | 0 | router discovery |
| 11 | 0 | TTL expired |
| 12 | 0 | IP header bad |

<a id="b3"></a>

[Figure 5.19](net-5-6.md#b4): ICMP message types

<a id="b5"></a>

The well-known ping program sends an ICMP type <span style="border-bottom:1px dotted currentColor" data-gap="546-1">8</span> code <span style="border-bottom:1px dotted currentColor" data-gap="546-2">0</span> message to the specified host. The destination host, seeing the echo request, sends back a type <span style="border-bottom:1px dotted currentColor" data-gap="546-3">0</span> code <span style="border-bottom:1px dotted currentColor" data-gap="546-4">0</span> ICMP echo reply. Most TCP/IP implementations support the ping server directly in the operating system; that is, the server is not a process. Chapter 11 of \[Stevens 1990\] provides the source code for the ping client program. Note that the client program needs to be able to instruct the operating system to generate an ICMP message of type <span style="border-bottom:1px dotted currentColor" data-gap="546-5">8</span> code <span style="border-bottom:1px dotted currentColor" data-gap="546-6">0</span>.

<a id="b6"></a>

In [Chapter 1](net-1.md), we introduced the Traceroute program, which allows us to trace a route from a host to any other host in the world. Interestingly, Traceroute is implemented with ICMP messages. To determine the names and addresses of the routers between source and destination, Traceroute in the source sends a series of ordinary IP datagrams to the destination. Each of these datagrams carries a UDP segment with an unlikely UDP port number. The first of these datagrams has a TTL of <span style="border-bottom:1px dotted currentColor" data-gap="546-7">1</span>, the second of <span style="border-bottom:1px dotted currentColor" data-gap="546-8">2</span>, the third of <span style="border-bottom:1px dotted currentColor" data-gap="546-9">3</span>, and so on. The source also starts timers for each of the datagrams. When the <span style="border-bottom:1px dotted currentColor" data-gap="546-10"><em>n</em>th</span> datagram arrives at the <span style="border-bottom:1px dotted currentColor" data-gap="546-11"><em>n</em>th</span> router, the <span style="border-bottom:1px dotted currentColor" data-gap="546-12"><em>n</em>th</span> router observes that the TTL of the datagram has just expired. According to the rules of the IP protocol, a router must discard a datagram when the datagram’s TTL has expired. In addition, the router typically sends an ICMP warning message to the source (type <span style="border-bottom:1px dotted currentColor" data-gap="546-13">11</span> code <span style="border-bottom:1px dotted currentColor" data-gap="546-14">0</span>). This warning message includes the name of the router and its IP address. When this ICMP message arrives back at the source, the source obtains the round-trip time from the timer and the name and IP address of the <em>n</em>th router from the ICMP message.

<a id="b7"></a>

How does a Traceroute source know when to stop sending UDP segments? Recall that the source increments the TTL field for each datagram it sends. Thus, one of the datagrams will eventually make it all the way to the destination host. Because this datagram contains a UDP segment with an unlikely port number, the destination host sends a port unreachable ICMP message (type <span style="border-bottom:1px dotted currentColor" data-gap="547-1">3</span> code <span style="border-bottom:1px dotted currentColor" data-gap="547-2">3</span>) back to the source. When the source host receives this particular ICMP message, it knows it does not need to send additional probe packets. (The standard Traceroute program actually sends sets of three packets with the same TTL; thus, the Traceroute output provides three results for each TTL.)

<a id="b8"></a>

In this manner, the source host learns the number and the identities of routers that lie between it and the destination host and the round-trip time between the two hosts. Note that the Traceroute client program must be able to instruct the operating system to generate UDP datagrams with specific TTL values and must also be able to be notified by its operating system when ICMP messages arrive. Now that you understand how Traceroute works, you may want to go back and play with it some more.

<a id="b9"></a>

A new version of ICMP has been defined for <span style="border-bottom:1px dotted currentColor" data-gap="547-3">IPv6</span> in RFC 4443. In addition to reorganizing the existing ICMP type and code definitions, <span style="border-bottom:1px dotted currentColor" data-gap="547-4">ICMPv6</span> also added new types and codes required by the new <span style="border-bottom:1px dotted currentColor" data-gap="547-5">IPv6</span> functionality. These include the “Packet Too Big” type and an “unrecognized <span style="border-bottom:1px dotted currentColor" data-gap="547-6">IPv6</span> options” error code.

> 中文第 8 版第 298 页　（仅供参校）第 8 版将 RFC 4443 针对 IPv6 定义的协议记为 ICMPv6。
