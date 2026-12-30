# 5.4 Routing Among the ISPs: BGP

原版第 511–527 页 · [中文](../zh/net-5-4.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-5-4.html)

参校 · 中文第 8 版第 281 页 · 5.4 ISP 之间的路由选择和 BGP

<a id="b0"></a>

> Gluing the Internet Together: BGP

<a id="b1"></a>

We just learned that OSPF is an example of an intra-AS routing protocol. When routing a packet between a source and destination within the same AS, the route the packet follows is entirely determined by the intra-AS routing protocol. However, to route a packet across multiple ASs, say from a smartphone in Timbuktu to a server in a datacenter in Silicon Valley, we need an <strong>inter-autonomous system routing protocol</strong>. Since an inter-AS routing protocol involves coordination among multiple ASs, communicating ASs must run the same inter-AS routing protocol. In fact, in the Internet, all ASs run the same inter-AS routing protocol, called the Border Gateway Protocol, more commonly known as <strong>BGP</strong> \[RFC 4271; Stewart 1999\].

<a id="b2"></a>

BGP is arguably the most important of all the Internet protocols (the only other contender would be the IP protocol that we studied in [Section 4.3](net-4-3.md)), as it is the protocol that glues the thousands of ISPs in the Internet together. As we will soon see, BGP is a decentralized and asynchronous protocol in the vein of distance-vector routing described in [Section 5.2.2](net-5-2.md#b39). Although BGP is a complex and challenging protocol, to understand the Internet on a deep level, we need to become familiar with its underpinnings and operation. The time we devote to learning BGP will be well worth the effort.

<a id="b3"></a>

## 5.4.1 The Role of BGP

<a id="b4"></a>

To understand the responsibilities of BGP, consider an AS and an arbitrary router in that AS. Recall that every router has a forwarding table, which plays the central role in the process of forwarding arriving packets to outbound router links. As we have learned, for destinations that are within the same AS, the entries in the router’s forwarding table are determined by the AS’s intra-AS routing protocol. But what about destinations that are outside of the AS? This is precisely where BGP comes to the rescue.

<a id="b5"></a>

In BGP, packets are not routed to a specific destination address, but instead to CIDRized prefixes, with each prefix representing a subnet or a collection of subnets. In the world of BGP, a destination may take the form <span style="border-bottom:1px dotted currentColor" data-gap="512-1">138.16.68/22</span>, which for this example includes <span style="border-bottom:1px dotted currentColor" data-gap="512-2">1,024</span> IP addresses. Thus, a router’s forwarding table will have entries of the form $(x,I)$, where $x$ is a prefix (such as <span style="border-bottom:1px dotted currentColor" data-gap="512-5">138.16.68/22</span>) and $I$ is an interface number for one of the router’s interfaces.

> 中文第 8 版第 281 页　（仅供参校）第 8 版的示例前缀为 138.16.68/22，包含 1 024 个地址，转发表项 (x,I) 中 x 为前缀，I 为接口号。

<a id="b6"></a>

As an inter-AS routing protocol, BGP provides each router a means to:

<a id="b7"></a>

<strong>1.</strong> <em>Obtain prefix reachability information from neighboring ASs.</em> In particular, BGP allows each subnet to advertise its existence to the rest of the Internet. A subnet screams, “I exist and I am here,” and BGP makes sure that all the routers in the Internet know about this subnet. If it weren’t for BGP, each subnet would be an isolated island—alone, unknown and unreachable by the rest of the Internet.

<a id="b8"></a>

<strong>2.</strong> <em>Determine the “best” routes to the prefixes.</em> A router may learn about two or more different routes to a specific prefix. To determine the best route, the router will locally run a BGP route-selection procedure (using the prefix reachability information it obtained via neighboring routers). The best route will be determined based on policy as well as the reachability information.

<a id="b9"></a>

Let’s now delve into how BGP carries out these two tasks.

<a id="b10"></a>

## 5.4.2 Advertising BGP Route Information

<a id="b11"></a>

Consider the network shown in [Figure 5.8](net-5-4.md#b13). As we can see, this simple network has three autonomous systems: <span style="border-bottom:1px dotted currentColor" data-gap="513-1">AS1, AS2</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="513-2">AS3</span>. As shown, <span style="border-bottom:1px dotted currentColor" data-gap="513-3">AS3</span> includes a subnet with prefix <span style="border-bottom:1px dotted currentColor" data-gap="513-4"><em>x</em></span>. For each AS, each router is either a <strong>gateway router</strong> or an <strong>internal router</strong>. A gateway router is a router on the edge of an AS that directly connects to one or more routers in other ASs. An <strong>internal router</strong> connects only to hosts and routers within its own AS. In <span style="border-bottom:1px dotted currentColor" data-gap="513-5">AS1</span>, for example, router <span style="border-bottom:1px dotted currentColor" data-gap="513-6">1c</span> is a gateway router; routers <span style="border-bottom:1px dotted currentColor" data-gap="513-7">1a</span>, <span style="border-bottom:1px dotted currentColor" data-gap="513-8">1b</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="513-9">1d</span> are internal routers.

> 中文第 8 版第 282 页　（仅供参校）第 8 版图 5-8 以 AS1 为例，1c 是网关路由器，1a、1b、1d 是内部路由器，后面添加新链路之前的拓扑适用这一划分。

<a id="b13"></a>

![Figure 5.8 · Network with three autonomous systems. AS3 includes a subnet with prefix x — AS1 connects to AS2 through 1c and 2a. AS2 connects to AS3 through 2c and 3a. Prefix x attaches to 3d.](../../assets/net/drawings/fig-5-8-en.svg)

<a id="b12"></a>

[Figure 5.8](net-5-4.md#b13): Network with three autonomous systems. AS3 includes a subnet with prefix x

<a id="b14"></a>

Let’s consider the task of advertising reachability information for prefix x to all of the routers shown in [Figure 5.8](net-5-4.md#b13). At a high level, this is straightforward. First, <span style="border-bottom:1px dotted currentColor" data-gap="513-10">AS3</span> sends a BGP message to <span style="border-bottom:1px dotted currentColor" data-gap="513-11">AS2</span>, saying that x exists and is in <span style="border-bottom:1px dotted currentColor" data-gap="513-12">AS3</span>; let’s denote this message as “<span style="border-bottom:1px dotted currentColor" data-gap="513-13">AS3 x</span>”. Then <span style="border-bottom:1px dotted currentColor" data-gap="513-14">AS2</span> sends a BGP message to <span style="border-bottom:1px dotted currentColor" data-gap="513-15">AS1</span>, saying that <span style="border-bottom:1px dotted currentColor" data-gap="513-16"><em>x</em></span> exists and that you can get to x by first passing through <span style="border-bottom:1px dotted currentColor" data-gap="513-17">AS2</span> and then going to <span style="border-bottom:1px dotted currentColor" data-gap="513-18">AS3</span>; let’s denote that message as <span style="border-bottom:1px dotted currentColor" data-gap="513-19">“AS2 AS3 x”</span>. In this manner, each of the autonomous systems will not only learn about the existence of <span style="border-bottom:1px dotted currentColor" data-gap="513-20"><em>x</em></span>, but also learn about a path of autonomous systems that leads to <span style="border-bottom:1px dotted currentColor" data-gap="513-21"><em>x</em></span>.

<a id="b15"></a>

Although the discussion in the above paragraph about advertising BGP reachability information should get the general idea across, it is not precise in the sense that autonomous systems do not actually send messages to each other, but instead routers do. To understand this, let’s now re-examine the example in [Figure 5.8](net-5-4.md#b13). In BGP, pairs of routers exchange routing information over semi-permanent TCP connections using port <span style="border-bottom:1px dotted currentColor" data-gap="514-1">179</span>. Each such TCP connection, along with all the BGP messages sent over the connection, is called a <strong>BGP connection</strong>. Furthermore, a BGP connection that spans two ASs is called an <strong>external BGP (eBGP)</strong> connection, and a BGP session between routers in the same AS is called an <strong>internal BGP (iBGP)</strong> connection. Examples of BGP connections for the network in [Figure 5.8](net-5-4.md#b13) are shown in [Figure 5.9](net-5-4.md#b17). There is typically one eBGP connection for each link that directly connects gateway routers in different ASs; thus, in [Figure 5.9](net-5-4.md#b17), there is an eBGP connection between gateway routers <span style="border-bottom:1px dotted currentColor" data-gap="514-2">1c</span> and <span style="border-bottom:1px dotted currentColor" data-gap="514-3">2a</span> and an eBGP connection between gateway routers <span style="border-bottom:1px dotted currentColor" data-gap="514-4">2c</span> and <span style="border-bottom:1px dotted currentColor" data-gap="514-5">3a</span>.

> 中文第 8 版第 282 页　（仅供参校）第 8 版在此给出的 BGP 会话使用 TCP 端口 179。

<a id="b17"></a>

![Figure 5.9 · eBGP and iBGP connections — Each AS has a full mesh of iBGP sessions among its four routers. The eBGP sessions connect 1c to 2a and 2c to 3a.](../../assets/net/drawings/fig-5-9-en.svg)

<a id="b16"></a>

[Figure 5.9](net-5-4.md#b17): eBGP and iBGP connections

<a id="b18"></a>

There are also iBGP connections between routers within each of the ASs. In particular, [Figure 5.9](net-5-4.md#b17) displays a common configuration of one BGP connection for each pair of routers internal to an AS, creating a mesh of TCP connections within each AS. In [Figure 5.9](net-5-4.md#b17), the eBGP connections are shown with the long dashes; the iBGP connections are shown with the short dashes. Note that iBGP connections do not always correspond to physical links.

<a id="b19"></a>

In order to propagate the reachability information, both iBGP and eBGP sessions are used. Consider again advertising the reachability information for prefix <span style="border-bottom:1px dotted currentColor" data-gap="514-6"><em>x</em></span> to all routers in <span style="border-bottom:1px dotted currentColor" data-gap="514-7">AS1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="514-8">AS2</span>. In this process, gateway router <span style="border-bottom:1px dotted currentColor" data-gap="514-9">3a</span> first sends an eBGP message <span style="border-bottom:1px dotted currentColor" data-gap="515-1">“AS3 x”</span> to gateway router <span style="border-bottom:1px dotted currentColor" data-gap="515-2">2c</span>. Gateway router <span style="border-bottom:1px dotted currentColor" data-gap="515-3">2c</span> then sends the iBGP message “<span style="border-bottom:1px dotted currentColor" data-gap="515-4">AS3 x</span>” to all of the other routers in <span style="border-bottom:1px dotted currentColor" data-gap="515-5">AS2</span>, including to gateway router <span style="border-bottom:1px dotted currentColor" data-gap="515-6">2a</span>. Gateway router <span style="border-bottom:1px dotted currentColor" data-gap="515-7">2a</span> then sends the eBGP message <span style="border-bottom:1px dotted currentColor" data-gap="515-8">“AS2 AS3 x”</span> to gateway router <span style="border-bottom:1px dotted currentColor" data-gap="515-9">1c</span>. Finally, gateway router <span style="border-bottom:1px dotted currentColor" data-gap="515-10">1c</span> uses iBGP to send the message <span style="border-bottom:1px dotted currentColor" data-gap="515-11">“AS2 AS3 x”</span> to all the routers in <span style="border-bottom:1px dotted currentColor" data-gap="515-12">AS1</span>. After this process is complete, each router in <span style="border-bottom:1px dotted currentColor" data-gap="515-13">AS1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="515-14">AS2</span> is aware of the existence of <span style="border-bottom:1px dotted currentColor" data-gap="515-15"><em>x</em></span> and is also aware of an AS path that leads to <span style="border-bottom:1px dotted currentColor" data-gap="515-16">x.</span>

> 中文第 8 版第 282 页　（仅供参校）第 8 版例中 3a 向 2c 通告「AS3 x」，2c 在 AS2 内转发该通告，随后 2a 向 1c 通告「AS2 AS3 x」，1c 再向 AS1 内部传播。

<a id="b20"></a>

Of course, in a real network, from a given router there may be many different paths to a given destination, each through a different sequence of ASs. For example, consider the network in [Figure 5.10](net-5-4.md#b25), which is the original network in [Figure 5.8](net-5-4.md#b13), with an additional physical link from router <span style="border-bottom:1px dotted currentColor" data-gap="515-17">1d</span> to router <span style="border-bottom:1px dotted currentColor" data-gap="515-18">3d</span>. In this case, there are two paths from <span style="border-bottom:1px dotted currentColor" data-gap="515-19">AS1</span> to x: the path <span style="border-bottom:1px dotted currentColor" data-gap="515-20">“AS2 AS3 x”</span> via router <span style="border-bottom:1px dotted currentColor" data-gap="515-21">1c</span>; and the new path <span style="border-bottom:1px dotted currentColor" data-gap="515-22">“AS3 x”</span> via the router <span style="border-bottom:1px dotted currentColor" data-gap="515-23">1d</span>.

<a id="b21"></a>

## 5.4.3 Determining the Best Routes

<a id="b22"></a>

As we have just learned, there may be many paths from a given router to a destination subnet. In fact, in the Internet, routers often receive reachability information about dozens of different possible paths. How does a router choose among these paths (and then configure its forwarding table accordingly)?

<a id="b23"></a>

Before addressing this critical question, we need to introduce a little more BGP terminology. When a router advertises a prefix across a BGP connection, it includes with the prefix several <strong>BGP attributes</strong>. In BGP jargon, a prefix along with its attributes is called a <strong>route</strong>. Two of the more important attributes are AS-PATH and NEXT-HOP. The AS-PATH attribute contains the list of ASs through which the advertisement has passed, as we’ve seen in our examples above. To generate the AS-PATH value, when a prefix is passed to an AS, the AS adds its ASN to the existing list in the AS-PATH. For example, in [Figure 5.10](net-5-4.md#b25), there are two routes from <span style="border-bottom:1px dotted currentColor" data-gap="515-24">AS1</span> to subnet x: one which uses the AS-PATH <span style="border-bottom:1px dotted currentColor" data-gap="515-25">“AS2 AS3”</span>; and another that uses the AS-PATH <span style="border-bottom:1px dotted currentColor" data-gap="515-26">“AS3”</span>. BGP routers also use the AS-PATH attribute to detect and prevent looping advertisements; specifically, if a router sees that its own AS is <span style="border-bottom:1px dotted currentColor" data-gap="516-16">included in the path list, it rejects the advertisement.</span>

<a id="b25"></a>

![Figure 5.10 · Network augmented with peering link between AS1 and AS3 — A peering link joins 1d and 3d. The next hops for the two routes from AS1 to x are the left interfaces of 2a and 3d.](../../assets/net/drawings/fig-5-10-en.svg)

<a id="b24"></a>

[Figure 5.10](net-5-4.md#b25): Network augmented with peering link between AS1 and AS3

<a id="b26"></a>

Providing the critical link between the inter-AS and intra-AS routing protocols, the NEXT-HOP attribute has a subtle but important use. The NEXT-HOP is the <em>IP address of the router interface that begins the AS-PATH</em>. To gain insight into this attribute, let’s again refer to [Figure 5.10](net-5-4.md#b25). As indicated in [Figure 5.10](net-5-4.md#b25), the NEXT-HOP attribute for the route <span style="border-bottom:1px dotted currentColor" data-gap="516-1">“AS2 AS3 x”</span> from <span style="border-bottom:1px dotted currentColor" data-gap="516-2">AS1</span> to x that passes through <span style="border-bottom:1px dotted currentColor" data-gap="516-3">AS2</span> is the IP address of the left interface on router <span style="border-bottom:1px dotted currentColor" data-gap="516-4">2a</span>. The NEXT-HOP attribute for the route <span style="border-bottom:1px dotted currentColor" data-gap="516-5">“AS3 x”</span> from <span style="border-bottom:1px dotted currentColor" data-gap="516-6">AS1</span> to <span style="border-bottom:1px dotted currentColor" data-gap="516-7"><em>x</em></span> that bypasses <span style="border-bottom:1px dotted currentColor" data-gap="516-8">AS2</span> is the IP address of the leftmost interface of router <span style="border-bottom:1px dotted currentColor" data-gap="516-9">3d</span>. In summary, in this toy example, each router in <span style="border-bottom:1px dotted currentColor" data-gap="516-10">AS1</span> becomes aware of two BGP routes to prefix <span style="border-bottom:1px dotted currentColor" data-gap="516-11"><em>x</em></span>:

> 中文第 8 版第 284 页　（仅供参校）第 8 版中，经过 AS2 的路由「AS2 AS3 x」以 2a 左侧接口地址为 NEXT-HOP，直达 AS3 的路由「AS3 x」以 3d 最左侧接口地址为 NEXT-HOP。

<a id="b27"></a>

IP address of leftmost interface for router <span style="border-bottom:1px dotted currentColor" data-gap="516-12">2a; AS2 AS3; x</span>

<a id="b28"></a>

IP address of leftmost interface of router <span style="border-bottom:1px dotted currentColor" data-gap="516-13">3d; AS3; x</span>

<a id="b29"></a>

Here, each BGP route is written as a list with three components: NEXT-HOP; AS-PATH; destination prefix. In practice, a BGP route includes additional attributes, which we will ignore for the time being. Note that the NEXT-HOP attribute is an IP address of a router that does <em>not</em> belong to <span style="border-bottom:1px dotted currentColor" data-gap="516-14">AS1</span>; however, the subnet that contains this IP address directly attaches to <span style="border-bottom:1px dotted currentColor" data-gap="516-15">AS1</span>.

<a id="b30"></a>

### Hot Potato Routing

<a id="b31"></a>

We are now <em>finally</em> in position to talk about BGP routing algorithms in a precise manner. We will begin with one of the simplest routing algorithms, namely, <strong>hot potato routing</strong>.

<a id="b32"></a>

Consider router <span style="border-bottom:1px dotted currentColor" data-gap="517-1">1b</span> in the network in [Figure 5.10](net-5-4.md#b25). As just described, this router will learn about two possible BGP routes to prefix <span style="border-bottom:1px dotted currentColor" data-gap="517-2"><em>x</em></span>. In hot potato routing, the route chosen (from among all possible routes) is that route with the least cost to the NEXT-HOP router beginning that route. In this example, router <span style="border-bottom:1px dotted currentColor" data-gap="517-3">1b</span> will consult its intra-AS routing information to find the least-cost intra-AS path to NEXT-HOP router <span style="border-bottom:1px dotted currentColor" data-gap="517-4">2a</span> and the least-cost intra-AS path to NEXT-HOP router <span style="border-bottom:1px dotted currentColor" data-gap="517-5">3d</span>, and then select the route with the smallest of these least-cost paths. For example, suppose that cost is defined as the number of links traversed. Then the least cost from router <span style="border-bottom:1px dotted currentColor" data-gap="517-6">1b</span> to router <span style="border-bottom:1px dotted currentColor" data-gap="517-7">2a</span> is <span style="border-bottom:1px dotted currentColor" data-gap="517-8">2</span>, the least cost from router <span style="border-bottom:1px dotted currentColor" data-gap="517-9">1b</span> to router <span style="border-bottom:1px dotted currentColor" data-gap="517-10">3d</span> is <span style="border-bottom:1px dotted currentColor" data-gap="517-11">3</span>, and router <span style="border-bottom:1px dotted currentColor" data-gap="517-12">2a</span> would therefore be selected. Router <span style="border-bottom:1px dotted currentColor" data-gap="517-13">1b</span> would then consult its forwarding table (configured by its intra-AS algorithm) and find the interface $I$ that is on the least-cost path to router <span style="border-bottom:1px dotted currentColor" data-gap="517-15">2a</span>. It then adds $(x,I)$ to its forwarding table.

> 中文第 8 版第 284 页　（仅供参校）第 8 版例中，1b 比较开销 2 和 3，选择 2a 并添加表项 (x,I)。旧版在第二个开销处写成 2d，与同段前文的下一跳 3d 不一致。

<a id="b33"></a>

The steps for adding an outside-AS prefix in a router’s forwarding table for hot potato routing are summarized in [Figure 5.11](net-5-4.md#b35). It is important to note that when adding an outside-AS prefix into a forwarding table, both the inter-AS routing protocol (BGP) and the intra-AS routing protocol (e.g., OSPF) are used.

<a id="b34"></a>

[Figure 5.11](net-5-4.md#b35): Steps in adding outside-AS destination in a router’s forwarding table

<a id="b35"></a>

Learn from inter-AS protocol that subnet x is reachable via multiple gateways.

<a id="b36"></a>

→ Use routing info from intra-AS protocol to determine costs of least-cost paths to each of the gateways.

<a id="b37"></a>

→ Hot potato routing: Choose the gateway that has the smallest least cost.

<a id="b38"></a>

→ Determine from forwarding table the interface I that leads to least-cost gateway. Enter (x,I) in forwarding table.

<a id="b39"></a>

The idea behind hot-potato routing is for router <span style="border-bottom:1px dotted currentColor" data-gap="517-17">1b</span> to get packets out of its AS as quickly as possible (more specifically, with the least cost possible) without worrying about the cost of the remaining portions of the path outside of its AS to the destination. In the name “hot potato routing,” a packet is analogous to a hot potato that is burning in your hands. Because it is burning hot, you want to pass it off to another person (another AS) as quickly as possible. Hot potato routing is thus a selfish algorithm—it tries to reduce the cost in its own AS while ignoring the other components of the end-to-end costs outside its AS. Note that with hot potato routing, two routers in the same AS may choose two different AS paths to the same prefix. For example, we just saw that router <span style="border-bottom:1px dotted currentColor" data-gap="518-1">1b</span> would send packets through <span style="border-bottom:1px dotted currentColor" data-gap="518-2">AS2</span> to reach <span style="border-bottom:1px dotted currentColor" data-gap="518-3"><em>x</em></span>. However, router <span style="border-bottom:1px dotted currentColor" data-gap="518-4">1d</span> would bypass <span style="border-bottom:1px dotted currentColor" data-gap="518-5">AS2</span> and send packets directly to <span style="border-bottom:1px dotted currentColor" data-gap="518-6">AS3</span> to reach <span style="border-bottom:1px dotted currentColor" data-gap="518-7">x.</span>

> 中文第 8 版第 284 页　（仅供参校）第 8 版用 1b 和 1d 对比同一 AS 内的不同选择，前者经 AS2 到达 x，后者绕过 AS2，直接向 AS3 转发。

<a id="b40"></a>

### Route-Selection Algorithm

<a id="b41"></a>

In practice, BGP uses an algorithm that is more complicated than hot potato routing, but nevertheless incorporates hot potato routing. For any given destination prefix, the input into BGP’s route-selection algorithm is the set of all routes to that prefix that have been learned and accepted by the router. If there is only one such route, then BGP obviously selects that route. If there are two or more routes to the same prefix, then BGP sequentially invokes the following elimination rules until one route remains:

<a id="b42"></a>

<strong>1.</strong> A route is assigned a <strong>local preference</strong> value as one of its attributes (in addition to the AS-PATH and NEXT-HOP attributes). The local preference of a route could have been set by the router or could have been learned from another router in the same AS. The value of the local preference attribute is a policy decision that is left entirely up to the AS’s network administrator. (We will shortly discuss BGP policy issues in some detail.) The routes with the highest local preference values are selected.

<a id="b43"></a>

<strong>2.</strong> From the remaining routes (all with the same highest local preference value), the route with the shortest AS-PATH is selected. If this rule were the only rule for route selection, then BGP would be using a DV algorithm for path determination, where the distance metric uses the number of AS hops rather than the number of router hops.

<a id="b44"></a>

<strong>3.</strong> From the remaining routes (all with the same highest local preference value and the same AS-PATH length), hot potato routing is used, that is, the route with the closest NEXT-HOP router is selected.

<a id="b45"></a>

<strong>4.</strong> If more than one route still remains, the router uses BGP identifiers to select the route; see \[Stewart 1999\].

<a id="b46"></a>

As an example, let’s again consider router <span style="border-bottom:1px dotted currentColor" data-gap="519-1">1b</span> in [Figure 5.10](net-5-4.md#b25). Recall that there are exactly two BGP routes to prefix <span style="border-bottom:1px dotted currentColor" data-gap="519-2"><em>x</em></span>, one that passes through <span style="border-bottom:1px dotted currentColor" data-gap="519-3">AS2</span> and one that bypasses <span style="border-bottom:1px dotted currentColor" data-gap="519-4">AS2</span>. Also recall that if hot potato routing on its own were used, then BGP would route packets through <span style="border-bottom:1px dotted currentColor" data-gap="519-5">AS2</span> to prefix x. But in the above route-selection algorithm, rule <span style="border-bottom:1px dotted currentColor" data-gap="519-6">2</span> is applied before rule <span style="border-bottom:1px dotted currentColor" data-gap="519-7">3</span>, causing BGP to select the route that bypasses <span style="border-bottom:1px dotted currentColor" data-gap="519-8">AS2</span>, since that route has a shorter AS PATH. So we see that with the above route-selection algorithm, BGP is no longer a selfish algorithm—it first looks for routes with short AS paths (thereby likely reducing end-to-end delay).

> 中文第 8 版第 285 页　（仅供参校）第 8 版以 1b 说明选择规则的先后次序，先比较 AS-PATH 长度时会绕过 AS2，与只按热土豆原则决策的结果不同。

<a id="b47"></a>

As noted above, BGP is the <em>de facto</em> standard for inter-AS routing for the Internet. To see the contents of various BGP routing tables (large!) extracted from routers in <span style="border-bottom:1px dotted currentColor" data-gap="519-9">tier-1</span> ISPs, see http://www.routeviews.org. BGP routing tables often contain over half a million routes (that is, prefixes and corresponding attributes). Statistics about the size and characteristics of BGP routing tables are presented in \[Huston 2019b\].

<a id="b48"></a>

## 5.4.4 IP-Anycast

<a id="b49"></a>

In addition to being the Internet’s inter-AS routing protocol, BGP is often used to implement the IP-anycast service \[RFC 1546, RFC 7094\], which is commonly used in DNS. To motivate IP-anycast, consider that in many applications, we are interested in (1) replicating the same content on different servers in many different dispersed geographical locations, and (2) having each user access the content from the server that is closest. For example, a CDN may replicate videos and other objects on servers in different countries. Similarly, the DNS system can replicate DNS records on DNS servers throughout the world. When a user wants to access this replicated content, it is desirable to point the user to the “nearest” server with the replicated content. BGP’s route-selection algorithm provides an easy and natural mechanism for doing so.

<a id="b50"></a>

To make our discussion concrete, let’s describe how a CDN might use IP-anycast. As shown in [Figure 5.12](net-5-4.md#b52), during the IP-anycast configuration stage, the CDN company assigns the <em>same</em> IP address to each of its servers, and uses standard BGP to advertise this IP address from each of the servers. When a BGP router receives multiple route advertisements for this IP address, it treats these advertisements as providing different paths to the same physical location (when, in fact, the advertisements are for different paths to different physical locations). When configuring its routing table, each router will locally use the BGP route-selection algorithm to pick the “best” (for example, closest, as determined by AS-hop counts) route to that IP address. For example, if one BGP route (corresponding to one location) is only one AS hop away from the router, and all other BGP routes (corresponding to other locations) are two or more AS hops away, then the BGP router would choose to route packets to the location that is one hop away. After this initial BGP address-advertisement phase, the CDN can do its main job of distributing content. When a client requests the video, the CDN returns to the client the common IP address used by the geographically dispersed servers, no matter where the client is located. When the client sends a request to that IP address, Internet routers then forward the request packet to the “closest” server, as defined by the BGP route-selection algorithm.

<a id="b52"></a>

![Figure 5.12 · Using IP-anycast to bring users to the closest CDN server — CDN servers A and B both advertise 212.21.21.21. They attach to 3b and 1d respectively. AS2 learns routes from AS1 and AS4 and forwards toward the closer server B.](../../assets/net/drawings/fig-5-12-en.svg)

<a id="b51"></a>

[Figure 5.12](net-5-4.md#b52): Using IP-anycast to bring users to the closest CDN server

<a id="b53"></a>

Although the above CDN example nicely illustrates how IP-anycast can be used, in practice, CDNs generally choose not to use IP-anycast because BGP routing changes can result in different packets of the same TCP connection arriving at different instances of the Web server. But IP-anycast is extensively used by the DNS system to direct DNS queries to the closest root DNS server. Recall from [Section 2.4](net-2-4.md), there are currently <span style="border-bottom:1px dotted currentColor" data-gap="521-1">13</span> IP addresses for root DNS servers. But corresponding to each of these addresses, there are multiple DNS root servers, with some of these addresses having over <span style="border-bottom:1px dotted currentColor" data-gap="521-2">100</span> DNS root servers scattered over all corners of the world. When a DNS query is sent to one of these <span style="border-bottom:1px dotted currentColor" data-gap="521-3">13</span> IP addresses, IP anycast is used to route the query to the nearest of the DNS root servers that is responsible for that address. \[Li 2018; Zhou 2023\] present recent measurements illustrating Internet anycast, use, performance, and challenges.

<a id="b54"></a>

## 5.4.5 Routing Policy

<a id="b55"></a>

When a router selects a route to a destination, the AS routing policy can trump all other considerations, such as shortest AS path or hot potato routing. Indeed, in the route-selection algorithm, routes are first selected according to the local-preference attribute, whose value is fixed by the policy of the local AS.

<a id="b56"></a>

Let’s illustrate some of the basic concepts of BGP routing policy with a simple example. [Figure 5.13](net-5-4.md#b58) shows six interconnected autonomous systems: <span style="border-bottom:1px dotted currentColor" data-gap="521-4">A, B, C, W, X</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="521-5">Y</span>. It is important to note that <span style="border-bottom:1px dotted currentColor" data-gap="521-6">A, B, C, W, X</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="521-7">Y</span> are ASs, not routers. Let’s assume that autonomous systems <span style="border-bottom:1px dotted currentColor" data-gap="522-1">W, X</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="522-2">Y</span> are access ISPs and that <span style="border-bottom:1px dotted currentColor" data-gap="522-3">A, B,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="522-4">C</span> are backbone provider networks. We’ll also assume that <span style="border-bottom:1px dotted currentColor" data-gap="522-5">A, B,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="522-6">C</span>, directly send traffic to each other, and provide full BGP information to their customer networks. All traffic entering an ISP access network must be destined for that network, and all traffic leaving an ISP access network must have originated in that network. <span style="border-bottom:1px dotted currentColor" data-gap="522-7">W</span> and <span style="border-bottom:1px dotted currentColor" data-gap="522-8">Y</span> are clearly access ISPs. <span style="border-bottom:1px dotted currentColor" data-gap="522-9">X</span> is a <strong>multi-homed access ISP</strong>, since it is connected to the rest of the network via two different providers (a scenario that is becoming increasingly common in practice). However, like W and <span style="border-bottom:1px dotted currentColor" data-gap="522-10">Y, X</span> itself must be the source/destination of all traffic leaving/entering <span style="border-bottom:1px dotted currentColor" data-gap="522-11">X</span>. But how will this stub network behavior be implemented and enforced? How will <span style="border-bottom:1px dotted currentColor" data-gap="522-12">X</span> be prevented from forwarding traffic between <span style="border-bottom:1px dotted currentColor" data-gap="522-13">B</span> and <span style="border-bottom:1px dotted currentColor" data-gap="522-14">C</span>? This can easily be accomplished by controlling the manner in which BGP routes are advertised. In particular, <span style="border-bottom:1px dotted currentColor" data-gap="522-15">X</span> will function as an access ISP network if it advertises (to its neighbors <span style="border-bottom:1px dotted currentColor" data-gap="522-16">B</span> and <span style="border-bottom:1px dotted currentColor" data-gap="522-17">C</span>) that it has no paths to any other destinations except itself. That is, even though <span style="border-bottom:1px dotted currentColor" data-gap="522-18">X</span> may know of a path, say <span style="border-bottom:1px dotted currentColor" data-gap="522-19">XCY</span>, that reaches network <span style="border-bottom:1px dotted currentColor" data-gap="522-20">Y</span>, it will not advertise this path to <span style="border-bottom:1px dotted currentColor" data-gap="522-21">B</span>. Since <span style="border-bottom:1px dotted currentColor" data-gap="522-22">B</span> is unaware that <span style="border-bottom:1px dotted currentColor" data-gap="522-23">X</span> has a path to <span style="border-bottom:1px dotted currentColor" data-gap="522-24">Y, B</span> would never forward traffic destined to <span style="border-bottom:1px dotted currentColor" data-gap="522-25">Y </span>(or <span style="border-bottom:1px dotted currentColor" data-gap="522-26">C</span>) via <span style="border-bottom:1px dotted currentColor" data-gap="522-27">X</span>. This simple example illustrates how a selective route advertisement policy can be used to implement customer/provider routing relationships.

<a id="b58"></a>

![Figure 5.13 · A simple BGP policy scenario — Providers A, B and C interconnect. Customer W connects to A. X connects to both B and C. Y connects to C.](../../assets/net/drawings/fig-5-13-en.svg)

<a id="b57"></a>

[Figure 5.13](net-5-4.md#b58): A simple BGP policy scenario

<a id="b59"></a>

Let’s next focus on a provider network, say AS <span style="border-bottom:1px dotted currentColor" data-gap="522-28">B</span>. Suppose that <span style="border-bottom:1px dotted currentColor" data-gap="522-29">B</span> has learned (from <span style="border-bottom:1px dotted currentColor" data-gap="522-30">A</span>) that <span style="border-bottom:1px dotted currentColor" data-gap="522-31">A</span> has a path AW to <span style="border-bottom:1px dotted currentColor" data-gap="522-32">W</span>. <span style="border-bottom:1px dotted currentColor" data-gap="522-33">B</span> can thus install the route AW into its routing information base. Clearly, <span style="border-bottom:1px dotted currentColor" data-gap="522-34">B</span> also wants to advertise the path BAW to its customer, <span style="border-bottom:1px dotted currentColor" data-gap="522-35">X</span>, so that <span style="border-bottom:1px dotted currentColor" data-gap="522-36">X</span> knows that it can route to <span style="border-bottom:1px dotted currentColor" data-gap="522-37">W</span> via <span style="border-bottom:1px dotted currentColor" data-gap="522-38">B</span>. But should <span style="border-bottom:1px dotted currentColor" data-gap="522-39">B</span> advertise the path BAW to <span style="border-bottom:1px dotted currentColor" data-gap="522-40">C</span>? If it does so, then <span style="border-bottom:1px dotted currentColor" data-gap="522-41">C</span> could route traffic to <span style="border-bottom:1px dotted currentColor" data-gap="522-42">W</span> via BAW. If <span style="border-bottom:1px dotted currentColor" data-gap="522-43">A, B,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="522-44">C</span> are all backbone providers, than <span style="border-bottom:1px dotted currentColor" data-gap="522-45">B</span> might rightly feel that it should not have to shoulder the burden (and cost!) of carrying transit traffic between <span style="border-bottom:1px dotted currentColor" data-gap="522-46">A</span> and <span style="border-bottom:1px dotted currentColor" data-gap="522-47">C</span>. <span style="border-bottom:1px dotted currentColor" data-gap="522-48">B</span> might rightly feel that it is <span style="border-bottom:1px dotted currentColor" data-gap="523-1">A’s</span> and <span style="border-bottom:1px dotted currentColor" data-gap="523-2">C’s</span> job (and cost!) to make sure that <span style="border-bottom:1px dotted currentColor" data-gap="523-3">C</span> can route to/from A’s customers via a direct connection between <span style="border-bottom:1px dotted currentColor" data-gap="523-4">A</span> and <span style="border-bottom:1px dotted currentColor" data-gap="523-5">C</span>. There are currently no official standards that govern how backbone ISPs route among themselves. However, a rule of thumb followed by commercial ISPs is that any traffic flowing across an ISP’s backbone network must have either a source or a destination (or both) in a network that is a customer of that ISP; otherwise the traffic would be getting a free ride on the ISP’s network. Individual peering agreements (that would govern questions such as those raised above) are typically negotiated between pairs of ISPs and are often confidential; \[Huston 1999a; Huston 2012\] provide an interesting discussion of peering agreements. For a detailed description of how routing policy reflects commercial relationships among ISPs, see \[Gao 2001; Dmitiropoulos 2007\]. For a discussion of BGP routing polices from an ISP standpoint, see \[Caesar 2005b\].

<a id="b60"></a>

### Principles in Practice

<a id="b61"></a>

#### Why are There Different Inter-AS and Intra-AS Routing Protocols?

<a id="b62"></a>

Having now studied the details of specific inter-AS and intra-AS routing protocols deployed in today’s Internet, let’s conclude by considering perhaps the most fundamental question we could ask about these protocols in the first place (hopefully, you have been wondering this all along, and have not lost the forest for the trees!): Why are different inter-AS and intra-AS routing protocols used?

<a id="b63"></a>

The answer to this question gets at the heart of the differences between the goals of routing within an AS and among ASs:

<a id="b64"></a>

- <em>Policy.</em> Among ASs, policy issues dominate. It may well be important that traffic originating in a given AS not be able to pass through another specific AS. Similarly, a given AS may well want to control what transit traffic it carries between other ASs. We have seen that BGP carries path attributes and provides for controlled distribution of routing information so that such policy-based routing decisions can be made. Within an AS, everything is nominally under the same administrative control, and thus policy issues play a much less important role in choosing routes within the AS.

<a id="b65"></a>

- <em>Scale.</em> The ability of a routing algorithm and its data structures to scale to handle routing to/among large numbers of networks is a critical issue in inter-AS routing. Within an AS, scalability is less of a concern. For one thing, if a single ISP becomes too large, it is always possible to divide it into two ASs and perform inter-AS routing between the two new ASs. (Recall that OSPF allows such a hierarchy to be built by splitting an AS into areas.)

<a id="b66"></a>

- <em>Performance.</em> Because inter-AS routing is so policy oriented, the quality (for example, performance) of the routes used is often of secondary concern (that is, a longer or more costly route that satisfies certain policy criteria may well be taken over a route that is shorter but does not meet that criteria). Indeed, we saw that among ASs, there is not even the notion of cost (other than AS hop count) associated with routes. Within a single AS, however, such policy concerns are of less importance, allowing routing to focus more on the level of performance realized on a route.

<a id="b67"></a>

This completes our brief introduction to BGP. Understanding BGP is important because it plays a central role in the Internet. We encourage you to consult the BGP references in this section (in particular \[Stewart 1999; Huston 2019a\]) and the outstanding online BGP resources available at \[NSRC 2025\].

<a id="b68"></a>

## 5.4.6 Putting the Pieces Together: Obtaining Internet Presence

<a id="b69"></a>

Although this subsection is not about BGP <em>per se</em>, it brings together many of the protocols and concepts we’ve seen thus far, including IP addressing, DNS, and BGP.

<a id="b70"></a>

Suppose you have just created a small company that has a number of servers, including a public Web server that describes your company’s products and services, a mail server from which your employees obtain their e-mail messages, and a DNS server. Naturally, you would like the entire world to be able to visit your Web site in order to learn about your exciting products and services. Moreover, you would like your employees to be able to send and receive e-mail to potential customers throughout the world.

<a id="b71"></a>

To meet these goals, you first need to obtain Internet connectivity, which is done by contracting with, and connecting to, a local ISP. Your company will have a gateway router, which will be connected to a router in your local ISP. This connection might be a DSL connection through the existing telephone infrastructure, a leased line to the ISP’s router, or one of the many other access solutions described in [Chapter 1](net-1.md). In the simplest case, your local ISP will also provide you with an IP address range, for example, a <span style="border-bottom:1px dotted currentColor" data-gap="525-1">/24</span> address range consisting of <span style="border-bottom:1px dotted currentColor" data-gap="525-2">256</span> addresses. Once you have your physical connectivity and your IP address range, you will assign one of the IP addresses (in your address range) to your Web server, one to your mail server, one to your DNS server, one to your gateway router, and other IP addresses to other servers and networking devices in your company’s network. (In the case that your ISP is using NAT, described in [Section 4.3.3](net-4-3.md#b66), your server addressing setup would be a bit more complicated.)

> 中文第 8 版第 288 页　（仅供参校）第 8 版在公司联网示例中使用包含 256 个地址的 /24 地址块。

<a id="b72"></a>

In addition to contracting with an ISP, you will also need to contract with an Internet registrar to obtain a domain name for your company, as described in [Chapter 2](net-2.md). For example, if your company’s name is, say, Xanadu Inc., you will naturally try to obtain the domain name xanadu.com. Your company must also obtain presence in the DNS system. Specifically, because outsiders will want to contact your DNS server to obtain the IP addresses of your servers, you will also need to provide your registrar with the IP address of your DNS server. Your registrar will then put an entry for your DNS server (domain name and corresponding IP address) in the .com top-level-domain servers, as described in [Chapter 2](net-2.md). After this step is completed, any user who knows your domain name (e.g., xanadu.com) will be able to obtain the IP address of your DNS server via the DNS system.

<a id="b73"></a>

So that people can discover the IP addresses of your Web server, in your DNS server you will need to include entries that map the host name of your Web server (e.g., www.xanadu.com) to its IP address. You will want to have similar entries for other publicly available servers in your company, including your mail server. In this manner, if Alice wants to browse your Web server, the DNS system will contact your DNS server, find the IP address of your Web server, and give it to Alice. Alice can then establish a TCP connection directly with your Web server.

<a id="b74"></a>

However, there still remains one other necessary and crucial step to allow outsiders from around the world to access your Web server. Consider what happens when Alice, who knows the IP address of your Web server, sends an IP datagram (e.g., a TCP SYN segment) to that IP address. This datagram will be routed through the Internet, visiting a series of routers in many different ASs, and eventually reach your Web server. When any one of the routers receives the datagram, it is going to look for an entry in its forwarding table to determine on which outgoing port it should forward the datagram. Therefore, each of the routers needs to know about the existence of your company’s <span style="border-bottom:1px dotted currentColor" data-gap="526-1">/24</span> prefix (or some aggregate entry). How does a router become aware of your company’s prefix? As we have just seen, it becomes aware of it from BGP! Specifically, when your company contracts with a local ISP and gets assigned a prefix (i.e., an address range), your local ISP will use BGP to advertise your prefix to the ISPs to which it connects. Those ISPs will then, in turn, use BGP to propagate the advertisement. Eventually, all Internet routers will know about your prefix (or about some aggregate that includes your prefix) and thus be able to appropriately forward datagrams destined to your Web and mail servers.
