# 8.7 网络层安全——IPsec 与虚拟专用网

原版第 868–879 页 · [English](../en/net-8-7.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-8-7.html)

参校 · 中文第 8 版第 446 页 · 8.7 IPsec 和虚拟专用网

<a id="b0"></a>

IP 安全协议通常称为 IPsec，它在网络层提供安全保障。IPsec 保护任意两个网络层实体（包括主机和路由器）之间的 IP 数据报。正如我们即将介绍的，许多机构（公司、政府部门、非营利组织等）使用 IPsec 创建运行在公共因特网上的虚拟专用网（VPN）。

<a id="b1"></a>

在深入了解 IPsec 的具体细节之前，我们先退一步，想想在网络层提供机密性意味着什么。如果在一对网络实体之间（例如，两台路由器之间、两台主机之间，或一台路由器与一台主机之间）提供网络层机密性，发送实体就会对它发往接收实体的所有数据报的有效载荷加密。被加密的有效载荷可以是 TCP 报文段、UDP 报文段、ICMP 报文等。有了这样的网络层服务，从一个实体发送到另一个实体的所有数据，包括电子邮件、网页、TCP 握手报文和管理报文（例如 ICMP 和 SNMP 报文），对于可能正在嗅探网络的任何第三方都是不可见的。因此，人们说网络层安全性提供了“全面覆盖”。

<a id="b2"></a>

除了机密性，网络层安全协议还有可能提供其他安全服务。例如，它可以提供源认证，使接收实体能够验证受保护数据报的来源。网络层安全协议可以提供数据完整性保护，使接收实体能够检查数据报在传输途中是否遭到篡改。网络层安全服务还可以提供重放攻击防护，也就是说，Bob 能够检测出攻击者可能插入的任何重复数据报。我们很快就会看到，IPsec 确实为所有这些安全服务，即机密性、源认证、数据完整性和重放攻击防护，提供了相应的机制。

<a id="b3"></a>

## 8.7.1 IPsec 与虚拟专用网（VPN）

<a id="b4"></a>

业务跨越多个地理区域的机构常常希望拥有自己的 IP 网络，以便其主机和服务器能够以安全、保密的方式相互发送数据。为了实现这一目标，机构确实可以部署一张独立的物理网络，包括路由器、链路和 DNS 基础设施，使其与公共因特网完全分离。这种与外界隔离、专供某个机构使用的网络称为专用网络。可想而知，专用网络可能非常昂贵，因为机构需要自行购买、安装和维护物理网络基础设施。

<a id="b5"></a>

如今，许多机构选择在现有公共因特网上创建 VPN，省去了部署和维护专用网络的工作。采用 VPN 后，机构各办事处之间的流量经公共因特网传送，无须使用物理上独立的网络。不过，为了保证机密性，各办事处之间的流量在进入公共因特网之前要经过加密。[图 8.27](net-8-7.md#b7)给出了一个简单的 VPN 例子。这里的机构包括一个总部、一个分支机构和一些出差在外的销售人员，这些销售人员通常从旅馆房间接入因特网。（图中只画出了一名销售人员。）在这个 VPN 中，每当总部内两台主机相互发送 IP 数据报，或分支机构内两台主机想要通信时，它们都使用我们熟悉的普通 <span style="border-bottom:1px dotted currentColor" data-gap="869-1">IPv4</span>（即不带 IPsec 服务）。然而，当机构内两台主机经由穿过公共因特网的路径通信时，流量就会在进入因特网之前加密。

<a id="b7"></a>

![图 8.27 · 虚拟专用网（VPN） — 总部、分支机构和旅馆中销售人员之间传送的数据报。](../../assets/net/drawings/fig-8-27-zh.svg)

<a id="b6"></a>

[图 8.27](net-8-7.md#b7)： 虚拟专用网（VPN）

<a id="b8"></a>

为了直观地了解 VPN 如何工作，我们结合[图 8.27](net-8-7.md#b7)来看一个简单的例子。当总部的一台主机向住在旅馆里的一名销售人员发送 IP 数据报时，总部的网关路由器将普通的 <span style="border-bottom:1px dotted currentColor" data-gap="870-1">IPv4</span> 数据报转换为 IPsec 数据报，然后把这个 IPsec 数据报转发到因特网中。这个 IPsec 数据报实际上带有传统的 <span style="border-bottom:1px dotted currentColor" data-gap="870-2">IPv4</span> 首部，因此，公共因特网中的路由器会像处理普通 <span style="border-bottom:1px dotted currentColor" data-gap="870-3">IPv4</span> 数据报一样处理它。在这些路由器看来，它就是一个再普通不过的数据报。然而，如[图 8.27](net-8-7.md#b7)所示，IPsec 数据报的有效载荷中包含一个用于 IPsec 处理的 IPsec 首部，而且 IPsec 数据报的有效载荷经过了加密。当 IPsec 数据报到达销售人员的笔记本电脑时，笔记本电脑中的操作系统会解密有效载荷（并提供其他安全服务，如验证数据完整性），再将解密后的有效载荷交给上层协议（如 TCP 或 UDP）。

<a id="b9"></a>

我们刚才从总体上介绍了一个机构如何利用 IPsec 创建 VPN。为了把握全局，我们略去了许多重要细节。现在来仔细看看。

<a id="b10"></a>

## 8.7.2 AH 与 ESP 协议

<a id="b11"></a>

IPsec 相当复杂，有十几份 RFC 对它作出了规定。其中两份重要的 RFC 是 RFC 4301 和 RFC 6071，前者描述了 IP 安全的总体体系结构，后者概述了 IPsec 协议族。与往常一样，本书力求从实际工作过程出发，以便于学习的方式介绍这些协议，避免简单地重复那些枯燥难懂的 RFC。

<a id="b12"></a>

IPsec 协议族中有两个主要协议，即认证首部（AH）协议和封装安全载荷（ESP）协议。当源 IPsec 实体（通常是主机或路由器）向目的实体（也是主机或路由器）发送安全数据报时，使用的或是 AH 协议，或是 ESP 协议。AH 协议提供源认证和数据完整性，但不提供机密性。ESP 协议则提供源认证、数据完整性和机密性。由于机密性对 VPN 及其他 IPsec 应用往往至关重要，ESP 协议的使用远比 AH 协议广泛。为了便于理解 IPsec，避开其中许多复杂之处，下面我们只讨论 ESP 协议。还想了解 AH 协议的读者可以查阅相关 RFC 和其他在线资料。

<a id="b13"></a>

## 8.7.3 安全关联

<a id="b14"></a>

IPsec 数据报在成对的网络实体之间传送，例如两台主机之间、两台路由器之间，或者一台主机与一台路由器之间。在从源实体向目的实体发送 IPsec 数据报之前，源和目的实体先建立一条网络层逻辑连接。这条逻辑连接称为安全关联（SA）。SA 是一条单工逻辑连接，也就是说，它是从源到目的地的单向连接。如果两个实体都想向对方发送安全数据报，就需要建立两个 SA（即两条逻辑连接），每个方向各一个。

<a id="b15"></a>

例如，再来考虑[图 8.27](net-8-7.md#b7)中的机构 VPN。这个机构包括一个总部、一个分支机构和比如说 $n$ 名出差在外的销售人员。为便于举例，假设总部与分支机构之间有双向 IPsec 流量，总部与销售人员之间也有双向 IPsec 流量。这个 VPN 中有多少个 SA 呢？要回答这个问题，请注意，总部网关路由器和分支机构网关路由器之间有两个 SA（每个方向各一个）。对于每名销售人员的笔记本电脑，总部网关路由器与该笔记本电脑之间也有两个 SA（同样是每个方向各一个）。因此，总共有 $(2+2n)$ 个 SA。不过要记住，网关路由器或笔记本电脑发往因特网的流量并非全部受 IPsec 保护。例如，总部的一台主机可能想访问公共因特网上的一台 Web 服务器（如亚马逊或谷歌的服务器）。因此，网关路由器（以及笔记本电脑）向因特网发出的既有普通 <span style="border-bottom:1px dotted currentColor" data-gap="872-3">IPv4</span> 数据报，也有受保护的 IPsec 数据报。

<a id="b16"></a>

现在来看看 SA 的“内部”。为了使讨论形象而具体，我们以[图 8.28](net-8-7.md#b24)中从路由器 <span style="border-bottom:1px dotted currentColor" data-gap="872-4">R1</span> 到路由器 <span style="border-bottom:1px dotted currentColor" data-gap="872-5">R2</span> 的一个 SA 为例。（你可以把路由器 <span style="border-bottom:1px dotted currentColor" data-gap="872-6">R1</span> 和路由器 <span style="border-bottom:1px dotted currentColor" data-gap="872-7">R2</span> 分别看作[图 8.27](net-8-7.md#b7)中的总部网关路由器和分支机构网关路由器。）路由器 <span style="border-bottom:1px dotted currentColor" data-gap="872-8">R1</span> 会维护关于这个 SA 的状态信息，其中包括以下内容。

<a id="b17"></a>

- 该 SA 的一个 <span style="border-bottom:1px dotted currentColor" data-gap="872-9">32 比特</span> 标识符，称为安全参数索引（SPI）

<a id="b18"></a>

- 该 SA 的源接口（本例中为 <span style="border-bottom:1px dotted currentColor" data-gap="872-10">200.168.1.100</span>）和目的接口（本例中为 <span style="border-bottom:1px dotted currentColor" data-gap="872-11">193.68.2.23</span>）

<a id="b19"></a>

- 要使用的加密类型（例如，采用 CBC 模式的 <span style="border-bottom:1px dotted currentColor" data-gap="872-12">3DES</span>）

<a id="b20"></a>

- 加密密钥

<a id="b21"></a>

- 完整性检验的类型（例如，使用 <span style="border-bottom:1px dotted currentColor" data-gap="872-13">MD5</span> 的 HMAC）

<a id="b22"></a>

- 认证密钥

<a id="b24"></a>

![图 8.28 · 从 R1 到 R2 的安全关联（SA） — 总部的 R1 和分支机构的 R2 通过因特网相连。](../../assets/net/drawings/fig-8-28-zh.svg)

<a id="b23"></a>

[图 8.28](net-8-7.md#b24)： 从 R1 到 R2 的安全关联（SA）

<a id="b25"></a>

每当路由器 <span style="border-bottom:1px dotted currentColor" data-gap="873-1">R1</span> 需要构造一个经此 SA 转发的 IPsec 数据报时，它就访问这些状态信息，确定应如何对该数据报进行认证和加密。类似地，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="873-2">R2</span> 也会为这个 SA 维护相同的状态信息，并利用这些信息对经此 SA 到达的任何 IPsec 数据报进行认证和解密。

<a id="b26"></a>

一个 IPsec 实体（路由器或主机）往往要为许多 SA 维护状态信息。例如，在[图 8.27](net-8-7.md#b7)所示有 $n$ 名销售人员的 VPN 例子中，总部网关路由器为 $(2+2n)$ 个 SA 维护状态信息。IPsec 实体将其所有 SA 的状态信息存储在安全关联数据库（SAD）中，这是该实体操作系统内核中的一个数据结构。

<a id="b27"></a>

## 8.7.4 IPsec 数据报

<a id="b28"></a>

介绍完 SA 后，现在可以来介绍实际的 IPsec 数据报了。IPsec 有两种不同的分组形式，分别用于所谓的隧道模式和运输模式。隧道模式更适用于 VPN，因而比运输模式部署得更为广泛。为了进一步帮助大家理解 IPsec，避开其中许多复杂之处，下面我们只讨论隧道模式。一旦牢固掌握了隧道模式，你应该就能轻松地自学运输模式了。

<a id="b29"></a>

IPsec 数据报的分组格式如[图 8.29](net-8-7.md#b37)所示。你也许觉得分组格式枯燥乏味，可我们很快就会看到，IPsec 数据报无论看起来还是尝起来，竟然都像一道深受欢迎的得州墨西哥风味美食！我们结合[图 8.28](net-8-7.md#b24)来考察 IPsec 的各个字段。假设路由器 <span style="border-bottom:1px dotted currentColor" data-gap="874-1">R1</span> 收到一个来自主机 <span style="border-bottom:1px dotted currentColor" data-gap="874-3">172.16.1.17</span>（位于总部网络）的普通 <span style="border-bottom:1px dotted currentColor" data-gap="874-2">IPv4</span> 数据报，目的地是主机 <span style="border-bottom:1px dotted currentColor" data-gap="874-4">172.16.2.48</span>（位于分支机构网络）。路由器 <span style="border-bottom:1px dotted currentColor" data-gap="874-5">R1</span> 按下面这份“食谱”将这个“原始 <span style="border-bottom:1px dotted currentColor" data-gap="874-6">IPv4</span> 数据报”转换为 IPsec 数据报。

<a id="b30"></a>

- 在原始 <span style="border-bottom:1px dotted currentColor" data-gap="874-7">IPv4</span> 数据报（包括原来的首部字段！）末尾附加一个“ESP 尾部”字段。

<a id="b31"></a>

- 用 SA 指定的算法和密钥对所得结果加密。

<a id="b32"></a>

- 在加密结果前面加上一个称为“ESP 首部”的字段，得到的整个包就叫作“墨西哥玉米卷”。

<a id="b33"></a>

- 用 SA 指定的算法和密钥对整份玉米卷生成一个用于认证的 MAC。

<a id="b34"></a>

- 把 MAC 附加在玉米卷末尾，形成有效载荷。

<a id="b35"></a>

- 最后，创建一个全新的 IP 首部，包含所有经典的 <span style="border-bottom:1px dotted currentColor" data-gap="874-8">IPv4</span> 首部字段（总长度通常为 <span style="border-bottom:1px dotted currentColor" data-gap="874-9">20 字节</span>），将它加在有效载荷前面。

<a id="b37"></a>

![图 8.29 · IPsec 数据报格式 — 数据报下方展开 ESP 首部和尾部，括线标出认证与加密范围。](../../assets/net/drawings/fig-8-29-zh.svg)

<a id="b36"></a>

[图 8.29](net-8-7.md#b37)： IPsec 数据报格式

<a id="b38"></a>

注意，得到的 IPsec 数据报是一个货真价实的 <span style="border-bottom:1px dotted currentColor" data-gap="875-1">IPv4</span> 数据报，传统的 IPv4 首部字段后面跟着有效载荷。不过，这里的有效载荷包含 ESP 首部、原始 IP 数据报、ESP 尾部和 ESP 认证字段（其中原始数据报和 ESP 尾部已加密）。原始 IP 数据报的源 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="875-2">172.16.1.17</span>，目的 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="875-3">172.16.2.48</span>。由于 IPsec 数据报包含原始 IP 数据报，这些地址也作为 IPsec 分组有效载荷的一部分包含在内（并被加密）。那么，新 IP 首部中，也就是 IPsec 数据报最左侧首部中的源 IP 地址和目的 IP 地址又是什么呢？正如你可能想到的，它们被设为隧道两端的源路由器接口地址和目的路由器接口地址，即 <span style="border-bottom:1px dotted currentColor" data-gap="875-4">200.168.1.100</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="875-5">193.68.2.23</span>。此外，这个新 <span style="border-bottom:1px dotted currentColor" data-gap="875-6">IPv4</span> 首部中的协议号没有设为 TCP、UDP 或 SMTP 的协议号，而是设为 <span style="border-bottom:1px dotted currentColor" data-gap="875-7">50</span>，表明这是一个使用 ESP 协议的 IPsec 数据报。

<a id="b39"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="875-8">R1</span> 将 IPsec 数据报发送到公共因特网之后，该数据报将经过许多路由器才能到达 <span style="border-bottom:1px dotted currentColor" data-gap="875-9">R2</span>。每台路由器都会像处理普通数据报一样处理这个数据报，全然不知其中携带着经 IPsec 加密的数据。对于公共因特网上的这些路由器来说，由于外层首部中的目的 IP 地址是 <span style="border-bottom:1px dotted currentColor" data-gap="875-10">R2</span>，数据报的最终目的地就是 <span style="border-bottom:1px dotted currentColor" data-gap="875-11">R2</span>。

<a id="b40"></a>

通过一个例子了解了如何构造 IPsec 数据报之后，现在让我们更仔细地看看这个“墨西哥卷饼”里有哪些配料。从 [图 8.29](net-8-7.md#b37) 中可以看到，ESP 尾部由三个字段组成，即填充、填充长度和下一个首部。回想一下，分组密码要求待加密报文的长度是块长度的整数倍。加入填充（由无意义的字节组成），是为了让原始数据报加上填充、填充长度和下一个首部字段后，所得的“报文”恰好由整数个块组成。填充长度字段告诉接收实体插入了多少填充字节（因而需要去除多少字节）。下一个首部字段标识有效载荷数据字段中所含数据的类型（例如 UDP）。将有效载荷数据（通常是原始 IP 数据报）与 ESP 尾部拼接起来，然后再加密。

<a id="b41"></a>

在这个加密单元的前面加上 ESP 首部。ESP 首部以明文发送，由两个字段组成，即 SPI 和序号字段。SPI 向接收实体指明该数据报所属的 SA，接收实体便可用 SPI 索引自己的 SAD，确定相应的鉴别和解密算法以及密钥。序号字段用于防御重放攻击。

<a id="b42"></a>

发送实体还会追加一个用于鉴别的 MAC。如前所述，发送实体对整个“墨西哥卷饼”计算 MAC（这个“卷饼”由 ESP 首部、原始 IP 数据报和 ESP 尾部组成，其中数据报和尾部已经加密）。回想一下，为了计算 MAC，发送方将秘密的 MAC 密钥追加到“卷饼”之后，再对所得结果计算固定长度的散列值。

<a id="b43"></a>

当 <span style="border-bottom:1px dotted currentColor" data-gap="876-1">R2</span> 收到 IPsec 数据报时，<span style="border-bottom:1px dotted currentColor" data-gap="876-2">R2</span> 发现数据报的目的 IP 地址就是 <span style="border-bottom:1px dotted currentColor" data-gap="876-3">R2</span> 自己的地址。因此，<span style="border-bottom:1px dotted currentColor" data-gap="876-4">R2</span> 对该数据报进行处理。由于（最左边 IP 首部中的）协议字段为 <span style="border-bottom:1px dotted currentColor" data-gap="876-5">50</span>，<span style="border-bottom:1px dotted currentColor" data-gap="876-6">R2</span> 知道应对该数据报执行 IPsec ESP 处理。第一步，<span style="border-bottom:1px dotted currentColor" data-gap="876-7">R2</span> 查看“卷饼”内部，利用 SPI 确定该数据报所属的 SA。第二步，计算“卷饼”的 MAC，并核实它与 ESP MAC 字段中的值是否一致。如果一致，就知道这个“卷饼”来自 <span style="border-bottom:1px dotted currentColor" data-gap="876-8">R1</span> 且未经篡改。第三步，检查序号字段，确认该数据报是新发来的（没有被重放）。第四步，使用与该 SA 关联的解密算法和密钥解密加密单元。第五步，去除填充，取出原始的普通 IP 数据报。最后是第六步，将原始数据报转发到分支机构的网络中，送往其最终目的地。呼，这份食谱可真够复杂的，是吧？可从来没有人说过，包好再拆开一个墨西哥卷饼是件容易的事！

<a id="b44"></a>

实际上，还有一个重要的细节需要解决。问题的关键在于，当 <span style="border-bottom:1px dotted currentColor" data-gap="876-9">R1</span> 从总部网络中的一台主机收到一个发往总部以外某个目的 IP 地址的（未经安全保护的）数据报时，<span style="border-bottom:1px dotted currentColor" data-gap="876-10">R1</span> 怎么知道是否应当把它转换成 IPsec 数据报呢？如果需要进行 IPsec 处理，<span style="border-bottom:1px dotted currentColor" data-gap="876-11">R1</span> 又怎么知道应当使用哪个 SA（其 SAD 中有许多个 SA）来构造 IPsec 数据报呢？解决方法如下。除了 SAD 之外，IPsec 实体还维护着另一种称为安全策略数据库（SPD）的数据结构。SPD 指明哪些类型的数据报（由源 IP 地址、目的 IP 地址和协议类型决定）需要进行 IPsec 处理，以及对于需要进行 IPsec 处理的数据报，应当使用哪个 SA。从某种意义上说，SPD 中的信息指明对到达的数据报要“做什么”，而 SAD 中的信息则指明“怎么做”。

<a id="b45"></a>

### IPsec 服务小结

<a id="b46"></a>

那么，IPsec 究竟提供哪些服务呢？我们从攻击者的角度来考察这些服务。假设攻击者是 Trudy，她是位于 [图 8.28](net-8-7.md#b24) 中 <span data-gap="877-1">[…]</span> 与 <span data-gap="877-2">[…]</span> 之间路径上某处的中间人。在整个讨论中，假设 Trudy 不知道该 SA 使用的鉴别密钥和加密密钥。Trudy 能做什么，又不能做什么呢？首先，Trudy 看不到原始数据报。事实上，原始数据报中的数据、协议号、源 IP 地址和目的 IP 地址对 Trudy 都是隐藏的。对于通过该 SA 发送的数据报，Trudy 只知道数据报来自 <span data-gap="877-3">[…]</span>，目的地是 <span data-gap="877-4">[…]</span>。她不知道其中携带的是 TCP、UDP 还是 ICMP 数据，也不知道其中携带的是 HTTP、SMTP 还是某种其他类型的应用数据。因此，这种机密性所覆盖的范围远比 TLS 广。其次，假设 Trudy 试图通过翻转某些比特来篡改该 SA 中的一个数据报。当遭到篡改的数据报到达 <span data-gap="877-5">[…]</span> 时，它将无法通过完整性检查（使用 MAC），Trudy 的恶意企图再次落空。第三，假设 Trudy 试图冒充 <span data-gap="877-6">[…]</span>，创建一个以 <span data-gap="877-7">[…]</span> 为源、以 <span data-gap="877-8">[…]</span> 为目的地的 IPsec 数据报。Trudy 的攻击同样会徒劳无功，因为这个数据报仍将无法通过 <span data-gap="877-9">[…]</span> 处的完整性检查。 最后，由于 IPsec 包含序号，Trudy 无法成功实施重放攻击。总之，正如本节开头所说，IPsec 可以在处理分组时涉及网络层的任意一对设备之间，提供机密性、源鉴别、数据完整性和重放攻击防护。

<a id="b47"></a>

## 8.7.5 IKE——IPsec 中的密钥管理

<a id="b48"></a>

当 VPN 的端点数很少时（例如，像 [图 8.28](net-8-7.md#b24) 中那样只有两台路由器），网络管理员可以手工将 SA 信息（加密和鉴别算法及密钥，以及 SPI）输入各端点的 SAD。对于可能包含成百上千台 IPsec 路由器和主机的大型 VPN，这种“手工配置密钥”的方式显然并不现实。在地理上分散的大规模部署中，需要有一种自动创建 SA 的机制。IPsec 通过 RFC 5996 规定的因特网密钥交换（IKE）协议来实现这一点。

<a id="b49"></a>

IKE 与 TLS 中的握手（见 [第 8.6 节](net-8-6.md)）有一些相似之处。每个 IPsec 实体都有一份证书，其中包含该实体的公钥。与 TLS 一样，IKE 协议让两个实体交换证书，协商鉴别和加密算法，并安全地交换密钥材料，供创建 IPsec SA 中的会话密钥使用。与 TLS 不同的是，IKE 分两个阶段完成这些任务。

<a id="b50"></a>

我们以 [图 8.28](net-8-7.md#b24) 中的两台路由器 <span style="border-bottom:1px dotted currentColor" data-gap="878-1">R1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="878-2">R2</span> 为例，考察这两个阶段。第一阶段包括 <span style="border-bottom:1px dotted currentColor" data-gap="878-3">R1</span> 与 <span style="border-bottom:1px dotted currentColor" data-gap="878-4">R2</span> 之间的两次报文交换，每次交换一对报文：

<a id="b51"></a>

- 在第一次报文交换期间，双方使用 Diffie-Hellman（见课后习题）在两台路由器之间建立一个双向 IKE SA。生怕我们还不够糊涂似的，这个双向 IKE SA 与[第 8.7.3 节](net-8-7.md#b13)和[第 8.7.4 节](net-8-7.md#b27)讨论的 IPsec SA 完全不同。IKE SA 在两台路由器之间提供一条经过鉴别和加密的信道。在交换第一对报文期间，双方确定 IKE SA 用于加密和鉴别的密钥。同时还确定一个主秘密，稍后在第 <span style="border-bottom:1px dotted currentColor" data-gap="879-1">2</span> 阶段用它来计算 IPsec SA 的密钥。注意，在第一步中并未使用 RSA 公钥和私钥。特别是，<span style="border-bottom:1px dotted currentColor" data-gap="879-2">R1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="879-3">R2</span> 都没有用自己的私钥对报文签名来表明身份。

<a id="b52"></a>

- 在第二次报文交换期间，双方通过对各自的报文签名来相互表明身份。不过，由于报文通过受保护的 IKE SA 信道发送，双方的身份都不会暴露给被动嗅探者。在这个阶段，双方还要协商 IPsec SA 将采用的 IPsec 加密和鉴别算法。

<a id="b53"></a>

在 IKE 的第 <span style="border-bottom:1px dotted currentColor" data-gap="879-4">2</span> 阶段，双方在每个方向上各创建一个 SA。第 <span style="border-bottom:1px dotted currentColor" data-gap="879-5">2</span> 阶段结束时，双方都已确定这两个 SA 的加密和鉴别会话密钥。随后，双方就可以按照[第 8.7.3 节](net-8-7.md#b13)和[第 8.7.4 节](net-8-7.md#b27)所述，利用这两个 SA 发送受安全保护的数据报。IKE 采用两个阶段的主要考虑是计算成本。由于第二阶段不涉及任何公开密钥密码运算，IKE 可以用相对较低的计算成本在两个 IPsec 实体之间生成大量 SA。
