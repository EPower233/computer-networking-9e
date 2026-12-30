# 6.3 Multiple Access Links and Protocols

原版第 591–611 页 · [中文](../zh/net-6-3.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-6-3.html)

参校 · 中文第 8 版第 320 页 · 6.3 多路访问链路和协议

<a id="b0"></a>

In the introduction to this chapter, we noted that there are two types of network links: point-to-point links and broadcast links. A <strong>point-to-point link</strong> consists of a single sender at one end of the link and a single receiver at the other end of the link. Many link-layer protocols have been designed for point-to-point links; the point-to-point protocol (PPP) and high-level data link control (HDLC) are two such protocols. The second type of link, a <strong>broadcast link</strong>, can have multiple sending and receiving nodes all connected to the same, single, shared broadcast channel. The term <em>broadcast</em> is used here because when any one node transmits a frame, the channel broadcasts the frame and each of the other nodes receives a copy. Ethernet and wireless LANs are examples of broadcast link-layer technologies. In this section, we’ll take a step back from specific link-layer protocols and first examine a problem of central importance to the link layer: how to coordinate the access of multiple sending and receiving nodes to a shared broadcast channel—the <strong>multiple access problem</strong>. Broadcast channels are often used in LANs, networks that are geographically concentrated in a single building (or on a corporate or university campus). Thus, we’ll look at how multiple access channels are used in LANs at the end of this section.

<a id="b1"></a>

We are all familiar with the notion of broadcasting—television has been using it since its invention. But traditional television is a one-way broadcast (that is, one fixed node transmitting to many receiving nodes), while nodes on a computer network broadcast channel can both send and receive. Perhaps a more apt human analogy for a broadcast channel is a cocktail party, where many people gather in a large room (the air providing the broadcast medium) to talk and listen. A second good analogy is something many readers will be familiar with—a classroom—where teacher(s) and student(s) similarly share the same, single, broadcast medium. A central problem in both scenarios is that of determining who gets to talk (that is, transmit into the channel) and when. As humans, we’ve evolved an elaborate set of protocols for sharing the broadcast channel:

<a id="b2"></a>

“Give everyone a chance to speak.”

<a id="b3"></a>

“Don’t speak until you are spoken to.”

<a id="b4"></a>

“Don’t monopolize the conversation.”

<a id="b5"></a>

“Raise your hand if you have a question.”

<a id="b6"></a>

“Don’t interrupt when someone is speaking.”

<a id="b7"></a>

“Don’t fall asleep when someone is talking.”

<a id="b8"></a>

Computer networks similarly have protocols—so-called <strong>multiple access protocols</strong>—by which nodes regulate their transmission into the shared broadcast channel. As shown in [Figure 6.8](net-6-3.md#b10), multiple access protocols are needed in a wide variety of network settings, including both wired and wireless access networks, and satellite networks. Although technically each node accesses the broadcast channel through its adapter, in this section, we will refer to the <em>node</em> as the sending and receiving device. In practice, hundreds or even thousands of nodes can directly communicate over a broadcast channel.

<a id="b10"></a>

![Figure 6.8 · Various multiple access channels — Five homes share a cable, three laptops share WiFi and three earth stations share a satellite. A cocktail party is the conversational analogy.](../../assets/net/drawings/fig-6-8-en.svg)

<a id="b9"></a>

[Figure 6.8](net-6-3.md#b10): Various multiple access channels

<a id="b11"></a>

Because all nodes are capable of transmitting frames, more than two nodes can transmit frames at the same time. When this happens, all of the nodes receive multiple frames at the same time; that is, the transmitted frames <strong>collide</strong> at all of the receivers. Typically, when there is a collision, none of the receiving nodes can make any sense of any of the frames that were transmitted; in a sense, the signals of the colliding frames become inextricably tangled together. Thus, all the frames involved in the collision are lost, and the broadcast channel is wasted during the collision interval. Clearly, if many nodes want to transmit frames frequently, many transmissions will result in collisions, and much of the bandwidth of the broadcast channel will be wasted.

<a id="b12"></a>

In order to ensure that the broadcast channel performs useful work when multiple nodes are active, it is necessary to somehow coordinate the transmissions of the active nodes. This coordination job is the responsibility of the multiple access protocol. Over the past 50 years, thousands of papers and hundreds of PhD dissertations have been written on multiple access protocols; a comprehensive survey of the first 20 years of this body of work is \[Rom 1990\]. Furthermore, active research in multiple access protocols continues due to the continued emergence of new types of links, particularly new wireless links.

<a id="b13"></a>

Over the years, dozens of multiple access protocols have been implemented in a variety of link-layer technologies. Nevertheless, we can classify just about any multiple access protocol as belonging to one of three categories: <strong>channel partitioning protocols</strong>, <strong>random access protocols</strong>, and <strong>taking-turns protocols</strong>. We’ll cover these categories of multiple access protocols in the following three subsections.

<a id="b14"></a>

Let’s conclude this overview by noting that, ideally, a multiple access protocol for a broadcast channel of rate <span style="border-bottom:1px dotted currentColor" data-gap="593-1">R bits</span> per second should have the following desirable characteristics:

<a id="b15"></a>

<strong>1.</strong> When only one node has data to send, that node has a throughput of $R\,\mathrm{bps}$.

<a id="b16"></a>

<strong>2.</strong> When $M$ nodes have data to send, each of these nodes has a throughput of $R/M$ bps. This need not necessarily imply that each of the $M$ nodes always has an instantaneous rate of $R/M$ but rather that each node should have an average transmission rate of $R/M$ over some suitably defined interval of time.

> 中文第 8 版第 322 页　（仅供参校）第 8 版把广播信道的速率记为 R，若 M 个结点都有数据待发，各结点的理想平均吞吐量为 R/M 比特每秒。

<a id="b17"></a>

<strong>3.</strong> The protocol is decentralized; that is, there is no centralized controller node that represents a single point of failure for the network.

<a id="b18"></a>

<strong>4.</strong> The protocol is simple, so that it is inexpensive to implement.

<a id="b19"></a>

## 6.3.1 Channel Partitioning Protocols

<a id="b20"></a>

Recall from our early discussion back in [Section 1.3](net-1-3.md) that time-division multiplexing (TDM) and frequency-division multiplexing (FDM) are two techniques that can be used to partition a broadcast channel’s bandwidth among all nodes sharing that channel. As an example, suppose the channel supports $N$ nodes and that the transmission rate of the channel is $R\,\mathrm{bps}$. TDM divides time into <strong>time frames</strong> and further divides each time frame into $N$ <strong>time slots</strong>. (The TDM time frame should not be confused with the link-layer unit of data exchanged between sending and receiving adapters, which is also called a frame. In order to reduce confusion, in this subsection we’ll refer to the link-layer unit of data exchanged as a packet.) Each time slot is then assigned to one of the $N$ nodes. Whenever a node has a packet to send, it transmits the packet’s bits during its assigned time slot in the revolving TDM frame. Typically, slot sizes are chosen so that a single packet can be transmitted during a slot time. [Figure 6.9](net-6-3.md#b22) shows a simple four-node TDM example. Returning to our cocktail party analogy, a TDM-regulated cocktail party would allow one partygoer to speak for a fixed period of time, then allow another partygoer to speak for the same amount of time, and so on. Once everyone had had a chance to talk, the pattern would repeat.

> 中文第 8 版第 322 页　（仅供参校）第 8 版用 N 表示共享信道的结点数，R 表示信道速率，每个时间帧划分成 N 个时隙，每个结点分得一个时隙。

<a id="b22"></a>

![Figure 6.9 · Frequency- and time-division multiplexing — The link is split into 4 kHz bands in FDM. TDM has four slots per frame. Slot 2 is dedicated to the same pair in each frame.](../../assets/net/drawings/fig-6-9-en.svg)

<a id="b21"></a>

[Figure 6.9](net-6-3.md#b22): A four-node TDM and FDM example

<a id="b23"></a>

TDM is appealing because it eliminates collisions and is perfectly fair: Each node gets a dedicated transmission rate of $R/N\,\mathrm{bps}$ during each frame time. However, it has two major drawbacks. First, a node is limited to an average rate of $R/N\,\mathrm{bps}$ even when it is the only node with packets to send. A second drawback is that a node must always wait for its turn in the transmission sequence—again, even when it is the only node with a frame to send. Imagine the partygoer who is the only one with anything to say (and imagine that this is the even rarer circumstance where everyone wants to hear what that one person has to say). Clearly, TDM would be a poor choice for a multiple access protocol for this particular party.

<a id="b24"></a>

While TDM shares the broadcast channel in time, FDM divides the $R\,\mathrm{bps}$ channel into different frequencies (each with a bandwidth of $R/N$) and assigns each frequency to one of the $N$ nodes. FDM thus creates $N$ smaller channels of $R/N\,\mathrm{bps}$ out of the single, larger $R\,\mathrm{bps}$ channel. FDM shares both the advantages and drawbacks of TDM. It avoids collisions and divides the bandwidth fairly among the $N$ nodes. However, FDM also shares a principal disadvantage with TDM—a node is limited to a bandwidth of $R/N$, even when it is the only node with packets to send. TDM and FDM techniques are widely used in the cellular, WiFi, Bluetooth, and satellite systems that we’ll study in [Chapter 7](net-7.md). Both of them are also used in cable access networks, as we'll see later in this chapter.

<a id="b25"></a>

A third channel partitioning protocol is <strong>code division multiple access (CDMA)</strong>. While TDM and FDM assign time slots and frequencies, respectively, to the nodes, CDMA assigns a different <em>code</em> to each node. Each node then uses its unique code to encode the data bits it sends. If the codes are chosen carefully, CDMA networks have the wonderful property that different nodes can transmit <em>simultaneously</em> and yet have their respective receivers correctly receive a sender’s encoded data bits (assuming the receiver knows the sender’s code) in spite of interfering transmissions by other nodes. CDMA was a foundational technology for <span style="border-bottom:1px dotted currentColor" data-gap="596-1">3G</span> cellular networks but was replaced by other technologies in <span style="border-bottom:1px dotted currentColor" data-gap="596-2">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="596-3">5G</span> networks. You can learn about CDMA in [Chapter 7](net-7.md) of earlier versions of our textbook.

<a id="b26"></a>

## 6.3.2 Random Access Protocols

<a id="b27"></a>

The second broad class of multiple access protocols are random access protocols. In a random access protocol, a transmitting node always transmits at the full rate of the channel, namely, $R\,\mathrm{bps}$. When there is a collision, each node involved in the collision repeatedly retransmits its frame (that is, packet) until its frame gets through without a collision. But when a node experiences a collision, it doesn’t necessarily retransmit the frame right away. <em>Instead it waits a random delay before retransmitting the frame</em>. Each node involved in a collision chooses independent random delays. Because the random delays are independently chosen, it is possible that one of the nodes will pick a delay that is sufficiently less than the delays of the other colliding nodes and will therefore be able to sneak its frame into the channel without a collision.

<a id="b28"></a>

There are dozens if not hundreds of random access protocols described in the literature \[Rom 1990; Bertsekas 1991\]. In this section we’ll describe a few of the most well-known random access protocols—the ALOHA protocols \[Abramson 1970; Abramson 1985; Abramson 2009\] and the carrier sense multiple access (CSMA) protocols \[Kleinrock 1975b\]. Ethernet \[Metcalfe 1976\] is a popular and widely deployed CSMA protocol. In [Chapter 7](net-7.md), we'll cover the use of random access in WiFi's CSMA/CA protocol.

<a id="b29"></a>

### Slotted ALOHA

<a id="b30"></a>

Let’s begin our study of random access protocols with one of the simplest random access protocols, the slotted ALOHA protocol. In our description of slotted ALOHA, we assume the following:

<a id="b31"></a>

- All frames consist of exactly <span style="border-bottom:1px dotted currentColor" data-gap="597-1">L bits</span>.

<a id="b32"></a>

- Time is divided into slots of size $L/R$ seconds (that is, a slot equals the time to transmit one frame).

<a id="b33"></a>

- Nodes start to transmit frames only at the beginnings of slots.

<a id="b34"></a>

- The nodes are synchronized so that each node knows when the slots begin.

<a id="b35"></a>

- If two or more frames collide in a slot, then all the nodes detect the collision event before the slot ends.

<a id="b36"></a>

Let $p$ be a probability, that is, a number between <span style="border-bottom:1px dotted currentColor" data-gap="597-4">0</span> and <span style="border-bottom:1px dotted currentColor" data-gap="597-5">1</span>. The operation of slotted ALOHA in each node is simple:

<a id="b37"></a>

- When the node has a fresh frame to send, it waits until the beginning of the next slot and transmits the entire frame in the slot.

<a id="b38"></a>

- If there isn’t a collision, the node has successfully transmitted its frame and thus need not consider retransmitting the frame. (The node can prepare a new frame for transmission, if it has one.)

<a id="b39"></a>

- If there is a collision, the node detects the collision before the end of the slot. The node retransmits its frame in each subsequent slot with probability $p$ until the frame is transmitted without a collision.

<a id="b40"></a>

By retransmitting with probability $p$, we mean that the node effectively tosses a biased coin; the event heads corresponds to “retransmit,” which occurs with probability $p$. The event tails corresponds to “skip the slot and toss the coin again in the next slot”; this occurs with probability $(1-p)$. All nodes involved in the collision toss their coins independently.

<a id="b41"></a>

Slotted ALOHA would appear to have many advantages. Unlike channel partitioning, slotted ALOHA allows a node to transmit continuously at the full rate, $R$, when that node is the only active node. (A node is said to be active if it has frames to send.) Slotted ALOHA is also highly decentralized, because each node detects collisions and independently decides when to retransmit. (Slotted ALOHA does, however, require the slots to be synchronized in the nodes; shortly we’ll discuss an unslotted version of the ALOHA protocol, as well as CSMA protocols, none of which require such synchronization.) Slotted ALOHA is also an extremely simple protocol.

<a id="b42"></a>

Slotted ALOHA works well when there is only one active node, but how efficient is it when there are multiple active nodes? There are two possible efficiency concerns here. First, as shown in [Figure 6.10](net-6-3.md#b44), when there are multiple active nodes, a certain fraction of the slots will have collisions and will therefore be “wasted.” The second concern is that another fraction of the slots will be <em>empty</em> because all active nodes refrain from transmitting as a result of the probabilistic transmission policy. The only “unwasted” slots will be those in which exactly one node transmits. A slot in which exactly one node transmits is said to be a <strong>successful slot</strong>. The <strong>efficiency</strong> of a slotted multiple access protocol is defined to be the long-run fraction of successful slots in the case when there are a large number of active nodes, each always having a large number of frames to send. Note that if no form of access control were used, and each node were to immediately retransmit after each collision, the efficiency would be zero. Slotted ALOHA clearly increases the efficiency beyond zero, but by how much?

<a id="b44"></a>

![Figure 6.10 · Slotted ALOHA transmissions — All three nodes collide in the first slot. Nodes 2, 1 and 3 succeed in slots 4, 8 and 9, respectively.](../../assets/net/drawings/fig-6-10-en.svg)

<a id="b43"></a>

[Figure 6.10](net-6-3.md#b44): Nodes 1, 2, and 3 collide in the first slot. Node 2 finally succeeds in the fourth slot, node 1 in the eighth slot, and node 3 in the ninth slot

<a id="b45"></a>

We now proceed to outline the derivation of the maximum efficiency of slotted ALOHA. To keep this derivation simple, let’s modify the protocol a little and assume that each node attempts to transmit a frame in each slot with probability $p$. (That is, we assume that each node always has a frame to send and that the node transmits with probability $p$ for a fresh frame as well as for a frame that has already suffered a collision.) Suppose there are <span style="border-bottom:1px dotted currentColor" data-gap="599-3"><em>N</em></span> nodes. Then the probability that a given slot is a successful slot is the probability that one of the nodes transmits and that the remaining <span style="border-bottom:1px dotted currentColor" data-gap="599-4"><em>N</em> − 1</span> nodes do not transmit. The probability that a given node transmits is $p$<em>;</em> the probability that the remaining nodes do not transmit is $(1-p)^{N-1}$. Therefore, the probability a given node has a success is $p(1-p)^{N-1}$. Because there are <em>N</em> nodes, the probability that any one of the <span style="border-bottom:1px dotted currentColor" data-gap="599-8"><em>N</em></span> nodes has a success is $Np(1-p)^{N-1}$.

> 中文第 8 版第 324 页　（仅供参校）第 8 版设每个结点独立地以概率 p 发送，指定结点成功的概率为 p(1 − p)^(N−1)，恰有一个结点成功的概率为 Np(1 − p)^(N−1)。

<a id="b46"></a>

Thus, when there are <span style="border-bottom:1px dotted currentColor" data-gap="599-10"><em>N</em></span> active nodes, the efficiency of slotted ALOHA is $Np(1-p)^{N-1}$. To obtain the <em>maximum</em> efficiency for <span style="border-bottom:1px dotted currentColor" data-gap="599-12"><em>N</em></span> active nodes, we have to find the $p^{*}$ that maximizes this expression. (See the homework problems for a general outline of this derivation.) And to obtain the maximum efficiency for a large number of active nodes, we take the limit of $Np^{*}(1-p^{*})^{N-1}$ as <em>N</em> approaches infinity. (Again, see the homework problems.) After performing these calculations, we’ll find that the maximum efficiency of the protocol is given by $1/e\approx 0.37$. That is, when a large number of nodes have many frames to transmit, then (at best) only <span style="border-bottom:1px dotted currentColor" data-gap="600-2">37</span> percent of the slots do useful work. Thus, the effective transmission rate of the channel is not $R\,\mathrm{bps}$ but only <span style="border-bottom:1px dotted currentColor" data-gap="600-4">0.37</span> $R\,\text{bps!}$ A similar analysis also shows that <span style="border-bottom:1px dotted currentColor" data-gap="600-6">37</span> percent of the slots go empty and <span style="border-bottom:1px dotted currentColor" data-gap="600-7">26</span> percent of slots have collisions. Imagine the poor network administrator who has purchased a <span style="border-bottom:1px dotted currentColor" data-gap="600-8">100-Mbps</span> slotted ALOHA system, expecting to be able to use the network to transmit data among a large number of users at an aggregate rate of, say, <span style="border-bottom:1px dotted currentColor" data-gap="600-9">80 Mbps.</span> Although the channel is capable of transmitting a given frame at the full channel rate of <span style="border-bottom:1px dotted currentColor" data-gap="600-10">100 Mbps</span>, in the long run, the successful throughput of this channel will be less than <span style="border-bottom:1px dotted currentColor" data-gap="600-11">37 Mbps</span>.

> 中文第 8 版第 325 页　（仅供参校）第 8 版给出的时隙 ALOHA 最大效率极限为 1/e ≈ 0.37，成功、空闲、碰撞的时隙各约占 37%、37%、26%，有效传输速率约为 0.37R。

<a id="b47"></a>

### Aloha

<a id="b48"></a>

The slotted ALOHA protocol required that all nodes synchronize their transmissions to start at the beginning of a slot. The first ALOHA protocol \[Abramson 1970\] was actually an unslotted, fully decentralized protocol. In pure ALOHA, when a frame first arrives (that is, a network-layer datagram is passed down from the network layer at the sending node), the node immediately transmits the frame in its entirety into the broadcast channel. If a transmitted frame experiences a collision with one or more other transmissions, the node will then immediately (after completely transmitting its collided frame) retransmit the frame with probability $p$. Otherwise, the node waits for a frame transmission time. After this wait, it then transmits the frame with probability $p$, or waits (remaining idle) for another frame time with probability $1-p$.

<a id="b49"></a>

To determine the maximum efficiency of pure ALOHA, we focus on an individual node. We’ll make the same assumptions as in our slotted ALOHA analysis and take the frame transmission time to be the unit of time. At any given time, the probability that a node is transmitting a frame is $p$. Suppose this frame begins transmission at time <span style="border-bottom:1px dotted currentColor" data-gap="600-16"><em>t</em><sub>0</sub></span>. As shown in [Figure 6.11](net-6-3.md#b51), in order for this frame to be successfully transmitted, no other nodes can begin their transmission in the interval of time $[t_0-1,t_0]$. Such a transmission would overlap with the beginning of the transmission of node <em>i</em>’s frame. The probability that all other nodes do not begin a transmission in this interval is $(1-p)^{N-1}$. Similarly, no other node can begin a transmission while node <span style="border-bottom:1px dotted currentColor" data-gap="601-2"><em>i</em></span> is transmitting, as such a transmission would overlap with the latter part of node <span style="border-bottom:1px dotted currentColor" data-gap="601-3"><em>i</em>’s</span> transmission. The probability that all other nodes do not begin a transmission in this interval is also $(1-p)^{N-1}$. Thus, the probability that a given node has a successful transmission is $p(1-p)^{2(N-1)}$. By taking limits as in the slotted ALOHA case, we find that the maximum efficiency of the pure ALOHA protocol is only $1/(2e)$—exactly half that of slotted ALOHA. This then is the price to be paid for a fully decentralized ALOHA protocol.

> 中文第 8 版第 325 页　（仅供参校）第 8 版以一帧的发送时间为单位，除本帧发送期间外还要求其他结点在 \[t₀ − 1, t₀\] 内不开始发送，指定结点成功的概率为 p(1 − p)^\[2(N−1)\]，最大效率极限为 1/(2e)。

<a id="b51"></a>

![Figure 6.11 · Interfering transmissions in pure ALOHA — A frame starting less than one frame time before or after t₀ overlaps the start or the end of node i’s frame.](../../assets/net/drawings/fig-6-11-en.svg)

<a id="b50"></a>

[Figure 6.11](net-6-3.md#b51): Interfering transmissions in pure ALOHA

<a id="b52"></a>

### Carrier Sense Multiple Access (CSMA)

<a id="b53"></a>

In both slotted and pure ALOHA, a node’s decision to transmit is made independently of the activity of the other nodes attached to the broadcast channel. In particular, a node neither pays attention to whether another node happens to be transmitting when it begins to transmit, nor stops transmitting if another node begins to interfere with its transmission. In our cocktail party analogy, ALOHA protocols are quite like a boorish partygoer who continues to chatter away regardless of whether other people are talking. As humans, we have human protocols that allow us not only to behave with more civility, but also to decrease the amount of time spent “colliding” with each other in conversation and, consequently, to increase the amount of data we exchange in our conversations. Specifically, there are two important rules for polite human conversation:

<a id="b54"></a>

- <em>Listen before speaking</em>. If someone else is speaking, wait until they are finished. In the networking world, this is called <strong>carrier sensing</strong>— a node listens to the channel before transmitting. If a frame from another node is currently being transmitted into the channel, a node then waits until it detects no transmissions for a short amount of time and then begins transmission.

<a id="b55"></a>

- <em>If someone else begins talking at the same time, stop talking</em>. In the networking world, this is called <strong>collision detection</strong>— a transmitting node listens to the channel while it is transmitting. If it detects that another node is transmitting an interfering frame, it stops transmitting and waits a random amount of time before repeating the sense-and-transmit-when-idle cycle.

<a id="b56"></a>

These two rules are embodied in the family of <strong>carrier sense multiple access (CSMA)</strong> and <strong>CSMA with collision detection (CSMA/CD)</strong> protocols \[Kleinrock 1975b; Metcalfe 1976; Lam 1980; Rom 1990\]. Many variations on CSMA and CSMA/CD have been proposed. Here, we’ll consider a few of the most important, and fundamental, characteristics of CSMA and CSMA/CD.

<a id="b57"></a>

### Case History

<a id="b58"></a>

#### Norm Abramson and Alohanet

<a id="b59"></a>

Norm Abramson, a PhD engineer, had a passion for surfing and an interest in packet switching. This combination of interests brought him to the University of Hawaii in 1969. Hawaii consists of many mountainous islands, making it difficult to install and operate land-based networks. When not surfing, Abramson thought about how to design a network that does packet switching over radio. The network he designed had one central host and several secondary nodes scattered over the Hawaiian Islands. The network had two channels, each using a different frequency band. The downlink channel broadcasted packets from the central host to the secondary hosts; and the upstream channel sent packets from the secondary hosts to the central host. In addition to sending informational packets, the central host also sent on the downstream channel an acknowledgment for each packet successfully received from the secondary hosts.

<a id="b60"></a>

Because the secondary hosts transmitted packets in a decentralized fashion, collisions on the upstream channel inevitably occurred. This observation led Abramson to devise the pure ALOHA protocol, as described in this chapter. In 1970, with continued funding from ARPA, Abramson connected his ALOHAnet to the ARPAnet. For a history of AlohaNet, see \[Schwartz 2009\]. Abramson’s work is important not only because it was the first example of a radio packet network, but also because it inspired Bob Metcalfe. A few years later, Metcalfe modified the ALOHA protocol to create the CSMA/CD protocol and the Ethernet LAN.

<a id="b61"></a>

The first question that you might ask about CSMA is why, if all nodes perform carrier sensing, do collisions occur in the first place? After all, a node will refrain from transmitting whenever it senses that another node is transmitting. The answer to the question can best be illustrated using space-time diagrams \[Molle 1987\]. [Figure 6.12](net-6-3.md#b63) shows a space-time diagram of four nodes <span style="border-bottom:1px dotted currentColor" data-gap="603-1">(A, B, C, D)</span> attached to a linear broadcast bus. The horizontal axis shows the position of each node in space; the vertical axis represents time.

<a id="b63"></a>

![Figure 6.12 · Colliding CSMA transmissions in space and time — B begins at t₀ and D at t₁. Stripes show where their transmissions overlap. Both nodes send their entire frames.](../../assets/net/drawings/fig-6-12-en.svg)

<a id="b62"></a>

[Figure 6.12](net-6-3.md#b63): Space-time diagram of two CSMA nodes with colliding transmissions

<a id="b64"></a>

At time <span style="border-bottom:1px dotted currentColor" data-gap="604-1"><em>t</em><sub>0</sub></span>, node <span style="border-bottom:1px dotted currentColor" data-gap="604-2">B</span> senses the channel is idle, as no other nodes are currently transmitting. Node B thus begins transmitting, with its bits propagating in both directions along the broadcast medium. The downward propagation of B’s bits in [Figure 6.12](net-6-3.md#b63) with increasing time indicates that a nonzero amount of time is needed for B’s bits actually to propagate (albeit at near the speed of light) along the broadcast medium. At time $t_1\ (t_1>t_0)$, node D has a frame to send. Although node <span style="border-bottom:1px dotted currentColor" data-gap="604-4">B</span> is currently transmitting at time <span style="border-bottom:1px dotted currentColor" data-gap="604-5"><em>t</em><sub>1</sub></span>, the bits being transmitted by B have yet to reach <span style="border-bottom:1px dotted currentColor" data-gap="604-6">D</span>, and thus <span style="border-bottom:1px dotted currentColor" data-gap="604-7">D</span> senses the channel idle at <span style="border-bottom:1px dotted currentColor" data-gap="604-8"><em>t</em><sub>1</sub></span>. In accordance with the CSMA protocol, D thus begins transmitting its frame. A short time later, <span style="border-bottom:1px dotted currentColor" data-gap="604-9">B’s</span> transmission begins to interfere with <span style="border-bottom:1px dotted currentColor" data-gap="604-10">D’s</span> transmission at <span style="border-bottom:1px dotted currentColor" data-gap="604-11">D</span>. From [Figure 6.12](net-6-3.md#b63), it is evident that the end-to-end <strong>channel propagation delay</strong> of a broadcast channel—the time it takes for a signal to propagate from one of the nodes to another—will play a crucial role in determining its performance. The longer this propagation delay, the larger the chance that a carrier-sensing node is not yet able to sense a transmission that has already begun at another node in the network.

<a id="b65"></a>

### Carrier Sense Multiple Access with Collision Detection (CSMA/CD)

<a id="b66"></a>

In [Figure 6.12](net-6-3.md#b63), nodes do not perform collision detection; both B and D continue to transmit their frames in their entirety even though a collision has occurred. When a node performs collision detection, it ceases transmission as soon as it detects a collision. [Figure 6.13](net-6-3.md#b68) shows the same scenario as in [Figure 6.12](net-6-3.md#b63), except that the two nodes each abort their transmission a short time after detecting a collision. Clearly, adding collision detection to a multiple access protocol will help protocol performance by not transmitting a useless, damaged (by interference with a frame from another node) frame in its entirety.

<a id="b68"></a>

![Figure 6.13 · CSMA with collision detection — B begins at t₀ and D at t₁. Stripes show where their transmissions overlap. Two vertical segments mark the collision detection and abort intervals.](../../assets/net/drawings/fig-6-13-en.svg)

<a id="b67"></a>

[Figure 6.13](net-6-3.md#b68): CSMA with collision detection

<a id="b69"></a>

Before analyzing the CSMA/CD protocol, let us now summarize its operation from the perspective of an adapter (in a node) attached to a broadcast channel:

<a id="b70"></a>

<strong>1.</strong> The adapter obtains a datagram from the network layer, prepares a link-layer frame, and puts the frame adapter buffer.

<a id="b71"></a>

<strong>2.</strong> If the adapter senses that the channel is idle (that is, there is no signal energy entering the adapter from the channel), it starts to transmit the frame. If, on the other hand, the adapter senses that the channel is busy, it waits until it senses no signal energy and then starts to transmit the frame.

<a id="b72"></a>

<strong>3.</strong> While transmitting, the adapter monitors for the presence of signal energy coming from other adapters using the broadcast channel.

<a id="b73"></a>

<strong>4.</strong> If the adapter transmits the entire frame without detecting signal energy from other adapters, the adapter is finished with the frame. If, on the other hand, the adapter detects signal energy from other adapters while transmitting, it aborts the transmission (that is, it stops transmitting its frame).

<a id="b74"></a>

<strong>5.</strong> After aborting, the adapter waits a random amount of time and then returns to step 2.

<a id="b75"></a>

The need to wait a random (rather than fixed) amount of time is hopefully clear—if two nodes transmitted frames at the same time and then both waited the same fixed amount of time, they’d continue colliding forever. But what is a good interval of time from which to choose the random backoff time? If the interval is large and the number of colliding nodes is small, nodes are likely to wait a large amount of time (with the channel remaining idle) before repeating the sense-and-transmit-when-idle step. On the other hand, if the interval is small and the number of colliding nodes is large, it’s likely that the chosen random values will be nearly the same, and transmitting nodes will again collide. What we’d like is an interval that is short when the number of colliding nodes is small, and long when the number of colliding nodes is large.

<a id="b76"></a>

The <strong>binary exponential backoff</strong> algorithm, used in Ethernet as well as in DOCSIS cable network multiple access protocols \[DOCSIS 3.1 2014\], elegantly solves this problem. Specifically, when transmitting a frame that has already experienced $n$ collisions, a node chooses the value of $K$ at random from $\{0,1,2,\ldots,2^n-1\}$. Thus, the more collisions experienced by a frame, the larger the interval from which <em>K</em> is chosen. For Ethernet, the actual amount of time a node waits is $K\cdot512$ bit times (i.e., $K$ times the amount of time needed to send <span style="border-bottom:1px dotted currentColor" data-gap="606-6">512 bits</span> into the Ethernet) and the maximum value that $n$ can take is capped at <span style="border-bottom:1px dotted currentColor" data-gap="606-8">10</span>.

> 中文第 8 版第 328 页　（仅供参校）第 8 版在以太网示例中将碰撞次数 n 截至 10，从 0 至 2ⁿ − 1 等概率选取整数 K，等待 K × 512 个比特时间。

<a id="b77"></a>

Let’s look at an example. Suppose that a node attempts to transmit a frame for the first time and while transmitting it detects a collision. The node then chooses $K=0$ with probability <span style="border-bottom:1px dotted currentColor" data-gap="606-10">0.5</span> or chooses $K=1$ with probability <span style="border-bottom:1px dotted currentColor" data-gap="606-12">0.5</span>. If the node chooses $K=0$, then it immediately begins sensing the channel. If the node chooses $K=1$, it waits <span style="border-bottom:1px dotted currentColor" data-gap="607-3">512 bit</span> times (e.g., <span style="border-bottom:1px dotted currentColor" data-gap="607-4">5.12</span> microseconds for a <span style="border-bottom:1px dotted currentColor" data-gap="607-5">100-Mbps</span> Ethernet) before beginning the sense-and-transmit-when-idle cycle. After a second collision, $K$ is chosen with equal probability from $\{0,1,2,3\}$. After three collisions, $K$ is chosen with equal probability from $\{0,1,2,3,4,5,6,7\}$. After <span style="border-bottom:1px dotted currentColor" data-gap="607-10">10</span> or more collisions, $K$ is chosen with equal probability from $\{0,1,2,\ldots,1023\}$. Thus, the size of the sets from which $K$ is chosen grows exponentially with the number of collisions; for this reason this algorithm is referred to as binary exponential backoff

> 中文第 8 版第 328 页　（仅供参校）第 8 版中首次碰撞后 K 取 0 和 1 的概率各为 0.5，100 Mbps 时 512 个比特时间为 5.12 μs，第 10 次及以后碰撞的 K 值范围为 0 至 1 023。

<a id="b78"></a>

We also note here that each time a node prepares a new frame for transmission, it runs the CSMA/CD algorithm, not taking into account any collisions that may have occurred in the recent past. So it is possible that a node with a new frame will immediately be able to sneak in a successful transmission while several other nodes are in the exponential backoff state.

<a id="b79"></a>

### CSMA/CD Efficiency

<a id="b80"></a>

When only one node has a frame to send, the node can transmit at the full channel rate (e.g., for Ethernet typical rates are <span style="border-bottom:1px dotted currentColor" data-gap="607-14">10 Mbps</span>, <span style="border-bottom:1px dotted currentColor" data-gap="607-15">100 Mbps</span>, or <span style="border-bottom:1px dotted currentColor" data-gap="607-16">1 Gbps</span>). However, if many nodes have frames to transmit, the effective transmission rate of the channel can be much less. We define the <strong>efficiency of CSMA/CD</strong> to be the long-run fraction of time during which frames are being transmitted on the channel without collisions when there is a large number of active nodes, with each node having a large number of frames to send. In order to present a closed-form approximation of the efficiency of Ethernet, let $d_{\mathrm{prop}}$ denote the maximum time it takes signal energy to propagate between any two adapters. Let $d_{\mathrm{trans}}$ be the time to transmit a maximum-size frame (approximately <span style="border-bottom:1px dotted currentColor" data-gap="607-19">1.2</span> msecs for a <span style="border-bottom:1px dotted currentColor" data-gap="607-20">10-Mbps</span> Ethernet). A derivation of the efficiency of CSMA/CD is beyond the scope of this book (see \[Lam 1980\] and \[Bertsekas 1991\]). Here we simply state the following approximation:

> 中文第 8 版第 328 页　（仅供参校）第 8 版给出的效率近似式为 1/(1 + 5d\_prop/d\_trans)，d\_prop 为最大传播时延，d\_trans 为最大帧的传输时延，后者在 10 Mbps 以太网示例中约为 1.2 ms。

<a id="b81"></a>

$$
\text{Efficiency}=\frac{1}{1+5\,\dfrac{d_{\mathrm{prop}}}{d_{\mathrm{trans}}}}
$$

<a id="b82"></a>

We see from this formula that as $d_{\mathrm{prop}}$ approaches <span style="border-bottom:1px dotted currentColor" data-gap="608-2">0</span>, the efficiency approaches <span style="border-bottom:1px dotted currentColor" data-gap="608-3">1</span>. This matches our intuition that if the propagation delay is zero, colliding nodes will abort immediately without wasting the channel. Also, as $d_{\mathrm{trans}}$ becomes very large, efficiency approaches <span style="border-bottom:1px dotted currentColor" data-gap="608-5">1</span>. This is also intuitive because when a frame grabs the channel, it will hold on to the channel for a very long time; thus, the channel will be doing productive work most of the time.

<a id="b83"></a>

## 6.3.3 Taking-Turns Protocols

<a id="b84"></a>

Recall that two desirable properties of a multiple access protocol are (1) when only one node is active, the active node has a throughput of $R\,\mathrm{bps}$, and (2) when $M$ nodes are active, then each active node has a throughput of nearly $R/M\,\mathrm{bps}$. The ALOHA and CSMA protocols have this first property but not the second. This has motivated researchers to create another class of protocols—the <strong>taking-turns protocols</strong>. As with random access protocols, there are dozens of taking-turns protocols, and each one of these protocols has many variations. We’ll discuss two of the more important protocols here. The first one is the <strong>polling protocol</strong>. The polling protocol requires one of the nodes to be designated as a controller node. The controller node <strong>polls</strong> each of the nodes in a round-robin fashion. In particular, the controller node first sends a message to node <span style="border-bottom:1px dotted currentColor" data-gap="608-9">1</span>, saying that it (node <span style="border-bottom:1px dotted currentColor" data-gap="608-10">1</span>) can transmit up to some maximum number of frames. After node <span style="border-bottom:1px dotted currentColor" data-gap="608-11">1</span> transmits some frames, the controller node tells node <span style="border-bottom:1px dotted currentColor" data-gap="608-12">2</span> it (node <span style="border-bottom:1px dotted currentColor" data-gap="608-13">2</span>) can transmit up to the maximum number of frames. (The controller node can determine when a node has finished sending its frames by observing the lack of a signal on the channel.) The procedure continues in this manner, with the controller node polling each of the nodes in a cyclic manner.

<a id="b85"></a>

The polling protocol eliminates the collisions and empty slots that plague random access protocols. This allows polling to achieve a much higher efficiency. But it also has a few drawbacks. The first drawback is that the protocol introduces a polling delay—the amount of time required to notify a node that it can transmit. If, for example, only one node is active, then the node will transmit at a rate less than $R\,\mathrm{bps}$, as the controller node must poll each of the inactive nodes in turn each time the active node has sent its maximum number of frames. The second drawback, which is potentially more serious, is that if the controller node fails, the entire channel becomes inoperative. The Bluetooth protocol, which we will study in [Section 7.5.1](net-7-5.md#b1), is an example of a polling protocol.

> 校注　原页引用第 7.5.1 节。蓝牙的轮询机制见第 7.6.1 节，第 7.5.1 节讨论移动性原理。

> See also  [Section 7.6.1](net-7-6.md#b1) Polling in Bluetooth networks

<a id="b86"></a>

The second taking-turns protocol is the <strong>token-passing protocol</strong>. In this protocol there is no controller node. A small, special-purpose frame known as a <strong>token</strong> is exchanged among the nodes in some fixed order. For example, node <span style="border-bottom:1px dotted currentColor" data-gap="609-2">1</span> might always send the token to node <span style="border-bottom:1px dotted currentColor" data-gap="609-3">2</span>, node <span style="border-bottom:1px dotted currentColor" data-gap="609-4">2</span> might always send the token to node <span style="border-bottom:1px dotted currentColor" data-gap="609-5">3</span>, and node $N$ might always send the token to node <span style="border-bottom:1px dotted currentColor" data-gap="609-7">1</span>. When a node receives a token, it holds onto the token only if it has some frames to transmit; otherwise, it immediately forwards the token to the next node. If a node does have frames to transmit when it receives the token, it sends up to a maximum number of frames and then forwards the token to the next node. Token passing is decentralized and highly efficient. But it has its problems as well. For example, the failure of one node can crash the entire channel. Or if a node accidentally neglects to release the token, then some recovery procedure must be invoked to get the token back in circulation. Over the years many token-passing protocols have been developed, including the fiber distributed data interface (FDDI) protocol \[Jain 1994\] and the IEEE 802.5 token ring protocol \[IEEE 802.5 2012\], and each one had to address these as well as other sticky issues.

> 中文第 8 版第 329 页　（仅供参校）第 8 版用 1 → 2、2 → 3、…、N → 1 示意令牌的循环传递次序。

<a id="b87"></a>

## 6.3.4 DOCSIS: The Link-Layer Protocol for Cable Internet Access

<a id="b88"></a>

In the previous three subsections, we’ve learned about three broad classes of multiple access protocols: channel partitioning protocols, random access protocols, and taking turns protocols. A cable access network will make for an excellent case study here, as we’ll find aspects of <em>each</em> of these three classes of multiple access protocols with the cable access network!

<a id="b89"></a>

Recall from [Section 1.2.1](net-1-2.md#b10) that a cable access network typically connects several thousand residential cable modems to a cable modem termination system (CMTS) at the cable network headend. The Data-Over-Cable Service Interface Specifications (DOCSIS) \[DOCSIS 3.1 2014; Hamzeh 2015\] specifies the cable data network architecture and its protocols. DOCSIS uses FDM to divide the downstream (CMTS to modem) and upstream (modem to CMTS) network segments into multiple frequency channels. Each downstream channel is between <span style="border-bottom:1px dotted currentColor" data-gap="610-1">24 MHz</span> and <span style="border-bottom:1px dotted currentColor" data-gap="610-2">192 MHz</span> wide, with a maximum throughput of approximately <span style="border-bottom:1px dotted currentColor" data-gap="610-3">1.6 Gbps</span> per channel; each upstream channel has channel widths ranging from <span style="border-bottom:1px dotted currentColor" data-gap="610-4">6.4 MHz</span> to <span style="border-bottom:1px dotted currentColor" data-gap="610-5">96 MHz</span>, with a maximum upstream throughput of approximately <span style="border-bottom:1px dotted currentColor" data-gap="610-6">1 Gbps</span>. Each upstream and downstream channel is a broadcast channel. Frames transmitted on the downstream channel by the CMTS are received by all cable modems receiving that channel; since there is just a single CMTS transmitting into the downstream channel, however, there is no multiple access problem. The upstream direction, however, is more interesting and technically challenging, since multiple cable modems share the same upstream channel (frequency) to the CMTS, and thus collisions can potentially occur.

> 中文第 8 版第 330 页　（仅供参校）第 8 版的 DOCSIS 示例给出的下行信道宽度为 24 至 192 MHz，单信道最大吞吐量约 1.6 Gbps，上行信道宽度为 6.4 至 96 MHz，最大吞吐量约 1 Gbps。

<a id="b90"></a>

As illustrated in [Figure 6.14](net-6-3.md#b92), each upstream channel is divided into intervals of time (TDM-like), each containing a sequence of mini-slots during which cable modems can transmit to the CMTS. The CMTS explicitly grants permission to individual cable modems to transmit during specific mini-slots. The CMTS accomplishes this by sending a control message known as a MAP message on a downstream channel to specify which cable modem (with data to send) can transmit during which mini-slot for the interval of time specified in the control message. Since mini-slots are explicitly allocated to cable modems, the CMTS can ensure there are no colliding transmissions during a mini-slot.

<a id="b92"></a>

![Figure 6.14 · Upstream and downstream channels between the CMTS and cable modems — The head end sends a MAP frame downstream on channel i. Between t₁ and t₂, upstream channel j carries minislot requests followed by data frames in assigned minislots.](../../assets/net/drawings/fig-6-14-en.svg)

<a id="b91"></a>

[Figure 6.14](net-6-3.md#b92): Upstream and downstream channels between CMTS and cable modems

<a id="b93"></a>

But how does the CMTS know which cable modems have data to send in the first place? This is accomplished by having cable modems send mini-slot-request frames to the CMTS during a special set of interval mini-slots that are dedicated for this purpose, as shown in [Figure 6.14](net-6-3.md#b92). These mini-slot-request frames are transmitted in a random access manner and so may collide with each other. A cable modem can neither sense whether the upstream channel is busy nor detect collisions. Instead, the cable modem infers that its mini-slot-request frame experienced a collision if it does not receive a response to the requested allocation in the next downstream control message. When a collision is inferred, a cable modem uses binary exponential backoff to defer the retransmission of its mini-slot-request frame to a future time slot. When there is little traffic on the upstream channel, a cable modem may actually transmit data frames during slots nominally assigned for mini-slot-request frames (and thus avoid having to wait for a mini-slot assignment).

<a id="b94"></a>

A cable access network thus serves as a terrific example of multiple access protocols in action—FDM, TDM, random access, and centrally allocated time slots all within one network!
