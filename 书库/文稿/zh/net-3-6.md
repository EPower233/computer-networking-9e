# 3.6 拥塞控制原理

原版第 340–352 页 · [English](../en/net-3-6.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。点线内容是按同册文字或图表校补的读法。 [在阅读版中核对依据](../../../双语书架.html#read/net-3-6)

[参校 · 中文第 8 版 · 3.6 拥塞控制原理](../../references/net.pdf#page=186)

<a id="b0"></a>

在前几节中，我们考察了发生丢包时如何提供可靠数据传输服务，既讨论了一般原理，也介绍了 TCP 所采用的具体机制。我们先前提到，实际中这类丢包通常是由于网络拥塞导致路由器缓冲区溢出造成的。因此，重传分组只能缓解网络拥塞的一个症状（某个传输层报文段丢失），却无法消除拥塞的根源，即过多的源试图以过高的速率发送数据。要从根源上治理网络拥塞，需要有相应的机制，在网络拥塞时限制发送方的速率。

<a id="b1"></a>

本节从一般情形出发考察拥塞控制问题，力求理解拥塞为什么有害，网络拥塞如何反映在上层应用获得的性能上，以及有哪些方法可以避免或应对网络拥塞。和可靠数据传输一样，拥塞控制在我们列出的网络领域“十大”重要基本问题中也名列前茅，因此值得从更一般的角度加以研究。下一节将详细研究 TCP 的拥塞控制算法。

<a id="b2"></a>

## 3.6.1 拥塞的成因与代价

<a id="b3"></a>

我们先考察 3 种逐渐复杂的拥塞情形，以此开始对拥塞控制的一般性研究。对于每种情形，我们都要看看拥塞究竟为什么会发生，以及拥塞会带来哪些代价（体现在资源未得到充分利用和端系统获得的性能不佳这两个方面）。我们暂时不把重点放在如何应对或避免拥塞上，先来弄清一个更简单的问题，即随着主机提高发送速率，网络逐渐陷入拥塞，会发生什么情况。

<a id="b4"></a>

### 情形一——两个发送方和一台缓冲区无限大的路由器

<a id="b5"></a>

我们先考虑可能是最简单的一种拥塞情形。如 [图 3.41](net-3-6.md#b7) 所示，两台主机 A 和 B 各有一条连接，这两条连接在从源到目的地的途中共享一跳。

<a id="b7"></a>

![Figure 3.41: Congestion scenario 1: Two connections sharing a single hop with infinite buffers](../../assets/net/pdf9704.jpg)

<a id="b6"></a>

[图 3.41](net-3-6.md#b7)： 拥塞情形 1：两条连接共享一跳，缓冲区无限大

<a id="b8"></a>

假设主机 A 中的应用以平均速率 <span data-gap="341-1">[…]</span> 向连接发送数据（例如，通过套接字将数据交给传输层协议）。这些都是原始数据，也就是说，每个数据单元都只送入套接字一次。底层的传输层协议十分简单，只封装并发送数据，不执行差错恢复（如重传）、流量控制或拥塞控制。如果忽略添加传输层和更低各层首部信息带来的额外开销，那么在第一种情形中，主机 A 向路由器注入流量的速率就是 <span data-gap="341-2">[…]</span>。主机 B 的工作方式类似，为简单起见，假设它也以速率 <span data-gap="341-3">[…]</span> 发送数据。来自主机 A 和 B 的分组经由一台路由器，通过一条容量为 <span style="border-bottom:1px dotted currentColor" data-gap="342-1"><em>R</em></span> 的共享出链路。路由器配有缓冲区，能在分组到达速率超过出链路容量时存储到达的分组。在第一种情形中，我们假设路由器的缓冲区空间无限大。

> [中文第 8 版第 187 页](../../references/net.pdf#page=187)　旧版用 λ\_in 表示每个应用平均每秒送出的字节数。在忽略首部开销、没有重传的第一种情形下，每台主机向路由器输入流量的速率也是 λ\_in。

<a id="b9"></a>

[图 3.42](net-3-6.md#b11) 绘出了第一种情形下主机 A 的连接性能。左图给出每条连接的吞吐量（接收方每秒收到的字节数）与该连接发送速率的关系。当发送速率介于 <span style="border-bottom:1px dotted currentColor" data-gap="342-2">0</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="342-3"><em>R</em>/2</span> 之间时，接收方的吞吐量等于发送方的发送速率，发送方发出的所有数据都会在有限的时延后被接收方收到。然而，当发送速率超过 <span style="border-bottom:1px dotted currentColor" data-gap="342-4"><em>R</em>/2</span> 时，吞吐量只有 <span style="border-bottom:1px dotted currentColor" data-gap="342-5"><em>R</em>/2</span>。这个吞吐量上限是两条连接共享链路容量的结果。链路根本无法以超过 <span style="border-bottom:1px dotted currentColor" data-gap="342-6"><em>R</em>/2</span> 的稳态速率向一个接收方交付分组。无论主机 A 和 B 把发送速率设得多高，它们各自得到的吞吐量都不可能超过 <span style="border-bottom:1px dotted currentColor" data-gap="342-7"><em>R</em>/2</span>。

<a id="b11"></a>

![Figure 3.42: Congestion scenario 1: Throughput and delay as a function of host sending rate](../../assets/net/pdf9741.jpg)

<a id="b10"></a>

[图 3.42](net-3-6.md#b11)： 拥塞情形 1：吞吐量和时延随主机发送速率的变化

<a id="b12"></a>

每条连接的吞吐量达到 <span style="border-bottom:1px dotted currentColor" data-gap="342-8"><em>R</em>/2</span>，看起来或许是件好事，因为链路得到了充分利用，都用来向目的地交付分组。然而，[图 3.42](net-3-6.md#b11) 的右图展示了在接近链路容量的速率下运行的后果。当发送速率（从左侧）趋近 <span style="border-bottom:1px dotted currentColor" data-gap="342-9"><em>R</em>/2</span> 时，平均时延越来越大。当发送速率超过 <span style="border-bottom:1px dotted currentColor" data-gap="342-10"><em>R</em>/2</span> 时，路由器中排队的平均分组数没有上界，源与目的地之间的平均时延也变得无穷大（假设各条连接以这样的发送速率无限期地运行，并且有无限大的缓冲区可供使用）。因此，总吞吐量接近 <span style="border-bottom:1px dotted currentColor" data-gap="343-1"><em>R</em></span> 的运行状态从吞吐量角度看也许很理想，从时延角度看却远非如此。即使在这种极为理想化的情形下，我们也已经发现了网络拥塞的一项代价，即当分组到达速率接近链路容量时，就会出现很大的排队时延。

<a id="b13"></a>

### 情形二——两个发送方和一台缓冲区有限的路由器

<a id="b14"></a>

现在，我们从以下两个方面稍微修改一下情形 <span style="border-bottom:1px dotted currentColor" data-gap="343-2">1</span>（见 [图 3.43](net-3-6.md#b16)）。首先，假设路由器的缓冲区容量有限。这一符合实际情况的假设带来的一个后果是，分组到达时如果缓冲区已满，分组就会被丢弃。其次，假设每条连接都是可靠的。如果包含传输层报文段的分组在路由器处被丢弃，发送方最终会重传它。由于分组可能重传，我们现在使用“发送速率”一词时必须更加谨慎。具体来说，仍用 <span style="border-bottom:1px dotted currentColor" data-gap="343-3"><em>λ</em><sub>in</sub></span> 表示应用向套接字发送原始数据的速率。传输层向网络发送报文段（包含原始数据和重传数据）的速率用 <span data-gap="343-4">[…]</span> 表示。<span data-gap="343-5">[…]</span> 有时称为提供给网络的负载。

> [中文第 8 版第 188 页](../../references/net.pdf#page=188)　旧版用 λ\_in 表示原始数据的发送速率，λ′\_in 表示计入重传后的总发送速率。后者才是网络实际承担的负载。

<a id="b16"></a>

![Figure 3.43: Scenario 2: Two hosts (with retransmissions) and a router with finite buffers](../../assets/net/pdf9784.jpg)

<a id="b15"></a>

[图 3.43](net-3-6.md#b16)： 情形 2：两台主机（有重传）和一台缓冲区有限的路由器

<a id="b17"></a>

情形 <span style="border-bottom:1px dotted currentColor" data-gap="344-1">2</span> 下的性能现在将很大程度上取决于如何执行重传。先考虑一种不切实际的情况，假设主机 A 有某种办法（像变魔术一样！）判断路由器中是否有空闲缓冲区，从而只在有空闲缓冲区时才发送分组。这样就不会发生丢包，<span data-gap="344-2">[…]</span> 将等于 <span data-gap="344-3">[…]</span>，连接的吞吐量将等于 <span data-gap="344-4">[…]</span>。[图 3.44](net-3-6.md#b19)(a) 展示了这种情况。从吞吐量的角度看，性能十分理想，发出去的数据全都收到了。注意，在这种情形下，主机的平均发送速率不可能超过 <span style="border-bottom:1px dotted currentColor" data-gap="344-5"><em>R</em>/2</span>，因为我们假定绝不会发生丢包。

> [中文第 8 版第 189 页](../../references/net.pdf#page=189)　旧版在无丢包的理想情形下给出 λ′\_in = λ\_in，接收端的吞吐量也等于 λ\_in。

<a id="b19"></a>

![Figure 3.44: Scenario 2 performance with finite buffers](../../assets/net/pdf9803.jpg)

<a id="b18"></a>

[图 3.44](net-3-6.md#b19)： 缓冲区有限时情形 2 下的性能

<a id="b20"></a>

接着考虑一种稍微现实些的情况，假设发送方只有在确知分组丢失时才重传。（这个假设还是有些牵强。不过，发送主机有可能把超时间隔设得足够长，以至于几乎可以断定没有得到确认的分组已经丢失。）这种情况下的性能可能与[图 3.44](net-3-6.md#b19)(b) 所示的相似。为了理解这里发生了什么，考虑提供的负载 <span style="border-bottom:1px dotted currentColor" data-gap="344-6"><em>λ</em>′<sub>in</sub></span>（原始数据的发送速率加上重传速率）等于 <span style="border-bottom:1px dotted currentColor" data-gap="344-7"><em>R</em>/2</span> 的情况。由[图 3.44](net-3-6.md#b19)(b) 可知，在这一负载下，数据交付到接收方应用的速率为 <span style="border-bottom:1px dotted currentColor" data-gap="344-8"><em>R</em>/3</span>。因此，每传输 <span data-gap="344-9">[…]</span> 个单位的数据，平均有 <span data-gap="344-10">[…]</span> 个单位是原始数据，<span data-gap="344-11">[…]</span> 个单位是重传数据。这里我们又看到网络拥塞的一项代价，即发送方必须进行重传，以弥补因缓冲区溢出而被丢弃（丢失）的分组。

> [中文第 8 版第 189 页](../../references/net.pdf#page=189)　旧版的示例曲线在总发送速率为 R/2 时给出 R/3 的有效吞吐量，两者相差的约 0.166R 用于重传。

<a id="b21"></a>

最后，考虑发送方可能过早超时的情况。这时，发送方会重传一个只是在队列中耽搁了、还没有丢失的分组。这样，原始数据分组和重传分组就有可能都到达接收方。当然，接收方只需要这个分组的一个副本，因此会丢弃重传分组。这种情况下，由于接收方已经收到原始分组，路由器为转发它的重传副本所做的工作就白费了。路由器本来可以更有效地利用这部分链路传输容量去发送另一个分组。这里又出现了网络拥塞的一项代价。面对较长的时延，发送方可能做出不必要的重传，使路由器把链路带宽用在转发多余的分组副本上。[图 3.44](net-3-6.md#b19)(c) 给出了假定路由器平均把每个分组转发两次时，吞吐量与所提供负载之间的关系。由于每个分组都转发两次，当所提供的负载趋近 <span style="border-bottom:1px dotted currentColor" data-gap="345-2"><em>R</em>/2</span> 时，吞吐量将渐近于 <span style="border-bottom:1px dotted currentColor" data-gap="345-1"><em>R</em>/4</span>。

<a id="b22"></a>

### 情形三——四个发送方、缓冲区有限的路由器与多跳路径

<a id="b23"></a>

在最后一种拥塞情形中，四台主机分别沿各自的两跳路径传输分组，这些路径彼此有重叠，如 [图 3.45](net-3-6.md#b25) 所示。我们仍然假设每台主机都使用超时重传机制来实现可靠数据传输服务，所有主机的 <span data-gap="345-3">[…]</span> 值都相同，所有路由器链路的容量均为 <span data-gap="345-4">[…]</span>。

> [中文第 8 版第 189 页](../../references/net.pdf#page=189)　旧版假设四台主机发送原始数据的速率同为 λ\_in，各路由器链路的容量同为每秒 R 字节。

<a id="b25"></a>

![Figure 3.45: Four senders, routers with finite buffers, and multihop paths](../../assets/net/pdf9841.jpg)

<a id="b24"></a>

[图 3.45](net-3-6.md#b25)： 四个发送方、配有有限缓冲区的路由器以及多跳路径

<a id="b26"></a>

我们来考虑从主机 A 到主机 C、经过路由器 <span style="border-bottom:1px dotted currentColor" data-gap="346-1">R1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="346-2">R2</span> 的连接。A–C 连接与 D–B 连接共享路由器 <span style="border-bottom:1px dotted currentColor" data-gap="346-3">R1</span>，与 B–D 连接共享路由器 <span style="border-bottom:1px dotted currentColor" data-gap="346-4">R2</span>。当 <span data-gap="346-5">[…]</span> 的值极小时，缓冲区很少溢出（与拥塞情形 <span style="border-bottom:1px dotted currentColor" data-gap="346-6">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="346-7">2</span> 一样），吞吐量近似等于所提供的负载。<span data-gap="346-8">[…]</span> 的值稍微大一些时，相应的吞吐量也会大一些，因为有更多原始数据被送入网络并交付到目的地，而缓冲区仍很少溢出。因此，当 <span data-gap="346-9">[…]</span> 较小时，增大 <span data-gap="346-10">[…]</span> 会使 <span style="border-bottom:1px dotted currentColor" data-gap="346-11"><em>λ</em><sub>out</sub></span> 增大。

<a id="b27"></a>

考虑了流量极小的情况后，我们接着来考察 <span data-gap="346-12">[…]</span>（因而 <span data-gap="346-13">[…]</span> 也一样）极大的情况。考虑路由器 <span style="border-bottom:1px dotted currentColor" data-gap="346-14">R2</span>。到达路由器 <span style="border-bottom:1px dotted currentColor" data-gap="346-15">R2</span> 的 A–C 流量（由 <span style="border-bottom:1px dotted currentColor" data-gap="346-17">R1</span> 转发后到达 <span style="border-bottom:1px dotted currentColor" data-gap="346-16">R2</span>），无论 <span data-gap="346-22">[…]</span> 的值多大，在 <span style="border-bottom:1px dotted currentColor" data-gap="346-18">R2</span> 处的到达速率都不会超过 <span data-gap="346-19">[…]</span>，即从 <span style="border-bottom:1px dotted currentColor" data-gap="346-20">R1</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="346-21">R2</span> 的链路容量。如果所有连接（包括 B–D 连接）的 <span data-gap="346-23">[…]</span> 都极大，那么 B–D 流量在 <span style="border-bottom:1px dotted currentColor" data-gap="346-24">R2</span> 处的到达速率就可能远大于 A–C 流量的到达速率。由于 A–C 流量和 B–D 流量必须在路由器 <span style="border-bottom:1px dotted currentColor" data-gap="346-25">R2</span> 处争用有限的缓冲空间，随着 B–D 提供的负载越来越大，成功通过 <span style="border-bottom:1px dotted currentColor" data-gap="346-26">R2</span> 的 A–C 流量（即没有因缓冲区溢出而丢失的流量）就越来越小。极端情况下，当所提供的负载趋于无穷大时，<span style="border-bottom:1px dotted currentColor" data-gap="346-27">R2</span> 的一个缓冲区刚一空出来就会立即被一个 B–D 分组占用，A–C 连接在 <span style="border-bottom:1px dotted currentColor" data-gap="346-28">R2</span> 处的吞吐量趋于零。这又意味着 A–C 的端到端吞吐量趋于 <span data-gap="346-29">[…]</span>。

> [中文第 8 版第 190 页](../../references/net.pdf#page=190)　旧版指出，即使源主机不断提高发送速率，A 到 C 的流量抵达 R2 的速率也不会超过 R1 到 R2 这条链路的容量 R。

<a id="b29"></a>

![Figure 3.46: Scenario 3 performance with finite buffers and multihop paths](../../assets/net/pdf9905.jpg)

<a id="b28"></a>

[图 3.46](net-3-6.md#b29)： 缓冲区有限、路径含多跳时情形 3 下的性能

<a id="b30"></a>

只要想想网络做了多少无用功，就不难理解为什么所提供的负载持续增加，吞吐量最终反而会下降。在上述大流量情形中，每当第二跳路由器丢弃一个分组，第一跳路由器把这个分组转发给第二跳路由器所做的工作就“白费”了。即便第一台路由器干脆丢掉这个分组，然后闲着不干活，网络的表现也会一样好（更准确地说，一样糟）。更重要的是，第一台路由器用于向第二台路由器转发这个分组的传输容量，本可以拿来传送别的分组，发挥大得多的作用。（例如，路由器在选择要发送的分组时，或许应该优先考虑那些已经经过若干台上游路由器的分组。）由此我们又看到了拥塞造成丢包的另一项代价。当一个分组在路径中途被丢弃时，沿途各条上游链路为了把分组转发到丢弃地点所耗费的传输容量，最终都浪费了。

<a id="b31"></a>

现在我们进一步了解了拥塞的代价。随着到达拥塞链路的分组速率接近链路容量，排队时延会增加（[图 3.42](net-3-6.md#b11)）。由于存在重传分组，应用之间的吞吐量会下降（[图 3.44](net-3-6.md#b19)）。此外还可能发生拥塞崩溃（[图 3.46](net-3-6.md#b29)）。显然，我们需要采用某种形式的拥塞控制。

<a id="b32"></a>

在考察解决拥塞控制问题的方法之前，我们先退一步，看看这些协议试图解决的根本问题。[图 3.47](net-3-6.md#b34)中有 <span style="border-bottom:1px dotted currentColor" data-gap="348-1"><em>N</em></span> 条传输层连接经过一条共享的瓶颈链路，该链路的最大传输速率为 <span data-gap="348-2">[…]</span>。一条连接的瓶颈链路是其端到端路径上满足如下条件的链路。如果流量经过这条链路的各个发送方缓慢提高发送速率，那么在每条相关连接的端到端路径上，这条链路都会最先因拥塞而丢包。通常，只有当一条链路处于拥塞状态时，我们才称它为瓶颈链路。一个常见的假设是，一条连接至多有一条瓶颈链路 \[Cardwell 2017; Kleinrock 2018\]。这一假设在理论和实践中通常都很合理 \[Hu 2024\]。从源到目的地的路径不同，连接的瓶颈链路也可能不同。

<a id="b34"></a>

![Figure 3.47: N connections sharing a bottleneck link of capacity R](../../assets/net/pdf9957.jpg)

<a id="b33"></a>

[图 3.47](net-3-6.md#b34)： <em>N</em> 条连接共享一条容量为 <em>R</em> 的瓶颈链路

<a id="b35"></a>

路径上的瓶颈链路在拥塞控制中起着重要作用。假设一条瓶颈链路处于拥塞状态，即到达瓶颈链路的流量速率已接近该链路的容量 <span style="border-bottom:1px dotted currentColor" data-gap="348-3"><em>R</em></span>。即使这 <span style="border-bottom:1px dotted currentColor" data-gap="348-4"><em>N</em></span> 条连接提高发送速率，瓶颈链路也无法再为它们提供额外的吞吐量，因为链路已经拥塞，在这种状态下它始终忙于传输流量。因此，经过这条瓶颈链路的 <span style="border-bottom:1px dotted currentColor" data-gap="348-5"><em>N</em></span> 条连接所能获得的端到端总吞吐量，将由瓶颈链路的传输速率 <span style="border-bottom:1px dotted currentColor" data-gap="348-6"><em>R</em></span> 决定。如果这 <span style="border-bottom:1px dotted currentColor" data-gap="348-7"><em>N</em></span> 条连接公平地共享链路容量（见 [第 7.3.4 节](net-7-3.md#b159)），每条连接的吞吐量就为 <span style="border-bottom:1px dotted currentColor" data-gap="349-1"><em>R</em>/<em>N</em></span>。打个比方也许能让这一点更直观。把 [图 3.47](net-3-6.md#b34) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="349-2"><em>N</em></span> 条连接想象成多根水管，它们都接到一根共用水管上，这根共用水管的最大出水流量为 <span style="border-bottom:1px dotted currentColor" data-gap="349-3"><em>R</em></span> 升/秒。共用水管流出的水随后平均分给从它分出的 <span style="border-bottom:1px dotted currentColor" data-gap="349-4"><em>N</em></span> 根水管，分别流向 <span style="border-bottom:1px dotted currentColor" data-gap="349-5"><em>N</em></span> 个目的地。 根据经验我们知道，即使 <span style="border-bottom:1px dotted currentColor" data-gap="349-6"><em>N</em></span> 条连接的总进水流量超过 <span style="border-bottom:1px dotted currentColor" data-gap="349-7"><em>R</em></span> 升/秒，共用水管每秒的出水量仍无法超过其最大流量 <span style="border-bottom:1px dotted currentColor" data-gap="349-8"><em>R</em></span> 升，因此任何一条端到端水管路径的流量都不可能超过 <span data-gap="349-9">[…]</span> 升/秒。

> 校注　原页引作第 7.3.4 节。讨论瓶颈链路公平共享的是第 3.7.4 节“公平性”（第 371 页）。

<a id="b36"></a>

带着这一认识回到计算机网络领域，我们可以看出，拥塞控制的目标应该是让 [图 3.47](net-3-6.md#b34) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="349-10"><em>N</em></span> 条连接调整各自的传输层发送速率，使总发送速率接近但不超过瓶颈链路的容量。如果总发送速率低于这个理想速率，有时即使发送方还有数据要发送，链路也会闲置。如果总发送速率高于这个理想速率，就会招致我们刚才研究过的链路拥塞的种种不良后果。

<a id="b37"></a>

于是，我们马上就会想到两个根本问题。

<a id="b38"></a>

- 一条连接如何知道从源到目的地的路径上有链路发生了拥塞，也就是存在一条瓶颈链路呢？我们将在 [第 7.6.2 节](net-7-6.md#b17) 中讨论这个问题。

> 校注　原页引作第 7.6.2 节，该节讨论卫星网络。关于连接如何获知拥塞，参见本页下方第 3.6.2 节。

<a id="b39"></a>

- 各条连接如何分别调节自己的发送速率，使总发送速率接近但不超过所在路径上瓶颈链路的容量呢？我们将在 [第 7.3 节](net-7-3.md) 中看到不同版本的 TCP 拥塞控制如何解决这个问题。

> 校注　原页引作第 7.3 节。本题问的是不同 TCP 拥塞控制算法如何调节发送速率，可对照第 3.7 节（第 353 页）。

<a id="b40"></a>

## 3.6.2 端到端拥塞控制与网络辅助的拥塞控制

<a id="b41"></a>

在 [第 3.7 节](net-3-7.md) 中，我们将非常详细地考察 TCP 进行拥塞控制的具体方法。这里先区分实践中采用的两大类拥塞控制方法，并讨论体现这些方法的具体网络体系结构和拥塞控制协议。

<a id="b42"></a>

从最宏观的层面看，我们可以根据网络层是否为传输层进行拥塞控制提供显式协助，来区分不同的拥塞控制方法。

<a id="b43"></a>

端到端拥塞控制。采用端到端拥塞控制方法时，网络层不为传输层进行拥塞控制提供任何显式支持。甚至连网络中是否存在拥塞，都得由端系统仅根据观察到的网络行为（例如丢包和时延）来推断。我们很快就会在[第 3.7.1 节](net-3-7.md#b1)和[第 3.7.2 节](net-3-7.md#b37)看到，TCP 采用的就是这种端到端拥塞控制方法，因为 IP 层无须向主机反馈网络拥塞情况。我们将考察 TCP 的几个不同“版本”。在某些版本中，TCP 把报文段丢失（由超时或收到三个重复确认表明）视为网络拥塞的迹象，并相应地减小窗口。我们还会看到，另一些版本的 TCP 则利用测得的连接往返时延和（或）吞吐量来确定发送速率。

<a id="b44"></a>

- 网络辅助的拥塞控制。采用网络辅助的拥塞控制时，路由器向发送方、接收方或双方明确反馈网络的拥塞状况。这种反馈可以简单到只用一个比特指示某条链路发生拥塞，早期的 IBM SNA \[Schwartz 1982\]、DEC DECnet \[Jain 1989; Ramakrishnan 1990\] 和 ATM \[Black 1995\] 网络体系结构都采用过这种办法。也可以提供更精细的反馈。例如，在 ATM 的可用比特率（ABR）拥塞控制中，路由器会把自己在某条出链路上所能支持的最大主机发送速率通知发送方。如上所述，因特网默认使用的 IP 和 TCP 版本采取端到端的拥塞控制方法。不过，我们将在 [第 3.7.3 节](net-3-7.md#b69) 中看到，近些年来，IP 和 TCP 也可以选择实现网络辅助的拥塞控制。

<a id="b45"></a>

采用网络辅助的拥塞控制时，网络通常通过 [图 3.48](net-3-6.md#b47) 所示的两种途径之一将拥塞信息反馈给发送方。网络路由器可以直接向发送方发出反馈。这类通知通常采用阻塞分组的形式（意思就是“我这里拥塞了！”）。第二种也是更常见的通知方式是，路由器在从发送方流向接收方的分组中，标记或更新某个字段来指示拥塞。接收方收到带标记的分组后，再将拥塞指示通知发送方。后一种通知方式需要一个完整的往返时间。

<a id="b47"></a>

![Figure 3.48: Two feedback pathways for network-indicated congestion information](../../assets/net/pdf10060.jpg)

<a id="b46"></a>

[图 3.48](net-3-6.md#b47)： 网络指示的拥塞信息的两条反馈途径
