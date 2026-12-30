# 7.3 无线接入网

原版第 712–758 页 · [English](../en/net-7-3.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-7-3.html)

参校 · 中文第 8 版第 375 页 · 7.3 802.11 无线局域网

<a id="b0"></a>

本节将介绍无线接入网的基本原理与实践，包括 <span style="border-bottom:1px dotted currentColor" data-gap="712-1">802.11</span> WiFi 无线局域网和 <span style="border-bottom:1px dotted currentColor" data-gap="712-2">4/5G</span> 无线电接入网。刚刚学习的无线电信道、调制与编码都属于物理层的内容。本节要学习的接入网原理和实践则属于链路层的内容，建立在这些物理层知识的基础上。

<a id="b1"></a>

我们先在 [第 7.3.1 节](net-7-3.md#b2) 中研究接入网内的众多设备和基站如何共享无线电信道。由于我们已在 [第 6.3 节](net-6-3.md) 中学过多路访问问题，这里将重点考察如何针对无线信道，专门运用在那里学过的基本技术（FDM、TDM 和随机接入）。有了这些共同的基础知识，再加上 [第 7.2 节](net-7-2.md) 中打下的基础，我们就可以在[第 7.3.2 节](net-7-3.md#b46)和[第 7.3.3 节](net-7-3.md#b98)中分别学习两种主要的无线接入网，即 <span style="border-bottom:1px dotted currentColor" data-gap="712-3">802.11</span> WiFi 无线局域网和 <span style="border-bottom:1px dotted currentColor" data-gap="712-4">4/5G</span> 无线电接入网。接着，我们将转向与无线接入网有关的几个更专门的主题。在 [第 7.3.4 节](net-7-3.md#b159) 中，我们将了解无线设备如何发现无线接入网的存在，以及加入这类网络时最初要执行哪些步骤。在 [第 7.3.5 节](net-7-3.md#b179) 中，我们将深入探讨信道共享，研究带宽分配以及如何调度帧在上行和下行信道上的传输。[第 7.3.6 节](net-7-3.md#b210) 介绍无线网络设备的能耗问题。

<a id="b2"></a>

## 7.3.1 共享无线信道

<a id="b3"></a>

在 [第 6.3 节](net-6-3.md) 中，我们学过共享多路访问信道的几种方法。

<a id="b4"></a>

- 信道划分技术，包括时分多路复用（TDM）和频分多路复用（FDM）。

<a id="b5"></a>

- 随机接入协议，包括 Aloha 和载波侦听多路访问（CSMA）协议。

<a id="b6"></a>

- 轮流接入协议，包括轮询。

<a id="b7"></a>

这里假设你已经掌握了 [第 6.3 节](net-6-3.md) 的背景知识，因此不妨翻回那一节温习一下。我们将看到，要学习的无线网络体系结构中用到了所有这些技术！有时，它们的用法相当直接。但在另一些情况下，人们会专门针对无线网络的需要，把这些基本方法组合起来或加以扩展。本小节将介绍两种共享无线信道的具体方法。（i）正交频分多址（OFDMA），用于 <span style="border-bottom:1px dotted currentColor" data-gap="713-1">4G</span>、<span style="border-bottom:1px dotted currentColor" data-gap="713-2">5G</span> 和 WiFi-<span style="border-bottom:1px dotted currentColor" data-gap="713-3">6/7</span> 网络。（ii）带碰撞避免的载波侦听多路访问（CSMA/CA），用于各代 WiFi 网络。我们还将学习如何将物理无线电信道划分为上行和下行信道，用于链路层数据帧传输、信道测量、网络发现等。

<a id="b8"></a>

### FDM 与 OFDM 中的信道和子信道

<a id="b9"></a>

我们从 [图 7.18](net-7-3.md#b11) 开始讨论 OFDM。[图 7.18](net-7-3.md#b11)(a) 展示了一条理想化的单一宽带信道，其功率谱（见 [第 7.2 节](net-7-2.md)）均匀分布在所用的整个频谱范围内。由于单一宽带信道在实际中可能难以实现（例如，不同频率上可能存在不同的损伤），而且设备并不需要宽带信道的全部带宽，因此常把一个频段划分为多条带宽较小的窄带信道，如[图 7.18](net-7-3.md#b11)(b) 所示。[图 7.18](net-7-3.md#b11)(b) 用不同的颜色表示各条窄带信道。图中还画出了窄带信道之间的保护频带，即一小段不发送任何信号的频率范围，用来防止一条子信道上的传输干扰相邻子信道上的传输。

<a id="b11"></a>

![图 7.18 · 单一宽带信道、FDM 和 OFDM 的功率谱 — 三个子图用同一频率刻度。FDM 的 12 条子信道之间有 11 个保护频带。OFDM 的 12 条子信道频谱彼此重叠。](../../assets/net/drawings/fig-7-18-zh.svg)

<a id="b10"></a>

[图 7.18](net-7-3.md#b11)： 功率谱。（a）理想化的单一宽带信道（b）具有 12 条子信道的频分多路复用（FDM）（c）具有 12 条子信道的正交频分多路复用（OFDM）

<a id="b12"></a>

正交频分多路复用（OFDM）是一种调制 FDM 子信道载波信号的技术，使不同信道上相互重叠的信号彼此抵消，如[图 7.18](net-7-3.md#b11)(c) 所示。OFDM 无须设置保护频带，因而能更充分地利用可用的信道频谱。注意，[图 7.18](net-7-3.md#b11)(c) 中功率谱密度曲线下方的面积比[图 7.18](net-7-3.md#b11)(b) 中的大。也就是说，OFDM 的频谱效率高于设置了保护频带的 FDM。频谱是一种稀缺而昂贵的资源（见 [第 7.2.1 节](net-7-2.md#b1)），因此频谱效率非常重要！

<a id="b13"></a>

在 [第 7.4 节](net-7-4.md) 中，我们将看到 <span style="border-bottom:1px dotted currentColor" data-gap="714-1">4G/5G</span> 和 WiFi 网络具体如何规定各类信道和子信道的带宽。

> 校注　原页指向第 7.4 节。WiFi 的信道宽度见第 7.3.2 节图 7.23，蜂窝网的信道和子信道见第 7.3.3 节图 7.29。

> 另见　[第 7.3.2 节](net-7-3.md#b46) WiFi 的信道带宽 · [第 7.3.3 节](net-7-3.md#b98) 4G 和 5G 的信道与子信道带宽

<a id="b14"></a>

### 正交频分多址（OFDMA）

<a id="b15"></a>

正交频分多址（OFDMA）将频分多路复用和时分多路复用结合起来。[图 7.19](net-7-3.md#b17) 展示了如何把每条 OFDM 频率子信道划分成微时隙。OFDMA 资源元素（RE）是某个子信道频率上的单个微时隙。和[图 7.18](net-7-3.md#b11)(c) 一样，[图 7.19](net-7-3.md#b17) 中每个子信道频率都用不同的颜色表示，[图 7.19](net-7-3.md#b17) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="715-1">12</span> 种子信道颜色与 [图 7.18](net-7-3.md#b11) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="715-2">12</span> 种子信道颜色一一对应。RE 是 OFDMA 信道资源的最小单位，发射机在一个 RE 中恰好能发送一个符号（见 [第 7.2.2 节](net-7-2.md#b88)），在 [图 7.19](net-7-3.md#b17) 中用黑点表示。在 <span style="border-bottom:1px dotted currentColor" data-gap="715-3">4G/5G</span> 网络中，一个 RE 占用的子信道带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="715-4">15 kHz</span>，持续时间为 <span style="border-bottom:1px dotted currentColor" data-gap="715-5">66.7 μs</span>。在支持 OFDMA 的 WiFi 网络中，一个 RE 占用的子信道带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="715-6">78 kHz</span>，持续时间为 <span style="border-bottom:1px dotted currentColor" data-gap="715-7">12.8 μs</span>。

<a id="b17"></a>

![图 7.19 · 正交频分多址（OFDMA） — 横轴表示时间，纵轴表示频率。图中有 7 个微时隙和 12 条彩色子信道。](../../assets/net/drawings/fig-7-19-zh.svg)

<a id="b16"></a>

[图 7.19](net-7-3.md#b17)： 正交频分多址（OFDMA）结合了频分多路复用和时分多路复用

<a id="b18"></a>

虽然 RE 是 OFDMA 信道资源的最小单位，但 RE 本身并不单独使用。人们把频率和时间上相邻的 RE 组合起来，组内所有符号都采用相同的调制技术、以相同的功率传输。在 <span style="border-bottom:1px dotted currentColor" data-gap="715-8">4G/5G</span> 网络中，一组 RE 称为一个资源块（RB）。在 WiFi OFDM 网络中，一组 RE 称为一个资源单元（RU）。如 [第 7.3.5 节](net-7-3.md#b179) 所述，基站或无线设备把数据作为符号，在一个或多个 RB 或 RU 中传输。在 <span style="border-bottom:1px dotted currentColor" data-gap="715-9">4G</span> 网络中，如 [图 7.19](net-7-3.md#b17) 所示，一个 RB 包含 <span style="border-bottom:1px dotted currentColor" data-gap="715-10">84</span> 个符号，分布在 <span style="border-bottom:1px dotted currentColor" data-gap="715-11">7</span> 个微时隙（每个时长为 <span style="border-bottom:1px dotted currentColor" data-gap="715-12">66.7 μs</span>）和 <span style="border-bottom:1px dotted currentColor" data-gap="716-1">12</span> 条频率子信道（每条带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="716-2">15 kHz</span>）上。

<a id="b19"></a>

### 随机接入——ALOHA 与 CSMA/CA

<a id="b20"></a>

在 [第 6.3.2 节](net-6-3.md#b26) 中，我们了解到随机接入协议很简单（例如，无须集中为各发送结点分配帧发送时间），尤其适合信道负载较低的情况。我们还了解到，在 Aloha 中，结点只要有数据要发送，就使用信道的全部带宽直接发送。如果两个或更多发射机同时发送报文，重叠的传输就会发生“碰撞”，各份报文都无法在相应的目的地成功接收。要特别注意，碰撞体现为目的地（即接收端）收到的信号彼此重叠、相互干扰，判断碰撞要看接收端，不能看发送端或中间位置。随后，利用较高层次的重传机制从这种碰撞中恢复过来。Aloha 协议最初是 50 多年前为无线卫星网络开发的 \[Abramson 1972; Schwartz 2009\]。我们将看到，如今，卫星网络和物联网仍在使用这类协议，<span style="border-bottom:1px dotted currentColor" data-gap="716-3">4G/5G</span> 网络的某些控制平面功能中也实现了这类协议。

<a id="b21"></a>

### 带碰撞避免的载波侦听多路访问（CSMA/CA）

<a id="b22"></a>

带碰撞避免的载波侦听多路访问（CSMA/CA）是 WiFi 网络最初采用的信道接入方法（多年来也是唯一的方法）。如稍后的 [第 7.3.2 节](net-7-3.md#b46) 所述，较新的 WiFi 标准（从 <span style="border-bottom:1px dotted currentColor" data-gap="716-4">WiFi 6</span> 起）同时提供 CSMA/CA 和 OFDMA 两种信道接入技术。

<a id="b23"></a>

CSMA/CA 是一种载波侦听多路访问（CSMA）协议，和我们在 [第 6.3.2 节](net-6-3.md#b26) 中学过的一样，采用先侦听后发送的方式。不过，CSMA/CA 还有一些其他特性，用于应对无线环境特有的两个难题。

<a id="b24"></a>

- 隐藏终端问题。由于存在隐藏终端问题，当第二台“隐藏”的发射机也在向第一台发射机想要联系的目的地发送数据时，第一台发射机甚至可能听不到第二台发射机正在发送。

<a id="b25"></a>

- 无法检测碰撞。要检测碰撞，就必须能够同时发送（发射机自己的信号）和接收（以判断是否还有其他站点正在发送）。由于接收到的无线信号的强度通常远小于发送方自身发射的信号强度，无线发射机很难检测出其他信号与自己正在发射的信号发生了碰撞（即使碰撞就在自己的无线电收发器处发生），因而无法采用 CSMA/CD 的碰撞检测技术。由于 CSMA/CA 不使用碰撞检测，一旦站点开始发送一个帧，就会把整个帧发完。也就是说，一旦开了头，就没法回头了。不难想象，在碰撞频繁发生时，发送完整的帧（特别是长帧）会显著降低多路访问协议的性能。

<a id="b26"></a>

由于存在这两个难题，无线网络中目的地处的碰撞通常比有线网络中更常见。因此，CSMA/CA 设有显式的链路层确认机制。如 [图 7.20](net-7-3.md#b28) 所示，当目的站点正确收到一个帧时（例如，收到的帧通过了 CRC 比特差错检测），它会先等待一小段时间，称为短帧间间隔（SIFS），然后发回一个确认帧。如果发送站点在规定时间内没有收到确认，它就认为发生了差错，随后使用 CSMA/CA 协议接入信道，重传该帧。如果重传达到规定次数后仍未收到确认，发送站点就放弃重传并丢弃该帧。

<a id="b28"></a>

![图 7.20 · CSMA/CA 使用链路层确认 — 源站点等待 DIFS 后发送 DATA。目的站点收到完整数据帧后等待 SIFS，再发回 ACK。](../../assets/net/drawings/fig-7-20-zh.svg)

<a id="b27"></a>

[图 7.20](net-7-3.md#b28)： CSMA/CA 使用链路层确认

<a id="b29"></a>

讨论过 CSMA/CA 如何使用链路层确认之后，现在可以更完整地描述 CSMA/CA 协议了。假设一个站点（无线设备或 AP）有一个帧要发送。

<a id="b30"></a>

<strong>1.</strong> 如果站点一开始就侦听到信道空闲，它会先等待一小段称为分布式帧间间隔（DIFS）的时间，然后发送该帧，见 [图 7.20](net-7-3.md#b28)。

<a id="b31"></a>

<strong>2.</strong> 否则，站点就使用二进制指数退避（我们在 [第 6.3.2 节](net-6-3.md#b26) 中见过）选取一个随机退避值。侦听到信道空闲并经过一个 DIFS 后，站点开始将这个值倒数递减。侦听到信道繁忙时，计数器的值保持冻结。

<a id="b32"></a>

<strong>3.</strong> 当计数器减到零时（只有在侦听到信道空闲时才可能发生），站点发送整个帧，然后等待确认。

<a id="b33"></a>

<strong>4.</strong> 如果收到确认，发送站点就知道目的站点已经正确收到该帧。如果还有另一个帧要发送，站点就从步骤 2 开始重新执行 CSMA/CA 协议。如果没有收到确认，发送站点就重新进入步骤 2 的退避阶段，这次从一个更大的区间内选取随机值。

<a id="b34"></a>

回想一下，在以太网的 CSMA/CD 多路访问协议（见 [第 6.3.2 节](net-6-3.md#b26)）中，站点一侦听到信道空闲就开始发送。然而，采用 CSMA/CA 时，站点在倒计时期间即使侦听到信道空闲也不发送。为什么 CSMA/CD 和 CSMA/CA 在这里采取不同的做法呢？

<a id="b35"></a>

要回答这个问题，考虑这样一种情形。两个站点各有一个数据帧要发送，但它们都侦听到第三个站点正在发送，所以谁也没有立即发送。采用以太网的 CSMA/CD 时，两个站点一检测到第三个站点发送完毕，就会各自开始发送。这会造成碰撞，但在 CSMA/CD 中问题并不严重，因为两个站点都会中止传输，避免无谓地发送各自帧的剩余部分。然而，在 WiFi 网络中，情况就大不相同了。由于 WiFi 发射机不会检测碰撞并据此中止传输，因此发生碰撞的帧仍会被完整地发出去。WiFi 的目标因而是尽可能避免碰撞。在 WiFi 中，如果两个站点侦听到信道繁忙，就会同时立即进入随机退避，希望它们选择的退避值不同。如果两个值确实不同，其中一个站点最终就会先于另一个开始发送。此时（如果这两个站点对彼此并不隐藏），“落败的站点”会听到“获胜的站点”正在发送，于是冻结自己的计数器，在获胜站点完成传输之前一直不发送。 这样，就避免了一次代价高昂的碰撞。当然，在这种情形下，即使使用 <span style="border-bottom:1px dotted currentColor" data-gap="719-1">802.11</span>，仍然可能发生碰撞。两个站点可能彼此隐藏，也可能选择了非常接近的随机退避值，以至于先开始发送的站点发出的信号还没到达第二个站点，第二个站点就开始发送了。回想一下，前面我们结合 [图 6.12](net-6-3.md#b63) 讨论随机接入算法时就遇到过这个问题。

<a id="b36"></a>

### 用 RTS 与 CTS 解决隐藏终端问题

<a id="b37"></a>

WiFi 的 CSMA/CA 协议还有一种巧妙的预留方案（可选），即使存在隐藏终端，也有助于避免碰撞。回想 [图 7.6](net-7-2.md#b46) 中的隐藏终端问题，站点 A 和 B 能互相听见，站点 B 和 C 能互相听见，但站点 A 和 C 互相听不见。假设 A 正在向 B 发送一个帧，发到一半时，C 也想向 B 发送一个帧。站点 C 听不到 A 的传输，就会先等待一个 DIFS，然后发送该帧，导致在 B 处发生碰撞。因此，在 A 和 C 两者传输的整个期间，信道都被浪费了。

<a id="b38"></a>

为避免这个问题，CSMA/CA 协议允许选择使用一个很短的请求发送（RTS）控制帧和一个很短的允许发送（CTS）控制帧，来隐式地预留信道使用权。我们用一个站点要向接入点（AP）发送帧的常见情形来说明这一机制。发送方想发送一个 DATA 帧时，先向 AP 发送一个 RTS 帧，指明传送 DATA 帧和确认（ACK）帧总共需要的时间。目的站点收到 RTS 帧后，就广播一个 CTS 帧作为响应。这个 CTS 帧有两个作用，既明确准许发送方发送，也指示能听见目的站点的其他站点在预留时段内不要发送。

<a id="b39"></a>

[图 7.21](net-7-3.md#b41) 表明，源站点在传送 DATA 帧之前会先广播一个 RTS 帧，包括 AP 在内的所有处于接收范围内的站点都能听见。注意，AP 右侧的站点处于发送方的信号接收范围之外，收不到这个 RTS。不过，AP 随后会用 CTS 帧作出响应，处于其信号接收范围内的所有站点都能听见，包括发送方和 AP 右侧的其他站点。这些其他站点听到 CTS 后，就会在 CTS 帧指定的时间内保持静默。[图 7.21](net-7-3.md#b41) 展示了 RTS、CTS、DATA 和 ACK 帧。

<a id="b41"></a>

![图 7.21 · 使用 RTS/CTS 避免碰撞 — 源站点的 RTS 和 DATA 到达目的站点，未到达右侧其他节点。目的站点发出的 CTS 和 ACK 向两侧传播。其他节点听到 CTS 后推迟接入。](../../assets/net/drawings/fig-7-21-zh.svg)

<a id="b40"></a>

[图 7.21](net-7-3.md#b41)： 使用 RTS/CTS 避免碰撞

<a id="b42"></a>

使用 RTS/CTS 可以从两个重要方面改善性能。

<a id="b43"></a>

- 由于只有在信道预留成功后才会传送长 DATA 帧，隐藏站点问题得到了缓解。

<a id="b44"></a>

- 由于 RTS 和 CTS 帧很短，涉及 RTS 或 CTS 帧的碰撞只会持续发送这个短帧所需的时间。一旦 RTS 和 CTS 帧都正确传输，接下来的 DATA 和 ACK 帧通常就能在不发生碰撞的情况下传输。不过，请你自己想一想，RTS/CTS 机制并不总能成功地为 DATA 报文预留信道，因为 RTS/CTS 报文本身就可能因信道衰落或噪声而丢失。建议你到教材网站上看看 CSMA/CA 动画。这段交互式动画演示了 CSMA/CA 协议的运行过程，包括 RTS/CTS 的交换顺序。

<a id="b45"></a>

虽然交换 RTS/CTS 有助于减少碰撞，但也会引入时延并消耗信道资源。因此，即使采用 RTS/CTS 交换，也只用它为长 DATA 帧的传输预留信道。

<a id="b46"></a>

## 7.3.2 Wi-Fi——802.11 无线局域网

<a id="b47"></a>

无线局域网如今遍布工作场所、家庭、教育机构、咖啡馆、机场、体育场和街头巷尾，已成为因特网最重要的接入网技术之一。尽管 20 世纪 90 年代出现了许多无线局域网技术，但其中一种已经明显胜出，那就是 IEEE 802.11 无线局域网，又称 WiFi。正如以太网主导了有线局域网一样，WiFi 也主导了无线局域网。无线局域网的 <span style="border-bottom:1px dotted currentColor" data-gap="722-1">IEEE 802.11</span> 标准由 IEEE 802.11 标准委员会 \[IEEE 802.11 Standards 2024\] 制定。从 2000 年起，WiFi 联盟还把一部分（并非全部）802.11 标准冠以“WiFi”的品牌名称，并用数字标识各代 WiFi，与蜂窝网络标准按数字划分“代际”的概念相似。虽然有些 802.11 标准不在 WiFi 品牌的范围内（例如，其工作频率范围可能高于或低于表 7.3 所示的范围），但如 [表 7.2](net-7-3.md#b51) 所示，主要的商用 802.11 标准都分别对应某一代 WiFi，因此我们仍将交替使用“WiFi”和“802.11”这两个术语。

> 校注　本段第一次引用表 7.3。本章只有表 7.1 和表 7.2，同一句后半和第 723 页均将各代 WiFi 标准及频段列在表 7.2。

> 另见　[表 7.2](net-7-3.md#b51) 各代 WiFi 标准及其工作频率

<a id="b48"></a>

### 802.11 系列无线局域网概述

<a id="b49"></a>

我们已经在 [第 7.3.1 节](net-7-3.md#b2) 中介绍了 WiFi 的许多基础知识，包括 CSMA/CA、OFDM 和 OFDMA。可见，在理解 WiFi 方面，我们已经有了很好的开端！本节将概述 WiFi 网络，讨论其信道结构、帧格式以及它与有线以太网局域网之间的互联。在本章后面，我们还会介绍设备如何发现并接入 WiFi 网络（[第 7.3.4 节](net-7-3.md#b159)）、如何调度 WiFi 帧的传输（[第 7.3.5 节](net-7-3.md#b179)），以及设备如何通过睡眠与唤醒的循环在 WiFi 网络中节省能量（[第 7.3.6 节](net-7-3.md#b210)）。我们还将在 [第 7.4.2 节](net-7-4.md#b18) 中介绍无线网络（包括 WiFi）如何支持设备移动。

> 校注　此处指向第 7.4.2 节，该节讲用户面功能。WiFi 网络的移动性见第 7.5.2 节。

> 另见　[第 7.5.2 节](net-7-5.md#b18) WiFi 网络中的移动性 · [第 7.5.3 节](net-7-5.md#b24) 5G 网络中的移动性

<a id="b50"></a>

[表 7.2](net-7-3.md#b51) 展示了 <span style="border-bottom:1px dotted currentColor" data-gap="723-1">IEEE 802.11</span> 标准的演进过程。从 [表 7.2](net-7-3.md#b51) 可以看出，WiFi 用户所能获得的最大吞吐量一直在不断提高，毕竟越多越好嘛！虽然这一点在 WiFi 发展的早期尤为突出，但部署 WiFi 网络的目的并不总是（甚至往往并非）为单个用户提供尽可能高的持续吞吐量。事实上，近年来推动 WiFi 多项技术发展的应用场景，是在大型企业、机场、体育场和公共场所密集部署 WiFi 网络，在这些地方，大量用户希望同时收发数据。密集部署时，重点在于高效地支持众多用户同时使用网络，单个用户能达到的最大吞吐量则居于次要地位。

<a id="b51"></a>

表 7.2： 主要 802.11 标准的演进

> 校注　原页右侧裁到表 7.2 的 PHY 列，2020 和 2024 两行各有两处可见的 OFDM。下一页只重复了部分表头，无法据此确定被裁掉的内容。

<a id="b52"></a>

| IEEE 802.11 标准 | WiFi 代际 | 年份 | 最高数据速率（理论值） | 频率（GHz） | 带宽 | PHY |
| --- | --- | --- | --- | --- | --- | --- |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-2">802.11b</span> |   | 1999 | <span style="border-bottom:1px dotted currentColor" data-gap="723-3">11 Mbps</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-4">2.4</span> | <span data-gap="723-5">[…]</span> | 直接序列<span style="border-bottom:1px dotted currentColor" data-gap="723-6">（direct sequence）</span>扩频<span style="border-bottom:1px dotted currentColor" data-gap="723-7">（spread spectrum）</span> |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-8">802.11g</span> |   | 2003 | <span style="border-bottom:1px dotted currentColor" data-gap="723-9">54 Mbps</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-10">2.4</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-11">20 MHz</span> | OFDM |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-12">802.11n</span> | WiFi <span style="border-bottom:1px dotted currentColor" data-gap="723-13">4</span> | 2009 | <span style="border-bottom:1px dotted currentColor" data-gap="723-14">600 Mbps</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-15">2.4、5</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-16">20、40 MHz</span> | OFDM |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-17">802.11ac</span> | WiFi <span style="border-bottom:1px dotted currentColor" data-gap="723-18">5</span> | 2013 | <span data-gap="723-19">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-20">5</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-21">20、40、80、160 MHz</span> | OFDM MIMO |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-22">802.11ax</span> | WiFi <span style="border-bottom:1px dotted currentColor" data-gap="723-23">6</span> | 2020 | <span data-gap="723-24">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-25">2.4、5、6</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-26">20、40、80、160 MHz</span> | OFDM OFDM MIMO |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-27">802.11be</span> | WiFi <span style="border-bottom:1px dotted currentColor" data-gap="723-28">7</span> | 2024 | <span data-gap="723-29">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-30">2.4、5、6</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-31">20、40、80、160、320 MHz</span> | OFDM OFDM |

> 中文第 8 版第 375 页　（仅供参校）第 8 版表 7-1 将 802.11ax 的年份标为预期值，本版增加了带宽、物理层和 2024 年条目，旧表数据不宜直接移用。

<a id="b53"></a>

因此，除了最大吞吐量的提高，我们还可以从以下几个方面来考察 WiFi 的演进。

<a id="b54"></a>

- 频率。大多数 WiFi 网络都工作在免许可频段（用于车辆间通信的 802.11p 是个例外，它工作在需要许可的频段）。WiFi 起初只使用 <span style="border-bottom:1px dotted currentColor" data-gap="724-1">2.4 GHz</span> 频段（我们记得，这一频段挤满了各种消费电子设备，它们都可能对 WiFi 网络造成干扰），后来扩展到了 <span style="border-bottom:1px dotted currentColor" data-gap="724-2">5 GHz</span> 频段，如今又扩展到了 <span style="border-bottom:1px dotted currentColor" data-gap="724-3">6 GHz</span> 频段。有些 802.11 标准（如 802.11ah）使用 1 GHz 以下的频段，另一些标准（801.11ad、802.11ay）则使用 <span style="border-bottom:1px dotted currentColor" data-gap="724-4">60 GHz</span> 及更高频率的所谓毫米波频段。

> 校注　原页本段讨论 802.11 系列标准，但列举毫米波频段的例子时将第一个编号写成 801.11ad。两栏按原页保留该编号。

<a id="b55"></a>

- 带宽。WiFi 网络使用的频带划分为不同带宽的信道。WiFi 每推出新一代，最大信道带宽都会提高。最小信道带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="724-5">20 MHz</span>，将多个相邻的 <span style="border-bottom:1px dotted currentColor" data-gap="724-6">20 MHz</span> 信道“捆绑”起来就能获得更大的信道带宽，见[图 7.43](net-7-5.md#b8)。一个 WiFi 网络只在其中一条信道上运行。

> 校注　本段末尾指向图 7.43。相邻信道的组合见图 7.23(b)，图 7.43 讨论设备的移动程度。

> 另见　[图 7.23](net-7-3.md#b63) 子图（b）中的相邻信道组合

<a id="b56"></a>

- 物理层。<span style="border-bottom:1px dotted currentColor" data-gap="724-7">802.11</span> 物理层起初采用一种与 <span style="border-bottom:1px dotted currentColor" data-gap="724-8">3G</span> 蜂窝网络所用调制方式相关的扩频调制方式，后来演进到 OFDM，再到 OFDMA。支持密集部署的 <span style="border-bottom:1px dotted currentColor" data-gap="724-9">4G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="724-10">5G</span> 网络也采用 OFDMA 这种调制技术。由于 AP 必须支持各种新旧设备，例如从早期的 <span data-gap="724-11">[…]</span> 设备到如今支持 <span style="border-bottom:1px dotted currentColor" data-gap="724-12">WiFi 6</span> 的设备，AP 必须同时支持 OFDM、OFDMA 和 CSMA/CA。我们很快就会看到这一技术难题是如何解决的。

<a id="b57"></a>

[图 7.22](net-7-3.md#b59)展示了 <span style="border-bottom:1px dotted currentColor" data-gap="725-1">802.11</span> 无线局域网体系结构的主要组成部分。其基本构建单元称为基本服务集（BSS）。一个 BSS 包含两个或更多无线结点，其中一个结点通常是中心基站，用 <span style="border-bottom:1px dotted currentColor" data-gap="725-2">802.11</span> 的术语来说称为接入点（AP）。在[图 7.22](net-7-3.md#b59)中，两个 BSS 各自的 AP 都连接到一台互连设备（如交换机或路由器），再由该设备通向因特网。在典型的家庭网络中，一个 AP、一台第 2 层交换机和一台第 3 层路由器（通常都集成在同一个物理“盒子”里）将 BSS 接入因特网。在下面的讨论中，我们有时会稍微放宽 802.11 的术语用法，把 AP 与交换机以及可能还有的路由器的组合简称为“AP”。不过，根据 802.11 标准，AP 是一台仅工作在第 2 层的设备。网络设备只能向 AP 发送数据或从 AP 接收数据，设备之间不能直接通信。

<a id="b59"></a>

![图 7.22 · 802.11 无线局域网的组成部分 — BSS 1 中的三个站点和 BSS 2 中的四个站点分别使用各自的接入点。两个接入点通过同一台交换机或路由器接入因特网。](../../assets/net/drawings/fig-7-22-zh.svg)

<a id="b58"></a>

[图 7.22](net-7-3.md#b59)： 802.11 无线局域网的组成部分

<a id="b60"></a>

### Wi-Fi 的信道结构

<a id="b61"></a>

[图 7.23](net-7-3.md#b63)展示了 WiFi 如何将所用的 <span style="border-bottom:1px dotted currentColor" data-gap="725-3">2.4</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="725-4">5 GHz</span> 频段划分为信道，每条信道都有唯一的信道号。在 <span style="border-bottom:1px dotted currentColor" data-gap="725-5">2.4 GHz</span> 频段，802.11 定义了 <span style="border-bottom:1px dotted currentColor" data-gap="725-6">11</span> 条部分重叠的信道，每条信道的带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="726-1">20 MHz</span>。在这里，两条信道互不重叠，当且仅当它们之间至少隔着 4 条信道。特别地，信道 <span style="border-bottom:1px dotted currentColor" data-gap="726-2">1</span>、<span style="border-bottom:1px dotted currentColor" data-gap="726-3">6</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="726-4">11</span> 是唯一一组互不重叠的 3 条信道。这意味着，如果 3 个 AP 在同一物理空间内分别使用信道 <span style="border-bottom:1px dotted currentColor" data-gap="726-5">1</span>、<span style="border-bottom:1px dotted currentColor" data-gap="726-6">6</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="726-7">11</span>，那么这 3 个网络上的传输就不会相互干扰。然而，如果其中两个网络工作在相互重叠的信道上，这两个网络上的设备就可能相互干扰。当然，当同一物理空间内有多个独立运行的 WiFi 网络时，这个问题可能尤其突出。你的家庭 WiFi 网络和距你家 <span data-gap="726-8">[…]</span> 米以内所有公寓里的其他家庭 WiFi 网络就是一个例子。

<a id="b63"></a>

![图 7.23 · 2.4 GHz 和 5 GHz 频段中的 WiFi 信道 — 上图给出美国 2.4 GHz 频段的 11 条信道，突出显示 1、6、11。下图按 20、40、80、160 MHz 带宽排列 5 GHz 频段的信道编号。](../../assets/net/drawings/fig-7-23-zh.svg)

<a id="b62"></a>

[图 7.23](net-7-3.md#b63)： 2.4 GHz 和 5 GHz 频段中的 WiFi 信道

<a id="b64"></a>

### Wi-Fi 6 如何结合 CSMA/CA、OFDM 与 OFDMA

<a id="b65"></a>

如[表 7.2](net-7-3.md#b51)所示，过去 20 年里的所有 <span style="border-bottom:1px dotted currentColor" data-gap="726-9">802.11</span> 标准都支持正交频分复用（OFDM）。[图 7.23](net-7-3.md#b63)中多条彼此分离的 WiFi 信道就是用这种方法划分出来的。可以把 WiFi AP 配置为只使用其中一条固定带宽的信道，这样，该 AP 所在无线局域网中的所有设备都通过这一条信道与 AP 通信。也可以为 AP 指定一条主信道，再将一条或多条相邻的辅信道与主信道捆绑起来，动态地增加可用带宽。使用 OFDM 时，设备或 AP 在发送时会占用信道的全部带宽。我们还知道，WiFi <span style="border-bottom:1px dotted currentColor" data-gap="727-1">6</span> 及后续各代也支持 OFDMA。它有别于单纯的 OFDM，在密集部署场景中特别有用。我们在[第 7.3.1 节](net-7-3.md#b2)中学过，OFDMA 将一条信道划分为多条子信道，允许同时向多台设备发送数据或同时从多台设备接收数据，每台设备使用不同的一组子信道和时隙。我们还在[第 7.3.1 节](net-7-3.md#b2)中学过，WiFi 也使用 CSMA/CA 随机接入来共享 WiFi 信道。那么，如何才能在同一个 WiFi 网络中同时使用 OFDM、OFDMA 和 CSMA/CA 这 3 种信道共享方式呢？这究竟是怎么做到的？

<a id="b66"></a>

答案在于巧妙地扩展了 WiFi 的基本 RTS/CTS 机制。这一机制最初是为帮助解决隐藏终端问题而开发的，经扩展后也能解决 OFDM、OFDMA 和 CSMA/CA 的共存问题。WiFi <span style="border-bottom:1px dotted currentColor" data-gap="727-2">6</span> 引入了一种新型 RTS 报文，称为多用户 RTS 报文（MU-RTS）。在下行方向上，当 AP 希望开始使用 OFDMA 向多台设备传输数据时，就发送一个 MU-RTS。MU-RTS 包含一个 OFDMA 资源单元（RU）分配列表，指明 AP 将使用哪些 RU 同时向哪些设备发送数据，以及信道将被占用多长时间。作为 CSMA/CA 协议的一部分，MU-RTS 使用 OFDM 向所有设备发送，无论它们是否支持 OFDMA。因此，所有设备都会收到 MU-RTS 报文。只支持 OFDM 的设备会像前面讨论过的那样，向 RTS 回送一个 CTS，如[图 7.20](net-7-3.md#b28)所示。支持 OFDMA 的设备也向 RTS 回送一个 CTS，但只在分配给该设备的那些频率上发送。与普通的 RTS/CTS 报文一样，RTS 报文的发送也可能失败。不过，如果这次 MU-RTS/CTS 交换成功，AP 就预留了信道，随后便可使用 OFDMA 向多台设备发送 RU。 在上行方向上，从各设备到 AP 的传输也由 AP 协调，同样使用 MU-RTS 报文，详见 \[Meraki WiFi6 2020\]。

<a id="b67"></a>

[图 7.24](net-7-3.md#b69)展示了 CSMA/CA、OFDM 和 OFDMA 如何协同工作。在这个例子中，有两台老式 <span data-gap="727-3">[…]</span> 设备（比 WiFi <span style="border-bottom:1px dotted currentColor" data-gap="727-4">6</span> 还早！）<span style="border-bottom:1px dotted currentColor" data-gap="727-5"><em>a</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="727-6"><em>b</em></span>，以及 5 台 <span style="border-bottom:1px dotted currentColor" data-gap="727-7">802.11ax</span>（WiFi 6）设备。设备 <span style="border-bottom:1px dotted currentColor" data-gap="727-8"><em>a</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="727-9"><em>b</em></span> 使用 CSMA/CA 协议，分别在 <span style="border-bottom:1px dotted currentColor" data-gap="728-1"><em>t</em><sub>0</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="728-2"><em>t</em><sub>1</sub></span> 之后获得整条 OFDM 信道的使用权。在 <span style="border-bottom:1px dotted currentColor" data-gap="728-3"><em>t</em><sub>2</sub></span> 时刻，AP 采用带 MU-RTS 机制的 CSMA/CA（所用的时间和频率由始于 <span style="border-bottom:1px dotted currentColor" data-gap="728-4"><em>t</em><sub>2</sub></span> 的灰色阴影框表示），成功地预留了信道，以便在图示的各个 RU 上使用 OFDMA 同时向设备 <span style="border-bottom:1px dotted currentColor" data-gap="728-5">1、2、4</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="728-6">5</span> 传输数据。在 <span style="border-bottom:1px dotted currentColor" data-gap="728-7"><em>t</em><sub>3</sub></span> 时刻，设备 <span style="border-bottom:1px dotted currentColor" data-gap="728-8"><em>b</em></span> 再次使用 CSMA/CA 获得信道接入权，并用 OFDM 发送另一帧。在 <span style="border-bottom:1px dotted currentColor" data-gap="728-9"><em>t</em><sub>4</sub></span> 时刻，AP 使用 MU-RTS 机制成功地预留了信道，以便在图示的各个 RU 上使用 OFDMA 向设备 <span style="border-bottom:1px dotted currentColor" data-gap="728-10">1、2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="728-11">3</span> 传输数据。

> 校注　图 7.24 中，设备 a 和 b 轮流使用整条 OFDM 信道，设备 1 至 5 则可通过 OFDMA 分用信道。据此可以区分两类设备，但图中没有标明 a、b 所用的具体 802.11 标准。

<a id="b69"></a>

![图 7.24 · CSMA/CA、OFDM 和 OFDMA 各自使用的时间区间 — 灰色窄条为使用 OFDM 的 CSMA/CA 接入时段。设备 a、b、b 分别在 t₀、t₁、t₃ 后独占白色信道。t₂ 后从上到下为设备 1、4、5、2，t₄ 后为设备 1、3、2。](../../assets/net/drawings/fig-7-24-zh.svg)

<a id="b68"></a>

[图 7.24](net-7-3.md#b69)： CSMA/CA、OFDM 和 OFDMA 各自使用的时间区间

<a id="b70"></a>

### 7.3.2 802.11 MAC——Wi-Fi 的无线链路层

> 校注　此处和第 722 页的 WiFi 概述都标为第 7.3.2 节。第 733 页的第 7.3.3 节从 5G 无线接入网开始。

<a id="b71"></a>

[图 7.25](net-7-3.md#b73)在[图 7.22](net-7-3.md#b59)的基础上进一步展示了 WiFi 网络中充当无线链路层的 IEEE 802.11 媒体访问控制（MAC）。注意，[图 7.25](net-7-3.md#b73)中所有设备的 MAC 都包括数据平面和控制平面两部分。MAC 数据平面的任务是传送发往和来自终端用户应用的链路层帧。MAC 控制平面的任务是实现各种控制功能，如 RTS/CTS、ACK 和 NAK、发送信标（[第 7.3.4 节](net-7-3.md#b159)）以及功率控制（[第 7.3.6 节](net-7-3.md#b210)）。由于设备和 AP 中的 MAC 控制平面模块通过链路层帧交换控制报文，图中用虚线表示无线链路两端控制模块之间的逻辑连接。MAC 数据帧和控制帧都由 MAC 调度器（[第 7.3.5 节](net-7-3.md#b179)）安排在无线媒体上传输。

<a id="b73"></a>

![图 7.25 · WiFi 的无线链路层 — 终端实现五层协议栈。接入点的无线侧使用 802.11 MAC，有线侧使用 802.3 MAC。虚线表示终端与接入点之间的 MAC 控制平面逻辑连接。](../../assets/net/drawings/fig-7-25-zh.svg)

<a id="b72"></a>

[图 7.25](net-7-3.md#b73)： WiFi 的无线链路层

<a id="b74"></a>

注意，[图 7.25](net-7-3.md#b73)中的无线用户设备实现了因特网协议栈的全部 5 层。然而，AP 是一台仅工作在第 2 层的设备。在 AP 的一侧，AP 的链路层使用 WiFi 与用户设备通信。在另一侧，AP 的链路层连接到以太网链路层，与第 3 层路由器通信。在实际的小规模部署（如家庭部署）中，AP、以太网和第 3 层路由器的功能常常封装在同一个“盒子”里，严格说来，这个盒子就是一台第 3 层设备。

<a id="b75"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="729-1">802.11</span> 帧如[图 7.26](net-7-3.md#b77)所示。尽管它与以太网帧有许多相似之处，但也包含若干无线局域网特有的字段。帧中各字段上方的数字表示该字段的长度，以字节为单位。帧控制字段中各子字段上方的数字表示该子字段的长度，以比特为单位。[图 7.26](net-7-3.md#b77)中所示的字段并非每次都会全部用到，此外还有一些可选字段未在图中画出。下面我们来考察帧中的各个字段以及帧控制字段中几个较重要的子字段。

<a id="b77"></a>

| 帧字段 | 字节 |
| --- | --- |
| 帧控制 | 2 |
| 持续时间/ID | 2 |
| 地址 1 | 6 |
| 地址 2 | 6 |
| 地址 3 | 6 |
| 序号控制 | 2 |
| 地址 4 | 6 |
| 有效载荷 | 0-2312 |
| CRC | 4 |



| 帧控制子字段 | 比特 |
| --- | --- |
| 协议版本 | 2 |
| 类型 | 2 |
| 子类型 | 4 |
| 去往 AP | 1 |
| 来自 AP | 1 |
| 更多分片 | 1 |
| 重试 | 1 |
| 功率管理 | 1 |
| 更多数据 | 1 |
| 受保护 | 1 |
| +HTC/顺序 | 1 |

<a id="b76"></a>

[图 7.26](net-7-3.md#b77)： 802.11 帧格式（数字表示字段长度，单位为字节）和帧控制字段（数字表示子字段长度，单位为比特）

<a id="b78"></a>

### 有效载荷与 CRC 字段

<a id="b79"></a>

帧的核心是有效载荷，通常是一个 IP 数据报、一个 MAC 控制帧或一个 ARP 分组。尽管这个字段允许长达 <span style="border-bottom:1px dotted currentColor" data-gap="730-1">2,312 字节</span>，但通常小于 <span style="border-bottom:1px dotted currentColor" data-gap="730-2">1,500 字节</span>。与以太网帧一样，<span style="border-bottom:1px dotted currentColor" data-gap="730-3">802.11</span> 帧也包含一个 <span style="border-bottom:1px dotted currentColor" data-gap="730-4">32 位</span> 的循环冗余校验（CRC）字段，使接收方能够检测所收帧中的比特差错。我们已经看到，无线局域网中的比特差错比有线局域网中常见得多，因此 CRC 在这里更为有用。

> 中文第 8 版第 382 页　（仅供参校）第 8 版所述 802.11 有效载荷字段最长为 2 312 字节，通常小于 1 500 字节。

<a id="b80"></a>

### 地址字段

<a id="b81"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="730-5">802.11</span> 帧与以太网帧之间最显著的差别也许在于，<span style="border-bottom:1px dotted currentColor" data-gap="730-6">802.11</span> 帧有 4 个地址字段，每个字段都可以存放一个 <span style="border-bottom:1px dotted currentColor" data-gap="730-7">6 字节</span> 的 MAC 地址。但为什么要用 4 个地址字段呢？像以太网那样用一个源 MAC 地址字段和一个目的 MAC 地址字段难道还不够吗？原来，为了实现网络互连，具体来说，为了把网络层数据报从无线站点经 AP 送到路由器接口，需要 3 个地址字段。第 4 个地址字段用于设备在没有 AP 的自组织模式下相互转发帧的情形。由于这里仅考虑基础设施网络，我们把注意力集中在前 3 个地址字段上。<span style="border-bottom:1px dotted currentColor" data-gap="730-8">802.11</span> 标准对这些字段的定义如下。

<a id="b82"></a>

- 地址 <span style="border-bottom:1px dotted currentColor" data-gap="730-9">2</span> 是发送 <span style="border-bottom:1px dotted currentColor" data-gap="730-10">802.11</span> 帧的设备的 MAC 地址。因此，如果由一台无线设备（非 AP）发送该帧，就把它的 MAC 地址填入地址 <span style="border-bottom:1px dotted currentColor" data-gap="730-11">2</span> 字段。同样，如果由 AP 发送该帧，就把 AP 的 MAC 地址填入地址 <span style="border-bottom:1px dotted currentColor" data-gap="730-12">2</span> 字段。

> 中文第 8 版第 383 页　（仅供参校）第 8 版依次讲解地址 2、地址 1、地址 3，分别指无线帧发送方、无线帧接收方和本例中有线侧路由器接口的 MAC 地址。

<a id="b83"></a>

- 地址 <span style="border-bottom:1px dotted currentColor" data-gap="731-1">1</span> 是要接收该帧的无线设备的 MAC 地址。因此，如果由无线设备（非 AP）发送该帧，地址 <span style="border-bottom:1px dotted currentColor" data-gap="731-2">1</span> 就包含目的 AP 的 MAC 地址。同样，如果由 AP 发送该帧，地址 <span style="border-bottom:1px dotted currentColor" data-gap="731-3">1</span> 就包含目的无线设备的 MAC 地址。

<a id="b84"></a>

- 要理解地址 <span style="border-bottom:1px dotted currentColor" data-gap="731-4">3</span> 的作用，先回想一下 BSS（由 AP 和 <span style="border-bottom:1px dotted currentColor" data-gap="731-25">与之关联的无线设备组成）是一个子网的一部分。这个子网通过路由器接口与其他子网相连。地址 3 包含该接口的 MAC 地址。</span>

<a id="b85"></a>

为了进一步了解地址 <span style="border-bottom:1px dotted currentColor" data-gap="731-5">3</span> 的用途，我们来逐步分析 [图 7.27](net-7-3.md#b89) 中的例子。图中有两个 AP，每个 AP 负责若干无线设备。每个 AP 都通过以太网连接到一台路由器，该路由器再连接到全球因特网。请记住，AP 是链路层设备，因此既不会“说”IP，也不理解 IP 地址。现在考虑将一个数据报从路由器接口 <span style="border-bottom:1px dotted currentColor" data-gap="731-6">R1</span> 传送到无线设备 <span style="border-bottom:1px dotted currentColor" data-gap="731-7">H1</span> 的情形。路由器并不知道它和 <span style="border-bottom:1px dotted currentColor" data-gap="731-8">H1</span> 之间还有一个 AP。在路由器看来，<span style="border-bottom:1px dotted currentColor" data-gap="731-9">H1</span> 只是与它（路由器）相连的某个子网中的一台设备。

<a id="b86"></a>

- 路由器从数据报的目的地址得知 <span style="border-bottom:1px dotted currentColor" data-gap="731-10">H1</span> 的 IP 地址，便像在普通以太网局域网中一样，使用 ARP 确定 <span style="border-bottom:1px dotted currentColor" data-gap="731-11">H1</span> 的 MAC 地址。获得 <span style="border-bottom:1px dotted currentColor" data-gap="731-12">H1</span> 的 MAC 地址后，路由器接口 <span style="border-bottom:1px dotted currentColor" data-gap="731-13">R1</span> 将数据报封装在以太网帧中。该帧的源地址字段包含 <span style="border-bottom:1px dotted currentColor" data-gap="731-14">R1</span> 的 MAC 地址，目的地址字段包含 <span style="border-bottom:1px dotted currentColor" data-gap="731-15">H1</span> 的 MAC 地址。

<a id="b87"></a>

- 以太网帧到达 AP 后，AP 先将这个 <span style="border-bottom:1px dotted currentColor" data-gap="731-16">802.3</span> 以太网帧转换为 <span style="border-bottom:1px dotted currentColor" data-gap="731-17">802.11</span> 帧，再将其发送到无线信道中。如上所述，AP 将 <span style="border-bottom:1px dotted currentColor" data-gap="731-20">H1</span> 的 MAC 地址和自己的 MAC 地址分别填入地址 <span style="border-bottom:1px dotted currentColor" data-gap="731-18">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="731-19">2</span>。对于地址 <span style="border-bottom:1px dotted currentColor" data-gap="731-21">3</span>，AP 填入 <span style="border-bottom:1px dotted currentColor" data-gap="731-22">R1</span> 的 MAC 地址。这样，<span style="border-bottom:1px dotted currentColor" data-gap="731-23">H1</span> 就可以从地址 <span style="border-bottom:1px dotted currentColor" data-gap="731-24">3</span> 得知将该数据报发往这个子网的路由器接口的 MAC 地址。

> 中文第 8 版第 384 页　（仅供参校）第 8 版在此例中将有线侧路由器 R1 的 MAC 地址放入地址 3，H1 从这个字段获知路由器接口地址。

<a id="b89"></a>

![图 7.27 · 在 H1 和 R1 之间发送 802.11 帧 — 无线站点 H1 经 BSS 1 的接入点与路由器 R1 双向交换帧。BSS 2 也通过自己的接入点连接到 R1。](../../assets/net/drawings/fig-7-27-zh.svg)

<a id="b88"></a>

[图 7.27](net-7-3.md#b89)： 802.11 帧中地址字段的用法：在 H1 和 R1 之间发送帧

<a id="b90"></a>

现在来看看，当无线设备 <span style="border-bottom:1px dotted currentColor" data-gap="732-1">H1</span> 作出响应，从 <span style="border-bottom:1px dotted currentColor" data-gap="732-2">H1</span> 向 <span style="border-bottom:1px dotted currentColor" data-gap="732-3">R1</span> 发送数据报时，会发生什么。

<a id="b91"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="732-4">H1</span> 创建一个 <span style="border-bottom:1px dotted currentColor" data-gap="732-5">802.11</span> 帧，如上所述，将 AP 的 MAC 地址和 <span style="border-bottom:1px dotted currentColor" data-gap="732-8">H1</span> 的 MAC 地址分别填入地址 <span style="border-bottom:1px dotted currentColor" data-gap="732-6">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="732-7">2</span> 字段。对于地址 <span style="border-bottom:1px dotted currentColor" data-gap="732-9">3</span>，<span style="border-bottom:1px dotted currentColor" data-gap="732-10">H1</span> 填入 <span style="border-bottom:1px dotted currentColor" data-gap="732-11">R1</span> 的 MAC 地址。

> 中文第 8 版第 384 页　（仅供参校）第 8 版在反向发送的例子中，H1 将 AP、H1、R1 的 MAC 地址依次放入地址 1、地址 2、地址 3。

<a id="b92"></a>

- AP 收到这个 <span style="border-bottom:1px dotted currentColor" data-gap="732-12">802.11</span> 帧后，将其转换为以太网帧。该帧的源地址字段为 <span style="border-bottom:1px dotted currentColor" data-gap="732-13">H1</span> 的 MAC 地址，目的地址字段为 <span style="border-bottom:1px dotted currentColor" data-gap="732-14">R1</span> 的 MAC 地址。因此，AP 在构造以太网帧时，可以根据地址 <span style="border-bottom:1px dotted currentColor" data-gap="732-15">3</span> 确定应填入的目的 MAC 地址。

<a id="b93"></a>

总之，地址 <span style="border-bottom:1px dotted currentColor" data-gap="732-16">3</span> 对于 BSS 与有线局域网的互连至关重要。

<a id="b94"></a>

### 序号、持续时间与帧控制字段

<a id="b95"></a>

回想一下，在 <span style="border-bottom:1px dotted currentColor" data-gap="733-1">802.11</span> 中，每当一个站点正确收到另一个站点发来的帧时，都会发回确认。由于确认可能丢失，发送站点可能会多次发送同一个帧。正如我们在讨论 <span style="border-bottom:1px dotted currentColor" data-gap="733-2">rdt2.1</span> 协议（[第 3.4.1 节](net-3-4.md#b9)）时所看到的，序号使接收方能够区分新发送的帧和先前帧的重传副本。这里，<span style="border-bottom:1px dotted currentColor" data-gap="733-3">802.11</span> 帧中的序号字段在链路层所起的作用，与我们在 [第 3 章](net-3.md) 中看到的序号字段在传输层所起的作用完全相同。

<a id="b96"></a>

回想一下，<span style="border-bottom:1px dotted currentColor" data-gap="733-4">802.11</span> 协议允许发送站点将信道预约一段时间，其中包括发送数据帧和发送确认所需的时间。无论是数据帧，还是 RTS 帧和 CTS 帧，其持续时间字段都包含这段时间（以微秒为单位）。

<a id="b97"></a>

如 [图 7.26](net-7-3.md#b77) 所示，帧控制字段包含许多子字段。我们只简要介绍其中几个比较重要的子字段，更全面的讨论见 \[Wikipedia 802.11\_frame\_types 2024\]。类型和子类型字段用于标识 <span style="border-bottom:1px dotted currentColor" data-gap="733-5">802.11</span> 的控制帧和数据帧。控制报文包括我们在 [图 7.21](net-7-3.md#b41) 中见过的 RTS、CTS 和 ACK 报文。如 [第 7.3.4 节](net-7-3.md#b159) 所述，设备加入网络时会用到几种类型的控制帧。顾名思义，设备为节省电池电量而进入休眠状态时，会用到电源管理比特，详见 [第 7.3.6 节](net-7-3.md#b210)。

<a id="b98"></a>

## 7.3.3 5G 无线接入网

<a id="b99"></a>

本小节将介绍 <span style="border-bottom:1px dotted currentColor" data-gap="733-6">4G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="733-7">5G</span> 蜂窝网络中无线接入网（RAN）的几个关键方面。我们将大量用到本章前几节介绍的无线信道基础知识，特别是有关 OFDMA 的知识。这里主要讨论 <span style="border-bottom:1px dotted currentColor" data-gap="733-8">5G</span>，也会在适当之处涉及 <span style="border-bottom:1px dotted currentColor" data-gap="733-9">4G</span> LTE 蜂窝网络。

<a id="b100"></a>

### 5G 网络的总体架构

<a id="b101"></a>

在深入研究 <span style="border-bottom:1px dotted currentColor" data-gap="734-1">5G</span> 无线接入网本身之前，我们先来看看它在整个 <span style="border-bottom:1px dotted currentColor" data-gap="734-2">5G</span> 蜂窝网络中的位置。如 [图 7.28](net-7-3.md#b106) 所示，<span style="border-bottom:1px dotted currentColor" data-gap="734-3">5G</span> 蜂窝网络（以及 <span style="border-bottom:1px dotted currentColor" data-gap="734-4">4G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="734-5">3G</span> 蜂窝网络）有两个主要组成部分，即网络边缘和网络核心。

<a id="b102"></a>

- 无线接入网（RAN）。RAN 位于 <span style="border-bottom:1px dotted currentColor" data-gap="734-6">5G</span> 网络的边缘，由以下三部分组成：（i）最终用户的无线设备，蜂窝网络术语称之为用户设备（UE）；（ii）本地 <span style="border-bottom:1px dotted currentColor" data-gap="734-7">5G</span> 无线电信道，称为新空口（NR），这个名字大概是为了与“旧的”<span style="border-bottom:1px dotted currentColor" data-gap="734-8">4G</span> 无线电信道相区分；（iii）基站，称为下一代结点（gNB）。最终用户的无线设备通过上述信道连接到基站。如 [第 7.1 节](net-7-1.md) 所述，UE、NR 和 gNB 这几个名称晦涩难懂，不够直观，因此这里将采用更直观、含义更明确的名称，用“基站”代替“gNB”，用“用户设备”代替“UE”，用“无线信道”或“无线电信道”代替“NR”。RAN 在蜂窝网络中相当于 WiFi 无线局域网。它包含用户与外部网络之间的第一跳无线链路、无线用户设备以及一个 5G 基站。5G 基站类似于无线局域网中的 WiFi 接入点（AP），但功能丰富得多，也复杂、精密得多。

<a id="b103"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="735-1"><strong><em>5</em></strong></span>G 核心网。<span style="border-bottom:1px dotted currentColor" data-gap="735-2">5G</span> 核心网由位于 RAN 与蜂窝 <span style="border-bottom:1px dotted currentColor" data-gap="735-3">运营商</span> 网络对外网关之间的链路、路由器、服务器和核心网功能组成。

<a id="b104"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="735-4">5G</span> 核心网的独特之处在于它有一组控制和管理功能，称为 <span style="border-bottom:1px dotted currentColor" data-gap="735-5">5G</span> 核心网功能，可提供 RAN 接入和授权、用户设备移动性支持等 <span style="border-bottom:1px dotted currentColor" data-gap="735-6">5G</span> 服务。我们将在 [第 7.4 节](net-7-4.md) 中研究这些服务，它们在 [图 7.28](net-7-3.md#b106) 中用蓝色方框表示。实现这些核心网服务的位置因 <span style="border-bottom:1px dotted currentColor" data-gap="735-7">5G</span> 网络而异。例如，在小型专用 <span style="border-bottom:1px dotted currentColor" data-gap="735-8">5G</span> 网络中，实现核心网服务的服务器可以与基站设在一起，也可以部署在核心网中靠近 RAN 且物理上独立的小型数据中心（通常称为边缘云）里，还可以部署在距离很远的大型数据中心里。唯一的硬性要求是能通过 IP 访问这些服务。用户应用程序的代码也可以在基站或 <span style="border-bottom:1px dotted currentColor" data-gap="735-9">5G</span> 核心网中的服务器上运行，通过与 RAN 中的无线设备通信来实现应用服务。由于用户应用的客户机与服务器之间的流量始终留在蜂窝网络内部，这种做法称为本地分流。

<a id="b106"></a>

![图 7.28 · 5G 网络的主要组成部分 — 两个无线接入区域内的用户设备经各自的基站接入 5G 核心网。核心网连接到因特网。上方列出 AMF、UPF 等 11 项核心网功能。](../../assets/net/drawings/fig-7-28-zh.svg)

**图中表格**

核心网功能

| 缩写 | 功能 |
| --- | --- |
| AMF | 接入和移动性管理 |
| AUSF | 鉴权服务器 |
| SMF | 会话管理 |
| NSSF | 网络切片选择 |
| NRF | 网络存储库 |
| AF | 应用功能 |
| UPF | 用户平面 |
| PCF | 策略控制 |
| UDM | 统一数据管理 |
| NSSAAF | NSS 鉴权与授权 |
| NEF | 网络开放 |

<a id="b105"></a>

[图 7.28](net-7-3.md#b106)： 5G 网络的主要组成部分

<a id="b107"></a>

### 4G 与 5G 无线接入网的物理无线信道

<a id="b108"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="736-1">4G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="736-2">5G</span> 的 RAN 都采用我们在 [第 7.3.1 节](net-7-3.md#b2) 中研究过的 OFDMA 信道共享方式。在 4G 网络中，最小子信道带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="736-3">15 kHz</span>，在一个微时隙内传输一个符号所需的时间为 <span style="border-bottom:1px dotted currentColor" data-gap="736-4">66 μs</span>。<span style="border-bottom:1px dotted currentColor" data-gap="736-5">5G</span> 网络还规定了更大的子信道带宽（<span style="border-bottom:1px dotted currentColor" data-gap="736-6">30 kHz、60 kHz、120 kHz</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="736-7">240 kHz</span>），相应的微时隙长度按比例缩短。

<a id="b109"></a>

回想 [第 7.3.1 节](net-7-3.md#b2)，资源元素（RE）是单个 OFDMA 子载波频率上的一个微时隙。<span style="border-bottom:1px dotted currentColor" data-gap="736-8">4G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="736-9">5G</span> 网络都将频率和时间上相邻的 RE 组合成一个资源块（RB）。资源块是 <span style="border-bottom:1px dotted currentColor" data-gap="736-10">4G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="736-11">5G</span> 网络中发送设备或基站使用的最小信道资源单位。如 [图 7.29](net-7-3.md#b111) 所示，在 <span style="border-bottom:1px dotted currentColor" data-gap="736-12">4G</span> 网络中，一个 RB 包含 <span style="border-bottom:1px dotted currentColor" data-gap="736-13">84</span> 个符号，分布在 <span style="border-bottom:1px dotted currentColor" data-gap="736-14">12</span> 个相邻子载波和 <span style="border-bottom:1px dotted currentColor" data-gap="736-15">7</span> 个连续微时隙上。这是 <span style="border-bottom:1px dotted currentColor" data-gap="736-16">4G</span> 网络中将 RE 组合成 RB 的唯一方式。在 <span style="border-bottom:1px dotted currentColor" data-gap="736-17">5G</span> 网络中，将 RE 组合成 RB 则有多种不同的方式。

<a id="b111"></a>

![图 7.29 · 4G 资源块 — 10 MHz 信道内有 50 个并行资源块，每个占 180 kHz。下方放大的网格有 12 行、7 列，共 84 个资源元素。](../../assets/net/drawings/fig-7-29-zh.svg)

> 校注　底图小字标为 13 个子载波，实际画了 12 行、7 列。图 7.19 和本节正文的 84 个符号也与 12 × 7 相符。重绘采用 12 行。

<a id="b110"></a>

[图 7.29](net-7-3.md#b111)： 4G 资源块

> 校注　图中放大区域有 7 列、12 行，共 84 个资源元素。旁边的英文说明也写了 84，但把子载波数写成了 13，两处不一致。

<a id="b112"></a>

[图 7.29](net-7-3.md#b111) 还说明了信道与 RB 的关系。图中带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="737-1">10 MHz</span> 的信道由 <span style="border-bottom:1px dotted currentColor" data-gap="737-2">50</span> 个在时间上并行的 RB 组成，每个 RB 使用 <span style="border-bottom:1px dotted currentColor" data-gap="737-3">50</span> 个不同频率子信道中的一个。<span style="border-bottom:1px dotted currentColor" data-gap="737-4">4G</span> 网络的标准信道带宽有 <span style="border-bottom:1px dotted currentColor" data-gap="737-5">1.4、3、5、10、15</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="737-6">20 MHz</span>。5G 沿用了先前 <span style="border-bottom:1px dotted currentColor" data-gap="737-7">4G</span> 的所有信道定义，还定义了带宽高达 <span style="border-bottom:1px dotted currentColor" data-gap="737-8">400 MHz</span> 的信道。

<a id="b113"></a>

在 <span style="border-bottom:1px dotted currentColor" data-gap="737-9">4G/5G</span> 网络中，带宽聚合居然还有最后一个更高的层次！如 [图 7.30](net-7-3.md#b115) 所示，一个频段由一个或多个信道聚合而成，每个信道又由若干不同的子载波（子信道）组成。3GPP 定义了多种 <span style="border-bottom:1px dotted currentColor" data-gap="737-10">5G</span> 频段 \[3GPP TS 38.101-1 2024\]。回想 [第 7.2.1 节](net-7-2.md#b1)，各国政府通常通过拍卖，将这些频段内的许可频谱分配给蜂窝网络提供商。各国在这些频段内向运营商提供的频谱量有所不同。网络运营商获配一个频段后，就可以自行决定如何将该频段划分为信道，再将信道划分为子载波。

<a id="b115"></a>

![图 7.30 · 频段、信道和子载波 — 一个频段分成多个信道，每个信道又分成多个子载波。](../../assets/net/drawings/fig-7-30-zh.svg)

<a id="b114"></a>

[图 7.30](net-7-3.md#b115)： 频段、信道和子载波

<a id="b116"></a>

### 4G 与 5G 无线接入网中的物理和逻辑控制信道与数据信道

<a id="b117"></a>

上面我们主要讨论了物理无线电信道资源，即无线电频率、微时隙和 RB 结构。每个 RB 还有一个方向。从基站到用户设备的方向是下行方向，从用户设备到基站的方向是上行方向。正如我们在 [第 6 章](net-6.md) 讨论有线边缘网络（如有线电视网络）时看到的，下行流量通常远大于上行流量。在 <span style="border-bottom:1px dotted currentColor" data-gap="738-1">4G/5G</span> 网络中，下行流量与上行流量之比约为 <span data-gap="737-11">[…]</span> \[Sauter 2021; Mitra 2024\]。每个网络运营商都可以通过确定分配给各个方向的 OFDMA 时隙所占的比例，来设定下行与上行信道资源之比。这种方式称为时分双工（TDD）。也可以按频率对资源进行分组，将某一范围内的信道频率专用于上行或下行传输。这种方式称为频分双工（FDD）。

<a id="b118"></a>

确定了 RAN 中上行和下行 RB 的频率及时隙分配后，再将下行 RB 和上行 RB 各划分为三组。这些组分别称为下行物理信道和上行物理信道。每个物理信道中的 RB 都具有相同的用途。其中三个信道用于下行方向：

<a id="b119"></a>

- 物理下行共享信道（PDSCH）。该信道承载所有用户设备的全部下行用户平面数据，以及基站发往各用户设备的控制平面报文。

<a id="b120"></a>

- 物理下行控制信道（PDCCH）。这条信道用于通知用户设备，它们将在哪些 RB 上接收下行数据，以及可以使用哪些 RB 发送上行数据。

<a id="b121"></a>

- 物理广播信道（PBCH）。这条信道承载由基站广播的信息，用户设备需要这些信息才能发现并进而加入蜂窝网络，详见[第 7.3.4 节](net-7-3.md#b159)。

<a id="b122"></a>

还有 3 条信道用于上行方向。

<a id="b123"></a>

- 物理上行共享信道（PUSCH）。这条信道是与 PDSCH 对应的上行信道。它承载所有上行用户平面数据以及从用户设备发往基站的控制平面报文。

<a id="b124"></a>

- 物理随机接入信道（PRACH）。用户设备第一次加入网络时，使用这条信道请求与基站建立连接。顾名思义，设备使用随机接入方案接入这条信道。

<a id="b125"></a>

- 物理上行控制信道（PUCCH）。设备使用这条信道请求基站在 PUSCH 中为它分配 RB，以便日后用来向基站发送数据。PUCCH 还承载测量数据和用于可靠数据传输的链路层 ACK/NAK。

<a id="b126"></a>

在上行和下行方向还分别定义了多条逻辑信道，随后将它们映射到物理上行和下行信道上。在同一条逻辑信道上传送的所有信息在语义上都相互关联。详见 \[Sauter 2021; electronicsnotes 2024\]。看看这里对 <span style="border-bottom:1px dotted currentColor" data-gap="739-1">4G/5G</span> 逻辑和物理上行、下行信道的定义，想想[图 7.30](net-7-3.md#b115)中频段和信道的概念，再回顾一下[第 7.2 节](net-7-2.md)中对无线电信道特性的讨论，就不难发现，“信道”一词在不同语境中的含义大不相同，它也是无线网络中使用最频繁（甚至可能被滥用）的词之一！

<a id="b127"></a>

### 5G RAN 的无线链路层

<a id="b128"></a>

前面我们已经学习了 WiFi 链路层协议栈，现在来看看 <span style="border-bottom:1px dotted currentColor" data-gap="739-2">5G</span> RAN 中的链路层协议栈。

<a id="b129"></a>

[图 7.31](net-7-3.md#b131)展示了 <span style="border-bottom:1px dotted currentColor" data-gap="739-3">5G</span> RAN 协议栈，并展开显示了 <span style="border-bottom:1px dotted currentColor" data-gap="739-4">5G</span> 链路层的各个子层。注意，和 WiFi 一样，设备和基站的链路层都有用户平面和控制平面。用户平面的任务是在设备上的应用与基站之间双向传送链路层帧。控制平面的任务是控制和配置 RAN 的无线电资源，为用户平面的帧传输提供控制功能（如 ARQ 和服务质量），并提供其他服务，如设备移动性支持（[第 7.4.2 节](net-7-4.md#b18)）、网络附着（[第 7.3.4 节](net-7-3.md#b159)）和功率控制（[第 7.3.6 节](net-7-3.md#b210)）。由于链路层控制平面的操作通常涉及设备和基站中的控制功能之间的报文交换，[图 7.31](net-7-3.md#b131)用虚线表示无线链路两端各子层控制模块之间的逻辑连接。基站和用户设备之间发送的控制报文封装在链路层帧中，经一条适当的 5G 物理控制信道传送。

> 校注　本段把移动性指向第 7.4.2 节。该节讲用户面功能和隧道，5G 网络的切换过程见第 7.5.3 节。

> 另见　[第 7.5.3 节](net-7-5.md#b24) 5G 设备如何在基站之间切换

<a id="b131"></a>

![图 7.31 · 用户设备和基站中的 5G RAN 协议栈 — 用户平面采用 SDAP，控制平面采用 RRC。两者共用 PDCP、RLC、MAC 和物理层。虚线表示对等实体之间的逻辑连接。](../../assets/net/drawings/fig-7-31-zh.svg)

<a id="b130"></a>

[图 7.31](net-7-3.md#b131)： 用户设备和基站中的 5G RAN 协议栈

<a id="b132"></a>

[图 7.31](net-7-3.md#b131)显示，<span style="border-bottom:1px dotted currentColor" data-gap="740-1">5G</span> RAN 的链路层划分为以下几个子层。

<a id="b133"></a>

- 无线资源控制（RRC）是一项控制平面功能，负责（i）建立、维护和释放链路层逻辑信道，（ii）管理每台设备的链路层连接状态（[第 7.3.4 节](net-7-3.md#b159)和[第 7.3.6 节](net-7-3.md#b210)），（iii）管理设备移动性的某些方面（[第 7.4 节](net-7-4.md)），以及（iv）测量和报告信道质量（[第 7.3.5 节](net-7-3.md#b179)）。RRC 通过配置本地链路层和物理层的状态来完成这些工作，并使用 RRC 协议 \[3GPP RRC TS 38.331 2024\] 在基站与用户设备之间发送控制报文。

> 校注　第 7.4 节介绍核心网。这里提到的 5G 设备移动性管理可对照第 7.5.3 节及图 7.45。

> 另见　[第 7.5.3 节](net-7-5.md#b24) 5G 网络中的移动性管理 · [图 7.45](net-7-5.md#b30) 切换时无线接入网与核心网的操作

<a id="b134"></a>

- 服务数据适配协议（SDAP）位于链路层用户平面的最高子层。当需要为分组流提供服务质量保证时，SDAP 会分配 QoS 流标识符，并将这些流映射到底层无线电资源上。

<a id="b135"></a>

- 分组数据汇聚协议（PDCP）负责 IP 首部压缩，还可以选择执行加密和基于密码技术的报文完整性检验。

<a id="b136"></a>

- 无线链路控制（RLC）负责分段、重组和可靠的帧传输。它采用我们在 [第 3 章](net-3.md) 中学过的简单 ARQ（自动重传请求）协议，使用序号、循环冗余校验和 ACK/NACK 报文。

<a id="b137"></a>

- 媒体访问控制（MAC）子层负责调度基站与用户设备之间链路层用户平面帧和控制平面帧的传输。正如本节前面所述，这些帧中的数据被分割成较小的数据块，再映射到 OFDMA 资源块上进行传输。我们将在[第 7.3.5 节](net-7-3.md#b179)中讨论 MAC 调度。

<a id="b138"></a>

[图 7.26](net-7-3.md#b77)中的 WiFi 链路层帧相对简单，<span style="border-bottom:1px dotted currentColor" data-gap="741-1">5G</span> RAN 帧则复杂得多，这在很大程度上是因为链路层有多个子层。一个 <span style="border-bottom:1px dotted currentColor" data-gap="741-2">5G</span> 链路层帧包含一个 IP 数据报或一条 RRC 控制平面报文，外加 SDAP、PDCP、RLC 和 MAC 的首部字段。每个子层都添加自己的首部字段，通常包括一个区分用户报文和控制报文的比特、一个序号或标识符、一个有效载荷字段，以及实现该子层功能所需的其他字段。这里就不逐一详述这些字段了，有兴趣的读者可参阅各份 <span style="border-bottom:1px dotted currentColor" data-gap="741-4">3GPP</span> 链路子层协议文档的第 <span data-gap="741-3">[…]</span> 节 \[3GPP RRC TS 38.331 2024; 3GPP SDAP TS 38.300 2024; 3GPP PDCP TS 38.323 2024; 3GPP RLC TS 38.322 2024; 3GPP MAC TS 38.321 2024\]。

<a id="b139"></a>

[图 7.32](net-7-3.md#b141)展示了 <span style="border-bottom:1px dotted currentColor" data-gap="741-5">5G</span> 基站的链路层控制和分组处理流水线，再次强调了控制平面与用户平面的分离。我们还注意到，RRC 在其中起着核心控制作用。

<a id="b141"></a>

![图 7.32 · 5G 基站的 RAN 控制和分组处理流水线 — RRC 控制各处理阶段。控制报文从 PDCP 进入流水线，用户数据报从 SDAP 进入。下图标出基站、设备及核心网功能。](../../assets/net/drawings/fig-7-32-zh.svg)

<a id="b140"></a>

[图 7.32](net-7-3.md#b141)： 5G 基站的 RAN 控制和分组处理流水线

<a id="b142"></a>

在早期的 <span style="border-bottom:1px dotted currentColor" data-gap="742-1">2G、3G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="742-2">4G</span> 网络中，RAN 蜂窝基站采用一体化设计，实质上是由单一厂商提供、实现该代网络标准化功能的专用“盒子”。从 <span style="border-bottom:1px dotted currentColor" data-gap="742-3">5G</span> 开始，人们逐渐将 RAN 的功能“拆分”为多个功能单元，各单元通过标准化接口相互协作。这种拆分式体系结构允许多家厂商针对 <span style="border-bottom:1px dotted currentColor" data-gap="742-4">5G</span> 基站的不同部分提供相互竞争的实现，从而降低了市场准入门槛，促进了竞争和创新。这与我们在[第 5 章](net-5.md)中看到的推动 SDN 发展的一个主要动因类似。

<a id="b143"></a>

[图 7.33](net-7-3.md#b145)展示了如何按功能将 <span style="border-bottom:1px dotted currentColor" data-gap="742-5">5G</span> 基站拆分为无线单元（RU）、分布式单元（DU）和集中式单元（CU），以及每个单元所执行的 RAN 功能。这些功能单元部署在 RAN 的什么位置，是在基站中、边缘云中还是中心云中，由具体实现决定，通常取决于通信时延和实时通信要求。RU、DU 和 CU 已纳入 <span style="border-bottom:1px dotted currentColor" data-gap="742-6">3GPP 5G</span> 规范 \[3GPP TS 38.300; 3GPP TS 38.401\]，O-RAN 联盟又进一步规定了这些单元之间的接口，推进了这种拆分 \[O-RAN Architecture 2024; Polese 2023\]。

<a id="b145"></a>

![图 7.33 · 5G 基站的功能拆分 — 集中式单元包含 RRC、SDAP、PDCP。分布式单元包含 RLC、MAC 和部分物理层。无线单元包含其余物理层、数模转换和射频前端。下方两条回路分别表示实时和近实时要求。](../../assets/net/drawings/fig-7-33-zh.svg)

<a id="b144"></a>

[图 7.33](net-7-3.md#b145)： 功能拆分，将 5G 基站按功能划分为 3 个“单元”

<a id="b146"></a>

### 5G 无线接入网控制平面的实现

<a id="b147"></a>

将 <span style="border-bottom:1px dotted currentColor" data-gap="743-1">5G</span> 基站拆分为 RU、DU 和 CU 这几个功能单元，只是 <span style="border-bottom:1px dotted currentColor" data-gap="743-2">5G</span> 中两种拆分方式之一。另一种拆分发生在 <span style="border-bottom:1px dotted currentColor" data-gap="743-3">5G</span> 控制平面中。具体来说，由于 RRC 控制平面与用户平面彼此分离（非常类似于因特网控制平面与数据平面的分离），因此可以采用类似 SDN 的现代方法来实现标准化的 RRC 功能。

<a id="b148"></a>

[图 7.34](net-7-3.md#b150)展示了 RAN 控制平面的一种类似 SDN 的实现。将[图 7.33](net-7-3.md#b145)中示意的一体化 RRC 实现与[图 7.34](net-7-3.md#b150)中的 SDN RRC 实现做一番比较，颇有启发。特别是，只要[图 7.34](net-7-3.md#b150)中重构后的实现提供了[图 7.33](net-7-3.md#b145)中面向移动核心网和用户平面的所有功能接口，那么从 <span style="border-bottom:1px dotted currentColor" data-gap="743-4">5G</span> 网络其他组件的角度看，这两种实现就没有任何区别。

<a id="b150"></a>

![图 7.34 · SD-RAN，软件定义的 RAN 控制平面 — 重构后的 RRC 包含控制平面代理、具有 R-NIB 的实时智能控制器和处理负载均衡、切换、QoS 等的 xApp。](../../assets/net/drawings/fig-7-34-zh.svg)

<a id="b149"></a>

[图 7.34](net-7-3.md#b150)： SD-RAN，软件定义的 RAN 控制平面

<a id="b151"></a>

SD-RAN 控制器通常包括[图 7.34](net-7-3.md#b150)所示的以下几个主要组成部分。

<a id="b152"></a>

- 一个控制平面代理，负责在 RAN 和 <span style="border-bottom:1px dotted currentColor" data-gap="744-2">5G</span> 核心网的控制平面之间实现符合 <span style="border-bottom:1px dotted currentColor" data-gap="744-1">3GPP</span> 规范的接口。具体来说，RAN 的控制平面代理必须针对[图 7.28](net-7-3.md#b106)所示的每个核心网功能实现明确定义的基于服务的接口。我们将在[第 7.4 节](net-7-4.md)中讨论这些核心网功能。

<a id="b153"></a>

- 一个实时智能控制器（RIC），其作用类似于[图 5.14](net-5-5.md#b7)中的 SDN 控制器。RIC 本身有 3 个主要组成部分。

<a id="b154"></a>

- 一个负责向 RAN 数据平面组件传送命令的底层通信层。

<a id="b155"></a>

- 一个覆盖整个 RAN 的状态管理层。RIC 做出控制决策时，需要掌握每台用户设备的信道状态、连接状态和身份信息，以及 QoS 要求等许多方面的最新信息。这些信息存储在本地 RAN 结点信息库（R-NIB）中。

<a id="b156"></a>

- 一个连接一组应用层控制进程的接口。

<a id="b157"></a>

- 一组 RIC 控制进程，负责就负载均衡、设备切换、QoS 保障等做出 RAN 控制决策。用 OpenRAN 的术语来说，这些进程称为 xApp。它们能够访问 R-NIB 中的信息，并分别实现为独立的软件 <span style="border-bottom:1px dotted currentColor" data-gap="745-1">进程，在 RIC 本身之外运行，如图 7.34 所示。</span>

> 另见　[图 7.34](net-7-3.md#b150) 软件定义的无线接入网控制平面

<a id="b158"></a>

关于 <span style="border-bottom:1px dotted currentColor" data-gap="745-2">5G</span> RAN 软件化的深入讨论，参见 \[Peterson 2024\]。

<a id="b159"></a>

## 7.3.4 发现与接入无线网络

<a id="b160"></a>

详细讨论了蜂窝 RAN 和 WiFi 局域网之后，现在我们来关注任何边缘网络都需要的一项能力。无论是有线以太网局域网、<span style="border-bottom:1px dotted currentColor" data-gap="745-3">5G</span> RAN 还是 WiFi 无线局域网，设备都必须能够检测到网络基础设施的存在并“附着”到该网络。这个过程称为网络关联。

<a id="b161"></a>

### 信标广播

<a id="b162"></a>

无论在 <span style="border-bottom:1px dotted currentColor" data-gap="745-4">5G</span> 网络中还是在 WiFi 网络中，基站都会周期性地发送信标报文，宣告接入网络的存在，并通告其特性，如网络名称、传输能力（如传输速率）以及无线电信道的物理层参数。希望附着到网络的设备会被动扫描各条可能的无线信道，寻找这样的信标报文。

<a id="b163"></a>

无线网络标准没有规定设备使用什么算法从通告的网络中选择一个进行关联。这一选择由你（设备或用户）或无线设备的固件和软件设计者决定。通常，设备可以选择与最近关联过的网络关联，也可以从有序列表中进行选择，还可以选择加入信号最强的网络。在公共 <span style="border-bottom:1px dotted currentColor" data-gap="746-1">5G</span> 网络中，设备几乎总是优先与这样一个 <span style="border-bottom:1px dotted currentColor" data-gap="746-2">5G</span> 网络关联，即该网络的运营商向设备发放了 SIM 卡，而且该设备订购了该运营商的付费服务套餐。

<a id="b164"></a>

### 接入 Wi-Fi 网络

<a id="b165"></a>

WiFi 设备扫描可用网络并选定要关联的 AP 后，会向该 AP 发送一个 <span style="border-bottom:1px dotted currentColor" data-gap="746-3">802.11</span> 关联请求帧。AP 则以一个关联响应帧作答，如 [图 7.35](net-7-3.md#b167) 所示。正如 [第 8.8 节](net-8-8.md) 中所述（[图 7.35](net-7-3.md#b167) 中未画出），设备收到信标后，会使用 WPA（WiFi 保护接入）安全机制向网络验证自己的身份。这一步可以在关联之前或之后进行。

<a id="b167"></a>

![图 7.35 · 与 WiFi 网络关联 — H1 收到两个 AP 的信标帧，选择 AP 2，向它发出关联请求并收到关联响应。](../../assets/net/drawings/fig-7-35-zh.svg)

**图中表格**

与 WiFi 网络关联

| 步骤 | 帧 |
| --- | --- |
| 1 | 各 AP 发送信标帧 |
| 2 | H1 向选定的 AP 发送关联请求帧 |
| 3 | 选定的 AP 向 H1 发送关联响应帧 |

<a id="b166"></a>

[图 7.35](net-7-3.md#b167)： 与 WiFi 网络关联

<a id="b168"></a>

一旦与 WiFi AP 关联，设备就希望加入该 AP 所属的子网（这里的子网指 [第 4.3.3 节](net-4-3.md#b66) 中 IP 编址意义上的子网）。因此，设备通常会通过 AP 向该子网发送 DHCP 发现报文（见 [图 4.21](net-4-3.md#b43)），以获得该子网中的一个 IP 地址。获得地址后，在外界看来，该设备就只是一台在该子网中拥有 IP 地址的普通设备了。

> 另见　[第 4.3.2 节](net-4-3.md#b17) IPv4 子网与 DHCP 地址分配 · [图 4.24](net-4-3.md#b63) DHCP 发现报文与后续交互

<a id="b169"></a>

### 接入 5G 网络

<a id="b170"></a>

设备接入 <span style="border-bottom:1px dotted currentColor" data-gap="747-1">5G</span> 网络、获得专供自己使用的无碰撞控制信道和数据信道的过程，比接入 WiFi 网络要复杂一些。具体而言，<span style="border-bottom:1px dotted currentColor" data-gap="747-2">5G</span> 设备需要经过多个步骤才能获得所需的信息，不能只靠寻找一条包含加入接入网所需全部信息的信标报文。[图 7.36](net-7-3.md#b177) 展示了这一过程：

<a id="b171"></a>

<strong>1.</strong> 每个基站都广播多项信息，供设备决定是否加入某个网络。设备首先找到网络的主同步信号（PSS），用它使自己的时钟与基站的时钟同步。随后，设备找到提供初始网络标识符的辅同步信号（SSS）。每个 <span style="border-bottom:1px dotted currentColor" data-gap="747-6">5G</span> 基站每隔 <span style="border-bottom:1px dotted currentColor" data-gap="747-3">5 ms</span> 就在每个 <span style="border-bottom:1px dotted currentColor" data-gap="747-5">5G</span> 信道中心的 <span style="border-bottom:1px dotted currentColor" data-gap="747-4">127</span> 个子载波上广播 PSS 和 SSS。接下来，设备获取该信道的主信息块（MIB），其中包括子载波间隔以及该小区是否允许关联等信息。PSS、SSS 和 MIB 共同组成系统信号块（SSB）。有了这些信息，设备就能找到并接收多达 <span data-gap="747-7">[…]</span> 个系统信息块（SIB），从中了解 <span style="border-bottom:1px dotted currentColor" data-gap="747-8">5G</span> 网络及其运行情况。其中最重要的是 SIB1，它每隔 <span data-gap="747-9">[…]</span> 发送一次，包含以下内容：

<a id="b172"></a>

- 运营该信道的运营商的移动国家码（MCC）和移动网络码（MNC），

<a id="b173"></a>

- 基站标识符，以及

<a id="b174"></a>

- 可接受的最低接收电平（信道质量）。

<a id="b175"></a>

<strong>2.</strong> 现在假设设备决定与这个 <span style="border-bottom:1px dotted currentColor" data-gap="748-1">5G</span> 网络关联。然而，基站甚至还不知道该设备的存在，设备也尚未获分配任何可用于与基站通信的上行 RB。因此，设备利用小区的上行随机接入信道发送无线资源控制（RRC）连接建立请求（基本思想类似于 <span style="border-bottom:1px dotted currentColor" data-gap="748-2">图 7.35 中的 802.11 关联请求）。如图 7.36 所示，在第 3 步中，基站返回 RRC 连接建立响应。</span>

> 另见　[图 7.35](net-7-3.md#b167) WiFi 网络的关联请求与响应 · [图 7.36](net-7-3.md#b177) 5G 网络中的 RRC 连接建立过程

<a id="b177"></a>

![图 7.36 · 与 5G 网络关联 — H1 接收两个 5G 网络的 SSB 和 SIB，向基站 2 发送 RRC 连接建立请求并收到响应。](../../assets/net/drawings/fig-7-36-zh.svg)

<a id="b176"></a>

[图 7.36](net-7-3.md#b177)： 与 5G 网络关联

<a id="b178"></a>

此时，用户设备与基站已能在 RAN 中相互交换控制报文。但设备仍然没有加入 <span style="border-bottom:1px dotted currentColor" data-gap="748-3">5G</span> 网络（！），因为它既未向网络表明自己的身份，也未通过身份鉴别，甚至还没有 IP 地址。等到讨论 <span style="border-bottom:1px dotted currentColor" data-gap="748-5">5G</span> 核心网（[第 7.4 节](net-7-4.md)）和身份鉴别（[第 8.8 节](net-8-8.md)）时，我们将看到设备如何完成加入 <span style="border-bottom:1px dotted currentColor" data-gap="748-4">5G</span> 网络的过程。

<a id="b179"></a>

## 7.3.5 无线接入网与无线局域网中的传输调度

<a id="b180"></a>

MAC 层最重要的功能之一，就是调度从基站到用户设备的下行方向以及反向的上行方向上数据的发送顺序。这是 MAC 调度器的职责。在密集部署场景中（即在 <span style="border-bottom:1px dotted currentColor" data-gap="749-1">4/5G</span> 网络和采用 OFDMA 的 WiFi <span style="border-bottom:1px dotted currentColor" data-gap="749-2">6/7</span> 部署中），同一时刻可能有几十甚至几百个用户有数据要发送，因此 MAC 调度器尤为重要。我们这里将着重讨论基站设有集中式 MAC 调度器的场景。在纯随机接入环境中，传输的分布式调度也是一个值得研究的课题（例如，见 \[Liang 2010\]），但这里不作讨论。

<a id="b181"></a>

回想一下，我们在 [第 4.2.5 节](net-4-2.md#b64) 中研究过有线环境下的链路层调度。当时我们看到，链路层的总体性能（例如，以通过该链路的所有流量的总吞吐量来衡量）基本上与帧的发送顺序无关，因为无论具体选择发送哪些帧，每秒发送的帧数都是固定的。然而，在无线环境中，情况就大不一样了！正如我们在 [第 7.2 节](net-7-2.md) 中学到的，与距离远且受多径效应影响的设备相比，基站向距离近且视距路径上无遮挡的设备发送数据时，可以采用更高的速率（使用比特率更高的调制方案）。因此，无线局域网和 RAN 的吞吐量取决于调度器选择哪些设备作为发送方和接收方。MIMO 空间复用和空间分集为向某一接收方发送单个或多个数据流提供了更多的选择。波束成形又提供了另一种可能，即同时向不同的接收方集合发送数据。当然，信道特性还在随时间不断变化。因此，无线链路层的总体性能在很大程度上取决于 MAC 调度器的选择！

<a id="b182"></a>

由于 <span style="border-bottom:1px dotted currentColor" data-gap="749-3">3GPP</span> 标准和 WiFi 标准都没有强制规定（甚至没有描述）MAC 调度算法，采用哪种调度算法完全由网络运营商决定。因此，调度也就成了网络提供商得以脱颖而出的“独门秘方”之一。事实上，许多无线 <span data-gap="749-4">[…]</span>

<a id="b183"></a>

MAC 调度有四个关键的考虑因素：

<a id="b184"></a>

- 信道质量感知。调度器作出调度决策时，是否考虑基站与设备之间无线电信道质量的估计值或测量值？由于与基站之间无线电信道质量高的设备可以更高速率收发数据，网络优先向那些与基站之间的无线电信道质量高的设备发送数据，就可以获得更高的总吞吐量。

<a id="b185"></a>

- 设备间的公平性。调度器是否在设备之间提供一定程度的公平性（例如，吞吐量大致相等）？如果是，“公平”指的又是什么？例如，只向信道质量最高的设备发送数据的调度策略或许能获得很高的吞吐量，却无法保证设备间吞吐量的公平性。为了保证公平性，可能要付出总吞吐量有所降低的“代价”（相对于不考虑公平性时所能达到的最大吞吐量而言）。

<a id="b186"></a>

- 不同流量类别之间的优先级。调度器是否区别对待控制平面流量和用户平面流量？例如，是否给予前者比后者更高的优先级，或为其中一类或两类流量规定一个固定的最低信道资源量？调度器是否区分有实时性要求的流量（如控制应用、交互式语音和视频）与非实时流量（如网页浏览）？我们先前在 [第 4.2.5 节](net-4-2.md#b64) 中对优先级调度的讨论也适用于这里。

<a id="b187"></a>

- 服务质量（QoS）感知。调度器作出的调度决策能否为网络中的设备提供服务质量（性能）保证？

<a id="b188"></a>

多年来，人们撰写了数千篇研究论文，提出的 MAC 调度算法也几乎有这么多。这里我们采用 \[Capozzi 2012\] 中的记号，只介绍几种有代表性的算法。有关 MAC 调度算法的综述，见 \[Capozzi 2012; Haque 2023\]。

<a id="b189"></a>

[图 7.37](net-7-3.md#b191) 展示了四种不同的 MAC 调度算法，图中画出了在基站排队等候发往六个下游设备的数据（即链路层帧）。这里我们着重讨论从基站到与之关联的设备的下行传输调度。不过，我们的讨论同样适用于上行信道，因为基站也负责调度上行信道，并告知各设备它们可以使用哪些上行信道资源以及何时可以使用。对于 OFDMA 下行信道，从当前调度时刻到下一调度时刻之间，发往哪个设备的排队帧将在哪些资源块（RB）上传输，取决于调度器的决策。在 <span style="border-bottom:1px dotted currentColor" data-gap="751-1">4G/5G</span> 系统中，每隔 <span style="border-bottom:1px dotted currentColor" data-gap="751-2">1 ms</span> 就作出一次调度决策。在 <span data-gap="751-3">[…]</span> 中，相邻调度决策之间的时间间隔还可以更短 \[Qualcomm 2021\]。

> 校注　关于较短的调度间隔，可参看第 736 页对 4G 和 5G 的比较。5G 还允许采用更宽的子信道和相应更短的微时隙。该段说明的是物理层的时间单位，无法据此确定本句所缺的技术名称。

<a id="b191"></a>

![图 7.37 · 四种 MAC 调度算法 — 每个调度器从六个用户队列接收数据。四种调度方式分别采用轮询、信道质量估计值、各用户平均吞吐量以及后两者的组合。](../../assets/net/drawings/fig-7-37-zh.svg)

<a id="b190"></a>

[图 7.37](net-7-3.md#b191)： 四种 MAC 调度算法及其使用的测量值

<a id="b192"></a>

### 轮转调度（RR）

<a id="b193"></a>

回想一下我们在 [第 4.2.5 节](net-4-2.md#b64) 中对有线环境下轮转（RR）调度的讨论。在无线环境中，RR 在下一轮传输中为每个设备分配相同数目的 RB。RR 既不感知信道状况，也不感知 QoS。由于各设备分得的 RB 数相同，就轮流发送的机会而言，RR 是公平的。但不同设备的信道状况可能不同，因而实际达到的吞吐量也不同，所以 RR 未必能保证吞吐量公平。

<a id="b194"></a>

### 最大吞吐量调度（MT）

<a id="b195"></a>

在[图 7.37](net-7-3.md#b191)(b) 所示的 MT 调度中，对于每个 RB，基站在有数据要发送的用户设备中，将该 RB 分配给测得该 RB 信道质量最高的设备。确定信道质量的方法有很多。在 <span style="border-bottom:1px dotted currentColor" data-gap="752-1">5G</span> 网络中，基站周期性地在资源块的已知位置上广播参考信号符号。设备根据测得的这些参考信号的接收情况，周期性地发送一个 <span style="border-bottom:1px dotted currentColor" data-gap="752-2">4 比特的</span> 信道质量指示（CQI）。

<a id="b196"></a>

在 MT 调度中，基站在每个调度时刻 $t$ 都计算以下量：

<a id="b197"></a>

$\widehat{T}_{i,k}(t)$：设备 $i$ 在时刻 $t$ 使用 $\text{第 }k\text{ 个}$ RB 时的预期吞吐量。$\widehat{T}_{i,k}(t)$ 根据各设备 $i$ 上报的 CQI 计算得出。CQI 决定采用哪种调制技术（例如，见 \[3GPP 38.214 2024\] 中的表 5.2.2.1），进而决定资源块 $k$ 中每个传输符号所携带的比特数。

<a id="b198"></a>

接着，MT 调度器在所有 RB 中找出上报信道质量最高的设备 $i$ 以及对应的 RB $k$：

<a id="b199"></a>

$$
(i,k)\in\underset{j,r}{\operatorname{arg\,max}}\;\widehat{T}_{j,r}(t)
$$

<a id="b200"></a>

并将 $\mathrm{RB}\ k$ 分配给设备 $i$。不断重复这一过程，直到所有 RB 都分配完毕。注意，MT 调度能够感知信道状况，却并不公平。事实上，在最不公平的情形下，只要有足够多的数据要发往信道质量在所有设备中最高的那台设备，所有可用的 RB 就可能全都分配给它！

<a id="b201"></a>

### 盲均等吞吐量调度（BET）

<a id="b202"></a>

[图 7.37](net-7-3.md#b191)(c) 所示的 BET 调度算法明确以公平为目标，力求为所有用户设备提供相等的平均吞吐量。在 BET 中，调度器维护着对设备平均吞吐量的估计值。设 $T_i(t)$ 为在时间段 $t$ 内测得的设备 <span style="border-bottom:1px dotted currentColor" data-gap="753-2"><em>i</em></span> 实际达到的吞吐量。则设备 <em>i</em> 在时刻 $t$ 的吞吐量的指数加权移动平均值（EWMA）$\overline{T}_i(t)$ 为：

<a id="b203"></a>

$$
\overline{T}_i(t)=(1-b)\,\overline{T}_i(t-1)+b\,T_i(t)
$$

<a id="b204"></a>

其中，参数 $b\;(0\lt b\lt 1)$ 决定了计算平均吞吐量时 $T_i$() 近期取值的相对重要性。b 越大，近期取值的权重就越大。你也许还记得，我们在[第 3.5.3 节](net-3-5.md#b47)学习 TCP 如何估计往返时间时就遇到过这个 EWMA 公式。BET 的做法很简单，它在基站中有数据排队等待发送的设备中，选出吞吐量最小的设备，将一个 RB 分配给它。重复这一过程，直到分配完所有 RB。BET 调度明确追求吞吐量公平，不考虑 QoS。由于它使用每台设备实际获得的吞吐量（取决于信道质量），也可以说它在一定程度上感知了信道状况。

<a id="b205"></a>

### 比例公平调度（PF）

<a id="b206"></a>

PF 调度力求在性能（吞吐量）最大化和设备间的公平性之间取得平衡。设 $\widehat{T}_{i,k}(t)$ 和 $\overline{T}_i(t)$ 的定义与前面相同。在每个调度时刻 $t$，PF 调度器找出使下式成立的设备 $i$ 和资源块 $k$

<a id="b207"></a>

$$
(i,k)\in\underset{j,r}{\operatorname{arg\,max}}\;\frac{\widehat{T}_{j,r}(t)}{\overline{T}_j(t-1)}
$$

<a id="b208"></a>

然后将 RB $k$ 分配给设备 $i$。PF 背后的直观道理很清楚。由于 $\widehat{T}_{i,k}(t)$ 出现在待最大化表达式的分子中，吞吐量越高，表达式的值就越大。类似地，由于 $\overline{T}_i(t-1)$ 出现在分母中，用户设备的平均吞吐量较低也会使表达式的值增大，因而有利于此前吞吐量较低的设备。重复这一过程，直到分配完所有 RB。注意，PF 调度能够感知信道状况，并力求达到一定程度的公平。

<a id="b209"></a>

以上对 WLAN 和 RAN 调度的讨论还只是触及皮毛。其他调度规则、通过硬性或软性资源预留提供服务质量保证 \[Prasad 2023\]、优先级调度、实时流量调度以及虚拟化调度 \[Peterson 2024\]，也都是这一领域的重要课题。

<a id="b210"></a>

## 7.3.6 能耗考量——唤醒与休眠

<a id="b211"></a>

能量是无线移动设备中的宝贵资源，因此许多无线网络都专门提供了电源管理功能，让设备尽量缩短侦听、发送和接收功能以及其他电路必须处于“开启”状态的时间。为此，设备通常会在休眠和唤醒两种状态之间交替（就像课堂上打瞌睡的学生！），有事做就醒来，没事做就休眠。测量表明，LTE 无线收发器在发送或接收（或等待接收）时的能耗在 <span data-gap="754-5">[…]</span> 到 <span data-gap="754-6">[…]</span> 之间，而关闭时低于 <span data-gap="754-7">[…]</span>，约为开启时能耗的百分之一 \[Huang 2012\]。测量还表明，在运行热门应用的 <span data-gap="754-10">[…]</span> 和 <span data-gap="754-11">[…]</span> 设备中，用于 <span data-gap="754-12">[…]</span> 的能耗占比从 <span data-gap="754-8">[…]</span> 到超过 <span data-gap="754-9">[…]</span> 不等。

<a id="b212"></a>

通过无线收发器的休眠和唤醒周期进行能量管理，主要有以下两种方法。

<a id="b213"></a>

- 在协调式休眠和唤醒方法中，设备与基站之间通过协议协调设备的休眠和唤醒周期。双方都知道设备当前处于休眠还是唤醒状态，也知道设备下一次预定的唤醒时间。掌握了这些信息，基站就可以把到达的、以休眠设备为目的地的数据报排入队列，等设备醒来时再把这些数据报发给它。WiFi 和 <span style="border-bottom:1px dotted currentColor" data-gap="755-1">5G</span> 网络都采用协调式休眠和唤醒方法。

<a id="b214"></a>

- 在非协调式的醒来即发方法中，设备只有在有数据要发送时才会醒来。例如，某个物联网设备可能偶尔要通过基站将传感器读数发送给一台日志服务器。设备醒来并发送数据后，可以等待基站给它发来应答报文，然后再次休眠，直到需要发送下一个传感器读数。蓝牙（[第 7.5.1 节](net-7-5.md#b1)）、LoRaWAN（见[第 7.5.3 节](net-7-5.md#b24)）和 <span style="border-bottom:1px dotted currentColor" data-gap="755-2">4G</span> LTE 窄带物联网（NB-IoT）网络都采用非协调式的醒来即发方法。

> 校注　原页把蓝牙和 LoRaWAN 分别指向第 7.5.1 节和第 7.5.3 节。本版的对应内容见第 7.6.1 节和第 7.6.3 节。

> 另见　[第 7.6.1 节](net-7-6.md#b1) 蓝牙网络 · [第 7.6.3 节](net-7-6.md#b38) 物联网中的 LoRaWAN

<a id="b215"></a>

### IEEE 802.11 网络中的协调休眠与唤醒

<a id="b216"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="755-3">802.11</span> 网络自问世以来就具备电源管理功能。WiFi 设备将 <span style="border-bottom:1px dotted currentColor" data-gap="755-4">802.11</span> 帧首部（见[图 7.26](net-7-3.md#b77)）中的电源管理比特置为 <span style="border-bottom:1px dotted currentColor" data-gap="755-5">1</span>，向接入点表明自己即将休眠。由于 AP 根据置位的电源管理比特得知设备即将休眠，AP 会缓存此后到达的、以该休眠设备为目的地的所有帧，直到该设备醒来。WiFi 设备醒来时，会扫描 AP 发出的含有流量指示图（TIM）的信标帧。TIM 指明哪些休眠设备有帧缓存在 AP 中，正等待发往这些设备。如果没有为该设备缓存的帧，它就可以再次休眠。否则，设备会发送轮询请求报文给 <span style="border-bottom:1px dotted currentColor" data-gap="756-1">AP，请求它发送缓存的帧。</span>

> 中文第 8 版第 387 页　（仅供参校）第 8 版将帧首部的电源管理比特置为 1 表示即将休眠，并说明 AP 会为休眠的设备缓存帧。

<a id="b217"></a>

近来，<span style="border-bottom:1px dotted currentColor" data-gap="756-2">802.11</span> 又增加了多项电源管理功能。<span style="border-bottom:1px dotted currentColor" data-gap="756-3">WiFi 6</span> 引入了目标唤醒时间（TWT），允许设备与 AP 协商休眠期的长度。在设备可能仅偶尔上报传感器读数的物联网环境中，这一功能很有价值。TWT 的最大值是 <span data-gap="756-4">[…]</span>、<span data-gap="756-5">[…]</span> 个月、<span data-gap="756-6">[…]</span> 天、<span data-gap="756-7">[…]</span> 小时、<span data-gap="756-8">[…]</span> 分 <span data-gap="756-9">[…]</span> 秒，一觉可真够长的！专为物联网应用设计的 <span style="border-bottom:1px dotted currentColor" data-gap="756-10">IEEE 802.11</span>ah 标准（见[第 7.5.3 节](net-7-5.md#b24)）继承了 <span data-gap="756-11">[…]</span> 的节能功能，还增加了缩短首部等改进措施，以进一步节省能量。\[Guerin 2023\] 对 WiFi 的现代节能机制作了全面而易懂的介绍。

> 校注　此处原引第 7.5.3 节。本版讨论物联网及 802.11ah 的位置是第 7.6.3 节。

> 另见　[第 7.6.3 节](net-7-6.md#b38) IEEE 802.11ah 在物联网中的应用

<a id="b218"></a>

### 5G 网络中的协调休眠与唤醒

<a id="b219"></a>

与 WiFi 一样，当用户设备没有数据要发送或接收时，就没有理由让它的无线收发器一直“开着”。因此，<span style="border-bottom:1px dotted currentColor" data-gap="756-12">5G</span> 网络中的用户设备也可以像 WiFi 设备一样交替休眠和唤醒。<span style="border-bottom:1px dotted currentColor" data-gap="756-13">5G</span> 设备的休眠和唤醒周期有两种形式，大致相当于浅睡（也许就像小睡片刻）和较深的睡眠。

<a id="b220"></a>

[图 7.38](net-7-3.md#b222)展示了浅度休眠周期的结构，称为连接态下的非连续接收（DRX）。这种浅度休眠分为两个阶段，即短 DRX 周期和长 DRX 周期。顾名思义，两个阶段的区别仅在于休眠时间的长短，目的是在时延与能耗之间做出权衡。这里的时延是指发往该设备的数据报到达基站后，设备还要等多久才能收到这些数据报。能耗则来自开启无线收发器、检查是否有待进行的下行传输以及关闭无线收发器。

<a id="b222"></a>

![图 7.38 · 用户设备的短 DRX 周期和长 DRX 周期 — 设备先进入短 DRX 周期，随后进入长 DRX 周期。基站缓存到达的分组，待设备醒来并接受调度后再传送。](../../assets/net/drawings/fig-7-38-zh.svg)

<a id="b221"></a>

[图 7.38](net-7-3.md#b222)： 用户设备的浅度休眠周期，包括短 DRX 周期和长 DRX 周期

<a id="b223"></a>

在[图 7.38](net-7-3.md#b222)的例子中，用户设备在 <span style="border-bottom:1px dotted currentColor" data-gap="757-1"><em>t</em><sub>0</sub></span> 时刻收到基站发来的数据，并启动一个活动计时器。到 <span style="border-bottom:1px dotted currentColor" data-gap="757-2"><em>t</em><sub>1</sub></span> 时刻，由于设备从 <span style="border-bottom:1px dotted currentColor" data-gap="757-3"><em>t</em><sub>0</sub></span> 起既没有收到任何数据，也没有数据要发送，活动计时器超时，设备进入短 DRX 休眠周期。每个短 DRX 周期结束时，设备都会醒来，检查基站是否通告了有数据等待发给它，或者自己是否有数据要发送。在这个例子中，由于该设备在连续几个短休眠周期内都没有活动，它随即在 <span style="border-bottom:1px dotted currentColor" data-gap="757-4"><em>t</em><sub>2</sub></span> 时刻进入长 DRX 休眠周期。在每个较长的休眠周期结束时，设备同样会醒来检查是否有数据要接收或发送。在 <span style="border-bottom:1px dotted currentColor" data-gap="757-5"><em>t</em><sub>3</sub></span> 时刻，一个要发往该设备的分组到达基站，因设备正在休眠，分组被缓存起来。当这个长休眠周期在 <span style="border-bottom:1px dotted currentColor" data-gap="757-6"><em>t</em><sub>4</sub></span> 时刻结束时，设备醒来，发现基站正在通告有数据要发给它，于是进入活跃状态，最终在 <span style="border-bottom:1px dotted currentColor" data-gap="757-7"><em>t</em><sub>5</sub></span> 时刻收到基站发来的数据，并重新启动不活动计时器。在这个例子中，到达的分组因设备休眠而增加的时延等于 $t_4$ – $t_3$。

> 校注　本段开头使用 activity timer，末尾使用 inactivity timer。图 7.38 在启动和超时两处均标为 inactivity timer，指同一个计时器。

<a id="b224"></a>

除了[图 7.38](net-7-3.md#b222)所示的 DRX 周期，用户设备还有持续时间更长、休眠程度更深的其他状态。经过更长时间的不活动后，设备可以进入空闲态或非激活态。在这些状态下，设备必须执行额外的步骤，在 RAN 中恢复活跃状态，才能发送或接收用户数据。详情参见 \[Hailu 2019; Developedia 2021; Sauter 2021\]。

<a id="b225"></a>

### LoRaWAN 中无须协调的唤醒即发送机制

<a id="b226"></a>

LoRa（见[第 7.5.3 节](net-7-5.md#b24)）\[Sematech 2019a, 2019b; Sinha 2017\] 是一种低功耗、低比特率的无线联网技术，适用于较简单的物联网设备。这类设备的典型任务是向附近的网关上报传感器测量数据，网关通常在距设备几千米以内。最简单的一类 LoRa 设备称为 A 类设备，利用无线收发器以非协调式的醒来即发方式完成这一任务。有数据要发送的设备只需醒来，直接发送数据，无须与网关结点协调（甚至无须知道是否有网关结点存在），然后可选择等待网关结点发来下行数据，随后再次休眠。这里，节省设备能量是首要考虑因素。设备通常处于休眠状态，只偶尔为了发送数据而主动醒来。

> 校注　原页引用第 7.5.3 节。本版对 LoRa 的进一步介绍见第 7.6.3 节。

> 另见　[第 7.6.3 节](net-7-6.md#b38) LoRa 和 LoRaWAN 在物联网中的应用

<a id="b227"></a>

[图 7.39](net-7-3.md#b229)展示了 LoRa 醒来即发的工作过程。在 <span style="border-bottom:1px dotted currentColor" data-gap="758-1"><em>t</em><sub>0</sub></span> 时刻，LoRa 物联网设备醒来，向 LoRa 网关发送一个 LoRa 帧（例如，其中含有传感器测量值）。设备接着查看是否有来自网关的报文，因未收到任何报文，便在 <span style="border-bottom:1px dotted currentColor" data-gap="758-2"><em>t</em><sub>1</sub></span> 时刻再次休眠。在 <span style="border-bottom:1px dotted currentColor" data-gap="758-3"><em>t</em><sub>2</sub></span> 时刻，网关有一条报文要发给物联网设备，但必须等到该设备下次与它联系（在 <span style="border-bottom:1px dotted currentColor" data-gap="758-4"><em>t</em><sub>3</sub></span> 之后）时才能发送。设备在 <span style="border-bottom:1px dotted currentColor" data-gap="758-5"><em>t</em><sub>4</sub></span> 时刻收到网关发来的报文，并在 <span style="border-bottom:1px dotted currentColor" data-gap="758-6"><em>t</em><sub>5</sub></span> 时刻再次休眠。

<a id="b229"></a>

![图 7.39 · LoRa 的醒来即发方式 — 设备两次醒来都先发送上行帧。第二次醒来时，网关才能向设备发送等待中的下行控制报文。](../../assets/net/drawings/fig-7-39-zh.svg)

<a id="b228"></a>

[图 7.39](net-7-3.md#b229)： LoRa 的醒来即发方式

<a id="b230"></a>

和 LoRa A 类设备一样，低功耗蓝牙（BLE）和 <span style="border-bottom:1px dotted currentColor" data-gap="758-7">4G</span> LTE 窄带物联网（NB-IoT）网络也支持由物联网设备主动发起的醒来即发传输。不过，在这些网络中，设备醒来后必须先联系控制器结点或基站，获得分配给它的信道传输时隙，才能在这些时隙中发送数据。详见 \[Sauter 2021\]。
