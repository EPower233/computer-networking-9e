# 4.3 网际协议（IP）——IPv4、编址、IPv6 等

原版第 428–458 页 · [English](../en/net-4-3.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-4-3.html)

参校 · 中文第 8 版第 235 页 · 4.3 网际协议

<a id="b0"></a>

到目前为止，我们在 [第 4 章](net-4.md) 中研究了网络层的数据平面和控制平面这两个组成部分的概念，区分了转发和路由选择，认识了各种网络服务模型，还考察了路由器的内部结构。在这些讨论中，我们常常没有涉及具体的计算机网络体系结构或协议。本节将集中讨论当今因特网网络层的几个关键方面，以及著名的网际协议（IP）。

<a id="b1"></a>

目前有两个版本的 IP 正在使用。我们将在 [第 4.3.1 节](net-4-3.md#b2) 中首先考察广泛部署的 IP 第 <span style="border-bottom:1px dotted currentColor" data-gap="428-1">4</span> 版，通常简称为 <span style="border-bottom:1px dotted currentColor" data-gap="428-2">IPv4</span> \[RFC 791\]。在 [第 4.3.4 节](net-4-3.md#b83) 中，我们将考察为取代 <span style="border-bottom:1px dotted currentColor" data-gap="428-4">IPv4</span> 而提出的 IP 第 <span style="border-bottom:1px dotted currentColor" data-gap="428-3">6</span> 版 \[RFC 2460; RFC 4291\]。在这两部分之间，我们主要介绍因特网编址。这个主题或许显得相当枯燥、细节繁多，但我们将看到，它对于理解因特网网络层的工作原理至关重要。掌握了 IP 编址，就掌握了因特网的网络层本身！

<a id="b2"></a>

## 4.3.1 IPv4 数据报格式

<a id="b3"></a>

回想一下，因特网的网络层分组称为数据报。我们从概述 <span style="border-bottom:1px dotted currentColor" data-gap="428-6">IPv4</span> 数据报的语法和语义入手，开始学习 <span style="border-bottom:1px dotted currentColor" data-gap="428-5">IP</span>。你或许会想，恐怕没有什么比研究分组中各个比特的语法和语义更枯燥了。不过，数据报在因特网中居于核心地位，每一位学习网络的学生和网络专业人员都需要认识它、理解它、掌握它。（想看看研究协议首部也可以很有趣，不妨读一读 \[Pomeranz 2010\]。）<span style="border-bottom:1px dotted currentColor" data-gap="429-1">IPv4</span> 数据报的格式如 [图 4.17](net-4-3.md#b15) 所示。<span style="border-bottom:1px dotted currentColor" data-gap="429-2">IPv4</span> 数据报中的关键字段如下。

<a id="b4"></a>

- 版本号。这 <span style="border-bottom:1px dotted currentColor" data-gap="429-3">4 位</span> 指明数据报所采用的 IP 协议版本。查看版本号，路由器就能确定如何解释 IP 数据报的其余部分。不同版本的 IP 使用不同的数据报格式。<span style="border-bottom:1px dotted currentColor" data-gap="429-4">IPv4</span> 的数据报格式如 [图 4.17](net-4-3.md#b15) 所示。新版 IP（IPv6）的数据报格式将在 [第 4.3.4 节](net-4-3.md#b83) 中讨论。

<a id="b5"></a>

- 首部长度。由于 <span style="border-bottom:1px dotted currentColor" data-gap="429-5">IPv4</span> 数据报所含选项的数量可变（这些选项位于 <span style="border-bottom:1px dotted currentColor" data-gap="429-6">IPv4</span> 数据报首部中），因此需要用这 <span style="border-bottom:1px dotted currentColor" data-gap="429-7">4 位</span> 来确定有效载荷（例如封装在该数据报中的传输层报文段）在 IP 数据报中的实际起始位置。大多数 IP 数据报都不含选项，因此典型的 IP 数据报首部长度为 <span style="border-bottom:1px dotted currentColor" data-gap="429-8">20 字节</span>。

> 中文第 8 版第 236 页　（仅供参校）第 8 版的 IPv4 首部长度字段占 4 比特，不含选项时首部通常为 20 字节。

<a id="b6"></a>

- 服务类型。<span style="border-bottom:1px dotted currentColor" data-gap="429-10">IPv4</span> 首部中设置服务类型（<span style="border-bottom:1px dotted currentColor" data-gap="429-9">TOS</span>）比特，是为了区分不同类型的 IP 数据报。例如，区分实时数据报（如 IP 电话应用使用的数据报）与非实时流量（如 <span style="border-bottom:1px dotted currentColor" data-gap="429-11">FTP</span>）可能很有用。具体提供何种级别的服务属于策略问题，由负责该路由器的网络管理员决定并配置。我们还在 [第 3.7 节](net-3-7.md) 中学过，<span style="border-bottom:1px dotted currentColor" data-gap="429-12">TOS</span> 比特中有两个比特用于显式拥塞通知。

<a id="b7"></a>

- 数据报长度。这是 IP 数据报的总长度（首部加数据），以字节为单位。由于该字段长 <span style="border-bottom:1px dotted currentColor" data-gap="429-13">16 位</span>，IP 数据报的理论最大长度为 <span style="border-bottom:1px dotted currentColor" data-gap="429-14">65,535 字节</span>。不过，数据报的长度很少超过 <span style="border-bottom:1px dotted currentColor" data-gap="429-15">1,500 字节</span>，这样一个 IP 数据报就能装入最大长度的以太网帧的有效载荷字段。

> 中文第 8 版第 236 页　（仅供参校）第 8 版中总长度字段占 16 比特，数据报的理论上限为 65 535 字节，而以太网示例中的常见上限为 1 500 字节。

<a id="b8"></a>

- 标识、标志、片偏移。这 3 个字段与所谓的 IP 分片有关。分片时，一个大的 IP 数据报被拆分成几个较小的 IP 数据报，分别独立地转发到目的地。在那里，它们先被重新组装起来，再将其有效载荷数据（见下文）向上交给目的主机的传输层。有趣的是，新版 IP，即 <span style="border-bottom:1px dotted currentColor" data-gap="430-1">IPv6</span>，不允许分片。这里我们不介绍分片，读者可以在网上找到本书早期版本中现已“退役”的资料，其中有详细讨论。

<a id="b9"></a>

- 生存时间。设置生存时间（TTL）字段，是为了确保数据报不会在网络中无休止地循环（例如，因存在持续很久的路由环路而循环）。数据报每经过一台路由器处理，该字段的值就减 1。如果 TTL 字段的值降到 <span style="border-bottom:1px dotted currentColor" data-gap="430-2">0</span>，路由器就必须丢弃该数据报。

> 中文第 8 版第 236 页　（仅供参校）第 8 版中，TTL 字段递减至 0 时，路由器必须丢弃该数据报。

<a id="b10"></a>

- 协议。这个字段通常只在 IP 数据报到达最终目的地时才会用到。字段的值指明应将该 IP 数据报的数据部分交给哪个具体的传输层协议。例如，值为 <span style="border-bottom:1px dotted currentColor" data-gap="430-3">6</span> 表示将数据部分交给 TCP，值为 <span style="border-bottom:1px dotted currentColor" data-gap="430-4">17</span> 则表示将数据交给 UDP。所有可能取值的列表见 \[IANA Protocol Numbers 2025\]。注意，IP 数据报中协议号的作用与传输层报文段中端口号字段的作用类似。协议号把网络层与传输层连接起来，端口号则把传输层与应用层连接起来。我们将在 [第 6 章](net-6.md) 中看到，链路层帧中也有一个特殊字段，用来把链路层与网络层连接起来。

> 中文第 8 版第 236 页　（仅供参校）第 8 版举出的两个 IP 协议号为 6 和 17，分别对应 TCP 和 UDP。

<a id="b11"></a>

- 首部检验和。首部检验和帮助路由器检测收到的 IP 数据报中的比特差错。计算首部检验和时，将首部中每 <span style="border-bottom:1px dotted currentColor" data-gap="431-1">2 字节</span> 看作一个数，并采用 <span style="border-bottom:1px dotted currentColor" data-gap="431-2">二进制</span> 反码运算将这些数相加。如 [第 3.3 节](net-3-3.md) 所述，将所得总和的 <span style="border-bottom:1px dotted currentColor" data-gap="431-3">二进制</span> 反码（称为因特网检验和）存入检验和字段。路由器为收到的每个 IP 数据报计算首部检验和。如果数据报首部携带的检验和与计算出的检验和不相等，就判定发生了差错。路由器通常会丢弃检测出差错的数据报。注意，由于 TTL 字段会发生变化，选项字段也可能变化，因此每台路由器都必须重新计算并存储检验和。\[RFC 1071\] 对快速计算因特网检验和的算法做了有趣的讨论。讲到这里，人们常问，为什么 TCP/IP 要在传输层和网络层都做差错检测呢？这样重复有几个原因。首先要注意，IP 层只对 IP 首部计算检验和，而 TCP/UDP 的检验和是针对整个 TCP/UDP 报文段计算的。其次，TCP/UDP 和 IP 不一定非得属于同一个协议栈。 原则上，TCP 可以运行在另一种网络层协议（例如 ATM）之上 \[Black 1995\]，IP 也可以携带并不打算交给 TCP/UDP 的数据。

> 中文第 8 版第 237 页　（仅供参校）第 8 版按每 2 字节一个数对 IP 首部做反码加法，再取和的反码作为首部检验和。

<a id="b12"></a>

- 源 IP 地址和目的 IP 地址。源主机创建数据报时，将自身的 IP 地址填入源 IP 地址字段，将最终目的地的地址填入目的 IP 地址字段。如 [第 2 章](net-2.md) 所述，源主机常常通过 DNS 查找来确定目的地址。我们将在 [第 4.3.2 节](net-4-3.md#b17) 中详细讨论 IP 编址。

<a id="b13"></a>

- 选项。选项字段允许扩展 IP 首部。设计者原本预计首部选项很少会用到，因此决定节省开销 <span style="border-bottom:1px dotted currentColor" data-gap="432-7">，不在每个数据报的首部中都加入选项信息。</span>

<a id="b15"></a>

<table><caption>32 比特</caption><tbody><tr><td>版本</td><td>首部长度</td><td colspan="2">服务类型</td><td colspan="4">数据报长度（字节）</td></tr><tr><td colspan="4">16 比特标识</td><td>标志</td><td colspan="3">13 比特片偏移</td></tr><tr><td colspan="2">生存时间</td><td colspan="2">上层协议</td><td colspan="4">首部检验和</td></tr><tr><td colspan="8">32 比特源 IP 地址</td></tr><tr><td colspan="8">32 比特目的 IP 地址</td></tr><tr><td colspan="8">选项（若有）</td></tr><tr><td colspan="8">数据</td></tr></tbody></table>

<a id="b14"></a>

[图 4.17](net-4-3.md#b15)： IPv4 数据报格式

<a id="b16"></a>

注意，一个 IP 数据报的首部总长度为 <span style="border-bottom:1px dotted currentColor" data-gap="432-1">20 字节</span>（假设没有选项）。如果数据报携带的是一个 TCP 报文段，那么每个数据报除了携带应用层报文外，还携带总长为 <span style="border-bottom:1px dotted currentColor" data-gap="432-2">40 字节</span> 的首部（<span style="border-bottom:1px dotted currentColor" data-gap="432-3">20 字节</span> 的 IP 首部加上 <span style="border-bottom:1px dotted currentColor" data-gap="432-4">20 字节</span> 的 TCP 首部）。

> 中文第 8 版第 237 页　（仅供参校）第 8 版以无选项、无分片为例，IP 首部与 TCP 首部各占 20 字节，合计 40 字节。

<a id="b17"></a>

## 4.3.2 IPv4 编址

<a id="b18"></a>

现在我们把注意力转到 <span style="border-bottom:1px dotted currentColor" data-gap="432-5">IPv4</span> 编址上来。也许你认为编址一定是个简单明了的话题，希望读完本节后，你会确信因特网编址不仅内容丰富、微妙而有趣，而且对因特网至关重要。\[Stewart 1999\] 的第一章对 <span style="border-bottom:1px dotted currentColor" data-gap="432-6">IPv4</span> 编址做了精彩的阐述。

<a id="b19"></a>

在讨论 IP 编址之前，我们需要先简单说说主机和路由器怎样接入因特网。主机通常只有一条接入网络的链路，主机中的 IP 要发送数据报时，就通过这条链路发送。主机与物理链路之间的边界称为接口。现在考虑路由器及其接口。因为路由器的工作是从一条链路接收数据报，再通过另一条链路将其转发出去，所以一台路由器必然连接着两条或更多条链路。路由器与它的任何一条链路之间的边界也叫接口。因此，一台路由器有多个接口，每条链路对应一个接口。由于每台主机和路由器都能收发 IP 数据报，IP 要求主机和路由器的每个接口都有自己的 IP 地址。因此，从技术上讲，IP 地址与接口相关联，并不直接与拥有这个接口的主机或路由器相关联。

<a id="b20"></a>

每个 IP 地址的长度为 <span style="border-bottom:1px dotted currentColor" data-gap="433-1">32 位</span>（相当于 <span style="border-bottom:1px dotted currentColor" data-gap="433-2">4</span> 字节），因此总共有 $2^{32}$ 个（约为 <span style="border-bottom:1px dotted currentColor" data-gap="433-4">4</span> 十亿个）可能的 IP 地址。这些地址通常用所谓的点分十进制记法来书写，即把地址中的每个字节写成十进制数，并用英文句点（点号）把各字节隔开。例如，考虑 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="433-5">193.32.216.9</span>。其中，<span style="border-bottom:1px dotted currentColor" data-gap="433-6">193</span> 是地址中第一组 <span style="border-bottom:1px dotted currentColor" data-gap="433-7">8 位</span> 所对应的十进制数，<span style="border-bottom:1px dotted currentColor" data-gap="433-8">32</span> 是地址中第二组 <span style="border-bottom:1px dotted currentColor" data-gap="433-9">8 位</span> 所对应的十进制数，依此类推。因此，地址 <span style="border-bottom:1px dotted currentColor" data-gap="433-10">193.32.216.9</span> 用二进制表示为

> 中文第 8 版第 238 页　（仅供参校）第 8 版给出的 IPv4 地址总数为 2³²，约 40 亿。

<a id="b21"></a>

```
11000001 00100000 11011000 00001001
```

<a id="b22"></a>

在全球因特网上，每台主机和路由器的每个接口都必须有一个全局唯一的 IP 地址（位于 NAT 后面的接口除外，见 [第 4.3.3 节](net-4-3.md#b66)）。不过，这些地址不能随意选取。接口 IP 地址的一部分由它所连接的子网决定。

<a id="b23"></a>

[图 4.18](net-4-3.md#b26) 给出了一个 IP 编址与接口的例子。图中用一台路由器（有三个接口）将七台主机互连起来。请仔细观察分配给主机接口和路由器接口的 IP 地址，其中有几点值得注意。[图 4.18](net-4-3.md#b26) 左上方的三台主机及与它们相连的路由器接口，IP 地址都具有 <span style="border-bottom:1px dotted currentColor" data-gap="433-11">223.1.1.xxx</span> 的形式。也就是说，它们 IP 地址最左边的 <span style="border-bottom:1px dotted currentColor" data-gap="433-12">24 位</span> 都相同。

<a id="b24"></a>

这四个接口还通过一个不含路由器的网络彼此相连。该网络可以采用以太网局域网实现互连，这时各接口通过一台以太网交换机互连（将在 [第 6 章](net-6.md) 中讨论），也可以通过无线接入点互连（将在 [第 7 章](net-7.md) 中讨论）。眼下，我们先用一朵云来表示连接这些主机的不含路由器的网络，等到[第 6 章](net-6.md)和[第 7 章](net-7.md)再深入了解这类网络的内部结构。

<a id="b26"></a>

![图 4.18 · 接口地址与子网 — 路由器的三个接口 223.1.1.4、223.1.2.9 和 223.1.3.27 分别连接左、右、下方的三个子网。](../../assets/net/drawings/fig-4-18-zh.svg)

<a id="b25"></a>

[图 4.18](net-4-3.md#b26)： 接口地址与子网

<a id="b27"></a>

用 IP 的术语来说，把三个主机接口和一个路由器接口互连起来的这个网络构成了一个子网 \[RFC 950\]。（因特网文献中也把子网称为 IP 网络，或简称为网络。）IP 编址为这个子网分配了一个地址 <span style="border-bottom:1px dotted currentColor" data-gap="434-1">223.1.1.0/24</span>，其中 <span style="border-bottom:1px dotted currentColor" data-gap="434-2">/24</span> <span style="border-bottom:1px dotted currentColor" data-gap="434-3">（读作“slash-24”）</span> 这种记法有时称为子网掩码，表示这个 <span style="border-bottom:1px dotted currentColor" data-gap="434-5">32 位</span> 数值最左边的 <span style="border-bottom:1px dotted currentColor" data-gap="434-4">24 位</span> 确定了子网地址。因此，子网 <span style="border-bottom:1px dotted currentColor" data-gap="434-6">223.1.1.0/24</span> 由三个主机接口 <span style="border-bottom:1px dotted currentColor" data-gap="434-7">（223.1.1.1、223.1.1.2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="434-8">223.1.1.3）</span>，以及一个路由器接口 <span style="border-bottom:1px dotted currentColor" data-gap="434-9">（223.1.1.4）</span> 组成。任何新接入子网 <span style="border-bottom:1px dotted currentColor" data-gap="434-10">223.1.1.0/24</span> 的主机都必须有一个形如 <span style="border-bottom:1px dotted currentColor" data-gap="434-11">223.1.1.xxx</span> 的地址。[图 4.18](net-4-3.md#b26) 中还画出了另外两个子网，即网络 <span style="border-bottom:1px dotted currentColor" data-gap="434-12">223.1.2.0/24</span> 和子网 <span style="border-bottom:1px dotted currentColor" data-gap="434-13">223.1.3.0/24</span>。[图 4.19](net-4-3.md#b29) 展示了 [图 4.18](net-4-3.md#b26) 中的三个 IP 子网。

> 中文第 8 版第 238 页　（仅供参校）第 8 版使用 /24（读作 slash-24）表示由地址最左侧的 24 比特确定子网。

<a id="b29"></a>

![图 4.19 · 子网地址 — 左侧子网为 223.1.1.0/24，右侧为 223.1.2.0/24，下方为 223.1.3.0/24。](../../assets/net/drawings/fig-4-19-zh.svg)

<a id="b28"></a>

[图 4.19](net-4-3.md#b29)： 子网地址

<a id="b30"></a>

IP 对子网的定义并不限于将多台主机与一个路由器接口相连的以太网网段。为了更好地理解这一点，请看 [图 4.20](net-4-3.md#b33)，图中三台路由器通过点对点链路彼此相连。每台路由器都有三个接口，两条点对点链路各占一个接口，另一个接口用于将这台路由器直接连接到两台主机的广播链路。这里有哪些子网呢？其中三个子网 <span style="border-bottom:1px dotted currentColor" data-gap="435-1">223.1.1.0/24</span>、<span style="border-bottom:1px dotted currentColor" data-gap="435-2">223.1.2.0/24</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="435-3">223.1.3.0/24</span> 与我们在 [图 4.18](net-4-3.md#b26) 中见到的子网类似。但要注意，这个例子中还有另外三个子网。子网 <span style="border-bottom:1px dotted currentColor" data-gap="435-4">223.1.9.0/24</span> 由连接路由器 <span style="border-bottom:1px dotted currentColor" data-gap="435-5">R1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="435-6">R2</span> 的接口组成，子网 <span style="border-bottom:1px dotted currentColor" data-gap="435-7">223.1.8.0/24</span> 由连接路由器 <span style="border-bottom:1px dotted currentColor" data-gap="435-8">R2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="435-9">R3</span> 的接口组成，第三个子网 <span style="border-bottom:1px dotted currentColor" data-gap="435-10">223.1.7.0/24</span> 由连接路由器 <span style="border-bottom:1px dotted currentColor" data-gap="435-11">R3</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="435-12">R1</span> 的接口组成。对于由路由器和主机互连而成的一般系统，我们可以用下面的办法来确定系统中的子网。

> 中文第 8 版第 239 页　（仅供参校）第 8 版图 4-20 的三个主机子网为 223.1.1.0/24、223.1.2.0/24、223.1.3.0/24，R1–R2、R2–R3、R3–R1 的点对点子网依次为 223.1.9.0/24、223.1.8.0/24、223.1.7.0/24。

<a id="b31"></a>

> 要确定各个子网，就把每个接口从它所属的主机或路由器上分离出来，形成一个个相互隔离的网络孤岛，各接口位于这些独立网络的端点。每个这样的独立网络就称为一个子网。

<a id="b33"></a>

![图 4.20 · 三台路由器将六个子网互连起来 — R1、R2 和 R3 各有一个接口连接两台主机，另外两个接口连接其他路由器。三条点对点链路各自也是一个子网。](../../assets/net/drawings/fig-4-20-zh.svg)

<a id="b32"></a>

[图 4.20](net-4-3.md#b33)： 三台路由器将六个子网互连起来

<a id="b34"></a>

把这个方法应用于 [图 4.20](net-4-3.md#b33) 中的互连系统，就得到六个孤岛，即六个子网。

<a id="b35"></a>

从上面的讨论可以清楚地看出，拥有多个以太网网段和多条点对点链路的组织（如公司或学术机构）会有多个子网，同一子网上的所有设备都具有相同的子网地址。原则上，不同子网的子网地址可以相差很大。不过在实践中，它们的子网地址往往有很多共同之处。为了弄清其中的原因，下面我们来看看全球因特网怎样处理编址问题。

<a id="b36"></a>

因特网的地址分配策略称为无类别域间路由选择（CIDR，读作 cider）\[RFC 4632\]。CIDR 推广了子网编址的概念。和子网编址一样，<span style="border-bottom:1px dotted currentColor" data-gap="436-1">32 位</span> 的 IP 地址分成两部分，仍写成点分十进制形式 <span style="border-bottom:1px dotted currentColor" data-gap="436-2">a.b.c.d/x</span>，其中 <span style="border-bottom:1px dotted currentColor" data-gap="436-3"><em>x</em></span> 表示地址第一部分的比特数。

> 中文第 8 版第 240 页　（仅供参校）第 8 版用 a.b.c.d/x 表示地址，x 指示网络前缀的比特数。

<a id="b37"></a>

对于形如 <span style="border-bottom:1px dotted currentColor" data-gap="436-4">a.b.c.d/x</span> 的地址，最高的 <em>x</em> 个比特构成 IP 地址的网络部分，通常称为该地址的前缀（或网络前缀）。一个组织通常会获分配一块连续的地址，即具有共同前缀的一段地址（参见“原理与实践”专栏）。这样，该组织内各设备的 IP 地址就会共享同一个前缀。在 [第 5.4 节](net-5-4.md) 中介绍因特网的 BGP 路由选择协议时，我们将看到，该组织网络外部的路由器只考虑开头的这 <span style="border-bottom:1px dotted currentColor" data-gap="437-1"><em>x</em></span> 个前缀比特。也就是说，当组织外部的路由器转发目的地址位于该组织内部的数据报时，只需考虑地址最前面的 <span style="border-bottom:1px dotted currentColor" data-gap="437-2"><em>x</em></span> 个比特。这样就大大缩小了这些路由器的转发表，因为只需一个形如 <span style="border-bottom:1px dotted currentColor" data-gap="437-3">a.b.c.d/x</span> 的表项，就足以把分组转发到该组织内的任意目的地。

<a id="b38"></a>

地址中剩下的 $32-x\ \text{位}$ 可以看作用来区分组织内部各台设备的部分，这些设备都具有相同的网络前缀。组织内部的路由器在转发分组时，就要考虑这些比特。这些低位比特可以有（也可以没有）前面讨论过的那种进一步划分子网的结构。例如，假设 CIDR 地址 <span style="border-bottom:1px dotted currentColor" data-gap="437-6">a.b.c.d/21</span> 的前 <span style="border-bottom:1px dotted currentColor" data-gap="437-5">21 位</span> 指定了组织的网络前缀，该组织所有设备的 IP 地址都共有这个前缀。那么，剩下的 <span style="border-bottom:1px dotted currentColor" data-gap="437-7">11 位</span> 就标识组织内的具体主机。根据组织的内部结构，可以像前面讨论的那样，使用最右边的这 <span style="border-bottom:1px dotted currentColor" data-gap="437-8">11</span> 个比特在组织内划分子网。例如，<span style="border-bottom:1px dotted currentColor" data-gap="437-9">a.b.c.d/24</span> 可以指该组织内部的某个特定子网。

> 中文第 8 版第 241 页　（仅供参校）第 8 版以 a.b.c.d/21 为例，网络前缀占 21 比特，其余 11 比特可用来区分主机或继续划分子网，例如划出一个 /24 子网。

<a id="b39"></a>

在采用 CIDR 之前，IP 地址网络部分的长度只能是 <span style="border-bottom:1px dotted currentColor" data-gap="437-10">8、16</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="437-11">24 位</span>。这种编址方案称为分类编址，因为子网地址长度为 <span style="border-bottom:1px dotted currentColor" data-gap="437-12">8</span>、<span style="border-bottom:1px dotted currentColor" data-gap="437-13">16</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="437-14">24 位</span> 的子网分别称为 A 类、B 类和 C 类网络。随着拥有中小型子网的组织数量迅速增长，要求 IP 地址的子网部分长度必须恰好为 <span style="border-bottom:1px dotted currentColor" data-gap="437-15">1、2</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="437-16">3 字节</span> 的做法暴露出了问题。一个 C 类 <span style="border-bottom:1px dotted currentColor" data-gap="437-17">（/24）</span> 子网最多只能容纳 $2^8-2=254$ 台主机（$2^8=256$ 个地址中有两个留作特殊用途），对许多组织来说太小了。然而，一个 B 类 <span style="border-bottom:1px dotted currentColor" data-gap="437-20">（/16）</span> 子网最多可以支持 <span style="border-bottom:1px dotted currentColor" data-gap="437-21">65,534</span> 台主机，又太大了。采用分类编址时，比方说，一个有 <span style="border-bottom:1px dotted currentColor" data-gap="437-22">2,000</span> 台主机的组织通常会获分配一个 B 类 <span style="border-bottom:1px dotted currentColor" data-gap="437-23">（/16）</span> 子网地址。这使 B 类地址空间迅速耗尽，已分配的地址空间利用率却很低。例如，那个为 <span style="border-bottom:1px dotted currentColor" data-gap="438-1">2,000</span> 台主机使用一个 B 类地址的组织，分得的地址空间足以供多达 <span style="border-bottom:1px dotted currentColor" data-gap="438-2">65,534</span> 个接口使用，结果有超过 <span style="border-bottom:1px dotted currentColor" data-gap="438-3">63,000</span> 个地址闲置着，其他组织却无法使用。

> 中文第 8 版第 242 页　（仅供参校）第 8 版按预留两个特殊地址计算，C 类 /24 可容纳 2⁸ − 2 = 254 台主机，B 类 /16 可容纳 65 534 台，示例机构仅需 2 000 个地址，闲置超过 63 000 个。

<a id="b40"></a>

### 原理与实践

<a id="b41"></a>

上述一家 ISP 将 8 个组织接入因特网的例子，很好地说明了按 CIDR 方式精心分配地址如何有助于路由选择。如 [图 4.21](net-4-3.md#b43) 所示，假设这家 ISP（我们称之为 Fly-By-Night-ISP）向外界通告，凡是地址的前 <span style="border-bottom:1px dotted currentColor" data-gap="438-4">20</span> 个比特与 <span style="border-bottom:1px dotted currentColor" data-gap="438-5">200.23.16.0/20</span> 匹配的数据报，都应发给它。外界无须知道，在地址块 <span style="border-bottom:1px dotted currentColor" data-gap="438-6">200.23.16.0/20</span> 内实际上还有 8 个不同的组织，每个组织都有自己的子网。这种使用单个前缀通告多个网络的能力，通常称为地址聚合（也称为路由聚合或路由汇总）。

<a id="b43"></a>

![图 4.21 · 层次编址与路由聚合 — Fly-By-Night-ISP 将八个地址块聚合为 200.23.16.0/20。ISPs-R-Us 通告 199.31.0.0/16。](../../assets/net/drawings/fig-4-21-zh.svg)

<a id="b42"></a>

[图 4.21](net-4-3.md#b43)： 层次编址和路由聚合

<a id="b44"></a>

当地址先成块地分配给 ISP，再由 ISP 分配给客户组织时，地址聚合的效果非常好。但如果地址没有按这种层次结构分配，会怎么样呢？例如，如果 Fly-By-Night-ISP 收购了 ISPs-R-Us，随后安排组织 <span style="border-bottom:1px dotted currentColor" data-gap="439-1">1</span> 通过子公司 ISPs-R-Us 接入因特网，会发生什么情况呢？如 [图 4.21](net-4-3.md#b43) 所示，子公司 ISPs-R-Us 拥有地址块 <span style="border-bottom:1px dotted currentColor" data-gap="439-2">199.31.0.0/16</span>，但不巧的是，组织 <span style="border-bottom:1px dotted currentColor" data-gap="439-3">1</span> 的 IP 地址在这个地址块之外。该怎么办呢？当然，组织 <span style="border-bottom:1px dotted currentColor" data-gap="439-4">1</span> 可以给自己的所有路由器和主机重新编号，让它们都使用 ISPs-R-Us 地址块内的地址。可是，这样做代价很高，而且组织 <span style="border-bottom:1px dotted currentColor" data-gap="439-5">1</span> 将来很可能还会被重新安排给另一家子公司。 通常采用的解决办法是让组织 <span style="border-bottom:1px dotted currentColor" data-gap="439-6">1</span> 保留它在 <span style="border-bottom:1px dotted currentColor" data-gap="439-7">200.23.18.0/23</span> 中的 IP 地址。在这种情况下，如 [图 4.22](net-4-3.md#b46) 所示，Fly-By-Night-ISP 继续通告地址块 <span style="border-bottom:1px dotted currentColor" data-gap="439-8">200.23.16.0/20</span>，ISPs-R-Us 也继续通告 <span style="border-bottom:1px dotted currentColor" data-gap="439-9">199.31.0.0/16</span>。不过，ISPs-R-Us 现在还要通告组织 <span style="border-bottom:1px dotted currentColor" data-gap="439-10">1</span> 的地址块 <span style="border-bottom:1px dotted currentColor" data-gap="439-11">200.23.18.0/23</span>。当因特网上其他地方的路由器看到地址块 <span style="border-bottom:1px dotted currentColor" data-gap="439-12">200.23.16.0/20</span>（来自 Fly-By-Night-ISP）和 <span style="border-bottom:1px dotted currentColor" data-gap="439-13">200.23.18.0/23</span>（来自 ISPs-R-Us），并且要为去往地址块 <span style="border-bottom:1px dotted currentColor" data-gap="439-14">200.23.18.0/23</span> 内某个地址的数据报选择路由时，就会使用最长前缀匹配（见 [第 4.2.1 节](net-4-2.md#b16)），将数据报路由到 ISPs-R-Us 方向，因为它通告的地址前缀是与目的地址匹配的最长（即最具体的）前缀。

<a id="b46"></a>

![图 4.22 · 到组织 1 的更具体路由 — ISPs-R-Us 同时通告 199.31.0.0/16 和更具体的 200.23.18.0/23。](../../assets/net/drawings/fig-4-22-zh.svg)

<a id="b45"></a>

[图 4.22](net-4-3.md#b46)： ISPs-R-Us 有一条通往组织 1 的更具体的路由

<a id="b47"></a>

还有一类 IP 地址也不可不提，这就是 IP 广播地址 <span style="border-bottom:1px dotted currentColor" data-gap="441-1">255.255.255.255</span>。主机发送目的地址为 <span style="border-bottom:1px dotted currentColor" data-gap="441-2">255.255.255.255</span> 的数据报时，该报文会交付给同一子网上的所有主机。路由器也可以选择把报文转发到相邻子网（不过通常不会这样做）。

<a id="b48"></a>

详细学习了 IP 编址之后，我们需要弄清楚主机和子网最初是怎样获得地址的。先来看看一个组织如何为自己的设备取得一个地址块，再看看如何从该组织的地址块中给某台设备（如主机）分配一个地址。

<a id="b49"></a>

### 获取地址块

<a id="b50"></a>

为了获得一个供组织子网内部使用的 IP 地址块，网络管理员可以先联系其 ISP，由 ISP 从已经分配给自己的一个较大地址块中提供地址。例如，ISP 自己获得的地址块可能是 <span style="border-bottom:1px dotted currentColor" data-gap="441-3">200.23.16.0/20</span>。如下所示，ISP 接下来可以把自己的地址块划分成 8 个大小相等、地址连续的地址块，分别交给它所服务的至多 8 个组织，每个组织一块。（为方便阅读，我们在这些地址的子网部分加了下划线。）

<a id="b51"></a>

|   |   |   |
| --- | --- | --- |
| ISP 的地址块： | <span style="border-bottom:1px dotted currentColor" data-gap="441-4">200.23.16.0/20</span> | <code><u>11001000 00010111 0001</u>0000 00000000</code> |
| 组织 0 | <span style="border-bottom:1px dotted currentColor" data-gap="441-5">200.23.16.0/23</span> | <code><u>11001000 00010111 0001000</u>0 00000000</code> |
| 组织 1 | <span style="border-bottom:1px dotted currentColor" data-gap="441-6">200.23.18.0/23</span> | <code><u>11001000 00010111 0001001</u>0 00000000</code> |
| 组织 2 | <span style="border-bottom:1px dotted currentColor" data-gap="441-7">200.23.20.0/23</span> | <code><u>11001000 00010111 0001010</u>0 00000000</code> |
| … … |   | … |
| 组织 7 | <span style="border-bottom:1px dotted currentColor" data-gap="441-8">200.23.30.0/23</span> | <code><u>11001000 00010111 0001111</u>0 00000000</code> |

<a id="b52"></a>

从 ISP 获取一组地址只是取得地址块的一种途径。显然，ISP 自己也得有途径取得地址块。那么，是否有一个全球性的权威机构，最终负责管理 IP 地址空间并向 ISP 和其他组织分配地址块呢？确实有！IP 地址由因特网名称与数字地址分配机构（ICANN）\[ICANN 2025\] 主管，管理工作遵循 \[RFC 7020\] 制定的指导原则。非营利组织 ICANN 的职责包括分配 IP 地址和管理 DNS 根服务器。它还承担了一项争议很大的工作，即分配域名和解决域名纠纷。ICANN 将地址分配给区域因特网注册管理机构（如 ARIN、RIPE、APNIC 和 LACNIC，它们共同组成 ICANN 的地址支持组织 \[ASO-ICANN 2025\]），再由这些机构负责各自区域内的地址分配和管理工作。

<a id="b53"></a>

### 通过动态主机配置协议获取主机地址

<a id="b54"></a>

组织取得地址块后，就可以为内部的各个主机接口和路由器接口分配 IP 地址了。系统管理员通常手动为路由器配置 IP 地址（常常借助网络管理工具远程完成）。主机地址也可以手动配置，但通常使用动态主机配置协议（DHCP）\[RFC 2131\] 来完成。DHCP 允许主机自动获取（获分配）一个 IP 地址。网络管理员可以配置 DHCP，使指定主机每次连接网络时都得到相同的 IP 地址，也可以让主机每次连接网络时都获得一个不同的临时 IP 地址。除了为主机分配 IP 地址，DHCP 还允许主机获知其他信息，例如自己的子网掩码、第一跳路由器（通常称为默认网关）的地址以及本地 DNS 服务器的地址。

<a id="b55"></a>

由于 DHCP 能够自动完成主机接入网络时与网络相关的配置工作，因此常被称为即插即用协议或 zeroconf（零配置）协议。这种能力使它对网络管理员极具吸引力，否则管理员就得手动完成这些任务！在家庭因特网接入网、企业网以及主机频繁加入和离开的无线局域网中，DHCP 也得到了广泛应用。例如，设想一位学生带着笔记本电脑从宿舍去图书馆，再去教室。每到一处，这名学生都很可能要接入一个新的子网，因而每到一处都需要一个新的 IP 地址。这种场合用户来来往往，地址只需使用有限的一段时间，特别适合采用 DHCP。DHCP 即插即用功能的价值显而易见，很难想象系统管理员能在每个地点为笔记本电脑重新配置网络，而具备足够专业知识、能手动配置自己笔记本电脑的学生也寥寥无几（正在上计算机网络课的学生除外！）。

<a id="b56"></a>

DHCP 是一种客户机–服务器协议。客户端通常是一台刚刚接入网络、希望获得网络配置信息（包括自己的 IP 地址）的主机。在最简单的情况下，每个子网（按 [图 4.20](net-4-3.md#b33) 中编址的含义来理解）都有一台 DHCP 服务器。如果某个子网上没有服务器，就需要一个 DHCP 中继代理（通常由路由器充当），它知道该网络的 DHCP 服务器地址。在 [图 4.23](net-4-3.md#b58) 中，一台 DHCP 服务器连在子网 <span style="border-bottom:1px dotted currentColor" data-gap="443-1">223.1.2/24</span> 上，路由器则为新接入子网 <span style="border-bottom:1px dotted currentColor" data-gap="443-2">223.1.1/24</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="443-3">223.1.3/24</span> 的客户端充当中继代理。在下面的讨论中，我们假设子网上有可用的 DHCP 服务器。

<a id="b58"></a>

![图 4.23 · DHCP 客户端和服务器 — 新接入的 DHCP 客户端加入右侧子网，该子网的 DHCP 服务器地址是 223.1.2.5，路由器接口地址是 223.1.2.9。](../../assets/net/drawings/fig-4-23-zh.svg)

<a id="b57"></a>

[图 4.23](net-4-3.md#b58)： DHCP 客户端和服务器

<a id="b59"></a>

对于一台刚接入网络的主机，DHCP 协议的工作过程分为 4 步。针对 [图 4.23](net-4-3.md#b58) 所示的网络环境，[图 4.24](net-4-3.md#b63) 展示了这一过程。图中的 `yiaddr`（意为“你的因特网地址”）表示正在分配给新接入客户端的地址。具体的 4 个步骤如下。

<a id="b60"></a>

- 发现 DHCP 服务器。刚接入网络的主机的第一项任务是找到一台可以与之交互的 DHCP 服务器。为此，客户端将 DHCP 发现报文封装在 UDP 分组中，发往 67 号端口。UDP 分组又封装在 IP 数据报中。但这个数据报应该发给谁呢？主机连自己正在接入的网络的 IP 地址都不知道，更不用说该网络的 DHCP 服务器地址了。鉴于此，DHCP 客户端创建一个 IP 数据报，其中包含 DHCP 发现报文，目的 IP 地址设为广播地址 <span style="border-bottom:1px dotted currentColor" data-gap="444-1">255.255.255.255</span>，源 IP 地址设为表示“本主机”的 <span style="border-bottom:1px dotted currentColor" data-gap="444-2">0.0.0.0</span>。DHCP 客户端将 IP 数据报交给链路层，链路层随后将这个帧广播给连接到该子网的所有结点（我们将在 [第 6.4 节](net-6-4.md) 中介绍链路层广播的细节）。

<a id="b61"></a>

- DHCP 服务器提供地址。收到 DHCP 发现报文的 DHCP 服务器用 DHCP 提供报文响应客户端，仍然使用 IP 广播地址 <span style="border-bottom:1px dotted currentColor" data-gap="445-1">255.255.255.255</span>，将报文广播给子网上的所有结点。（你不妨想一想，为什么服务器的这条回复也必须广播？）由于子网上可能有多台 DHCP 服务器，客户端或许会发现自己很幸运，可以从多个提议中挑选。每台服务器发出的提供报文都包含所收到的发现报文中的事务 ID、拟分配给客户端的 IP 地址、网络掩码以及 IP 地址的租用期，即 <span style="border-bottom:1px dotted currentColor" data-gap="445-2">该 IP 地址的有效时间</span>。

<a id="b63"></a>

![图 4.24 · DHCP 客户端与服务器的交互 — 客户端与服务器 223.1.2.5 先交换发现和提供报文，事务 ID 为 654。随后的请求和确认报文使用事务 ID 655，地址 223.1.2.4 的租用期为 3600 秒。](../../assets/net/drawings/fig-4-24-zh.svg)

**图中表格**

DHCP 报文

| 字段 | DHCPDISCOVER | DHCPOFFER | DHCPREQUEST | DHCPACK |
| --- | --- | --- | --- | --- |
| 源 | 0.0.0.0, 68 | 223.1.2.5, 67 | 0.0.0.0, 68 | 223.1.2.5, 67 |
| 目的 | 255.255.255.255,67 | 255.255.255.255,68 | 255.255.255.255, 67 | 255.255.255.255,68 |
| yiaddr | 0.0.0.0 | 223.1.2.4 | 223.1.2.4 | 223.1.2.4 |
| 事务 ID | 654 | 654 | 655 | 655 |
| DHCP 服务器 ID |   | 223.1.2.5 | 223.1.2.5 | 223.1.2.5 |
| 租用期 |   | 3600 秒 | 3600 秒 | 3600 秒 |

<a id="b62"></a>

[图 4.24](net-4-3.md#b63)： DHCP 客户端与服务器的交互

<a id="b64"></a>

客户端一收到 DHCP ACK，交互就完成了，它可以在租用期内使用 DHCP 分配的 IP 地址。由于客户端可能希望在租用期满后继续使用这个地址，因此 DHCP 还提供了允许客户端续租 IP 地址的机制。

<a id="b65"></a>

从移动性的角度看，DHCP 确实有一个非常显著的缺点。由于结点每次接入新子网时都会通过 DHCP 获得一个新的 IP 地址，因此移动结点在子网之间移动时，无法维持与远程应用之间已有的 TCP 连接。在 [第 7 章](net-7.md) 中，我们将了解移动蜂窝网络如何让主机在同一家运营商的蜂窝网络中从一个基站移向另一个基站时，仍能保留原有的 IP 地址和正在使用的 TCP 连接。有关 DHCP 的更多细节见 \[Droms 2002\] 和 \[dhc 2025\]。因特网系统协会提供了一个 DHCP 的开源参考实现 \[ISC 2025\]。

<a id="b66"></a>

## 4.3.3 网络地址转换（NAT）

<a id="b67"></a>

经过对因特网地址和 <span style="border-bottom:1px dotted currentColor" data-gap="446-1">IPv4</span> 数据报格式的讨论，我们已经很清楚，每台支持 IP 的设备都需要一个 IP 地址。随着小型办公室和家庭办公室（SOHO）子网的普及，这似乎意味着，每当一个 SOHO 要安装局域网以连接多台机器时，ISP 就需要分配一段地址，以满足该 SOHO 中所有 IP 设备（包括手机、平板电脑、游戏设备、IP 电视和打印机等）的需要。如果子网规模扩大，就得分配一个更大的地址块。可是，如果 ISP 已经把与该 SOHO 网络现有地址范围相邻的地址分配出去了，该怎么办？再说，哪个普通的家庭用户愿意（或者说应该有必要）去了解如何管理 IP 地址呢？幸运的是，有一种更简单的地址分配方法在这类场景中得到了越来越广泛的应用，这就是网络地址转换（NAT）\[RFC 2663; RFC 3022; Huston 2004, Zhang 2007; Huston 2017\]。

<a id="b68"></a>

[图 4.25](net-4-3.md#b70) 展示了一台启用了 NAT 的路由器的工作过程。这台路由器位于家中，它的一个接口属于 [图 4.25](net-4-3.md#b70) 右侧的家庭网络。家庭网络内部的编址方式与我们前面看到的完全相同，家庭网络中的四个接口都有相同的子网地址 <span style="border-bottom:1px dotted currentColor" data-gap="447-1">10.0.0.0/24</span>。\[RFC 1918\] 从 IP 地址空间中划出三个地址块，保留给专用网络或使用专用地址的地址域（如 [图 4.25](net-4-3.md#b70) 中的家庭网络），<span style="border-bottom:1px dotted currentColor" data-gap="447-2">10.0.0.0/8</span> 就是其中之一。所谓使用专用地址的地址域，是指其中的地址只对该网络内部的设备有意义的网络。要理解这一点为什么重要，不妨想想，成千上万的家庭网络中有许多都使用同一个地址空间 <span style="border-bottom:1px dotted currentColor" data-gap="447-3">10.0.0.0/24</span>。在某个家庭网络内部，各设备可以使用 <span style="border-bottom:1px dotted currentColor" data-gap="447-4">10.0.0.0/24</span> 编址相互发送分组。但转发到家庭网络之外、进入更广阔的全球因特网的分组，显然不能把这些地址用作源地址或目的地址，因为有数十万个网络都在使用这个地址块。也就是说，<span style="border-bottom:1px dotted currentColor" data-gap="447-5">10.0.0.0/24</span> 地址只能在给定的家庭网络内部有意义。 可是，如果专用地址只在某个特定网络内部有意义，那么向全球因特网发送分组或从中接收分组时，该怎样处理编址问题呢？毕竟全球因特网上的地址必须是唯一的。理解了 NAT，你就知道答案了。

> 中文第 8 版第 245 页　（仅供参校）第 8 版将家庭子网标为 10.0.0.0/24，它位于 RFC 1918 保留的专用地址块 10.0.0.0/8 中。

<a id="b70"></a>

![图 4.25 · 网络地址转换 — NAT 路由器把内网 10.0.0.1 的端口 3345 映射到外网 138.76.29.7 的端口 5001。请求发往 128.119.40.186 的端口 80，返回报文的目的地址和端口按表项转换。](../../assets/net/drawings/fig-4-25-zh.svg)

**图中表格**

NAT 转换表

| 广域网侧 | 局域网侧 |
| --- | --- |
| 138.76.29.7, 5001 | 10.0.0.1, 3345 |
| . . . | . . . |

<a id="b69"></a>

[图 4.25](net-4-3.md#b70)： 网络地址转换

<a id="b71"></a>

在外界看来，启用 NAT 的路由器看起来不像路由器，而像一台只有一个 IP 地址的设备。在 [图 4.25](net-4-3.md#b70) 中，所有离开家用路由器、进入更广阔的因特网的流量，其源 IP 地址都是 <span style="border-bottom:1px dotted currentColor" data-gap="447-6">138.76.29.7</span>，所有进入家用路由器的流量，其目的地址都必须是 <span style="border-bottom:1px dotted currentColor" data-gap="447-7">138.76.29.7</span>。实质上，启用 NAT 的路由器向外界隐藏了家庭网络的内部细节。（顺便说一句，你或许想知道，家庭网络中的计算机从哪里取得地址，路由器又从哪里取得它唯一的 IP 地址呢？这两个问题的答案往往一样，都是 DHCP！路由器从 ISP 的 DHCP 服务器获取自己的地址，同时还运行一台 DHCP 服务器，从 NAT-DHCP 路由器管理的家庭网络地址空间中为各台计算机分配地址。）

<a id="b72"></a>

如果从广域网（WAN）到达 NAT 路由器的所有数据报的目的 IP 地址都相同（具体来说，就是 NAT 路由器广域网一侧接口的 IP 地址），路由器怎么知道该把某个数据报转发给哪台内部主机呢？诀窍是在 NAT 路由器上使用一张 NAT 转换表，让表项中既有 IP 地址，又有端口号。

<a id="b73"></a>

考虑 [图 4.25](net-4-3.md#b70) 中的例子。假设家庭网络中的一位用户通过主机 <span style="border-bottom:1px dotted currentColor" data-gap="448-1">10.0.0.1</span>，向 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="448-3">128.119.40.186</span> 的某台 Web 服务器（端口 <span style="border-bottom:1px dotted currentColor" data-gap="448-2">80</span>）请求一个 Web 页面。主机 <span style="border-bottom:1px dotted currentColor" data-gap="448-4">10.0.0.1</span> 分配一个（任意选取的）源端口号 <span style="border-bottom:1px dotted currentColor" data-gap="448-5">3345</span>，并将数据报发送到局域网。NAT 路由器收到数据报，为它生成一个新的源端口号 <span style="border-bottom:1px dotted currentColor" data-gap="448-6">5001</span>，把源 IP 地址换成自己的广域网侧 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="448-7">138.76.29.7</span>，再把原来的源端口号 <span style="border-bottom:1px dotted currentColor" data-gap="448-8">3345</span> 换成新的源端口号 <span style="border-bottom:1px dotted currentColor" data-gap="448-9">5001</span>。生成新源端口号时，NAT 路由器可以选取当前 NAT 转换表中尚未使用的任意源端口号。（注意，由于端口号字段长 <span style="border-bottom:1px dotted currentColor" data-gap="448-10">16 位</span>，使用 NAT 协议的路由器只需一个广域网侧 IP 地址，就能同时支持超过 <span style="border-bottom:1px dotted currentColor" data-gap="448-11">60,000</span> 条连接！）路由器中的 NAT 还会在 NAT 转换表中添加一个表项。 Web 服务器全然不知携带 HTTP 请求到达的数据报已经被 NAT 路由器改动过，它发回一个数据报作为响应，其中目的地址为 NAT 路由器的 IP 地址，目的端口号为 <span style="border-bottom:1px dotted currentColor" data-gap="448-12">5001</span>。这个数据报到达 NAT 路由器时，路由器用目的 IP 地址和目的端口号作为索引查找 NAT 转换表，得到家庭网络中该浏览器对应的 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="448-13">（10.0.0.1）</span> 和目的端口号 <span style="border-bottom:1px dotted currentColor" data-gap="448-14">（3345）</span>。随后，路由器改写数据报的 <span style="border-bottom:1px dotted currentColor" data-gap="449-1">目的地址和目的端口号，并将数据报转发到家庭网络。</span>

> 中文第 8 版第 246 页　（仅供参校）第 8 版举例时指出端口号占 16 比特，单个外网地址可对应超过 60 000 条并发连接，回包的目的地址和端口在本例中还原为 10.0.0.1 和 3345。

<a id="b74"></a>

如 [图 4.25](net-4-3.md#b70) 所示，NAT 广泛用于家庭和企业网络，也就是用户设备直接接入的边缘网络。事实上，无论你接入哪个网络，分配给笔记本电脑或手机的 IP 地址几乎都会带有 <span style="border-bottom:1px dotted currentColor" data-gap="449-2">10.0.0.0/8</span>、<span style="border-bottom:1px dotted currentColor" data-gap="449-3">172.16.0.0/12</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="449-4">192.168.0.0/16</span> 这样的专用网络前缀。不过，NAT 对 ISP 也很有用。例如，考虑一家提供电缆接入网络的服务商，它需要给网络中数万台家庭网关路由器的接口分配 IP 地址（每个家庭网络内部也都使用 NAT，如 [图 4.25](net-4-3.md#b70) 所示）。ISP 同样希望利用 NAT 给这些路由器分配专用 IP 地址，以免为所有这些家用路由器分配公用地址。在这种情况下，由家中设备发出的数据报在前往更广阔的因特网的途中，会经过两个使用 NAT 的网络，即家庭网络和 ISP 网络。所谓运营商级 NAT，就是在 ISP 内部为大量设备高速执行 NAT 转换。此外，\[RFC 6598\] 还新设了一个仅供 ISP 使用的专用地址块 <span style="border-bottom:1px dotted currentColor" data-gap="449-5">100.64.0.0/10</span>。这样做是为了避免第一跳的家庭或企业 NAT 与 ISP 的 NAT 选用彼此重叠的专用 IP 地址空间。

<a id="b75"></a>

近年来，NAT 得到了广泛部署。不过，NAT 也不乏反对者。首先，有人可能会说，端口号本应当用来标识进程，怎么能用来标识主机呢？这种违反本意的做法确实会给家庭网络中运行的服务器带来问题。正如我们在 [第 2 章](net-2.md) 中看到的，服务器进程在熟知端口号上等待传入的请求，而 <span style="border-bottom:1px dotted currentColor" data-gap="449-6">P2P</span> 协议中的对等方在充当服务器时需要接受传入的连接。一个对等方怎么才能连接到另一个位于 NAT 服务器后面、使用 DHCP 提供的 NAT 地址的对等方呢？解决这些问题的技术方案包括 NAT 穿越工具 \[RFC 5389, RFC 5128, Ford 2005\]。

<a id="b76"></a>

坚持严格遵循体系结构原则的人还从更偏“哲学”的角度提出了反对 NAT 的理由。他们关注的是，路由器本应是第 3 层（即网络层）设备，对分组的处理应该止于网络层。主机本该直接相互通信，中间结点不应介入并修改 IP 地址，更不用说改动端口号了，而 NAT 违反了这一原则。稍后在 [第 4.5 节](net-4-5.md) 中介绍中间盒时，我们还将回到这场争论。

> 另见　[第 4.4.4 节](net-4-4.md#b47) NAT 与网络分层的争议

<a id="b77"></a>

### 安全专题

<a id="b78"></a>

#### 数据报检查——防火墙与入侵检测系统

<a id="b79"></a>

假设你受命管理一个家庭、部门、大学或企业的网络。攻击者只要知道你所在网络的 IP 地址范围，就能轻易地向该范围内的各个地址发送 IP 数据报。这些数据报可以被用来做各种坏事，包括通过 ping 扫描和端口扫描摸清网络情况，用格式异常的分组使存在漏洞的主机崩溃，扫描网络中服务器上开放的 <span style="border-bottom:1px dotted currentColor" data-gap="450-1">TCP/UDP</span> 端口，以及在分组中夹带恶意软件来感染主机。作为网络管理员，面对外面那么多都能向你的网络发送恶意分组的坏人，你打算怎么办？防火墙和入侵检测系统（IDS）是防范恶意分组攻击的两种常用机制。

<a id="b80"></a>

作为网络管理员，你可以先试着在自己的网络和因特网之间安装一道防火墙。（如今大多数接入路由器都具备防火墙功能。）防火墙检查数据报和报文段的首部字段，拒绝可疑数据报进入内部网络。例如，可以把防火墙配置成阻断所有 ICMP 回显请求分组（见 [第 5.6 节](net-5-6.md)），从而阻止攻击者在你的 IP 地址范围内进行传统的端口扫描。防火墙还可以根据源和目的 IP 地址以及端口号来阻断分组。此外，还可以把防火墙配置成跟踪 TCP 连接，只允许属于获准连接的数据报进入。

<a id="b81"></a>

IDS 可以提供进一步的保护。IDS 通常部署在网络边界处，执行“深度分组检测”，既检查首部字段，也检查数据报中的有效载荷（包括应用层数据）。IDS 有一个特征库，其中存储着已知攻击所用分组的特征。每当发现新的攻击，这个特征库就会自动更新。分组经过 IDS 时，IDS 会尝试将首部字段和有效载荷与特征库中的特征进行匹配。一旦找到匹配项，系统就发出警报。入侵防御系统（IPS）与 IDS 相似，区别在于它除了发出警报外，还会实际阻断分组。我们将在 [第 4.5 节](net-4-5.md) 和随后的 [第 8 章](net-8.md) 中更详细地探讨防火墙和 IDS。

> 另见　[第 4.4.4 节](net-4-4.md#b47) 中间盒提供的安全服务 · [第 8.9 节](net-8-9.md) 防火墙与入侵检测系统

<a id="b82"></a>

防火墙和 IDS 能让你的网络完全免受所有攻击吗？答案显然是否定的，因为攻击者不断找到新的攻击方法，而这些新攻击的特征尚未收录。不过，在保护网络免受已知攻击方面，防火墙和传统的基于特征的 IDS 还是很有用的。

<a id="b83"></a>

## 4.3.4 IPv6 协议

<a id="b84"></a>

20 世纪 90 年代初，因特网工程任务组着手开发 <span style="border-bottom:1px dotted currentColor" data-gap="451-1">IPv4</span> 协议的后继协议。这项工作的一个主要动因是人们意识到，随着新的子网和 IP 结点以惊人的速度接入因特网（并获分配唯一的 IP 地址），<span style="border-bottom:1px dotted currentColor" data-gap="451-2">32 位</span> 的 <span style="border-bottom:1px dotted currentColor" data-gap="451-3">IPv4</span> 地址空间正开始耗尽。为了满足对更大 IP 地址空间的需求，人们开发了一种新的 IP 协议 <span style="border-bottom:1px dotted currentColor" data-gap="451-4">IPv6</span>。<span style="border-bottom:1px dotted currentColor" data-gap="451-5">IPv6</span> 的设计者还借此机会，根据在运行 <span style="border-bottom:1px dotted currentColor" data-gap="451-7">IPv4</span> 过程中积累的经验，对 <span style="border-bottom:1px dotted currentColor" data-gap="451-6">IPv4</span> 的其他方面也做了调整和扩充。

<a id="b85"></a>

关于 <span style="border-bottom:1px dotted currentColor" data-gap="451-8">IPv4</span> 地址究竟会在什么时候全部分配完毕（从而导致新网络无法接入因特网），人们曾有过相当激烈的争论。IETF 地址寿命预期工作组的两位负责人分别估计，地址会在 2008 年和 2018 年耗尽 \[Solensky 1996\]。2011 年 2 月，IANA 把剩下的最后一批尚未分配的 <span style="border-bottom:1px dotted currentColor" data-gap="452-1">IPv4</span> 地址分配给了一家区域注册机构。虽然这些注册机构的地址池中还有可用的 <span style="border-bottom:1px dotted currentColor" data-gap="452-2">IPv4</span> 地址，但一旦这些地址用完，中央地址池就再也没有可供分配的地址块了 \[Huston 2011a\]。\[Richter 2015\] 对 <span style="border-bottom:1px dotted currentColor" data-gap="452-3">IPv4</span> 地址空间耗尽的情况以及为延长地址空间使用寿命而采取的措施做了较新的综述，\[Huston 2025\] 则对 <span style="border-bottom:1px dotted currentColor" data-gap="452-4">IPv4</span> 地址的使用情况做了近期分析。

<a id="b86"></a>

尽管 20 世纪 90 年代中期对 <span style="border-bottom:1px dotted currentColor" data-gap="452-5">IPv4</span> 地址耗尽时间的估计表明，距离 <span style="border-bottom:1px dotted currentColor" data-gap="452-6">IPv4</span> 地址空间耗尽可能还有相当长一段时间，但人们意识到，如此大规模地部署一项新技术也需要相当长的时间。于是，IP 第 6 版 <span style="border-bottom:1px dotted currentColor" data-gap="452-7">（IPv6）</span> \[RFC 2460\] 的开发工作就此启动 \[RFC 1752\]。（人们常问，<span style="border-bottom:1px dotted currentColor" data-gap="452-8">IPv5</span> 到哪里去了？起初人们设想 <span style="border-bottom:1px dotted currentColor" data-gap="452-9">ST-2</span> 协议会成为 <span style="border-bottom:1px dotted currentColor" data-gap="452-10">IPv5</span>，但后来放弃了 <span style="border-bottom:1px dotted currentColor" data-gap="452-11">ST-2</span>。）关于 <span style="border-bottom:1px dotted currentColor" data-gap="452-12">IPv6</span>，\[Huitema 1998\] 是一份极好的参考资料。

<a id="b87"></a>

### IPV6 数据报格式

<a id="b88"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="452-13">IPv6</span> 数据报的格式如 [图 4.26](net-4-3.md#b93) 所示。从数据报格式中，可以明显看出 <span style="border-bottom:1px dotted currentColor" data-gap="452-14">IPv6</span> 引入的几项最重要的变化。

<a id="b89"></a>

- 扩展的编址能力。<span style="border-bottom:1px dotted currentColor" data-gap="452-15">IPv6</span> 将 IP 地址的长度从 <span style="border-bottom:1px dotted currentColor" data-gap="452-16">32</span> 增加到 <span style="border-bottom:1px dotted currentColor" data-gap="452-17">128 位</span>。这确保了全世界不会耗尽 IP 地址。如今，地球上每一粒沙子都可以有自己的 IP 地址。除了单播和多播地址之外，<span style="border-bottom:1px dotted currentColor" data-gap="452-18">IPv6</span> 还引入了一种新的地址类型，称为任播地址，允许将一个数据报交付给一组主机中的任意一台。（例如，可以利用这项特性，将 HTTP GET 请求发送给存有某份指定文档的多个镜像站点中最近的一个。）

<a id="b90"></a>

- 精简的 <span style="border-bottom:1px dotted currentColor" data-gap="453-1">40 字节</span> 首部。如下文所述，<span style="border-bottom:1px dotted currentColor" data-gap="453-2">IPv4</span> 中的若干字段已被取消或改为可选字段。由此得到的长度固定为 <span style="border-bottom:1px dotted currentColor" data-gap="453-3">40 字节</span> 的首部，使路由器能够更快地处理 IP 数据报。新的选项编码方式也使选项处理更加灵活。

<a id="b91"></a>

- 流标记。<span style="border-bottom:1px dotted currentColor" data-gap="453-4">IPv6</span> 对流的定义有些难以捉摸。RFC 2460 指出，这一机制允许“对属于特定流的分组作标记，发送方要求对这些流作特殊处理，例如提供非默认的服务质量或实时服务”。例如，音频和视频传输很可能会被当作流来处理。另一方面，文件传送和电子邮件等较为传统的应用则可能不会被当作流来处理。高优先级用户（例如，付费让自己的流量获得更好服务的用户）的流量也可能被当作 <span style="border-bottom:1px dotted currentColor" data-gap="453-14">一个流</span> 来处理。

<a id="b93"></a>

<table><caption>32 比特</caption><tbody><tr><td>版本</td><td colspan="2">流量类别</td><td colspan="5">流标签</td></tr><tr><td colspan="4">有效载荷长度</td><td colspan="2">下一个首部</td><td colspan="2">跳数限制</td></tr><tr><td colspan="8">源地址（128 比特）</td></tr><tr><td colspan="8">目的地址（128 比特）</td></tr><tr><td colspan="8">数据</td></tr></tbody></table>

<a id="b92"></a>

[图 4.26](net-4-3.md#b93)： IPv6 数据报格式

<a id="b94"></a>

如上所述，对比 [图 4.26](net-4-3.md#b93) 和 [图 4.17](net-4-3.md#b15) 可以看出，<span style="border-bottom:1px dotted currentColor" data-gap="453-5">IPv6</span> 数据报的结构更加简单、精练。<span style="border-bottom:1px dotted currentColor" data-gap="453-6">IPv6</span> 中定义了以下字段。

<a id="b95"></a>

- 版本。这个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="453-7">4 位</span> 的字段标识 IP 版本号。不出所料，<span style="border-bottom:1px dotted currentColor" data-gap="453-8">IPv6</span> 的这个字段的值为 <span style="border-bottom:1px dotted currentColor" data-gap="453-9">6</span>。请注意，在这个字段中填入 <span style="border-bottom:1px dotted currentColor" data-gap="453-10">4</span>，并不能得到一个有效的 <span style="border-bottom:1px dotted currentColor" data-gap="453-11">IPv4</span> 数据报。（要是能这样，事情可就简单多了。请参阅下文关于从 <span style="border-bottom:1px dotted currentColor" data-gap="453-12">IPv4</span> 向 <span style="border-bottom:1px dotted currentColor" data-gap="453-13">IPv6</span> 过渡的讨论。）

<a id="b96"></a>

- 流量类别。与 <span style="border-bottom:1px dotted currentColor" data-gap="454-2">IPv4</span> 中的 TOS 字段类似，长度为 <span style="border-bottom:1px dotted currentColor" data-gap="454-1">8 位</span> 的流量类别字段可以用来给予一个流中的某些数据报优先待遇，也可以使某些应用（如 IP 电话）的数据报优先于其他应用（如 SMTP 电子邮件）的数据报。

<a id="b97"></a>

- 流标签。如上所述，这个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="454-3">20 位</span> 的字段用于标识一个数据报流。

<a id="b98"></a>

- 有效载荷长度。这个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="454-4">16 位</span> 的值按无符号整数解释，给出 <span style="border-bottom:1px dotted currentColor" data-gap="454-5">IPv6</span> 数据报中位于固定长度为 <span style="border-bottom:1px dotted currentColor" data-gap="454-6">40 字节</span> 的数据报首部之后的字节数。

> 中文第 8 版第 249 页　（仅供参校）第 8 版中 IPv6 的流量类型、流标签、有效载荷长度字段依次占 8、20、16 比特，有效载荷长度不计固定的 40 字节基本首部。

<a id="b99"></a>

- 下一个首部。这个字段标识应将该数据报的内容（数据字段）交付给哪个协议（如 TCP 或 UDP）。该字段与 <span style="border-bottom:1px dotted currentColor" data-gap="454-7">IPv4</span> 首部中的协议字段使用相同的取值。

<a id="b100"></a>

- 跳数限制。每台转发该数据报的路由器都将这个字段的值减 1。如果跳数限制计数降至零，路由器就必须丢弃该数据报。

<a id="b101"></a>

- 源地址和目的地址。RFC 4291 描述了 <span style="border-bottom:1px dotted currentColor" data-gap="454-8">IPv6</span> <span style="border-bottom:1px dotted currentColor" data-gap="454-9">128 位</span> 地址的各种格式。

<a id="b102"></a>

- 数据。这是 <span style="border-bottom:1px dotted currentColor" data-gap="454-10">IPv6</span> 数据报的有效载荷部分。当数据报到达目的地时，有效载荷将从 IP 数据报中取出。

<a id="b103"></a>

上面讨论了 <span style="border-bottom:1px dotted currentColor" data-gap="454-11">IPv6</span> 数据报中各个字段的用途。将 [图 4.26](net-4-3.md#b93) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="454-12">IPv6</span> 数据报格式与我们在 [图 4.17](net-4-3.md#b15) 中见过的 <span style="border-bottom:1px dotted currentColor" data-gap="454-13">IPv4</span> 数据报格式进行比较，可以发现，<span style="border-bottom:1px dotted currentColor" data-gap="454-14">IPv4</span> 数据报中的几个字段在 <span style="border-bottom:1px dotted currentColor" data-gap="454-15">IPv6</span> 数据报中已经不见了。

<a id="b104"></a>

- 分片与重组。<span style="border-bottom:1px dotted currentColor" data-gap="455-1">IPv6</span> 不允许中间路由器进行分片和重组，这些操作只能由源端和目的端完成。如果路由器收到的 <span style="border-bottom:1px dotted currentColor" data-gap="455-2">IPv6</span> 数据报太大，无法通过出链路转发，路由器就直接丢弃该数据报，并向发送方回送一条“分组过大”的 ICMP 差错报文（见 [第 5.6 节](net-5-6.md)）。发送方随后可以使用较小的 IP 数据报重新发送数据。分片与重组是很耗时的操作，将这一功能从路由器中移除，完全交由端系统负责，大大加快了网络内部的 IP 转发速度。

<a id="b105"></a>

- 首部检验和。由于因特网的传输层协议（如 TCP 和 UDP）和链路层协议（如以太网）都会计算检验和，IP 的设计者大概认为，网络层的这一功能已经足够多余，可以去掉了。这里同样是出于快速处理 IP 分组这一核心考虑。回想 [第 4.3.1 节](net-4-3.md#b2) 中对 <span style="border-bottom:1px dotted currentColor" data-gap="455-3">IPv4</span> 的讨论，由于 <span style="border-bottom:1px dotted currentColor" data-gap="455-4">IPv4</span> 首部包含 TTL 字段（类似于 <span style="border-bottom:1px dotted currentColor" data-gap="455-5">IPv6</span> 中的跳数限制字段），每经过一台路由器都需要重新计算 <span style="border-bottom:1px dotted currentColor" data-gap="455-6">IPv4</span> 的首部检验和。与分片和重组一样，这在 <span style="border-bottom:1px dotted currentColor" data-gap="455-7">IPv4</span> 中也是一项代价高昂的操作。

<a id="b106"></a>

- 选项。选项字段已不再是标准 IP 首部的一部分。不过，它并没有消失，而是成为 <span style="border-bottom:1px dotted currentColor" data-gap="455-8">IPv6</span> 首部所指向的下一个首部的可能取值之一。也就是说，正如 TCP 或 UDP 的协议首部可以是 IP 分组中的下一个首部一样，选项字段也可以充当下一个首部。移除选项字段后，IP 首部的长度固定为 <span style="border-bottom:1px dotted currentColor" data-gap="455-9">40 字节</span>。

<a id="b107"></a>

### 从 IPv4 过渡到 IPv6

<a id="b108"></a>

了解了 <span style="border-bottom:1px dotted currentColor" data-gap="455-10">IPv6</span> 的技术细节后，我们来考虑一个非常实际的问题。目前以 <span style="border-bottom:1px dotted currentColor" data-gap="455-11">IPv4</span> 为基础的公共因特网将如何过渡到 <span style="border-bottom:1px dotted currentColor" data-gap="455-12">IPv6</span> 呢？难点在于，虽然可以让新开发的支持 <span style="border-bottom:1px dotted currentColor" data-gap="455-13">IPv6</span> 的系统向后兼容，即能够发送、路由和接收 <span style="border-bottom:1px dotted currentColor" data-gap="456-1">IPv4</span> 数据报，但已经部署的支持 <span style="border-bottom:1px dotted currentColor" data-gap="456-2">IPv4</span> 的系统却无法处理 <span style="border-bottom:1px dotted currentColor" data-gap="456-3">IPv6</span> 数据报。人们可以采用几种不同的方案 \[Huston 2011b, RFC 4213\]。

<a id="b109"></a>

一种方案是宣布一个统一切换日，指定某一天的某一时刻，让因特网上的所有机器都关机，从 <span style="border-bottom:1px dotted currentColor" data-gap="456-4">IPv4</span> 升级到 <span style="border-bottom:1px dotted currentColor" data-gap="456-5">IPv6</span>。上一次重大的技术过渡（从使用 NCP 改为使用 TCP 提供可靠传输服务）发生在将近 40 年前。即使在那时 \[RFC 801\]，因特网规模还很小，仍由少数几位“高手”管理，人们就已经意识到，这种统一切换日的做法行不通。今天，要让数十亿台设备在同一天统一切换就更难以想象了。

<a id="b110"></a>

实践中采用最广泛的向 <span style="border-bottom:1px dotted currentColor" data-gap="456-6">IPv6</span> 过渡的方法用到了隧道技术 \[RFC 4213\]。隧道是一个重要概念，除了向 <span style="border-bottom:1px dotted currentColor" data-gap="456-7">IPv6</span> 过渡外，还用于许多其他场合，例如我们将在 [第 7 章](net-7.md) 中介绍的全 IP 蜂窝网络就广泛使用了这种技术。隧道技术的基本思路如下。假设两个 <span style="border-bottom:1px dotted currentColor" data-gap="456-8">IPv6</span> 结点（在本例中为 [图 4.27](net-4-3.md#b112) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="456-9">B</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="456-10">E</span>）想使用 <span style="border-bottom:1px dotted currentColor" data-gap="456-11">IPv6</span> 数据报互操作，但两者之间是通过若干台 <span style="border-bottom:1px dotted currentColor" data-gap="456-12">IPv4</span> 路由器连接的。如 [图 4.27](net-4-3.md#b112) 所示，我们把两台 <span style="border-bottom:1px dotted currentColor" data-gap="456-14">IPv6</span> 路由器之间的这一组 <span style="border-bottom:1px dotted currentColor" data-gap="456-13">IPv4</span> 路由器称为隧道。使用隧道技术时，隧道发送端的 <span style="border-bottom:1px dotted currentColor" data-gap="456-15">IPv6</span> 结点（本例中为 <span style="border-bottom:1px dotted currentColor" data-gap="456-16">B</span>）将整个 <span style="border-bottom:1px dotted currentColor" data-gap="456-17">IPv6</span> 数据报放入一个 <span style="border-bottom:1px dotted currentColor" data-gap="456-18">IPv4</span> 数据报的数据（有效载荷）字段中。随后，将这个 <span style="border-bottom:1px dotted currentColor" data-gap="456-19">IPv4</span> 数据报的目的地址设为隧道接收端的 <span style="border-bottom:1px dotted currentColor" data-gap="456-20">IPv6</span> 结点（本例中为 <span style="border-bottom:1px dotted currentColor" data-gap="456-21">E</span>）的地址，并将它发给隧道中的第一个结点（本例中为 <span style="border-bottom:1px dotted currentColor" data-gap="456-22">C</span>）。隧道中间的各台 <span style="border-bottom:1px dotted currentColor" data-gap="456-23">IPv4</span> 路由器像处理其他任何数据报一样，在它们之间为这个 <span style="border-bottom:1px dotted currentColor" data-gap="456-24">IPv4</span> 数据报选择路由，丝毫没有察觉这个 <span style="border-bottom:1px dotted currentColor" data-gap="456-25">IPv4</span> 数据报中还装着一个完整的 <span style="border-bottom:1px dotted currentColor" data-gap="456-26">IPv6</span> 数据报。 隧道接收端的 <span style="border-bottom:1px dotted currentColor" data-gap="456-27">IPv6</span> 结点最终收到这个 <span style="border-bottom:1px dotted currentColor" data-gap="456-28">IPv4</span> 数据报（它正是这个 <span style="border-bottom:1px dotted currentColor" data-gap="456-29">IPv4</span> 数据报的目的地！）。该结点判定这个 <span style="border-bottom:1px dotted currentColor" data-gap="456-30">IPv4</span> 数据报中包含一个 <span style="border-bottom:1px dotted currentColor" data-gap="456-31">IPv6</span> 数据报（因为它看到 <span style="border-bottom:1px dotted currentColor" data-gap="456-32">IPv4</span> 数据报中的协议号字段为 <span style="border-bottom:1px dotted currentColor" data-gap="456-33">41</span> \[RFC 4213\]，表明 <span style="border-bottom:1px dotted currentColor" data-gap="456-34">IPv4</span> 的有效载荷是一个 <span style="border-bottom:1px dotted currentColor" data-gap="456-35">IPv6</span> 数据报），于是取出 <span style="border-bottom:1px dotted currentColor" data-gap="456-36">IPv6</span> 数据报，再为这个 <span style="border-bottom:1px dotted currentColor" data-gap="456-37">IPv6</span> 数据报选择路由，处理方式与从直接相连的 <span style="border-bottom:1px dotted currentColor" data-gap="456-39">IPv6</span> 邻居那里收到这个 <span style="border-bottom:1px dotted currentColor" data-gap="456-38">IPv6</span> 数据报时完全相同。

<a id="b112"></a>

![图 4.27 · 隧道技术 — 从 A 到 F 的 IPv6 数据报在 B 到 E 之间封装进 IPv4 数据报。物理路径上，C 和 D 只处理外层 IPv4 首部。](../../assets/net/drawings/fig-4-27-zh.svg)

<a id="b111"></a>

[图 4.27](net-4-3.md#b112)： 隧道技术

<a id="b113"></a>

在本节结束时，我们要指出，虽然 <span style="border-bottom:1px dotted currentColor" data-gap="457-1">IPv6</span> 的普及起步缓慢 \[Lawton 2001; Huston 2008b\]，但势头正在增强。\[NIST IPv6 2025\] 调查了近 <span data-gap="457-2">[…]</span> 个美国政府域名，发现约有 <span data-gap="457-3">[…]</span>% 的邮件、Web 和 DNS 服务配置为支持 <span style="border-bottom:1px dotted currentColor" data-gap="457-4">IPv6</span>。在客户端方面，Google 报告称，访问 Google 服务的客户端中有近 <span data-gap="457-5">[…]</span>% 使用 <span style="border-bottom:1px dotted currentColor" data-gap="457-6">IPv6</span> \[Google IPv6 2025\]。2022 年，Akamai 根据发往其 CDN 的请求中访问 <span data-gap="457-11">[…]</span> 双栈内容的请求所占的比例指出，在全球排名前 <span data-gap="457-10">[…]</span> 的经济体中，有 <span data-gap="457-9">[…]</span> 个经济体的终端用户采用率约为 <span data-gap="457-7">[…]</span>% 至 <span data-gap="457-8">[…]</span>% \[Nygren 2022\]。对照一下早期的数据，便能看出这些数字的增长幅度。2012 年，Google 报告的 <span style="border-bottom:1px dotted currentColor" data-gap="457-12">IPv6</span> 采用率只有 <span data-gap="457-13">[…]</span>%。支持 IP 的电话和其他便携式设备等的迅速普及，也进一步推动了 <span style="border-bottom:1px dotted currentColor" data-gap="457-14">IPv6</span> 更广泛的部署。

<a id="b114"></a>

从 <span style="border-bottom:1px dotted currentColor" data-gap="457-15">IPv6</span> 的经历中，我们可以得到一个重要的教训，即改变网络层协议极其困难。自 20 世纪 90 年代初以来，许多新的网络层协议都曾被大力宣传为因特网的下一场重大革命，但到目前为止，其中大多数协议的普及程度依然有限。这些协议包括 <span style="border-bottom:1px dotted currentColor" data-gap="458-1">IPv6</span>、多播协议和资源预留协议。关于后两类协议的讨论，可在本书的在线补充材料中找到。的确，将新协议引入网络层就像给房子换地基，要想不把整座房子拆掉，或者至少不让住户暂时搬走，就很难办到。另一方面，因特网上新应用层协议的部署却十分迅速。典型例子当然有万维网、即时通信、流媒体、视频会议、分布式游戏和各种形式的社交媒体。引入新的应用层协议就像给房子刷一层新漆，做起来相对容易，如果选的颜色好看，周围的邻居还会跟着效仿。 总之，我们当然可以预期因特网的网络层将来会发生变化，但这些变化的速度很可能远远慢于应用层的变化。
