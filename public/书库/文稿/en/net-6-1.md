# 6.1 Introduction to the Link Layer

原版第 576–581 页 · [中文](../zh/net-6-1.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-6-1.html)

参校 · 中文第 8 版第 313 页 · 6.1 链路层概述

<a id="b0"></a>

Let’s begin with some important terminology. We’ll find it convenient in this chapter to refer to any device that runs a link-layer (i.e., layer <span style="border-bottom:1px dotted currentColor" data-gap="576-1">2</span>) protocol as a <strong>node</strong>. Nodes include hosts, routers, switches, and WiFi access points (discussed in [Chapter 7](net-7.md)). We will also refer to the communication channels that connect adjacent nodes along the communication path as <strong>links</strong>. In order for a datagram to be transferred from source host to destination host, it must be moved over each of the <em>individual links</em> in the end-to-end path. As an example, in the company network shown at the bottom of [Figure 6.1](net-6-1.md#b2), consider sending a datagram from one of the wireless hosts to one of the servers. This datagram will actually pass through six links: a WiFi link between sending host and WiFi access point, an Ethernet link between the access point and a link-layer switch; a link between the link-layer switch and the router, a link between the two routers; an Ethernet link between the router and a link-layer switch; and finally an Ethernet link between the switch and the server. Over a given link, a transmitting node encapsulates the datagram in a <strong>link-layer frame</strong> and transmits the frame into the link.

<a id="b2"></a>

![Figure 6.1 · Six link-layer hops from a wireless host to a server — At the bottom, six blue double arrows connect a wireless laptop, WiFi access point, switch, two routers, another switch and server in the corporate network.](../../assets/net/drawings/fig-6-1-en.svg)

<a id="b1"></a>

[Figure 6.1](net-6-1.md#b2): Six link-layer hops between wireless host and server

<a id="b3"></a>

In order to gain further insight into the link layer and how it relates to the network layer, let’s consider a transportation analogy. Consider a travel agent who is planning a trip for a tourist traveling from Princeton, New Jersey, to Lausanne, Switzerland. The travel agent decides that it is most convenient for the tourist to take a limousine from Princeton to JFK airport, then a plane from JFK airport to Geneva’s airport, and finally a train from Geneva’s airport to Lausanne’s train station. Once the travel agent makes the three reservations, it is the responsibility of the Princeton limousine company to get the tourist from Princeton to JFK; it is the responsibility of the airline company to get the tourist from JFK to Geneva; and it is the responsibility of the Swiss train service to get the tourist from Geneva to Lausanne. Each of the three segments of the trip is “direct” between two “adjacent” locations. Note that the three transportation segments are managed by different companies and use entirely different transportation modes (limousine, plane, and train). Although the transportation modes are different, they each provide the basic service of moving passengers from one location to an adjacent location. In this transportation analogy, the tourist is a datagram, each transportation segment is a link, the transportation mode is a link-layer protocol, and the travel agent is a routing protocol.

<a id="b4"></a>

## 6.1.1 The Services Provided by the Link Layer

<a id="b5"></a>

Although the basic service of any link layer is to move a datagram from one node to an adjacent node over a single communication link, the details of the provided service can vary from one link-layer protocol to the next. Possible services that can be offered by a link-layer protocol include:

<a id="b6"></a>

- <em>Framing</em>. Almost all link-layer protocols encapsulate each network-layer datagram within a link-layer frame before transmission over the link. A frame consists of a data field, in which the network-layer datagram is inserted, and a number of header fields. The structure of the frame is specified by the link-layer protocol. We’ll see several different frame formats when we examine specific link-layer protocols in the second half of this chapter.

<a id="b7"></a>

- <em>Link access</em>. A medium access control (MAC) protocol specifies the rules by which a frame is transmitted onto the link. For point-to-point links that have a single sender at one end of the link and a single receiver at the other end of the link, the MAC protocol is simple (or nonexistent)—the sender can send a frame whenever the link is idle. The more interesting case is when multiple nodes share a single broadcast link—the so-called multiple access problem. Here, the MAC protocol serves to coordinate the frame transmissions of the many nodes.

<a id="b8"></a>

- <em>Reliable delivery</em>. When a link-layer protocol provides reliable delivery service, it guarantees to move each network-layer datagram across the link without error. Recall that certain transport-layer protocols (such as TCP) also provide a reliable delivery service. Similar to a transport-layer reliable delivery service, a link-layer reliable delivery service can be achieved with acknowledgments and retransmissions (see [Section 3.4](net-3-4.md)). A link-layer reliable delivery service is often used for links that are prone to high error rates, such as a wireless link, with the goal of correcting an error locally—on the link where the error occurs—rather than forcing an end-to-end retransmission of the data by a transport- or application-layer protocol. However, link-layer reliable delivery can be considered an unnecessary overhead for low bit-error links, including fiber, coax, and many twisted-pair copper links. For this reason, many wired link-layer protocols do not provide a reliable delivery service.

<a id="b9"></a>

- <em>Error detection and correction</em>. The link-layer hardware in a receiving node can incorrectly decide that a bit in a frame is zero when it was transmitted as a one, and vice versa. Such bit errors are introduced by signal attenuation and electromagnetic noise. Because there is no need to forward a datagram that has an error, many link-layer protocols provide a mechanism to detect such bit errors. This is done by having the transmitting node include error-detection bits in the frame, and having the receiving node perform an error check. Recall from [Chapters 3](net-3.md) and [4](net-4.md) that the Internet’s transport layer and network layer also provide a limited form of error detection—the Internet checksum. Error detection in the link layer is usually more sophisticated and is implemented in hardware. Error correction is similar to error detection, except that a receiver not only detects when bit errors have occurred in the frame but also determines exactly where in the frame the errors have occurred (and then corrects these errors).

<a id="b10"></a>

## 6.1.2 Where Is the Link Layer Implemented?

<a id="b11"></a>

Before diving into our detailed study of the link layer, let’s conclude this introduction by considering the question of where the link layer is implemented. Is a host’s link layer implemented in hardware or software? Is it implemented on a separate card or chip, and how does it interface with the rest of a host’s hardware and operating system components?

<a id="b12"></a>

[Figure 6.2](net-6-1.md#b14) shows a typical host architecture. The Ethernet capabilities are either integrated into the motherboard chipset or implemented via a low-cost dedicated Ethernet chip. For the most part, the link layer is implemented on a chip called the <strong>network adapter</strong>, also sometimes known as a <strong>network interface controller (NIC)</strong>. The network adapter implements many link layer services including framing, link access, error detection, and so on. Thus, much of a link-layer controller’s functionality is implemented in hardware. For example, Intel’s <span data-gap="580-1">[…]</span> series adapters \[Intel 2025\] implements the Ethernet protocols we’ll study in [Section 6.5](net-6-5.md); the Atheros Fastconnect 6800 subsystem \[Qualcomm 2025\] controller implements the <span style="border-bottom:1px dotted currentColor" data-gap="580-2">802.11</span> protocols we’ll study in [Chapter 7](net-7.md).

> 校注　原页指向第 6.5 节。以太网协议见第 6.4.2 节，第 6.5 节介绍链路虚拟化。

> See also  [Section 6.4.2](net-6-4.md#b40) Ethernet protocols

<a id="b14"></a>

![Figure 6.2 · The network adapter, host and protocol stack — The motherboard bus connects the CPU and memory to the adapter. The CPU and adapter share link-layer work. The adapter also performs physical transmission.](../../assets/net/drawings/fig-6-2-en.svg)

<a id="b13"></a>

[Figure 6.2](net-6-1.md#b14): Network adapter: Its relationship to other host components and to protocol stack functionality

<a id="b15"></a>

On the sending side, the controller takes a datagram that has been created and stored in host memory by the higher layers of the protocol stack, encapsulates the datagram in a link-layer frame (filling in the frame’s various fields), and then transmits the frame into the communication link, following the link-access protocol. On the receiving side, a controller receives the entire frame, and extracts the network-layer datagram. If the link layer performs error detection, then it is the sending controller that sets the error-detection bits in the frame header and it is the receiving controller that performs error detection.

<a id="b16"></a>

[Figure 6.2](net-6-1.md#b14) shows that while most of the link layer is implemented in hardware, part of the link layer is implemented in software that runs on the host’s CPU. The software components of the link layer implement higher-level link-layer functionality such as assembling link-layer addressing information and activating the controller hardware. On the receiving side, link-layer software responds to controller interrupts (for example, due to the receipt of one or more frames), handling error conditions and passing a datagram up to the network layer. Thus, the link layer is a combination of hardware and software—the place in the protocol stack where software meets hardware.
