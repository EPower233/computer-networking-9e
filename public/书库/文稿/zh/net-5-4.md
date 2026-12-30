# 5.4 互联网服务提供商之间的路由选择——BGP

原版第 511–527 页 · [English](../en/net-5-4.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-5-4.html)

参校 · 中文第 8 版第 281 页 · 5.4 ISP 之间的路由选择和 BGP

<a id="b0"></a>

> 将因特网黏合起来的 BGP

<a id="b1"></a>

我们刚刚了解到，OSPF 是自治系统（AS）内部路由选择协议的一个例子。当源和目的地位于同一个 AS 内时，分组所走的路由完全由 AS 内部路由选择协议决定。然而，要让分组跨越多个 AS，例如从廷巴克图的一部智能手机到达硅谷某数据中心的一台服务器，就需要自治系统间路由选择协议。由于 AS 间路由选择协议需要多个 AS 之间的协调，相互通信的 AS 必须运行相同的 AS 间路由选择协议。事实上，因特网上所有 AS 都运行同一种 AS 间路由选择协议，叫作边界网关协议，人们更常用它的缩写 BGP \[RFC 4271; Stewart 1999\]。

<a id="b2"></a>

BGP 可以说是因特网所有协议中最重要的一个（唯一能与之争夺这一地位的，大概就是我们在 [第 4.3 节](net-4-3.md) 学过的 IP 协议），因为正是这个协议把因特网中成千上万的 ISP 黏合在一起。我们很快就会看到，BGP 与 [第 5.2.2 节](net-5-2.md#b39) 中介绍的距离向量路由选择一脉相承，是一种分散式的异步协议。尽管 BGP 相当复杂，学习起来颇具挑战性，但要深入理解因特网，就需要熟悉它的基本原理和运行方式。花时间学习 BGP 将会非常值得。

<a id="b3"></a>

## 5.4.1 BGP 的作用

<a id="b4"></a>

为了理解 BGP 的职责，我们来考虑一个 AS 和其中任意一台路由器。回想一下，每台路由器都有一张转发表，在把到达的分组转发到路由器的输出链路的过程中，这张表起着核心作用。我们已经知道，对于位于同一 AS 内的目的地，路由器中相应的转发表项由该 AS 的内部路由选择协议决定。那么，AS 以外的目的地又该怎么办呢？这正是 BGP 大显身手的地方。

<a id="b5"></a>

在 BGP 中，分组的路由选择以 CIDR 前缀为目的地，每个前缀代表一个子网或一组子网，无须具体到某个目的地址。在 BGP 的世界里，目的地可以写成 <span style="border-bottom:1px dotted currentColor" data-gap="512-1">138.16.68/22</span> 这样的形式，本例中它包含 <span style="border-bottom:1px dotted currentColor" data-gap="512-2">1,024</span> 个 IP 地址。因此，路由器的转发表会有形如 $(x,I)$ 的表项，其中 $x$ 是一个前缀（如 <span style="border-bottom:1px dotted currentColor" data-gap="512-5">138.16.68/22</span>），$I$ 是路由器某个接口的接口号。

> 中文第 8 版第 281 页　（仅供参校）第 8 版的示例前缀为 138.16.68/22，包含 1 024 个地址，转发表项 (x,I) 中 x 为前缀，I 为接口号。

<a id="b6"></a>

作为一种 AS 间路由选择协议，BGP 为每台路由器提供了完成以下任务的手段。

<a id="b7"></a>

<strong>1.</strong> 从相邻 AS 获取前缀可达性信息。具体来说，BGP 允许每个子网向因特网的其他部分通告自己的存在。子网高声喊道，“我存在，我就在这里！”BGP 则确保因特网中的所有路由器都知道这个子网。如果没有 BGP，每个子网都将是一座孤岛，孤零零地存在着，因特网的其他部分既不知道它，也到达不了它。

<a id="b8"></a>

<strong>2.</strong> 确定通往各前缀的“最佳”路由。对于某个特定前缀，路由器可能获知两条或更多条不同的路由。为了确定最佳路由，路由器将在本地运行 BGP 路由选择过程（使用通过邻居路由器获得的前缀可达性信息）。最佳路由由策略和可达性信息共同决定。

<a id="b9"></a>

下面我们深入了解 BGP 如何完成这两项任务。

<a id="b10"></a>

## 5.4.2 通告 BGP 路由信息

<a id="b11"></a>

考虑 [图 5.8](net-5-4.md#b13) 所示的网络。可以看到，这个简单网络有三个自治系统，分别是 <span style="border-bottom:1px dotted currentColor" data-gap="513-1">AS1、AS2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="513-2">AS3</span>。如图所示，<span style="border-bottom:1px dotted currentColor" data-gap="513-3">AS3</span> 包含一个前缀为 <span style="border-bottom:1px dotted currentColor" data-gap="513-4"><em>x</em></span> 的子网。在每个 AS 中，路由器分为网关路由器和内部路由器两类。网关路由器位于 AS 边缘，直接连接到其他 AS 中的一台或多台路由器。内部路由器只连接本 AS 内部的主机和路由器。例如，在 <span style="border-bottom:1px dotted currentColor" data-gap="513-5">AS1</span> 中，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="513-6">1c</span> 是网关路由器，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="513-7">1a</span>、<span style="border-bottom:1px dotted currentColor" data-gap="513-8">1b</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="513-9">1d</span> 是内部路由器。

> 中文第 8 版第 282 页　（仅供参校）第 8 版图 5-8 以 AS1 为例，1c 是网关路由器，1a、1b、1d 是内部路由器，后面添加新链路之前的拓扑适用这一划分。

<a id="b13"></a>

![图 5.8 · 一个包含三个自治系统的网络。AS3 中有一个前缀为 x 的子网 — AS1 经 1c 与 2a 接入 AS2，AS2 经 2c 与 3a 接入 AS3。子网前缀 x 接在 3d 上。](../../assets/net/drawings/fig-5-8-zh.svg)

<a id="b12"></a>

[图 5.8](net-5-4.md#b13)： 一个包含三个自治系统的网络。AS3 中有一个前缀为 x 的子网

<a id="b14"></a>

考虑怎样把前缀 x 的可达性信息通告给 [图 5.8](net-5-4.md#b13) 所示的所有路由器。从总体上看，这很简单。首先，<span style="border-bottom:1px dotted currentColor" data-gap="513-10">AS3</span> 向 <span style="border-bottom:1px dotted currentColor" data-gap="513-11">AS2</span> 发送一份 BGP 报文，说明 x 存在并且位于 <span style="border-bottom:1px dotted currentColor" data-gap="513-12">AS3</span> 中。我们把这份报文记为“<span style="border-bottom:1px dotted currentColor" data-gap="513-13">AS3 x</span>”。然后，<span style="border-bottom:1px dotted currentColor" data-gap="513-14">AS2</span> 向 <span style="border-bottom:1px dotted currentColor" data-gap="513-15">AS1</span> 发送一份 BGP 报文，说明 <span style="border-bottom:1px dotted currentColor" data-gap="513-16"><em>x</em></span> 存在，并且可以先经过 <span style="border-bottom:1px dotted currentColor" data-gap="513-17">AS2</span>，再到 <span style="border-bottom:1px dotted currentColor" data-gap="513-18">AS3</span>，从而到达 x。我们把这份报文记为 <span style="border-bottom:1px dotted currentColor" data-gap="513-19">“AS2 AS3 x”</span>。这样，每个自治系统既能得知 <span style="border-bottom:1px dotted currentColor" data-gap="513-20"><em>x</em></span> 的存在，又能获知一条通往 <span style="border-bottom:1px dotted currentColor" data-gap="513-21"><em>x</em></span> 的、由自治系统组成的路径。

<a id="b15"></a>

上一段关于通告 BGP 可达性信息的讨论应该已经讲清了大致思路，但还不够精确，因为实际上相互发送报文的是路由器，自治系统本身并不发送报文。为了弄清这一点，我们重新考察 [图 5.8](net-5-4.md#b13) 中的例子。在 BGP 中，路由器两两之间通过使用 <span style="border-bottom:1px dotted currentColor" data-gap="514-1">179</span> 号端口的半永久性 TCP 连接交换路由信息。每条这样的 TCP 连接，连同通过该连接发送的所有 BGP 报文，统称为一条 BGP 连接。进一步说，跨越两个 AS 的 BGP 连接称为外部 BGP（eBGP）连接，同一 AS 内部的路由器之间的 BGP 会话称为内部 BGP（iBGP）连接。[图 5.9](net-5-4.md#b17) 给出了 [图 5.8](net-5-4.md#b13) 所示网络中 BGP 连接的例子。通常，每条直接连接不同 AS 中网关路由器的链路上都有一条 eBGP 连接。因此，在 [图 5.9](net-5-4.md#b17) 中，网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="514-2">1c</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="514-3">2a</span> 之间有一条 eBGP 连接，网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="514-4">2c</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="514-5">3a</span> 之间也有一条 eBGP 连接。

> 中文第 8 版第 282 页　（仅供参校）第 8 版在此给出的 BGP 会话使用 TCP 端口 179。

<a id="b17"></a>

![图 5.9 · eBGP 连接和 iBGP 连接 — 每个 AS 内的四台路由器两两建立 iBGP 连接。跨 AS 的两条 eBGP 连接是 1c 与 2a、2c 与 3a。](../../assets/net/drawings/fig-5-9-zh.svg)

<a id="b16"></a>

[图 5.9](net-5-4.md#b17)： eBGP 连接和 iBGP 连接

<a id="b18"></a>

每个 AS 内部的路由器之间还有 iBGP 连接。具体来说，[图 5.9](net-5-4.md#b17) 展示了一种常见配置，在同一 AS 内的每一对路由器之间都建立一条 BGP 连接，从而在每个 AS 内部形成由 TCP 连接构成的网状结构。在 [图 5.9](net-5-4.md#b17) 中，长虚线表示 eBGP 连接，短虚线表示 iBGP 连接。请注意，iBGP 连接并不总是与物理链路一一对应。

<a id="b19"></a>

传播可达性信息需要同时使用 iBGP 和 eBGP 会话。再次考虑向 <span style="border-bottom:1px dotted currentColor" data-gap="514-7">AS1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="514-8">AS2</span> 中的所有路由器通告前缀 <span style="border-bottom:1px dotted currentColor" data-gap="514-6"><em>x</em></span> 的可达性信息的过程。首先，网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="514-9">3a</span> 向网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-2">2c</span> 发送 eBGP 报文 <span style="border-bottom:1px dotted currentColor" data-gap="515-1">“AS3 x”</span>。随后，网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-3">2c</span> 向 <span style="border-bottom:1px dotted currentColor" data-gap="515-5">AS2</span> 中所有其他路由器（包括网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-6">2a</span>）发送 iBGP 报文“<span style="border-bottom:1px dotted currentColor" data-gap="515-4">AS3 x</span>”。接着，网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-7">2a</span> 向网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-9">1c</span> 发送 eBGP 报文 <span style="border-bottom:1px dotted currentColor" data-gap="515-8">“AS2 AS3 x”</span>。最后，网关路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-10">1c</span> 使用 iBGP 向 <span style="border-bottom:1px dotted currentColor" data-gap="515-12">AS1</span> 中的所有路由器发送报文 <span style="border-bottom:1px dotted currentColor" data-gap="515-11">“AS2 AS3 x”</span>。这个过程完成后，<span style="border-bottom:1px dotted currentColor" data-gap="515-13">AS1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="515-14">AS2</span> 中的每台路由器都知道了 <span style="border-bottom:1px dotted currentColor" data-gap="515-15"><em>x</em></span> 的存在，也知道了一条通往 <span style="border-bottom:1px dotted currentColor" data-gap="515-16">x</span> 的 AS 路径。

> 中文第 8 版第 282 页　（仅供参校）第 8 版例中 3a 向 2c 通告「AS3 x」，2c 在 AS2 内转发该通告，随后 2a 向 1c 通告「AS2 AS3 x」，1c 再向 AS1 内部传播。

<a id="b20"></a>

当然，在实际网络中，从一台给定的路由器到一个给定的目的地可能有许多条不同的路径，每条路径经过不同的 AS 序列。例如，考虑 [图 5.10](net-5-4.md#b25) 中的网络，它在 [图 5.8](net-5-4.md#b13) 所示的原网络上增加了一条从路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-17">1d</span> 到路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-18">3d</span> 的物理链路。这时，从 <span style="border-bottom:1px dotted currentColor" data-gap="515-19">AS1</span> 到 x 有两条路径，即经过路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-21">1c</span> 的路径 <span style="border-bottom:1px dotted currentColor" data-gap="515-20">“AS2 AS3 x”</span>，以及经过路由器 <span style="border-bottom:1px dotted currentColor" data-gap="515-23">1d</span> 的新路径 <span style="border-bottom:1px dotted currentColor" data-gap="515-22">“AS3 x”</span>。

<a id="b21"></a>

## 5.4.3 确定最佳路由

<a id="b22"></a>

我们刚刚了解到，从一台给定的路由器到一个目的子网可能有许多条路径。事实上，在因特网上，路由器常常会收到关于数十条不同候选路径的可达性信息。路由器如何从中作出选择（然后相应地配置转发表）呢？

<a id="b23"></a>

回答这个关键问题之前，我们还需要介绍几个 BGP 术语。路由器通过 BGP 连接通告一个前缀时，会随前缀一起附上若干个 BGP 属性。用 BGP 的术语来说，一个前缀连同它的各项属性称为一条路由。其中两个比较重要的属性是 AS-PATH 和 NEXT-HOP。正如我们在上面的例子中看到的，AS-PATH 属性包含一份列表，列出了该通告所经过的各个 AS。为生成 AS-PATH 的值，每当一个前缀传到某个 AS 时，该 AS 就把自己的 ASN 加到 AS-PATH 中已有的列表里。例如，在 [图 5.10](net-5-4.md#b25) 中，从 <span style="border-bottom:1px dotted currentColor" data-gap="515-24">AS1</span> 到子网 x 有两条路由，一条路由的 AS-PATH 为 <span style="border-bottom:1px dotted currentColor" data-gap="515-25">“AS2 AS3”</span>，另一条路由的 AS-PATH 为 <span style="border-bottom:1px dotted currentColor" data-gap="515-26">“AS3”</span>。BGP 路由器还使用 AS-PATH 属性来检测和防止通告在环路中传播。具体来说，如果路由器发现自己的 AS <span style="border-bottom:1px dotted currentColor" data-gap="516-16">已包含在路径列表中，就会拒绝该通告</span>。

<a id="b25"></a>

![图 5.10 · 增加了 AS1 与 AS3 之间对等互联链路的网络 — 1d 和 3d 之间增加了对等互联链路。从 AS1 到前缀 x 的两条路由分别以 2a 和 3d 的左侧接口为下一跳。](../../assets/net/drawings/fig-5-10-zh.svg)

<a id="b24"></a>

[图 5.10](net-5-4.md#b25)： 增加了 AS1 与 AS3 之间对等互联链路的网络

<a id="b26"></a>

NEXT-HOP 属性有一个微妙而重要的用途，它是连接 AS 间路由选择协议与 AS 内部路由选择协议的关键纽带。NEXT-HOP 是 AS-PATH 起点处的路由器接口的 IP 地址。为了深入理解这个属性，我们再次参看 [图 5.10](net-5-4.md#b25)。如 [图 5.10](net-5-4.md#b25) 所示，从 <span style="border-bottom:1px dotted currentColor" data-gap="516-2">AS1</span> 经过 <span style="border-bottom:1px dotted currentColor" data-gap="516-3">AS2</span> 到 x 的路由 <span style="border-bottom:1px dotted currentColor" data-gap="516-1">“AS2 AS3 x”</span>，其 NEXT-HOP 属性为路由器 <span style="border-bottom:1px dotted currentColor" data-gap="516-4">2a</span> 左侧接口的 IP 地址。从 <span style="border-bottom:1px dotted currentColor" data-gap="516-6">AS1</span> 绕过 <span style="border-bottom:1px dotted currentColor" data-gap="516-8">AS2</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="516-7"><em>x</em></span> 的路由 <span style="border-bottom:1px dotted currentColor" data-gap="516-5">“AS3 x”</span>，其 NEXT-HOP 属性为路由器 <span style="border-bottom:1px dotted currentColor" data-gap="516-9">3d</span> 最左侧接口的 IP 地址。总之，在这个简化的例子中，<span style="border-bottom:1px dotted currentColor" data-gap="516-10">AS1</span> 中的每台路由器都会获知通往前缀 <span style="border-bottom:1px dotted currentColor" data-gap="516-11"><em>x</em></span> 的两条 BGP 路由。

> 中文第 8 版第 284 页　（仅供参校）第 8 版中，经过 AS2 的路由「AS2 AS3 x」以 2a 左侧接口地址为 NEXT-HOP，直达 AS3 的路由「AS3 x」以 3d 最左侧接口地址为 NEXT-HOP。

<a id="b27"></a>

路由器 <span style="border-bottom:1px dotted currentColor" data-gap="516-12">2a</span> 最左侧接口的 IP 地址；AS2 AS3；x

<a id="b28"></a>

路由器 <span style="border-bottom:1px dotted currentColor" data-gap="516-13">3d</span> 最左侧接口的 IP 地址；AS3；x

<a id="b29"></a>

这里，每条 BGP 路由都写成一个包含 3 项的列表，即 NEXT-HOP、AS-PATH 和目的前缀。实际中，BGP 路由还包含其他属性，我们暂时忽略它们。请注意，NEXT-HOP 属性是一台不属于 <span style="border-bottom:1px dotted currentColor" data-gap="516-14">AS1</span> 的路由器的 IP 地址，但包含该 IP 地址的子网与 <span style="border-bottom:1px dotted currentColor" data-gap="516-15">AS1</span> 直接相连。

<a id="b30"></a>

### 热土豆路由选择

<a id="b31"></a>

现在，我们终于可以准确地讨论 BGP 的路由选择算法了。先从最简单的路由选择算法之一，即热土豆路由选择开始。

<a id="b32"></a>

考虑 [图 5.10](net-5-4.md#b25) 所示网络中的路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-1">1b</span>。如刚才所述，这台路由器会获知两条可以到达前缀 <span style="border-bottom:1px dotted currentColor" data-gap="517-2"><em>x</em></span> 的 BGP 路由。采用热土豆路由选择时，路由器会比较到各条候选路由起点处的 NEXT-HOP 路由器的开销，选择开销最低的那条路由。在这个例子中，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-3">1b</span> 会查阅自己的 AS 内部路由信息，找出到 NEXT-HOP 路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-4">2a</span> 的 AS 内部最低开销路径，以及到 NEXT-HOP 路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-5">3d</span> 的 AS 内部最低开销路径，比较这两条路径的开销，选择开销较低的路径所对应的路由。例如，假设开销定义为经过的链路数。那么，从路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-6">1b</span> 到路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-7">2a</span> 的最低开销为 <span style="border-bottom:1px dotted currentColor" data-gap="517-8">2</span>，从路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-9">1b</span> 到路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-10">3d</span> 的最低开销为 <span style="border-bottom:1px dotted currentColor" data-gap="517-11">3</span>，因此将选中路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-12">2a</span>。随后，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-13">1b</span> 查阅自己的转发表（由 AS 内部路由选择算法配置），找到通往路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-15">2a</span> 的最低开销路径上的接口 $I$。接着，它将 $(x,I)$ 加入自己的转发表。

> 中文第 8 版第 284 页　（仅供参校）第 8 版例中，1b 比较开销 2 和 3，选择 2a 并添加表项 (x,I)。旧版在第二个开销处写成 2d，与同段前文的下一跳 3d 不一致。

<a id="b33"></a>

[图 5.11](net-5-4.md#b35) 总结了采用热土豆路由选择时，向路由器的转发表中添加 AS 外部前缀的步骤。特别要注意，将 AS 外部前缀加入转发表时，既要使用 AS 间路由选择协议（BGP），也要使用 AS 内部路由选择协议（如 OSPF）。

<a id="b34"></a>

[图 5.11](net-5-4.md#b35)： 向路由器的转发表中添加 AS 外部目的地的步骤

<a id="b35"></a>

从 AS 间路由选择协议获知，经由多个网关均可到达子网 x。

<a id="b36"></a>

→ 利用 AS 内部路由选择协议提供的路由信息，分别算出到各网关的最低开销。

<a id="b37"></a>

→ 热土豆路由选择：比较这些最低开销，选择其中最小者所对应的网关。

<a id="b38"></a>

→ 查阅转发表，确定通往所选网关的接口 I。在转发表中填入 (x,I)。

<a id="b39"></a>

热土豆路由选择的基本思想是，让路由器 <span style="border-bottom:1px dotted currentColor" data-gap="517-17">1b</span> 尽快（更准确地说，以尽可能低的开销）将分组送出自己所在的 AS，无须考虑分组离开本 AS 后到达目的地所需的开销。在“热土豆路由选择”这个名称中，分组好比手里拿着的一颗烫手的热土豆。因为烫得厉害，你想尽快把它递给另一个人（另一个 AS）。所以，热土豆路由选择是一种自私的算法，它力求降低本 AS 内部的开销，却不考虑端到端开销中本 AS 以外的其他部分。注意，采用热土豆路由选择时，同一 AS 中的两台路由器可能会为同一个前缀选择两条不同的 AS 路径。例如，我们刚刚看到，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="518-1">1b</span> 会经由 <span style="border-bottom:1px dotted currentColor" data-gap="518-2">AS2</span> 把分组发往 <span style="border-bottom:1px dotted currentColor" data-gap="518-3"><em>x</em></span>。然而，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="518-4">1d</span> 会绕过 <span style="border-bottom:1px dotted currentColor" data-gap="518-5">AS2</span>，将分组直接发送到 <span style="border-bottom:1px dotted currentColor" data-gap="518-6">AS3</span>，再到达 <span style="border-bottom:1px dotted currentColor" data-gap="518-7">x</span>。

> 中文第 8 版第 284 页　（仅供参校）第 8 版用 1b 和 1d 对比同一 AS 内的不同选择，前者经 AS2 到达 x，后者绕过 AS2，直接向 AS3 转发。

<a id="b40"></a>

### 路由选择算法

<a id="b41"></a>

实际上，BGP 所用的算法比热土豆路由选择更复杂，但仍然包含热土豆路由选择。对于任意给定的目的前缀，BGP 路由选择算法的输入是路由器已经获知并接受的、通往该前缀的所有路由的集合。如果这样的路由只有一条，BGP 显然就选择这条路由。如果有两条或更多条路由通往同一前缀，BGP 就依次应用下述筛选规则，直至只剩下一条路由。

<a id="b42"></a>

<strong>1.</strong> 每条路由都会被赋予一个本地偏好值，作为它的属性之一（此外还有 AS-PATH 和 NEXT-HOP 属性）。一条路由的本地偏好值可以由路由器自己设定，也可以从同一 AS 中的另一台路由器获知。本地偏好属性取什么值是个策略问题，完全由该 AS 的网络管理员决定。（稍后我们将较为详细地讨论 BGP 的策略问题。）保留本地偏好值最高的路由。

<a id="b43"></a>

<strong>2.</strong> 从余下的路由（本地偏好值均相同且为最高）中，选择 AS-PATH 最短的路由。如果这是路由选择的唯一规则，那么 BGP 就相当于用 DV 算法来确定路径，只是距离度量采用 AS 跳数，而非路由器跳数。

<a id="b44"></a>

<strong>3.</strong> 对余下的路由（本地偏好值均相同且为最高，AS-PATH 的长度也相同）采用热土豆路由选择，即选择 NEXT-HOP 路由器最近的那条路由。

<a id="b45"></a>

<strong>4.</strong> 如果仍剩下多条路由，路由器就使用 BGP 标识符来选择路由，见 \[Stewart 1999\]。

<a id="b46"></a>

举个例子，再来考虑 [图 5.10](net-5-4.md#b25) 中的路由器 <span style="border-bottom:1px dotted currentColor" data-gap="519-1">1b</span>。回想一下，通往前缀 <span style="border-bottom:1px dotted currentColor" data-gap="519-2"><em>x</em></span> 的 BGP 路由恰有两条，一条经过 <span style="border-bottom:1px dotted currentColor" data-gap="519-3">AS2</span>，另一条绕过 <span style="border-bottom:1px dotted currentColor" data-gap="519-4">AS2</span>。还记得，如果只采用热土豆路由选择，那么 BGP 就会让分组经由 <span style="border-bottom:1px dotted currentColor" data-gap="519-5">AS2</span> 到达前缀 x。但在上述路由选择算法中，规则 <span style="border-bottom:1px dotted currentColor" data-gap="519-6">2</span> 先于规则 <span style="border-bottom:1px dotted currentColor" data-gap="519-7">3</span> 应用，使得 BGP 选中绕过 <span style="border-bottom:1px dotted currentColor" data-gap="519-8">AS2</span> 的路由，因为这条路由的 AS 路径更短。由此可见，采用上述路由选择算法时，BGP 就不再是一种自私的算法了，它优先寻找 AS 路径较短的路由（因而很可能缩短端到端时延）。

> 中文第 8 版第 285 页　（仅供参校）第 8 版以 1b 说明选择规则的先后次序，先比较 AS-PATH 长度时会绕过 AS2，与只按热土豆原则决策的结果不同。

<a id="b47"></a>

如前所述，BGP 是因特网 AS 间路由选择事实上的标准。要查看从 <span style="border-bottom:1px dotted currentColor" data-gap="519-9">第一层</span> ISP 的路由器中提取的各种 BGP 路由表（相当庞大！）的内容，可访问 http://www.routeviews.org。BGP 路由表往往包含超过 50 万条路由（即前缀和相应属性）。\[Huston 2019b\] 给出了有关 BGP 路由表规模和特征的统计数据。

<a id="b48"></a>

## 5.4.4 IP 任播

<a id="b49"></a>

除了用作因特网的 AS 间路由选择协议，BGP 还常用于实现 IP 任播服务 \[RFC 1546, RFC 7094\]，这种服务在 DNS 中很常用。为了说明为什么需要 IP 任播，想想许多应用中我们希望做到的两件事。（1）在地理位置分散的许多不同服务器上复制相同的内容。（2）让每个用户都从距离自己最近的服务器获取内容。例如，CDN 可以将视频和其他对象复制到不同国家的服务器上。类似地，DNS 系统可以将 DNS 记录复制到遍布全球的 DNS 服务器上。当用户希望访问这些已复制的内容时，最好能将用户引向拥有该内容副本的“最近的”服务器。BGP 的路由选择算法为此提供了一种简单而自然的机制。

<a id="b50"></a>

为了让讨论更具体，我们来描述一下 CDN 可以怎样使用 IP 任播。如 [图 5.12](net-5-4.md#b52) 所示，在配置 IP 任播的阶段，CDN 公司为自己的每台服务器分配相同的 IP 地址，并使用标准的 BGP 从每台服务器通告这个 IP 地址。当一台 BGP 路由器收到关于这个 IP 地址的多条路由通告时，它会把这些通告看作提供了通往同一物理位置的不同路径（实际上，这些通告给出的是通往不同物理位置的不同路径）。配置路由表时，每台路由器都在本地使用 BGP 路由选择算法挑选通往该 IP 地址的“最佳”路由（例如按 AS 跳数判断最近的路由）。举例来说，如果一条 BGP 路由（对应一个地点）与路由器仅相隔一个 AS 跳，而其他所有 BGP 路由（对应其他地点）都相隔两个或更多 AS 跳，那么 BGP 路由器就会选择将分组路由到只相隔一跳的那个地点。在最初的 BGP 地址通告阶段之后，CDN 就可以开始它的主要工作，即分发内容。当客户端请求视频时，无论客户端位于何处，CDN 返回给它的都是分散在各地的服务器共用的那个 IP 地址。 当客户向这个 IP 地址发送请求时，因特网中的路由器就会把请求分组转发到按 BGP 路由选择算法的定义“最近”的服务器。

<a id="b52"></a>

![图 5.12 · 利用 IP 任播将用户引向最近的 CDN 服务器 — CDN 服务器 A 和 B 都通告地址 212.21.21.21，分别连接到 3b 和 1d。AS2 从 AS1 与 AS4 收到路由通告，选用通往较近的服务器 B 的路径。](../../assets/net/drawings/fig-5-12-zh.svg)

<a id="b51"></a>

[图 5.12](net-5-4.md#b52)： 利用 IP 任播将用户引向最近的 CDN 服务器

<a id="b53"></a>

尽管上面的 CDN 例子很好地说明了 IP 任播的用法，实践中 CDN 通常却不采用 IP 任播，因为 BGP 路由的变化可能使同一条 TCP 连接的不同分组到达 Web 服务器的不同实例。不过，DNS 系统广泛使用 IP 任播，将 DNS 查询引向最近的根 DNS 服务器。回顾 [第 2.4 节](net-2-4.md) 可知，目前根 DNS 服务器共有 <span style="border-bottom:1px dotted currentColor" data-gap="521-1">13</span> 个 IP 地址。不过，每个地址都对应多台 DNS 根服务器，其中有些地址对应的 DNS 根服务器超过 <span style="border-bottom:1px dotted currentColor" data-gap="521-2">100</span> 台，分布在世界各个角落。向这 <span style="border-bottom:1px dotted currentColor" data-gap="521-3">13</span> 个 IP 地址之一发送 DNS 查询时，就会利用 IP 任播将查询路由到负责该地址的 DNS 根服务器中最近的一台。\[Li 2018; Zhou 2023\] 给出了近期的测量结果，说明了因特网任播的使用情况、性能和面临的挑战。

<a id="b54"></a>

## 5.4.5 路由策略

<a id="b55"></a>

路由器选择通往某个目的地的路由时，AS 的路由策略可以凌驾于最短 AS 路径或热土豆路由选择等所有其他考虑因素之上。事实上，在路由选择算法中，首先要根据本地偏好属性来选择路由，而这个属性的值正是由本地 AS 的策略决定的。

<a id="b56"></a>

我们用一个简单的例子来说明 BGP 路由策略的一些基本概念。[图 5.13](net-5-4.md#b58) 展示了六个互连的自治系统，即 <span style="border-bottom:1px dotted currentColor" data-gap="521-4">A、B、C、W、X</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="521-5">Y</span>。特别要注意，<span style="border-bottom:1px dotted currentColor" data-gap="521-6">A、B、C、W、X</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="521-7">Y</span> 都是 AS，并非路由器。假设自治系统 <span style="border-bottom:1px dotted currentColor" data-gap="522-1">W、X</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-2">Y</span> 是接入 ISP，<span style="border-bottom:1px dotted currentColor" data-gap="522-3">A、B</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-4">C</span> 是骨干网提供商的网络。还假设 <span style="border-bottom:1px dotted currentColor" data-gap="522-5">A、B</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-6">C</span> 直接相互发送流量，并向各自的客户网络提供完整的 BGP 信息。所有进入 ISP 接入网的流量都必须以该网络为目的地，所有离开 ISP 接入网的流量都必须发源于该网络。<span style="border-bottom:1px dotted currentColor" data-gap="522-7">W</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-8">Y</span> 显然是接入 ISP。<span style="border-bottom:1px dotted currentColor" data-gap="522-9">X</span> 是一个多宿接入 ISP，因为它通过两个不同的提供商与网络的其余部分相连（这种情形在实践中日益常见）。不过，与 W 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-10">Y</span> 一样，所有离开或进入 <span style="border-bottom:1px dotted currentColor" data-gap="522-11">X</span> 的流量也必须分别以该网络自身为源或目的地。可是，这种末梢网络的行为要怎样实现并强制执行呢？怎样防止 <span style="border-bottom:1px dotted currentColor" data-gap="522-12">X</span> 在 <span style="border-bottom:1px dotted currentColor" data-gap="522-13">B</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-14">C</span> 之间转发流量呢？只要控制 BGP 路由通告的方式，就很容易做到这一点。 具体来说，如果 <span style="border-bottom:1px dotted currentColor" data-gap="522-15">X</span> 向邻居 <span style="border-bottom:1px dotted currentColor" data-gap="522-16">B</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-17">C</span> 通告，除了自己之外，它没有通往其他任何目的地的路径，它就能起到接入 ISP 网络的作用。也就是说，即使 <span style="border-bottom:1px dotted currentColor" data-gap="522-18">X</span> 知道有一条路径，例如 <span style="border-bottom:1px dotted currentColor" data-gap="522-19">XCY</span>，可以到达网络 <span style="border-bottom:1px dotted currentColor" data-gap="522-20">Y</span>，它也不会把这条路径通告给 <span style="border-bottom:1px dotted currentColor" data-gap="522-21">B</span>。由于 <span style="border-bottom:1px dotted currentColor" data-gap="522-22">B</span> 不知道 <span style="border-bottom:1px dotted currentColor" data-gap="522-23">X</span> 有路径可以到达 <span style="border-bottom:1px dotted currentColor" data-gap="522-24">Y</span>，它就绝不会经由 <span style="border-bottom:1px dotted currentColor" data-gap="522-27">X</span> 转发目的地为 <span style="border-bottom:1px dotted currentColor" data-gap="522-25">Y</span>（或 <span style="border-bottom:1px dotted currentColor" data-gap="522-26">C</span>）的流量。这个简单的例子说明，如何利用有选择的路由通告策略来实现客户与提供商之间的路由关系。

<a id="b58"></a>

![图 5.13 · 一个简单的 BGP 策略应用场景 — 提供商 A、B、C 两两互联。客户 W 接入 A，客户 X 同时接入 B 与 C，客户 Y 接入 C。](../../assets/net/drawings/fig-5-13-zh.svg)

<a id="b57"></a>

[图 5.13](net-5-4.md#b58)： 一个简单的 BGP 策略应用场景

<a id="b59"></a>

接下来，把注意力转到一个提供商网络上，例如 AS <span style="border-bottom:1px dotted currentColor" data-gap="522-28">B</span>。假设 <span style="border-bottom:1px dotted currentColor" data-gap="522-29">B</span> 已（从 <span style="border-bottom:1px dotted currentColor" data-gap="522-30">A</span>）得知 <span style="border-bottom:1px dotted currentColor" data-gap="522-31">A</span> 有一条通往 <span style="border-bottom:1px dotted currentColor" data-gap="522-32">W</span> 的路径 AW。于是，<span style="border-bottom:1px dotted currentColor" data-gap="522-33">B</span> 可以把路由 AW 装入自己的路由信息库。显然，<span style="border-bottom:1px dotted currentColor" data-gap="522-34">B</span> 还希望把路径 BAW 通告给自己的客户 <span style="border-bottom:1px dotted currentColor" data-gap="522-35">X</span>，好让 <span style="border-bottom:1px dotted currentColor" data-gap="522-36">X</span> 知道可以经由 <span style="border-bottom:1px dotted currentColor" data-gap="522-38">B</span> 路由到 <span style="border-bottom:1px dotted currentColor" data-gap="522-37">W</span>。不过，<span style="border-bottom:1px dotted currentColor" data-gap="522-39">B</span> 应该把路径 BAW 通告给 <span style="border-bottom:1px dotted currentColor" data-gap="522-40">C</span> 吗？如果这样做，<span style="border-bottom:1px dotted currentColor" data-gap="522-41">C</span> 就可以经由 BAW 把流量路由到 <span style="border-bottom:1px dotted currentColor" data-gap="522-42">W</span>。如果 <span style="border-bottom:1px dotted currentColor" data-gap="522-43">A、B</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-44">C</span> 都是骨干网提供商，那么 <span style="border-bottom:1px dotted currentColor" data-gap="522-45">B</span> 完全有理由认为，自己不该承担在 <span style="border-bottom:1px dotted currentColor" data-gap="522-46">A</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="522-47">C</span> 之间运送过境流量的负担（还有费用！）。<span style="border-bottom:1px dotted currentColor" data-gap="522-48">B</span> 完全有理由认为，确保 <span style="border-bottom:1px dotted currentColor" data-gap="523-3">C</span> 能通过 <span style="border-bottom:1px dotted currentColor" data-gap="523-4">A</span> 与 <span style="border-bottom:1px dotted currentColor" data-gap="523-5">C</span> 之间的直接连接，收发与 A 的客户之间的流量，应当是 <span style="border-bottom:1px dotted currentColor" data-gap="523-1">A</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="523-2">C</span> 的职责（费用也该由它们承担！）。目前还没有正式标准规定骨干 ISP 之间如何选择路由。不过，商业 ISP 遵循的一条经验法则是，任何流经某个 ISP 骨干网的流量，其源或目的地（或两者）必须位于该 ISP 的客户网络中，否则这些流量就等于在这个 ISP 的网络上搭了便车。 具体的对等互连协议（用来规范上面提出的这类问题）通常由两个 ISP 协商订立，而且往往是保密的。\[Huston 1999a; Huston 2012\] 对对等互连协议做了有趣的讨论。关于路由策略如何反映 ISP 之间的商业关系，详见 \[Gao 2001; Dmitiropoulos 2007\]。关于从 ISP 角度看 BGP 路由策略的讨论，参见 \[Caesar 2005b\]。

<a id="b60"></a>

### 原理与实践

<a id="b61"></a>

#### 为什么自治系统间和自治系统内采用不同的路由选择协议？

<a id="b62"></a>

到这里，我们已经学习了当今因特网上部署的具体 AS 间和 AS 内部路由选择协议的细节。最后，让我们考虑一个问题，这也许是我们一开始就可以对这些协议提出的最根本的问题（希望你一直在思考它，没有只见树木、不见森林！）。为什么 AS 之间和 AS 内部要使用不同的路由选择协议呢？

<a id="b63"></a>

要回答这个问题，就要抓住 AS 内部和 AS 之间的路由选择目标有何根本差异。

<a id="b64"></a>

- 策略。在 AS 之间，策略问题占主导地位。禁止源自某个 AS 的流量经过另一个特定 AS 可能十分重要。同样，一个 AS 也很可能希望控制自己为其他 AS 承载哪些过境流量。我们已经看到，BGP 携带路径属性，并允许对路由信息的分发加以控制，从而能够做出这种基于策略的路由决策。在一个 AS 内部，所有设备名义上都由同一管理机构控制，因此策略问题在 AS 内部路由选择中的重要性就小得多。

<a id="b65"></a>

- 规模。路由选择算法及其数据结构能否扩展到处理通往大量网络以及这些网络之间的路由选择，是 AS 间路由选择的一个关键问题。在一个 AS 内部，可扩展性就没有那么令人担心了。一个原因是，如果一个 ISP 的规模变得过大，总可以把它划分成两个 AS，再在两个新 AS 之间进行 AS 间路由选择。（回想一下，OSPF 允许通过把一个 AS 划分为多个区域来建立这样的层次结构。）

<a id="b66"></a>

- 性能。由于 AS 间路由选择如此强调策略，所用路由的质量（例如性能）往往退居其次（也就是说，一条较长或开销较大但符合某些策略标准的路由，完全可能优先于一条较短但不符合这些标准的路由）。事实上，我们已经看到，在 AS 之间，除了 AS 跳数之外，甚至没有与路由相关的开销概念。不过，在一个 AS 内部，这些策略上的考虑没那么重要，因此路由选择就可以更多地关注一条路由所能达到的性能水平。

<a id="b67"></a>

至此，我们结束了对 BGP 的简要介绍。了解 BGP 很重要，因为它在因特网中起着核心作用。我们鼓励你查阅本节所列的 BGP 参考资料（尤其是 \[Stewart 1999; Huston 2019a\]），以及 \[NSRC 2025\] 提供的出色的 BGP 在线资源。

<a id="b68"></a>

## 5.4.6 综合示例——如何让互联网中的其他网络找到你

<a id="b69"></a>

本小节虽不专门讨论 BGP 本身，却把迄今为止我们学习过的许多协议和概念融会在一起，包括 IP 编址、DNS 和 BGP。

<a id="b70"></a>

假设你刚创办了一家小公司，拥有几台服务器，其中有一台介绍公司产品和服务的公共 Web 服务器，一台供员工收取电子邮件的邮件服务器，以及一台 DNS 服务器。自然，你希望世界各地的人都能访问你的网站，了解公司令人心动的产品和服务。此外，你还希望员工能够与遍布全球的潜在客户收发电子邮件。

<a id="b71"></a>

要实现这些目标，首先需要接入因特网，为此你要与本地 ISP 签订合同并连接到它的网络。你的公司将有一台网关路由器，它将连接到本地 ISP 的一台路由器。这条连接可以是利用现有电话基础设施建立的 DSL 连接，也可以是通往 ISP 路由器的租用线路，还可以采用[第 1 章](net-1.md)中所述的许多其他接入方案之一。在最简单的情况下，本地 ISP 还会给你提供一个 IP 地址范围，例如包含 <span style="border-bottom:1px dotted currentColor" data-gap="525-2">256</span> 个地址的一个 <span style="border-bottom:1px dotted currentColor" data-gap="525-1">/24</span> 地址范围。有了物理连接和 IP 地址范围之后，你要从该地址范围中为 Web 服务器、邮件服务器、DNS 服务器和网关路由器各分配一个 IP 地址，并将其他 IP 地址分配给公司网络中的其他服务器和联网设备。（如果 ISP 使用了[第 4.3.3 节](net-4-3.md#b66)所述的 NAT，那么服务器的地址配置就会稍复杂一些。）

> 中文第 8 版第 288 页　（仅供参校）第 8 版在公司联网示例中使用包含 256 个地址的 /24 地址块。

<a id="b72"></a>

除了与 ISP 签约外，你还需要与因特网注册商签约，为公司取得域名，详见 [第 2 章](net-2.md)。例如，假设你的公司名叫 Xanadu Inc.，你自然会尝试取得 xanadu.com 这个域名。你还必须让公司在 DNS 系统中有相应的记录。具体来说，由于外部用户需要联系你的 DNS 服务器来获取你公司各台服务器的 IP 地址，你还得向注册商提供你的 DNS 服务器的 IP 地址。然后，注册商将按照 [第 2 章](net-2.md) 中所述，在 .com 顶级域服务器中为你的 DNS 服务器添加一条记录（域名及其对应的 IP 地址）。完成这一步后，任何知道你的域名（如 xanadu.com）的用户都可以通过 DNS 系统获得你的 DNS 服务器的 IP 地址。

<a id="b73"></a>

为了让人们能查到你的 Web 服务器的 IP 地址，你需要在自己的 DNS 服务器中添加相应记录，把 Web 服务器的主机名（如 www.xanadu.com）映射到它的 IP 地址。对于公司其他可公开访问的服务器，包括邮件服务器，也应设置类似的记录。这样，如果 Alice 想浏览你的 Web 服务器上的内容，DNS 系统就会联系你的 DNS 服务器，查出你的 Web 服务器的 IP 地址并交给 Alice。随后，Alice 就可以直接与你的 Web 服务器建立一条 TCP 连接。

<a id="b74"></a>

不过，要让世界各地的外部用户能够访问你的 Web 服务器，还缺少一个必不可少的关键步骤。考虑一下，已经知道你的 Web 服务器 IP 地址的 Alice 向该地址发送一个 IP 数据报（例如，携带一个 TCP SYN 报文段）时，会发生什么。这个数据报将在因特网中按路由行进，经过许多不同 AS 中的一系列路由器，最终到达你的 Web 服务器。沿途每台路由器收到这个数据报时，都要在自己的转发表中查找表项，以确定应通过哪个输出端口转发它。因此，每台路由器都需要知道你公司的 <span style="border-bottom:1px dotted currentColor" data-gap="526-1">/24</span> 前缀（或某个聚合表项）的存在。路由器是怎么知道你公司的前缀的呢？正如我们刚刚看到的，是通过 BGP！具体来说，当你公司与本地 ISP 签约并获分配一个前缀（即一段地址）时，本地 ISP 就会利用 BGP 向与它相连的 ISP 通告你的前缀。这些 ISP 又会依次利用 BGP 传播这一通告。最终，因特网中的所有路由器都将知道你的前缀（或包含该前缀的某个聚合前缀），从而能够正确转发目的地为你的 Web 服务器和邮件服务器的数据报。
