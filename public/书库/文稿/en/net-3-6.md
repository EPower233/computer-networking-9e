# 3.6 Principles of Congestion Control

原版第 340–352 页 · [中文](../zh/net-3-6.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-3-6.html)

参校 · 中文第 8 版第 186 页 · 3.6 拥塞控制原理

<a id="b0"></a>

In the previous sections, we examined both the general principles and specific TCP mechanisms used to provide for a reliable data transfer service in the face of packet loss. We mentioned earlier that, in practice, such loss typically results from the overflowing of router buffers as the network becomes congested. Packet retransmission thus treats a symptom of network congestion (the loss of a specific transport-layer segment) but does not treat the cause of network congestion—too many sources attempting to send data at too high a rate. To treat the cause of network congestion, mechanisms are needed to throttle senders in the face of network congestion.

<a id="b1"></a>

In this section, we consider the problem of congestion control in a general context, seeking to understand why congestion is a bad thing, how network congestion is manifested in the performance received by upper-layer applications, and various approaches that can be taken to avoid, or react to, network congestion. This more general study of congestion control is appropriate since, as with reliable data transfer, it is high on our “top-ten” list of fundamentally important problems in networking. The following section contains a detailed study of TCP’s congestion-control algorithm.

<a id="b2"></a>

## 3.6.1 The Causes and the Costs of Congestion

<a id="b3"></a>

Let’s begin our general study of congestion control by examining three increasingly complex scenarios in which congestion occurs. In each case, we’ll look at why congestion occurs in the first place and at the cost of congestion (in terms of resources not fully utilized and poor performance received by the end systems). We’ll not (yet) focus on how to react to, or avoid, congestion but rather focus on the simpler issue of understanding what happens as hosts increase their transmission rate and the network becomes congested.

<a id="b4"></a>

### Scenario 1: Two Senders, a Router with Infinite Buffers

<a id="b5"></a>

We begin by considering perhaps the simplest congestion scenario possible: Two hosts (A and B) each have a connection that shares a single hop between source and destination, as shown in [Figure 3.41](net-3-6.md#b7).

<a id="b7"></a>

![Figure 3.41 · Two connections sharing a single hop with unlimited buffers — The connections from A to D and B to C share one output link. The router has unlimited buffer space.](../../assets/net/drawings/fig-3-41-en.svg)

<a id="b6"></a>

[Figure 3.41](net-3-6.md#b7): Congestion scenario 1: Two connections sharing a single hop with infinite buffers

<a id="b8"></a>

Let’s assume that the application in Host A is sending data into the connection (for example, passing data to the transport-level protocol via a socket) at an average rate of $\lambda_{\mathrm{in}}\,\mathrm{bytes/sec}$. These data are original in the sense that each unit of data is sent into the socket only once. The underlying transport-level protocol is a simple one. Data is encapsulated and sent; no error recovery (e.g., retransmission), flow control, or congestion control is performed. Ignoring the additional overhead due to adding transport- and lower-layer header information, the rate at which Host A offers traffic to the router in this first scenario is thus $\lambda_{\mathrm{in}}\,\mathrm{bytes/sec}$. Host B operates in a similar manner, and we assume for simplicity that it too is sending at a rate of $\lambda_{\mathrm{in}}\,\mathrm{bytes/sec}$. Packets from Hosts A and B pass through a router and over a shared outgoing link of capacity <span style="border-bottom:1px dotted currentColor" data-gap="342-1"><em>R</em></span>. The router has buffers that allow it to store incoming packets when the packet-arrival rate exceeds the outgoing link’s capacity. In this first scenario, we assume that the router has an infinite amount of buffer space.

> 中文第 8 版第 187 页　旧版用 λ\_in 表示每个应用平均每秒送出的字节数。在忽略首部开销、没有重传的第一种情形下，每台主机向路由器输入流量的速率也是 λ\_in。

<a id="b9"></a>

[Figure 3.42](net-3-6.md#b11) plots the performance of Host A’s connection under this first scenario. The left graph plots the <strong>per-connection throughput</strong> (number of bytes per second at the receiver) as a function of the connection-sending rate. For a sending rate between <span style="border-bottom:1px dotted currentColor" data-gap="342-2">0</span> and <span style="border-bottom:1px dotted currentColor" data-gap="342-3"><em>R</em>/2</span>, the throughput at the receiver equals the sender’s sending rate—everything sent by the sender is received at the receiver with a finite delay. When the sending rate is above <span style="border-bottom:1px dotted currentColor" data-gap="342-4"><em>R</em>/2</span>, however, the throughput is only <span style="border-bottom:1px dotted currentColor" data-gap="342-5"><em>R</em>/2</span>. This upper limit on throughput is a consequence of the sharing of link capacity between two connections. The link simply cannot deliver packets to a receiver at a steady-state rate that exceeds <span style="border-bottom:1px dotted currentColor" data-gap="342-6"><em>R</em>/2</span>. No matter how high Hosts A and B set their sending rates, they will each never see a throughput higher than <span style="border-bottom:1px dotted currentColor" data-gap="342-7"><em>R</em>/2</span>.

<a id="b11"></a>

![Figure 3.42 · Throughput and delay with increasing sending rate — At R/2 throughput levels off and delay grows without bound.](../../assets/net/drawings/fig-3-42-en.svg)

<a id="b10"></a>

[Figure 3.42](net-3-6.md#b11): Congestion scenario 1: Throughput and delay as a function of host sending rate

<a id="b12"></a>

Achieving a per-connection throughput of <span style="border-bottom:1px dotted currentColor" data-gap="342-8"><em>R</em>/2</span> might actually appear to be a good thing, because the link is fully utilized in delivering packets to their destinations. The right-hand graph in [Figure 3.42](net-3-6.md#b11), however, shows the consequence of operating near link capacity. As the sending rate approaches <span style="border-bottom:1px dotted currentColor" data-gap="342-9"><em>R</em>/2</span> (from the left), the average delay becomes larger and larger. When the sending rate exceeds <span style="border-bottom:1px dotted currentColor" data-gap="342-10"><em>R</em>/2,</span> the average number of queued packets in the router is unbounded, and the average delay between source and destination becomes infinite (assuming that the connections operate at these sending rates for an infinite period of time and there is an infinite amount of buffering available). Thus, while operating at an aggregate throughput of near <span style="border-bottom:1px dotted currentColor" data-gap="343-1"><em>R</em></span> may be ideal from a throughput standpoint, it is far from ideal from a delay standpoint. <em>Even in this (extremely) idealized scenario, we’ve already found one cost of a congested network—large queuing delays are experienced as the packet-arrival rate nears the link capacity.</em>

<a id="b13"></a>

### Scenario 2: Two Senders and a Router with Finite Buffers

<a id="b14"></a>

Let’s now slightly modify scenario <span style="border-bottom:1px dotted currentColor" data-gap="343-2">1</span> in the following two ways (see [Figure 3.43](net-3-6.md#b16)). First, the amount of router buffering is assumed to be finite. A consequence of this real-world assumption is that packets will be dropped when arriving to an already-full buffer. Second, we assume that each connection is reliable. If a packet containing a transport-level segment is dropped at the router, the sender will eventually retransmit it. Because packets can be retransmitted, we must now be more careful with our use of the term <em>sending rate</em>. Specifically, let us again denote the rate at which the application sends original data into the socket by <span style="border-bottom:1px dotted currentColor" data-gap="343-3"><em>λ</em><sub>in</sub></span>. The rate at which the transport layer sends segments (containing original data <em>and</em> retransmitted data) into the network will be denoted $\lambda'_{\mathrm{in}}\,\mathrm{bytes/sec}$. $\lambda'_{\mathrm{in}}$ is sometimes referred to as the <strong>offered load</strong> to the network.

> 中文第 8 版第 188 页　旧版用 λ\_in 表示原始数据的发送速率，λ′\_in 表示计入重传后的总发送速率。后者才是网络实际承担的负载。

<a id="b16"></a>

![Figure 3.43 · Two connections sharing a single hop with finite buffers — The connections from A to D and B to C share one output link. The offered load includes both original and retransmitted data.](../../assets/net/drawings/fig-3-43-en.svg)

<a id="b15"></a>

[Figure 3.43](net-3-6.md#b16): Scenario 2: Two hosts (with retransmissions) and a router with finite buffers

<a id="b17"></a>

The performance realized under scenario <span style="border-bottom:1px dotted currentColor" data-gap="344-1">2</span> will now depend strongly on how retransmission is performed. First, consider the unrealistic case that Host A is able to somehow (magically!) determine whether or not a buffer is free in the router and thus sends a packet only when a buffer is free. In this case, no loss would occur, $\lambda_{\mathrm{in}}$ would be equal to $\lambda'_{\mathrm{in}}$, and the throughput of the connection would be equal to $\lambda_{\mathrm{in}}$. This case is shown in [Figure 3.44(a)](net-3-6.md#b19). From a throughput standpoint, performance is ideal—everything that is sent is received. Note that the average host sending rate cannot exceed <span style="border-bottom:1px dotted currentColor" data-gap="344-5"><em>R</em>/2</span> under this scenario, since packet loss is assumed never to occur.

> 中文第 8 版第 189 页　旧版在无丢包的理想情形下给出 λ′\_in = λ\_in，接收端的吞吐量也等于 λ\_in。

<a id="b19"></a>

![Figure 3.44 · Finite buffers and throughput — Three scenarios with output rates R/2, R/3 and R/4 at offered load R/2.](../../assets/net/drawings/fig-3-44.svg)

<a id="b18"></a>

[Figure 3.44](net-3-6.md#b19): Scenario 2 performance with finite buffers

<a id="b20"></a>

Consider next the slightly more realistic case that the sender retransmits only when a packet is known for certain to be lost. (Again, this assumption is a bit of a stretch. However, it is possible that the sending host might set its timeout large enough to be virtually assured that a packet that has not been acknowledged has been lost.) In this case, the performance might look something like that shown in [Figure 3.44(b)](net-3-6.md#b19). To appreciate what is happening here, consider the case that the offered load, <span style="border-bottom:1px dotted currentColor" data-gap="344-6"><em>λ</em>′<sub>in</sub></span> (the rate of original data transmission plus retransmissions), equals <span style="border-bottom:1px dotted currentColor" data-gap="344-7"><em>R</em>/2</span>. According to [Figure 3.44(b)](net-3-6.md#b19), at this value of the offered load, the rate at which data are delivered to the receiver application is <span style="border-bottom:1px dotted currentColor" data-gap="344-8"><em>R</em>/3</span>. Thus, out of the $0.5R$ units of data transmitted, $0.333R\,\mathrm{bytes/sec}$ (on average) are original data and $0.166R\,\mathrm{bytes/sec}$ (on average) are retransmitted data. <em>We see here another cost of a congested network—the sender must perform retransmissions in order to compensate for dropped (lost) packets due to buffer overflow.</em>

> 中文第 8 版第 189 页　旧版的示例曲线在总发送速率为 R/2 时给出 R/3 的有效吞吐量，两者相差的约 0.166R 用于重传。

<a id="b21"></a>

Finally, let us consider the case that the sender may time out prematurely and retransmit a packet that has been delayed in the queue but not yet lost. In this case, both the original data packet and the retransmission may reach the receiver. Of course, the receiver needs but one copy of this packet and will discard the retransmission. In this case, the work done by the router in forwarding the retransmitted copy of the original packet was wasted, as the receiver will have already received the original copy of this packet. The router would have better used the link transmission capacity to send a different packet instead. <em>Here then is yet another cost of a congested network—unneeded retransmissions by the sender in the face of large delays may cause a router to use its link bandwidth to forward unneeded copies of a packet.</em> [Figure 3.44(c)](net-3-6.md#b19) shows the throughput versus offered load when each packet is assumed to be forwarded (on average) twice by the router. Since each packet is forwarded twice, the throughput will have an asymptotic value of <span style="border-bottom:1px dotted currentColor" data-gap="345-1"><em>R</em>/4</span> as the offered load approaches <span style="border-bottom:1px dotted currentColor" data-gap="345-2"><em>R</em>/2</span>.

<a id="b22"></a>

### Scenario 3: Four Senders, Routers with Finite Buffers, and Multihop Paths

<a id="b23"></a>

In our final congestion scenario, four hosts transmit packets, each over overlapping two-hop paths, as shown in [Figure 3.45](net-3-6.md#b25). We again assume that each host uses a timeout/retransmission mechanism to implement a reliable data transfer service, that all hosts have the same value of $\lambda_{\mathrm{in}}$, and that all router links have capacity $R\,\mathrm{bytes/sec}$.

> 中文第 8 版第 189 页　旧版假设四台主机发送原始数据的速率同为 λ\_in，各路由器链路的容量同为每秒 R 字节。

<a id="b25"></a>

![Figure 3.45 · Four two-hop connections with finite shared buffers — A to C traverses R1 and R2, B to D traverses R2 and R3, C to A traverses R3 and R4, and D to B traverses R4 and R1.](../../assets/net/drawings/fig-3-45-en.svg)

<a id="b24"></a>

[Figure 3.45](net-3-6.md#b25): Four senders, routers with finite buffers, and multihop paths

<a id="b26"></a>

Let’s consider the connection from Host A to Host C, passing through routers <span style="border-bottom:1px dotted currentColor" data-gap="346-1">R1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="346-2">R2</span>. The A–C connection shares router <span style="border-bottom:1px dotted currentColor" data-gap="346-3">R1</span> with the D–B connection and shares router <span style="border-bottom:1px dotted currentColor" data-gap="346-4">R2</span> with the B–D connection. For extremely small values of $\lambda_{\mathrm{in}}$, buffer overflows are rare (as in congestion scenarios <span style="border-bottom:1px dotted currentColor" data-gap="346-6">1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="346-7">2</span>), and the throughput approximately equals the offered load. For slightly larger values of $\lambda_{\mathrm{in}}$, the corresponding throughput is also larger, since more original data is being transmitted into the network and delivered to the destination, and overflows are still rare. Thus, for small values of $\lambda_{\mathrm{in}}$, an increase in $\lambda_{\mathrm{in}}$ results in an increase in <span style="border-bottom:1px dotted currentColor" data-gap="346-11"><em>λ</em><sub>out</sub></span>.

<a id="b27"></a>

Having considered the case of extremely low traffic, let’s next examine the case that $\lambda_{\mathrm{in}}$ (and hence $\lambda'_{\mathrm{in}}$) is extremely large. Consider router <span style="border-bottom:1px dotted currentColor" data-gap="346-14">R2</span>. The A–C traffic arriving to router <span style="border-bottom:1px dotted currentColor" data-gap="346-15">R2</span> (which arrives at <span style="border-bottom:1px dotted currentColor" data-gap="346-16">R2</span> after being forwarded from <span style="border-bottom:1px dotted currentColor" data-gap="346-17">R1</span>) can have an arrival rate at <span style="border-bottom:1px dotted currentColor" data-gap="346-18">R2</span> that is at most $R$, the capacity of the link from <span style="border-bottom:1px dotted currentColor" data-gap="346-20">R1</span> to <span style="border-bottom:1px dotted currentColor" data-gap="346-21">R2</span>, regardless of the value of $\lambda_{\mathrm{in}}$. If $\lambda'_{\mathrm{in}}$ is extremely large for all connections (including the B–D connection), then the arrival rate of B–D traffic at <span style="border-bottom:1px dotted currentColor" data-gap="346-24">R2</span> can be much larger than that of the A–C traffic. Because the A–C and B–D traffic must compete at router <span style="border-bottom:1px dotted currentColor" data-gap="346-25">R2</span> for the limited amount of buffer space, the amount of A–C traffic that successfully gets through <span style="border-bottom:1px dotted currentColor" data-gap="346-26">R2</span> (that is, is not lost due to buffer overflow) becomes smaller and smaller as the offered load from B–D gets larger and larger. In the limit, as the offered load approaches infinity, an empty buffer at <span style="border-bottom:1px dotted currentColor" data-gap="346-27">R2</span> is immediately filled by a B–D packet, and the throughput of the A–C connection at <span style="border-bottom:1px dotted currentColor" data-gap="346-28">R2</span> goes to zero. This, in turn, <em>implies that the A–C end-to-end throughput goes to</em> <span style="border-bottom:1px dotted currentColor" data-gap="346-29">zero.</span>

> 中文第 8 版第 190 页　旧版指出，即使源主机不断提高发送速率，A 到 C 的流量抵达 R2 的速率也不会超过 R1 到 R2 这条链路的容量 R。

<a id="b29"></a>

![Figure 3.46 · Finite buffers and multihop paths — Throughput first rises and then falls to nearly zero.](../../assets/net/drawings/fig-3-46-en.svg)

<a id="b28"></a>

[Figure 3.46](net-3-6.md#b29): Scenario 3 performance with finite buffers and multihop paths

<a id="b30"></a>

The reason for the eventual decrease in throughput with increasing offered load is evident when one considers the amount of wasted work done by the network. In the high-traffic scenario outlined above, whenever a packet is dropped at a second-hop router, the work done by the first-hop router in forwarding a packet to the second-hop router ends up being “wasted.” The network would have been equally well off (more accurately, equally bad off) if the first router had simply discarded that packet and remained idle. More to the point, the transmission capacity used at the first router to forward the packet to the second router could have been much more profitably used to transmit a different packet. (For example, when selecting a packet for transmission, it might be better for a router to give priority to packets that have already traversed some number of upstream routers.) <em>So here we see yet another cost of dropping a packet due to congestion—when a packet is dropped along a path, the transmission capacity that was used at each of the upstream links to forward that packet to the point at which it is dropped ends up having been wasted.</em>

<a id="b31"></a>

With our newfound insights into the <em>costs</em> of congestion—increased queueing delay as the packet arrival rate to a congested link nears its capacity ([Figure 3.42](net-3-6.md#b11)), decreased application-to-application throughput due to the presence of retransmitted packets ([Figure 3.44](net-3-6.md#b19)), and the potential for <strong>congestion collapse</strong> ([Figure 3.46](net-3-6.md#b29))—the <em>need</em> for some form of congestion control is clear.

<a id="b32"></a>

Before taking a look at approaches toward solving the congestion control problem, let’s take a step back and look at the fundamental problem these protocols are trying to solve. [Figure 3.47](net-3-6.md#b34) shows <span style="border-bottom:1px dotted currentColor" data-gap="348-1"><em>N</em></span> transport-layer connections passing through a shared <strong>bottleneck link</strong> with a maximum transmission rate of $R\,\mathrm{bps}$. A connection’s bottleneck link is the link along the end-to-end path, such that if senders whose traffic traverses that link slowly increase their transmission rate, that link along each of those connections’ end-to-end paths would be the first link to experience congestion loss. Usually, we refer to a bottleneck link only when it is in a congested state. A common assumption \[Cardwell 2017; Kleinrock 2018\] and one that is usually good in both theory and practice \[Hu 2024\] is that a connection has at most one bottleneck link. Connections with different source-to-destination paths may have different bottleneck links.

<a id="b34"></a>

![Figure 3.47 · N connections sharing a bottleneck link of capacity R — Connections 1, 2 through N pass through the same router. The arrows along the bottom denote the round-trip time.](../../assets/net/drawings/fig-3-47-en.svg)

<a id="b33"></a>

[Figure 3.47](net-3-6.md#b34): <em>N</em> connections sharing a bottleneck link of capacity <em>R</em>

<a id="b35"></a>

A path’s bottleneck link plays an important role in congestion control. Suppose that a bottleneck link is in a congested state, i.e., that the arrival rate of traffic to the bottleneck link is near the link’s capacity, <span style="border-bottom:1px dotted currentColor" data-gap="348-3"><em>R</em></span>. If the <span style="border-bottom:1px dotted currentColor" data-gap="348-4"><em>N</em></span> connections were to increase their sending rates, the bottleneck link would not be able to provide any additional throughput to the connections, since the link is already congested and always busy transmitting traffic in this congested state. Thus, <em>the aggregate end-to-end throughput achieved by the</em> <span style="border-bottom:1px dotted currentColor" data-gap="348-5"><em>N</em></span> <em>connections passing through that bottleneck link will be determined by the bottleneck’s transmission rate,</em> <span style="border-bottom:1px dotted currentColor" data-gap="348-6"><em>R</em></span>. And if the link’s capacity is fairly shared (see [Section 7.3.4](net-7-3.md#b159)) among these <span style="border-bottom:1px dotted currentColor" data-gap="348-7"><em>N</em></span> connections, then each connection will have a throughput of <span style="border-bottom:1px dotted currentColor" data-gap="349-1"><em>R</em>/<em>N</em></span>. An analogy might help visualize this. Think of the <span style="border-bottom:1px dotted currentColor" data-gap="349-2"><em>N</em></span> connections in [Figure 3.47](net-3-6.md#b34) as hoses connected to a single shared hose that has a maximum water output flow rate of <span style="border-bottom:1px dotted currentColor" data-gap="349-3"><em>R</em></span> liters/sec. The hose’s output is then divided equally among the <span style="border-bottom:1px dotted currentColor" data-gap="349-4"><em>N</em></span> hoses that branch out from that single hose and lead to each of the <span style="border-bottom:1px dotted currentColor" data-gap="349-5"><em>N</em></span> destinations. From experience, we know that that if the collective input rate of the <span style="border-bottom:1px dotted currentColor" data-gap="349-6"><em>N</em></span> connections were to exceed <span style="border-bottom:1px dotted currentColor" data-gap="349-7"><em>R</em></span> liters/sec, the shared hose would still not be able to output more than its maximum flow capacity of <span style="border-bottom:1px dotted currentColor" data-gap="349-8"><em>R</em></span> liters of water per second, and thus no end-end hose path would be able to achieve a flow rate more then $R/N$ liters/sec

> 校注　原页引作第 7.3.4 节。讨论瓶颈链路公平共享的是第 3.7.4 节“公平性”（第 371 页）。

> See also  [Section 3.7.4](net-3-7.md#b77) Fairness among competing TCP flows

<a id="b36"></a>

With this insight and now back in the realm of computer networking, we can see that <em>the goal of congestion control should be for the</em> <span style="border-bottom:1px dotted currentColor" data-gap="349-10"><em>N</em></span> <em>connections in [Figure 3.47](net-3-6.md#b34) to set their transport layer’s sending rates so that their aggregate sending rate is close to, but does not exceed, the bottleneck link capacity.</em> An aggregate sending rate that is lower than this ideal rate would sometimes leave the link idle when the senders have additional data to send; an aggregate sending rate that is higher than this ideal rate will suffer all of the negative consequences of link congestion that we just studied.

<a id="b37"></a>

Two fundamental questions thus come immediately to mind:

<a id="b38"></a>

- How does a connection know that a link on its source-to-destination path is congested, i.e., that there is a bottleneck link? We’ll address this question in [Section 7.6.2](net-7-6.md#b17).

> 校注　原页引作第 7.6.2 节，该节讨论卫星网络。关于连接如何获知拥塞，参见本页下方第 3.6.2 节。

> See also  [Section 3.6.2](net-3-6.md#b40) How a connection detects congestion

<a id="b39"></a>

- How do connections individually regulate their sending rates so that their aggregate sending rate is close to, but does not exceed, their path’s bottleneck link capacity? We’ll see how different flavors of TCP congestion control address this question in [Section 7.3](net-7-3.md).

> 校注　原页引作第 7.3 节。本题问的是不同 TCP 拥塞控制算法如何调节发送速率，可对照第 3.7 节（第 353 页）。

> See also  [Section 3.7](net-3-7.md) How TCP congestion control regulates the sending rate

<a id="b40"></a>

## 3.6.2 End-to-end and Network-assisted Approaches to Congestion Control

<a id="b41"></a>

In [Section 3.7](net-3-7.md), we’ll examine TCP’s specific approach to congestion control in great detail. Here, we identify the two broad approaches to congestion control that are taken in practice and discuss specific network architectures and congestion-control protocols embodying these approaches.

<a id="b42"></a>

At the highest level, we can distinguish among congestion-control approaches by whether the network layer provides explicit assistance to the transport layer for congestion-control purposes:

<a id="b43"></a>

<em>End-to-end congestion control.</em> In an end-to-end approach to congestion control, the network layer provides no explicit support to the transport layer for congestion-control purposes. Even the presence of network congestion must be inferred by the end systems based only on observed network behavior (for example, packet loss and delay). We’ll see shortly in [Sections 3.7.1](net-3-7.md#b1) and [3.7.2](net-3-7.md#b37) that TCP takes this end-to-end approach toward congestion control, since the IP layer is not required to provide feedback to hosts regarding network congestion. We’ll look at several different “flavors” of TCP. In some flavors, segment loss (as indicated by a timeout or the receipt of three duplicate acknowledgments) is taken as an indication of network congestion, and TCP decreases its window size accordingly. We’ll see that other flavors of TCP use the connection’s measured round-trip delay and/or throughput to determine the sending rate.

<a id="b44"></a>

- <em>Network-assisted congestion control.</em> With network-assisted congestion control, routers provide explicit feedback to the sender and/or receiver regarding the congestion state of the network. This feedback may be as simple as a single bit indicating congestion at a link—an approach taken in the early IBM SNA \[Schwartz 1982\], DEC DECnet \[Jain 1989; Ramakrishnan 1990\] architectures, and ATM \[Black 1995\] network architectures. More sophisticated feedback is also possible. For example, in <strong>ATM Available Bite Rate (ABR)</strong> congestion control, a router informs the sender of the maximum host sending rate it (the router) can support on an outgoing link. As noted above, the Internet-default versions of IP and TCP adopt an end-to-end approach towards congestion control. We’ll see, however, in [Section 3.7.3](net-3-7.md#b69) that, more recently, IP and TCP may also optionally implement network-assisted congestion control.

<a id="b45"></a>

For network-assisted congestion control, congestion information is typically fed back from the network to the sender in one of two ways, as shown in [Figure 3.48](net-3-6.md#b47). Direct feedback may be sent from a network router to the sender. This form of notification typically takes the form of a choke packet (essentially saying, “I’m congested!”). The second and more common form of notification occurs when a router marks/updates a field in a packet flowing from sender to receiver to indicate congestion. Upon receipt of a marked packet, the receiver then notifies the sender of the congestion indication. This latter form of notification takes a full round-trip time.

<a id="b47"></a>

![Figure 3.48 · Two feedback pathways for network-indicated congestion — Host A sends data to B. Congestion feedback can travel from a router directly to A or return through receiver B.](../../assets/net/drawings/fig-3-48-en.svg)

<a id="b46"></a>

[Figure 3.48](net-3-6.md#b47): Two feedback pathways for network-indicated congestion information
