# 4.4 Generalized Forwarding and SDN

原版第 459–470 页 · [中文](../zh/net-4-4.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-4-4.html)

参校 · 中文第 8 版第 251 页 · 4.4 泛化转发和 SDN

<a id="b0"></a>

Recall that [Section 4.2.1](net-4-2.md#b16) characterized destination-based forwarding as the two steps of looking up a destination IP address (“match”), then sending the packet into the switching fabric to the specified output port (“action”). Let’s now consider a significantly more general “match-plus-action” paradigm, where the “match” can be made over multiple header fields associated with different protocols at different layers in the protocol stack. The “action” can include forwarding the packet to one or more output ports (as in destination-based forwarding), load balancing packets across multiple outgoing interfaces that lead to a service (as in load balancing), rewriting header values (as in NAT), purposefully blocking/dropping a packet (as in a firewall), sending a packet to a special server for further processing and action (as in DPI), and more.

<a id="b1"></a>

In generalized forwarding, a match-plus-action table generalizes the notion of the destination-based forwarding table that we encountered in [Section 4.2.1](net-4-2.md#b16). Because forwarding decisions may be made using network-layer and/or link-layer source and destination addresses, the forwarding devices shown in [Figure 4.28](net-4-4.md#b3) are more accurately described as “packet switches” rather than layer 3 “routers” or layer 2 “switches.” Thus, in the remainder of this section, and in [Section 5.5](net-5-5.md), we’ll refer to these devices as packet switches, adopting the terminology that is gaining widespread adoption in SDN literature.

<a id="b3"></a>

![Figure 4.28 · Generalized forwarding and local flow tables — A remote controller communicates with five packet switches. Each local flow table has headers, counters and actions. An arriving packet with header values 0100 and 1101 is forwarded on port 2.](../../assets/net/drawings/fig-4-28-en.svg)

<a id="b2"></a>

[Figure 4.28](net-4-4.md#b3): Generalized forwarding: Each packet switch contains a match-plus-action table that is computed and distributed by a remote controller

<a id="b4"></a>

[Figure 4.28](net-4-4.md#b3) shows a match-plus-action table in each packet switch, with the table being computed, installed, and updated by a remote controller. We note that while it is possible for the control components at the individual packet switches to interact with each other (e.g., in a manner similar to that in [Figure 4.2](net-4-1.md#b10)), in practice, generalized match-plus-action capabilities are implemented via a remote controller that computes, installs, and updates these tables. You might take a minute to compare [Figures 4.2](net-4-1.md#b10), [4.3](net-4-1.md#b18), and [4.28](net-4-4.md#b3)—what similarities and differences do you notice between destination-based forwarding shown in [Figures 4.2](net-4-1.md#b10) and [4.3](net-4-1.md#b18), and generalized forwarding shown in [Figure 4.28](net-4-4.md#b3)?

<a id="b5"></a>

Our following discussion of generalized forwarding will be based on Open-Flow \[McKeown 2008, ONF 2025, Casado 2014, Tourrilhes 2014\] —a highly visible standard that has pioneered the notion of the match-plus-action forwarding abstraction and controllers, as well as the SDN revolution more generally \[Feamster 2013\]. We’ll primarily consider OpenFlow <span style="border-bottom:1px dotted currentColor" data-gap="460-1">1.0,</span> which introduced key SDN abstractions and functionality in a particularly clear and concise manner. Later versions of OpenFlow introduced additional capabilities as a result of experience gained through implementation and use; current and earlier versions of the OpenFlow standard can be found at \[ONF 2025\].

<a id="b6"></a>

Each entry in the match-plus-action forwarding table, known as a <strong>flow table</strong> in OpenFlow, includes:

<a id="b7"></a>

- <em>A set of header field values</em> to which an incoming packet will be matched. As in the case of destination-based forwarding, hardware-based matching is most rapidly performed in TCAM memory, with more than a million destination address entries being possible \[Bosshart 2013\]. A packet that matches no flow table entry can be dropped or sent to the remote controller for more processing. In practice, a flow table may be implemented by multiple flow tables for performance or cost reasons \[Bosshart 2013\], but we’ll focus here on the abstraction of a single flow table.

<a id="b8"></a>

- <em>A set of counters</em> that are updated as packets are matched to flow table entries. These counters might include the number of packets that have been matched by that table entry, and the time since the table entry was last updated.

<a id="b9"></a>

- <em>A set of actions to be taken</em> when a packet matches a flow table entry. These actions might be to forward the packet to a given output port, to drop the packet, makes copies of the packet and sent them to multiple output ports, and/or to rewrite selected header fields.

<a id="b10"></a>

We’ll explore matching and actions in more detail in [Sections 4.4.1](net-4-4.md#b11) and [4.4.2](net-4-4.md#b20), respectively. We’ll then study how the network-wide collection of per-packet switch matching rules can be used to implement a wide range of functions including routing, layer-2 switching, firewalling, load-balancing, virtual networks, and more in [Section 4.4.3](net-4-4.md#b26). In closing, we note that the flow table is essentially an API, the abstraction through which an individual packet switch’s behavior can be programmed; we’ll see in [Section 4.4.3](net-4-4.md#b26) that network-wide behaviors can similarly be programmed by appropriately programming/configuring these tables in a <em>collection</em> of network packet switches \[Casado 2014\].

<a id="b11"></a>

## 4.4.1 Match

<a id="b12"></a>

[Figure 4.29](net-4-4.md#b14) shows the <span style="border-bottom:1px dotted currentColor" data-gap="462-1">11</span> packet-header fields and the incoming port ID that can be matched in an OpenFlow <span style="border-bottom:1px dotted currentColor" data-gap="462-2">1.0</span> match-plus-action rule. Recall from [Section 1.5.2](net-1-5.md#b30) that a link-layer (layer <span style="border-bottom:1px dotted currentColor" data-gap="462-3">2</span>) frame arriving to a packet switch will contain a network-layer (layer <span style="border-bottom:1px dotted currentColor" data-gap="462-4">3</span>) datagram as its payload, which in turn will typically contain a transport-layer (layer <span style="border-bottom:1px dotted currentColor" data-gap="462-5">4</span>) segment. The first observation we make is that OpenFlow’s match abstraction allows for a match to be made on selected fields from <em>three</em> layers of protocol headers (thus rather brazenly defying the layering principle we studied in [Section 1.5](net-1-5.md)). Since we’ve not yet covered the link layer, suffice it to say that the source and destination MAC addresses shown in [Figure 4.29](net-4-4.md#b14) are the link-layer addresses associated with the frame’s sending and receiving interfaces; by forwarding on the basis of Ethernet addresses rather than IP addresses, we can see that an OpenFlow-enabled device can equally perform as a router (layer-<span style="border-bottom:1px dotted currentColor" data-gap="462-6">3</span> device) forwarding datagrams as well as a switch (layer-<span style="border-bottom:1px dotted currentColor" data-gap="462-7">2</span> device) forwarding frames. The Ethernet type field corresponds to the upper layer protocol (e.g., IP) to which the frame’s payload will be de-multiplexed, and the VLAN fields are concerned with so-called virtual local area networks that we’ll study in [Chapter 6](net-6.md). The set of <span style="border-bottom:1px dotted currentColor" data-gap="462-8">12</span> values that can be matched in the OpenFlow <span style="border-bottom:1px dotted currentColor" data-gap="462-9">1.0</span> specification has grown to <span style="border-bottom:1px dotted currentColor" data-gap="462-10">41</span> values in more recent OpenFlow specifications \[Bosshart 2014\].

> 中文第 8 版第 253 页　（仅供参校）第 8 版图 4-29 及正文将 OpenFlow 1.0 的 11 个首部字段和入端口合计为 12 项，文中引用的后续规范增加到 41 项。

<a id="b14"></a>

| Layer | Fields |
| --- | --- |
|   | Ingress Port |
| Link layer | Src MAC · Dst MAC · Eth Type · VLAN ID · VLAN Pri |
| Network layer | IP Src · IP Dst · IP Proto · IP TOS |
| Transport layer | TCP/UDP Src Port · TCP/UDP Dst Port |

<a id="b13"></a>

[Figure 4.29](net-4-4.md#b14): Packet matching fields, OpenFlow 1.0 flow table

<a id="b15"></a>

The ingress port refers to the input port at the packet switch on which a packet is received. The packet’s IP source address, IP destination address, IP protocol field, and IP type of service fields were discussed earlier in [Section 4.3.1](net-4-3.md#b2). The transport-layer source and destination port number fields can also be matched.

<a id="b16"></a>

Flow table entries may also have wildcards. For example, an IP address of `128.119.*.*` in a flow table will match the corresponding address field of any datagram that has <span style="border-bottom:1px dotted currentColor" data-gap="463-1">128.119</span> as the first <span style="border-bottom:1px dotted currentColor" data-gap="463-2">16</span> bits of its address. Each flow table entry also has an associated priority. If a packet matches multiple flow table entries, the selected match and corresponding action will be that of the highest priority entry with which the packet matches.

> 中文第 8 版第 253 页　（仅供参校）第 8 版用 128.119.\*.\* 匹配前 16 比特对应 128.119 的地址。

<a id="b17"></a>

Lastly, we observe that not all fields in an IP header can be matched. For example OpenFlow does <em>not</em> allow matching on the basis of TTL field or datagram length field. Why are some fields allowed for matching, while others are not? Undoubtedly, the answer has to do with the tradeoff between functionality and complexity. The “art” in choosing an abstraction is to provide for enough functionality to accomplish a task (in this case to implement, configure, and manage a wide range of network-layer functions that had previously been implemented through an assortment of network-layer devices), without over-burdening the abstraction with so much detail and generality that it becomes bloated and unusable. Butler Lampson has famously noted \[Lampson 1983\]:

<a id="b18"></a>

> <em>Do one thing at a time, and do it well. An interface should capture the minimum essentials of an abstraction. Don’t generalize; generalizations are generally wrong.</em>

<a id="b19"></a>

Given OpenFlow’s success, one can surmise that its designers indeed chose their abstraction well. Additional details of OpenFlow matching can be found in \[ONF 2025\].

<a id="b20"></a>

## 4.4.2 Action

<a id="b21"></a>

Each flow table entry also has a list of zero or more actions that determine the processing that is to be applied to a packet that matches a flow table entry. If there are multiple actions, they are performed in the order specified in the list.

<a id="b22"></a>

Among the most important possible actions are:

<a id="b23"></a>

- <em>Forwarding.</em> An incoming packet may be forwarded to a particular physical output port, broadcast over all ports (except the port on which it arrived) or multicast over a selected set of ports. The packet may be encapsulated and sent to the remote controller for this device. That controller then may (or may not) take some action on that packet, including installing new flow table entries, and may return the packet to the device for forwarding under the updated set of flow table rules.

<a id="b24"></a>

- <em>Dropping.</em> A flow table entry with no action indicates that a matched packet should be dropped.

<a id="b25"></a>

- <em>Modify-field.</em> The values in <span style="border-bottom:1px dotted currentColor" data-gap="464-1">10</span> packet-header fields (all layer <span style="border-bottom:1px dotted currentColor" data-gap="464-2">2, 3,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="464-3">4</span> fields shown in [Figure 4.29](net-4-4.md#b14) except the IP Protocol field) may be re-written before the packet is forwarded to the chosen output port.

<a id="b26"></a>

## 4.4.3 OpenFlow Examples of Match-plus-action in Action

<a id="b27"></a>

Having now considered both the match and action components of generalized forwarding, let’s put these ideas together in the context of the sample network shown in [Figure 4.30](net-4-4.md#b29). The network has <span style="border-bottom:1px dotted currentColor" data-gap="464-4">6</span> hosts (<span style="border-bottom:1px dotted currentColor" data-gap="464-5">h1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="464-6">h2</span>, <span style="border-bottom:1px dotted currentColor" data-gap="464-7">h3</span>, <span style="border-bottom:1px dotted currentColor" data-gap="464-8">h4</span>, <span style="border-bottom:1px dotted currentColor" data-gap="464-9">h5</span> and <span style="border-bottom:1px dotted currentColor" data-gap="464-10">h6</span>) and three packet switches (<span style="border-bottom:1px dotted currentColor" data-gap="464-11">s1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="464-12">s2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="464-13">s3</span>), each with four local interfaces (numbered <span style="border-bottom:1px dotted currentColor" data-gap="464-14">1</span> through <span style="border-bottom:1px dotted currentColor" data-gap="464-15">4</span>). We’ll consider a number of network-wide behaviors that we’d like to implement, and the flow table entries in <span style="border-bottom:1px dotted currentColor" data-gap="464-16">s1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="464-17">s2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="464-18">s3</span> needed to implement this behavior.

<a id="b29"></a>

![Figure 4.30 · An OpenFlow match-plus-action network — Dashed lines link the controller to the three switches. Each has four numbered interfaces to two other switches and two hosts.](../../assets/net/drawings/fig-4-30-en.svg)

<a id="b28"></a>

[Figure 4.30](net-4-4.md#b29): OpenFlow match-plus-action network with three packet switches, 6 hosts, and an OpenFlow controller

<a id="b30"></a>

### A First Example: Simple Forwarding

<a id="b31"></a>

As a very simple example, suppose that the desired forwarding behavior is that packets from <span style="border-bottom:1px dotted currentColor" data-gap="465-1">h5</span> or <span style="border-bottom:1px dotted currentColor" data-gap="465-2">h6</span> destined to <span style="border-bottom:1px dotted currentColor" data-gap="465-3">h3</span> or <span style="border-bottom:1px dotted currentColor" data-gap="465-4">h4</span> are to be forwarded from <span style="border-bottom:1px dotted currentColor" data-gap="465-5">s3</span> to <span style="border-bottom:1px dotted currentColor" data-gap="465-6">s1</span>, and then from <span style="border-bottom:1px dotted currentColor" data-gap="465-7">s1</span> to <span style="border-bottom:1px dotted currentColor" data-gap="465-8">s2</span> (thus completely avoiding the use of the link between <span style="border-bottom:1px dotted currentColor" data-gap="465-9">s3</span> and <span style="border-bottom:1px dotted currentColor" data-gap="465-10">s2</span>). The flow table entry in <span style="border-bottom:1px dotted currentColor" data-gap="465-11">s1</span> would be:

> 中文第 8 版第 254 页　（仅供参校）第 8 版例 1 的源主机是 h5 或 h6，目的主机是 h3 或 h4，路径为 s3 → s1 → s2，绕开 s3 与 s2 的直连链路。

<a id="b32"></a>

`s1 Flow Table (Example 1)`

| `Match` | `Action` |
| --- | --- |
| `Ingress Port = 1 ; IP Src = 10.3.*.* ; IP Dst = 10.2.*.*` | `Forward(4)` |
| … | … |

<a id="b33"></a>

Of course, we’ll also need a flow table entry in <span style="border-bottom:1px dotted currentColor" data-gap="465-12">s3</span> so that datagrams sent from <span style="border-bottom:1px dotted currentColor" data-gap="465-13">h5</span> or <span style="border-bottom:1px dotted currentColor" data-gap="465-14">h6</span> are forwarded to <span style="border-bottom:1px dotted currentColor" data-gap="465-15">s1</span> over outgoing interface <span style="border-bottom:1px dotted currentColor" data-gap="465-16">3</span>:

<a id="b34"></a>

`s3 Flow Table (Example 1)`

| `Match` | `Action` |
| --- | --- |
| `IP Src = 10.3.*.* ; IP Dst = 10.2.*.*` | `Forward(3)` |
| … | … |

<a id="b35"></a>

Lastly, we’ll also need a flow table entry in <span style="border-bottom:1px dotted currentColor" data-gap="466-1">s2</span> to complete this first example, so that datagrams arriving from <span style="border-bottom:1px dotted currentColor" data-gap="466-2">s1</span> are forwarded to their destination, either host <span style="border-bottom:1px dotted currentColor" data-gap="466-3">h3</span> or <span style="border-bottom:1px dotted currentColor" data-gap="466-4">h4</span>:

<a id="b36"></a>

`s2 Flow Table (Example 1)`

| `Match` | `Action` |
| --- | --- |
| `Ingress port = 2 ; IP Dst = 10.2.0.3` | `Forward(3)` |
| `Ingress port = 2 ; IP Dst = 10.2.0.4` | `Forward(4)` |
| … | … |

<a id="b37"></a>

### A Second Example: Load Balancing

<a id="b38"></a>

As a second example, let’s consider a load-balancing scenario, where datagrams from <span style="border-bottom:1px dotted currentColor" data-gap="466-5">h3</span> destined to `10.1.*.*` are to be forwarded over the direct link between <span style="border-bottom:1px dotted currentColor" data-gap="466-6">s2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="466-7">s1</span>, while datagrams from <span style="border-bottom:1px dotted currentColor" data-gap="466-8">h4</span> destined to `10.1.*.*` are to be forwarded over the link between <span style="border-bottom:1px dotted currentColor" data-gap="466-9">s2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="466-10">s3</span> (and then from <span style="border-bottom:1px dotted currentColor" data-gap="466-11">s3</span> to <span style="border-bottom:1px dotted currentColor" data-gap="466-12">s1</span>). Note that this behavior couldn’t be achieved with IP’s destination-based forwarding. In this case, the flow table in <span style="border-bottom:1px dotted currentColor" data-gap="466-13">s2</span> would be:

<a id="b39"></a>

`s2 Flow Table (Example 2)`

| `Match` | `Action` |
| --- | --- |
| `Ingress port = 3; IP Dst = 10.1.*.*` | `Forward(2)` |
| `Ingress port = 4; IP Dst = 10.1.*.*` | `Forward(1)` |
| … | … |

<a id="b40"></a>

Flow table entries are also needed at <span style="border-bottom:1px dotted currentColor" data-gap="467-1">s1</span> to forward the datagrams received from <span style="border-bottom:1px dotted currentColor" data-gap="467-2">s2</span> to either <span style="border-bottom:1px dotted currentColor" data-gap="467-3">h1</span> or <span style="border-bottom:1px dotted currentColor" data-gap="467-4">h2</span>; and flow table entries are needed at <span style="border-bottom:1px dotted currentColor" data-gap="467-5">s3</span> to forward datagrams received on interface <span style="border-bottom:1px dotted currentColor" data-gap="467-6">4</span> from <span style="border-bottom:1px dotted currentColor" data-gap="467-7">s2</span> over interface <span style="border-bottom:1px dotted currentColor" data-gap="467-8">3</span> toward <span style="border-bottom:1px dotted currentColor" data-gap="467-9">s1</span>. See if you can figure out these flow table entries at <span style="border-bottom:1px dotted currentColor" data-gap="467-10">s1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="467-11">s3</span>.

> 中文第 8 版第 255 页　（仅供参校）第 8 版例 2 中，s1 将来自 s2 的数据报送往 h1 或 h2，s3 将从接口 4 收到的 s2 数据报经接口 3 发给 s1。

<a id="b41"></a>

### A Third Example: Firewalling

<a id="b42"></a>

As a third example, let’s consider a firewall scenario in which <span style="border-bottom:1px dotted currentColor" data-gap="467-12">s2</span> wants only to receive (on any of its interfaces) traffic sent from hosts attached to <span style="border-bottom:1px dotted currentColor" data-gap="467-13">s3</span>.

<a id="b43"></a>

`s2 Flow Table (Example 3)`

| `Match` | `Action` |
| --- | --- |
| `IP Src = 10.3.*.* IP Dst = 10.2.0.3` | `Forward(3)` |
| `IP Src = 10.3.*.* IP Dst = 10.2.0.4` | `Forward(4)` |
| … | … |

<a id="b44"></a>

If there were no other entries in <span style="border-bottom:1px dotted currentColor" data-gap="467-14">s2</span>’s flow table, then only traffic from `10.3.*.*` would be forwarded to the hosts attached to <span style="border-bottom:1px dotted currentColor" data-gap="467-15">s2</span>.

<a id="b45"></a>

Although we’ve only considered a few basic scenarios here, the versatility and advantages of generalized forwarding are hopefully apparent. In homework problems, we’ll explore how flow tables can be used to create many different logical behaviors, including virtual networks—two or more logically separate networks (each with their own independent and distinct forwarding behavior)—that use the <em>same</em> physical set of packet switches and links. In [Section 5.5](net-5-5.md), we’ll return to flow tables when we study the SDN controllers that compute and distribute the flow tables, and the protocol used for communicating between a packet switch and its controller.

<a id="b46"></a>

The match-plus-action flow tables that we’ve seen in this section are actually a limited form of <em>programmability</em>, specifying how a router should forward and manipulate (e.g., change a header field) a datagram, based on the match between the datagram’s header values and the matching conditions. One could imagine an even richer form of programmability—a programming language with higher-level constructs such as variables, general purpose arithmetic and Boolean operations, variables, functions, and conditional statements, as well as constructs specifically designed for datagram processing at line rate. P4 (Programming Protocol-independent Packet Processors) \[P4 2020\] is such a language, and has gained considerable interest and traction since its introduction five years ago \[Bosshart 2014\].

<a id="b47"></a>

## 4.4.4 Middleboxes

<a id="b48"></a>

Routers are the workhorses of the network layer, and in this chapter, we’ve learned how they accomplish their “bread and butter” job of forwarding IP datagrams toward their destination. But in this chapter, and in earlier chapters, we’ve also encountered other network equipment (“boxes”) within the network that sit on the data path and perform functions other than forwarding. We encountered Web caches in [Section 2.2.5](net-2-2.md#b76); TCP connection splitters in [section 3.7](net-3-7.md); and network address translation (NAT), firewalls, and intrusion detection systems in [Section 4.3.4](net-4-3.md#b83). We learned in [Section 4.4](net-4-4.md) that generalized forwarding allows a modern router to easily and naturally perform firewalling and load balancing with generalized “match plus action” operations.

> See also  [Section 4.3.3](net-4-3.md#b66) NAT and the sidebar on firewalls and intrusion detection

<a id="b49"></a>

In the past 20 years, we’ve seen tremendous growth in such <strong>middleboxes</strong>, which RFC 3234 defines as:

<a id="b50"></a>

> “<em>any intermediary box performing functions apart from normal, standard functions of an IP router on the data path between a source host and destination host</em>”

<a id="b51"></a>

We can broadly identify three types of services performed by middleboxes:

<a id="b52"></a>

- <em>NAT Translation.</em> As we saw in [Section 4.3.4](net-4-3.md#b83), NAT boxes implement private network addressing, rewriting datagram header IP addresses and port numbers.

> See also  [Section 4.3.3](net-4-3.md#b66) How NAT rewrites addresses and port numbers

<a id="b53"></a>

- <em>Security Services.</em> Firewalls block traffic based on header-field values or redirect packets for additional processing, such as deep packet inspection (DPI). Intrusion Detection Systems (IDS) are able to detect predetermined patterns and filter packets accordingly. Application-level e-mail filters block e-mails considered to be junk, phishing or otherwise posing a security threat.

<a id="b54"></a>

- <em>Performance Enhancement.</em> These middleboxes perform services such as compression, content caching, and load balancing of service requests (e.g., an HTTP request, or a search engine query) to one of a set of servers that can provide the desired service.

<a id="b55"></a>

Many other middleboxes \[RFC 3234\] provide capabilities belonging to these three types of services, in both wired and wireless cellular \[Wang 2011\] networks.

<a id="b56"></a>

With the proliferation of middleboxes comes the attendant need to operate, manage, and upgrade this equipment. Separate specialized hardware boxes, separate software stacks, and separate management/operation skills translate to significant operational and capital costs. It is perhaps not surprising then that researchers are exploring the use of commodity hardware (networking, computing, and storage) with specialized software built on top of a common software stack—<em>exactly</em> the approach taken in SDN a decade earlier—to implement these services. This approach has become known as <strong>network function virtualization (NFV)</strong> \[Mijumbi 2016\]. An alternate approach that has also been explored is to outsource middlebox functionality to the cloud \[Sherry 2012\].

<a id="b57"></a>

For many years, the Internet architecture had a clear separation between the network layer and the transport/application layers. In these “good old days,” the network layer consisted of routers, operating within the network <em>core</em>, to forward datagrams toward their destinations using fields only in the IP datagram header. The transport and application layers were implemented in hosts operating at the network <em>edge</em>. Hosts exchanged packets among themselves in transport-layer segments and application-layer messages. Today’s middleboxes clearly violate this separation: a NAT box, sitting between a router and host, rewrites network-layer IP addresses and transport-layer port numbers; an in-network firewall blocks suspect datagrams using application-layer (e.g., HTTP), transport-layer, and network-layer header fields; e-mail security gateways are injected between the e-mail sender (whether malicious or not) and the intended e-mail receiver, filtering application-layer e-mail messages based on whitelisted/blacklisted IP addresses as well as e-mail message content. While there are those who have considered such middleboxes as a bit of an architectural abomination \[Garfinkel 2003\], others have adopted the philosophy that such middleboxes “exist for important and permanent reasons”—that they fill an important need—and that we’ll have more, not fewer, middleboxes in the future \[Walfish 2004\].
