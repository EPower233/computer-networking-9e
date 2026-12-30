# 6.4 Switched Local Area Networks

原版第 613–644 页 · [中文](../zh/net-6-4.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-6-4.html)

参校 · 中文第 8 版第 330 页 · 6.4 交换局域网

<a id="b0"></a>

Having covered broadcast networks and multiple access protocols in the previous section, let’s turn our attention next to switched local networks. [Figure 6.15](net-6-4.md#b2) shows a switched local network connecting three departments, two servers and a router with four switches. Because these switches operate at the link layer, they switch link-layer frames (rather than network-layer datagrams), don’t recognize network-layer addresses, and don’t use routing algorithms like OSPF to determine paths through the network of layer-<span style="border-bottom:1px dotted currentColor" data-gap="613-1">2</span> switches. Instead of using IP addresses, we will soon see that they use link-layer addresses to forward link-layer frames through the network of switches. We’ll begin our study of switched LANs by first covering link-layer addressing ([Section 6.4.1](net-6-4.md#b3)). We then examine the celebrated Ethernet protocol ([Section 6.4.2](net-6-4.md#b40)). After examining link-layer addressing and Ethernet, we’ll look at how link-layer switches operate ([Section 6.4.3](net-6-4.md#b73)), and then see ([Section 6.4.4](net-6-4.md#b113)) how these switches are often used to build large-scale LANs.

<a id="b2"></a>

![Figure 6.15 · An institutional network with four switches — Ports 1, 2 and 3 connect the departmental switches. Ports 4 and 5 serve the mail and Web servers. Port 6 reaches the router leading to the external internet.](../../assets/net/drawings/fig-6-15-en.svg)

<a id="b1"></a>

[Figure 6.15](net-6-4.md#b2): An institutional network connected together by four switches

<a id="b3"></a>

## 6.4.1 Link-Layer Addressing and ARP

<a id="b4"></a>

Hosts and routers have link-layer addresses. Now you might find this surprising, recalling from [Chapter 4](net-4.md) that hosts and routers have network-layer addresses as well. You might be asking, why in the world do we need to have addresses at both the network and link layers? In addition to describing the syntax and function of the link-layer addresses, in this section we hope to shed some light on why the two layers of addresses are useful and, in fact, indispensable. We’ll also cover the Address Resolution Protocol (ARP), which provides a mechanism to translate IP addresses to link-layer addresses.

<a id="b5"></a>

### MAC Addresses

<a id="b6"></a>

In truth, it is not hosts and routers that have link-layer addresses but rather their adapters (that is, network interfaces) that have link-layer addresses. A host or router with multiple network interfaces will thus have multiple link-layer addresses associated with it, just as it would also have multiple IP addresses associated with it. It’s important to note, however, that link-layer switches do not have link-layer addresses associated with their interfaces that connect to hosts and routers. This is because the job of the link-layer switch is to carry datagrams between hosts and routers; a switch does this job transparently, that is, without the host or router having to explicitly address the frame to the intervening switch. This is illustrated in [Figure 6.16](net-6-4.md#b8). A link-layer address is variously called a <strong>LAN address</strong>, a <strong>physical address</strong>, or a <strong>MAC address</strong>. Because MAC address seems to be the most popular term, we’ll henceforth refer to link-layer addresses as MAC addresses. For most LANs (including Ethernet and <span style="border-bottom:1px dotted currentColor" data-gap="614-1">802.11</span> wireless LANs), the MAC address is <span style="border-bottom:1px dotted currentColor" data-gap="614-2">6 bytes</span> long, giving $2^{48}$ possible MAC addresses. As shown in [Figure 6.16](net-6-4.md#b8), these <span style="border-bottom:1px dotted currentColor" data-gap="614-4">6-byte</span> addresses are typically expressed in hexadecimal notation, with each byte of the address expressed as a pair of hexadecimal numbers. Although MAC addresses were designed to be permanent, it is now possible to change an adapter’s MAC address via software. For the rest of this section, however, we’ll assume that an adapter’s MAC address is fixed.

<a id="b8"></a>

![Figure 6.16 · MAC addresses of LAN interfaces — The switch connects three hosts via its upper, left and lower sides and a router on the right. Leaders identify the MAC addresses of these four interfaces.](../../assets/net/drawings/fig-6-16-en.svg)

<a id="b7"></a>

[Figure 6.16](net-6-4.md#b8): Each interface connected to a LAN has a unique MAC address

<a id="b9"></a>

One interesting property of MAC addresses is that no two adapters have the same address. This might seem surprising given that adapters are manufactured in many countries by many companies. How does a company manufacturing adapters in Taiwan make sure that it is using different addresses from a company manufacturing adapters in Belgium? The answer is that the IEEE manages the MAC address space. In particular, when a company wants to manufacture adapters, it purchases a chunk of the address space consisting of $2^{24}$ addresses for a nominal fee. IEEE allocates the chunk of $2^{24}$ addresses by fixing the first <span style="border-bottom:1px dotted currentColor" data-gap="615-3">24 bits</span> of a MAC address and letting the company create unique combinations of the last <span style="border-bottom:1px dotted currentColor" data-gap="615-4">24 bits</span> for each adapter.

> 中文第 8 版第 332 页　（仅供参校）第 8 版示例中，IEEE 固定地址的前 24 比特，厂商自行分配后 24 比特，因此一个地址块含 2²⁴ 个地址。

<a id="b10"></a>

An adapter’s MAC address has a flat structure (as opposed to a hierarchical structure) and doesn’t change no matter where the adapter goes. A laptop with an Ethernet interface always has the same MAC address, no matter where the computer goes. A smartphone with an <span style="border-bottom:1px dotted currentColor" data-gap="616-1">802.11</span> interface always has the same MAC address, no matter where the smartphone goes. Recall that, in contrast, IP addresses have a hierarchical structure (that is, a network part and a host part), and a host’s IP addresses needs to be changed when the host moves, i.e., changes the network to which it is attached. An adapter’s MAC address is analogous to a person’s social security number, which also has a flat addressing structure and which doesn’t change no matter where the person goes. An IP address is analogous to a person’s postal address, which is hierarchical and which must be changed whenever a person moves. Just as a person may find it useful to have both a postal address and a social security number, it is useful for a host and router interfaces to have both a network-layer address and a MAC address.

<a id="b11"></a>

When an adapter wants to send a frame to some destination adapter, the sending adapter inserts the destination adapter’s MAC address into the frame and then sends the frame into the LAN. As we will soon see, a switch occasionally broadcasts an incoming frame onto all of its interfaces. We’ll see in [Chapter 7](net-7.md) that <span style="border-bottom:1px dotted currentColor" data-gap="616-2">802.11</span> also broadcasts frames. Thus, an adapter may receive a frame that isn’t addressed to it. Thus, when an adapter receives a frame, it will check to see whether the destination MAC address in the frame matches its own MAC address. If there is a match, the adapter extracts the enclosed datagram and passes the datagram up the protocol stack. If there isn’t a match, the adapter discards the frame, without passing the network-layer datagram up. Thus, the destination only will be interrupted when the frame is received.

<a id="b12"></a>

However, sometimes a sending adapter <em>does</em> want all the other adapters on the LAN to receive and <em>process</em> the frame it is about to send. In this case, the sending adapter inserts a special MAC <strong>broadcast address</strong> into the destination address field of the frame. For LANs that use <span style="border-bottom:1px dotted currentColor" data-gap="616-3">6-byte</span> addresses (such as Ethernet and <span style="border-bottom:1px dotted currentColor" data-gap="616-4">802.11</span>), the broadcast address is a string of <span style="border-bottom:1px dotted currentColor" data-gap="616-5">48</span> consecutive <span style="border-bottom:1px dotted currentColor" data-gap="616-6">1s</span> (that is, <span style="border-bottom:1px dotted currentColor" data-gap="616-7">FF-FF-FF-FF-FF-FF</span> in hexadecimal notation).

> 中文第 8 版第 332 页　（仅供参校）第 8 版将 6 字节 MAC 广播地址写为连续 48 个 1，十六进制表示为 FF-FF-FF-FF-FF-FF。

<a id="b13"></a>

### Address Resolution Protocol (ARP)

<a id="b14"></a>

Because there are both network-layer addresses (for example, Internet IP addresses) and link-layer addresses (that is, MAC addresses), there is a need to translate between them. For the Internet, this is the job of the <strong>Address Resolution Protocol (ARP)</strong> \[RFC 826\].

<a id="b15"></a>

To understand the need for a protocol such as ARP, consider the network shown in [Figure 6.17](net-6-4.md#b17). In this simple example, each host and router has a single IP address and single MAC address. As usual, IP addresses are shown in dotted-decimal notation and MAC addresses are shown in hexadecimal notation. For the purposes of this discussion, we will assume in this section that the switch broadcasts all frames; that is, whenever a switch receives a frame on one interface, it forwards the frame on all of its other interfaces. In the next section, we will provide a more accurate explanation of how switches operate.

<a id="b17"></a>

![Figure 6.17 · IP and MAC addresses of LAN interfaces — Host C at top, B at center, A at bottom and the router on the right each have an IP and a MAC address.](../../assets/net/drawings/fig-6-17-en.svg)

<a id="b16"></a>

[Figure 6.17](net-6-4.md#b17): Each interface on a LAN has an IP address and a MAC address

<a id="b18"></a>

### Principles in Practice

<a id="b19"></a>

#### Keeping the Layers Independent

<a id="b20"></a>

There are several reasons why hosts and router interfaces have MAC addresses in addition to network-layer addresses. First, LANs are designed for arbitrary network-layer protocols, not just for IP and the Internet. If adapters were assigned IP addresses rather than “neutral” MAC addresses, then adapters would not easily be able to support other network-layer protocols (for example, IPX or DECnet). Second, if adapters were to use network-layer addresses instead of MAC addresses, the network-layer address would have to be stored in the adapter RAM and reconfigured every time the adapter was moved (or powered up). Another option is to not use any addresses in the adapters and have each adapter pass the data (typically, an IP datagram) of each frame it receives up the protocol stack. The network layer could then check for a matching network-layer address. One problem with this option is that the host would be interrupted by every frame sent on the LAN, including by frames that were destined for other hosts on the same broadcast LAN. In summary, in order for the layers to be largely independent building blocks in a network architecture, different layers need to have their own addressing scheme. We have now seen three types of addresses: host names for the application layer, IP addresses for the network layer, and MAC addresses for the link layer.

<a id="b21"></a>

Now suppose that the host with IP address <span style="border-bottom:1px dotted currentColor" data-gap="618-1">222.222.222.220</span> wants to send an IP datagram to host <span style="border-bottom:1px dotted currentColor" data-gap="618-2">222.222.222.222</span>. In this example, both the source and destination are in the same subnet, in the addressing sense of [Section 4.3.3](net-4-3.md#b66). To send a datagram, the source must give its adapter not only the IP datagram but also the MAC address for destination <span style="border-bottom:1px dotted currentColor" data-gap="618-3">222.222.222.222</span>. The sending adapter will then construct a link-layer frame containing the destination’s MAC address and send the frame into the LAN.

> See also  [Section 4.3.2](net-4-3.md#b17) How to tell whether interfaces share a subnet

<a id="b22"></a>

The important question addressed in this section is, How does the sending host determine the MAC address for the destination host with IP address <span style="border-bottom:1px dotted currentColor" data-gap="619-1">222.222.222.222</span>? As you might have guessed, it uses ARP. An ARP module in the sending host takes any IP address on the same LAN as input, and returns the corresponding MAC address. In the example at hand, sending host <span style="border-bottom:1px dotted currentColor" data-gap="619-2">222.222.222.220</span> provides its ARP module the IP address <span style="border-bottom:1px dotted currentColor" data-gap="619-3">222.222.222.222</span>, and the ARP module returns the corresponding MAC address <span style="border-bottom:1px dotted currentColor" data-gap="619-4">49-BD-D2-C7-56-2A</span>.

> 中文第 8 版第 334 页　（仅供参校）第 8 版的同一局域网示例中，发送方为 222.222.222.220，目标 IP 地址为 222.222.222.222，ARP 返回的 MAC 地址为 49-BD-D2-C7-56-2A。

<a id="b23"></a>

So we see that ARP resolves an IP address to a MAC address. In many ways it is analogous to DNS (studied in [Section 2.5](net-2-5.md)), which resolves host names to IP addresses. However, one important difference between the two resolvers is that DNS resolves host names for hosts anywhere in the Internet, whereas ARP resolves IP addresses only for hosts and router interfaces on the same subnet. If a node in California were to try to use ARP to resolve the IP address for a node in Mississippi, ARP would return with an error.

> See also  [Section 2.4](net-2-4.md) How DNS maps hostnames to IP addresses

<a id="b24"></a>

Now that we have explained what ARP does, let’s look at how it works. Each host and router has an <strong>ARP table</strong> in its memory, which contains mappings of IP addresses to MAC addresses. [Figure 6.18](net-6-4.md#b26) shows what an ARP table in host <span style="border-bottom:1px dotted currentColor" data-gap="619-5">222.222.222.220</span> might look like. The ARP table also contains a time-to-live (TTL) value, which indicates when each mapping will be deleted from the table. Note that a table does not necessarily contain an entry for every host and router on the subnet; some may have never been entered into the table, and others may have expired. A typical expiration time for an entry is <span style="border-bottom:1px dotted currentColor" data-gap="619-6">20</span> minutes from when an entry is placed in an ARP table.

<a id="b26"></a>

| IP Address | MAC Address | TTL |
| --- | --- | --- |
| `222.222.222.221` | `88-B2-2F-54-1A-0F` | `13:45:00` |
| `222.222.222.223` | `5C-66-AB-90-75-B1` | `13:52:00` |

<a id="b25"></a>

[Figure 6.18](net-6-4.md#b26): A possible ARP table in 222.222.222.220

<a id="b27"></a>

Now suppose that host <span style="border-bottom:1px dotted currentColor" data-gap="619-7">222.222.222.220</span> wants to send a datagram that is IP-addressed to another host or router on that subnet. The sending host needs to obtain the MAC address of the destination given the IP address. This task is easy if the sender’s ARP table has an entry for the destination node. But what if the ARP table doesn’t currently have an entry for the destination? In particular, suppose <span style="border-bottom:1px dotted currentColor" data-gap="620-1">222.222.222.220</span> wants to send a datagram to <span style="border-bottom:1px dotted currentColor" data-gap="620-2">222.222.222.222</span>. In this case, the sender uses the ARP protocol to resolve the address. First, the sender constructs a special packet called an <strong>ARP packet</strong>. An ARP packet has several fields, including the sending and receiving IP and MAC addresses. Both ARP query and response packets have the same format. The purpose of the ARP query packet is to query all the other hosts and routers on the subnet to determine the MAC address corresponding to the IP address that is being resolved.

<a id="b28"></a>

Returning to our example, <span style="border-bottom:1px dotted currentColor" data-gap="620-3">222.222.222.220</span> passes an ARP query packet to the adapter along with an indication that the adapter should send the packet to the MAC broadcast address, namely, <span style="border-bottom:1px dotted currentColor" data-gap="620-4">FF-FF-FF-FF-FF-FF</span>. The adapter encapsulates the ARP packet in a link-layer frame, uses the broadcast address for the frame’s destination address, and transmits the frame into the subnet. Recalling our social security number/postal address analogy, an ARP query is equivalent to a person shouting out in a crowded room of cubicles in some company (say, AnyCorp): “What is the social security number of the person whose postal address is Cubicle <span style="border-bottom:1px dotted currentColor" data-gap="620-5">13</span>, Room <span style="border-bottom:1px dotted currentColor" data-gap="620-6">112</span>, AnyCorp, Palo Alto, California?” The frame containing the ARP query is received by all the other adapters on the subnet, and (because of the broadcast address) each adapter passes the ARP packet within the frame up to its ARP module. Each of these ARP modules checks to see if its IP address matches the destination IP address in the ARP packet. The one with a match sends back to the querying host a response ARP packet with the desired mapping. The querying host <span style="border-bottom:1px dotted currentColor" data-gap="620-7">222.222.222.220</span> can then update its ARP table and send its IP datagram, encapsulated in a link-layer frame whose destination MAC is that of the host or router responding to the earlier ARP query.

<a id="b29"></a>

There are a couple of interesting things to note about the ARP protocol. First, the query ARP message is sent within a broadcast frame, whereas the response ARP message is sent within a standard frame. Before reading on you should think about why this is so. Second, ARP is plug-and-play; that is, an ARP table gets built automatically—it doesn’t have to be configured by a system administrator. And if a host becomes disconnected from the subnet, its entry is eventually deleted from the other ARP tables in the subnet.

<a id="b30"></a>

Students often wonder if ARP is a link-layer protocol or a network-layer protocol. As we’ve seen, an ARP packet is encapsulated within a link-layer frame and thus lies architecturally above the link layer. However, an ARP packet has fields containing link-layer addresses and thus is arguably a link-layer protocol, but it also contains network-layer addresses and thus is also arguably a network-layer protocol. In the end, ARP is probably best considered a protocol that straddles the boundary between the link and network layers — not fitting neatly into the simple layered protocol stack we studied in [Chapter 1](net-1.md). Such are the complexities of real-world protocols!

<a id="b31"></a>

### Sending a Datagram off the Subnet

<a id="b32"></a>

It should now be clear how ARP operates when a host wants to send a datagram to another host <em>on the same subnet</em>. But now let’s look at the more complicated situation when a host on a subnet wants to send a network-layer datagram to a host <em>off the subnet</em> (that is, across a router onto another subnet). Let’s discuss this issue in the context of [Figure 6.19](net-6-4.md#b34), which shows a simple network consisting of two subnets interconnected by a router.

<a id="b34"></a>

![Figure 6.19 · Two subnets interconnected by a router — The router has IP address 111.111.111.110 on its left and 222.222.222.220 on its right. Each interface connects to two hosts via a switch.](../../assets/net/drawings/fig-6-19-en.svg)

**Data from the figure**

Addresses on the two subnets

| Interface | IP address | MAC address |
| --- | --- | --- |
| Upper-left host | 111.111.111.111 | 74-29-9C-E8-FF-55 |
| Lower-left host | 111.111.111.112 | CC-49-DE-D0-AB-7D |
| Router, left | 111.111.111.110 | E6-E9-00-17-BB-4B |
| Router, right | 222.222.222.220 | 1A-23-F9-CD-06-9B |
| Upper-right host | 222.222.222.221 | 88-B2-2F-54-1A-0F |
| Lower-right host | 222.222.222.222 | 49-BD-D2-C7-56-2A |

<a id="b33"></a>

[Figure 6.19](net-6-4.md#b34): Two subnets interconnected by a router

<a id="b35"></a>

There are several interesting things to note about [Figure 6.19](net-6-4.md#b34). Each host has exactly one IP address and one adapter. But, as discussed in [Chapter 4](net-4.md), a router has an IP address for <em>each</em> of its interfaces. For each router interface there is also an ARP module (in the router) and an adapter. Because the router in [Figure 6.19](net-6-4.md#b34) has two interfaces, it has two IP addresses, two ARP modules, and two adapters. Of course, each adapter in the network has its own MAC address.

<a id="b36"></a>

Also note that Subnet 1 has the network address <span style="border-bottom:1px dotted currentColor" data-gap="622-1">111.111.111/24</span> and that Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-2">2</span> has the network address <span style="border-bottom:1px dotted currentColor" data-gap="622-3">222.222.222/24</span>. Thus, all of the interfaces connected to Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-4">1</span> have addresses of the form <span style="border-bottom:1px dotted currentColor" data-gap="622-5">111.111.111.xxx</span> and all of the interfaces connected to Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-6">2</span> have addresses of the form <span style="border-bottom:1px dotted currentColor" data-gap="622-7">222.222.222.xxx</span>.

> 中文第 8 版第 335 页　（仅供参校）第 8 版图 6-19 的两个子网分别为 111.111.111/24 和 222.222.222/24，相应的接口地址形式为 111.111.111.xxx 和 222.222.222.xxx。

<a id="b37"></a>

Now let’s examine how a host on Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-8">1</span> would send a datagram to a host on Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-9">2</span>. Specifically, suppose that host <span style="border-bottom:1px dotted currentColor" data-gap="622-10">111.111.111.111</span> wants to send an IP datagram to a host <span style="border-bottom:1px dotted currentColor" data-gap="622-11">222.222.222.222</span>. The sending host passes the datagram to its adapter, as usual. But the sending host must also indicate to its adapter an appropriate destination MAC address. What MAC address should the adapter use? One might be tempted to guess that the appropriate MAC address is that of the adapter for host <span style="border-bottom:1px dotted currentColor" data-gap="622-12">222.222.222.222</span>, namely, <span style="border-bottom:1px dotted currentColor" data-gap="622-13">49-BD-D2-C7-56-2A</span>. This guess, however, would be wrong! If the sending adapter were to use that MAC address, then none of the adapters on Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-14">1</span> would bother to pass the IP datagram up to its network layer, since the frame’s destination address would not match the MAC address of any adapter on Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-15">1</span>. The datagram would just die and go to datagram heaven.

> 中文第 8 版第 336 页　（仅供参校）第 8 版中，从 111.111.111.111 发往 222.222.222.222 的数据报，在第一跳使用路由器接口 111.111.111.110 的 MAC 地址 E6-E9-00-17-BB-4B。

<a id="b38"></a>

If we look carefully at [Figure 6.19](net-6-4.md#b34), we see that in order for a datagram to go from <span style="border-bottom:1px dotted currentColor" data-gap="622-16">111.111.111.111</span> to a host on Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-17">2</span>, the datagram must first be sent to the router interface <span style="border-bottom:1px dotted currentColor" data-gap="622-18">111.111.111.110</span>, which is the IP address of the first-hop router on the path to the final destination. Thus, the appropriate MAC address for the frame is the address of the adapter for router interface <span style="border-bottom:1px dotted currentColor" data-gap="622-19">111.111.111.110</span>, namely, <span style="border-bottom:1px dotted currentColor" data-gap="622-20">E6-E9-00-17-BB-4B</span>. How does the sending host acquire the MAC address for <span style="border-bottom:1px dotted currentColor" data-gap="622-21">111.111.111.110</span>? By using ARP, of course! Once the sending adapter has this MAC address, it creates a frame (containing the datagram addressed to <span style="border-bottom:1px dotted currentColor" data-gap="622-22">222.222.222.222</span>) and sends the frame into Subnet 1. The router adapter on Subnet <span style="border-bottom:1px dotted currentColor" data-gap="622-23">1</span> sees that the link-layer frame is addressed to it, and therefore passes the frame to the network layer of the router. Hooray—the IP datagram has successfully been moved from source host to the router! But we are not finished. We still have to move the datagram from the router to the destination. The router now has to determine the correct interface on which the datagram is to be forwarded. As discussed in [Chapter 4](net-4.md), this is done by consulting a forwarding table in the router. The forwarding table tells the router that the datagram is to be forwarded via router interface <span style="border-bottom:1px dotted currentColor" data-gap="623-1">222.222.222.220</span>. This interface then passes the datagram to its adapter, which encapsulates the datagram in a new frame and sends the frame into Subnet <span style="border-bottom:1px dotted currentColor" data-gap="623-2">2</span>. This time, the destination MAC address of the frame is indeed the MAC address of the ultimate destination. And how does the router obtain this destination MAC address? From ARP, of course!

<a id="b39"></a>

ARP for Ethernet is defined in RFC 826. A nice introduction to ARP is given in the TCP/IP tutorial, RFC 1180. We’ll explore ARP in more detail in the homework problems.

<a id="b40"></a>

## 6.4.2 Ethernet

<a id="b41"></a>

Ethernet has pretty much taken over the wired LAN market. In the 1980s and the early 1990s, Ethernet faced many challenges from other LAN technologies, including token ring, FDDI, and ATM. Some of these other technologies succeeded in capturing a part of the LAN market for a few years. But since its invention in the mid-1970s, Ethernet has continued to evolve and grow and has held on to its dominant position. Today, Ethernet is by far the most prevalent wired LAN technology, and it is likely to remain so for the foreseeable future. One might say that Ethernet has been to local area networking what the Internet has been to global networking.

<a id="b42"></a>

There are many reasons for Ethernet’s success. First, Ethernet was the first widely deployed high-speed LAN. Because it was deployed early, network administrators became intimately familiar with Ethernet—its wonders and its quirks—and were reluctant to switch over to other LAN technologies when they came on the scene. Second, token ring, FDDI, and ATM were more complex and expensive than Ethernet, which further discouraged network administrators from switching over. Third, the most compelling reason to switch to another LAN technology (such as FDDI or ATM) was usually the higher data rate of the new technology; however, Ethernet always fought back, producing versions that operated at equal data rates or higher. Switched Ethernet was also introduced in the early 1990s, which further increased its effective data rates. Finally, because Ethernet has been so popular, Ethernet hardware (in particular, adapters and switches) has become a commodity and is remarkably cheap.

<a id="b43"></a>

The original Ethernet LAN was invented in the mid-1970s by Bob Metcalfe and David Boggs. The original Ethernet LAN used a coaxial bus to interconnect the nodes. Bus topologies for Ethernet actually persisted throughout the 1980s and into the mid-1990s. Ethernet with a bus topology is a broadcast LAN—all transmitted frames travel to and are processed by <em>all</em> adapters connected to the bus. Recall that we covered Ethernet’s CSMA/CD multiple access protocol with binary exponential backoff in [Section 6.3.2](net-6-3.md#b26).

<a id="b44"></a>

By the late 1990s, most companies and universities had replaced their LANs with Ethernet installations using a hub-based star topology. In such an installation the hosts (and routers) are directly connected to a hub with twisted-pair copper wire. A <strong>hub</strong> is a physical-layer device that acts on individual bits rather than frames. When a bit, representing a zero or a one, arrives from one interface, the hub simply re-creates the bit, boosts its energy strength, and transmits the bit onto all the other interfaces. Thus, Ethernet with a hub-based star topology is also a broadcast LAN—whenever a hub receives a bit from one of its interfaces, it sends a copy out on all of its other interfaces. In particular, if a hub receives frames from two different interfaces at the same time, a collision occurs and the nodes that created the frames must retransmit.

<a id="b45"></a>

In the early 2000s, Ethernet experienced yet another major evolutionary change. Ethernet installations continued to use a star topology, but the hub at the center was replaced with a <strong>switch</strong>. We’ll be examining switched Ethernet in depth later in this chapter. For now, we only mention that a switch is not only “collision-less” but is also a bona-fide store-and-forward packet switch; but unlike routers, which operate up through layer <span style="border-bottom:1px dotted currentColor" data-gap="624-1">3</span>, a switch operates only up through layer <span style="border-bottom:1px dotted currentColor" data-gap="624-2">2</span>.

<a id="b46"></a>

### Ethernet Frame Structure

<a id="b47"></a>

We can learn a lot about Ethernet by examining the Ethernet frame, which is shown in [Figure 6.20](net-6-4.md#b49). To give this discussion about Ethernet frames a tangible context, let’s consider sending an IP datagram from one host to another host, with both hosts on the same Ethernet LAN (for example, the Ethernet LAN in [Figure 6.17](net-6-4.md#b17).) (Although the payload of our Ethernet frame is an IP datagram, we note that an Ethernet frame can carry other network-layer packets as well.) Let the sending adapter, adapter A, have the MAC address <span style="border-bottom:1px dotted currentColor" data-gap="625-1">AA-AA-AA-AA-AA-AA</span> and the receiving adapter, adapter B, have the MAC address <span style="border-bottom:1px dotted currentColor" data-gap="625-2">BB-BB-BB-BB-BB-BB</span>. The sending adapter encapsulates the IP datagram within an Ethernet frame and passes the frame to the physical layer. The receiving adapter receives the frame from the physical layer, extracts the IP datagram, and passes the IP datagram to the network layer. In this context, let’s now examine the six fields of the Ethernet frame, as shown in [Figure 6.20](net-6-4.md#b49).

<a id="b49"></a>

|   |   |   |   |   |   |
| --- | --- | --- | --- | --- | --- |
| Preamble | Dest. address | Source address | Type | Data… | CRC |

<a id="b48"></a>

[Figure 6.20](net-6-4.md#b49): Ethernet frame structure

<a id="b50"></a>

- <em>Data field (</em><span style="border-bottom:1px dotted currentColor" data-gap="625-3">46</span> <em>to</em> <span style="border-bottom:1px dotted currentColor" data-gap="625-4">1,500 bytes</span><em>)</em>. This field carries the IP datagram. The maximum transmission unit (MTU) of Ethernet is <span style="border-bottom:1px dotted currentColor" data-gap="625-5">1,500 bytes</span>. This means that if the IP datagram exceeds <span style="border-bottom:1px dotted currentColor" data-gap="625-6">1,500 bytes,</span> then the host has to fragment the datagram, as discussed in [Section 4.3.2](net-4-3.md#b17). The minimum size of the data field is <span style="border-bottom:1px dotted currentColor" data-gap="625-7">46 bytes</span>. This means that if the IP datagram is less than <span style="border-bottom:1px dotted currentColor" data-gap="625-8">46</span> bytes, the data field has to be “stuffed” to fill it out to <span style="border-bottom:1px dotted currentColor" data-gap="625-9">46 bytes</span>. When stuffing is used, the data passed to the network layer contains the stuffing as well as an IP datagram. The network layer uses the length field in the IP datagram header to remove the stuffing.

> 中文第 8 版第 337 页　（仅供参校）第 8 版以太网帧的数据字段为 46 至 1 500 字节，少于 46 字节时需要填充，MTU 为 1 500 字节。

> See also  [Section 4.3.1](net-4-3.md#b2) A brief introduction to IPv4 fragmentation and its header fields

<a id="b51"></a>

- <em>Destination address</em> <span style="border-bottom:1px dotted currentColor" data-gap="626-1">(6 bytes)</span>. This field contains the MAC address of the destination adapter, <span style="border-bottom:1px dotted currentColor" data-gap="626-2">BB-BB-BB-BB-BB-BB</span>. When adapter B receives an Ethernet frame whose destination address is either <span style="border-bottom:1px dotted currentColor" data-gap="626-3">BB-BB-BB-BB-BB-BB</span> or the MAC broadcast address, it passes the contents of the frame’s data field to the network layer; if it receives a frame with any other MAC address, it discards the frame.

<a id="b52"></a>

- <em>Source address (</em><span style="border-bottom:1px dotted currentColor" data-gap="626-4">6 bytes</span><em>)</em>. This field contains the MAC address of the adapter that transmits the frame onto the LAN, in this example, <span style="border-bottom:1px dotted currentColor" data-gap="626-5">AA-AA-AA-AA-AA-AA</span>.

<a id="b53"></a>

- <em>Type field</em> <span style="border-bottom:1px dotted currentColor" data-gap="626-6">(2 bytes)</span>. The type field permits Ethernet to multiplex network-layer protocols. To understand this, we need to keep in mind that hosts can use other network-layer protocols besides IP. In fact, a given host may support multiple network-layer protocols using different protocols for different applications. For this reason, when the Ethernet frame arrives at adapter B, adapter B needs to know to which network-layer protocol it should pass (that is, demultiplex) the contents of the data field. IP and other network-layer protocols (for example, Novell IPX or AppleTalk) each have their own, standardized type number. Furthermore, the ARP protocol (discussed in the previous section) has its own type number, and if the arriving frame contains an ARP packet (i.e., has a type field of <span style="border-bottom:1px dotted currentColor" data-gap="626-7">0806</span> hexadecimal), the ARP packet will be demultiplexed up to the ARP protocol. Note that the type field is analogous to the protocol field in the network-layer datagram and the port-number fields in the transport-layer segment; all of these fields serve to glue a protocol at one layer to a protocol at the layer above.

> 中文第 8 版第 338 页　（仅供参校）第 8 版的以太网类型字段为 2 字节，ARP 对应的类型值为十六进制 0806。

<a id="b54"></a>

- <em>Cyclic redundancy check (CRC) (</em><span style="border-bottom:1px dotted currentColor" data-gap="626-8">4 bytes</span><em>)</em>. As discussed in [Section 6.2.3](net-6-2.md#b20), the purpose of the CRC field is to allow the receiving adapter, adapter B, to detect bit errors in the frame.

> 中文第 8 版第 338 页　（仅供参校）第 8 版在此标明以太网帧的 CRC 字段长度为 4 字节。

<a id="b55"></a>

- <em>Preamble (</em><span style="border-bottom:1px dotted currentColor" data-gap="627-1">8 bytes</span><em>)</em>. The Ethernet frame begins with an <span style="border-bottom:1px dotted currentColor" data-gap="627-2">8-byte</span> preamble field. Each of the first <span style="border-bottom:1px dotted currentColor" data-gap="627-3">7 bytes</span> of the preamble has a value of <span style="border-bottom:1px dotted currentColor" data-gap="627-4">10101010, and</span> the last byte is <span style="border-bottom:1px dotted currentColor" data-gap="627-5">10101011</span>. The first <span style="border-bottom:1px dotted currentColor" data-gap="627-6">7 bytes</span> of the preamble serve to “wake up” the receiving adapters and to synchronize their clocks to that of the sender’s clock. Why should the clocks be out of synchronization? Keep in mind that adapter A aims to transmit the frame at <span style="border-bottom:1px dotted currentColor" data-gap="627-7">10 Mbps</span>, <span style="border-bottom:1px dotted currentColor" data-gap="627-8">100 Mbps</span>, or <span style="border-bottom:1px dotted currentColor" data-gap="627-9">1 Gbps</span>, depending on the type of Ethernet LAN. However, because nothing is absolutely perfect, adapter A will not transmit the frame at exactly the target rate; there will always be some <em>drift</em> from the target rate, a drift which is not <span style="border-bottom:1px dotted currentColor" data-gap="627-13">known in advance to the other adapters on the LAN. A receiving adapter can synchronize its clock with adapter A’s by locking onto the bits in the first 7 bytes of the preamble. The last two bits of byte 8, the first pair of consecutive 1s, tell adapter B that the frame’s contents are about to follow.</span>

> 中文第 8 版第 338 页　（仅供参校）第 8 版将前同步码计为 8 字节，前 7 字节均为 10101010，最后一字节为 10101011，传输速率举例为 10 Mbps、100 Mbps、1 Gbps。

<a id="b56"></a>

All of the Ethernet technologies provide connectionless service to the network layer. That is, when adapter A wants to send a datagram to adapter B, adapter A encapsulates the datagram in an Ethernet frame and sends the frame into the LAN, without first handshaking with adapter B. This layer-<span style="border-bottom:1px dotted currentColor" data-gap="627-10">2</span> connectionless service is analogous to IP’s layer-<span style="border-bottom:1px dotted currentColor" data-gap="627-11">3</span> datagram service and UDP’s layer-<span style="border-bottom:1px dotted currentColor" data-gap="627-12">4</span> connectionless service.

<a id="b57"></a>

Ethernet technologies provide an unreliable service to the network layer. Specifically, when adapter B receives a frame from adapter A, it runs the frame through a CRC check, but neither sends an acknowledgment when a frame passes the CRC check nor sends a negative acknowledgment when a frame fails the CRC check. When a frame fails the CRC check, adapter B simply discards the frame. Thus, adapter A has no idea whether its transmitted frame reached adapter B and passed the CRC check. This lack of reliable transport (at the link layer) helps to make Ethernet simple and cheap. But it also means that the stream of datagrams passed to the network layer can have gaps.

<a id="b58"></a>

### Case History

<a id="b59"></a>

#### Bob Metcalfe And Ethernet

<a id="b60"></a>

As a PhD student at Harvard University in the early 1970s, Bob Metcalfe worked on the ARPAnet at MIT. During his studies, he also became exposed to Abramson’s work on ALOHA and random access protocols. After completing his PhD and just before beginning a job at Xerox Palo Alto Research Center (Xerox PARC), he visited Abramson and his University of Hawaii colleagues for three months, getting a firsthand look at ALOHAnet. At Xerox PARC, Metcalfe became exposed to Alto computers, which in many ways were the forerunners of the personal computers of the 1980s. Metcalfe saw the need to network these computers in an inexpensive manner. So armed with his knowledge about ARPAnet, ALOHAnet, and random access protocols, Metcalfe—along with colleague David Boggs—invented Ethernet.

<a id="b61"></a>

Metcalfe and Boggs’s original Ethernet ran at <span style="border-bottom:1px dotted currentColor" data-gap="628-1">2.94 Mbps</span> and linked up to <span style="border-bottom:1px dotted currentColor" data-gap="628-2">256</span> hosts separated by up to one mile. Metcalfe and Boggs succeeded at getting most of the researchers at Xerox PARC to communicate through their Alto computers. Metcalfe then forged an alliance between Xerox, Digital, and Intel to establish Ethernet as a <span style="border-bottom:1px dotted currentColor" data-gap="628-3">10 Mbps</span> Ethernet standard, ratified by the IEEE. Xerox did not show much interest in commercializing Ethernet. In 1979, Metcalfe formed his own company, <span style="border-bottom:1px dotted currentColor" data-gap="628-4">3</span>Com, which developed and commercialized networking technology, including Ethernet technology. In particular, <span style="border-bottom:1px dotted currentColor" data-gap="628-5">3</span>Com developed and marketed Ethernet cards in the early 1980s for the immensely popular IBM PCs.

> 中文第 8 版第 339 页　（仅供参校）第 8 版记载最初的以太网速率为 2.94 Mbps，最多连接 256 台主机，后来的标准为 10 Mbps，Metcalfe 创办的公司名为 3Com。

<a id="b62"></a>

In 2022, Metcalfe received the ACM A.M. Turing Award (often referred to as the “Nobel Prize of Computer Science”) for the invention, standardization, and commercialization of Ethernet \[ACM 2022\].

<a id="b63"></a>

If there are gaps due to discarded Ethernet frames, does the application at Host B see gaps as well? As we learned in [Chapter 3](net-3.md), this depends on whether the application is using UDP or TCP. If the application is using UDP, then the application in Host B will indeed see gaps in the data. On the other hand, if the application is using TCP, then TCP in Host B will not acknowledge the data contained in discarded frames, causing TCP in Host A to retransmit. Note that when TCP retransmits data, the data will eventually return to the Ethernet adapter at which it was discarded. Thus, in this sense, Ethernet does retransmit data, although Ethernet is unaware of whether it is transmitting a brand-new datagram with brand-new data, or a datagram that contains data that has already been transmitted at least once.

<a id="b64"></a>

### Ethernet Technologies

<a id="b65"></a>

In our discussion above, we’ve referred to Ethernet as if it were a single protocol standard. But in fact, Ethernet comes in <em>many</em> different flavors, with somewhat bewildering acronyms such as <span style="border-bottom:1px dotted currentColor" data-gap="629-1">10BASE-T</span>, <span style="border-bottom:1px dotted currentColor" data-gap="629-2">10BASE-2</span>, <span style="border-bottom:1px dotted currentColor" data-gap="629-3">100BASE-T</span>, <span style="border-bottom:1px dotted currentColor" data-gap="629-4">1000BASE-LX</span>, <span style="border-bottom:1px dotted currentColor" data-gap="629-5">10GBASE-T</span> and <span style="border-bottom:1px dotted currentColor" data-gap="629-6">40GBASE-T</span>. These and many other Ethernet technologies have been standardized over the years by the <span style="border-bottom:1px dotted currentColor" data-gap="629-7">IEEE 802.3</span> CSMA/CD (Ethernet) working group \[IEEE 802.3 2020\]. While these acronyms may appear bewildering, there is actually considerable order here. The first part of the acronym refers to the speed of the standard: <span style="border-bottom:1px dotted currentColor" data-gap="629-8">10</span>, <span style="border-bottom:1px dotted currentColor" data-gap="629-9">100</span>, <span style="border-bottom:1px dotted currentColor" data-gap="629-10">1000, 10G</span>, or <span style="border-bottom:1px dotted currentColor" data-gap="629-11">40G</span>, for <span style="border-bottom:1px dotted currentColor" data-gap="629-12">10</span> Megabit (per second), <span style="border-bottom:1px dotted currentColor" data-gap="629-13">100</span> Megabit, Gigabit, <span style="border-bottom:1px dotted currentColor" data-gap="629-14">10</span> Gigabit and <span style="border-bottom:1px dotted currentColor" data-gap="629-15">40</span> Gigabit Ethernet, respectively. “BASE” refers to baseband Ethernet, meaning that the physical media only carries Ethernet traffic; almost all of the <span style="border-bottom:1px dotted currentColor" data-gap="629-16">802.3</span> standards are for baseband Ethernet. The final part of the acronym refers to the physical media itself; Ethernet is both a link-layer <em>and</em> a physical-layer specification and is carried over a variety of physical media including coaxial cable, copper wire, and fiber. Generally, a “T” refers to twisted-pair copper wires.

<a id="b66"></a>

Historically, an Ethernet was initially conceived of as a segment of coaxial cable. The early <span style="border-bottom:1px dotted currentColor" data-gap="629-17">10BASE-2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="629-18">10BASE-5</span> standards specify <span style="border-bottom:1px dotted currentColor" data-gap="629-19">10 Mbps</span> Ethernet over two types of coaxial cable, each limited in length to <span style="border-bottom:1px dotted currentColor" data-gap="629-20">500 meters</span>. Longer runs could be obtained by using a <strong>repeater</strong>— a physical-layer device that receives a signal on the input side, and regenerates the signal on the output side. A coaxial cable corresponds nicely to our view of Ethernet as a broadcast medium—all frames transmitted by one interface are received at other interfaces, and Ethernet’s CSMA/CD protocol nicely solves the multiple access problem. Nodes simply <span style="border-bottom:1px dotted currentColor" data-gap="630-1">attach to the cable, and we have a LAN!</span>

<a id="b67"></a>

Ethernet has passed through a series of evolutionary steps over the years, and today’s Ethernet is very different from the original bus-topology designs using coaxial cable. In most installations today, nodes are connected to a switch via point-to-point segments made of copper wires or fiber-optic cables, as shown in [Figures 6.15](net-6-4.md#b2)–[6.17](net-6-4.md#b17).

<a id="b68"></a>

By the <span data-gap="630-2">[…]</span>, various standards were in place for Gigabit Ethernet, which as its name would suggest, transmits bits at a Gigabit per second. The original Ethernet MAC protocol and frame format from earlier <span style="border-bottom:1px dotted currentColor" data-gap="630-3">10 Mbps</span> and <span style="border-bottom:1px dotted currentColor" data-gap="630-4">100 Mbps</span> were preserved. But higher-speed physical layers were defined for twisted-pair copper wire <span style="border-bottom:1px dotted currentColor" data-gap="630-5">(1000BASE-T)</span>, optical fiber (<span style="border-bottom:1px dotted currentColor" data-gap="630-6">1000BASE-SX</span>, <span style="border-bottom:1px dotted currentColor" data-gap="630-7">1000BASE-LX</span>, <span style="border-bottom:1px dotted currentColor" data-gap="630-8">1000BASE-LX10</span>, <span style="border-bottom:1px dotted currentColor" data-gap="630-9">1000BASE-BX10</span>) and copper cable <span style="border-bottom:1px dotted currentColor" data-gap="630-10">(1000BASE-CX)</span>. Allowable Ethernet distances range <span style="border-bottom:1px dotted currentColor" data-gap="630-11">from tens</span> of meters (for twisted pair) to <span style="border-bottom:1px dotted currentColor" data-gap="630-12">tens</span> of kilometers for some optical physical layers. [Figure 6.21](net-6-4.md#b70) shows these different standards and the common Ethernet MAC protocol and frame format. While Gigabit Ethernet remains in use today, higher speed Ethernet standards have been developed for <span data-gap="630-13">[…]</span>, <span data-gap="630-14">[…]</span>, <span data-gap="630-15">[…]</span>, <span data-gap="630-16">[…]</span>, and <span data-gap="630-17">[…]</span>.

<a id="b70"></a>

| Layer | Ethernet |
| --- | --- |
| Application |   |
| Transport |   |
| Network |   |
| Link | MAC protocol and frame format |
| Physical | 1000BASE-T · 1000BASE-SX · 1000BASE-LX<br>1000BASE-LX10 · 1000BASE-BX10 · 1000BASE-CX |

<a id="b69"></a>

[Figure 6.21](net-6-4.md#b70): 100 Gbps Ethernet standards: A common link layer, different physical layers

> 校注　图题印作 100 Gbps。图内六种物理层标准均以 1000BASE 开头，同页正文以千兆以太网介绍这幅图。

<a id="b71"></a>

Let’s conclude our discussion of Ethernet technology by posing a question that may have begun troubling you. In the days of bus topologies and hub-based star topologies, Ethernet was clearly a broadcast link (as defined in [Section 6.3](net-6-3.md)) in which frame collisions occurred when nodes transmitted at the same time. To deal with these collisions, the Ethernet standard included the CSMA/CD protocol, which is particularly effective for a wired broadcast LAN spanning a small geographical region. But if the prevalent use of Ethernet today is a switch-based star topology, using store-and-forward packet switching, is there really a need anymore for an Ethernet MAC protocol? As we’ll see shortly, a switch coordinates its transmissions and never forwards more than one frame onto the same interface at any time. Furthermore, modern switches are full-duplex, so that a switch and a node can each send frames to each other at the same time without interference. In other words, in a switch-based Ethernet LAN there are no collisions and, therefore, there is no need for a MAC protocol!

<a id="b72"></a>

As we’ve seen, today’s Ethernets are <em>very</em> different from the original Ethernet conceived by Metcalfe and Boggs more than 40 years ago—speeds have increased by three orders of magnitude, Ethernet frames are carried over a variety of media, switched-Ethernets have become dominant, and now even the MAC protocol is often unnecessary! Is all of this <em>really</em> still Ethernet? The answer, of course, is “yes, by definition.” It is interesting to note, however, that through all of these changes, there has indeed been one enduring constant that has remained unchanged over nearly 50 years—Ethernet’s frame format\[Metcalfe 2025\]. Perhaps this then is the one true and timeless centerpiece of the Ethernet standard.

<a id="b73"></a>

## 6.4.3 Link-Layer Switches

<a id="b74"></a>

Up until this point, we have been purposefully vague about what a switch actually does and how it works. The role of the switch is to receive incoming link-layer frames and forward them onto outgoing links; we’ll study this forwarding function in detail in this subsection. We’ll see that the switch itself is <strong>transparent</strong> to the hosts and routers in the subnet; that is, a host/router addresses a frame to another host/router (rather than addressing the frame to the switch) and happily sends the frame into the LAN, unaware that a switch will be receiving the frame and forwarding it. The rate at which frames arrive to any one of the switch’s output interfaces may temporarily exceed the link capacity of that interface. To accommodate this problem, switch output interfaces have buffers, in much the same way that router output interfaces have buffers for datagrams. Let’s now take a closer look at how switches operate.

<a id="b75"></a>

### Forwarding and Filtering

<a id="b76"></a>

<strong>Filtering</strong> is the switch function that determines whether a frame should be forwarded to some interface or should just be dropped. <strong>Forwarding</strong> is the switch function that determines the interfaces to which a frame should be directed, and then moves the frame to those interfaces. Switch filtering and forwarding are done with a <strong>switch table</strong>. The switch table contains entries for some, but not necessarily all, of the hosts and routers on a LAN. An entry in the switch table contains (1) a MAC address, (2) the switch interface that leads toward that MAC address, and (3) the time at which the entry was placed in the table. An example switch table for the uppermost switch in [Figure 6.15](net-6-4.md#b2) is shown in [Figure 6.22](net-6-4.md#b78). This description of frame forwarding may sound similar to our discussion of datagram forwarding in [Chapter 4](net-4.md). Indeed, in our discussion of generalized forwarding in [Section 4.4](net-4-4.md), we learned that many modern packet switches can be configured to forward on the basis of layer-<span style="border-bottom:1px dotted currentColor" data-gap="632-1">2</span> destination MAC addresses (i.e., function as a layer-<span style="border-bottom:1px dotted currentColor" data-gap="632-2">2</span> switch) or layer-<span style="border-bottom:1px dotted currentColor" data-gap="632-3">3</span> IP destination addresses (i.e., function as a layer-<span style="border-bottom:1px dotted currentColor" data-gap="632-4">3</span> router). Nonetheless, we’ll make the important distinction that switches forward packets based on MAC addresses rather than on IP addresses. We will also see that a traditional (i.e., in a non-SDN context) switch table is constructed in a very different manner from a router’s forwarding table.

<a id="b78"></a>

| Address | Interface | Time |
| --- | --- | --- |
| `62-FE-F7-11-89-A3` | `1` | `9:32` |
| `7C-BA-B2-B4-91-10` | `3` | `9:36` |
| .... | .... | .... |

<a id="b77"></a>

[Figure 6.22](net-6-4.md#b78): Portion of a switch table for the uppermost switch in [Figure 6.15](net-6-4.md#b2)

<a id="b79"></a>

To understand how switch filtering and forwarding work, suppose a frame with destination address <span style="border-bottom:1px dotted currentColor" data-gap="632-5">DD-DD-DD-DD-DD-DD</span> arrives at the switch on interface $x$. The switch indexes its table with the MAC address <span style="border-bottom:1px dotted currentColor" data-gap="633-1">DD-DD-DD-DD-DD-DD</span>. There are three possible cases:

> 中文第 8 版第 341 页　（仅供参校）第 8 版中，目的地址 DD-DD-DD-DD-DD-DD 的帧从接口 x 到达，查无表项就向其余接口泛洪，查到 x 就过滤，查到 y ≠ x 就向 y 转发。

<a id="b80"></a>

- There is no entry in the table for <span style="border-bottom:1px dotted currentColor" data-gap="633-2">DD-DD-DD-DD-DD-DD</span>. In this case, the switch forwards copies of the frame to the output buffers preceding <em>all</em> interfaces except for interface $x$. In other words, if there is no entry for the destination address, the switch broadcasts the frame.

<a id="b81"></a>

- There is an entry in the table, associating <span style="border-bottom:1px dotted currentColor" data-gap="633-4">DD-DD-DD-DD-DD-DD</span> with interface $x$. In this case, the frame is coming from a LAN segment that contains adapter <span style="border-bottom:1px dotted currentColor" data-gap="633-6">DD-DD-DD-DD-DD-DD</span>. There being no need to forward the frame to any of the other interfaces, the switch performs the filtering function by discarding the frame.

<a id="b82"></a>

- There is an entry in the table, associating <span style="border-bottom:1px dotted currentColor" data-gap="633-7">DD-DD-DD-DD-DD-DD</span> with interface $y\ne x$. In this case, the frame needs to be forwarded to the LAN segment attached to interface $y$. The switch performs its forwarding function by putting the frame in an output buffer that precedes interface $y$.

<a id="b83"></a>

Let’s walk through these rules for the uppermost switch in [Figure 6.15](net-6-4.md#b2) and its switch table in [Figure 6.22](net-6-4.md#b78). Suppose that a frame with destination address <span style="border-bottom:1px dotted currentColor" data-gap="633-11">62-FE-F7-11-89-A3</span> arrives at the switch from interface <span style="border-bottom:1px dotted currentColor" data-gap="633-12">1</span>. The switch examines its table and sees that the destination is on the LAN segment connected to interface <span style="border-bottom:1px dotted currentColor" data-gap="633-13">1</span> (that is, Electrical Engineering). This means that the frame has already been broadcast on the LAN segment that contains the destination. The switch therefore filters (that is, discards) the frame. Now suppose a frame with the same destination address arrives from interface <span style="border-bottom:1px dotted currentColor" data-gap="633-14">2.</span> The switch again examines its table and sees that the destination is in the direction of interface <span style="border-bottom:1px dotted currentColor" data-gap="633-15">1</span>; it therefore forwards the frame to the output buffer preceding interface <span style="border-bottom:1px dotted currentColor" data-gap="633-16">1</span>. It should be clear from this example that as long as the switch table is complete and accurate, the switch forwards frames toward destinations without any broadcasting.

<a id="b84"></a>

In this sense, a switch is “smarter” than a hub. But how does this switch table get configured in the first place? Are there link-layer equivalents to network-layer routing protocols? Or must an overworked manager manually configure the switch table?

<a id="b85"></a>

### Self-Learning

<a id="b86"></a>

A switch has the wonderful property (particularly for the already-overworked network administrator) that its table is built automatically, dynamically, and autonomously—without any intervention from a network administrator or from a configuration protocol. In other words, switches are <strong>self-learning</strong>. This capability is accomplished as follows:

<a id="b87"></a>

<strong>1.</strong> The switch table is initially empty.

<a id="b88"></a>

<strong>2.</strong> For each incoming frame received on an interface, the switch stores in its table (1) the MAC address in the frame’s <em>source address field</em>, (2) the interface from which the frame arrived, and (3) the current time. In this manner, the switch records in its table the LAN segment on which the sender resides. If every host in the LAN eventually sends a frame, then every host will eventually get recorded in the table.

<a id="b89"></a>

<strong>3.</strong> The switch deletes an address in the table if no frames are received with that address as the source address after some period of time (the <strong>aging time</strong>). In this manner, if a PC is replaced by another PC (with a different adapter), the MAC address of the original PC will eventually be purged from the switch table.

<a id="b90"></a>

Let’s walk through the self-learning property for the uppermost switch in [Figure 6.15](net-6-4.md#b2) and its corresponding switch table in [Figure 6.22](net-6-4.md#b78). Suppose at time <span style="border-bottom:1px dotted currentColor" data-gap="634-1">9:39</span> a frame with source address <span style="border-bottom:1px dotted currentColor" data-gap="634-2">01-12-23-34-45-56</span> arrives from interface <span style="border-bottom:1px dotted currentColor" data-gap="634-3">2</span>. Suppose that this address is not in the switch table. Then the switch adds a new entry to the table, as shown in [Figure 6.23](net-6-4.md#b92).

<a id="b92"></a>

| Address | Interface | Time |
| --- | --- | --- |
| `01-12-23-34-45-56` | `2` | `9:39` |
| `62-FE-F7-11-89-A3` | `1` | `9:32` |
| `7C-BA-B2-B4-91-10` | `3` | `9:36` |
| .... | .... | .... |

<a id="b91"></a>

[Figure 6.23](net-6-4.md#b92): Switch learns about the location of an adapter with address 01-12-23-34-45-56

<a id="b93"></a>

Continuing with this same example, suppose that the aging time for this switch is <span style="border-bottom:1px dotted currentColor" data-gap="635-1">60</span> minutes, and no frames with source address <span style="border-bottom:1px dotted currentColor" data-gap="635-2">62-FE-F7-11-89-A3</span> arrive to the switch between <span style="border-bottom:1px dotted currentColor" data-gap="635-3">9:32</span> and <span style="border-bottom:1px dotted currentColor" data-gap="635-4">10:32</span>. Then at time <span style="border-bottom:1px dotted currentColor" data-gap="635-5">10:32</span>, the switch removes this address from its table.

> 中文第 8 版第 342 页　（仅供参校）第 8 版中，9:39 学到的是新地址 01-12-23-34-45-56，随后 60 分钟的老化示例针对另一地址 62-FE-F7-11-89-A3，区间为 9:32 至 10:32。两项的时间不能混用。

<a id="b94"></a>

Switches are <strong>plug-and-play devices</strong> because they require no intervention from a network administrator or user. A network administrator wanting to install a switch need do nothing more than connect the LAN segments to the switch interfaces. The administrator need not configure the switch tables at the time of installation or when a host is removed from one of the LAN segments. Switches are also full-duplex, meaning any switch interface can send and receive at the same time.

<a id="b95"></a>

### Properties of Link-Layer Switching

<a id="b96"></a>

Having described the basic operation of a link-layer switch, let’s now consider their features and properties. We can identify several advantages of using switches, rather than broadcast links such as buses or hub-based star topologies:

<a id="b97"></a>

- <em>Elimination of collisions</em>. In a LAN built from switches (and without hubs), there is no wasted bandwidth due to collisions! The switches buffer frames and never transmit more than one frame on a segment at any one time. As with a router, the maximum aggregate throughput of a switch is the sum of all the switch interface rates. Thus, switches provide a significant performance improvement over LANs with broadcast links.

<a id="b98"></a>

- <em>Heterogeneous links</em>. Because a switch isolates one link from another, the different links in the LAN can operate at different speeds and can run over different media. For example, the uppermost switch in [Figure 6.15](net-6-4.md#b2) might have three <span style="border-bottom:1px dotted currentColor" data-gap="636-1">1 Gbps</span> <span style="border-bottom:1px dotted currentColor" data-gap="636-2">1000BASE-T</span> copper links, two <span style="border-bottom:1px dotted currentColor" data-gap="636-3">100 Mbps</span> <span style="border-bottom:1px dotted currentColor" data-gap="636-4">100BASE-FX</span> fiber links, and one <span style="border-bottom:1px dotted currentColor" data-gap="636-5">100BASE-T</span> copper link. Thus, a switch is ideal for mixing legacy equipment with new equipment.

> 中文第 8 版第 343 页　（仅供参校）第 8 版图 6-15 的混合链路例子采用 3 条 1 Gbps 的 1000BASE-T 铜缆链路、2 条 100 Mbps 的 100BASE-FX 光纤链路和 1 条 100BASE-T 铜缆链路。

<a id="b99"></a>

- <em>Management</em>. In addition to providing enhanced security (see sidebar on Focus on Security), a switch also eases network management. For example, if an adapter malfunctions and continually sends Ethernet frames (called a jabbering adapter), a switch can detect the problem and internally disconnect the malfunctioning adapter. With this feature, the network administrator need not get out of bed and drive back to work in order to correct the problem. Similarly, a cable cut disconnects only that host that was using the cut cable to connect to the switch. In the days of coaxial cable, many a network manager spent hours “walking the line” (or more accurately, “crawling the floor”) to find the cable break that brought down the entire network. Switches also gather statistics on bandwidth usage, collision rates, and traffic types, and make this information available to the network manager. This information can be used to debug and correct problems, and to plan how the LAN should evolve in the future. Researchers are exploring adding yet more management functionality into Ethernet LANs in prototype deployments \[Casado 2007; Koponen 2011\].

<a id="b100"></a>

### Focus on Security

<a id="b101"></a>

#### Sniffing A Switched Lan: Switch Poisoning

<a id="b102"></a>

When a host is connected to a switch, it typically only receives frames that are intended for it. For example, consider a switched LAN in [Figure 6.17](net-6-4.md#b17). When host A sends a frame to host B, and there is an entry for host B in the switch table, then the switch will forward the frame <em>only</em> to host B. If host C happens to be running a sniffer, host C will not be able to sniff this A-to-B frame. Thus, in a switched-LAN environment (in contrast to a broadcast link environment such as <span style="border-bottom:1px dotted currentColor" data-gap="637-1">802.11</span> LANs or hub–based Ethernet LANs), it is more difficult for an attacker to sniff frames. <em>However</em>, because the switch broadcasts frames that have destination addresses that are not in the switch table, the sniffer at C can still sniff some frames that are not intended for C. Furthermore, a sniffer will be able sniff all Ethernet broadcast frames with broadcast destination address <span style="border-bottom:1px dotted currentColor" data-gap="637-2">FF-FF-FF-FF-FF-FF</span>. A well-known attack against a switch, called <strong>switch poisoning</strong>, is to send tons of packets to the switch with many different bogus source MAC addresses, thereby filling the switch table with bogus entries and leaving no room for the MAC addresses of the legitimate hosts. This causes the switch to broadcast most frames, which can then be picked up by the sniffer \[Skoudis 2006\]. As this attack is rather involved even for a sophisticated attacker, switches are significantly less vulnerable to sniffing than are hubs and wireless LANs.

<a id="b103"></a>

### Switches Versus Routers

<a id="b104"></a>

As we learned in [Chapter 4](net-4.md), routers are store-and-forward packet switches that forward packets using network-layer addresses. Although a switch is also a store-and-forward packet switch, it is fundamentally different from a router in that it forwards packets using MAC addresses. Whereas a router is a layer-<span style="border-bottom:1px dotted currentColor" data-gap="637-3">3</span> packet switch, a switch is a layer-<span style="border-bottom:1px dotted currentColor" data-gap="637-4">2</span> packet switch. Recall, however, that we learned in [Section 4.4](net-4-4.md) that modern switches using the “match plus action” operation can be used to forward a layer-<span style="border-bottom:1px dotted currentColor" data-gap="637-5">2</span> frame based on the frame’s destination MAC address, as well as a layer-<span style="border-bottom:1px dotted currentColor" data-gap="637-6">3</span> datagram using the datagram’s destination IP address. Indeed, we saw that switches using the OpenFlow standard can perform generalized packet forwarding based on any of eleven different frame, datagram, and transport-layer header fields.

<a id="b105"></a>

Even though switches and routers are fundamentally different, network administrators must often choose between them when installing an interconnection device. For example, for the network in [Figure 6.15](net-6-4.md#b2), the network administrator could just as easily have used a router instead of a switch to connect the department LANs, servers, and internet gateway router. Indeed, a router would permit interdepartmental communication without creating collisions. Given that both switches and routers are candidates for interconnection devices, what are the pros and cons of the two approaches?

<a id="b106"></a>

First consider the pros and cons of switches. As mentioned above, switches are plug-and-play, a property that is cherished by all the overworked network administrators of the world. Switches can also have relatively high filtering and forwarding rates—as shown in [Figure 6.24](net-6-4.md#b108), switches have to process frames only up through layer <span style="border-bottom:1px dotted currentColor" data-gap="638-1">2</span>, whereas routers have to process datagrams up through layer <span style="border-bottom:1px dotted currentColor" data-gap="638-2">3</span>. On the other hand, to prevent the cycling of broadcast frames, the active topology of a switched network is restricted to a spanning tree. Also, a large switched network would require large ARP tables in the hosts and routers and would generate substantial ARP traffic and processing. Furthermore, switches are susceptible to broadcast storms—if one host goes haywire and transmits an endless stream of Ethernet broadcast frames, the switches will forward all of these frames, causing the entire network to collapse.

<a id="b108"></a>

![Figure 6.24 · Packet processing in switches, routers, and hosts — The two hosts use all five layers. Processing reaches the link layer at the switch and the network layer at the router.](../../assets/net/drawings/fig-6-24-en.svg)

<a id="b107"></a>

[Figure 6.24](net-6-4.md#b108): Packet processing in switches, routers, and hosts

<a id="b109"></a>

Now consider the pros and cons of routers. Because network addressing is often hierarchical (and not flat, as is MAC addressing), packets do not normally cycle through routers even when the network has redundant paths. (However, packets can cycle when router tables are misconfigured; but as we learned in [Chapter 4](net-4.md), IP uses a special datagram header field to limit the cycling.) Thus, packets are not restricted to a spanning tree and can use the best path between source and destination. Because routers do not have the spanning tree restriction, they have allowed the Internet to be built with a rich topology that includes, for example, multiple active links between Europe and North America. Another feature of routers is that they provide firewall protection against layer-<span style="border-bottom:1px dotted currentColor" data-gap="639-1">2</span> broadcast storms. Perhaps the most significant drawback of routers, though, is that they are not plug-and-play—they and the hosts that connect to them need their IP addresses to be configured. Also, routers often have a larger per-packet processing time than switches, because they have to process up through the layer-<span style="border-bottom:1px dotted currentColor" data-gap="639-2">3</span> fields. Finally, there are two different ways to pronounce the word <em>router</em>, either as “rootor” or as “rowter,” and people waste a lot of time arguing over the proper pronunciation \[Perlman 1999\]

<a id="b110"></a>

Given that both switches and routers have their pros and cons (as summarized in [Table 6.1](net-6-4.md#b111)), when should an institutional network (for example, a university campus network or a corporate campus network) use switches, and when should it use routers? Typically, small networks consisting of a few hundred hosts have a few LAN segments. Switches suffice for these small networks, as they localize traffic and increase aggregate throughput without requiring any configuration of IP addresses. But larger networks consisting of thousands of hosts typically include routers within the network (in addition to switches). The routers provide a more robust isolation of traffic, control broadcast storms, and use more “intelligent” routes among the hosts in the network.

<a id="b111"></a>

Table 6.1: Comparison of the typical features of popular interconnection devices

<a id="b112"></a>

|   | Hubs | Routers | Switches |
| --- | --- | --- | --- |
| Traffic isolation | No | Yes | Yes |
| Plug and play | Yes | No | Yes |
| Optimal routing | No | Yes | No |

<a id="b113"></a>

## 6.4.4 Virtual Local Area Networks (VLANs)

<a id="b114"></a>

In our earlier discussion of [Figure 6.15](net-6-4.md#b2), we noted that modern institutional LANs are often configured hierarchically, with each workgroup (department) having its own switched LAN connected to the switched LANs of other groups via a switch hierarchy. While such a configuration works well in an ideal world, the real world is often far from ideal. Three drawbacks can be identified in the configuration in [Figure 6.15](net-6-4.md#b2):

<a id="b115"></a>

- <em>Lack of traffic isolation</em>. Although the hierarchy localizes group traffic to within a single switch, broadcast traffic (e.g., frames carrying ARP and DHCP messages or frames whose destination has not yet been learned by a self-learning switch) must still traverse the entire institutional network. Limiting the scope of such broadcast traffic would improve LAN performance. Perhaps more importantly, it also may be desirable to limit LAN broadcast traffic for security/privacy reasons. For example, if one group contains the company’s executive management team and another group contains disgruntled employees running Wireshark packet sniffers, the network manager may well prefer that the executives’ traffic never even reaches employee hosts. This type of isolation could be provided by replacing the center switch in [Figure 6.15](net-6-4.md#b2) with a router. We’ll see shortly that this isolation also can be achieved via a switched (layer <span style="border-bottom:1px dotted currentColor" data-gap="640-1">2</span>) solution.

<a id="b116"></a>

- <em>Inefficient use of switches</em>. If instead of three groups, the institution had <span style="border-bottom:1px dotted currentColor" data-gap="640-2">10</span> groups, then <span style="border-bottom:1px dotted currentColor" data-gap="640-3">10</span> first-level switches would be required. If each group were small, say less than <span style="border-bottom:1px dotted currentColor" data-gap="640-4">10</span> people, then a single <span style="border-bottom:1px dotted currentColor" data-gap="640-5">96</span>-port switch would likely be large enough to accommodate everyone, but this single switch would not provide traffic isolation.

> 中文第 8 版第 345 页　（仅供参校）第 8 版举例说明，若有 10 个组就要用 10 台第一级交换机，而每组少于 10 人时，一台 96 端口的交换机就能容纳所有人。

<a id="b117"></a>

- <em>Managing users</em>. If an employee moves between groups, the physical cabling must be changed to connect the employee to a different switch in [Figure 6.15](net-6-4.md#b2). Employees belonging to two groups make the problem even harder.

<a id="b118"></a>

Fortunately, each of these difficulties can be handled by a switch that supports <strong>virtual local area networks</strong>(<strong>VLANs</strong>). As the name suggests, a switch that supports VLANs allows multiple <em>virtual</em> local area networks to be defined over a single <em>physical</em> local area network infrastructure. Hosts within a VLAN communicate with each other as if they (and no other hosts) were connected to the switch. In a port-based VLAN, the switch’s ports (interfaces) are divided into groups by the network manager. Each group constitutes a VLAN, with the ports in each VLAN forming a broadcast domain (i.e., broadcast traffic from one port can only reach other ports in the group). [Figure 6.25](net-6-4.md#b120) shows a single switch with <span style="border-bottom:1px dotted currentColor" data-gap="641-1">16</span> ports. Ports <span style="border-bottom:1px dotted currentColor" data-gap="641-2">2</span> to <span style="border-bottom:1px dotted currentColor" data-gap="641-3">8</span> belong to the EE VLAN, while ports <span style="border-bottom:1px dotted currentColor" data-gap="641-4">9</span> to <span style="border-bottom:1px dotted currentColor" data-gap="641-5">15</span> belong to the CS VLAN (ports <span style="border-bottom:1px dotted currentColor" data-gap="641-6">1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="641-7">16</span> are unassigned). This VLAN solves all of the difficulties noted above—EE and CS VLAN frames are isolated from each other, the two switches in [Figure 6.15](net-6-4.md#b2) have been replaced by a single switch, and if the user at switch port <span style="border-bottom:1px dotted currentColor" data-gap="641-8">8</span> joins the CS Department, the network operator simply reconfigures the VLAN software so that port <span style="border-bottom:1px dotted currentColor" data-gap="641-9">8</span> is now associated with the CS VLAN. One can easily imagine how the VLAN switch is configured and operates—the network manager declares a port to belong to a given VLAN (with undeclared ports belonging to a default VLAN) using switch management software, a table of port-to-VLAN mappings is maintained within the switch; and switch hardware only delivers frames between ports belonging to the same VLAN.

<a id="b120"></a>

![Figure 6.25 · Two VLANs on one switch — Electrical Engineering uses ports 2 through 8. Computer Science uses ports 9 through 15. Ports 1 and 16 remain separate.](../../assets/net/drawings/fig-6-25-en.svg)

<a id="b119"></a>

[Figure 6.25](net-6-4.md#b120): A single switch with two configured VLANs

<a id="b121"></a>

But by completely isolating the two VLANs, we have introduced a new difficulty! How can traffic from the EE Department be sent to the CS Department? One way to handle this would be to connect a VLAN switch port (e.g., port <span style="border-bottom:1px dotted currentColor" data-gap="642-1">1</span> in [Figure 6.25](net-6-4.md#b120)) to an external router and configure that port to belong both the EE and CS VLANs. In this case, even though the EE and CS departments share the same physical switch, the logical configuration would look as if the EE and CS departments had separate switches connected via a router. An IP datagram going from the EE to the CS department would first cross the EE VLAN to reach the router and then be forwarded by the router back over the CS VLAN to the CS host. Fortunately, switch vendors make such configurations easy for the network manager by building a single device that contains both a VLAN switch <em>and</em> a router, so a separate external router is not needed. A homework problem at the end of the chapter explores this scenario in more detail.

<a id="b122"></a>

Returning again to [Figure 6.15](net-6-4.md#b2), let’s now suppose that rather than having a separate Computer Engineering department, some EE and CS faculty are housed in a separate building, where (of course!) they need network access, and (of course!) they’d like to be part of their department’s VLAN. [Figure 6.26](net-6-4.md#b125) shows a second <span style="border-bottom:1px dotted currentColor" data-gap="642-2">8</span>-port switch, where the switch ports have been defined as belonging to the EE or the CS VLAN, as needed. But how should these two switches be interconnected? One easy solution would be to define a port belonging to the CS VLAN on each switch (similarly for the EE VLAN) and to connect these ports to each other, as shown in [Figure 6.26(a)](net-6-4.md#b125). This solution doesn’t scale, however, since <em>N</em> VLANS would require <em>N</em> ports on each switch simply to interconnect the two switches.

<a id="b123"></a>

A more scalable approach to interconnecting VLAN switches is known as <strong>VLAN trunking</strong>. In the VLAN trunking approach shown in [Figure 6.26(b)](net-6-4.md#b125), a special port on each switch (port <span style="border-bottom:1px dotted currentColor" data-gap="642-3">16</span> on the left switch and port <span style="border-bottom:1px dotted currentColor" data-gap="642-4">1</span> on the right switch) is configured as a trunk port to interconnect the two VLAN switches. The trunk port belongs to all VLANs, and frames sent to any VLAN are forwarded over the trunk link to the other switch. But this raises yet another question: How does a switch know that a frame arriving on a trunk port belongs to a particular VLAN? The IEEE has defined an extended Ethernet frame format, <span style="border-bottom:1px dotted currentColor" data-gap="643-1">802.1Q</span>, for frames crossing a VLAN trunk. As shown in [Figure 6.27](net-6-4.md#b127), the <span style="border-bottom:1px dotted currentColor" data-gap="643-2">802.1Q</span> frame consists of the standard Ethernet frame with a four-byte <strong>VLAN tag</strong> added into the header that carries the identity of the VLAN to which the frame belongs. The VLAN tag is added into a frame by the switch at the sending side of a VLAN trunk, parsed, and removed by the switch at the receiving side of the trunk. The VLAN tag itself consists of a <span style="border-bottom:1px dotted currentColor" data-gap="643-3">2-byte</span> Tag Protocol Identifier (TPID) field (with a fixed hexadecimal value of <span style="border-bottom:1px dotted currentColor" data-gap="643-4">81-00</span>), a <span style="border-bottom:1px dotted currentColor" data-gap="643-5">2-byte</span> Tag Control Information field that contains a <span style="border-bottom:1px dotted currentColor" data-gap="643-6">12-bit</span> VLAN identifier field, and a <span style="border-bottom:1px dotted currentColor" data-gap="643-7">3-bit</span> priority field that is similar in intent to the IP datagram TOS field.

> 中文第 8 版第 347 页　（仅供参校）第 8 版列出的标签协议标识符为十六进制 81-00，VLAN 标识符占 12 比特，优先级占 3 比特。

<a id="b125"></a>

![Figure 6.26 · Interconnecting two VLAN switches — In a, two cables connect ports 1 and 8, and ports 16 and 1. In b, a trunk between port 16 on the left and port 1 on the right carries both VLANs. The smaller switch assigns ports 2, 3, 6 to Electrical Engineering and 4, 5, 7 to Computer Science.](../../assets/net/drawings/fig-6-26-en.svg)

<a id="b124"></a>

[Figure 6.26](net-6-4.md#b125): Connecting two VLAN switches with two VLANs: (a) two cables (b) trunked

<a id="b127"></a>

| Original frame | 802.1Q frame |
| --- | --- |
| Preamble | Preamble |
| Dest. address | Dest. address |
| Source address | Source address |
|   | Tag Protocol Identifier |
|   | Tag Control Information |
| Type | Type |
| Data… | Data… |
| CRC | CRC (Recomputed CRT) |

<a id="b126"></a>

[Figure 6.27](net-6-4.md#b127): Original Ethernet frame (top), 802.1Q-tagged Ethernet VLAN frame (below)

<a id="b128"></a>

In this discussion, we’ve only briefly touched on VLANs and have focused on port-based VLANs. We should also mention that VLANs can be defined in several other ways. In MAC-based VLANs, the network manager specifies the set of MAC addresses that belong to each VLAN; whenever a device attaches to a port, the port is connected into the appropriate VLAN based on the MAC address of the device. VLANs can also be defined based on network-layer protocols (e.g., <span style="border-bottom:1px dotted currentColor" data-gap="644-1">IPv4</span>, <span style="border-bottom:1px dotted currentColor" data-gap="644-2">IPv6</span>, or Appletalk) and other criteria. See the <span style="border-bottom:1px dotted currentColor" data-gap="644-3">802.1Q</span> standard \[IEEE 802.1q 2005\] for more details. It is also possible for VLANs to be extended across IP routers, allowing islands of LANs to be connected together to form a single VLAN that could span the globe \[Yu 2011\]. Indeed, VXLAN (Virtual Extensible LAN) technology, which we will cover in [Section 6.5.2](net-6-5.md#b16), allows virtual LANs to be created that cover larger geographical distances than VLANs.
