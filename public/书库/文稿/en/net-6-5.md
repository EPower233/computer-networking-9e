# 6.5 Link Virtualization: A Network as a Link Layer

原版第 645–652 页 · [中文](../zh/net-6-5.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-6-5.html)

参校 · 中文第 8 版第 347 页 · 6.5 链路虚拟化

<a id="b0"></a>

Because this chapter concerns link-layer protocols, and given that we’re now nearing the chapter’s end, let’s reflect on how our understanding of the term <em>link</em> has evolved. We began this chapter by viewing the link as a physical wire connecting two communicating hosts. In studying multiple access protocols, we saw that multiple hosts could be connected by a shared wire and that the “wire” connecting the hosts could be radio spectra or other media. This led us to consider the link a bit more abstractly as a channel, rather than as a wire. In our study of Ethernet LANs ([Figure 6.15](net-6-4.md#b2)), we saw that the interconnecting media could actually be a rather complex switched infrastructure. Throughout this evolution, however, the hosts themselves maintained the view that the interconnecting medium was simply a link-layer channel connecting two or more hosts. We saw, for example, that an Ethernet host can be blissfully unaware of whether it is connected to other LAN hosts by a single short LAN segment ([Figure 6.17](net-6-4.md#b17)) or by a geographically dispersed switched LAN ([Figure 6.15](net-6-4.md#b2)) or by a VLAN ([Figure 6.26](net-6-4.md#b125)).

<a id="b1"></a>

In the case of a dialup modem connection between two hosts, the link connecting the two hosts is actually the telephone network—a logically separate, global telecommunications network with its own switches, links, and protocol stacks for data transfer and signaling. From the Internet link-layer point of view, however, the dial-up connection through the telephone network is viewed as a simple “wire.” In this sense, the Internet virtualizes the telephone network, viewing the telephone network as a link-layer technology providing link-layer connectivity between two Internet hosts. You may recall from our discussion of overlay networks in [Chapter 2](net-2.md) that an overlay network similarly views the Internet as a means for providing connectivity between overlay nodes, seeking to overlay the Internet in the same way that the Internet overlays the telephone network.

<a id="b2"></a>

In this section, we’ll cover two technologies in which a virtual link between two devices logically behaves like a single physical link, but in fact is implemented by an underlying complex network of interconnected devices. In [Section 6.5.2](net-6-5.md#b16) we'll cover the VXLAN technology noted above. But the first example we’ll consider in [Section 6.5.1](net-6-5.md#b3) is Multiprotocol Label Switching (MPLS). Unlike the circuit-switched telephone network, MPLS is a packet-switched, virtual-circuit network in its own right. It has its own packet formats and forwarding behaviors. Thus, from a pedagogical viewpoint, a discussion of MPLS fits well into a study of either the network layer or the link layer. From an Internet viewpoint, however, we can consider MPLS, like the telephone network and switched-Ethernets, as a link-layer technology that serves to interconnect IP devices. Our treatment of MPLS will be necessarily brief, as entire books could be (and have been) written on these networks. We recommend \[Davie 2000\] for details on MPLS. We’ll focus here primarily on how MPLS servers interconnect to IP devices, although we’ll dive a bit deeper into the underlying technologies as well.

<a id="b3"></a>

## 6.5.1 Multiprotocol Label Switching (MPLS)

<a id="b4"></a>

Multiprotocol Label Switching (MPLS) evolved from a number of industry efforts in the mid-to-late 1990s to improve the forwarding speed of IP routers by adopting a key concept from the world of virtual-circuit networks: a fixed-length label. The goal was not to abandon the destination-based IP datagram-forwarding infrastructure for one based on fixed-length labels and virtual circuits, but to augment it by selectively labeling datagrams and allowing routers to forward datagrams based on fixed-length labels (rather than destination IP addresses) when possible. Importantly, these techniques work hand-in-hand with IP, using IP addressing and routing. The IETF unified these efforts in the MPLS protocol \[RFC 3031, RFC 3032\], effectively blending VC techniques into a routed datagram network.

<a id="b5"></a>

Let’s begin our study of MPLS by considering the format of a link-layer frame that is handled by an MPLS-capable router. [Figure 6.28](net-6-5.md#b7) shows that a link-layer frame transmitted between MPLS-capable devices has a small MPLS header added between the layer-<span style="border-bottom:1px dotted currentColor" data-gap="647-1">2</span> (e.g., Ethernet) header and layer-<span style="border-bottom:1px dotted currentColor" data-gap="647-2">3</span> (i.e., IP) header. RFC 3032 defines the format of the MPLS header for such links; headers are defined for ATM and frame-relayed networks as well in other RFCs. Among the fields in the MPLS header are the label, <span style="border-bottom:1px dotted currentColor" data-gap="647-3">3 bits</span> reserved for experimental use, a single <span style="border-bottom:1px dotted currentColor" data-gap="647-4">S bit</span>, which is used to indicate the end of a series of “stacked” MPLS headers (an advanced topic that we’ll not cover here), and a time-to-live field.

> 中文第 8 版第 348 页　（仅供参校）第 8 版图 6-28 所示的 MPLS 首部中，标签后的实验字段占 3 比特。

<a id="b7"></a>

| Frame | MPLS header fields |
| --- | --- |
| PPP or Ethernet header |   |
| MPLS header | Label · Exp · S · TTL |
| IP header |   |
| Remainder of link-layer frame |   |

<a id="b6"></a>

[Figure 6.28](net-6-5.md#b7): MPLS header: Located between link- and network-layer headers

<a id="b8"></a>

It’s immediately evident from [Figure 6.28](net-6-5.md#b7) that an MPLS-enhanced frame can only be sent between routers that are both MPLS capable (since a non-MPLS-capable router would be quite confused when it found an MPLS header where it had expected to find the IP header!). An MPLS-capable router is often referred to as a <strong>label-switched router</strong>, since it forwards an MPLS frame by looking up the MPLS label in its forwarding table and then immediately passing the datagram to the appropriate output interface. Thus, the MPLS-capable router need <em>not</em> extract the destination IP address and perform a lookup of the longest prefix match in the forwarding table. But how does a router know if its neighbor is indeed MPLS capable, and how does a router know what label to associate with the given IP destination? To answer these questions, we’ll need to take a look at the interaction among a group of MPLS-capable routers.

<a id="b9"></a>

In the example in [Figure 6.29](net-6-5.md#b11), routers <span style="border-bottom:1px dotted currentColor" data-gap="648-1">R1</span> through <span style="border-bottom:1px dotted currentColor" data-gap="648-2">R4</span> are MPLS capable. <span style="border-bottom:1px dotted currentColor" data-gap="648-3">R5</span> and <span style="border-bottom:1px dotted currentColor" data-gap="648-4">R6</span> are standard IP routers. <span style="border-bottom:1px dotted currentColor" data-gap="648-5">R1</span> has advertised to <span style="border-bottom:1px dotted currentColor" data-gap="648-6">R2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="648-7">R3</span> that it <span style="border-bottom:1px dotted currentColor" data-gap="648-8">(R1)</span> can route to destination A, and that a received frame with MPLS label <span style="border-bottom:1px dotted currentColor" data-gap="648-9">6</span> will be forwarded to destination A. Router <span style="border-bottom:1px dotted currentColor" data-gap="648-10">R3</span> has advertised to router <span style="border-bottom:1px dotted currentColor" data-gap="648-11">R4</span> that it can route to destinations A and D, and that incoming frames with MPLS labels <span style="border-bottom:1px dotted currentColor" data-gap="648-12">10</span> and <span style="border-bottom:1px dotted currentColor" data-gap="648-13">12</span> respectively, will be switched toward those destinations. Router <span style="border-bottom:1px dotted currentColor" data-gap="648-14">R2</span> has also advertised to router <span style="border-bottom:1px dotted currentColor" data-gap="648-15">R4</span> that it <span style="border-bottom:1px dotted currentColor" data-gap="648-16">(R2)</span> can reach destination A, and that a received frame with MPLS label <span style="border-bottom:1px dotted currentColor" data-gap="648-17">8</span> will be switched toward A. Note that router <span style="border-bottom:1px dotted currentColor" data-gap="648-18">R4</span> is now in the interesting position of having two MPLS paths to reach A: via interface <span style="border-bottom:1px dotted currentColor" data-gap="648-19">0</span> with outbound MPLS label <span style="border-bottom:1px dotted currentColor" data-gap="648-20">10</span>, and via interface <span style="border-bottom:1px dotted currentColor" data-gap="648-21">1</span> with an MPLS label of <span style="border-bottom:1px dotted currentColor" data-gap="648-22">8</span>. The broad picture painted in [Figure 6.29](net-6-5.md#b11) is that IP devices <span style="border-bottom:1px dotted currentColor" data-gap="648-23">R5</span>, <span style="border-bottom:1px dotted currentColor" data-gap="648-24">R6</span>, A, and D are connected together via an MPLS infrastructure (MPLS-capable routers <span style="border-bottom:1px dotted currentColor" data-gap="648-25">R1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="648-26">R2</span>, <span style="border-bottom:1px dotted currentColor" data-gap="648-27">R3</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="648-28">R4</span>) in much the same way that a switched LAN or an ATM network can connect together IP devices. And like a switched LAN or ATM network, the MPLS-capable routers <span style="border-bottom:1px dotted currentColor" data-gap="648-29">R1</span> through <span style="border-bottom:1px dotted currentColor" data-gap="648-30">R4</span> do so <em>without ever touching the IP header of a packet</em>.

<a id="b11"></a>

![Figure 6.29 · MPLS-enhanced forwarding — Four tables give the incoming label, outgoing label, destination and outgoing interface. R4 reaches R3 on interface 0 and R2 on interface 1. R3 reaches D on interface 0 and R1 on interface 1.](../../assets/net/drawings/fig-6-29-en.svg)

**Data from the figure**

R4

| in label | out label | dest | out interface |
| --- | --- | --- | --- |
|   | 10 | A | 0 |
|   | 12 | D | 0 |
|   | 8 | A | 1 |



R3

| in label | out label | dest | out interface |
| --- | --- | --- | --- |
| 10 | 6 | A | 1 |
| 12 | 9 | D | 0 |



R2

| in label | out label | dest | out interface |
| --- | --- | --- | --- |
| 8 | 6 | A | 0 |



R1

| in label | out label | dest | out interface |
| --- | --- | --- | --- |
| 6 | – | A | 0 |

<a id="b10"></a>

[Figure 6.29](net-6-5.md#b11): MPLS-enhanced forwarding

<a id="b12"></a>

In our discussion above, we’ve not specified the specific protocol used to distribute labels among the MPLS-capable routers, as the details of this signaling are well beyond the scope of this book. We note, however, that the IETF working group on MPLS has specified in \[RFC 3468\] that an extension of the RSVP protocol, known as RSVP-TE \[RFC 3209\], will be the focus of its efforts for MPLS signaling. We’ve also not discussed how MPLS actually computes the paths for packets among MPLS capable routers, nor how it gathers link-state information (e.g., amount of link bandwidth unreserved by MPLS) to use in these path computations. Existing link-state routing algorithms (e.g., OSPF) have been extended to flood this information to MPLS-capable routers. Interestingly, the actual path computation algorithms are not standardized, and are currently vendor-specific.

<a id="b13"></a>

Thus far, the emphasis of our discussion of MPLS has been on the fact that MPLS performs switching based on labels, without needing to consider the IP address of a packet. The true advantages of MPLS and the reason for current interest in MPLS, however, lie not in the potential increases in switching speeds, but rather in the new traffic management capabilities that MPLS enables. As noted above, <span style="border-bottom:1px dotted currentColor" data-gap="649-1">R4</span> has <em>two</em> MPLS paths to A. If forwarding were performed up at the IP layer on the basis of IP address, the IP routing protocols we studied in [Chapter 5](net-5.md) would specify only a single, least-cost path to A. Thus, MPLS provides the ability to forward packets along routes that would not be possible using standard IP routing protocols. This is one simple form of <strong>traffic engineering</strong> using MPLS \[RFC 3346; RFC 3272; RFC 2702; Xiao 2000\], in which a network operator can override normal IP routing and force some of the traffic headed toward a given destination along one path, and other traffic destined toward the same destination along another path (whether for policy, performance, or some other reason).

<a id="b14"></a>

It is also possible to use MPLS for many other purposes as well. It can be used to perform fast restoration of MPLS forwarding paths, e.g., to reroute traffic over a precomputed failover path in response to link failure \[Kar 2000; Huang 2002; RFC 3469\]. Finally, we note that MPLS can, and has, been used to implement so-called <strong>virtual private networks</strong> (VPNs). In implementing a VPN for a customer, an ISP uses its MPLS-enabled network to connect together the customer’s various networks. MPLS can be used to isolate both the resources and addressing used by the customer’s VPN from that of other users crossing the ISP’s network; see \[DeClercq 2002\] for details. We'll also cover VPNs in more detail in [Section 8.7.1](net-8-7.md#b3).

<a id="b15"></a>

Our discussion of MPLS has been brief, and we encourage you to consult \[Davie 2000\] and the reference above. We note that MPLS rose to prominence before the development of software-defined networking, which we studied in [Chapter 5](net-5.md), and that many of MPLS’ traffic engineering capabilities can also be achieved via SDN and the generalized forwarding paradigm we studied in [Chapter 4](net-4.md). Only the future will tell whether MPLS and SDN will continue to co-exist, or whether newer technologies (such as SDN) will eventually replace MPLS.

<a id="b16"></a>

## 6.5.2 VXLANs: Ethernet Over IP

<a id="b17"></a>

The <span style="border-bottom:1px dotted currentColor" data-gap="650-1">802.1Q</span> VLANs that we studied in [Section 6.4.4](net-6-4.md#b113) have two important limitations—they are constrained to have no more than $2^{12}$ VLANs (due to the <span style="border-bottom:1px dotted currentColor" data-gap="650-3">12-bit</span> VLAN identifier field in the <span style="border-bottom:1px dotted currentColor" data-gap="650-4">802.1Q</span> VLAN tag) and must be contained within a single all-switched-Ethernet-end-to-end LAN infrastructure. Is it possible to build even larger virtual LANS, or to connect layer-<span style="border-bottom:1px dotted currentColor" data-gap="650-5">2</span> devices that are located around the globe into a virtual LAN? The answer to both of these questions is “Yes!” , using an approach known as Virtual extensible Local-Area Networks, or <strong>VXLANs</strong> \[RFC 7348\].

<a id="b18"></a>

[Figure 6.30](net-6-5.md#b20) shows the simple case of two physically separate Ethernet LANs—one in Sunnyvale, California and one in Bangalore, India—that are combined into a single logical VXLAN such that an Ethernet frame sent from a host in the Sunnyvale Ethernet segment that is addressed to the MAC address of a host in the Bangalore Ethernet will be received at that host in Bangalore! This is accomplished by creating a link-layer <strong>tunnel</strong> with one endpoint on a device on the Sunnyvale LAN and the other endpoint on a device on the Bangalore LAN. An Ethernet frame entering the tunnel on the Sunnyvale LAN will exit the tunnel on the Bangalore LAN. A VXLAN tunnel extends an Ethernet, or more generally a layer <span style="border-bottom:1px dotted currentColor" data-gap="650-6">2</span> subnet, across layer <span style="border-bottom:1px dotted currentColor" data-gap="650-7">3</span> network boundaries. You may recall that we saw tunneling used in [Chapter 4](net-4.md) to connect one <span style="border-bottom:1px dotted currentColor" data-gap="650-8">IPv6</span> network to another <span style="border-bottom:1px dotted currentColor" data-gap="650-9">IPv6</span> through an intermediary <span style="border-bottom:1px dotted currentColor" data-gap="651-1">IPv4</span> network. With VXLANs, we have another example of how an entire network (in this case the IP network between the tunnel endpoints) is virtualized to be a single <em>logical</em> link. In [Chapter 7](net-7.md), we’ll also see that tunneling is widely used in cellular networks. Indeed, tunneling appears in many, many network settings \[Zave 2024\]

<a id="b20"></a>

![Figure 6.30 · A VXLAN connecting Sunnyvale and Bangalore — An Ethernet frame from host A is encapsulated at tunnel endpoint x, carried across the Internet to endpoint y, then delivered to host B. The detail shows the Ethernet frame inside a UDP segment within an IP datagram.](../../assets/net/drawings/fig-6-30-en.svg)

<a id="b19"></a>

[Figure 6.30](net-6-5.md#b20): a VXLAN containing segments in Sunnyvale and Bangalore

<a id="b21"></a>

The VXLAN Tunnel Endpoints (VTEPs) play a crucial role in VXLANs. A VTEP is an ordinary physical switch or router, or a virtualized switch or router in a data center, which is configured to implement VXLANs. In [Figure 6.30](net-6-5.md#b20), Host A, which is in Sunnyvale, sends an Ethernet frame with the MAC destination address of Host B, which is in Bangalore. Being physically attached to the Sunnyvale LAN, VTEP <span style="border-bottom:1px dotted currentColor" data-gap="651-2"><em>x</em></span> receives the frame and notes that it is destined to Host B, which it knows is at the other end of the tunnel. VTEP x then places the Ethernet frame in its entirety, together with some additional VXLAN header information, in the payload a standard UDP datagram. This header information includes a <span style="border-bottom:1px dotted currentColor" data-gap="651-3">24-bit</span> VXLAN Network Identifier (VNI), which allows <span style="border-bottom:1px dotted currentColor" data-gap="651-4">16 million</span> VXLANs to be identified per extended LAN. The large number of virtual LANs made possible with VXLANs is particularly valuable in data center use cases.

<a id="b22"></a>

The UDP datagram, containing the original Ethernet frame and header information, is then placed inside an IP datagram that is addressed to VTEP <span style="border-bottom:1px dotted currentColor" data-gap="652-1"><em>y</em></span>, which implements the other end of the VXLAN tunnel. The IP network between <span style="border-bottom:1px dotted currentColor" data-gap="652-2"><em>x</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="652-3"><em>y</em></span> then delivers this IP datagram to <span style="border-bottom:1px dotted currentColor" data-gap="652-4"><em>y</em></span>, as it would normally deliver any datagram, oblivious to the contents within. VTEP <span style="border-bottom:1px dotted currentColor" data-gap="652-5"><em>y</em></span> receives the datagram and noting that it contains a UDP segment containing a VXLAN Ethernet frame, extracts and transmits the Ethernet frame on the Bangalore Ethernet. The original Ethernet frame with source MAC address A and destination MAC address B is then received at Host B.

<a id="b23"></a>

If you can wrap your mind around the rather unusual layering of encapsulating an Ethernet datagram inside a UDP segment inside an IP datagram, as shown in [Figure 6.30](net-6-5.md#b20), then you have truly mastered not only the concept of tunneling but also of link virtualization, and the notion of an entire network serving as a single virtual link!

<a id="b24"></a>

In this brief discussion of VXLANs, we’ve skipped over some important issues. For example, how did VTEP <span style="border-bottom:1px dotted currentColor" data-gap="652-6"><em>x</em></span> know that Host B lay at the other end of the tunnel, what VXLAN header information is included inside the UDP datagram, and what are the various use cases that require a large number of VXLANs? Good sources of information about the details of VXLANs and their use are \[Arista VXLAN 2017; Cisco VXLAN 2014; Juniper VXLAN 2024; RFC 7348\].
