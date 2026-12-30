# 6.7 Retrospective: A Day in the Life of a Web Page Request

原版第 664–672 页 · [中文](../zh/net-6-7.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-6-7.html)

参校 · 中文第 8 版第 355 页 · 6.7 Web 页面请求的历程

<a id="b0"></a>

Now that we’ve covered the link layer in this chapter, and the network, transport and application layers in earlier chapters, our journey down the protocol stack is complete! In the very beginning of this book ([Section 1.1](net-1-1.md)), we wrote “much of this book is concerned with computer network protocols,” and in the first five chapters, we’ve certainly seen that this is indeed the case! Before heading into the topical chapters in second part of this book, we’d like to wrap up our journey down the protocol stack by taking an integrated, holistic view of the protocols we’ve learned about so far. One way then to take this “big picture” view is to identify the many (many!) protocols that are involved in satisfying even the simplest request: downloading a Web page. [Figure 6.34](net-6-7.md#b4) illustrates our setting: a student, Bob, connects a laptop to his school’s Ethernet switch and downloads a Web page (say the home page of www.google.com). As we now know, there’s a <em>lot</em> going on “under the hood” to satisfy this seemingly simple request. A Wireshark lab at the end of this chapter examines trace files containing a number of the packets involved in similar scenarios in more detail.

<a id="b1"></a>

## 6.7.1 Getting Started: DHCP, UDP, IP, and Ethernet

<a id="b2"></a>

Let’s suppose that Bob boots up his laptop and then connects it to an Ethernet cable connected to the school’s Ethernet switch, which in turn is connected to the school’s router, as shown in [Figure 6.34](net-6-7.md#b4). The school’s router is connected to an ISP, in this example, comcast.net. In this example, comcast.net is providing the DNS service for the school; thus, the DNS server resides in the Comcast network rather than the school network. We’ll assume that the DHCP server is running within the router, as is often the case.

<a id="b4"></a>

![Figure 6.34 · A day in the life of a Web page request — The school laptop reaches Comcast’s DNS server and Google’s Web server through its Ethernet switch and gateway. Numbers refer to the steps in the text. The illustration labels the school network 68.80.2.0/24, while steps 5 and 7 give 68.85.2.0/24.](../../assets/net/drawings/fig-6-34-en.svg)

> 校注　图 6.34 把学校网段标为 68.80.2.0/24，第 5、7 步写的是 68.85.2.0/24。后者与笔记本的地址 68.85.2.101 一致。图中保留原标注。

<a id="b3"></a>

[Figure 6.34](net-6-7.md#b4): A day in the life of a Web page request: Network setting and actions

> 校注　图中校园网标为 68.80.2.0/24，笔记本和网关分别标为 68.85.2.101 和 68.85.2.1。按图示的 /24 前缀长度，这两个地址都不在图示校园网段内。

<a id="b5"></a>

When Bob first connects his laptop to the network, he can’t do anything (e.g., download a Web page) without an IP address. Thus, the first network-related action taken by Bob’s laptop is to run the DHCP protocol to obtain an IP address, as well as other information, from the local DHCP server:

<a id="b6"></a>

<strong>1.</strong> The operating system on Bob’s laptop creates a <strong>DHCP request message</strong> ([Section 4.3.3](net-4-3.md#b66)) and puts this message within a <strong>UDP segment</strong> ([Section 3.3](net-3-3.md)) with destination port <span style="border-bottom:1px dotted currentColor" data-gap="665-1">67</span> (DHCP server) and source port <span style="border-bottom:1px dotted currentColor" data-gap="665-2">68</span> (DHCP client). The UDP segment is then placed within an <strong>IP datagram</strong> ([Section 4.3.1](net-4-3.md#b2)) with a broadcast IP destination address <span style="border-bottom:1px dotted currentColor" data-gap="665-3">(255.255.255.255)</span> and a source IP address of <span style="border-bottom:1px dotted currentColor" data-gap="665-4">0.0.0.0</span>, since Bob’s laptop doesn’t yet have an IP address.

> See also  [Section 4.3.2](net-4-3.md#b17) How a host requests an address using DHCP

<a id="b7"></a>

<strong>2.</strong> The IP datagram containing the DHCP request message is then placed within an <strong>Ethernet frame</strong> ([Section 6.4.2](net-6-4.md#b40)). The Ethernet frame has a destination MAC addresses of <span style="border-bottom:1px dotted currentColor" data-gap="666-1">FF:FF:FF:FF:FF:FF</span> so that the frame will be broadcast to all devices connected to the switch (hopefully including a DHCP server); the frame’s source MAC address is that of Bob’s laptop, <span style="border-bottom:1px dotted currentColor" data-gap="666-2">00:16:D3:23:68:8A</span>.

> 中文第 8 版第 356 页　（仅供参校）第 8 版此处封装 DHCP 请求的以太网帧采用广播目的地址 FF:FF:FF:FF:FF:FF。

<a id="b8"></a>

<strong>3.</strong> The broadcast Ethernet frame containing the DHCP request is the first frame sent by Bob’s laptop to the Ethernet switch. The switch broadcasts the incoming frame on all outgoing ports, including the port connected to the router.

<a id="b9"></a>

<strong>4.</strong> The router receives the broadcast Ethernet frame containing the DHCP request on its interface with MAC address <span style="border-bottom:1px dotted currentColor" data-gap="666-3">00:22:6B:45:1F:1B</span> and the IP datagram is extracted from the Ethernet frame. The datagram’s broadcast IP destination address indicates that this IP datagram should be processed by upper layer protocols at this node, so the datagram’s payload (a UDP segment) is thus <strong>demultiplexed</strong> ([Section 3.2](net-3-2.md)) up to UDP, and the DHCP request message is extracted from the UDP segment. The DHCP server now has the DHCP request message.

<a id="b10"></a>

<strong>5.</strong> Let’s suppose that the DHCP server running within the router can allocate IP addresses in the <strong>CIDR</strong> ([Section 4.3.3](net-4-3.md#b66)) block <span style="border-bottom:1px dotted currentColor" data-gap="666-4">68.85.2.0/24</span>. In this example, all IP addresses used within the school are thus within Comcast’s address block. Let’s suppose the DHCP server allocates address <span style="border-bottom:1px dotted currentColor" data-gap="666-5">68.85.2.101</span> to Bob’s laptop. The DHCP server creates a <strong>DHCP ACK message</strong> ([Section 4.3.3](net-4-3.md#b66)) containing this IP address, as well as the IP address of the DNS server <span style="border-bottom:1px dotted currentColor" data-gap="666-6">(68.87.71.226)</span>, the IP address for the default gateway router <span style="border-bottom:1px dotted currentColor" data-gap="666-7">(68.85.2.1)</span>, and the subnet block <span style="border-bottom:1px dotted currentColor" data-gap="666-8">(68.85.2.0/24)</span> (equivalently, the “network mask”). The DHCP message is put inside a UDP segment, which is put inside an IP datagram, which is put inside an Ethernet frame. The Ethernet frame has a source MAC address of the router’s interface to the home network <span style="border-bottom:1px dotted currentColor" data-gap="666-9">(00:22:6B:45:1F:1B)</span> and a destination MAC address of Bob’s laptop <span style="border-bottom:1px dotted currentColor" data-gap="666-10">(00:16:D3:23:68:8A)</span>.

> 中文第 8 版第 356 页　（仅供参校）第 8 版中 DHCP 服务器的地址池和 DHCP ACK 给出的子网地址块均为 68.85.2.0/24，分给 Bob 的地址为 68.85.2.101。

> See also  [Section 4.3.2](net-4-3.md#b17) CIDR address blocks and DHCP acknowledgments

<a id="b11"></a>

<strong>6.</strong> The Ethernet frame containing the DHCP ACK is sent (unicast) by the router to the switch. Because the switch is <strong>self-learning</strong> ([Section 6.4.3](net-6-4.md#b73)) and previously received an Ethernet frame (containing the DHCP request) from Bob’s laptop, the switch knows to forward a frame addressed to <span style="border-bottom:1px dotted currentColor" data-gap="667-1">00:16:D3:23:68:8A</span> only to the output port leading to Bob’s laptop.

<a id="b12"></a>

<strong>7.</strong> Bob’s laptop receives the Ethernet frame containing the DHCP ACK, extracts the IP datagram from the Ethernet frame, extracts the UDP segment from the IP datagram, and extracts the DHCP ACK message from the UDP segment. Bob’s DHCP client then records its IP address and the IP address of its DNS server. It also installs the address of the default gateway into its <strong>IP forwarding table</strong> ([Section 4.1](net-4-1.md)). Bob’s laptop will send all datagrams with destination address outside of its subnet <span style="border-bottom:1px dotted currentColor" data-gap="667-2">68.85.2.0/24</span> to the default gateway. At this point, Bob’s laptop has initialized its networking <span style="border-bottom:1px dotted currentColor" data-gap="667-3">components and is ready to start fetching the Web page. (This example uses only the last two steps of the four-step DHCP exchange described in Chapter 4.)</span>

> See also  [Chapter 4](net-4.md) The four-step DHCP exchange in Section 4.3.2

<a id="b13"></a>

## 6.7.2 Still Getting Started: DNS and ARP

<a id="b14"></a>

When Bob types the URL for www.google.com into his Web browser, he begins the long chain of events that will eventually result in Google’s home page being displayed by his Web browser. Bob’s Web browser begins the process by creating a <strong>TCP socket</strong> ([Section 2.7](net-2-7.md)) that will be used to send the <strong>HTTP request</strong> ([Section 2.2](net-2-2.md)) to www.google.com. In order to create the socket, Bob’s laptop will need to know the IP address of www.google.com. We learned in [Section 2.5](net-2-5.md), that the <strong>DNS protocol</strong> is used to provide this name-to-IP-address translation service.

> See also  [Section 2.6.2](net-2-6.md#b56) How a TCP client creates a socket · [Section 2.4](net-2-4.md) How DNS maps hostnames to IP addresses

<a id="b15"></a>

<strong>8.</strong> The operating system on Bob’s laptop thus creates a <strong>DNS query message</strong> ([Section 2.5.3](net-2-5.md#b11)), putting the string “www.google.com” in the question section of the DNS message. This DNS message is then placed within a UDP segment with a destination port of <span style="border-bottom:1px dotted currentColor" data-gap="668-1">53</span> (DNS server). The UDP segment is then placed within an IP datagram with an IP destination address of <span style="border-bottom:1px dotted currentColor" data-gap="668-2">68.87.71.226</span> (the address of the DNS server returned in the DHCP ACK in step 5) and a source IP address of <span style="border-bottom:1px dotted currentColor" data-gap="668-3">68.85.2.101</span>.

> 中文第 8 版第 357 页　（仅供参校）第 8 版中，承载 DNS 查询的 UDP 报文段的目的端口为 53。

> See also  [Section 2.4.3](net-2-4.md#b49) The question section of a DNS query

<a id="b16"></a>

<strong>9.</strong> Bob’s laptop then places the datagram containing the DNS query message in an Ethernet frame. This frame will be sent (addressed, at the link layer) to the gateway router in Bob’s school’s network. However, even though Bob’s laptop knows the IP address of the school’s gateway router <span style="border-bottom:1px dotted currentColor" data-gap="668-4">(68.85.2.1)</span> via the DHCP ACK message in step 5 above, it doesn’t know the gateway router’s MAC address. In order to obtain the MAC address of the gateway router, Bob’s laptop will need to use the <strong>ARP protocol</strong> ([Section 6.4.1](net-6-4.md#b3)).

<a id="b17"></a>

<strong>10.</strong> Bob’s laptop creates an <strong>ARP query</strong> message with a target IP address of <span style="border-bottom:1px dotted currentColor" data-gap="668-5">68.85.2.1</span> (the default gateway), places the ARP message within an Ethernet frame with a broadcast destination address <span style="border-bottom:1px dotted currentColor" data-gap="668-6">(FF:FF:FF:FF:FF:FF)</span> and sends the Ethernet frame to the switch, which delivers the frame to all connected devices, including the gateway router.

> 中文第 8 版第 357 页　（仅供参校）第 8 版对默认网关 68.85.2.1 发出 ARP 查询时，目的 MAC 地址为 FF:FF:FF:FF:FF:FF，应答中的网关 MAC 地址为 00:22:6B:45:1F:1B。

<a id="b18"></a>

<strong>11.</strong> The gateway router receives the frame containing the ARP query message on the interface to the school network, and finds that the target IP address of <span style="border-bottom:1px dotted currentColor" data-gap="668-7">68.85.2.1</span> in the ARP message matches the IP address of its interface. The gateway router thus prepares an <strong>ARP reply</strong>, indicating that its MAC address of <span style="border-bottom:1px dotted currentColor" data-gap="668-8">00:22:6B:45:1F:1B</span> corresponds to IP address <span style="border-bottom:1px dotted currentColor" data-gap="668-9">68.85.2.1.</span> It places the ARP reply message in an Ethernet frame, with a destination address of <span style="border-bottom:1px dotted currentColor" data-gap="668-10">00:16:D3:23:68:8A</span> (Bob’s laptop) and sends the frame to the switch, which delivers the frame to Bob’s laptop.

<a id="b19"></a>

<strong>12.</strong> Bob’s laptop receives the frame containing the ARP reply message and extracts the MAC address of the gateway router <span style="border-bottom:1px dotted currentColor" data-gap="669-1">(00:22:6B:45:1F:1B)</span> from the ARP reply message.

<a id="b20"></a>

<strong>13.</strong> Bob’s laptop can now (<em>finally!</em>) address the Ethernet frame containing the DNS query to the gateway router’s MAC address. Note that the IP datagram in this frame has an IP destination address of <span style="border-bottom:1px dotted currentColor" data-gap="669-2">68.87.71.226</span> (the DNS server), while the frame has a destination address of <span style="border-bottom:1px dotted currentColor" data-gap="669-3">00:22:6B:45:1F:1B (the gateway router). Bob’s laptop sends this frame to the switch, which delivers it to the gateway router.</span>

<a id="b21"></a>

## 6.7.3 Still Getting Started: Intra-Domain Routing to the DNS Server

<a id="b22"></a>

<strong>14.</strong> The gateway router receives the frame and extracts the IP datagram containing the DNS query. The router looks up the destination address of this datagram <span style="border-bottom:1px dotted currentColor" data-gap="669-4">(68.87.71.226)</span> and determines from its forwarding table that the datagram should be sent to the leftmost router in the Comcast network in [Figure 6.34](net-6-7.md#b4). The IP datagram is placed inside a link-layer frame appropriate for the link connecting the school’s router to the leftmost Comcast router and the frame is sent over this link.

<a id="b23"></a>

<strong>15.</strong> The leftmost router in the Comcast network receives the frame, extracts the IP datagram, examines the datagram’s destination address <span style="border-bottom:1px dotted currentColor" data-gap="669-5">(68.87.71.226)</span> and determines the outgoing interface on which to forward the datagram toward the DNS server from its forwarding table, which has been filled in by Comcast’s intra-domain protocol (such as <strong>RIP</strong>, <strong>OSPF</strong> or <strong>IS-IS</strong>, [Section 5.3](net-5-3.md)) as well as the <strong>Internet’s inter-domain protocol</strong>, <strong>BGP</strong> ([Section 5.4](net-5-4.md)).

<a id="b24"></a>

<strong>16.</strong> Eventually the IP datagram containing the DNS query arrives at the DNS server. The DNS server extracts the DNS query message, looks up the name www.google.com in its DNS database ([Section 2.5](net-2-5.md)), and finds the <strong>DNS resource record</strong> that contains the IP address <span style="border-bottom:1px dotted currentColor" data-gap="670-1">(64.233.169.105)</span> for www.google.com. (assuming that it is currently cached in the DNS server). Recall that this cached data originated in the <strong>authoritative DNS server</strong> ([Section 2.5.2](net-2-5.md#b6)) for google.com. The DNS server forms a <strong>DNS reply message</strong> containing this hostname-to-IP-address mapping, and places the DNS reply message in a UDP segment, and the segment within an IP datagram addressed to Bob’s laptop <span style="border-bottom:1px dotted currentColor" data-gap="670-2">(68.85.2.101)</span>. This datagram will be forwarded back through the Comcast network to the school’s router and from there, via the Ethernet switch to Bob’s laptop.

> See also  [Section 2.4](net-2-4.md) Resource records in the DNS database · [Section 2.4.2](net-2-4.md#b20) Authoritative DNS servers and DNS caching

<a id="b25"></a>

<strong>17.</strong> Bob’s laptop extracts the IP address of the server www.google.com from the DNS message. <em>Finally</em>, after a <em>lot</em> of work, Bob’s laptop is now ready to contact the www.google.com server!

<a id="b26"></a>

## 6.7.4 Web Client-Server Interaction: TCP and HTTP

<a id="b27"></a>

<strong>18.</strong> Now that Bob’s laptop has the IP address of www.google.com, it can create the <strong>TCP socket</strong> ([Section 2.7](net-2-7.md)) that will be used to send the <strong>HTTP GET</strong> message ([Section 2.2.3](net-2-2.md#b34)) to www.google.com. When Bob creates the TCP socket, the TCP in Bob’s laptop must first perform a <strong>three-way handshake</strong> ([Section 3.5.6](net-3-5.md#b114)) with the TCP in www.google.com. Bob’s laptop thus first creates a <strong>TCP SYN</strong> segment with destination port <span style="border-bottom:1px dotted currentColor" data-gap="670-3">80</span> (for HTTP), places the TCP segment inside an IP datagram with a destination IP address of <span style="border-bottom:1px dotted currentColor" data-gap="670-4">64.233.169.105</span> (www.google.com), places the datagram inside a frame with a destination MAC address of <span style="border-bottom:1px dotted currentColor" data-gap="670-5">00:22:6B:45:1F:1B</span> (the gateway router) and sends the frame to the switch.

> See also  [Section 2.6.2](net-2-6.md#b56) How a TCP client creates a socket

<a id="b28"></a>

<strong>19.</strong> The routers in the school network, Comcast’s network, and Google’s network forward the datagram containing the TCP SYN toward www.google.com, using the forwarding table in each router, as in steps 14–16 above. Recall that the router forwarding table entries governing forwarding of packets over the inter-domain link between the Comcast and Google networks are determined by the <strong>BGP</strong> protocol ([Chapter 5](net-5.md)).

<a id="b29"></a>

<strong>20.</strong> Eventually, the datagram containing the TCP SYN arrives at www.google.com. The TCP SYN message is extracted from the datagram and demultiplexed to the welcome socket associated with port <span style="border-bottom:1px dotted currentColor" data-gap="671-1">80</span>. A connection socket ([Section 2.6](net-2-6.md)) is created for the TCP connection between the Google HTTP server and Bob’s laptop. A TCP SYNACK ([Section 3.5.6](net-3-5.md#b114)) segment is generated, placed inside a datagram addressed to Bob’s laptop, and finally placed inside a link-layer frame appropriate for the link connecting www.google.com to its first-hop router.

<a id="b30"></a>

<strong>21.</strong> The datagram containing the TCP SYNACK segment is forwarded through the Google, Comcast, and school networks, eventually arriving at the Ethernet controller in Bob’s laptop. The datagram is demultiplexed within the operating system to the TCP socket created in step 18, which enters the connected state.

<a id="b31"></a>

<strong>22.</strong> With the socket on Bob’s laptop now (<em>finally!</em>) ready to send bytes to www.google.com, Bob’s browser creates the HTTP GET message ([Section 2.2.3](net-2-2.md#b34)) containing the URL to be fetched. The HTTP GET message is then written into the socket, with the GET message becoming the payload of a TCP segment. The TCP segment is placed in a datagram and sent and delivered to www.google.com as in steps 18–20 above.

<a id="b32"></a>

<strong>23.</strong> The HTTP server at www.google.com reads the HTTP GET message from the TCP socket, creates an <strong>HTTP response</strong> message ([Section 2.2](net-2-2.md)), places the requested Web page content in the body of the HTTP response message, and sends the message into the TCP socket.

<a id="b33"></a>

<strong>24.</strong> The datagram containing the HTTP reply message is forwarded through the Google, Comcast, and school networks, and arrives at Bob’s laptop. Bob’s Web browser program reads the HTTP response from the socket, extracts the html for the Web page from the body of the HTTP response, and finally (<em>finally!</em>) displays the Web page!

<a id="b34"></a>

Our scenario above has covered a lot of networking ground! If you’ve understood most or all of the above example, then you’ve also covered a lot of ground since you first read [Section 1.1](net-1-1.md), where we wrote “much of this book is concerned with computer network protocols” and you may have wondered what a protocol actually was! As detailed as the above example might seem, we’ve omitted a number of possible additional protocols (e.g., NAT running in the school’s gateway router, wireless access to the school’s network, security protocols for accessing the school network or encrypting segments or datagrams, network management protocols), and considerations (Web caching, the DNS hierarchy) that one would encounter in the public Internet. We’ll cover a number of these topics and more in the second part of this book.

<a id="b35"></a>

Lastly, we note that our example above was an integrated and holistic, but also very “nuts and bolts,” view of many of the protocols that we’ve studied in the first part of this book. The example focused more on the “how” than the “why.” For a broader, more reflective view on the design of network protocols in general, you might want to re-read the “Architectural Principles of the Internet” in [Section 4.5](net-4-5.md), and the references therein.
