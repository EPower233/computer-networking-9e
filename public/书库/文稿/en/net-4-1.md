# 4.1 Overview of Network Layer

原版第 392–400 页 · [中文](../zh/net-4-1.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-4-1.html)

参校 · 中文第 8 版第 217 页 · 4.1 网络层概述

<a id="b0"></a>

[Figure 4.1](net-4-1.md#b2) shows a simple network with two hosts, H1 and H2, and several routers on the path between H1 and H2. Let’s suppose that H1 is sending information to H2, and consider the role of the network layer in these hosts and in the intervening routers. The network layer in H1 takes segments from the transport layer in H1, encapsulates each segment into a datagram, and then sends the datagrams to its nearby router, R1. At the receiving host, H2, the network layer receives the datagrams from its nearby router R2, extracts the transport-layer segments, and delivers the segments up to the transport layer at H2. The primary data-plane role of each router is to forward datagrams from its input links to its output links; the primary role of the network control plane is to coordinate these local, per-router forwarding actions so that datagrams are ultimately transferred end-to-end, along paths of routers between source and destination hosts. Note that the routers in [Figure 4.1](net-4-1.md#b2) are shown with a truncated protocol stack, that is, with no upper layers above the network layer, because routers do not run application-and transport-layer protocols such as those we examined in [Chapters 2](net-2.md) and [3](net-3.md).

<a id="b2"></a>

![Figure 4.1 · The network layer — H1 and H2 communicate across interconnected networks. End systems have all five layers. R1, R2 and the intervening routers show only the network, link and physical layers.](../../assets/net/drawings/fig-4-1-en.svg)

<a id="b1"></a>

[Figure 4.1](net-4-1.md#b2): The network layer

<a id="b3"></a>

## 4.1.1 Forwarding and Routing: The Data and Control Planes

<a id="b4"></a>

The primary role of the network layer is deceptively simple—to move packets from a sending host to a receiving host. To do so, two important network-layer functions can be identified:

<a id="b5"></a>

- <em>Forwarding.</em> When a packet arrives at a router’s input link, the router must move the packet to the appropriate output link. For example, a packet arriving from Host <span style="border-bottom:1px dotted currentColor" data-gap="393-1">H1</span> to Router <span style="border-bottom:1px dotted currentColor" data-gap="393-2">R1</span> in [Figure 4.1](net-4-1.md#b2) must be forwarded to the next router on a path to <span style="border-bottom:1px dotted currentColor" data-gap="393-3">H2</span>. As we will see, forwarding is but one function (albeit the most common and important one!) implemented in the data plane. In the more general case, which we’ll cover in [Section 4.4](net-4-4.md), a packet might also be blocked from exiting a router (for example, if the packet originated at a known malicious sending host, or if the packet were destined to a forbidden destination host), or might be duplicated and sent over multiple outgoing links.

<a id="b6"></a>

- <em>Routing.</em> The network layer must determine the route or path taken by packets as they flow from a sender to a receiver. The algorithms that calculate these paths are referred to as <strong>routing algorithms</strong>. A routing algorithm would determine, for example, the path along which packets flow from <span style="border-bottom:1px dotted currentColor" data-gap="394-1">H1</span> to <span style="border-bottom:1px dotted currentColor" data-gap="394-2">H2</span> in [Figure 4.1](net-4-1.md#b2). Routing is implemented in the control plane of the network layer.

<a id="b7"></a>

The terms <em>forwarding</em> and <em>routing</em> are often used interchangeably by authors discussing the network layer. We’ll use these terms much more precisely in this book. <strong>Forwarding</strong> refers to the router-local action of transferring a packet from an input link interface to the appropriate output link interface. Forwarding takes place at very short timescales (typically a few nanoseconds), and thus is typically implemented in hardware. <strong>Routing</strong> refers to the network-wide process that determines the end-to-end paths that packets take from source to destination. Routing takes place on much longer timescales (typically seconds), and as we will see is often implemented in software. Using our driving analogy, consider the trip from Pennsylvania to Florida undertaken by our traveler back in [Section 1.3.1](net-1-3.md#b3). During this trip, our driver passes through many interchanges en route to Florida. We can think of forwarding as the process of getting through a single interchange: A car enters the interchange from one road and determines which road it should take to leave the interchange. We can think of routing as the process of planning the trip from Pennsylvania to Florida: Before embarking on the trip, the driver has consulted a map and chosen one of many paths possible, with each path consisting of a series of road segments connected at interchanges.

<a id="b8"></a>

A key element in every network router is its <strong>forwarding table</strong>. A router forwards a packet by examining the value of one or more fields in the arriving packet’s header, and then using these header values to index into its forwarding table. The value stored in the forwarding table entry for those values indicates the outgoing link interface at that router to which that packet is to be forwarded. For example, in [Figure 4.2](net-4-1.md#b10), a packet with header field value of <span style="border-bottom:1px dotted currentColor" data-gap="394-3">0110</span> arrives to a router. The router indexes into its forwarding table and determines that the output link interface for this packet is interface <span style="border-bottom:1px dotted currentColor" data-gap="394-4">2</span>. The router then internally forwards the packet to interface <span style="border-bottom:1px dotted currentColor" data-gap="395-1">2</span>. In [Section 4.2](net-4-2.md), we’ll look inside a router and examine the forwarding function in much greater detail. Forwarding is the key function performed by the data-plane functionality of the network layer.

<a id="b10"></a>

![Figure 4.2 · Routing algorithms determine values in forward tables — Each router computes a local forwarding table. A packet with header 0110 leaves on output 2.](../../assets/net/drawings/fig-4-2-en.svg)

**Data from the figure**

Local forwarding table

| header | output |
| --- | --- |
| 0100 | 3 |
| 0110 | 2 |
| 0111 | 2 |
| 1001 | 1 |

<a id="b9"></a>

[Figure 4.2](net-4-1.md#b10): Routing algorithms determine values in forward tables

<a id="b11"></a>

### Control Plane: The Traditional Approach

<a id="b12"></a>

But now you are undoubtedly wondering how a router’s forwarding tables are configured in the first place. This is a crucial issue, one that exposes the important interplay between forwarding (in data plane) and routing (in control plane). As shown in [Figure 4.2](net-4-1.md#b10), the routing algorithm determines the contents of the routers’ forwarding tables. In this example, a routing algorithm runs in each and every router and both forwarding and routing functions are contained within a router. As we’ll see in [Sections 5.3](net-5-3.md) and [5.4](net-5-4.md), the routing algorithm function in one router communicates with the routing algorithm function in other routers to compute the values for its forwarding table. How is this communication performed? By exchanging routing messages containing routing information according to a routing protocol! We’ll cover routing algorithms and protocols in [Sections 5.2](net-5-2.md) through [5.4](net-5-4.md).

<a id="b13"></a>

The distinct and different purposes of the forwarding and routing functions can be further illustrated by considering the hypothetical (and unrealistic, but technically feasible) case of a network in which all forwarding tables are configured directly by human network operators physically present at the routers. In this case, <em>no</em> routing protocols would be required! Of course, the human operators would need to interact with each other to ensure that the forwarding tables were configured in such a way that packets reached their intended destinations. It’s also likely that human configuration would be more error-prone and much slower to respond to changes in the network topology than a routing protocol. We’re thus fortunate that all networks have both a forwarding <em>and</em> a routing function!

<a id="b14"></a>

### Control Plane: The SDN Approach

<a id="b15"></a>

The approach to implementing routing functionality shown in [Figure 4.2](net-4-1.md#b10)— with each router having a routing component that communicates with the routing component of other routers—has been the traditional approach adopted by routing vendors in their products, at least until recently. Our observation that humans could manually configure forwarding tables does suggest, however, that there may be other ways for control-plane functionality to determine the contents of the data-plane forwarding tables.

<a id="b16"></a>

[Figure 4.3](net-4-1.md#b18) shows an alternative approach in which a physically separate, remote controller computes and distributes the forwarding tables to be used by each and every router within a network. Note that the data plane components of [Figures 4.2](net-4-1.md#b10) and [4.3](net-4-1.md#b18) are identical. In [Figure 4.3](net-4-1.md#b18); however, control-plane routing functionality is separated from the physical router—the routing device performs forwarding only, while the remote controller computes and distributes forwarding tables. The remote controller might be implemented in a remote data center with high reliability and redundancy, and might be managed by the ISP or some third party. How might the routers and the remote controller communicate? By exchanging messages containing forwarding tables and other pieces of routing information. The control-plane approach shown in [Figure 4.3](net-4-1.md#b18) is at the heart of <strong>software-defined networking (SDN)</strong>, where the network is “software-defined” because the controller that computes forwarding tables and interacts with routers is implemented in software. Increasingly, these software implementations are also open, that is, similar to Linux OS code, the code is publically available, allowing ISPs (and networking researchers and students!) to innovate and propose changes to the software that controls network-layer functionality. We will cover the SDN control plane in [Section 5.5](net-5-5.md).

<a id="b18"></a>

![Figure 4.3 · A remote controller determines and distributes values in forwarding tables — A remote controller exchanges information with five routers and supplies their forwarding tables. Header 0110 selects output 2.](../../assets/net/drawings/fig-4-3-en.svg)

**Data from the figure**

Local forwarding table

| header | output |
| --- | --- |
| 0100 | 3 |
| 0110 | 2 |
| 0111 | 2 |
| 1001 | 1 |

<a id="b17"></a>

[Figure 4.3](net-4-1.md#b18): A remote controller determines and distributes values in forwarding tables

<a id="b19"></a>

## 4.1.2 Network Service Model

<a id="b20"></a>

Before delving into the network layer’s data plane, let’s wrap up our introduction by taking the broader view and consider the different types of service that might be offered by the network layer. When the transport layer at a sending host transmits a packet into the network (that is, passes it down to the network layer at the sending host), can the transport layer rely on the network layer to deliver the packet to the destination? When multiple packets are sent, will they be delivered to the transport layer in the receiving host in the order in which they were sent? Will the amount of time between the sending of two sequential packet transmissions be the same as the amount of time between their reception? Will the network provide any feedback about congestion in the network? The answers to these questions and others are determined by the service model provided by the network layer. The <strong>network service model</strong> defines the characteristics of end-to-end delivery of packets between sending and receiving hosts.

<a id="b21"></a>

Let’s now consider some possible services that the network layer could provide. These services could include:

<a id="b22"></a>

- <em>Guaranteed delivery</em>. This service guarantees that a packet sent by a source host will eventually arrive at the destination host.

<a id="b23"></a>

- <em>Guaranteed delivery with bounded delay</em>. This service not only guarantees delivery of the packet, but delivery within a specified host-to-host delay bound (for example, within <span style="border-bottom:1px dotted currentColor" data-gap="398-1">100 ms</span>).

> 中文第 8 版第 221 页　（仅供参校）第 8 版在此用 100 ms 举例说明时延上界，下一项的最小带宽示例为 1 Mbps。

<a id="b24"></a>

- <em>In-order packet delivery</em>. This service guarantees that packets arrive at the destination in the order that they were sent.

<a id="b25"></a>

- <em>Guaranteed minimal bandwidth</em>. This network-layer service emulates the behavior of a transmission link of a specified bit rate (for example, <span style="border-bottom:1px dotted currentColor" data-gap="398-2">1 Mbps</span>) between sending and receiving hosts. As long as the sending host transmits bits (as part of packets) at a rate below the specified bit rate, then all packets are eventually delivered to the destination host.

<a id="b26"></a>

- <em>Security</em>. The network layer could encrypt all datagrams at the source and decrypt them at the destination, thereby providing confidentiality to all transport-layer segments.

<a id="b27"></a>

This is only a partial list of services that a network layer could provide—there are countless variations possible.

<a id="b28"></a>

The Internet’s network layer provides a single service, known as <strong>best-effort service</strong>. With best-effort service, packets are neither guaranteed to be received in the order in which they were sent, nor is their eventual delivery even guaranteed. There is no guarantee on the end-to-end delay nor is there a minimal bandwidth guarantee. It might appear that <em>best-effort service</em> is a euphemism for <em>no service at all</em>—a network that delivered <em>no</em> packets to the destination would satisfy the definition of best-effort delivery service! Other network architectures have defined and implemented service models that go beyond the Internet’s best-effort service. For example, the ATM network architecture \[Black 1995\] provides for guaranteed in-order delay, bounded delay, and guaranteed minimal bandwidth. There have also been proposed service model extensions to the Internet architecture; for example, the Intserv architecture \[RFC 1633\] aims to provide end-end delay guarantees and congestion-free communication. Interestingly, in spite of these well-developed alternatives, the Internet’s basic best-effort service model combined with adequate bandwidth provisioning and bandwidth-adaptive application-level protocols such as the DASH multimedia streaming protocol we encountered in [Chapter 2](net-2.md) have arguably proven to be more than “good enough” to enable an amazing range of applications, including streaming video services such as Netflix and real-time conferencing applications such as Zoom and Facetime.

<a id="b29"></a>

### An Overview of [Chapter 4](net-4.md)

<a id="b30"></a>

Having now provided an overview of the network layer, we’ll cover the data-plane component of the network layer in the following sections in this chapter. In [Section 4.2](net-4-2.md), we’ll dive down into the internal hardware operations of a router, including input and output packet processing, the router’s internal switching mechanism, and packet queueing and scheduling. In [Section 4.3](net-4-3.md), we’ll take a look at traditional IP forwarding, in which packets are forwarded to output ports based on their destination IP addresses. We’ll encounter IP addressing, the celebrated <span style="border-bottom:1px dotted currentColor" data-gap="399-1">IPv4</span> and <span style="border-bottom:1px dotted currentColor" data-gap="399-2">IPv6</span> protocols and more. In [Section 4.4](net-4-4.md), we’ll cover more generalized forwarding, where packets may be forwarded to output ports based on a large number of header values (i.e., not only based on destination IP address). Packets may be blocked or duplicated at the router, or may have certain header field values rewritten—all under software control. This more generalized form of packet forwarding is a key component of a modern network data plane, including the data plane in software-defined networks (SDN). In [Section 4.5](net-4-5.md), we’ll learn about “middleboxes” that can <span style="border-bottom:1px dotted currentColor" data-gap="400-3">perform functions beyond forwarding.</span>

> See also  [Section 4.4.4](net-4-4.md#b47) Services middleboxes provide beyond forwarding

<a id="b31"></a>

We mention here in passing that the terms <em>forwarding</em> and <em>switching</em> are often used interchangeably by computer-networking researchers and practitioners; we’ll use both terms interchangeably in this textbook as well. While we’re on the topic of terminology, it’s also worth mentioning two other terms that are often used interchangeably, but that we will use more carefully. We’ll reserve the term <em>packet switch</em> to mean a general packet-switching device that transfers a packet from input link interface to output link interface, according to values in a packet’s header fields. But in this book we will distinguish between two types of packet switches: <strong>routers</strong>, which will be studied in depth in this chapter, and <strong>switches</strong>, which will be studied in depth in [Chapter 6](net-6.md). Recall from [Section 1.5.2](net-1-5.md#b30) that network-layer (i.e., layer <span style="border-bottom:1px dotted currentColor" data-gap="400-1">3</span>) packets are called datagrams and link-layer (i.e., layer <span style="border-bottom:1px dotted currentColor" data-gap="400-2">2</span>) packets are called frames, and both datagrams and frames have their own header fields. Routers base their forwarding decision on header-field values in the network-layer datagram, whereas switches base their forwarding decision on header-field values in the link-layer frame. Routers are therefore considered to be network-layer devices and switches are considers to be link-layer devices. Since our focus in this chapter is on the network layer, we'll mostly use the term <em>router</em> in place of <em>packet switch</em>.
