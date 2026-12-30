# 1.3 The Network Core

原版第 64–81 页 · [中文](../zh/net-1-3.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-1-3.html)

参校 · 中文第 8 版第 34 页 · 1.3 网络核心

<a id="b0"></a>

Having examined the Internet’s edge, let us now delve more deeply inside the network core—the mesh of packet switches and links that interconnects the Internet’s end systems. [Figure 1.10](net-1-3.md#b2) highlights the network core with thick, shaded lines.

<a id="b2"></a>

![Figure 1.10 · The network core — Thick blue links highlight the interconnected routers in the network core. Thin lines connect the access devices and end systems.](../../assets/net/drawings/fig-1-10-en.svg)

<a id="b1"></a>

[Figure 1.10](net-1-3.md#b2): The network core

<a id="b3"></a>

## 1.3.1 Packet Switching

<a id="b4"></a>

In a network application, end systems exchange <strong>messages</strong> with each other. Messages can contain anything the application designer wants. Messages may perform a control function (for example, the “Hi” messages in our handshaking example in [Figure 1.2](net-1-1.md#b22)) or can contain data, such as an e-mail message, a JPEG image, or an <span style="border-bottom:1px dotted currentColor" data-gap="65-1">MP3</span> audio file. To send a message from a source end system to a destination end system, the source breaks long messages into smaller chunks of data known as <strong>packets</strong>. Between source and destination, each packet travels through communication links and <strong>packet switches</strong> (for which there are two predominant types, <strong>routers</strong> and <strong>link-layer switches</strong>). Packets are transmitted over each communication link at a rate equal to the <em>full</em> transmission rate of the link. So, if a source end system or a packet switch is sending a packet of <span style="border-bottom:1px dotted currentColor" data-gap="65-2"><em>L</em></span> bits over a link with transmission rate <span style="border-bottom:1px dotted currentColor" data-gap="65-3"><em>R</em> bits/sec</span>, then the time to transmit the packet is <span style="border-bottom:1px dotted currentColor" data-gap="65-4"><em>L</em>/<em>R</em></span> seconds.

> 中文第 8 版第 35 页　旧版用 R 表示链路传输速率，单位为比特/秒。长度为 L 比特的分组占用链路 L/R 秒。

<a id="b5"></a>

### Store-and-Forward Transmission

<a id="b6"></a>

Most packet switches use <strong>store-and-forward transmission</strong> at the inputs to the links. Store-and-forward transmission means that the packet switch must receive the entire packet before it can begin to transmit the first bit of the packet onto the outbound link. To explore store-and-forward transmission in more detail, consider a simple network consisting of two end systems connected by a single router, as shown in [Figure 1.11](net-1-3.md#b8). A router will typically have many incident links, since its job is to switch an incoming packet onto an outgoing link; in this simple example, the router has the rather simple task of transferring a packet from one (input) link to the only other attached link. In this example, the source has three packets, each consisting of <span style="border-bottom:1px dotted currentColor" data-gap="65-5"><em>L</em></span> bits, to send to the destination. At the snapshot of time shown in [Figure 1.11](net-1-3.md#b8), the source has transmitted some of packet <span style="border-bottom:1px dotted currentColor" data-gap="65-6">1</span>, and the front of packet <span style="border-bottom:1px dotted currentColor" data-gap="65-7">1</span> has already arrived at the router. Because the router employs store-and-forwarding, at this instant of time, the router cannot transmit the bits it has received; instead it must first buffer (i.e., “store”) the packet’s bits. Only after the router has received <em>all</em> of the packet’s bits can it begin to transmit (i.e., “forward”) the packet onto the outbound link. To gain some insight into store-and-forward transmission, let’s now calculate the amount of time that elapses from when the source begins to send the packet until the destination has received the entire packet. (Here we will ignore propagation delay—the time it takes for the bits to travel across the wire at near the speed of light—which will be discussed in [Section 1.4](net-1-4.md).) The source begins to transmit at time <span style="border-bottom:1px dotted currentColor" data-gap="66-1">0</span>; at time <span style="border-bottom:1px dotted currentColor" data-gap="66-2"><em>L</em>/<em>R</em></span> seconds, the source has transmitted the entire packet, and the entire packet has been received and stored at the router (since there is no propagation delay). At time <span style="border-bottom:1px dotted currentColor" data-gap="66-3"><em>L</em>/<em>R</em></span> seconds, since the router has just received the entire packet, it can begin to transmit the packet onto the outbound link towards the destination; at time <span style="border-bottom:1px dotted currentColor" data-gap="66-4">2<em>L</em>/<em>R</em></span>, the router has transmitted the entire packet, and the entire packet has been received by the destination. Thus, the total delay is <span style="border-bottom:1px dotted currentColor" data-gap="66-5">2<em>L</em>/<em>R</em></span>. If the switch instead forwarded bits as soon as they arrive (without first receiving the entire packet), then the total delay would be <span style="border-bottom:1px dotted currentColor" data-gap="66-6"><em>L</em>/<em>R</em></span> since bits are not held up at the router. But, as we will discuss in [Section 1.4](net-1-4.md), routers need to receive, store, and <em>process</em> the entire packet before forwarding.

<a id="b8"></a>

![Figure 1.11 · Store-and-forward packet switching — The source sends three packets in sequence. The router has stored the front of packet 1 and waits for all remaining bits before forwarding it.](../../assets/net/drawings/fig-1-11-en.svg)

<a id="b7"></a>

[Figure 1.11](net-1-3.md#b8): Store-and-forward packet switching

<a id="b9"></a>

Now let’s calculate the amount of time that elapses from when the source begins to send the first packet until the destination has received all three packets. As before, at time <span style="border-bottom:1px dotted currentColor" data-gap="66-7"><em>L</em>/<em>R</em></span>, the router begins to forward the first packet. But also at time <span style="border-bottom:1px dotted currentColor" data-gap="66-8"><em>L</em>/<em>R</em></span> the source will begin to send the second packet, since it has just finished sending the entire first packet. Thus, at time <span style="border-bottom:1px dotted currentColor" data-gap="66-9">2<em>L</em>/<em>R</em></span>, the destination has received the first packet and the router has received the second packet. Similarly, at time <span style="border-bottom:1px dotted currentColor" data-gap="66-10">3<em>L</em>/<em>R</em></span>, the destination has received the first two packets and the router has received the third packet. Finally, at time <span style="border-bottom:1px dotted currentColor" data-gap="66-11">4<em>L</em>/<em>R</em></span> the destination has received all three packets!

> 中文第 8 版第 35 页　在旧版的两段等速链路例子中，忽略传播时延，三个分组分别在 2L/R、3L/R、4L/R 时刻收齐。后两个分组可以与前一个分组在不同链路上同时传输。

<a id="b10"></a>

Let’s now consider the general case of sending one packet from source to destination over a path consisting of $N$ links each of rate <span style="border-bottom:1px dotted currentColor" data-gap="66-13"><em>R</em></span> (thus, there are $N-1$ routers between source and destination). Applying the same logic as above, we see that the end-to-end delay is:

<a id="b11"></a>

$$
d_{\text{end-end}}=N\frac{L}{R}\tag{1.1}
$$

<a id="b12"></a>

You may now want to try to determine what the delay would be for $P$ packets sent over a series of $N$ links.

> 中文第 8 版第 36 页　旧版式（1-1）给出单个分组经过 N 条等速链路的时延 d\_end-end = NL/R。随后的提问将分组数记为 P，链路数仍为 N。

<a id="b13"></a>

### Queuing Delays and Packet Loss

<a id="b14"></a>

Each packet switch has multiple links attached to it. For each attached link, the packet switch has an <strong>output buffer</strong> (also called an <strong>output queue</strong>), which stores packets that the router is about to send into that link. The output buffers play a key role in packet switching. If an arriving packet needs to be transmitted onto a link but finds the link busy with the transmission of another packet, the arriving packet must wait in the output buffer. Thus, in addition to the store-and-forward delays, packets suffer output buffer <strong>queuing delays</strong>. These delays are variable and depend on the level of congestion in the network. Since the amount of buffer space is finite, an arriving packet may find that the buffer is completely full with other packets waiting for transmission. In this case, <strong>packet loss</strong> will occur—either the arriving packet or one of the already-queued packets will be dropped.

<a id="b15"></a>

[Figure 1.12](net-1-3.md#b17) illustrates a simple packet-switched network. As in [Figure 1.11](net-1-3.md#b8), packets are represented by three-dimensional slabs. The width of a slab represents the number of bits in the packet. In this figure, all packets have the same width and hence the same length. Suppose Hosts A and B are sending packets to Host E. Hosts A and B first send their packets along <span style="border-bottom:1px dotted currentColor" data-gap="67-4">100 Mbps</span> Ethernet links to the first router. The router then directs these packets to the <span style="border-bottom:1px dotted currentColor" data-gap="67-5">15 Mbps</span> link. If, during a short interval of time, the arrival rate of packets to the router (when converted to bits per second) exceeds <span style="border-bottom:1px dotted currentColor" data-gap="67-6">15 Mbps,</span> congestion will occur at the router as packets queue in the link’s output buffer before being transmitted onto the link. For example, if Host A and B each send a burst of five packets back-to-back at the same time, then most of these packets will spend some time waiting in the queue. The situation is, in fact, entirely analogous to many common-day situations—for example, when we wait in line for a bank teller or wait in front of a tollbooth. We’ll examine this queuing delay in more detail in [Section 1.4](net-1-4.md).

<a id="b17"></a>

![Figure 1.12 · Packet switching — Hosts A and B send packets over 100 Mbps Ethernet links. The two flows queue for the 15 Mbps output link.](../../assets/net/drawings/fig-1-12-en.svg)

<a id="b16"></a>

[Figure 1.12](net-1-3.md#b17): Packet switching

<a id="b18"></a>

### Forwarding Tables and Routing Protocols

<a id="b19"></a>

Earlier, we said that a router takes a packet arriving on one of its attached communication links and forwards that packet onto another one of its attached communication links. But how does the router determine which link it should forward the packet onto? Packet forwarding is actually done in different ways in different types of computer networks. Here, we briefly describe how it is done in the Internet.

<a id="b20"></a>

In the Internet, every end system has an address called an IP address. When a source end system wants to send a packet to a destination end system, the source includes the destination’s IP address in the packet’s header. As with postal addresses, this address has a hierarchical structure. When a packet arrives at a router in the network, the router examines a portion of the packet’s destination address and forwards the packet to an adjacent router. More specifically, each router has a <strong>forwarding table</strong> that maps destination addresses (or portions of the destination addresses) to that router’s outbound links. When a packet arrives at a router, the router examines the address and searches its forwarding table, using this destination address, to find the appropriate outbound link. The router then directs the packet to this outbound link.

<a id="b21"></a>

The end-to-end routing process is analogous to a car driver who does not use maps but instead prefers to ask for directions. For example, suppose Joe is driving from Philadelphia to <span style="border-bottom:1px dotted currentColor" data-gap="69-1">156</span> Lakeside Drive in Orlando, Florida. Joe first drives to his neighborhood gas station and asks how to get to <span style="border-bottom:1px dotted currentColor" data-gap="69-2">156</span> Lakeside Drive in Orlando, Florida. The gas station attendant extracts the Florida portion of the address and tells Joe that he needs to get onto the interstate highway <span style="border-bottom:1px dotted currentColor" data-gap="69-3">I-95</span> South, which has an entrance just next to the gas station. He also tells Joe that once he enters Florida, he should ask someone else there. Joe then takes <span style="border-bottom:1px dotted currentColor" data-gap="69-4">I-95</span> South until he gets to Jacksonville, Florida, at which point he asks another gas station attendant for directions. The attendant extracts the Orlando portion of the address and tells Joe that he should continue on <span style="border-bottom:1px dotted currentColor" data-gap="69-5">I-95</span> to Daytona Beach and then ask someone else. In Daytona Beach, another gas station attendant also extracts the Orlando portion of the address and tells Joe that he should take <span style="border-bottom:1px dotted currentColor" data-gap="69-6">I-4</span> directly to Orlando. Joe takes <span style="border-bottom:1px dotted currentColor" data-gap="69-7">I-4</span> and gets off at the Orlando exit. Joe goes to another gas station attendant, and this time the attendant extracts the Lakeside Drive portion of the address and tells Joe the road he must follow to get to Lakeside Drive. Once Joe reaches Lakeside Drive, he asks a kid on a bicycle how to get to his destination. The kid extracts the <span style="border-bottom:1px dotted currentColor" data-gap="69-8">156</span> portion of the address and points to the house. Joe finally reaches his ultimate destination. In the above analogy, the gas station attendants and kids on bicycles are analogous to routers.

<a id="b22"></a>

We just learned that a router uses a packet’s destination address to index a forwarding table and determine the appropriate outbound link. But this statement begs yet another question: How do forwarding tables get set? Are they configured by hand in each and every router, or does the Internet use a more automated procedure? This issue will be studied in depth in [Chapter 5](net-5.md). But to whet your appetite here, we’ll note now that the Internet has a number of special <strong>routing protocols</strong> that are used to automatically set the forwarding tables. A routing protocol may, for example, determine the shortest path from each router to each destination and use the shortest path results to configure the forwarding tables in the routers.

<a id="b23"></a>

## 1.3.2 Circuit Switching

<a id="b24"></a>

There are two fundamental approaches to moving data through a network of links and switches: <strong>circuit switching</strong> and <strong>packet switching</strong>. Having covered packet-switched networks in the previous subsection, we now turn our attention to circuit-switched networks.

<a id="b25"></a>

In circuit-switched networks, the resources needed along a path (buffers, link transmission rate) to provide for communication between the end systems are <em>reserved</em> for the duration of the communication session between the end systems. In packet-switched networks, these resources are <em>not</em> reserved; a session’s messages use the resources on demand and, as a consequence, may have to wait (that is, queue) for access to a communication link. As a simple analogy, consider two restaurants, one that requires reservations and another that neither requires reservations nor accepts them. For the restaurant that requires reservations, we have to go through the hassle of calling before we leave home. But when we arrive at the restaurant we can, in principle, immediately be seated and order our meal. For the restaurant that does not require reservations, we don’t need to bother to reserve a table. But when we arrive at the restaurant, we may have to wait for a table before we can be seated.

<a id="b26"></a>

Traditional telephone networks are examples of circuit-switched networks. Consider what happens when one person wants to send information (voice or facsimile) to another over a telephone network. Before the sender can send the information, the network must establish a connection between the sender and the receiver. This is a <em>bona fide</em> connection for which the switches on the path between the sender and receiver maintain connection state for that connection. In the jargon of telephony, this connection is called a <strong>circuit</strong>. When the network establishes the circuit, it also reserves a constant transmission rate in the network’s links (representing a fraction of each link’s transmission capacity) for the duration of the connection. Since a given transmission rate has been reserved for this sender-to-receiver connection, the sender can transfer the data to the receiver at the <em>guaranteed</em> constant rate.

<a id="b27"></a>

[Figure 1.13](net-1-3.md#b29) illustrates a circuit-switched network. In this network, the four circuit switches are interconnected by four links. Each of these links has four circuits, so that each link can support four simultaneous connections. The hosts (for example, PCs and workstations) are each directly connected to one of the switches. When two hosts want to communicate, the network establishes a dedicated <strong>end-to-end connection</strong> between the two hosts. Thus, in order for Host A to communicate with Host B, the network must first reserve one circuit on each of two links. In this example, the dedicated end-to-end connection uses the second circuit in the first link and the fourth circuit in the second link. Because each link has four circuits, for each link used by the end-to-end connection, the connection gets one fourth of the link’s total transmission capacity for the duration of the connection. Thus, for example, if each link between adjacent switches has a transmission rate of <span style="border-bottom:1px dotted currentColor" data-gap="71-1">1 Mbps,</span> then each end-to-end circuit-switch connection gets <span style="border-bottom:1px dotted currentColor" data-gap="71-2">250 kbps</span> of dedicated transmission rate.

> 中文第 8 版第 38 页　旧版以 1 Mbps 链路为例，四条电路均分容量，每条端到端连接分得 250 kbps。

<a id="b29"></a>

![Figure 1.13 · Four switches and four links in a circuit-switched network — Each link has four circuits. The reserved connection uses the second circuit across the top and the fourth on the right, counted from the right.](../../assets/net/drawings/fig-1-13-en.svg)

<a id="b28"></a>

[Figure 1.13](net-1-3.md#b29): A simple circuit-switched network consisting of four switches and four links

<a id="b30"></a>

In contrast, consider what happens when one host wants to send a packet to another host over a packet-switched network, such as the Internet. As with circuit switching, the packet is transmitted over a series of communication links. But different from circuit switching, the packet is sent into the network without reserving any link resources whatsoever. If one of the links is congested because other packets need to be transmitted over the link at the same time, then the packet will have to wait in a buffer at the sending side of the transmission link and suffer a delay. The Internet makes its best effort to deliver packets in a timely manner, but it does not make any guarantees.

<a id="b31"></a>

### Multiplexing in Circuit-Switched Networks

<a id="b32"></a>

A circuit in a link is implemented with either <strong>frequency-division multiplexing (FDM)</strong> or <strong>time-division multiplexing (TDM)</strong>. With FDM, the frequency spectrum of a link is divided up among the connections established across the link. Specifically, the link dedicates a frequency band to each connection for the duration of the connection. In telephone networks, this frequency band typically has a width of <span style="border-bottom:1px dotted currentColor" data-gap="72-1">4 kHz</span> (that is, <span style="border-bottom:1px dotted currentColor" data-gap="72-2">4,000 hertz</span> or <span style="border-bottom:1px dotted currentColor" data-gap="72-3">4,000</span> cycles per second). The width of the band is called, not surprisingly, the <strong>bandwidth</strong>. FM radio stations also use FDM to share the frequency spectrum between <span style="border-bottom:1px dotted currentColor" data-gap="72-4">88 MHz</span> and <span style="border-bottom:1px dotted currentColor" data-gap="72-5">108 MHz</span>, with each station being allocated a specific frequency band.

> 中文第 8 版第 38 页　旧版电话电路的带宽示例为 4 kHz，即每秒 4,000 个周期。调频广播示例中的各电台在 88 至 108 MHz 的范围内分用频谱。

<a id="b33"></a>

For a TDM link, time is divided into frames of fixed duration, and each frame is divided into a fixed number of time slots. When the network establishes a connection across a link, the network dedicates one time slot in every frame to this connection. These slots are dedicated for the sole use of that connection, with one time slot available for use (in every frame) to transmit the connection’s data.

<a id="b34"></a>

[Figure 1.14](net-1-3.md#b36) illustrates FDM and TDM for a specific network link supporting up to four circuits. For FDM, the frequency domain is segmented into four bands, each of bandwidth <span style="border-bottom:1px dotted currentColor" data-gap="72-6">4 kHz</span>. For TDM, the time domain is segmented into frames, with four time slots in each frame; each circuit is assigned the same dedicated slot in the revolving TDM frames. For TDM, the transmission rate of a circuit is equal to the frame rate multiplied by the number of bits in a slot. For example, if the link transmits <span style="border-bottom:1px dotted currentColor" data-gap="73-1">8,000</span> frames per second and each slot consists of <span style="border-bottom:1px dotted currentColor" data-gap="73-2">8</span> bits, then the transmission rate of each circuit is <span style="border-bottom:1px dotted currentColor" data-gap="73-3">64 kbps.</span>

> 中文第 8 版第 38 页　旧版图例中，频分复用的每段带宽为 4 kHz。时分复用示例中，每秒 8,000 帧，每条电路每帧占一个 8 比特时隙，速率为 64 kbps。

<a id="b36"></a>

![Figure 1.14 · Frequency- and time-division multiplexing — The link is split into 4 kHz bands in FDM. TDM has four slots per frame. Slot 2 is dedicated to the same pair in each frame.](../../assets/net/drawings/fig-1-14-en.svg)

<a id="b35"></a>

[Figure 1.14](net-1-3.md#b36): With FDM, each circuit continuously gets a fraction of the bandwidth. With TDM, each circuit gets all of the bandwidth periodically during brief intervals of time (that is, during slots)

<a id="b37"></a>

Proponents of packet switching have always argued that circuit switching is wasteful because the dedicated circuits are idle during <strong>silent periods</strong>. For example, when one person in a telephone call stops talking, the idle network resources (frequency bands or time slots in the links along the connection’s route) cannot be used by other ongoing connections. As another example of how these resources can be underutilized, consider a radiologist who uses a circuit-switched network to remotely access a series of x-rays. The radiologist sets up a connection, requests an image, contemplates the image, and then requests a new image. Network resources are allocated to the connection but are not used (i.e., are wasted) during the radiologist’s contemplation periods. Proponents of packet switching also enjoy pointing out that establishing end-to-end circuits and reserving end-to-end transmission capacity is complicated and requires complex signaling software to coordinate the operation of the switches along the end-to-end path.

<a id="b38"></a>

Before we finish our discussion of circuit switching, let’s work through a numerical example that should shed further insight on the topic. Let us consider how long it takes to send a file of <span style="border-bottom:1px dotted currentColor" data-gap="74-1">640,000</span> bits from Host A to Host B over a circuit-switched network. Suppose that all links in the network use TDM with <span style="border-bottom:1px dotted currentColor" data-gap="74-2">24</span> slots and have a bit rate of <span style="border-bottom:1px dotted currentColor" data-gap="74-3">1.536 Mbps</span>. Also suppose that it takes <span style="border-bottom:1px dotted currentColor" data-gap="74-4">500 msec</span> to establish an end-to-end circuit before Host A can begin to transmit the file. How long does it take to send the file? Each circuit has a transmission rate of $1.536\,\mathrm{Mbps}/24=64$ <span style="border-bottom:1px dotted currentColor" data-gap="74-6">kbps</span>, so it takes $640{,}000\,\mathrm{bits}/\allowbreak (64\,\mathrm{kbps})=10\,\mathrm{s}$ to transmit the file. To this <span style="border-bottom:1px dotted currentColor" data-gap="74-8">10 seconds</span> we add the circuit establishment time, giving <span style="border-bottom:1px dotted currentColor" data-gap="74-9">10.5 seconds</span> to send the file. Note that the transmission time is independent of the number of links: The transmission time would be <span style="border-bottom:1px dotted currentColor" data-gap="74-10">10 seconds</span> if the end-to-end circuit passed through one link or a hundred links. (The actual end-to-end delay also includes a propagation delay; see [Section 1.4](net-1-4.md).)

> 中文第 8 版第 39 页　旧版例中，1.536 Mbps 的链路分为 24 个时隙，每条电路分得 64 kbps。传送 640,000 比特需要 10 秒，计入 500 毫秒的建连时间后共需 10.5 秒。

<a id="b39"></a>

### Packet Switching Versus Circuit Switching

<a id="b40"></a>

Having described circuit switching and packet switching, let us compare the two. Critics of packet switching have often argued that packet switching is not suitable for real-time services (for example, telephone calls and video conference calls) because of its variable and unpredictable end-to-end delays (due primarily to variable and unpredictable queuing delays). Proponents of packet switching argue that (1) it offers better sharing of transmission capacity than circuit switching and (2) it is simpler, more efficient, and less costly to implement than circuit switching. An interesting discussion of packet switching versus circuit switching is \[Molinero-Fernandez 2002\]. Generally speaking, people who do not like to hassle with restaurant reservations prefer packet switching to circuit switching.

<a id="b41"></a>

Why is packet switching more efficient? Let’s look at a simple example. Suppose users share a <span style="border-bottom:1px dotted currentColor" data-gap="74-11">1 Mbps</span> link. Also suppose that each user alternates between periods of activity, when a user generates data at a constant rate of <span style="border-bottom:1px dotted currentColor" data-gap="74-12">100 kbps</span>, and periods of inactivity, when a user generates no data. Suppose further that a user is active only <span style="border-bottom:1px dotted currentColor" data-gap="74-13">10</span> percent of the time (and is idly drinking coffee during the remaining <span style="border-bottom:1px dotted currentColor" data-gap="74-14">90</span> percent of the time). With circuit switching, <span style="border-bottom:1px dotted currentColor" data-gap="74-15">100 kbps</span> must be <em>reserved</em> for <em>each</em> user at all times. For example, with circuit-switched TDM, if a one-second frame is divided into <span style="border-bottom:1px dotted currentColor" data-gap="75-1">10</span> time slots of <span style="border-bottom:1px dotted currentColor" data-gap="75-2">100 ms</span> each then each user would be allocated one <span style="border-bottom:1px dotted currentColor" data-gap="75-3">time slot.</span>

> 中文第 8 版第 40 页　旧版假设用户共用一条 1 Mbps 链路，每人有 10% 的时间以 100 kbps 发送数据。电路交换把每秒划成 10 个各长 100 毫秒的时隙，每人固定占用一个。

<a id="b42"></a>

Thus, the circuit-switched link can support only $10\ (=1\,\mathrm{Mbps}/100\,\mathrm{kbps})$ simultaneous users. With packet switching, the probability that a specific user is active is <span style="border-bottom:1px dotted currentColor" data-gap="75-5">0.1</span> (that is, <span style="border-bottom:1px dotted currentColor" data-gap="75-6">10</span> percent). If there are <span style="border-bottom:1px dotted currentColor" data-gap="75-7">35</span> users, the probability that there are <span style="border-bottom:1px dotted currentColor" data-gap="75-8">11</span> or more simultaneously active users is approximately <span style="border-bottom:1px dotted currentColor" data-gap="75-9">0.0004.</span> (Homework Problem P8 outlines how this probability is obtained.) When there are <span style="border-bottom:1px dotted currentColor" data-gap="75-10">10</span> or fewer simultaneously active users (which happens with probability <span style="border-bottom:1px dotted currentColor" data-gap="75-11">0.9996</span>), the aggregate arrival rate of data is less than or equal to <span style="border-bottom:1px dotted currentColor" data-gap="75-12">1 Mbps</span>, the output rate of the link. Thus, when there are <span style="border-bottom:1px dotted currentColor" data-gap="75-13">10</span> or fewer active users, users’ packets flow through the link essentially without delay, as is the case with circuit switching. When there are more than <span style="border-bottom:1px dotted currentColor" data-gap="75-14">10</span> simultaneously active users, then the aggregate arrival rate of packets exceeds the output capacity of the link, and the output queue will begin to grow. (It continues to grow until the aggregate input rate falls back below <span style="border-bottom:1px dotted currentColor" data-gap="75-15">1 Mbps</span>, at which point the queue will begin to diminish in length.) Because the probability of having more than <span style="border-bottom:1px dotted currentColor" data-gap="75-16">10</span> simultaneously active users is minuscule in this example, packet switching provides essentially the same performance as circuit switching, <em>but does so while allowing for more than three times the number of users.</em>

> 中文第 8 版第 40 页　旧版以 35 个用户为例，同时活跃的用户达到 11 个或更多的概率约为 0.0004，不超过 10 个的概率约为 0.9996。

<a id="b43"></a>

Let’s now consider a second simple example. Suppose there are <span style="border-bottom:1px dotted currentColor" data-gap="75-17">10</span> users and that one user suddenly generates one thousand <span style="border-bottom:1px dotted currentColor" data-gap="75-18">1,000-bit</span> packets, while other users remain quiescent and do not generate packets. Under TDM circuit switching with <span style="border-bottom:1px dotted currentColor" data-gap="75-19">10</span> slots per frame and each slot consisting of <span style="border-bottom:1px dotted currentColor" data-gap="75-20">1,000 bits</span>, the active user can only use its one time slot per frame to transmit data, while the remaining nine time slots in each frame remain idle. It will be <span style="border-bottom:1px dotted currentColor" data-gap="75-21">10 seconds</span> before all of the active user’s one million bits of data has been transmitted. In the case of packet switching, the active user can continuously send its packets at the full link rate of <span style="border-bottom:1px dotted currentColor" data-gap="75-22">1 Mbps</span>, since there are no other users generating packets that need to be multiplexed with the active user’s packets. In this case, all of the active user’s data will be transmitted within <span style="border-bottom:1px dotted currentColor" data-gap="75-23">1 second.</span>

> 中文第 8 版第 40 页　旧版假定 10 位用户中仅一位发送 1,000 个各长 1,000 比特的分组。该用户在 10 个时隙中固定占一个时需 10 秒，独占 1 Mbps 链路时只需 1 秒。

<a id="b44"></a>

The above examples illustrate two ways in which the performance of packet switching can be superior to that of circuit switching. They also highlight the crucial difference between the two forms of sharing a link’s transmission rate among multiple data streams. Circuit switching pre-allocates use of the transmission link regardless of demand, with allocated but unneeded link time going unused. Packet switching on the other hand allocates link use <em>on demand.</em> Link transmission capacity will be shared on a packet-by-packet basis only among those users who have packets that need to be transmitted over the link.

<a id="b45"></a>

Although packet switching and circuit switching are both prevalent in today’s telecommunication networks, the trend has certainly been in the direction of packet switching. Even many of today’s circuit-switched telephone networks are slowly migrating toward packet switching. In particular, telephone networks often use packet switching for the expensive overseas portion of a telephone call.

<a id="b46"></a>

## 1.3.3 A Network of Networks

<a id="b47"></a>

We saw earlier that end systems (PCs, smartphones, Web servers, mail servers, and so on) connect into the Internet via an access ISP. The access ISP can provide either wired or wireless connectivity, using an array of access technologies including DSL, cable, FTTH, Wi-Fi, and cellular. Note that the access ISP does not have to be a telco or a cable company; instead it can be, for example, a university (providing Internet access to students, staff, and faculty), or a company (providing access for its employees). But connecting end users and content providers into an access ISP is only a small piece of solving the puzzle of connecting the billions of end systems that make up the Internet. To complete this puzzle, the access ISPs themselves must be interconnected. This is done by creating a <em>network of networks</em>—understanding this phrase is the key to understanding the Internet.

<a id="b48"></a>

Over the years, the network of networks that forms the Internet has evolved into a very complex structure. Much of this evolution is driven by economics and national policy, rather than by performance considerations. In order to understand today’s Internet network structure, let’s incrementally build a series of network structures, with each new structure being a better approximation of the complex Internet that we have today. Recall that the overarching goal is to interconnect the access ISPs so that all end systems can send packets to each other. One naive approach would be to have each access ISP <em>directly</em> connect with every other access ISP. Such a mesh design is, of course, much too costly for the access ISPs, as it would require each access ISP to have a separate communication link to each of the hundreds of thousands of other access ISPs all over the world.

<a id="b49"></a>

Our first network structure, <em>Network Structure 1</em>, interconnects all of the access ISPs with a <em>single global transit ISP</em>. Our (imaginary) global transit ISP is a network of routers and communication links that not only spans the globe, but also has at least one router near each of the hundreds of thousands of access ISPs. Of course, it would be very costly for the global ISP to build such an extensive network. To be profitable, it would naturally charge each of the access ISPs for connectivity, with the pricing reflecting (but not necessarily directly proportional to) the amount of traffic an access ISP exchanges with the global ISP. Since the access ISP pays the global transit ISP, the access ISP is said to be a <strong>customer</strong> and the global transit ISP is said to be a <strong>provider</strong>.

<a id="b50"></a>

Now if some company builds and operates a global transit ISP that is profitable, then it is natural for other companies to build their own global transit ISPs and compete with the original global transit ISP. This leads to <em>Network Structure 2</em>, which consists of the hundreds of thousands of access ISPs and <em>multiple</em> global transit ISPs. The access ISPs certainly prefer Network Structure 2 over Network Structure 1 since they can now choose among the competing global transit providers as a function of their pricing and services. Note, however, that the global transit ISPs themselves must interconnect: Otherwise access ISPs connected to one of the global transit providers would not be able to communicate with access ISPs connected to the other global transit providers.

<a id="b51"></a>

Network Structure 2, just described, is a two-tier hierarchy with global transit providers residing at the top tier and access ISPs at the bottom tier. This assumes that global transit ISPs are not only capable of getting close to each and every access ISP, but also find it economically desirable to do so. In reality, although some ISPs do have impressive global coverage and do directly connect with many access ISPs, no ISP has presence in each and every city in the world. Instead, in any given region, there may be a <strong>regional ISP</strong> to which the access ISPs in the region connect. Each regional ISP then connects to <span style="border-bottom:1px dotted currentColor" data-gap="78-1">tier-1</span> <strong>ISPs</strong>. <span style="border-bottom:1px dotted currentColor" data-gap="78-2">Tier-1</span> ISPs are similar to our (imaginary) global transit ISP; but <span style="border-bottom:1px dotted currentColor" data-gap="78-3">tier-1</span> ISPs, which actually do exist, do not have a presence in every city in the world. There are approximately a dozen <span style="border-bottom:1px dotted currentColor" data-gap="78-4">tier-1</span> ISPs, including Level 3 Communications, AT&amp;T, Sprint, and NTT. Interestingly, no group officially sanctions <span style="border-bottom:1px dotted currentColor" data-gap="78-5">tier-1</span> status; as the saying goes—if you have to ask if you’re a member of a group, you’re probably not.

<a id="b52"></a>

Returning to this network of networks, not only are there multiple competing <span style="border-bottom:1px dotted currentColor" data-gap="78-6">tier-1</span> ISPs, there may be multiple competing regional ISPs in a region. In such a hierarchy, each access ISP pays the regional ISP to which it connects, and each regional ISP pays the <span style="border-bottom:1px dotted currentColor" data-gap="78-7">tier-1</span> ISP to which it connects. (An access ISP can also connect directly to a <span style="border-bottom:1px dotted currentColor" data-gap="78-8">tier-1</span> ISP, in which case it pays the tier-1 ISP). Thus, there is customer-provider relationship at each level of the hierarchy. Note that the <span style="border-bottom:1px dotted currentColor" data-gap="78-9">tier-1</span> ISPs do not pay anyone as they are at the top of the hierarchy. To further complicate matters, in some regions, there may be a larger regional ISP (possibly spanning an entire country) to which the smaller regional ISPs in that region connect; the larger regional ISP then connects to a <span style="border-bottom:1px dotted currentColor" data-gap="78-10">tier-1</span> ISP. For example, in China, there are access ISPs in each city, which connect to provincial ISPs, which in turn connect to national ISPs, which finally connect to <span style="border-bottom:1px dotted currentColor" data-gap="78-11">tier-1</span> ISPs \[Tian 2012\]. We refer to this multi-tier hierarchy, which is still only a crude approximation of today’s Internet, as <em>Network Structure 3</em>.

<a id="b53"></a>

To build a network that more closely resembles today’s Internet, we must add points of presence (PoPs), multi-homing, peering, and Internet exchange points (IXPs) to the hierarchical Network Structure 3. PoPs exist in all levels of the hierarchy, except for the bottom (access ISP) level. A <strong>PoP</strong> is simply a group of one or more routers (at the same location) in the provider’s network where customer ISPs can connect into the provider ISP. For a customer network to connect to a provider’s PoP, it can lease a high-speed link from a third-party telecommunications provider to directly connect one of its routers to a router at the PoP. Any ISP (except for <span style="border-bottom:1px dotted currentColor" data-gap="78-12">tier-1</span> ISPs) may choose to <strong>multi-home</strong>, that is, to connect to two or more provider ISPs. So, for example, an access ISP may multi-home with two regional ISPs, or it may multi-home with two regional ISPs and also with a <span style="border-bottom:1px dotted currentColor" data-gap="79-1">tier-1</span> ISP. Similarly, a regional ISP may multi-home with multiple <span style="border-bottom:1px dotted currentColor" data-gap="79-2">tier-1</span> ISPs. When an ISP multi-homes, it can continue to send and receive packets into the Internet even if one of its providers has a failure.

<a id="b54"></a>

As we just learned, customer ISPs pay their provider ISPs to obtain global Internet interconnectivity. The amount that a customer ISP pays a provider ISP reflects the amount of traffic it exchanges with the provider. To reduce these costs, a pair of nearby ISPs at the same level of the hierarchy can <strong>peer</strong>, that is, they can directly connect their networks together so that all the traffic between them passes over the direct connection rather than through upstream intermediaries. When two ISPs peer, it is typically settlement-free, that is, neither ISP pays the other. As noted earlier, <span style="border-bottom:1px dotted currentColor" data-gap="79-3">tier-1</span> ISPs also peer with one another, settlement-free. For a readable discussion of peering and customer-provider relationships, see \[Van der Berg 2008\]. Along these same lines, a third-party company can create an <strong>Internet Exchange Point (IXP)</strong>, which is a meeting point where multiple ISPs can peer together. An IXP is typically in a stand-alone building with its own switches \[Ager 2012\]. There are over <span data-gap="79-4">[…]</span> IXPs in the Internet today \[PeeringDB 2025\]. We refer to this ecosystem—consisting of access ISPs, regional ISPs, <span style="border-bottom:1px dotted currentColor" data-gap="79-5">tier-1</span> ISPs, PoPs, multi-homing, peering, and IXPs—as <em>Network Structure 4</em>.

<a id="b55"></a>

We now finally arrive at <em>Network Structure 5,</em> which describes today’s Internet. Network Structure 5, illustrated in [Figure 1.15](net-1-3.md#b57), builds on top of Network Structure <span style="border-bottom:1px dotted currentColor" data-gap="79-6">4</span> by adding <strong>content-provider networks</strong>. Google is currently one of the leading examples of such a content-provider network. Google has over <span data-gap="79-7">[…]</span> major data centers distributed across North America, Europe, Asia, and South America, \[Google datacenters 2024\] with each data center having tens or hundreds of thousands of servers. Additionally, Google has smaller data centers, each with a few hundred servers; these smaller data centers are often located within IXPs. The Google data centers are all interconnected via Google’s private TCP/IP network, which spans the entire globe but is nevertheless separate from the public Internet. Importantly, the Google private network only carries traffic to/from Google servers. [Figure 1.15](net-1-3.md#b57) illustrates Google’s world-wide cloud network as of 2024 \[Google Cloud 2025\].

<a id="b57"></a>

![Figure 1.15: Google cloud locations and network](../../assets/net/pdf2083.jpg)

<a id="b56"></a>

[Figure 1.15](net-1-3.md#b57): Google cloud locations and network

<a id="b58"></a>

As shown in [Figure 1.16](net-1-3.md#b60), the Google private network attempts to “bypass” the upper tiers of the Internet by peering (settlement free) with lower-tier ISPs, either by directly connecting with them or by connecting with them at IXPs \[Labovitz 2010\]. However, because many access ISPs can still only be reached by transiting through <span style="border-bottom:1px dotted currentColor" data-gap="80-1">tier-1</span> networks, the Google network also connects to <span style="border-bottom:1px dotted currentColor" data-gap="80-2">tier-1</span> ISPs, and pays those ISPs for the traffic it exchanges with them. By creating its own network, a content provider not only reduces its payments to upper-tier ISPs, but also has greater control of how its services are ultimately delivered to end users. As of 2020, the cloud providers Amazon, Google, IBM, and Microsoft collectively are able to reach <span data-gap="80-3">[…]</span> of the Internet without passing through <span style="border-bottom:1px dotted currentColor" data-gap="80-4">Tier-1</span> ISPs \[Arnold 2020\].

<a id="b60"></a>

![Figure 1.16 · Interconnection of ISPs and content provider networks — Eight access ISPs reach two regional ISPs, two tier-1 providers and a content provider using both direct links and three IXPs.](../../assets/net/drawings/fig-1-16-en.svg)

<a id="b59"></a>

[Figure 1.16](net-1-3.md#b60): Interconnection of ISPs and content provider networks

<a id="b61"></a>

In summary, today’s Internet—a network of networks—is complex, consisting of a dozen or so <span style="border-bottom:1px dotted currentColor" data-gap="81-1">tier-1</span> ISPs and hundreds of thousands of lower-tier ISPs. The ISPs are diverse in their coverage, with some spanning multiple continents and oceans, and others limited to narrow geographic regions. The lower-tier ISPs connect to the higher-tier ISPs, and the higher-tier ISPs interconnect with one another. Users and content providers are customers of lower-tier ISPs, and lower-tier ISPs are customers of higher-tier ISPs. In recent years, major content providers have also created their own networks and connect directly into lower-tier ISPs where possible.
