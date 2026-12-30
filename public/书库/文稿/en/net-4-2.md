# 4.2 What’s Inside a Router?

原版第 401–427 页 · [中文](../zh/net-4-2.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-4-2.html)

参校 · 中文第 8 版第 222 页 · 4.2 路由器工作原理

<a id="b0"></a>

Now that we’ve overviewed the data and control planes within the network layer, the important distinction between forwarding and routing, and the services and functions of the network layer, let’s turn our attention to its forwarding function—the actual transfer of packets from a router’s incoming links to the appropriate outgoing links at that router.

<a id="b1"></a>

A high-level view of a generic router architecture is shown in [Figure 4.4](net-4-2.md#b7). Four router components can be identified:

<a id="b2"></a>

- <em>Input ports.</em> An <strong>input port</strong> performs several key functions. It performs the physical layer function of terminating an incoming physical link at a router; this is shown in the leftmost box of an input port and the rightmost box of an output port in [Figure 4.4](net-4-2.md#b7). An input port also performs link-layer functions needed to interoperate with the link layer at the other side of the incoming link; this is represented by the middle boxes in the input and output ports. Perhaps most crucially, a lookup function is also performed at the input port; this will occur in the rightmost box of the input port. It is here that the forwarding table is consulted to determine the router output port to which an arriving packet will be forwarded via the switching fabric. Control packets (for example, packets carrying routing protocol information) are forwarded from an input port to the routing processor. Note that the term “port” here—referring to the physical input and output router interfaces—is distinctly different from the software ports associated with network applications and sockets discussed in [Chapters 2](net-2.md) and [3](net-3.md). In practice, the number of ports supported by a router can range from a relatively small number in enterprise routers, to hundreds of <span style="border-bottom:1px dotted currentColor" data-gap="402-1">10 Gbps</span> ports in a router at an ISP’s edge, where the number of incoming lines tends to be the greatest. The Juniper <span style="border-bottom:1px dotted currentColor" data-gap="402-2">MX2020</span> edge router, for example, supports up to <span style="border-bottom:1px dotted currentColor" data-gap="402-3">800 100-Gbps</span> Ethernet ports, with an overall router system capacity of <span data-gap="402-4">[…]</span> \[Juniper MX 2020 2025\].

<a id="b3"></a>

- <em>Switching fabric.</em> The switching fabric connects the router’s input ports to its output ports. This switching fabric is completely contained within the router—a network inside of a network router!

<a id="b4"></a>

- <em>Output ports.</em> An <strong>output port</strong> stores packets received from the switching fabric and transmits these packets on the outgoing link by performing the necessary link-layer and physical-layer functions. When a link is bidirectional (that is, carries traffic in both directions), an output port will typically be paired with the input port for that link on the same line card.

<a id="b5"></a>

- <em>Routing processor.</em> The routing processor performs control-plane functions. In traditional routers, it executes the routing protocols (which we’ll study in [Sections 5.3](net-5-3.md) and [5.4](net-5-4.md)), maintains routing tables and attached link state information, and computes the forwarding table for the router. In SDN routers, the routing processor is responsible for communicating with the remote controller in order to (among other activities) receive forwarding table entries computed by the remote controller, and install these entries in the router’s input ports. The routing processor also performs the network <span style="border-bottom:1px dotted currentColor" data-gap="403-6">management functions that we’ll study in Section 5.7.</span>

> See also  [Section 5.7](net-5-7.md) Network management functions in routers

<a id="b7"></a>

![Figure 4.4 · Router architecture — The control-plane routing processor communicates with the switch fabric and sends tables to each input lookup block over a separate bus. The data plane forwards packets between input and output ports through the fabric.](../../assets/net/drawings/fig-4-4-en.svg)

<a id="b6"></a>

[Figure 4.4](net-4-2.md#b7): Router architecture

<a id="b8"></a>

A router’s input ports, output ports, and switching fabric are almost always implemented in hardware, as shown in [Figure 4.4](net-4-2.md#b7). To appreciate why a hardware implementation is needed, consider that with a <span style="border-bottom:1px dotted currentColor" data-gap="403-1">100 Gbps</span> input link and a <span style="border-bottom:1px dotted currentColor" data-gap="403-2">64-byte</span> IP datagram, the input port has only <span style="border-bottom:1px dotted currentColor" data-gap="403-3">5.12 ns</span> to process the datagram before another datagram may arrive. If $N$ ports are combined on a line card (as is often done in practice), the datagram-processing pipeline must operate $N$ times faster—far too fast for software implementation. Forwarding hardware can be implemented either using a router vendor’s own hardware designs, or constructed using purchased merchant-silicon chips (for example, as sold by companies such as Intel and Broadcom).

> 中文第 8 版第 223 页　（仅供参校）第 8 版的示例采用 100 Gbps 输入链路和 64 字节数据报，处理时间仅为 5.12 ns，若一块线路卡合并 N 个端口，流水线就要以 N 倍速率运行。

<a id="b9"></a>

While the data plane operates at the nanosecond time scale, a router’s control functions—executing the routing protocols, responding to attached links that go up or down, communicating with the remote controller (in the SDN case) and performing management functions—operate at the millisecond or second timescale. These <strong>control plane</strong> functions are thus usually implemented in software and execute on the routing processor (typically a traditional CPU).

<a id="b10"></a>

Before delving into the details of router internals, let’s return to our analogy from the beginning of this chapter, where packet forwarding was compared to cars entering and leaving an interchange. Let’s suppose that the interchange is a roundabout, and that as a car enters the roundabout, a bit of processing is required. Let’s consider what information is required for this processing:

<a id="b11"></a>

- <em>Destination-based forwarding</em>. Suppose the car stops at an entry station and indicates its final destination (not at the local roundabout, but the ultimate destination of its journey). An attendant at the entry station looks up the final destination, determines the roundabout exit that leads to that final destination, and tells the driver which roundabout exit to take.

<a id="b12"></a>

- <em>Generalized forwarding</em>. The attendant could also determine the car’s exit ramp on the basis of many other factors besides the destination. For example, the selected exit ramp might depend on the car’s origin, for example the state that issued the car’s license plate. Cars from a certain set of states might be directed to use one exit ramp (that leads to the destination via a slow road), while cars from other states might be directed to use a different exit ramp (that leads to the destination via superhighway). The same decision might be made based on the model, make and year of the car. Or a car not deemed roadworthy might be blocked and not be allowed to pass through the roundabout. In the case of generalized forwarding, any number of factors may contribute to the attendant’s choice of the exit ramp for a given car.

<a id="b13"></a>

Once the car enters the roundabout (which may be filled with other cars entering from other input roads and heading to other roundabout exits), it eventually leaves at the prescribed roundabout exit ramp, where it may encounter other cars leaving the roundabout at that exit.

<a id="b14"></a>

We can easily recognize the principal router components in [Figure 4.4](net-4-2.md#b7) in this analogy—the entry road and entry station correspond to the input port (with a lookup function to determine to local outgoing port); the roundabout corresponds to the switch fabric; and the roundabout exit road corresponds to the output port. With this analogy, it’s instructive to consider where bottlenecks might occur. What happens if cars arrive blazingly fast (for example, the roundabout is in Germany or Italy!) but the station attendant is slow? How fast must the attendant work to ensure there’s no backup on an entry road? Even with a blazingly fast attendant, what happens if cars traverse the roundabout slowly—can backups still occur? And what happens if most of the cars entering at all of the roundabout’s entrance ramps all want to leave the roundabout at the same exit ramp—can backups occur at the exit ramp or elsewhere? How should the roundabout operate if we want to assign priorities to different cars, or block certain cars from entering the roundabout in the first place? These are all analogous to critical questions faced by router and switch designers.

<a id="b15"></a>

In the following subsections, we’ll look at router functions in more detail. \[Turner 1988; McKeown 1997a; Partridge 1998; Iyer 2008; Serpanos 2011; Zilberman 2019\] provide a discussion of specific router architectures. For concreteness and simplicity, we’ll initially assume in this section that forwarding decisions are based only on the packet’s destination address, rather than on a generalized set of packet header fields. We will cover the case of more generalized packet forwarding in [Section 4.4](net-4-4.md).

<a id="b16"></a>

## 4.2.1 Input Port Processing and Destination-Based Forwarding

<a id="b17"></a>

A more detailed view of input processing is shown in [Figure 4.5](net-4-2.md#b19). As just discussed, the input port’s line-termination function and link-layer processing implement the physical and link layers for that individual input link. The lookup performed in the input port is central to the router’s operation—it is here that the router uses the forwarding table to look up the output port to which an arriving packet will be forwarded via the switching fabric. The forwarding table is either computed and updated by the routing processor (using a routing protocol to interact with the routing processors in other network routers) or is received from a remote SDN controller. The forwarding table is copied from the routing processor to the line cards over a separate bus (e.g., a PCI bus) indicated by the dashed line from the routing processor to the input line cards in [Figure 4.4](net-4-2.md#b7). With such a shadow copy at each line card, forwarding decisions can be made locally, at each input port, without invoking the centralized routing processor on a per-packet basis and thus avoiding a centralized processing bottleneck.

<a id="b19"></a>

![Figure 4.5 · Input port processing — Packets pass through line termination, link-layer decapsulation, lookup, forwarding and queuing before reaching the switch fabric.](../../assets/net/drawings/fig-4-5-en.svg)

<a id="b18"></a>

[Figure 4.5](net-4-2.md#b19): Input port processing

<a id="b20"></a>

Let’s now consider the “simplest” case that the output port to which an incoming packet is to be switched is based on the packet’s destination address. In the case of <span style="border-bottom:1px dotted currentColor" data-gap="406-1">32-bit</span> IP addresses, a brute-force implementation of the forwarding table would have one entry for every possible destination address. Since there are more than <span style="border-bottom:1px dotted currentColor" data-gap="406-2">4 billion</span> possible addresses, this option is totally out of the question.

<a id="b21"></a>

As an example of how this issue of scale can be handled, let’s suppose that our router has four links, numbered <span style="border-bottom:1px dotted currentColor" data-gap="406-3">0</span> through <span style="border-bottom:1px dotted currentColor" data-gap="406-4">3</span>, and that packets are to be forwarded to the link interfaces as follows:

<a id="b22"></a>

| Destination Address Range | Link Interface |
| --- | --- |
| `11001000 00010111 00010000 00000000`<br>through<br>`11001000 00010111 00010111 11111111` | `0` |
| `11001000 00010111 00011000 00000000`<br>through<br>`11001000 00010111 00011000 11111111` | `1` |
| `11001000 00010111 00011001 00000000`<br>through<br>`11001000` `00010111` `00011111` `11111111` | `2` |

<a id="b23"></a>

Clearly, for this example, it is not necessary to have <span style="border-bottom:1px dotted currentColor" data-gap="407-1">4 billion</span> entries in the router’s forwarding table. We could, for example, have the following forwarding table with just four entries:

<a id="b24"></a>

| Prefix | Link Interface |
| --- | --- |
| `11001000 00010111 00010` | `0` |
| `11001000 00010111 00011000` | `1` |
| `11001000 00010111 00011` | `2` |
| Otherwise | `3` |

<a id="b25"></a>

With this style of forwarding table, the router matches a <strong>prefix</strong> of the packet’s destination address with the entries in the table; if there’s a match, the router forwards the packet to a link associated with the match. For example, suppose the packet’s destination address is `11001000 00010111 00010110 10100001`; because the <span style="border-bottom:1px dotted currentColor" data-gap="408-1">21-bit</span> prefix of this address matches the first entry in the table, the router forwards the packet to link interface <span style="border-bottom:1px dotted currentColor" data-gap="408-2">0</span>. If a prefix doesn’t match any of the first three entries, then the router forwards the packet to the default interface <span style="border-bottom:1px dotted currentColor" data-gap="408-3">3</span>. Although this sounds simple enough, there’s a very important subtlety here. You may have noticed that it is possible for a destination address to match more than one entry. For example, the first <span style="border-bottom:1px dotted currentColor" data-gap="408-4">24 bits</span> of the address `11001000 00010111 00011000 10101010` match the second entry in the table, and the first <span style="border-bottom:1px dotted currentColor" data-gap="408-5">21 bits</span> of the address match the third entry in the table. When there are multiple matches, the router uses the <strong>longest prefix matching rule</strong>; that is, it finds the longest matching entry in the table and forwards the packet to the link interface associated with the longest prefix match. We’ll see exactly <em>why</em> this longest prefix-matching rule is used when we study Internet addressing in more detail in [Section 4.3](net-4-3.md).

<a id="b26"></a>

Given the existence of a forwarding table, lookup is conceptually simple—hardware logic just searches through the forwarding table looking for the longest prefix match. But at Gigabit transmission rates, this lookup must be performed in nanoseconds (recall our earlier example of a <span style="border-bottom:1px dotted currentColor" data-gap="408-6">10 Gbps</span> link and a <span style="border-bottom:1px dotted currentColor" data-gap="408-7">64-byte</span> IP datagram). In practice, Ternary Content Addressable Memories (TCAMs) are often used for address lookup \[Yu 2004\]. With a TCAM, a <span style="border-bottom:1px dotted currentColor" data-gap="408-8">32-bit</span> IP address is presented to the associative memory, which returns the content of the forwarding table entry for that address in one clock cycle. TCAMS are ideally suited for IP address lookup, since “ternary” associative memory allows the address to be looked up to have bit values of <span style="border-bottom:1px dotted currentColor" data-gap="408-9">0, 1,</span> or \* (don’t care). As we will see shortly, these “don’t care” bit values will be crucial in keeping address lookup tables small. The Cisco Catalyst <span style="border-bottom:1px dotted currentColor" data-gap="408-10">6500</span> and <span style="border-bottom:1px dotted currentColor" data-gap="408-11">7600</span> Series routers and switches can hold a million TCAM forwarding table entries \[Cisco TCAM 2025\]; Intel’s Aurora switch can hold upwards of <span data-gap="408-12">[…]</span> entries \[Rios 2022\]. Since TCAMs are expensive and have high energy consumption, hybrid approaches that combine static random-access memory (SRAM) memories have also been proposed \[Luo 2012; Rios 2022\]; and purely “algorithmic” approaches to lookup are also taken in practice \[Arista 2023\].

<a id="b27"></a>

Once a packet’s output port has been determined via the lookup, the packet can be sent into the switching fabric. In some designs, a packet may be temporarily blocked from entering the switching fabric if packets from other input ports are currently using the fabric. A blocked packet will be queued at the input port and then scheduled to cross the fabric at a later point in time. We’ll take a closer look at the blocking, queuing, and scheduling of packets (at both input ports and output ports) shortly. Although “lookup” is arguably the most important action in input port processing, many other actions must be taken: (1) physical- and link-layer processing must occur, as discussed previously; (2) the packet’s version number, checksum and time-to-live field—all of which we’ll study in [Section 4.3](net-4-3.md)— must be checked and the latter two fields rewritten; and (3) counters used for network management (such as the number of IP datagrams received) must be updated.

<a id="b28"></a>

Let’s close our discussion of input port processing by noting that the input port steps of looking up a destination IP address (“match”) and then sending the packet into the switching fabric to the specified output port (“action”) is a specific case of a more general “match plus action” abstraction that is performed in many networked devices, not just routers. In link-layer switches (covered in [Chapter 6](net-6.md)), link-layer destination addresses are looked up and several actions may be taken in addition to sending the frame into the switching fabric towards the output port. In [Chapter 8](net-8.md) we will study firewalls, which are devices that filter out selected incoming packets. In firewalls, an incoming packet whose header matches a given criteria (e.g., a combination of source/destination IP addresses and transport-layer port numbers) may be dropped (action). In [Section 4.3](net-4-3.md), we will discuss NATs (network address translators). In a NAT, an incoming packet whose transport-layer port number matches a given value will have its port number rewritten before forwarding (action). Indeed, the “match plus action” abstraction \[Bosshart 2013\] is both powerful and prevalent in network devices today, and is central to the notion of generalized forwarding that we’ll study in [Section 4.4](net-4-4.md).

<a id="b29"></a>

## 4.2.2 Switching

<a id="b30"></a>

The switching fabric is at the very heart of a router, as it is through this fabric that the packets are actually switched (that is, forwarded) from an input port to an output port. Switching can be accomplished in a number of ways, as shown in [Figure 4.6](net-4-2.md#b37):

<a id="b31"></a>

- <em>Switching via memory.</em> The simplest, earliest routers were traditional computers, with switching between input and output ports being done under direct control of the CPU (routing processor). Input and output ports functioned as traditional <span style="border-bottom:1px dotted currentColor" data-gap="410-1">I/O</span> devices in a traditional operating system. An input port with an arriving packet first signaled the routing processor via an interrupt. The packet was then copied from the input port into processor memory. The routing processor then extracted the destination address from the header, looked up the appropriate output port in the forwarding table, and copied the packet to the output port’s buffers. In this scenario, if the memory bandwidth is such that a maximum of $B$ packets per second can be written into, or read from, memory, then the overall forwarding throughput (the total rate at which packets are transferred from input ports to output ports) must be less than $B/2$. Note also that two packets cannot be forwarded at the same time, even if they have different destination ports, since only one memory read/write can be done at a time over the shared system bus.

> 中文第 8 版第 227 页　（仅供参校）第 8 版把每秒最多能读出或写入的分组数记为 B，因每次转发要先写后读，总转发吞吐量小于 B/2 个分组每秒。

<a id="b32"></a>

Some modern routers switch via memory. A major difference from early routers, however, is that the lookup of the destination address and the storing of the packet into the appropriate memory location are performed by processing on the input line cards. In some ways, routers that switch via memory look very much like shared-memory multiprocessors, with the processing on a line card switching (writing) packets into the memory of the appropriate output port. Cisco’s Catalyst <span style="border-bottom:1px dotted currentColor" data-gap="410-4">8500</span> series switches \[Cisco 8500 2021\] internally switches packets via a shared memory.

<a id="b33"></a>

- <em>Switching via a bus.</em> In this approach, an input port transfers a packet directly to the output port over a shared bus, without intervention by the routing processor. This is typically done by having the input port pre-pend a switch-internal label (header) to the packet indicating the local output port to which this packet is being transferred and transmitting the packet onto the bus. All output ports receive the packet, but only the port that matches the label will keep the packet. The label is then removed at the output port, as this label is only used within the switch to cross the bus. If multiple packets arrive to the router at the same time, each at a different input port, all but one must wait since only one packet can cross the bus at a time. Because every packet must cross the single bus, the switching speed of the router is limited to the bus speed; in our roundabout analogy, this is as if the roundabout could only contain one car at a time. Nonetheless, switching via a bus is often sufficient for routers that operate in small local area and enterprise networks. The Cisco Catalyst <span data-gap="411-1">[…]</span> switches over a backplane bus, while the Cisco Catalyst <span data-gap="411-2">[…]</span> switches over a ring (a direction bus with its ends connected) \[Cisco 9000 2022\].

<a id="b34"></a>

- <em>Switching via an interconnection network.</em> One way to overcome the bandwidth limitation of a single, shared bus is to use a more sophisticated interconnection network, such as those that have been used in the past to interconnect processors in a multiprocessor computer architecture. A crossbar switch is an interconnection network consisting of $2N$ buses that connect $N$ input ports to $N$ output ports, as shown in [Figure 4.6](net-4-2.md#b37). Each vertical bus intersects each horizontal bus at a crosspoint which can be <span style="border-bottom:1px dotted currentColor" data-gap="412-4">opened or closed at any time by the switch fabric controller.</span>

> 中文第 8 版第 227 页　（仅供参校）第 8 版的纵横式交换机用 2N 条总线连接 N 个输入端口与 N 个输出端口。

<a id="b35"></a>

More sophisticated interconnection networks use multiple stages of switching elements to allow packets from different input ports to proceed towards the same output port at the same time through the multi-stage switching fabric. See \[Tobagi 1990\] for a survey of switch architectures. The Cisco <span style="border-bottom:1px dotted currentColor" data-gap="412-5">8000</span> series uses a two-stage leaf-spine interconnection network \[Cisco 8000 2020\]. The Cisco CRS employs a three-stage non-blocking switching strategy. A router’s switching capacity can also be scaled by running multiple switching fabrics in parallel. In this approach, input ports and output ports are connected to $N$ switching fabrics that operate in parallel. An input port breaks a packet into $K$ smaller chunks, and sends (“sprays”) the chunks through $K$ of these $N$ switching fabrics to the selected output port, which reassembles the $K$ chunks back into the original packet.

> 中文第 8 版第 228 页　（仅供参校）第 8 版将一个分组拆成 K 块，分送到 N 个并行交换结构中的 K 个，再在输出端口重组。

<a id="b37"></a>

![Figure 4.6 · Three switching techniques — In each diagram the blue path leads from input A to output Y via memory, a shared bus or a crossbar interconnection network.](../../assets/net/drawings/fig-4-6-en.svg)

<a id="b36"></a>

[Figure 4.6](net-4-2.md#b37): Three switching techniques

<a id="b38"></a>

## 4.2.3 Output Port Processing

<a id="b39"></a>

Output port processing, shown in [Figure 4.7](net-4-2.md#b41), takes packets that have been stored in the output port’s memory and transmits them over the output link. This includes selecting (i.e., scheduling) and de-queueing packets for transmission, and performing the needed link-layer and physical-layer transmission functions.

<a id="b41"></a>

![Figure 4.7 · Output port processing — Packets from the switch fabric pass through the queue, link-layer encapsulation and line termination.](../../assets/net/drawings/fig-4-7-en.svg)

<a id="b40"></a>

[Figure 4.7](net-4-2.md#b41): Output port processing

<a id="b42"></a>

## 4.2.4 Where Does Queuing Occur?

<a id="b43"></a>

If we consider input and output port functionality and the configurations shown in [Figure 4.6](net-4-2.md#b37), it’s clear that packet queues may form at both the input ports <em>and</em> the output ports, just as we identified cases where cars may wait at the inputs and outputs of the traffic intersection in our roundabout analogy. The location and extent of queueing (either at the input port queues or the output port queues) will depend on the traffic load, the relative speed of the switching fabric, and the line speed. Let’s now consider these queues in a bit more detail, since as these queues grow large, the router’s memory can eventually be exhausted and <strong>packet loss</strong> will occur when no memory is available to store arriving packets. Recall that in our earlier discussions, we said that packets were “lost within the network” or “dropped at a router.” <em>It is here, at these queues within a router, where such packets are actually dropped and lost.</em>

<a id="b44"></a>

Suppose that the input and output line speeds (transmission rates) all have an identical transmission rate of $R_{\mathrm{line}}$ packets per second, and that there are $N$ input ports and $N$ output ports. To further simplify the discussion, let’s assume that all packets have the same fixed length, and that packets arrive to input ports in a synchronous manner. That is, the time to send a packet on any link is equal to the time to receive a packet on any link, and during such an interval of time, either zero or one packets can arrive on an input link. Define the switching fabric transfer rate $R_{\mathrm{switch}}$ as the rate at which packets can be moved from input port to output port. If $R_{\mathrm{switch}}$ is $N$ times faster than $R_{\mathrm{line}},$ then only negligible queuing will occur at the input ports. This is because even in the worst case, where all $N$ input lines are receiving packets, and all packets are to be forwarded to the same output port, each batch of $N$ packets (one packet per input port) can be cleared through the switch fabric before the next batch arrives.

> 中文第 8 版第 228 页　（仅供参校）第 8 版设输入、输出各有 N 个端口，单条线路速率为 R\_line，交换结构传送速率为 R\_switch，例中条件为 R\_switch = N × R\_line。

<a id="b45"></a>

### Input Queueing

<a id="b46"></a>

But what happens if the switch fabric is not fast enough (relative to the input line speeds) to transfer <em>all</em> arriving packets through the fabric without delay? In this case, packet queuing can also occur at the input ports, as packets must join input port queues to wait their turn to be transferred through the switching fabric to the output port. To illustrate an important consequence of this queuing, consider a crossbar switching fabric and suppose that (1) all link speeds are identical, (2) that one packet can be transferred from any one input port to a given output port in the same amount of time it takes for a packet to be received on an input link, and (3) packets are moved from a given input queue to their desired output queue in an FCFS manner. Multiple packets can be transferred in parallel, as long as their output ports are different. However, if two packets at the front of two input queues are destined for the same output queue, then one of the packets will be blocked and must wait at the input queue—the switching fabric can transfer only one packet to a given output port at a time.

<a id="b47"></a>

[Figure 4.8](net-4-2.md#b49) shows an example in which two packets at the front of their input queues are destined for the same upper-right output port. Suppose that the switch fabric chooses to transfer the packet from the front of the upper-left queue. In this case, the first packet in the lower-left queue must wait. But not only must this first packet wait, so too must the second packet that is queued behind that packet in the lower-left queue, even though there is <em>no</em> contention for the middle-right output port (the destination for the second packet in the lower queue). This phenomenon is known as <strong>head-of-the-line</strong> (<strong>HOL</strong>) <strong>blocking</strong> in an input-queued switch—a queued packet in an input queue must wait for transfer through the fabric (even though its output port is free) because it is blocked by another packet at the head of the line. \[Karol 1987\] shows that due to HOL blocking, the input queue will grow to unbounded length (informally, this is equivalent to saying that significant packet loss will occur) under certain assumptions as soon as the packet arrival rate on the input links reaches only <span style="border-bottom:1px dotted currentColor" data-gap="415-1">58</span> percent of their capacity. A number of solutions to HOL blocking are discussed in \[McKeown 1997\].

> 中文第 8 版第 229 页　（仅供参校）第 8 版引用 \[Karol 1987\] 时给出的比例为 58%，这一结果以文中所述的特定假设为前提。

<a id="b49"></a>

![Figure 4.8 · Head-of-line blocking in an input-queued switch — The upper and lower input queues contend for the upper output. The lower green packet blocks the light blue packet behind it even though the middle output is free.](../../assets/net/drawings/fig-4-8-en.svg)

<a id="b48"></a>

[Figure 4.8](net-4-2.md#b49): HOL blocking at and input-queued switch

<a id="b50"></a>

### Output Queueing

<a id="b51"></a>

Let’s next consider whether queueing can occur at a switch’s output ports. Suppose that $R_{\mathrm{switch}}$ is again $N$ times faster than $R_{\mathrm{line}}$ and that packets arriving at each of the $N$ input ports are destined to the same output port. In this case, in the time it takes to send a single packet onto the outgoing link, $N$ new packets will arrive at this output port (one from each of the $N$ input ports). Since the output port can transmit only a single packet in a unit of time (the packet transmission time), the $N$ arriving packets will have to queue (wait) for transmission over the outgoing link. Then $N$ more packets can possibly arrive in the time it takes to transmit just one of the $N$ packets that had just previously been queued. And so on. Thus, packet queues can form at the output ports even when the switching fabric is $N$ times faster than the port line speeds. Eventually, the number of queued packets can grow large enough to exhaust available memory at the output port.

> 中文第 8 版第 229 页　（仅供参校）第 8 版仍假设 R\_switch = N × R\_line，若 N 个输入端口同时向同一输出端口送包，则输出链路每发出一个分组，可能又有 N 个分组到达。

<a id="b52"></a>

When there is not enough memory to buffer an incoming packet, a decision must be made to either drop the arriving packet (a policy known as <strong>drop-tail</strong>) or remove one or more already-queued packets to make room for the newly arrived packet. In some cases, it may be advantageous to drop (or mark the header of) a packet <em>before</em> the buffer is full in order to provide a congestion signal to the sender. This marking could be done using the Explicit Congestion Notification bits that we studied in [Section 3.7.2](net-3-7.md#b37). A number of proactive packet-dropping and -marking policies (which collectively have become known as <strong>active queue management</strong> (<strong>AQM</strong>) algorithms) have been proposed and analyzed \[Labrador 1999, Hollot 2002\]. One of the most widely studied and implemented AQM algorithms is the <strong>Random Early Detection</strong> (<strong>RED</strong>) algorithm \[Christiansen 2001\]. More recent AQM policies include PIE (the Proportional Integral controller Enhanced \[RFC 8033\]), and CoDel \[Nichols 2012\].

> See also  [Section 3.7.3](net-3-7.md#b69) Explicit congestion notification (ECN) bits

<a id="b53"></a>

Output port queuing is illustrated in [Figure 4.9](net-4-2.md#b55). At time <span style="border-bottom:1px dotted currentColor" data-gap="416-11"><em>t</em></span>, a packet has arrived at each of the incoming input ports, each destined for the uppermost outgoing port. Assuming identical line speeds and a switch operating at three times the line speed, one time unit later (that is, in the time needed to receive or send a packet), all three original packets have been transferred to the outgoing port and are queued awaiting transmission. In the next time unit, one of these three packets will have been transmitted over the outgoing link. In our example, two <em>new</em> packets have arrived at the incoming side of the switch; one of these packets is destined for this uppermost output port. A consequence of such queuing is that a <strong>packet scheduler</strong> at the output port must choose one packet, among those queued, for transmission—a topic we’ll cover in the following section.

<a id="b55"></a>

![Figure 4.9 · Output port queueing — At time t all three input ports send to the upper output. One packet time later all three packets are queued at that output, and two more packets have arrived at the inputs.](../../assets/net/drawings/fig-4-9-en.svg)

<a id="b54"></a>

[Figure 4.9](net-4-2.md#b55): Output port queueing

<a id="b56"></a>

### How Much Buffering Is “Enough?”

<a id="b57"></a>

Our study above has shown how a packet queue forms when bursts of packets arrive at a router’s input or (more likely) output port, and the packet arrival rate temporarily exceeds the rate at which packets can be forwarded. The longer the amount of time that this mismatch persists, the longer the queue will grow, until eventually a port’s buffers become full and packets are dropped. One natural question is how <em>much</em> buffering should be provisioned at a port. It turns out the answer to this question is much more complicated than one might imagine and can teach us quite a bit about the subtle interaction among congestion-aware senders at the network’s edge and the network core!

<a id="b58"></a>

For many years, the rule of thumb \[RFC 3439\] for buffer sizing was that the amount of buffering $(B)$ should be equal to an average round-trip time (<span style="border-bottom:1px dotted currentColor" data-gap="418-2">RTT,</span> say <span style="border-bottom:1px dotted currentColor" data-gap="418-3">250 ms</span>) times the link capacity $(C).$ Thus, a <span style="border-bottom:1px dotted currentColor" data-gap="418-5">10 Gbps</span> link with an RTT of <span style="border-bottom:1px dotted currentColor" data-gap="418-6">250 ms</span> would need an amount of buffering equal to $B=\mathrm{RTT}\cdot C=2.5$ Gbits of buffers. This result was based on an analysis of the queueing dynamics of a relatively small number of TCP flows \[Villamizar 1994\]. More recent theoretical and experimental efforts \[Appenzeller 2004\], however, suggest that when a large number of <em>independent</em> TCP flows $(N)$ pass through a link, the amount of buffering needed is $B=\mathrm{RTT}\cdot C/\sqrt{N}.$ In core networks, where a large number of TCP flows typically pass through large backbone router links, the value of $N$ can be large, with the decrease in needed buffer size becoming quite significant. \[Appenzeller 2004; Wischik 2005; Beheshti 2008\] provide very readable discussions of the buffer-sizing problem from a theoretical, implementation, and operational standpoint.

> 中文第 8 版第 230 页　（仅供参校）第 8 版给出经验式 B = RTT × C，例中 250 ms 与 10 Gbps 对应 2.5 Gbit，若有大量独立 TCP 流，则估算式改为 B = RTT × C / √N，其中 N 是流数。

<a id="b59"></a>

It’s temping to think that more buffering <em>must</em> be better—larger buffers would allow a router to absorb larger fluctuations in the packet arrival rate, thereby decreasing the router’s packet loss rate. But larger buffers also mean potentially longer queueing delays. For gamers and for interactive teleconferencing users, tens of milliseconds count. Increasing the amount of per-hop buffer by a factor of <span style="border-bottom:1px dotted currentColor" data-gap="418-11">10</span> to decrease packet loss could increase the end-end delay by a factor of <span style="border-bottom:1px dotted currentColor" data-gap="418-12">10!</span> Increased RTTs also make TCP senders less responsive and slower to respond to incipient congestion and/or packet loss. These delay-based considerations show that buffering is a double-edged sword—buffering can be used to absorb short-term statistical fluctuations in traffic but can also lead to increased delay and the attendant concerns. Buffering is a bit like salt—just the right amount of salt makes food better, but too much makes it inedible!

<a id="b60"></a>

In the discussion above, we’ve implicitly assumed that many independent senders are competing for bandwidth and buffers at a congested link. While this is probably an excellent assumption for routers within the network core, at the network edge this may not hold. [Figure 4.10(a)](net-4-2.md#b62) shows a home router sending TCP segments to a remote game server. Following \[Nichols 2012\], suppose that it takes <span data-gap="418-13">[…]</span> to transmit a packet (containing a gamer’s TCP segment), that there are negligible queueing delays elsewhere on the path to the game server, and that the RTT is <span data-gap="419-1">[…]</span> As shown in [Figure 4.10(b)](net-4-2.md#b62), suppose that at time $t=0,$ a burst of <span style="border-bottom:1px dotted currentColor" data-gap="419-3">25</span> packets arrives to the queue. One of these queued packets is then transmitted once every <span data-gap="419-4">[…]</span> so that at $t=200\,\mathrm{ms},$ the first ACK arrives, just as the <span style="border-bottom:1px dotted currentColor" data-gap="419-6">21st</span> packet is being transmitted. This ACK arrival causes the TCP sender to send another packet, which is queued at the outgoing link of the home router. At <span data-gap="419-7">[…]</span> the next ACK arrives, and another TCP segment is released by the gamer and is queued, as the 22nd packet is being transmitted, and so on. You should convince yourself that in this scenario, ACK clocking results in a new packet arriving at the queue every time a queued packet is sent, resulting in queue size at the home router’s outgoing link that is <em>always</em> five packets! That is, the end-end-pipe is full (delivering packets to the destination at the path bottleneck rate of one packet every <span data-gap="419-8">[…]</span> but the amount of queueing delay is constant and <em>persistent</em>. As a result, the gamer is unhappy with the delay, and the parent (who even knows wireshark!) is confused because he or she doesn’t understand why delays are persistent and excessively long, even when there is no other traffic on the home network.

> 校注　图 4.10(b) 中，队列在前 200 ms 内从 25 个分组减至 5 个。若这段时间没有新分组入队，平均每发出一个分组需要 200 ÷ (25 − 5) = 10 ms。这是按图推算的结果。第 8 版中文正文写作每个分组 20 ms，本版图 4.10(a) 又将 RTT 标为 250 ms。各处时序不一致，发送间隔、RTT 和第二个 ACK 的到达时刻均保留空缺。

> 中文第 8 版第 231 页　（仅供参校）第 8 版正文写 RTT 为 200 ms，图 4-10(a) 却标为 250 ms，两者不一致，因而不宜从旧版推定本例各分组的发送时刻。

<a id="b62"></a>

![Figure 4.10 · Bufferbloat and persistent queues — The home router sends packets to a remote server. Panel a labels an RTT of 250 ms. In panel b the queue length falls from 25 to 5 over 200 ms, then remains at 5.](../../assets/net/drawings/fig-4-10-en.svg)

<a id="b61"></a>

[Figure 4.10](net-4-2.md#b62): Bufferbloat: persistent queues

<a id="b63"></a>

This scenario above of long delay due to persistent buffering is known as <strong>bufferbloat</strong> and illustrates that not only is throughput important, but also minimal delay is important as well \[Kleinrock 2018\], and that the interaction among senders at the network edge and queues within the network can indeed be complex and subtle. The DOCSIS 3.1 standard for cable networks that we will study in [Chapter 6](net-6.md), recently added a specific AQM mechanism \[RFC 8033, RFC 8034\] to combat bufferbloat, while preserving bulk throughput performance.

<a id="b64"></a>

## 4.2.5 Packet Scheduling

<a id="b65"></a>

Let’s now return to the question of determining the order in which queued packets are transmitted over an outgoing link. Since you yourself have undoubtedly had to wait in long lines on many occasions and observed how waiting customers are served, you’re no doubt familiar with many of the queueing disciplines commonly used in routers. There is first-come-first-served (FCFS, also known as first-in-first-out, FIFO). The British are famous for patient and orderly FCFS queueing at bus stops and in the marketplace (“Oh, are you queueing?”). Other countries operate on a priority basis, with one class of waiting customers given priority service over other waiting customers. There is also round-robin queueing, where customers are again divided into classes (as in priority queueing) but each class of customer is given service in turn.

<a id="b66"></a>

### First-in-First-Out (FIFO)

<a id="b67"></a>

[Figure 4.11](net-4-2.md#b69) shows the queuing model abstraction for the FIFO link-scheduling discipline. Packets arriving at the link output queue wait for transmission if the link is currently busy transmitting another packet. If there is not sufficient buffering space to hold the arriving packet, the queue’s packet-discarding policy then determines whether the packet will be dropped (lost) or whether other packets will be removed from the queue to make space for the arriving packet, as discussed above. In our discussion below, we’ll ignore packet discard. When a packet is completely transmitted over the outgoing link (that is, receives service) it is removed from the queue.

<a id="b69"></a>

![Figure 4.11 · FIFO queueing abstraction — Packets wait for service before departing over a link.](../../assets/net/drawings/fig-4-11-en.svg)

<a id="b68"></a>

[Figure 4.11](net-4-2.md#b69): FIFO queueing abstraction

<a id="b70"></a>

The FIFO (also known as first-come-first-served, or FCFS) scheduling discipline selects packets for link transmission in the same order in which they arrived at the output link queue. We’re all familiar with FIFO queuing from service centers, where arriving customers join the back of the single waiting line, remain in order, and are then served when they reach the front of the line. [Figure 4.12](net-4-2.md#b72) shows the FIFO queue in operation. Packet arrivals are indicated by numbered arrows above the upper timeline, with the number indicating the order in which the packet arrived. Individual packet departures are shown below the lower timeline. The time that a packet spends in service (being transmitted) is indicated by the horizontal length of the rectangle between the two timelines. In our examples here, let’s assume that each packet takes three units of time to be transmitted. Under the FIFO discipline, packets leave in the same order in which they arrived. Note that after the departure of packet 4, the link remains idle (since packets 1 through 4 have been transmitted and removed from the queue) until the arrival of packet 5.

<a id="b72"></a>

![Figure 4.12 · FIFO queue in operation — Packets are served in arrival order. Each packet takes three time units. Departure order is 1, 2, 3, 4, 5. The link is idle from time 12 to 13.](../../assets/net/drawings/fig-4-12-en.svg)

<a id="b71"></a>

[Figure 4.12](net-4-2.md#b72): The FIFO queue in operation

<a id="b73"></a>

### Priority Queuing

<a id="b74"></a>

Under priority queuing, packets arriving at the output link are classified into priority classes upon arrival at the queue, as shown in [Figure 4.13](net-4-2.md#b76). In practice, a network operator may configure a queue so that packets carrying network management information (for example, as indicated by the source or destination <span style="border-bottom:1px dotted currentColor" data-gap="422-1">TCP/UDP</span> port number) receive priority over user traffic; additionally, real-time voice-over-IP packets might receive priority over non-real-time traffic such e-mail packets. Each priority class typically has its own queue. When choosing a packet to transmit, the priority queuing discipline will transmit a packet from the highest priority class that has a nonempty queue (that is, has packets waiting for transmission). The choice among packets in the same priority class is typically done in a FIFO manner.

<a id="b76"></a>

![Figure 4.13 · Priority queueing — Packets wait for service before departing over a link.](../../assets/net/drawings/fig-4-13-en.svg)

<a id="b75"></a>

[Figure 4.13](net-4-2.md#b76): The priority queueing model

<a id="b77"></a>

[Figure 4.14](net-4-2.md#b79) illustrates the operation of a priority queue with two priority classes. Packets <span style="border-bottom:1px dotted currentColor" data-gap="422-2">1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="422-3">3</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="422-4">4</span> belong to the high-priority class, and packets <span style="border-bottom:1px dotted currentColor" data-gap="422-5">2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="422-6">5</span> belong to the low-priority class. Packet <span style="border-bottom:1px dotted currentColor" data-gap="422-7">1</span> arrives and, finding the link idle, begins transmission. During the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="422-8">1</span>, packets <span style="border-bottom:1px dotted currentColor" data-gap="422-9">2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="422-10">3</span> arrive and are queued in the low-and high-priority queues, respectively. After the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="422-11">1</span>, packet <span style="border-bottom:1px dotted currentColor" data-gap="422-12">3</span> (a high-priority packet) is selected for transmission over packet <span style="border-bottom:1px dotted currentColor" data-gap="422-13">2</span> (which, even though it arrived earlier, is a low-priority packet). At the end of the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="422-14">3</span>, packet <span style="border-bottom:1px dotted currentColor" data-gap="422-15">2</span> then begins transmission. Packet <span style="border-bottom:1px dotted currentColor" data-gap="422-16">4</span> (a high-priority packet) arrives during the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="422-17">2</span> (a low-priority packet). Under a <strong>non-preemptive priority queuing</strong> discipline, the transmission of a packet is not interrupted once it has begun. In this case, packet <span style="border-bottom:1px dotted currentColor" data-gap="422-18">4</span> queues for transmission and begins being transmitted after the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="422-19">2</span> is completed.

<a id="b79"></a>

![Figure 4.14 · The priority queue in operation — Packets 1, 3 and 4 have priority over 2 and 5. Service is nonpreemptive. Each packet takes three time units. Departure order is 1, 3, 2, 4, 5. The link is idle from time 12 to 13.](../../assets/net/drawings/fig-4-14-en.svg)

<a id="b78"></a>

[Figure 4.14](net-4-2.md#b79): The priority queue in operation

<a id="b80"></a>

### Principles in Practice

<a id="b81"></a>

#### Net Neutrality

<a id="b82"></a>

We’ve seen that packet scheduling mechanisms (e.g., priority traffic scheduling disciplines such a strict priority, and WFQ) can be used to provide different levels of service to different “classes” of traffic. The definition of what precisely constitutes a “class” of traffic is up to an ISP to decide, but could be potentially based on any set of fields in the IP datagram header. For example, the port field in the IP datagram header could be used to classify datagrams according to the “well-know service” associated with that port: SNMP network management datagram (port <span style="border-bottom:1px dotted currentColor" data-gap="423-1">161)</span> might be assigned to a higher priority class than an IMAP e-mail protocol (ports <span style="border-bottom:1px dotted currentColor" data-gap="423-2">143</span> or <span style="border-bottom:1px dotted currentColor" data-gap="423-3">993)</span> datagram and therefore receive better service. An ISP could also potentially use a datagram’s source IP address to provide priority to datagrams being sent by certain companies (who have presumably paid the ISP for this privilege) over datagrams being sent from other companies (who have not paid); an ISP could even block traffic with a source IP address in a given company, or country. There are many <em>mechanisms</em> that would allow an ISP to provide different levels of service to different classes of traffic. The real question is what <em>policies</em> and <em>laws</em> determine what an ISP can actually do. Of course, these laws will vary by country; see \[Smithsonian 2017\] for a brief survey. Here, we’ll briefly consider US policy on what has come to be known as “net neutrality.”

<a id="b83"></a>

The term “net neutrality” doesn’t have a precise decision, but the March 2015 <em>Order on Protecting and Promoting an Open Internet</em> \[FCC 2015\] by the US Federal Communications Commission provides three “clear, bright line” rules that are now often associated with net neutrality:

<a id="b84"></a>

- “<strong>No Blocking.</strong> . . . A person engaged in the provision of broadband Internet access service, . . . shall not block lawful content, applications, services, or non-harmful devices, subject to reasonable network management.”

<a id="b85"></a>

- “<strong>No Throttling.</strong> . . . A person engaged in the provision of broadband Internet access service, . . . shall not impair or degrade lawful Internet traffic on the basis of Internet content, application, or service, or use of a non-harmful device, subject to reasonable network management.”

<a id="b86"></a>

- “<strong>No Paid Prioritization.</strong> . . . A person engaged in the provision of broadband Internet access service, . . . shall not engage in paid prioritization. “Paid prioritization” refers to the management of a broadband provider’s network to directly or indirectly favor some traffic over other traffic, including through use of techniques such as traffic shaping, prioritization, resource reservation, or other forms of preferential traffic management, . . .”

<a id="b87"></a>

Quite interestingly, before the Order, ISP behaviors violating the first two of these rules had been observed \[Faulhaber 2012\]. In 2005, an ISP in North Carolina agreed to stop its practice of blocking its customers from using Vonage, a voice-over-IP service that competed with its own telephone service. In 2007, Comcast was judged to be interfering with BitTorrent P2P traffic by internally creating and sending TCP RST packets to BitTorrent senders and receivers, which caused them to close their BitTorrent connection \[FCC 2008\].

<a id="b88"></a>

Both sides of the net neutrality debate have been argued strenuously, mostly focused on the extent to which net neutrality provides benefits to customers, while at the same time promoting innovation. See \[Peha 2006, Faulhaber 2012, Economides 2017, Madhyastha 2017\].

<a id="b89"></a>

The 2015 FCC <em>Order on Protecting and Promoting an Open Internet,</em> which banned ISPs from blocking, throttling, or providing paid prioritizing, was superseded by the 2017 FCC <em>Restoring Internet Freedom Order,</em> \[FCC 2017\] which rolled back these prohibitions and focused instead on ISP transparency. In 2024, the FCC reinstated much of the 2015 FCC Order (effectively rolling back the 2017 rollback) and also re-re-classified broadband Internet access service (BIAS) as “telecommunications service” rather than an “information service” \[FCC 2024\]. This seemingly innocuous reclassification, however, means that broadband Internet access service would be subject to significantly more US government regulation. With so much interest and so many changes, it’s probably safe to say we aren’t close to having seen the final chapter written on net neutrality in the United States, or elsewhere.

<a id="b90"></a>

### Round Robin and Weighted Fair Queuing (WFQ)

<a id="b91"></a>

Under the round robin queuing discipline, packets are sorted into classes as with priority queuing. However, rather than there being a strict service priority among classes, a round robin scheduler alternates service among the classes. In the simplest form of round robin scheduling, a class <span style="border-bottom:1px dotted currentColor" data-gap="425-1">1</span> packet is transmitted, followed by a class <span style="border-bottom:1px dotted currentColor" data-gap="425-2">2</span> packet, followed by a class <span style="border-bottom:1px dotted currentColor" data-gap="425-3">1</span> packet, followed by a class <span style="border-bottom:1px dotted currentColor" data-gap="425-4">2</span> packet, and so on. A so-called <strong>work-conserving queuing</strong> discipline will never allow the link to remain idle whenever there are packets (of any class) queued for transmission. A work-conserving round robin discipline that looks for a packet of a given class but finds none will immediately check the next class in the round robin sequence.

<a id="b92"></a>

[Figure 4.15](net-4-2.md#b94) illustrates the operation of a two-class round robin queue. In this example, packets <span style="border-bottom:1px dotted currentColor" data-gap="425-5">1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="425-6">2</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="425-7">4</span> belong to class <span style="border-bottom:1px dotted currentColor" data-gap="425-8">1</span>, and packets <span style="border-bottom:1px dotted currentColor" data-gap="425-9">3</span> and <span style="border-bottom:1px dotted currentColor" data-gap="425-10">5</span> belong to the second class. Packet <span style="border-bottom:1px dotted currentColor" data-gap="425-11">1</span> begins transmission immediately upon arrival at the output queue. Packets <span style="border-bottom:1px dotted currentColor" data-gap="425-12">2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="425-13">3</span> arrive during the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="425-14">1</span> and thus queue for transmission. After the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="425-15">1</span>, the link scheduler looks for a class <span style="border-bottom:1px dotted currentColor" data-gap="426-1">2</span> packet and thus transmits packet <span style="border-bottom:1px dotted currentColor" data-gap="426-2">3</span>. After the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="426-3">3</span>, the scheduler looks for a class <span style="border-bottom:1px dotted currentColor" data-gap="426-4">1</span> packet and thus transmits packet <span style="border-bottom:1px dotted currentColor" data-gap="426-5">2</span>. After the transmission of packet <span style="border-bottom:1px dotted currentColor" data-gap="426-6">2</span>, packet <span style="border-bottom:1px dotted currentColor" data-gap="426-7">4</span> is the only queued packet; it is thus transmitted immediately after packet <span style="border-bottom:1px dotted currentColor" data-gap="426-8">2</span>.

<a id="b94"></a>

![Figure 4.15 · The two-class round-robin queue in operation — Packets 1, 2 and 4 belong to the first class, 3 and 5 to the second. Classes take turns. Each packet takes three time units. Departure order is 1, 3, 2, 4, 5. The link is idle from time 12 to 13.](../../assets/net/drawings/fig-4-15-en.svg)

<a id="b93"></a>

[Figure 4.15](net-4-2.md#b94): The two-class robin queue in operation

<a id="b95"></a>

A generalized form of round robin queuing that has been widely implemented in routers is the so-called <strong>weighted fair queuing (WFQ) discipline</strong> \[Demers 1990; Parekh 1993. WFQ is illustrated in [Figure 4.16](net-4-2.md#b97). Here, arriving packets are classified and queued in the appropriate per-class waiting area. As in round robin scheduling, a WFQ scheduler will serve classes in a circular manner—first serving class <span style="border-bottom:1px dotted currentColor" data-gap="426-9">1</span>, then serving class <span style="border-bottom:1px dotted currentColor" data-gap="426-10">2</span>, then serving class <span style="border-bottom:1px dotted currentColor" data-gap="426-11">3</span>, and then (assuming there are three classes) repeating the service pattern. WFQ is also a work-conserving queuing discipline and thus will immediately move on to the next class in the service sequence when it finds an empty class queue.

<a id="b97"></a>

![Figure 4.16 · Weighted fair queueing — Arriving packets are classified into three queues served by one link with weights w₁, w₂ and w₃.](../../assets/net/drawings/fig-4-16-en.svg)

<a id="b96"></a>

[Figure 4.16](net-4-2.md#b97): Weighted fair queueing

<a id="b98"></a>

WFQ differs from round robin in that each class may receive a differential amount of service in any interval of time. Specifically, each class, $i,$ is assigned a weight, $w_i.$ Under WFQ, during any interval of time during which there are class $i$ packets to send, class $i$ will then be guaranteed to receive a fraction of service equal to $w_i/(\sum_j w_j),$ where the sum in the denominator is taken over all classes that also have packets queued for transmission. In the worst case, even if all classes have queued packets, class $i$ will still be guaranteed to receive a fraction $w_i/(\sum_j w_j)$ of the bandwidth, where in this worst case the sum in the denominator is over <em>all</em> classes. Thus, for a link with transmission rate $R,$ class $i$ will always achieve a throughput of at least $R\cdot w_i/(\sum_j w_j).$ Our description of WFQ has been idealized, as we have not considered the fact that packets are discrete and a packet’s transmission will not be interrupted to begin transmission of another packet; \[Demers 1990; Parekh 1993\] discuss this packetization issue.

> 中文第 8 版第 234 页　（仅供参校）第 8 版中第 i 类的服务份额为 wᵢ / Σwⱼ，分母对有分组排队的类别求和，若对全部类别求和，则速率为 R 的链路上该类的吞吐量下界为 Rwᵢ / Σwⱼ。
