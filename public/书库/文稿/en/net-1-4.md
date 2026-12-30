# 1.4 Delay, Loss, and Throughput in Packet-Switched Networks

原版第 82–98 页 · [中文](../zh/net-1-4.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-1-4.html)

参校 · 中文第 8 版第 43 页 · 1.4 分组交换网中的时延、丢包和吞吐量

<a id="b0"></a>

Back in [Section 1.1](net-1-1.md) we said that the Internet can be viewed as an infrastructure that provides services to distributed applications running on end systems. Ideally, we would like Internet services to be able to move as much data as we want between any two end systems, instantaneously, without any loss of data. Alas, this is a lofty goal, one that is unachievable in reality. Instead, computer networks necessarily constrain throughput (the amount of data per second that can be transferred) between end systems, introduce delays between end systems, and can actually lose packets. On one hand, it is unfortunate that the physical laws of reality introduce delay and loss as well as constrain throughput. On the other hand, because computer networks have these problems, there are many fascinating issues surrounding how to deal with the problems—more than enough issues to fill a course on computer networking and to motivate thousands of PhD theses! In this section, we’ll begin to examine and quantify delay, loss, and throughput in computer networks.

<a id="b1"></a>

## 1.4.1 Overview of Delay in Packet-Switched Networks

<a id="b2"></a>

Recall that a packet starts in a host (the source), passes through a series of routers, and ends its journey in another host (the destination). As a packet travels from one node (host or router) to the subsequent node (host or router) along this path, the packet suffers from several types of delays at <em>each</em> node along the path. The most important of these delays are the <strong>nodal processing delay</strong>, <strong>queuing delay</strong>, <strong>transmission delay</strong>, and <strong>propagation delay</strong>; together, these delays accumulate to give a <strong>total nodal delay</strong>. The performance of many Internet applications—such as search, Web browsing, e-mail, maps, instant messaging, and voice-over-IP—are greatly affected by network delays. In order to acquire a deep understanding of packet switching and computer networks, we must understand the nature and importance of these delays.

<a id="b3"></a>

### Types of Delay

<a id="b4"></a>

Let’s explore these delays in the context of [Figure 1.17](net-1-4.md#b6). As part of its end-to-end route between source and destination, a packet is sent from the upstream node through router A to router B. Our goal is to characterize the nodal delay at router A. Note that router A has an outbound link leading to router B. This link is preceded by a queue (also known as a buffer). When the packet arrives at router A from the upstream node, router A examines the packet’s header to determine the appropriate outbound link for the packet and then directs the packet to this link. In this example, the outbound link for the packet is the one that leads to router B. A packet can be transmitted on a link only if there is no other packet currently being transmitted on the link and if there are no other packets preceding it in the queue; if the link is currently busy or if there are other packets already queued for the link, the newly arriving packet will then join the queue.

<a id="b6"></a>

![Figure 1.17 · Nodal delay at router A — Packets travel through router A toward router B. The four intervals show processing, queueing, transmission, and propagation.](../../assets/net/drawings/fig-1-17-en.svg)

<a id="b5"></a>

[Figure 1.17](net-1-4.md#b6): The nodal delay at router A

<a id="b7"></a>

#### Processing Delay

<a id="b8"></a>

The time required to examine the packet’s header and determine where to direct the packet is part of the <strong>processing delay</strong>. The processing delay can also include other factors, such as the time needed to check for bit-level errors in the packet that occurred in transmitting the packet’s bits from the upstream node to router A. Processing delays in high-speed routers are typically on the order of microseconds or less. After this nodal processing, the router directs the packet to the queue that precedes the link to router B. (In [Chapter 4](net-4.md) we’ll study the details of how a router operates.)

<a id="b9"></a>

#### Queuing Delay

<a id="b10"></a>

At the queue, the packet experiences a <strong>queuing delay</strong> as it waits to be transmitted onto the link. The length of the queuing delay of a specific packet will depend on the number of earlier-arriving packets that are queued and waiting for transmission onto the link. If the queue is empty and no other packet is currently being transmitted, then our packet’s queuing delay will be zero. On the other hand, if the traffic is heavy and many other packets are also waiting to be transmitted, the queuing delay will be long. We will see shortly that the number of packets that an arriving packet might expect to find is a function of the intensity and nature of the traffic arriving at the queue. Queuing delays can be on the order of microseconds to milliseconds in practice.

<a id="b11"></a>

#### Transmission Delay

<a id="b12"></a>

Assuming that packets are transmitted in a first-come-first-served manner, as is common in packet-switched networks, our packet can be transmitted only after all the packets that have arrived before it have been transmitted. Denote the length of the packet by <span style="border-bottom:1px dotted currentColor" data-gap="84-1"><em>L</em></span> bits, and denote the transmission rate of the link from router A to router B by <span style="border-bottom:1px dotted currentColor" data-gap="84-2"><em>R</em> bits/sec</span>. For example, for a <span style="border-bottom:1px dotted currentColor" data-gap="84-3">10 Mbps</span> Ethernet link, the rate is $R=10$ <span style="border-bottom:1px dotted currentColor" data-gap="84-5">Mbps</span>; for a <span style="border-bottom:1px dotted currentColor" data-gap="84-6">100 Mbps</span> Ethernet link, the rate is $R=100\,\mathrm{Mbps}$. The <strong>transmission delay</strong> is <span style="border-bottom:1px dotted currentColor" data-gap="84-8"><em>L</em>/<em>R</em></span><em>.</em> This is the amount of time required to push (that is, transmit) all of the packet’s bits into the link. Transmission delays are typically on the order of microseconds to milliseconds in practice.

> 中文第 8 版第 44 页　旧版用 R 表示从 A 到 B 的链路传输速率，举例时分别取 10 Mbps 和 100 Mbps。

<a id="b13"></a>

#### Propagation Delay

<a id="b14"></a>

Once a bit is pushed into the link, it needs to propagate to router B. The time required to propagate from the beginning of the link to router B is the <strong>propagation delay</strong>. The bit propagates at the propagation speed of the link. The propagation speed depends on the physical medium of the link (that is, fiber optics, twisted-pair copper wire, and so on) and is in the range of

<a id="b15"></a>

$$
(2\times10^8\text{–}3\times10^8)\,\mathrm{m/s}
$$

<a id="b16"></a>

which is equal to, or a little less than, the speed of light. The propagation delay is the distance between two routers divided by the propagation speed. That is, the propagation delay is $d/s$<em>,</em> where $d$ is the distance between router A and router B and <em>s</em> is the propagation speed of the link. Once the last bit of the packet propagates to node B, it and all the preceding bits of the packet are stored in router B. The whole process then continues with router B now performing the forwarding. In wide-area networks, propagation delays are on the order of milliseconds.

> 中文第 8 版第 44 页　旧版将链路长度记为 d，将传播速率记为 s，传播时延为 d/s。所举介质的传播速率约为 2×10⁸ 至 3×10⁸ 米/秒。

<a id="b17"></a>

> Propagation Delay and Transmission Delay

<a id="b18"></a>

### Comparing Transmission and Propagation Delay

<a id="b19"></a>

Newcomers to the field of computer networking sometimes have difficulty understanding the difference between transmission delay and propagation delay. The difference is subtle but important. The transmission delay is the amount of time required for the router to push out the packet; it is a function of the packet’s length and the transmission rate of the link, but has nothing to do with the distance between the two routers. The propagation delay, on the other hand, is the time it takes a bit to propagate from one router to the next; it is a function of the distance between the two routers, but has nothing to do with the packet’s length or the transmission rate of the link.

<a id="b20"></a>

An analogy might clarify the notions of transmission and propagation delay. Consider a highway that has a tollbooth every <span style="border-bottom:1px dotted currentColor" data-gap="86-1">100</span> kilometers, as shown in [Figure 1.18](net-1-4.md#b22). You can think of the highway segments between tollbooths as links and the tollbooths as routers. Suppose that cars travel (that is, propagate) on the highway at a rate of <span style="border-bottom:1px dotted currentColor" data-gap="86-2">100 km/hour</span> (that is, when a car leaves a tollbooth, it instantaneously accelerates to <span style="border-bottom:1px dotted currentColor" data-gap="86-3">100 km/hour</span> and maintains that speed between tollbooths). Suppose next that <span style="border-bottom:1px dotted currentColor" data-gap="86-4">10</span> cars, traveling together as a caravan, follow each other in a fixed order. You can think of each car as a bit and the caravan as a packet. Also suppose that each tollbooth services (that is, transmits) a car at a rate of one car per <span style="border-bottom:1px dotted currentColor" data-gap="86-5">12 seconds</span>, and that it is late at night so that the caravan’s cars are the only cars on the highway. Finally, suppose that whenever the first car of the caravan arrives at a tollbooth, it waits at the entrance until the other nine cars have arrived and lined up behind it. (Thus, the entire caravan must be stored at the tollbooth before it can begin to be forwarded.) The time required for the tollbooth to push the entire caravan onto the highway is $(10\ \text{cars})/\allowbreak (5\ \text{cars/min})=2\,\mathrm{min}$. This time is analogous to the transmission delay in a router. The time required for a car to travel from the exit of one tollbooth to the next tollbooth is $100\,\mathrm{km}/\allowbreak (100\,\mathrm{km/h})=1\,\mathrm{h}$. This time is analogous to propagation delay. Therefore, the time from when the caravan is stored in front of a tollbooth until the caravan is stored in front of the next tollbooth is the sum of transmission delay and propagation delay—in this example, <span style="border-bottom:1px dotted currentColor" data-gap="86-8">62 minutes.</span>

> 中文第 8 版第 45 页　旧版中，10 辆车按每分钟 5 辆的速度放行，共需 2 分钟。以每小时 100 千米行驶 100 千米另需 60 分钟，两项合计 62 分钟。

<a id="b22"></a>

![Figure 1.18 · The caravan analogy — A ten-car caravan approaches a series of toll booths spaced 100 km apart.](../../assets/net/drawings/fig-1-18-en.svg)

<a id="b21"></a>

[Figure 1.18](net-1-4.md#b22): Caravan analogy

<a id="b23"></a>

Let’s explore this analogy a bit more. What would happen if the tollbooth service time for a caravan were greater than the time for a car to travel between tollbooths? For example, suppose now that the cars travel at the rate of <span style="border-bottom:1px dotted currentColor" data-gap="86-9">1,000 km/hour</span> and the tollbooth services cars at the rate of one car per minute. Then the traveling delay between two tollbooths is <span style="border-bottom:1px dotted currentColor" data-gap="86-10">6 minutes</span> and the time to serve a caravan is <span style="border-bottom:1px dotted currentColor" data-gap="86-11">10 minutes</span>. In this case, the first few cars in the caravan will arrive at the second tollbooth before the last cars in the caravan leave the first tollbooth. This situation also arises in packet-switched networks—the first bits in a packet can arrive at a router while many of the remaining bits in the packet are still waiting to be transmitted by the preceding router.

> 中文第 8 版第 45 页　在旧版第二种情形中，车速改为每小时 1,000 千米，站间行驶用时 6 分钟。整支车队通过收费站却要 10 分钟，所以车头到达下一站时车尾尚未出发。

<a id="b24"></a>

If a picture speaks a thousand words, then an animation must speak a million words. The Web site for this text book provides an interactive animation that nicely illustrates and contrasts transmission delay and propagation delay. The reader is highly encouraged to visit that animation. \[Smith 2009\] also provides a very readable discussion of propagation, queueing, and transmission delays.

<a id="b25"></a>

If we let $d_{\mathrm{proc}}$, $d_{\mathrm{queue}}$, $d_{\mathrm{trans}}$, and $d_{\mathrm{prop}}$ denote the processing, queuing, transmission, and propagation delays, then the total nodal delay is given by

> 中文第 8 版第 45 页　旧版将结点总时延写作 d\_nodal = d\_proc + d\_queue + d\_trans + d\_prop，右侧依次为处理、排队、传输和传播时延。

<a id="b26"></a>

$$
d_{\mathrm{nodal}}=d_{\mathrm{proc}}+d_{\mathrm{queue}}+d_{\mathrm{trans}}+d_{\mathrm{prop}}
$$

<a id="b27"></a>

The contribution of these delay components can vary significantly. For example, $d_{\mathrm{prop}}$ can be negligible (for example, a couple of microseconds) for a link connecting two routers on the same university campus; however, $d_{\mathrm{prop}}$ is hundreds of milliseconds for two routers interconnected by a geostationary satellite link, and can be the dominant term in $d_{\mathrm{nodal}}$. Similarly, $d_{\mathrm{trans}}$ can range from negligible to significant. Its contribution is typically negligible for transmission rates of <span style="border-bottom:1px dotted currentColor" data-gap="87-10">10 Mbps</span> and higher (for example, for LANs); however, it can be hundreds of milliseconds for large Internet packets sent over low-speed dial-up modem links. The processing delay, $d_{\mathrm{proc}}$, is often negligible; however, it strongly influences a router’s maximum throughput, which is the maximum rate at which a router can forward packets.

<a id="b28"></a>

## 1.4.2 Queuing Delay and Packet Loss

<a id="b29"></a>

The most complicated and interesting component of nodal delay is the queuing delay, $d_{\mathrm{queue}}$. In fact, queuing delay is so important and interesting in computer networking that thousands of papers and numerous books have been written about it \[Bertsekas 1991; Kleinrock 1975, Kleinrock 1976\]. We give only a high-level, intuitive discussion of queuing delay here; the more curious reader may want to browse through some of the books (or even eventually write a PhD thesis on the subject!). Unlike the other three delays (namely, $d_{\mathrm{proc}}$, $d_{\mathrm{trans}}$, and $d_{\mathrm{prop}}$), the queuing delay can vary from packet to packet. For example, if <span style="border-bottom:1px dotted currentColor" data-gap="88-5">10</span> packets arrive at an empty queue at the same time, the first packet transmitted will suffer no queuing delay, while the last packet transmitted will suffer a relatively large queuing delay (while it waits for the other nine packets to be transmitted). Therefore, when characterizing queuing delay, one typically uses statistical measures, such as average queuing delay, variance of queuing delay, and the probability that the queuing delay exceeds some specified value.

<a id="b30"></a>

When is the queuing delay large and when is it insignificant? The answer to this question depends on the rate at which traffic arrives at the queue, the transmission rate of the link, and the nature of the arriving traffic, that is, whether the traffic arrives periodically or arrives in bursts. To gain some insight here, let <em>a</em> denote the average rate at which packets arrive at the queue (<span style="border-bottom:1px dotted currentColor" data-gap="88-6"><em>a</em></span> is in units of packets/sec). Recall that <span style="border-bottom:1px dotted currentColor" data-gap="88-7"><em>R</em></span> is the transmission rate; that is, it is the rate (in bits/sec) at which bits are pushed out of the queue. Also suppose, for simplicity, that all packets consist of <span style="border-bottom:1px dotted currentColor" data-gap="88-8"><em>L</em></span> bits. Then the average rate at which bits arrive at the queue is <span style="border-bottom:1px dotted currentColor" data-gap="88-9"><em>La</em> bits/sec</span>. Finally, assume that the queue is very big, so that it can hold essentially an infinite number of bits. The ratio <span style="border-bottom:1px dotted currentColor" data-gap="88-10"><em>La</em>/<em>R</em></span>, called the <strong>traffic intensity</strong>, often plays an important role in estimating the extent of the queuing delay. If $La/R>1$, then the average rate at which bits arrive at the queue exceeds the rate at which the bits can be transmitted from the queue. In this unfortunate situation, the queue will tend to increase without bound and the queuing delay will approach infinity! Therefore, one of the golden rules in traffic engineering is: <em>Design your system so that the traffic intensity is no greater than</em> <span style="border-bottom:1px dotted currentColor" data-gap="88-12">1.</span>

> 中文第 8 版第 46 页　旧版以 La 表示每秒平均到达的比特数，以 R 表示每秒能传出的比特数。当 La/R &gt; 1 时，平均到达速率超过链路容量。

<a id="b31"></a>

Now consider the case $La/R\le 1$. Here, the nature of the arriving traffic impacts the queuing delay. For example, if packets arrive periodically—that is, one packet arrives every <span style="border-bottom:1px dotted currentColor" data-gap="89-2"><em>L</em>/<em>R</em></span> seconds—then every packet will arrive at an empty queue and there will be no queuing delay. On the other hand, if packets arrive in bursts but periodically, there can be a significant average queuing delay. For example, suppose $N$ packets arrive simultaneously every $NL/R$ seconds. Then the first packet transmitted has no queuing delay; the second packet transmitted has a queuing delay of <span style="border-bottom:1px dotted currentColor" data-gap="89-5"><em>L</em>/<em>R</em></span> seconds; and more generally, the $n\mathrm{th}$ packet transmitted has a queuing delay of $(n-1)$ <span style="border-bottom:1px dotted currentColor" data-gap="89-8"><em>L</em>/<em>R</em></span> seconds. We leave it as an exercise for you to calculate the average queuing delay in this example.

> 中文第 8 版第 46 页　旧版在 La/R ≤ 1 的情形下，举例说明每隔 NL/R 秒同时到达 N 个分组。每批中第 n 个发送的分组需排队 (n−1)L/R 秒。

<a id="b32"></a>

The two examples of periodic arrivals described above are a bit academic. Typically, the arrival process to a queue is <em>random;</em> that is, the arrivals do not follow any pattern and the packets are spaced apart by random amounts of time. In this more realistic case, the quantity <span style="border-bottom:1px dotted currentColor" data-gap="89-9"><em>La</em>/<em>R</em></span> is not usually sufficient to fully characterize the queuing delay statistics. Nonetheless, it is useful in gaining an intuitive understanding of the extent of the queuing delay. In particular, if the traffic intensity is close to zero, then packet arrivals are few and far between and it is unlikely that an arriving packet will find another packet in the queue. Hence, the average queuing delay will be close to zero. On the other hand, when the traffic intensity is close to <span style="border-bottom:1px dotted currentColor" data-gap="89-10">1</span>, there will be intervals of time when the arrival rate exceeds the transmission capacity (due to variations in packet arrival rate), and a queue will form during these periods of time; when the arrival rate is less than the transmission capacity, the length of the queue will shrink. Nonetheless, as the traffic intensity approaches <span style="border-bottom:1px dotted currentColor" data-gap="89-11">1</span>, the average queue length gets larger and larger. The qualitative dependence of average queuing delay on the traffic intensity is shown in [Figure 1.19](net-1-4.md#b34).

<a id="b34"></a>

![Figure 1.19 · Average queuing delay and traffic intensity — Delay rises sharply as La/R approaches one.](../../assets/net/drawings/fig-1-19-en.svg)

<a id="b33"></a>

[Figure 1.19](net-1-4.md#b34): Dependence of average queuing delay on traffic intensity

<a id="b35"></a>

One important aspect of [Figure 1.19](net-1-4.md#b34) is the fact that as the traffic intensity approaches <span style="border-bottom:1px dotted currentColor" data-gap="90-1">1</span>, the average queuing delay increases rapidly. A small percentage increase in the intensity will result in a much larger percentage-wise increase in delay. Perhaps you have experienced this phenomenon on the highway. If you regularly drive on a road that is typically congested, the fact that the road is typically congested means that its traffic intensity is close to <span style="border-bottom:1px dotted currentColor" data-gap="90-2">1</span>. If some event causes an even slightly larger-than-usual amount of traffic, the delays you experience can be huge.

<a id="b36"></a>

To really get a good feel for what queuing delays are about, you are encouraged once again to visit the textbook Web site, which provides an interactive animation for a queue. If you set the packet arrival rate high enough so that the traffic intensity exceeds <span style="border-bottom:1px dotted currentColor" data-gap="90-3">1</span>, you will see the queue slowly build up over time.

<a id="b37"></a>

### Packet Loss

<a id="b38"></a>

In our discussions above, we have assumed that the queue is capable of holding an infinite number of packets. In reality a queue preceding a link has finite capacity, although the queuing capacity greatly depends on the router design and cost. Because the queue capacity is finite, packet delays do not really approach infinity as the traffic intensity approaches <span style="border-bottom:1px dotted currentColor" data-gap="90-4">1</span>. Instead, a packet can arrive to find a full queue. With no place to store such a packet, a router will <strong>drop</strong> that packet; that is, the packet will be <strong>lost</strong>. This overflow at a queue can again be seen in the interactive animation when the traffic intensity is greater than <span style="border-bottom:1px dotted currentColor" data-gap="90-5">1.</span>

<a id="b39"></a>

From an end-system viewpoint, a packet loss will look like a packet having been transmitted into the network core but never emerging from the network at the destination. The fraction of lost packets increases as the traffic intensity increases. Therefore, performance at a node is often measured not only in terms of delay, but also in terms of the probability of packet loss. As we’ll discuss in the subsequent chapters, a lost packet may be retransmitted on an end-to-end basis in order to ensure that all data are eventually transferred from source to destination.

<a id="b40"></a>

## 1.4.3 End-to-End Delay

<a id="b41"></a>

Our discussion up to this point has focused on the nodal delay, that is, the delay at a single router. Let’s now consider the total delay from source to destination. To get a handle on this concept, suppose there are $N-1$ routers between the source host and the destination host. Let’s also suppose for the moment that the network is uncongested (so that queuing delays are negligible), the processing delay at each router and at the source host is $d_{\mathrm{proc}}$, the transmission rate out of each router and out of the source host is <span style="border-bottom:1px dotted currentColor" data-gap="91-3"><em>R</em> bits/sec</span>, and the propagation on each link is $d_{\mathrm{prop}}$. The nodal delays accumulate and give an end-to-end delay,

> 中文第 8 版第 47 页　旧版式（1-2）假设有 N 条链路、N−1 台中间路由器，各段时延相同且忽略排队。总时延为 d\_end-end = N(d\_proc + d\_trans + d\_prop)，其中 d\_trans = L/R。

<a id="b42"></a>

$$
d_{\text{end-end}}=N(d_{\mathrm{proc}}+d_{\mathrm{trans}}+d_{\mathrm{prop}})\tag{1.2}
$$

<a id="b43"></a>

where, once again, $d_{\mathrm{trans}}=L/R$, where <span style="border-bottom:1px dotted currentColor" data-gap="91-7"><em>L</em></span> is the packet size. Note that [Equation 1.2](net-1-4.md#b42) is a generalization of [Equation 1.1](net-1-3.md#b11), which did not take into account processing and propagation delays. We leave it to you to generalize [Equation 1.2](net-1-4.md#b42) to the case of heterogeneous delays at the nodes and to the presence of an average queuing delay at each node.

<a id="b44"></a>

### Traceroute

<a id="b45"></a>

To get a hands-on feel for end-to-end delay in a computer network, we can make use of the Traceroute program. Traceroute is a simple program that can run in any Internet host. When the user specifies a destination hostname, the program in the source host sends multiple, special packets toward that destination. As these packets work their way toward the destination, they pass through a series of routers. When a router receives one of these special packets, it sends back to the source a short message that contains the name and address of the router.

<a id="b46"></a>

More specifically, the source sends a series of special packets into the network, with each packet addressed to the final destination. The first of these packets is marked <span style="border-bottom:1px dotted currentColor" data-gap="92-1">1</span>, the second is marked <span style="border-bottom:1px dotted currentColor" data-gap="92-2">2</span>, and so on. Whenever a router between the source and destination receives one of these special packets, it decrements the marking by one and then forwards the packet along its merry way. However, if at a router the marking gets decremented to zero, the router does not forward the packet toward its destination, but instead sends a message back to the source. When the destination host receives a packet marked as <span style="border-bottom:1px dotted currentColor" data-gap="92-3">1</span>, it too returns a message back to the source. (After receiving the message from the host, the source stops sending these special packets.) The source records the time that elapses between when it sends a packet and when it receives the corresponding return message; it also records the name and address of the router (or the destination host) that returns the message. In this manner, the source can reconstruct the route taken by packets flowing from source to destination, and the source can determine the round-trip delays to all the intervening routers. Traceroute actually repeats the experiment just described three times, so the source actually sends $3N$ packets to the destination, where $N-1$ is the number of routers between source and destination. RFC <span style="border-bottom:1px dotted currentColor" data-gap="92-6">1393</span> describes Traceroute in detail.

<a id="b47"></a>

Here is an example of the output of the Traceroute program, where the route was being traced from the source host gaia.cs.umass.edu (at the University of Massachusetts) to a host in the computer science department at the University of Sorbonne in Paris (formerly the university was known as UPMC). The output has six columns: the first column is the marked value described above, that is, the ordinal number of the router along the route; the second column is the name of the router; the third column is the address of the router (of the form <span style="border-bottom:1px dotted currentColor" data-gap="93-1">xxx.xxx.xxx.xxx</span>); the last three columns are the round-trip delays for three experiments. If the source receives fewer than three messages from any given router (due to packet loss in the network), Traceroute places an asterisk just after the router number and reports fewer than three round-trip times for that router.

<a id="b48"></a>

> Several traceroute lines are cut off at the right edge of the supplied PDF.

<a id="b49"></a>

```
 1  gw-vlan-2451.cs.umass.edu (128.119.245.1) 1.899 ms 3.266 ms 3.2
 2  j-cs-gw-int-10-240.cs.umass.edu (10.119.240.254) 1.296 ms 1.276
 3  n5-rt-1-1-xe-2-1-0.gw.umass.edu (128.119.3.33) 2.237 ms 2.217 m
 4  core1-rt-et-5-2-0.gw.umass.edu (128.119.0.9) 0.351 ms 0.392 ms
 5  border1-rt-et-5-0-0.gw.umass.edu (192.80.83.102) 0.345 ms 0.345
 6  nox300gw1-umass-re.nox.org (192.5.89.101) 3.260 ms 0.416 ms 3.1
 7  nox300gw1-umass-re.nox.org (192.5.89.101) 3.165 ms 7.326 ms 7.3
 8  198.71.45.237 (198.71.45.237) 77.826 ms 77.246 ms 77.744 ms
 9  renater-lb1-gw.mx1.par.fr.geant.net (62.40.124.70) 79.357 ms 77
10  193.51.180.109 (193.51.180.109) 78.379 ms 79.936 80.042 ms
11  * 193.51.180.109 (193.51.180.109) 80.640 ms *
12  * 195.221.127.182 (195.221.127.182) 78.408 ms *
13  195.221.127.182 (195.221.127.182) 80.686 ms 80.796 ms 78.434 ms
14  r-upmc1.reseau.jussieu.fr (134.157.254.10) 78.399 ms * 81.353 m
```

<a id="b50"></a>

In the trace above, there are <span style="border-bottom:1px dotted currentColor" data-gap="93-2">14</span> routers between the source and the destination. Most of these routers have a name, and all of them have addresses. For example, the name of Router <span style="border-bottom:1px dotted currentColor" data-gap="93-3">4</span> is `core1-rt-et-5-2-0.gw.umass.edu` and its address is `128.119.0.9`. Looking at the data provided for this same router, we see that in the first of the three trials the round-trip delay between the source and the router was <span style="border-bottom:1px dotted currentColor" data-gap="93-4">0.351 msec</span>. The round-trip delays for the subsequent two trials were <span style="border-bottom:1px dotted currentColor" data-gap="93-5">0.392</span> and <span style="border-bottom:1px dotted currentColor" data-gap="93-6">0.380 msec.</span> These round-trip delays include all of the delays just discussed, including transmission delays, propagation delays, router processing delays, and queuing delay.

<a id="b51"></a>

Because the queuing delay is varying with time, the round-trip delay of packet $n$ sent to a router $n$ can sometimes be longer than the round-trip delay of packet $n+1$ sent to router $n+1$. Indeed, we observe this phenomenon in the above example: the delay to Router <span style="border-bottom:1px dotted currentColor" data-gap="93-11">12</span> is smaller than the delay to Router <span style="border-bottom:1px dotted currentColor" data-gap="93-12">11!</span> Also note the big increase in the round-trip delay when going from router <span style="border-bottom:1px dotted currentColor" data-gap="93-13">7</span> to router <span style="border-bottom:1px dotted currentColor" data-gap="93-14">8</span>. This is due to a transatlantic fiber-optic link between routers <span style="border-bottom:1px dotted currentColor" data-gap="94-1">7</span> and <span style="border-bottom:1px dotted currentColor" data-gap="94-2">8</span>, giving rise to a relatively large propagation delay. There are a number of free software programs that provide a graphical interface to Traceroute; one of our favorites is PingPlotter \[PingPlotter 2025\]. Another frequently used tool is Whois, which queries the distributed Whois database and provides registration information about IP addresses.

<a id="b52"></a>

### End System, Application, and Other Delays

<a id="b53"></a>

In addition to processing, transmission, and propagation delays, there can be additional significant delays in the end systems. For example, an end system wanting to transmit a packet into a shared medium (e.g., as in a WiFi or cable modem scenario) may <em>purposefully</em> delay its transmission as part of its protocol for sharing the medium with other end systems; we’ll consider such protocols in detail in [Chapter 6](net-6.md). Another important delay is media packetization delay, which is present in video conferencing applications such as Zoom and Google Hangouts. applications. In video conferencing, the sending side must first fill a packet with encoded digitized video and speech before passing the packet to the Internet.

<a id="b54"></a>

## 1.4.4 Throughput in Computer Networks

<a id="b55"></a>

In addition to delay and packet loss, another critical performance measure in computer networks is end-to-end throughput. To define throughput, consider transferring a large file from Host A to Host B across a computer network. This transfer might be, for example, a large video clip from one computer to another. The <strong>instantaneous throughput</strong> at any instant of time is the rate (in <span style="border-bottom:1px dotted currentColor" data-gap="94-3">bits/sec</span>) at which Host B is receiving the file. (Many applications display the instantaneous throughput during downloads in the user interface—perhaps you have observed this before! You might like to try measuring the end-to-end delay and download throughput between your and servers around the Internet using the speedtest application \[Speedtest 2025\].) If the file consists of $F$ bits and the transfer takes $T$ seconds for Host B to receive all $F$ bits, then the <strong>average throughput</strong> of the file transfer is $F/T\ \mathrm{bits/sec}$. For some applications, such as Internet telephony, it is desirable to have a low delay and an instantaneous throughput consistently above some threshold (for example, over <span style="border-bottom:1px dotted currentColor" data-gap="95-3">24 kbps</span> for some Internet telephony applications and over <span style="border-bottom:1px dotted currentColor" data-gap="95-4">256 kbps</span> for some real-time video applications). For other applications, including those involving file transfers, delay is not critical, but it is desirable to have the highest possible throughput.

> 中文第 8 版第 49 页　旧版用 F 表示文件的比特数，用 T 表示接收完整文件所需的秒数，平均吞吐量为 F/T 比特/秒。

<a id="b56"></a>

To gain further insight into the important concept of throughput, let’s consider a few examples. [Figure 1.20(a)](net-1-4.md#b58) shows two end systems, a server and a client, connected by two communication links and a router. Consider the throughput for a file transfer from the server to the client. Let <span style="border-bottom:1px dotted currentColor" data-gap="95-5"><em>R</em><sub>s</sub></span> denote the rate of the link between the server and the router; and <span style="border-bottom:1px dotted currentColor" data-gap="95-6"><em>R</em><sub>c</sub></span> denote the rate of the link between the router and the client. Suppose that the only bits being sent in the entire network are those from the server to the client. We now ask, in this ideal scenario, what is the server-to-client throughput? To answer this question, we may think of bits as <em>fluid</em> and communication links as <em>pipes</em>. Clearly, the server cannot pump bits through its link at a rate faster than <span style="border-bottom:1px dotted currentColor" data-gap="95-7"><em>R</em><sub>s</sub></span> bps; and the router cannot forward bits at a rate faster than <span style="border-bottom:1px dotted currentColor" data-gap="95-8"><em>R</em><sub>c</sub></span> bps. If $R_s<R_c$, then the bits pumped by the server will “flow” right through the router and arrive at the client at a rate of <span style="border-bottom:1px dotted currentColor" data-gap="95-10"><em>R</em><sub>s</sub></span> bps, giving a throughput of <span style="border-bottom:1px dotted currentColor" data-gap="95-11"><em>R</em><sub>s</sub></span> bps. If, on the other hand, $R_c<R_s$, then the router will not be able to forward bits as quickly as it receives them. In this case, bits will only leave the router at rate <span style="border-bottom:1px dotted currentColor" data-gap="95-13"><em>R</em><sub>c</sub></span>, giving an end-to-end throughput of <span style="border-bottom:1px dotted currentColor" data-gap="95-14"><em>R</em><sub>c</sub></span>. (Note also that if bits continue to arrive at the router at rate <span style="border-bottom:1px dotted currentColor" data-gap="95-15"><em>R</em><sub>s</sub></span>, and continue to leave the router at <span style="border-bottom:1px dotted currentColor" data-gap="95-16"><em>R</em><sub>c</sub></span>, the backlog of bits at the router waiting for transmission to the client will grow and grow—a most undesirable situation!) Thus, for this simple two-link network, the throughput is min$\{R_c,R_s\}$, that is, it is the transmission rate of the <strong>bottleneck link</strong>. Having determined the throughput, we can now approximate the time it takes to transfer a large file of $F$ bits from server to client as $F/\min\{R_c,R_s\}$. For a specific example, suppose that you are downloading an <span style="border-bottom:1px dotted currentColor" data-gap="95-20">MP3</span> file of $F=32\times 10^6$ bits, the server has a transmission rate of $R_s=2\,\mathrm{Mbps}$, and you have an access link of $R_c=1\,\mathrm{Mbps}$. The time needed to transfer the file is then <span style="border-bottom:1px dotted currentColor" data-gap="95-24">32 seconds</span>. Of course, these expressions for throughput and transfer time are only approximations, as they do not account for store-and-forward and processing delays as well as protocol <span style="border-bottom:1px dotted currentColor" data-gap="96-11">overhead.</span>

> 中文第 8 版第 49 页　旧版的两条链路串联且没有其他流量时，吞吐量取 min{R\_s, R\_c}，传完 F 比特约需 F/min{R\_s, R\_c} 秒。旧版示例取 32×10⁶ 比特、2 Mbps 和 1 Mbps，约需 32 秒。

<a id="b58"></a>

![Figure 1.20 · Throughput for a file transfer from server to client — The top path has two links with rates R_s and R_c. The bottom path has N links, with the first, second, and last rates shown.](../../assets/net/drawings/fig-1-20-en.svg)

<a id="b57"></a>

[Figure 1.20](net-1-4.md#b58): Throughput for a file transfer from server to client

<a id="b59"></a>

[Figure 1.20(b)](net-1-4.md#b58) now shows a network with <em>N</em> links between the server and the client, with the transmission rates of the <span style="border-bottom:1px dotted currentColor" data-gap="96-1"><em>N</em></span> links being $R_1,R_2,\ldots,R_N$. Applying the same analysis as for the two-link network, we find that the throughput for a file transfer from server to client is min $\{R_1,R_2,\ldots,R_N\}$, which is once again the transmission rate of the bottleneck link along the path between server and client.

> 中文第 8 版第 49 页　旧版把各链路速率依次记为 R₁、R₂、…、R\_N。在没有其他流量的例子中，吞吐量为 min{R₁, R₂, …, R\_N}。

<a id="b60"></a>

Now consider another example motivated by today’s Internet. [Figure 1.21(a)](net-1-4.md#b62) shows two end systems, a server and a client, connected to a computer network. Consider the throughput for a file transfer from the server to the client. The server is connected to the network with an access link of rate <span style="border-bottom:1px dotted currentColor" data-gap="96-4"><em>R</em><sub>s</sub></span> and the client is connected to the network with an access link of rate <span style="border-bottom:1px dotted currentColor" data-gap="96-5"><em>R</em><sub>c</sub></span>. Now suppose that all the links in the core of the communication network have very high transmission rates, much higher than <span style="border-bottom:1px dotted currentColor" data-gap="96-6"><em>R</em><sub>s</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="96-7"><em>R</em><sub>c</sub></span>. Indeed, today, the core of the Internet is over-provisioned with high speed links that experience little congestion. Also suppose that the only bits being sent in the entire network are those from the server to the client. Because the core of the computer network is like a wide pipe in this example, the rate at which bits can flow from source to destination is again the minimum of <span style="border-bottom:1px dotted currentColor" data-gap="96-8"><em>R</em><sub>s</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="96-9"><em>R</em><sub>c</sub></span>, that is, $\text{throughput}=\min\{R_s,R_c\}$. Therefore, the constraining factor for throughput in today’s Internet is typically the access network.

<a id="b62"></a>

![Figure 1.21 · End-to-end throughput — One client downloads from one server on the left. On the right, ten server–client pairs share a bottleneck link of capacity R.](../../assets/net/drawings/fig-1-21-en.svg)

<a id="b61"></a>

[Figure 1.21](net-1-4.md#b62): End-to-end throughput: (a) Client downloads a file from server; (b) 10 clients downloading with 10 servers

<a id="b63"></a>

For a final example, consider [Figure 1.21(b)](net-1-4.md#b62) in which there are <span style="border-bottom:1px dotted currentColor" data-gap="97-1">10</span> servers and <span style="border-bottom:1px dotted currentColor" data-gap="97-2">10</span> clients connected to the core of the computer network. In this example, there are <span style="border-bottom:1px dotted currentColor" data-gap="97-3">10</span> simultaneous downloads taking place, involving <span style="border-bottom:1px dotted currentColor" data-gap="97-4">10</span> client-server pairs. Suppose that these <span style="border-bottom:1px dotted currentColor" data-gap="97-5">10</span> downloads are the only traffic in the network at the current time. As shown in the figure, there is a link in the core that is traversed by all <span style="border-bottom:1px dotted currentColor" data-gap="97-6">10</span> downloads. Denote <span style="border-bottom:1px dotted currentColor" data-gap="97-7"><em>R</em></span> for the transmission rate of this link <span data-gap="97-8">[…]</span>. Let’s suppose that all server access links have the same rate <span style="border-bottom:1px dotted currentColor" data-gap="97-9"><em>R</em><sub>s</sub></span>, all client access links have the same rate <span style="border-bottom:1px dotted currentColor" data-gap="97-10"><em>R</em><sub>c</sub></span>, and the transmission rates of all the links in the core—except the one common link of rate <span style="border-bottom:1px dotted currentColor" data-gap="97-11"><em>R</em></span>—are much larger than <span style="border-bottom:1px dotted currentColor" data-gap="97-12"><em>R</em><sub>s</sub></span>, <span style="border-bottom:1px dotted currentColor" data-gap="97-13"><em>R</em><sub>c</sub></span>, and <span style="border-bottom:1px dotted currentColor" data-gap="97-14"><em>R</em>.</span> Now we ask, what are the throughputs of the downloads? Clearly, if the rate of the common link, <span style="border-bottom:1px dotted currentColor" data-gap="97-15"><em>R</em>,</span> is large—say a hundred times larger than both <span style="border-bottom:1px dotted currentColor" data-gap="97-16"><em>R</em><sub>s</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="97-17"><em>R</em><sub>c</sub></span>—then the throughput for each download will once again be $\min\{R_s,R_c\}$. But what if the rate of the common link is of the same order as <span style="border-bottom:1px dotted currentColor" data-gap="97-19"><em>R</em><sub>s</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="97-20"><em>R</em><sub>c</sub></span>? What will the throughput be in this case? Let’s take a look at a specific example. Suppose $R_s=2\,\mathrm{Mbps}$, $R_c=1\,\mathrm{Mbps}$, $R=5\,\mathrm{Mbps}$, and the common link divides its transmission rate equally among the 10 downloads. Then the bottleneck for each download is no longer in the access network, but is now instead the shared link in the core, which only provides each download with <span style="border-bottom:1px dotted currentColor" data-gap="98-1">500 kbps</span> of throughput. Thus, the end-to-end throughput for each download is now reduced to <span style="border-bottom:1px dotted currentColor" data-gap="98-2">500 kbps.</span>

> 中文第 8 版第 50 页　旧版例中，服务器和客户机的接入速率分别为 2 Mbps、1 Mbps。10 个下载平分 5 Mbps 的共享链路，每个下载只能分到 500 kbps。

<a id="b64"></a>

The examples in [Figure 1.20](net-1-4.md#b58) and [Figure 1.21(a)](net-1-4.md#b62) show that throughput depends on the transmission rates of the links over which the data flows. We saw that when there is no other intervening traffic, the throughput can simply be approximated as the minimum transmission rate along the path between source and destination. The example in [Figure 1.21(b)](net-1-4.md#b62) shows that more generally the throughput depends not only on the transmission rates of the links along the path, but also on the intervening traffic. In particular, a link with a high transmission rate may nonetheless be the bottleneck link for a file transfer if many other data flows are also passing through that link. We will examine throughput in computer networks more closely in the homework problems and in the subsequent chapters.
