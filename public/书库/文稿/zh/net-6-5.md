# 6.5 链路虚拟化——用网络实现链路层

原版第 645–652 页 · [English](../en/net-6-5.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-6-5.html)

参校 · 中文第 8 版第 347 页 · 6.5 链路虚拟化

<a id="b0"></a>

本章讨论的是链路层协议，现在已接近尾声，不妨回顾一下我们对“链路”这个术语的理解是如何演变的。本章一开始，我们把链路看作连接两台通信主机的一根物理导线。在研究多路访问协议时，我们看到，一根共享导线可以连接多台主机，而连接主机的“导线”也可以是无线电频谱或其他介质。这使我们对链路有了更抽象一点的认识，开始把它看作一条信道，不再局限于一根导线。在研究以太网局域网（[图 6.15](net-6-4.md#b2)）时，我们看到，互联介质实际上可以是一套相当复杂的交换基础设施。不过，在这一演变过程中，主机自身始终认为，互联介质不过是一条连接两台或多台主机的链路层信道。例如，我们已经看到，一台以太网主机可以完全不知道自己与局域网中的其他主机究竟是通过一段很短的局域网网段（[图 6.17](net-6-4.md#b17)）、一个地理上分散的交换式局域网（[图 6.15](net-6-4.md#b2)），还是一个 VLAN（[图 6.26](net-6-4.md#b125)）连接起来的。

<a id="b1"></a>

对于两台主机之间的拨号调制解调器连接，连接这两台主机的链路实际上就是电话网。电话网是一个逻辑上独立的全球电信网络，有自己的交换机、链路，以及用于数据传输和信令的协议栈。然而，从因特网链路层的角度来看，经过电话网的拨号连接只是一根简单的“导线”。从这个意义上说，因特网将电话网虚拟化了，把电话网看作一种在两台因特网主机之间提供链路层连接的链路层技术。你也许还记得我们在 [第 2 章](net-2.md) 中对覆盖网络的讨论。类似地，覆盖网络把因特网看作在覆盖结点之间提供连接的手段，力求像因特网覆盖在电话网上那样覆盖在因特网上。

<a id="b2"></a>

本节将介绍两种技术。借助这些技术，两台设备之间的虚拟链路在逻辑上表现得像一条物理链路，实际上却由底层一个包含众多互联设备的复杂网络实现。我们将在 [第 6.5.2 节](net-6-5.md#b16) 中介绍上面提到的 VXLAN 技术。不过，首先在 [第 6.5.1 节](net-6-5.md#b3) 中考察的例子是多协议标签交换（MPLS）。与采用电路交换的电话网不同，MPLS 本身就是一种采用分组交换的虚电路网络。它有自己的分组格式和转发行为。因此，从教学角度看，既可以在学习网络层时讨论 MPLS，也可以在学习链路层时讨论它。不过，从因特网的角度来看，和电话网及交换式以太网一样，我们可以把 MPLS 看作一种用于互联 IP 设备的链路层技术。我们对 MPLS 的介绍只能从简，因为关于这类网络完全可以写出整本书来（事实上已经有人这样做了）。有关 MPLS 的详细资料，我们推荐 \[Davie 2000\]。这里我们主要关注 MPLS 如何将 IP 设备互联起来，同时也会稍微深入地探讨一些底层技术。

<a id="b3"></a>

## 6.5.1 多协议标签交换（MPLS）

<a id="b4"></a>

多协议标签交换（MPLS）源自 20 世纪 90 年代中后期业界为提高 IP 路由器转发速率所作的多项努力。这些尝试都借用了虚电路网络中的一个关键概念，即定长标签。其目标是增强现有的基于目的地址的 IP 数据报转发基础设施，并不打算将它抛弃，换成以定长标签和虚电路为基础的设施。具体做法是有选择地给数据报加上标签，让路由器尽可能依据定长标签（而非目的 IP 地址）转发数据报。重要的是，这些技术使用 IP 编址和路由选择，与 IP 紧密配合。IETF 将这些成果统一到 MPLS 协议 \[RFC 3031, RFC 3032\] 中，有效地将虚电路（VC）技术融入了采用路由选择的数据报网络。

<a id="b5"></a>

我们从考察支持 MPLS 的路由器所处理的链路层帧的格式入手，开始学习 MPLS。[图 6.28](net-6-5.md#b7) 表明，在支持 MPLS 的设备之间传送的链路层帧，在第 <span style="border-bottom:1px dotted currentColor" data-gap="647-1">2</span> 层（如以太网）首部和第 <span style="border-bottom:1px dotted currentColor" data-gap="647-2">3</span> 层（即 IP）首部之间增加了一个很短的 MPLS 首部。RFC 3032 规定了这类链路上的 MPLS 首部格式，另一些 RFC 还规定了用于 ATM 和帧中继网络的首部。MPLS 首部中的字段包括标签、为实验用途保留的 <span style="border-bottom:1px dotted currentColor" data-gap="647-3">3 比特</span>、用于指示一系列“堆叠”的 MPLS 首部到此结束的一个 <span style="border-bottom:1px dotted currentColor" data-gap="647-4">S 位</span>（首部堆叠是个高级话题，这里不作讨论），以及生存时间字段。

> 中文第 8 版第 348 页　（仅供参校）第 8 版图 6-28 所示的 MPLS 首部中，标签后的实验字段占 3 比特。

<a id="b7"></a>

| 帧 | MPLS 首部字段 |
| --- | --- |
| PPP 或以太网首部 |   |
| MPLS 首部 | 标签 · Exp · S · TTL |
| IP 首部 |   |
| 链路层帧的其余部分 |   |

<a id="b6"></a>

[图 6.28](net-6-5.md#b7)： MPLS 首部位于链路层首部与网络层首部之间

<a id="b8"></a>

从 [图 6.28](net-6-5.md#b7) 一眼就能看出，加了 MPLS 首部的帧只能在两台都支持 MPLS 的路由器之间发送（不支持 MPLS 的路由器在本该出现 IP 首部的地方发现 MPLS 首部，一定会不知所措！）。支持 MPLS 的路由器常称为标签交换路由器，因为它转发 MPLS 帧时，只需在转发表中查找 MPLS 标签，随后立即把数据报交给相应的输出接口。因此，支持 MPLS 的路由器无须提取目的 IP 地址，也无须在转发表中进行最长前缀匹配查找。不过，路由器怎么知道邻居是否真的支持 MPLS？又怎么知道该把哪个标签与给定的 IP 目的地址关联起来？要回答这些问题，我们得看看一组支持 MPLS 的路由器之间如何交互。

<a id="b9"></a>

在 [图 6.29](net-6-5.md#b11) 的例子中，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="648-1">R1</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="648-2">R4</span> 都支持 MPLS。<span style="border-bottom:1px dotted currentColor" data-gap="648-3">R5</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="648-4">R6</span> 是标准 IP 路由器。<span style="border-bottom:1px dotted currentColor" data-gap="648-5">R1</span> 已向 <span style="border-bottom:1px dotted currentColor" data-gap="648-6">R2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="648-7">R3</span> 通告，自己（<span style="border-bottom:1px dotted currentColor" data-gap="648-8">R1</span>）可以将分组路由到目的地 A，而且收到带有 MPLS 标签 <span style="border-bottom:1px dotted currentColor" data-gap="648-9">6</span> 的帧时，会将其转发到目的地 A。路由器 <span style="border-bottom:1px dotted currentColor" data-gap="648-10">R3</span> 已向路由器 <span style="border-bottom:1px dotted currentColor" data-gap="648-11">R4</span> 通告，自己可以将分组路由到目的地 A 和 D，带有 MPLS 标签 <span style="border-bottom:1px dotted currentColor" data-gap="648-12">10</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="648-13">12</span> 的入向帧将分别被交换到朝向这两个目的地的方向。路由器 <span style="border-bottom:1px dotted currentColor" data-gap="648-14">R2</span> 还向路由器 <span style="border-bottom:1px dotted currentColor" data-gap="648-15">R4</span> 通告，自己（<span style="border-bottom:1px dotted currentColor" data-gap="648-16">R2</span>）可以到达目的地 A，收到带有 MPLS 标签 <span style="border-bottom:1px dotted currentColor" data-gap="648-17">8</span> 的帧时，会将其交换到朝向 A 的方向。注意，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="648-18">R4</span> 现在处于一个很有意思的位置，它有两条 MPLS 路径可以到达 A，一条经由接口 <span style="border-bottom:1px dotted currentColor" data-gap="648-19">0</span>，出向 MPLS 标签为 <span style="border-bottom:1px dotted currentColor" data-gap="648-20">10</span>，另一条经由接口 <span style="border-bottom:1px dotted currentColor" data-gap="648-21">1</span>，MPLS 标签为 <span style="border-bottom:1px dotted currentColor" data-gap="648-22">8</span>。从总体上看，[图 6.29](net-6-5.md#b11) 展示的是 IP 设备 <span style="border-bottom:1px dotted currentColor" data-gap="648-23">R5</span>、<span style="border-bottom:1px dotted currentColor" data-gap="648-24">R6</span>、A 和 D 通过 MPLS 基础设施（支持 MPLS 的路由器 <span style="border-bottom:1px dotted currentColor" data-gap="648-25">R1</span>、<span style="border-bottom:1px dotted currentColor" data-gap="648-26">R2</span>、<span style="border-bottom:1px dotted currentColor" data-gap="648-27">R3</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="648-28">R4</span>）互联起来的情形，与交换式局域网或 ATM 网络将 IP 设备互联起来的方式十分相似。而且，和交换式局域网或 ATM 网络一样，支持 MPLS 的路由器 <span style="border-bottom:1px dotted currentColor" data-gap="648-29">R1</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="648-30">R4</span> 在此过程中根本不必触及分组的 IP 首部。

<a id="b11"></a>

![图 6.29 · MPLS 增强的转发 — R4、R3、R2 和 R1 的转发表分别给出入标签、出标签、目的地及出接口。R4 可经接口 0 到 R3，也可经接口 1 到 R2。R3 的接口 0 通往 D，接口 1 通往 R1。](../../assets/net/drawings/fig-6-29-zh.svg)

**图中表格**

R4

| 入标签 | 出标签 | 目的地 | 出接口 |
| --- | --- | --- | --- |
|   | 10 | A | 0 |
|   | 12 | D | 0 |
|   | 8 | A | 1 |



R3

| 入标签 | 出标签 | 目的地 | 出接口 |
| --- | --- | --- | --- |
| 10 | 6 | A | 1 |
| 12 | 9 | D | 0 |



R2

| 入标签 | 出标签 | 目的地 | 出接口 |
| --- | --- | --- | --- |
| 8 | 6 | A | 0 |



R1

| 入标签 | 出标签 | 目的地 | 出接口 |
| --- | --- | --- | --- |
| 6 | – | A | 0 |

<a id="b10"></a>

[图 6.29](net-6-5.md#b11)： MPLS 增强的转发

<a id="b12"></a>

在上面的讨论中，我们没有指明在支持 MPLS 的路由器之间分发标签所用的具体协议，因为这种信令的细节远远超出了本书的范围。不过，需要指出，IETF 的 MPLS 工作组已在 \[RFC 3468\] 中明确，今后在 MPLS 信令方面的工作重点是 RSVP 协议的一种扩展，称为 RSVP-TE \[RFC 3209\]。我们也没有讨论 MPLS 实际如何计算分组在支持 MPLS 的路由器之间的路径，或如何收集这些路径计算所需的链路状态信息（如链路上尚未被 MPLS 预留的带宽）。现有的链路状态路由选择算法（如 OSPF）已得到扩展，可以把这些信息洪泛到支持 MPLS 的路由器。有趣的是，实际的路径计算算法尚未标准化，目前各厂商都有自己的算法。

<a id="b13"></a>

到目前为止，我们在讨论 MPLS 时一直强调，它根据标签进行交换，无须考虑分组的 IP 地址。不过，MPLS 的真正优势以及如今人们对它感兴趣的原因，主要在于它带来的新流量管理能力，而非交换速率可能得到的提升。如前所述，<span style="border-bottom:1px dotted currentColor" data-gap="649-1">R4</span> 有两条到 A 的 MPLS 路径。如果在更上面的 IP 层依据 IP 地址转发，我们在 [第 5 章](net-5.md) 中学过的 IP 路由选择协议只会指定一条到 A 的最低开销路径。因此，借助 MPLS，分组可以沿着标准 IP 路由选择协议无法选出的路由转发。这是利用 MPLS 进行流量工程 \[RFC 3346; RFC 3272; RFC 2702; Xiao 2000\] 的一种简单形式。网络运营商可以出于策略、性能或其他方面的考虑，改变常规 IP 路由选择的结果，强制去往某个给定目的地的部分流量走一条路径，而让前往同一目的地的其他流量走另一条路径。

<a id="b14"></a>

MPLS 还有许多其他用途。它可以用于快速恢复 MPLS 转发路径，例如在链路发生故障时，将流量重路由到预先计算好的故障切换路径上 \[Kar 2000; Huang 2002; RFC 3469\]。最后要指出的是，MPLS 可以用来实现所谓的虚拟专用网（VPN），而且已经有了这样的应用。ISP 为客户实现 VPN 时，会利用自己支持 MPLS 的网络把客户的各个网络连接起来。利用 MPLS，可以将客户 VPN 使用的资源和编址与通过该 ISP 网络的其他用户所使用的资源和编址隔离开来，详情见 \[DeClercq 2002\]。我们还将在 [第 8.7.1 节](net-8-7.md#b3) 中更详细地介绍 VPN。

<a id="b15"></a>

我们对 MPLS 的讨论很简短，建议读者查阅 \[Davie 2000\] 和上文的参考文献。值得注意的是，在我们于 [第 5 章](net-5.md) 中研究的软件定义网络出现之前，MPLS 就已崭露头角。MPLS 的许多流量工程功能也可以通过 SDN 和我们在 [第 4 章](net-4.md) 中研究过的通用转发模式来实现。MPLS 与 SDN 会继续共存，还是 SDN 等较新的技术终将取代 MPLS，只有时间才能给出答案。

<a id="b16"></a>

## 6.5.2 VXLAN——在 IP 网络上承载以太网

<a id="b17"></a>

我们在 [第 6.4.4 节](net-6-4.md#b113) 中学习的 <span style="border-bottom:1px dotted currentColor" data-gap="650-1">802.1Q</span> VLAN 有两个重要局限。第一，VLAN 的数量不能超过 $2^{12}$ 个（受 <span style="border-bottom:1px dotted currentColor" data-gap="650-4">802.1Q</span> VLAN 标签中长度为 <span style="border-bottom:1px dotted currentColor" data-gap="650-3">12 比特</span> 的 VLAN 标识符字段限制）。第二，它们必须局限于同一个全程采用交换式以太网的局域网基础设施之内。能否构建规模更大的虚拟局域网？能否将分散在全球各地的第 <span style="border-bottom:1px dotted currentColor" data-gap="650-5">2</span> 层设备连接成一个虚拟局域网？这两个问题的答案都是“能！”办法就是使用一种称为虚拟可扩展局域网（VXLAN）\[RFC 7348\] 的技术。

<a id="b18"></a>

[图 6.30](net-6-5.md#b20) 展示了一个简单的例子，将两个物理上分离的以太网局域网（一个位于美国加利福尼亚州森尼韦尔，另一个位于印度班加罗尔）合并成一个逻辑上的 VXLAN。这样，森尼韦尔以太网网段上的一台主机只要将一个以太网帧发往班加罗尔以太网上某台主机的 MAC 地址，班加罗尔的那台主机就能收到这个帧！实现方法是建立一条链路层隧道，一端位于森尼韦尔局域网的一台设备上，另一端位于班加罗尔局域网的一台设备上。在森尼韦尔局域网中进入隧道的以太网帧，会在班加罗尔局域网中离开隧道。VXLAN 隧道将以太网（更一般地说，是第 <span style="border-bottom:1px dotted currentColor" data-gap="650-6">2</span> 层子网）扩展到第 <span style="border-bottom:1px dotted currentColor" data-gap="650-7">3</span> 层网络边界之外。你或许还记得，我们在 [第 4 章](net-4.md) 中见过利用隧道技术穿过中间的 <span style="border-bottom:1px dotted currentColor" data-gap="651-1">IPv4</span> 网络，将一个 <span style="border-bottom:1px dotted currentColor" data-gap="650-8">IPv6</span> 网络与另一个 <span style="border-bottom:1px dotted currentColor" data-gap="650-9">IPv6</span> 网络连接起来。VXLAN 是又一个将整个网络（这里指隧道两个端点之间的 IP 网络）虚拟化为单条逻辑链路的例子。在 [第 7 章](net-7.md) 中，我们还将看到隧道技术在蜂窝网络中的广泛应用。事实上，在非常多的网络环境中都能见到隧道技术 \[Zave 2024\]。

<a id="b20"></a>

![图 6.30 · 连接两地网段的 VXLAN — 主机 A 发出的以太网帧由隧道端点 x 封装，经因特网发往隧道端点 y，解封装后交给主机 B。放大图显示以太网帧、UDP 报文段和 IP 数据报之间的封装关系。](../../assets/net/drawings/fig-6-30-zh.svg)

<a id="b19"></a>

[图 6.30](net-6-5.md#b20)： 一个包含桑尼维尔和班加罗尔两地网段的 VXLAN

<a id="b21"></a>

VXLAN 隧道端点（VTEP）在 VXLAN 中起着至关重要的作用。VTEP 可以是一台普通的物理交换机或路由器，也可以是数据中心中的虚拟交换机或路由器，经过配置后用来实现 VXLAN。在 [图 6.30](net-6-5.md#b20) 中，位于桑尼维尔的主机 A 发送一个以太网帧，其目的 MAC 地址是位于班加罗尔的主机 B 的 MAC 地址。VTEP <span style="border-bottom:1px dotted currentColor" data-gap="651-2"><em>x</em></span> 通过物理链路连接到桑尼维尔的局域网，因此能收到这个帧。它注意到该帧发往主机 B，并且知道主机 B 位于隧道的另一端。于是，VTEP x 把整个以太网帧连同一些附加的 VXLAN 首部信息一起放入一个标准 UDP 数据报的有效载荷中。这些首部信息包含一个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="651-3">24 比特</span> 的 VXLAN 网络标识符（VNI），使得每个扩展局域网都可以标识 <span style="border-bottom:1px dotted currentColor" data-gap="651-4">约 1600 万</span> 个 VXLAN。VXLAN 能够支持如此多的虚拟局域网，这对数据中心的应用场景尤其有价值。

<a id="b22"></a>

随后，把包含原始以太网帧和首部信息的 UDP 数据报放入一个 IP 数据报中，其目的地址为实现 VXLAN 隧道另一端的 VTEP <span style="border-bottom:1px dotted currentColor" data-gap="652-1"><em>y</em></span>。接下来，<span style="border-bottom:1px dotted currentColor" data-gap="652-2"><em>x</em></span> 与 <span style="border-bottom:1px dotted currentColor" data-gap="652-3"><em>y</em></span> 之间的 IP 网络就像平常交付任何数据报一样，把这个 IP 数据报交付给 <span style="border-bottom:1px dotted currentColor" data-gap="652-4"><em>y</em></span>，对其中的内容全然不知。VTEP <span style="border-bottom:1px dotted currentColor" data-gap="652-5"><em>y</em></span> 收到数据报，发现其中有一个携带 VXLAN 以太网帧的 UDP 报文段，就取出以太网帧，将它发送到班加罗尔的以太网上。随后，主机 B 就收到了源 MAC 地址为 A、目的 MAC 地址为 B 的原始以太网帧。

<a id="b23"></a>

像 [图 6.30](net-6-5.md#b20) 所示的那样，把一个以太网数据报封装到一个 UDP 报文段中，再把这个报文段封装到一个 IP 数据报中。如果你能理解这种颇为特别的分层方式，那你就真正掌握了隧道和链路虚拟化这两个概念，也理解了整个网络可以充当一条虚拟链路的思想！

<a id="b24"></a>

在这段对 VXLAN 的简要讨论中，我们略过了一些重要问题。例如，VTEP <span style="border-bottom:1px dotted currentColor" data-gap="652-6"><em>x</em></span> 怎么知道主机 B 在隧道的另一端？UDP 数据报中包含哪些 VXLAN 首部信息？哪些应用场景需要大量 VXLAN？要了解 VXLAN 的细节及其应用，\[Arista VXLAN 2017; Cisco VXLAN 2014; Juniper VXLAN 2024; RFC 7348\] 都是很好的参考资料。
