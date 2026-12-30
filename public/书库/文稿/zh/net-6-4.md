# 6.4 交换式局域网

原版第 613–644 页 · [English](../en/net-6-4.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-6-4.html)

参校 · 中文第 8 版第 330 页 · 6.4 交换局域网

<a id="b0"></a>

上一节介绍了广播网络和多路访问协议，接下来我们把注意力转到交换局域网上。[图 6.15](net-6-4.md#b2) 展示了一个交换局域网，它用四台交换机把三个部门、两台服务器和一台路由器连接起来。由于这些交换机工作在链路层，它们交换的是链路层帧（而非网络层数据报），不识别网络层地址，也不用 OSPF 这样的路由选择算法来确定穿过第 <span style="border-bottom:1px dotted currentColor" data-gap="613-1">2</span> 层交换机网络的路径。我们很快就会看到，它们在交换机网络中转发链路层帧时使用的是链路层地址，无须使用 IP 地址。学习交换局域网时，我们将从链路层编址（[第 6.4.1 节](net-6-4.md#b3)）开始，然后考察著名的以太网协议（[第 6.4.2 节](net-6-4.md#b40)）。了解了链路层编址和以太网之后，我们将看看链路层交换机如何工作（[第 6.4.3 节](net-6-4.md#b73)），再看看人们通常如何用这些交换机构建大规模局域网（[第 6.4.4 节](net-6-4.md#b113)）。

<a id="b2"></a>

![图 6.15 · 由四台交换机互连的机构网络 — 核心交换机的端口 1、2、3 连接三个系的交换机，端口 4、5 连接邮件和 Web 服务器，端口 6 连接通往外部互联网的路由器。](../../assets/net/drawings/fig-6-15-zh.svg)

<a id="b1"></a>

[图 6.15](net-6-4.md#b2)： 由四台交换机互连起来的机构网络

<a id="b3"></a>

## 6.4.1 链路层编址与 ARP

<a id="b4"></a>

主机和路由器都有链路层地址。你或许会觉得奇怪，因为你还记得 [第 4 章](net-4.md) 中说过，主机和路由器也有网络层地址。你也许会问，为什么非得在网络层和链路层都设置地址呢？本节除了介绍链路层地址的语法和功能，还希望帮助你理解，为什么这两层的地址都很有用，实际上甚至缺一不可。我们还会介绍地址解析协议（ARP），它提供了将 IP 地址转换为链路层地址的机制。

<a id="b5"></a>

### MAC 地址

<a id="b6"></a>

实际上，拥有链路层地址的是主机和路由器的适配器（即网络接口），严格说来并非主机和路由器本身。因此，有多个网络接口的主机或路由器就会有多个相关联的链路层地址，正如它也会有多个相关联的 IP 地址一样。不过有一点很重要，链路层交换机上那些连接主机和路由器的接口并没有与之关联的链路层地址。这是因为链路层交换机的工作是在主机和路由器之间运送数据报，交换机以透明的方式完成这项工作，也就是说，主机或路由器无须显式地把中间交换机指定为帧的目的地。[图 6.16](net-6-4.md#b8) 说明了这一点。链路层地址又称为局域网地址、物理地址或 MAC 地址。由于 MAC 地址似乎是最流行的叫法，以下我们就把链路层地址称为 MAC 地址。对于大多数局域网（包括以太网和 <span style="border-bottom:1px dotted currentColor" data-gap="614-1">802.11</span> 无线局域网），MAC 地址长 <span style="border-bottom:1px dotted currentColor" data-gap="614-2">6 字节</span>，因此共有 $2^{48}$ 个可能的 MAC 地址。如 [图 6.16](net-6-4.md#b8) 所示，这些 <span style="border-bottom:1px dotted currentColor" data-gap="614-4">6 字节</span> 地址通常用十六进制表示，地址中的每个字节写成两个十六进制数字。 尽管 MAC 地址在设计时原本是永久不变的，如今却可以通过软件改变适配器的 MAC 地址。不过，在本节余下的讨论中，我们仍假设适配器的 MAC 地址固定不变。

<a id="b8"></a>

![图 6.16 · 局域网接口的 MAC 地址 — 交换机的上、左、下三个接口连接主机，右侧连接路由器。引线标出各设备接口的 MAC 地址。](../../assets/net/drawings/fig-6-16-zh.svg)

<a id="b7"></a>

[图 6.16](net-6-4.md#b8)： 连接到局域网的每个接口都有一个唯一的 MAC 地址

<a id="b9"></a>

MAC 地址有个有趣的性质，任意两个适配器的地址都不相同。想到世界上许多国家都有许多公司制造适配器，这一点似乎很令人惊讶。在台湾制造适配器的公司，怎么确保自己使用的地址与在比利时制造适配器的公司不同呢？答案是，MAC 地址空间由 IEEE 统一管理。具体来说，一家公司想生产适配器时，只需支付一小笔费用，就能买下一块包含 $2^{24}$ 个地址的地址空间。IEEE 分配这块包含 $2^{24}$ 个地址的地址空间时，会固定 MAC 地址的前 <span style="border-bottom:1px dotted currentColor" data-gap="615-3">24 比特</span>，让公司为每个适配器自行确定后 <span style="border-bottom:1px dotted currentColor" data-gap="615-4">24 比特</span> 的唯一组合。

> 中文第 8 版第 332 页　（仅供参校）第 8 版示例中，IEEE 固定地址的前 24 比特，厂商自行分配后 24 比特，因此一个地址块含 2²⁴ 个地址。

<a id="b10"></a>

适配器的 MAC 地址采用扁平结构（区别于层次结构），无论适配器移到哪里，地址都不改变。一台带有以太网接口的笔记本电脑，无论带到哪里，MAC 地址都保持不变。一部带有 <span style="border-bottom:1px dotted currentColor" data-gap="616-1">802.11</span> 接口的智能手机，无论带到哪里，MAC 地址也保持不变。相比之下，回想一下，IP 地址具有层次结构（即分为网络部分和主机部分），主机移动时，也就是接入的网络发生变化时，主机的 IP 地址就需要改变。适配器的 MAC 地址好比一个人的社会保障号码，后者也采用扁平的编址结构，无论人走到哪里都不会改变。IP 地址则好比一个人的邮寄地址，具有层次结构，每次搬家都必须改变。正如一个人同时拥有邮寄地址和社会保障号码很有用一样，主机和路由器的接口同时具有网络层地址和 MAC 地址也很有用。

<a id="b11"></a>

当一个适配器想向某个目的适配器发送一帧时，发送适配器把目的适配器的 MAC 地址填入帧中，再将帧发送到局域网上。我们很快就会看到，交换机有时会通过所有接口广播到达的帧。我们还将在 [第 7 章](net-7.md) 中看到，<span style="border-bottom:1px dotted currentColor" data-gap="616-2">802.11</span> 也会广播帧。因此，适配器可能收到并非发给自己的帧。于是，适配器收到一帧时，会检查帧中的目的 MAC 地址是否与自身的 MAC 地址匹配。如果匹配，适配器就取出其中封装的数据报，沿协议栈向上传递。如果不匹配，适配器就丢弃该帧，不把网络层数据报向上传递。这样，收到帧时就只有目的主机会被中断。

<a id="b12"></a>

不过，有时发送适配器确实希望局域网上的所有其他适配器都接收并处理它即将发出的帧。这时，发送适配器就在帧的目的地址字段中填入一个特殊的 MAC 广播地址。对于使用 <span style="border-bottom:1px dotted currentColor" data-gap="616-3">6 字节</span> 地址的局域网（如以太网和 <span style="border-bottom:1px dotted currentColor" data-gap="616-4">802.11</span>），广播地址是由 <span style="border-bottom:1px dotted currentColor" data-gap="616-5">48</span> 个连续的 <span style="border-bottom:1px dotted currentColor" data-gap="616-6">1</span> 组成的串（用十六进制表示即为 <span style="border-bottom:1px dotted currentColor" data-gap="616-7">FF-FF-FF-FF-FF-FF</span>）。

> 中文第 8 版第 332 页　（仅供参校）第 8 版将 6 字节 MAC 广播地址写为连续 48 个 1，十六进制表示为 FF-FF-FF-FF-FF-FF。

<a id="b13"></a>

### 地址解析协议（ARP）

<a id="b14"></a>

由于既有网络层地址（例如因特网的 IP 地址），又有链路层地址（即 MAC 地址），就需要在两者之间进行转换。在因特网中，这项工作由地址解析协议（ARP）\[RFC 826\] 完成。

<a id="b15"></a>

为了理解为什么需要 ARP 这样的协议，考虑 [图 6.17](net-6-4.md#b17) 所示的网络。在这个简单的例子中，每台主机和路由器各有一个 IP 地址和一个 MAC 地址。和往常一样，IP 地址用点分十进制记法表示，MAC 地址用十六进制记法表示。为了便于本节的讨论，我们假设交换机广播所有帧，也就是说，交换机每次从一个接口收到一帧，就通过所有其他接口转发该帧。下一节将更准确地解释交换机的工作方式。

<a id="b17"></a>

![图 6.17 · 局域网接口的 IP 地址和 MAC 地址 — 从上至下，主机 C、B、A 以及右侧的路由器各有一个 IP 地址和一个 MAC 地址。](../../assets/net/drawings/fig-6-17-zh.svg)

<a id="b16"></a>

[图 6.17](net-6-4.md#b17)： 局域网上的每个接口都有一个 IP 地址和一个 MAC 地址

<a id="b18"></a>

### 原理与实践

<a id="b19"></a>

#### 保持各层相互独立

<a id="b20"></a>

对于主机和路由器的接口，除了网络层地址之外还要有 MAC 地址，原因有几个。首先，局域网在设计时就要支持任意网络层协议，并非只为 IP 和因特网而设计。如果给适配器分配 IP 地址，取代“中立”的 MAC 地址，适配器就很难支持其他网络层协议（如 IPX 或 DECnet）。其次，如果适配器使用网络层地址来代替 MAC 地址，就必须把网络层地址存储在适配器的 RAM 中，而且每次移动适配器（或给它上电）时都得重新配置。另一种选择是，适配器中不使用任何地址，让每个适配器把收到的每一帧中的数据（通常是一个 IP 数据报）都沿协议栈向上传递。然后由网络层检查网络层地址是否匹配。这样做的一个问题是，局域网上每发送一帧，主机都会被中断一次，即使这一帧发往同一广播局域网上的其他主机也是如此。总之，为了让各层成为网络体系结构中基本独立的组成部分，不同的层需要有各自的编址方案。 到现在为止，我们已经见过三类地址，即应用层的主机名、网络层的 IP 地址和链路层的 MAC 地址。

<a id="b21"></a>

现在假设 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="618-1">222.222.222.220</span> 的主机想向主机 <span style="border-bottom:1px dotted currentColor" data-gap="618-2">222.222.222.222</span> 发送一个 IP 数据报。在这个例子中，按照 [第 4.3.3 节](net-4-3.md#b66) 中介绍的编址概念，源和目的地位于同一个子网。为了发送数据报，源主机除了把 IP 数据报交给自己的适配器，还必须把目的主机 <span style="border-bottom:1px dotted currentColor" data-gap="618-3">222.222.222.222</span> 的 MAC 地址也交给适配器。随后，发送适配器会构造一个包含目的 MAC 地址的链路层帧，并将该帧发送到局域网中。

> 另见　[第 4.3.2 节](net-4-3.md#b17) 如何判断接口是否在同一子网

<a id="b22"></a>

本节要解决的关键问题是，发送主机怎样确定 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="619-1">222.222.222.222</span> 的目的主机的 MAC 地址呢？你或许已经猜到了，它使用 ARP。发送主机中的 ARP 模块以同一局域网上的任意 IP 地址为输入，返回相应的 MAC 地址。在眼前的例子中，发送主机 <span style="border-bottom:1px dotted currentColor" data-gap="619-2">222.222.222.220</span> 把 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="619-3">222.222.222.222</span> 提供给它的 ARP 模块，ARP 模块就返回相应的 MAC 地址 <span style="border-bottom:1px dotted currentColor" data-gap="619-4">49-BD-D2-C7-56-2A</span>。

> 中文第 8 版第 334 页　（仅供参校）第 8 版的同一局域网示例中，发送方为 222.222.222.220，目标 IP 地址为 222.222.222.222，ARP 返回的 MAC 地址为 49-BD-D2-C7-56-2A。

<a id="b23"></a>

可见，ARP 把 IP 地址解析为 MAC 地址。它在很多方面类似于把主机名解析为 IP 地址的 DNS（我们已在 [第 2.5 节](net-2-5.md) 中学过）。不过，这两种解析机制有一个重要区别。DNS 可以为因特网上任何地方的主机解析主机名，而 ARP 只能为同一子网上的主机和路由器接口解析 IP 地址。如果加利福尼亚州的一个结点试图用 ARP 解析密西西比州某个结点的 IP 地址，ARP 就会返回错误。

> 另见　[第 2.4 节](net-2-4.md) DNS 如何将主机名解析为 IP 地址

<a id="b24"></a>

解释了 ARP 做什么之后，我们来看看它如何工作。每台主机和路由器的内存中都有一张 ARP 表，其中存放着从 IP 地址到 MAC 地址的映射。[图 6.18](net-6-4.md#b26) 展示了主机 <span style="border-bottom:1px dotted currentColor" data-gap="619-5">222.222.222.220</span> 中一张可能的 ARP 表。ARP 表还包含生存时间（TTL）值，用来指明各条映射何时从表中删除。注意，ARP 表不一定包含子网上每台主机和路由器的表项。有些表项可能从来没有加入过这张表，另一些则可能已经过期。表项通常在加入 ARP 表 <span style="border-bottom:1px dotted currentColor" data-gap="619-6">20</span> 分钟后过期。

<a id="b26"></a>

| IP 地址 | MAC 地址 | TTL |
| --- | --- | --- |
| `222.222.222.221` | `88-B2-2F-54-1A-0F` | `13:45:00` |
| `222.222.222.223` | `5C-66-AB-90-75-B1` | `13:52:00` |

<a id="b25"></a>

[图 6.18](net-6-4.md#b26)： 222.222.222.220 中一张可能的 ARP 表

<a id="b27"></a>

现在，假设主机 <span style="border-bottom:1px dotted currentColor" data-gap="619-7">222.222.222.220</span> 想发送一个数据报，其目的 IP 地址是本子网上另一台主机或路由器的 IP 地址。发送主机需要根据给定的 IP 地址获得目的地的 MAC 地址。如果发送方的 ARP 表中有目的结点对应的表项，这件事就很容易。可是，如果 ARP 表中当前没有目的地对应的表项，该怎么办呢？具体来说，假设 <span style="border-bottom:1px dotted currentColor" data-gap="620-1">222.222.222.220</span> 要向 <span style="border-bottom:1px dotted currentColor" data-gap="620-2">222.222.222.222</span> 发送一个数据报。这时，发送方使用 ARP 协议解析地址。首先，发送方构造一个称为 ARP 分组的特殊分组。ARP 分组包含若干字段，其中有发送方和接收方的 IP 地址及 MAC 地址。ARP 查询分组和响应分组的格式相同。ARP 查询分组的作用是向子网上所有其他主机和路由器发出询问，以确定正在解析的 IP 地址所对应的 MAC 地址。

<a id="b28"></a>

回到我们的例子，<span style="border-bottom:1px dotted currentColor" data-gap="620-3">222.222.222.220</span> 将一个 ARP 查询分组交给适配器，同时指示适配器将该分组发往 MAC 广播地址，即 <span style="border-bottom:1px dotted currentColor" data-gap="620-4">FF-FF-FF-FF-FF-FF</span>。适配器将 ARP 分组封装在链路层帧中，以广播地址作为帧的目的地址，将帧发送到子网上。回想我们用社会保障号码和邮寄地址所作的类比，ARP 查询就相当于有人在某家公司（比如 AnyCorp 公司）一间挤满办公隔间的大办公室里高声问道：“邮寄地址为加利福尼亚州帕洛阿尔托市 AnyCorp 公司 <span style="border-bottom:1px dotted currentColor" data-gap="620-6">112</span> 室 <span style="border-bottom:1px dotted currentColor" data-gap="620-5">13</span> 号隔间的那个人，社会保障号码是多少？”子网上所有其他适配器都会收到包含 ARP 查询的帧，并且（由于使用了广播地址）每个适配器都会把帧中的 ARP 分组向上交给自己的 ARP 模块。各个 ARP 模块都检查自己的 IP 地址是否与 ARP 分组中的目的 IP 地址匹配。匹配的那个模块向发起查询的主机回送一个 ARP 响应分组，给出所需的映射关系。随后，发起查询的主机 <span style="border-bottom:1px dotted currentColor" data-gap="620-7">222.222.222.220</span> 就能更新自己的 ARP 表，并把 IP 数据报封装在链路层帧中发送出去。该帧的目的 MAC 地址就是先前响应 ARP 查询的主机或路由器的 MAC 地址。

<a id="b29"></a>

关于 ARP 协议，有两点颇有意思，值得注意。第一，ARP 查询报文装在广播帧中发送，而 ARP 响应报文则装在普通帧中发送。继续阅读之前，请先想一想为什么要这样做。第二，ARP 是即插即用的，也就是说，ARP 表会自动建立，无须系统管理员配置。如果一台主机断开与子网的连接，子网中其他 ARP 表里关于该主机的表项最终也会被删除。

<a id="b30"></a>

学生们常问，ARP 到底是链路层协议还是网络层协议？正如我们已经看到的，ARP 分组封装在链路层帧中，从体系结构上看，ARP 因而位于链路层之上。然而，ARP 分组中有些字段包含链路层地址，因此将 ARP 视为链路层协议也说得通。可是它还包含网络层地址，因此说它是网络层协议也有道理。说到底，或许最合适的看法是，ARP 是一种横跨链路层与网络层边界的协议，很难把它恰好归入我们在 [第 1 章](net-1.md) 中学过的简单分层协议栈的某一层。现实世界中的协议就是这么复杂！

<a id="b31"></a>

### 向子网外发送数据报

<a id="b32"></a>

现在，当一台主机要向同一子网上的另一台主机发送数据报时，ARP 如何工作应该已经清楚了。下面来看看更复杂的情形，即一个子网上的主机想向该子网之外的主机发送网络层数据报（也就是要经过路由器，到达另一个子网）。我们结合 [图 6.19](net-6-4.md#b34) 来讨论这个问题，图中展示了一个简单的网络，由通过一台路由器互联的两个子网构成。

<a id="b34"></a>

![图 6.19 · 通过路由器互联的两个子网 — 路由器的左接口地址是 111.111.111.110，右接口地址是 222.222.222.220。两边各有一台交换机连接两台主机。](../../assets/net/drawings/fig-6-19-zh.svg)

**图中表格**

两个子网中的地址

| 接口 | IP 地址 | MAC 地址 |
| --- | --- | --- |
| 左上主机 | 111.111.111.111 | 74-29-9C-E8-FF-55 |
| 左下主机 | 111.111.111.112 | CC-49-DE-D0-AB-7D |
| 路由器左接口 | 111.111.111.110 | E6-E9-00-17-BB-4B |
| 路由器右接口 | 222.222.222.220 | 1A-23-F9-CD-06-9B |
| 右上主机 | 222.222.222.221 | 88-B2-2F-54-1A-0F |
| 右下主机 | 222.222.222.222 | 49-BD-D2-C7-56-2A |

<a id="b33"></a>

[图 6.19](net-6-4.md#b34)： 通过一台路由器互联的两个子网

<a id="b35"></a>

[图 6.19](net-6-4.md#b34) 中有几处有趣的地方值得注意。每台主机都恰好有一个 IP 地址和一个适配器。但如 [第 4 章](net-4.md) 所述，路由器的每个接口都有一个 IP 地址。每个路由器接口还各有一个 ARP 模块（位于路由器中）和一个适配器。由于 [图 6.19](net-6-4.md#b34) 中的路由器有两个接口，所以它有两个 IP 地址、两个 ARP 模块和两个适配器。当然，网络中的每个适配器都有自己的 MAC 地址。

<a id="b36"></a>

还要注意，子网 1 的网络地址为 <span style="border-bottom:1px dotted currentColor" data-gap="622-1">111.111.111/24</span>，子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-2">2</span> 的网络地址为 <span style="border-bottom:1px dotted currentColor" data-gap="622-3">222.222.222/24</span>。因此，连接到子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-4">1</span> 的所有接口的地址都具有 <span style="border-bottom:1px dotted currentColor" data-gap="622-5">111.111.111.xxx</span> 的形式，连接到子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-6">2</span> 的所有接口的地址都具有 <span style="border-bottom:1px dotted currentColor" data-gap="622-7">222.222.222.xxx</span> 的形式。

> 中文第 8 版第 335 页　（仅供参校）第 8 版图 6-19 的两个子网分别为 111.111.111/24 和 222.222.222/24，相应的接口地址形式为 111.111.111.xxx 和 222.222.222.xxx。

<a id="b37"></a>

现在来考察子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-8">1</span> 上的一台主机如何向子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-9">2</span> 上的一台主机发送数据报。具体来说，假设主机 <span style="border-bottom:1px dotted currentColor" data-gap="622-10">111.111.111.111</span> 想向主机 <span style="border-bottom:1px dotted currentColor" data-gap="622-11">222.222.222.222</span> 发送一个 IP 数据报。发送主机照例把数据报交给自己的适配器，但还必须向适配器指明一个合适的目的 MAC 地址。适配器应该使用哪个 MAC 地址呢？你或许会猜，应该使用主机 <span style="border-bottom:1px dotted currentColor" data-gap="622-12">222.222.222.222</span> 的适配器的 MAC 地址，即 <span style="border-bottom:1px dotted currentColor" data-gap="622-13">49-BD-D2-C7-56-2A</span>。然而，这就猜错了！如果发送适配器使用这个 MAC 地址，那么子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-14">1</span> 上没有一个适配器会把 IP 数据报向上交给自己的网络层，因为帧的目的地址与子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-15">1</span> 上任何一个适配器的 MAC 地址都不匹配。这个数据报就只能一命呜呼，去数据报的天堂报到了。

> 中文第 8 版第 336 页　（仅供参校）第 8 版中，从 111.111.111.111 发往 222.222.222.222 的数据报，在第一跳使用路由器接口 111.111.111.110 的 MAC 地址 E6-E9-00-17-BB-4B。

<a id="b38"></a>

仔细观察 [图 6.19](net-6-4.md#b34) 就会发现，数据报要从 <span style="border-bottom:1px dotted currentColor" data-gap="622-16">111.111.111.111</span> 到达子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-17">2</span> 上的主机，必须先发往路由器接口 <span style="border-bottom:1px dotted currentColor" data-gap="622-18">111.111.111.110</span>，这是通往最终目的地的路径上第一跳路由器的 IP 地址。因此，帧应该使用的目的 MAC 地址是路由器接口 <span style="border-bottom:1px dotted currentColor" data-gap="622-19">111.111.111.110</span> 的适配器地址，即 <span style="border-bottom:1px dotted currentColor" data-gap="622-20">E6-E9-00-17-BB-4B</span>。发送主机如何获得与 <span style="border-bottom:1px dotted currentColor" data-gap="622-21">111.111.111.110</span> 对应的 MAC 地址呢？当然是使用 ARP！发送适配器一旦取得这个 MAC 地址，就创建一个帧（其中包含目的地址为 <span style="border-bottom:1px dotted currentColor" data-gap="622-22">222.222.222.222</span> 的数据报），并将帧发送到子网 1 上。路由器在子网 <span style="border-bottom:1px dotted currentColor" data-gap="622-23">1</span> 上的适配器发现这个链路层帧是发给自己的，便将帧交给路由器的网络层。太好了，IP 数据报已从源主机成功送到路由器！不过，我们的任务还没完成，还得把数据报从路由器送到目的地。现在，路由器必须确定转发该数据报应使用哪个接口。如 [第 4 章](net-4.md) 所述，这要通过查阅路由器中的转发表来完成。转发表告诉路由器，数据报应通过路由器接口 <span style="border-bottom:1px dotted currentColor" data-gap="623-1">222.222.222.220</span> 转发。 随后，该接口把数据报交给自己的适配器，适配器将数据报封装在一个新帧中，再把该帧发送到子网 <span style="border-bottom:1px dotted currentColor" data-gap="623-2">2</span> 上。这一次，帧的目的 MAC 地址确实就是最终目的地的 MAC 地址了。路由器又是怎样获得这个目的 MAC 地址的呢？当然还是通过 ARP！

<a id="b39"></a>

以太网使用的 ARP 由 RFC 826 定义。TCP/IP 教程 RFC 1180 对 ARP 作了很好的入门介绍。我们将在课后习题中更详细地探讨 ARP。

<a id="b40"></a>

## 6.4.2 以太网

<a id="b41"></a>

以太网几乎已经占领了整个有线局域网市场。20 世纪 80 年代和 90 年代初，以太网面临令牌环、FDDI 和 ATM 等其他局域网技术的诸多挑战。其中一些技术曾在数年间成功占据了部分局域网市场。不过，自 20 世纪 70 年代中期问世以来，以太网一直在不断演进和发展，始终保持着主导地位。如今，以太网的普及程度远超其他有线局域网技术，在可预见的未来也很可能继续如此。可以说，以太网之于局域联网，正如因特网之于全球联网。

<a id="b42"></a>

以太网的成功有许多原因。首先，以太网是第一个得到广泛部署的高速局域网。由于部署得早，网络管理员已经十分熟悉以太网，对它的妙处和怪脾气都了如指掌，因此其他局域网技术出现时，他们也不愿意改用新技术。其次，令牌环、FDDI 和 ATM 都比以太网复杂，成本也更高，这让网络管理员更加不愿更换技术。第三，转用其他局域网技术（如 FDDI 或 ATM）最有说服力的理由，通常是新技术提供了更高的数据速率。然而，以太网总能奋起应战，推出数据速率相同甚至更高的版本。20 世纪 90 年代初，交换式以太网也问世了，进一步提高了以太网的有效数据速率。最后，由于以太网如此普及，以太网硬件（特别是适配器和交换机）已经成为通用商品，价格低得惊人。

<a id="b43"></a>

最初的以太网局域网由鲍勃·梅特卡夫和戴维·博格斯在 20 世纪 70 年代中期发明。它采用同轴电缆总线将各个结点互联起来。事实上，以太网的总线拓扑贯穿整个 20 世纪 80 年代，一直沿用到 90 年代中期。采用总线拓扑的以太网是广播式局域网，发出的所有帧都会传到总线上连接的全部适配器，并由它们处理。回想一下，我们在 [第 6.3.2 节](net-6-3.md#b26) 中介绍过以太网采用的带二进制指数退避的 CSMA/CD 多路访问协议。

<a id="b44"></a>

到 20 世纪 90 年代末，大多数公司和大学都已将原有局域网换成了采用集线器星形拓扑的以太网。在这种部署方式中，主机（和路由器）通过铜质双绞线直接连接到集线器。集线器是一种物理层设备，处理的单位是单个比特，而非帧。当一个表示 0 或 1 的比特从某个接口到达时，集线器所做的只是重新生成这个比特，增强其信号能量，再把它发送到所有其他接口上。因此，采用集线器星形拓扑的以太网也是广播式局域网。集线器每从某个接口收到一个比特，都会从其他所有接口各发送一个副本。特别是，如果集线器同时从两个不同的接口收到帧，就会发生碰撞，生成这些帧的结点必须重传。

<a id="b45"></a>

21 世纪初，以太网又经历了一次重大演变。以太网仍然采用星形拓扑，但中心的集线器换成了交换机。本章稍后将深入研究交换式以太网。这里我们只提一点，交换机不仅“无碰撞”，还是一台名副其实的存储转发分组交换设备。不过，路由器的工作范围可达第 <span style="border-bottom:1px dotted currentColor" data-gap="624-1">3</span> 层，交换机则只工作到第 <span style="border-bottom:1px dotted currentColor" data-gap="624-2">2</span> 层。

<a id="b46"></a>

### 以太网帧结构

<a id="b47"></a>

通过考察 [图 6.20](net-6-4.md#b49) 所示的以太网帧，我们可以了解许多有关以太网的知识。为了给以太网帧的讨论提供一个具体背景，考虑从一台主机向另一台主机发送一个 IP 数据报的情形，两台主机都在同一个以太网局域网上（如 [图 6.17](net-6-4.md#b17) 中的以太网局域网）。（虽然这里以太网帧的有效载荷是 IP 数据报，但要注意，以太网帧也能承载其他网络层分组。）设发送适配器 A 的 MAC 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="625-1">AA-AA-AA-AA-AA-AA</span>，接收适配器 B 的 MAC 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="625-2">BB-BB-BB-BB-BB-BB</span>。发送适配器将 IP 数据报封装在以太网帧中，把帧交给物理层。接收适配器从物理层接收帧，取出 IP 数据报，并将其交给网络层。在这一背景下，我们现在来考察 [图 6.20](net-6-4.md#b49) 所示的以太网帧中的 6 个字段。

<a id="b49"></a>

|   |   |   |   |   |   |
| --- | --- | --- | --- | --- | --- |
| 前导码 | 目的地址 | 源地址 | 类型 | 数据… | CRC |

<a id="b48"></a>

[图 6.20](net-6-4.md#b49)： 以太网帧结构

<a id="b50"></a>

- 数据字段（<span style="border-bottom:1px dotted currentColor" data-gap="625-3">46</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="625-4">1500 字节</span>）。这个字段携带 IP 数据报。以太网的最大传输单元（MTU）为 <span style="border-bottom:1px dotted currentColor" data-gap="625-5">1500 字节</span>。这意味着，如果 IP 数据报的长度超过 <span style="border-bottom:1px dotted currentColor" data-gap="625-6">1500 字节</span>，主机就必须按照 [第 4.3.2 节](net-4-3.md#b17) 中介绍的方式对数据报进行分片。数据字段的最小长度为 <span style="border-bottom:1px dotted currentColor" data-gap="625-7">46 字节</span>。因此，如果 IP 数据报短于 <span style="border-bottom:1px dotted currentColor" data-gap="625-8">46</span> 字节，就必须向数据字段中加入“填充”内容，将其补足到 <span style="border-bottom:1px dotted currentColor" data-gap="625-9">46 字节</span>。采用填充时，交给网络层的数据既包含 IP 数据报，也包含填充内容。网络层利用 IP 数据报首部中的长度字段去除填充内容。

> 中文第 8 版第 337 页　（仅供参校）第 8 版以太网帧的数据字段为 46 至 1 500 字节，少于 46 字节时需要填充，MTU 为 1 500 字节。

> 另见　[第 4.3.1 节](net-4-3.md#b2) IPv4 分片及相关首部字段简介

<a id="b51"></a>

- 目的地址 <span style="border-bottom:1px dotted currentColor" data-gap="626-1">（6 字节）</span>。这个字段包含目的适配器的 MAC 地址 <span style="border-bottom:1px dotted currentColor" data-gap="626-2">BB-BB-BB-BB-BB-BB</span>。适配器 B 收到一个以太网帧时，如果其目的地址为 <span style="border-bottom:1px dotted currentColor" data-gap="626-3">BB-BB-BB-BB-BB-BB</span> 或 MAC 广播地址，就将帧的数据字段内容交给网络层。如果帧中的目的 MAC 地址是其他任何地址，适配器 B 就丢弃该帧。

<a id="b52"></a>

- 源地址（<span style="border-bottom:1px dotted currentColor" data-gap="626-4">6 字节</span>）。这个字段包含把帧发送到局域网上的适配器的 MAC 地址，在本例中为 <span style="border-bottom:1px dotted currentColor" data-gap="626-5">AA-AA-AA-AA-AA-AA</span>。

<a id="b53"></a>

- 类型字段 <span style="border-bottom:1px dotted currentColor" data-gap="626-6">（2 字节）</span>。类型字段使以太网可以多路复用不同的网络层协议。要理解这一点，得记住主机除了可以使用 IP，还可以使用其他网络层协议。事实上，同一台主机可能支持多种网络层协议，为不同的应用使用不同的协议。因此，以太网帧到达适配器 B 时，适配器 B 需要知道应该把数据字段中的内容交给（即多路分解到）哪个网络层协议。IP 和其他网络层协议（如 Novell IPX 或 AppleTalk）各有自己标准化的类型号。此外，上一节讨论的 ARP 协议也有自己的类型号。如果到达的帧包含一个 ARP 分组（即类型字段的值为十六进制数 <span style="border-bottom:1px dotted currentColor" data-gap="626-7">0806</span>），该 ARP 分组就会向上多路分解到 ARP 协议。注意，类型字段类似于网络层数据报中的协议字段以及传输层报文段中的端口号字段，所有这些字段都起着把某一层的协议与上一层的协议联系起来的作用。

> 中文第 8 版第 338 页　（仅供参校）第 8 版的以太网类型字段为 2 字节，ARP 对应的类型值为十六进制 0806。

<a id="b54"></a>

- 循环冗余校验（CRC）（<span style="border-bottom:1px dotted currentColor" data-gap="626-8">4 字节</span>）。如 [第 6.2.3 节](net-6-2.md#b20) 所述，CRC 字段的作用是让接收适配器（即适配器 B）能够检测帧中的比特差错。

> 中文第 8 版第 338 页　（仅供参校）第 8 版在此标明以太网帧的 CRC 字段长度为 4 字节。

<a id="b55"></a>

- 前导码（<span style="border-bottom:1px dotted currentColor" data-gap="627-1">8 字节</span>）。以太网帧以一个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="627-2">8 字节</span> 的前导码字段开头。前导码的前 <span style="border-bottom:1px dotted currentColor" data-gap="627-3">7 字节</span> 中每个字节的值都是 <span style="border-bottom:1px dotted currentColor" data-gap="627-4">10101010</span>，最后一个字节为 <span style="border-bottom:1px dotted currentColor" data-gap="627-5">10101011</span>。前导码的前 <span style="border-bottom:1px dotted currentColor" data-gap="627-6">7 字节</span> 用来“唤醒”接收适配器，并使它们的时钟与发送方的时钟同步。为什么时钟会不同步呢？别忘了，取决于以太网局域网的类型，适配器 A 打算以 <span style="border-bottom:1px dotted currentColor" data-gap="627-7">10 Mbps</span>、<span style="border-bottom:1px dotted currentColor" data-gap="627-8">100 Mbps</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="627-9">1 Gbps</span> 的速率发送帧。不过，世上没有绝对完美的事，适配器 A 发送帧的速率不会与目标速率完全一致，总会有些偏差，而这种偏差并不 <span style="border-bottom:1px dotted currentColor" data-gap="627-13">是局域网上的其他适配器事先就能知道的。接收适配器只要锁定前导码前 7 个字节中的比特，就能使自己的时钟与适配器 A 的时钟同步。第 8 个字节的最后两个比特是最先出现的两个连续的 1，提醒适配器 B 接下来就是帧的实际内容。</span>

> 中文第 8 版第 338 页　（仅供参校）第 8 版将前同步码计为 8 字节，前 7 字节均为 10101010，最后一字节为 10101011，传输速率举例为 10 Mbps、100 Mbps、1 Gbps。

<a id="b56"></a>

所有以太网技术都为网络层提供无连接服务。也就是说，适配器 A 要向适配器 B 发送数据报时，直接把数据报封装在一个以太网帧中并将帧发送到局域网，无须事先与适配器 B 握手。这种第 <span style="border-bottom:1px dotted currentColor" data-gap="627-10">2</span> 层的无连接服务类似于 IP 在第 <span style="border-bottom:1px dotted currentColor" data-gap="627-11">3</span> 层提供的数据报服务和 UDP 在第 <span style="border-bottom:1px dotted currentColor" data-gap="627-12">4</span> 层提供的无连接服务。

<a id="b57"></a>

以太网技术为网络层提供的是不可靠服务。具体来说，适配器 B 收到适配器 A 发来的一帧时，会对该帧进行 CRC 检测，但检测通过时不发送确认，检测不通过时也不发送否定确认。如果一帧未通过 CRC 检测，适配器 B 只会将它丢弃。因此，适配器 A 无从知道自己发出的帧是否到达了适配器 B，又是否通过了 CRC 检测。在链路层不提供可靠传输，有助于保持以太网的简单和低成本。不过，这也意味着交给网络层的数据报流中可能有缺漏。

<a id="b58"></a>

### 案例回顾

<a id="b59"></a>

#### Bob Metcalfe 与以太网

<a id="b60"></a>

20 世纪 70 年代初，Bob Metcalfe 在哈佛大学攻读博士学位期间，在麻省理工学院参与了 ARPAnet 的研究工作。在求学期间，他还接触到了 Abramson 关于 ALOHA 和随机接入协议的研究。取得博士学位后、即将到施乐帕洛阿尔托研究中心（Xerox PARC）工作之前，他花了三个月时间访问 Abramson 及其在夏威夷大学的同事，亲身了解了 ALOHAnet。在施乐 PARC，Metcalfe 接触到了 Alto 计算机。这种计算机在许多方面都是 20 世纪 80 年代个人计算机的先驱。Metcalfe 意识到，需要用一种成本低廉的方式把这些计算机连接成网。于是，凭借对 ARPAnet、ALOHAnet 和随机接入协议的了解，Metcalfe 与同事 David Boggs 一起发明了以太网。

<a id="b61"></a>

Metcalfe 和 Boggs 最初的以太网以 <span style="border-bottom:1px dotted currentColor" data-gap="628-1">2.94 Mbps</span> 的速率运行，最多能连接 <span style="border-bottom:1px dotted currentColor" data-gap="628-2">256</span> 台主机，主机之间的距离可达一英里。Metcalfe 和 Boggs 成功地让施乐 PARC 的大多数研究人员都通过各自的 Alto 计算机进行通信。随后，Metcalfe 促成施乐、Digital 和 Intel 三家公司结成联盟，制定了 <span style="border-bottom:1px dotted currentColor" data-gap="628-3">10 Mbps</span> 以太网标准，并获得 IEEE 批准。施乐对以太网的商业化并没有表现出多大兴趣。1979 年，Metcalfe 创办了自己的公司 <span style="border-bottom:1px dotted currentColor" data-gap="628-4">3</span>Com，开发包括以太网在内的网络技术，并推动其商业化。特别是，20 世纪 80 年代初，<span style="border-bottom:1px dotted currentColor" data-gap="628-5">3</span>Com 为当时极受欢迎的 IBM 个人计算机开发并销售了以太网卡。

> 中文第 8 版第 339 页　（仅供参校）第 8 版记载最初的以太网速率为 2.94 Mbps，最多连接 256 台主机，后来的标准为 10 Mbps，Metcalfe 创办的公司名为 3Com。

<a id="b62"></a>

2022 年，Metcalfe 因在以太网的发明、标准化和商业化方面做出的贡献，获得了 ACM A. M. 图灵奖（常被称为“计算机科学界的诺贝尔奖”）\[ACM 2022\]。

<a id="b63"></a>

如果以太网帧被丢弃而导致数据报流中出现缺漏，主机 B 上的应用也会看到缺漏吗？我们在 [第 3 章](net-3.md) 中学过，这取决于应用使用 UDP 还是 TCP。如果应用使用 UDP，主机 B 中的应用确实会看到数据有缺漏。另一方面，如果应用使用 TCP，那么主机 B 中的 TCP 不会对丢弃的帧中所含数据进行确认，从而使主机 A 中的 TCP 执行重传。注意，TCP 重传数据时，数据最终还会回到先前丢弃它的那个以太网适配器。因此，从这个意义上说，以太网确实会重传数据，不过以太网并不知道自己正在传送的究竟是携带全新数据的全新数据报，还是一个所含数据已经发送过至少一次的数据报。

<a id="b64"></a>

### 以太网技术

<a id="b65"></a>

在上面的讨论中，我们说起以太网时，仿佛它只有一种协议标准。实际上，以太网有许多不同的版本，各有一些令人眼花缭乱的缩写，如 <span style="border-bottom:1px dotted currentColor" data-gap="629-1">10BASE-T</span>、<span style="border-bottom:1px dotted currentColor" data-gap="629-2">10BASE-2</span>、<span style="border-bottom:1px dotted currentColor" data-gap="629-3">100BASE-T</span>、<span style="border-bottom:1px dotted currentColor" data-gap="629-4">1000BASE-LX</span>、<span style="border-bottom:1px dotted currentColor" data-gap="629-5">10GBASE-T</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="629-6">40GBASE-T</span>。多年来，<span style="border-bottom:1px dotted currentColor" data-gap="629-7">IEEE 802.3</span> CSMA/CD（以太网）工作组 \[IEEE 802.3 2020\] 已将这些以及其他许多以太网技术标准化。尽管这些缩写看上去颇为费解，实际上却很有规律。缩写的第一部分表示标准规定的速率，<span style="border-bottom:1px dotted currentColor" data-gap="629-8">10</span>、<span style="border-bottom:1px dotted currentColor" data-gap="629-9">100</span>、<span style="border-bottom:1px dotted currentColor" data-gap="629-10">1000、10G</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="629-11">40G</span> 分别对应于 <span style="border-bottom:1px dotted currentColor" data-gap="629-12">10</span> 兆比特（每秒）、<span style="border-bottom:1px dotted currentColor" data-gap="629-13">100</span> 兆比特、吉比特、<span style="border-bottom:1px dotted currentColor" data-gap="629-14">10</span> 吉比特和 <span style="border-bottom:1px dotted currentColor" data-gap="629-15">40</span> 吉比特以太网。“BASE”表示基带以太网，意思是物理媒介只承载以太网流量。几乎所有的 <span style="border-bottom:1px dotted currentColor" data-gap="629-16">802.3</span> 标准都针对基带以太网。缩写的最后一部分指物理媒介本身。以太网既是链路层规范，也是物理层规范，可以使用同轴电缆、铜线和光纤等多种物理媒介。一般来说，“T”指双绞铜线。

<a id="b66"></a>

从历史上看，以太网最初的构想就是一段同轴电缆。早期的 <span style="border-bottom:1px dotted currentColor" data-gap="629-17">10BASE-2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="629-18">10BASE-5</span> 标准规定了使用两种同轴电缆的 <span style="border-bottom:1px dotted currentColor" data-gap="629-19">10 Mbps</span> 以太网，每种电缆的长度都限制在 <span style="border-bottom:1px dotted currentColor" data-gap="629-20">500 米</span> 以内。利用中继器可以延长传输距离。中继器是一种物理层设备，在输入端接收信号，在输出端重新生成信号。同轴电缆与我们把以太网视为广播媒介的看法十分吻合。一个接口发出的所有帧，其他接口都能收到，而以太网的 CSMA/CD 协议很好地解决了多路访问问题。结点只需 <span style="border-bottom:1px dotted currentColor" data-gap="630-1">直接接到电缆上，就组成了一个局域网！</span>

<a id="b67"></a>

多年来，以太网经历了一系列演变，如今的以太网与最初采用同轴电缆的总线拓扑设计已经大不相同。如[图 6.15](net-6-4.md#b2) 至[图 6.17](net-6-4.md#b17) 所示，如今在大多数部署中，结点通过铜线或光缆构成的点对点网段连接到交换机。

<a id="b68"></a>

到了 <span data-gap="630-2">[…]</span>，吉比特以太网已经有了多种标准。顾名思义，吉比特以太网以每秒一吉比特的速率传输比特。早先 <span style="border-bottom:1px dotted currentColor" data-gap="630-3">10 Mbps</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="630-4">100 Mbps</span> 所用的原有以太网 MAC 协议和帧格式都保留了下来。不过，针对双绞铜线 <span style="border-bottom:1px dotted currentColor" data-gap="630-5">（1000BASE-T）</span>、光纤（<span style="border-bottom:1px dotted currentColor" data-gap="630-6">1000BASE-SX</span>、<span style="border-bottom:1px dotted currentColor" data-gap="630-7">1000BASE-LX</span>、<span style="border-bottom:1px dotted currentColor" data-gap="630-8">1000BASE-LX10</span>、<span style="border-bottom:1px dotted currentColor" data-gap="630-9">1000BASE-BX10</span>）和铜缆 <span style="border-bottom:1px dotted currentColor" data-gap="630-10">（1000BASE-CX）</span>，人们定义了速率更高的物理层。以太网允许的传输距离从双绞线的 <span style="border-bottom:1px dotted currentColor" data-gap="630-11">数十</span> 米到某些光纤物理层的 <span style="border-bottom:1px dotted currentColor" data-gap="630-12">数十</span> 千米不等。[图 6.21](net-6-4.md#b70) 展示了这些不同的标准及其共用的以太网 MAC 协议和帧格式。尽管吉比特以太网如今仍在使用，人们已经为 <span data-gap="630-13">[…]</span>、<span data-gap="630-14">[…]</span>、<span data-gap="630-15">[…]</span>、<span data-gap="630-16">[…]</span> 和 <span data-gap="630-17">[…]</span> 制定了更高速的以太网标准。

<a id="b70"></a>

| 层 | 以太网 |
| --- | --- |
| 应用层 |   |
| 传输层 |   |
| 网络层 |   |
| 链路层 | MAC 协议和帧格式 |
| 物理层 | 1000BASE-T · 1000BASE-SX · 1000BASE-LX<br>1000BASE-LX10 · 1000BASE-BX10 · 1000BASE-CX |

<a id="b69"></a>

[图 6.21](net-6-4.md#b70)： 100 Gbps 以太网标准共用一个链路层，采用不同的物理层

> 校注　图题印作 100 Gbps。图内六种物理层标准均以 1000BASE 开头，同页正文以千兆以太网介绍这幅图。

<a id="b71"></a>

在结束对以太网技术的讨论之前，我们来提一个也许已经让你有些困惑的问题。在总线拓扑和基于集线器的星形拓扑盛行的年代，以太网显然是一条广播链路（定义见 [第 6.3 节](net-6-3.md)），结点同时发送时就会发生帧碰撞。为处理这些碰撞，以太网标准纳入了 CSMA/CD 协议，它对于覆盖范围较小的有线广播局域网特别有效。不过，如今以太网普遍使用基于交换机的星形拓扑，采用存储转发分组交换方式，那么以太网真的还需要 MAC 协议吗？我们很快就会看到，交换机会协调自己的传输，在任何时刻都不会向同一个接口同时转发多于一帧的数据。此外，现代交换机都是全双工的，交换机和结点可以同时向对方发送帧而互不干扰。换句话说，在基于交换机的以太网局域网中不会发生碰撞，因此也就无须使用 MAC 协议了！

<a id="b72"></a>

我们已经看到，如今的以太网与 40 多年前 Metcalfe 和 Boggs 最初构想的以太网已大不相同。速率提高了三个数量级，以太网帧可以在多种媒介上传输，交换式以太网已占据主导地位，如今甚至连 MAC 协议也常常用不着了！这一切真的还算以太网吗？答案当然是“按定义，是的”。不过，有趣的是，历经如此多的变化，近 50 年来确实有一样东西始终没有改变，那就是以太网的帧格式 \[Metcalfe 2025\]。也许，这才是以太网标准真正经久不变的核心。

<a id="b73"></a>

## 6.4.3 链路层交换机

<a id="b74"></a>

到目前为止，对于交换机究竟做些什么、怎样工作，我们一直有意说得比较笼统。交换机的作用是接收传入的链路层帧，并把它们转发到出链路上。本小节将详细研究这项转发功能。我们将看到，交换机本身对子网中的主机和路由器是透明的。也就是说，主机或路由器将帧的目的地址设为另一台主机或路由器的地址（而非交换机的地址），然后就放心地把帧发送到局域网中，根本没有意识到会有一台交换机接收并转发这个帧。帧到达交换机任一输出接口的速率都有可能暂时超过该接口的链路容量。为应对这个问题，交换机的输出接口都配有缓冲区，这与路由器输出接口配备数据报缓冲区的做法十分相似。现在，我们来仔细看看交换机如何工作。

<a id="b75"></a>

### 转发与过滤

<a id="b76"></a>

过滤是交换机用来确定一个帧应转发到某个接口，还是应直接丢弃的功能。转发则是交换机用来确定应将帧送往哪些接口，随后将帧移到这些接口的功能。交换机借助交换表完成过滤和转发。交换表包含局域网上一些主机和路由器的表项，但未必涵盖全部主机和路由器。交换表中的一个表项包含（1）一个 MAC 地址，（2）通往该 MAC 地址的交换机接口，以及（3）将该表项加入表中的时间。[图 6.22](net-6-4.md#b78) 给出了 [图 6.15](net-6-4.md#b2) 中最上方那台交换机的交换表示例。对帧转发的这番描述听起来可能与 [第 4 章](net-4.md) 中对数据报转发的讨论类似。事实上，在 [第 4.4 节](net-4-4.md) 讨论通用转发时，我们了解到，许多现代分组交换设备既可以配置为根据第 <span style="border-bottom:1px dotted currentColor" data-gap="632-1">2</span> 层的目的 MAC 地址进行转发（即充当第 <span style="border-bottom:1px dotted currentColor" data-gap="632-2">2</span> 层交换机），也可以配置为根据第 <span style="border-bottom:1px dotted currentColor" data-gap="632-3">3</span> 层的目的 IP 地址进行转发（即充当第 <span style="border-bottom:1px dotted currentColor" data-gap="632-4">3</span> 层路由器）。尽管如此，我们仍要作出一个重要区分，即交换机根据 MAC 地址而非 IP 地址转发分组。 我们还将看到，传统交换表（即非 SDN 环境中的交换表）的构建方式与路由器转发表的构建方式很不相同。

<a id="b78"></a>

| 地址 | 接口 | 时间 |
| --- | --- | --- |
| `62-FE-F7-11-89-A3` | `1` | `9:32` |
| `7C-BA-B2-B4-91-10` | `3` | `9:36` |
| .... | .... | .... |

<a id="b77"></a>

[图 6.22](net-6-4.md#b78)： [图 6.15](net-6-4.md#b2) 中最上方那台交换机的部分交换表

<a id="b79"></a>

为了理解交换机如何进行过滤和转发，假设一个目的地址为 <span style="border-bottom:1px dotted currentColor" data-gap="632-5">DD-DD-DD-DD-DD-DD</span> 的帧经接口 $x$ 到达交换机。交换机以 MAC 地址 <span style="border-bottom:1px dotted currentColor" data-gap="633-1">DD-DD-DD-DD-DD-DD</span> 为索引查找交换表。可能出现 3 种情况。

> 中文第 8 版第 341 页　（仅供参校）第 8 版中，目的地址 DD-DD-DD-DD-DD-DD 的帧从接口 x 到达，查无表项就向其余接口泛洪，查到 x 就过滤，查到 y ≠ x 就向 y 转发。

<a id="b80"></a>

- 表中没有与 <span style="border-bottom:1px dotted currentColor" data-gap="633-2">DD-DD-DD-DD-DD-DD</span> 对应的表项。此时，交换机将帧的副本转发到除接口 $x$ 之外所有接口前的输出缓冲区。换句话说，如果没有与目的地址对应的表项，交换机就广播该帧。

<a id="b81"></a>

- 表中有一个表项将 <span style="border-bottom:1px dotted currentColor" data-gap="633-4">DD-DD-DD-DD-DD-DD</span> 与接口 $x$ 关联起来。这时，帧来自适配器 <span style="border-bottom:1px dotted currentColor" data-gap="633-6">DD-DD-DD-DD-DD-DD</span> 所在的局域网网段。既然无须把帧转发到任何其他接口，交换机就执行过滤功能，直接丢弃该帧。

<a id="b82"></a>

- 表中有一个表项将 <span style="border-bottom:1px dotted currentColor" data-gap="633-7">DD-DD-DD-DD-DD-DD</span> 与接口 $y\ne x$ 关联起来。这时，需要将帧转发到连接在接口 $y$ 上的局域网网段。交换机执行转发功能，把帧放入接口 $y$ 前的输出缓冲区。

<a id="b83"></a>

下面结合 [图 6.15](net-6-4.md#b2) 中最上方那台交换机及其在 [图 6.22](net-6-4.md#b78) 中的交换表，逐步看看这些规则如何应用。假设一个目的地址为 <span style="border-bottom:1px dotted currentColor" data-gap="633-11">62-FE-F7-11-89-A3</span> 的帧从接口 <span style="border-bottom:1px dotted currentColor" data-gap="633-12">1</span> 到达交换机。交换机查表后发现，目的地位于接口 <span style="border-bottom:1px dotted currentColor" data-gap="633-13">1</span> 所连接的局域网网段上（即电气工程系的网段）。这意味着该帧已经在目的地所在的网段上广播过了。因此，交换机会过滤（即丢弃）该帧。现在假设一个目的地址相同的帧从接口 <span style="border-bottom:1px dotted currentColor" data-gap="633-14">2</span> 到达。交换机再次查表，发现目的地位于接口 <span style="border-bottom:1px dotted currentColor" data-gap="633-15">1</span> 的方向，于是将帧转发到接口 <span style="border-bottom:1px dotted currentColor" data-gap="633-16">1</span> 前的输出缓冲区。从这个例子不难看出，只要交换表完整、准确，交换机就可以把帧向目的地转发，无须进行任何广播。

<a id="b84"></a>

从这个意义上说，交换机比集线器更“聪明”。可是，这张交换表最初是怎样配置好的？链路层是否有类似网络层路由选择协议的协议？还是说，必须由忙得不可开交的管理员手动配置交换表呢？

<a id="b85"></a>

### 自学习

<a id="b86"></a>

交换机有一个很棒的特性（特别是对本已忙得不可开交的网络管理员而言），它能自动、动态、自主地建立交换表，无须网络管理员或配置协议的任何干预。换句话说，交换机能够自学习。它通过以下方式实现这种能力。

<a id="b87"></a>

<strong>1.</strong> 交换表最初为空。

<a id="b88"></a>

<strong>2.</strong> 对于接口上收到的每个帧，交换机都在交换表中存入（1）帧的源地址字段中的 MAC 地址，（2）该帧到达的接口，以及（3）当前时间。这样，交换机就在表中记录了发送方所在的局域网网段。如果局域网上的每台主机最终都发送过帧，那么每台主机最终也都会被记录在表中。

<a id="b89"></a>

<strong>3.</strong> 如果经过一段时间（老化时间），交换机始终没有收到以表中某个地址为源地址的帧，就会从交换表中删除这个地址。这样，如果一台个人计算机被另一台个人计算机（配有不同的适配器）替换，原来那台计算机的 MAC 地址最终就会从交换表中清除。

<a id="b90"></a>

我们以 [图 6.15](net-6-4.md#b2) 中最上方那台交换机及其在 [图 6.22](net-6-4.md#b78) 中对应的交换表为例，逐步看看自学习是如何进行的。假设在 <span style="border-bottom:1px dotted currentColor" data-gap="634-1">9:39</span> 时刻，一个源地址为 <span style="border-bottom:1px dotted currentColor" data-gap="634-2">01-12-23-34-45-56</span> 的帧从接口 <span style="border-bottom:1px dotted currentColor" data-gap="634-3">2</span> 到达。再假设交换表中没有这个地址。于是，交换机就在表中添加一个新表项，如 [图 6.23](net-6-4.md#b92) 所示。

<a id="b92"></a>

| 地址 | 接口 | 时间 |
| --- | --- | --- |
| `01-12-23-34-45-56` | `2` | `9:39` |
| `62-FE-F7-11-89-A3` | `1` | `9:32` |
| `7C-BA-B2-B4-91-10` | `3` | `9:36` |
| .... | .... | .... |

<a id="b91"></a>

[图 6.23](net-6-4.md#b92)： 交换机获知地址为 01-12-23-34-45-56 的适配器所在的位置

<a id="b93"></a>

继续看这个例子。假设交换机的老化时间为 <span style="border-bottom:1px dotted currentColor" data-gap="635-1">60</span> 分钟，在 <span style="border-bottom:1px dotted currentColor" data-gap="635-3">9:32</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="635-4">10:32</span> 之间，没有源地址为 <span style="border-bottom:1px dotted currentColor" data-gap="635-2">62-FE-F7-11-89-A3</span> 的帧到达交换机。那么到了 <span style="border-bottom:1px dotted currentColor" data-gap="635-5">10:32</span> 时刻，交换机就从表中删除这个地址。

> 中文第 8 版第 342 页　（仅供参校）第 8 版中，9:39 学到的是新地址 01-12-23-34-45-56，随后 60 分钟的老化示例针对另一地址 62-FE-F7-11-89-A3，区间为 9:32 至 10:32。两项的时间不能混用。

<a id="b94"></a>

交换机是即插即用设备，因为它无须网络管理员或用户干预。网络管理员要安装交换机，只需把各个局域网网段接到交换机接口上即可。无论在安装时，还是在从某个局域网网段移除一台主机时，管理员都无须配置交换表。交换机还是全双工的，也就是说，交换机的任何一个接口都能同时发送和接收数据。

<a id="b95"></a>

### 链路层交换的性质

<a id="b96"></a>

介绍了链路层交换机的基本工作方式后，现在来考察它们的特点和性质。与使用总线或基于集线器的星形拓扑等广播链路相比，采用交换机有以下几个优点。

<a id="b97"></a>

- 消除碰撞。在用交换机构建的局域网中（没有集线器），不会因为碰撞而浪费带宽！交换机会缓存帧，在任一时刻绝不会向同一网段发送一个以上的帧。与路由器一样，交换机的最大总吞吐量等于其所有接口的速率之和。因此，与采用广播链路的局域网相比，交换机能使性能显著提高。

<a id="b98"></a>

- 异构链路。由于交换机将各条链路彼此隔离，局域网中的不同链路可以采用不同的速率和不同的传输介质。例如，[图 6.15](net-6-4.md#b2) 中最上方的交换机可能连接着 3 条 <span style="border-bottom:1px dotted currentColor" data-gap="636-1">1 Gbps</span> <span style="border-bottom:1px dotted currentColor" data-gap="636-2">1000BASE-T</span> 铜缆链路、2 条 <span style="border-bottom:1px dotted currentColor" data-gap="636-3">100 Mbps</span> <span style="border-bottom:1px dotted currentColor" data-gap="636-4">100BASE-FX</span> 光纤链路和 1 条 <span style="border-bottom:1px dotted currentColor" data-gap="636-5">100BASE-T</span> 铜缆链路。因此，交换机十分适合用来混合部署旧设备与新设备。

> 中文第 8 版第 343 页　（仅供参校）第 8 版图 6-15 的混合链路例子采用 3 条 1 Gbps 的 1000BASE-T 铜缆链路、2 条 100 Mbps 的 100BASE-FX 光纤链路和 1 条 100BASE-T 铜缆链路。

<a id="b99"></a>

- 管理。除了增强安全性（见“聚焦安全”专栏），交换机还能简化网络管理。例如，如果某个适配器发生故障，没完没了地发送以太网帧（称为喋喋不休的适配器），交换机就能检测到这一问题，并从内部断开与故障适配器的连接。有了这项功能，网络管理员就不必为了排除故障而从床上爬起来，开车赶回单位了。同样，一根电缆断开时，只有原本使用这根电缆连接交换机的那台主机会断网。在使用同轴电缆的年代，很多网络管理员都曾花上几个小时“沿线巡查”（更准确地说，是“趴在地板上爬”），寻找让整个网络瘫痪的电缆断点。交换机还会收集有关带宽使用情况、碰撞率和流量类型的统计数据，并将这些信息提供给网络管理员。这些信息可以用来查找和排除故障，也可以用于规划局域网未来的发展。研究人员正在通过部署原型系统，探索为以太网局域网增添更多管理功能的途径 \[Casado 2007; Koponen 2011\]。

<a id="b100"></a>

### 安全专题

<a id="b101"></a>

#### 交换式局域网中的嗅探与交换表投毒

<a id="b102"></a>

主机接入交换机后，通常只会收到发给自己的帧。例如，考虑 [图 6.17](net-6-4.md#b17) 中的交换式局域网。当主机 A 向主机 B 发送一个帧，并且交换表中有主机 B 对应的表项时，交换机就只把帧转发给主机 B。即使主机 C 恰好运行着嗅探器，它也无法嗅探到这个从 A 发往 B 的帧。因此，与 <span style="border-bottom:1px dotted currentColor" data-gap="637-1">802.11</span> 局域网或基于集线器的以太网局域网等广播链路环境相比，攻击者在交换式局域网中更难嗅探帧。不过，由于交换机会广播目的地址不在交换表中的帧，C 上的嗅探器仍能嗅探到一些并非发给 C 的帧。此外，嗅探器还能嗅探到以广播地址 <span style="border-bottom:1px dotted currentColor" data-gap="637-2">FF-FF-FF-FF-FF-FF</span> 为目的地址的所有以太网广播帧。一种众所周知的交换机攻击称为交换机投毒。在这种攻击中，大量具有不同虚假源 MAC 地址的分组涌入交换机，导致交换表被虚假表项填满，不再有空间容纳合法主机的 MAC 地址。这使交换机不得不广播大多数帧，嗅探器便能捕获这些帧 \[Skoudis 2006\]。 由于这种攻击即使对经验丰富的攻击者来说也相当复杂，因此交换机遭受嗅探攻击的风险明显低于集线器和无线局域网。

<a id="b103"></a>

### 交换机与路由器的比较

<a id="b104"></a>

我们在 [第 4 章](net-4.md) 中学过，路由器是根据网络层地址转发分组的存储转发分组交换设备。交换机也是存储转发分组交换设备，但它与路由器有一个根本区别，即交换机根据 MAC 地址转发分组。路由器是第 <span style="border-bottom:1px dotted currentColor" data-gap="637-3">3</span> 层分组交换设备，交换机则是第 <span style="border-bottom:1px dotted currentColor" data-gap="637-4">2</span> 层分组交换设备。不过，回想我们在 [第 4.4 节](net-4-4.md) 中学过的内容，采用“匹配加动作”操作的现代交换机，既可以根据帧的目的 MAC 地址转发第 <span style="border-bottom:1px dotted currentColor" data-gap="637-5">2</span> 层的帧，也可以根据数据报的目的 IP 地址转发第 <span style="border-bottom:1px dotted currentColor" data-gap="637-6">3</span> 层的数据报。事实上，我们已经看到，采用 OpenFlow 标准的交换机能够根据帧首部、数据报首部和传输层首部共 11 个不同字段中的任意字段进行通用分组转发。

<a id="b105"></a>

尽管交换机和路由器有根本区别，网络管理员在安装互连设备时却常常必须在两者之间做出选择。例如，对于 [图 6.15](net-6-4.md#b2) 中的网络，网络管理员完全可以同样轻松地用一台路由器替代交换机，把各部门的局域网、服务器和因特网网关路由器连接起来。事实上，使用路由器也能让各部门相互通信而不发生碰撞。既然交换机和路由器都可以用作互连设备，那么这两种方案各有什么优缺点呢？

<a id="b106"></a>

先考虑交换机的优缺点。如前所述，交换机即插即用，全世界工作繁忙的网络管理员都很看重这一点。交换机还可以达到相对较高的过滤和转发速率。如 [图 6.24](net-6-4.md#b108) 所示，交换机处理帧时只需处理到第 <span style="border-bottom:1px dotted currentColor" data-gap="638-1">2</span> 层，而路由器处理数据报时必须处理到第 <span style="border-bottom:1px dotted currentColor" data-gap="638-2">3</span> 层。另一方面，为了防止广播帧循环传送，交换网络的活跃拓扑必须限制为一棵生成树。此外，大型交换网络要求主机和路由器维护庞大的 ARP 表，还会产生大量 ARP 流量和处理开销。再者，交换机容易受到广播风暴的影响。如果一台主机出了故障，没完没了地发送以太网广播帧，交换机就会转发所有这些帧，导致整个网络瘫痪。

<a id="b108"></a>

![图 6.24 · 交换机、路由器和主机中的分组处理 — 两端主机处理五层。蓝线在交换机内上升到链路层，在路由器内上升到网络层。](../../assets/net/drawings/fig-6-24-zh.svg)

<a id="b107"></a>

[图 6.24](net-6-4.md#b108)： 交换机、路由器和主机中的分组处理

<a id="b109"></a>

现在来考虑路由器的优缺点。由于网络层编址通常采用层次结构（不同于 MAC 编址的扁平结构），即使网络中存在冗余路径，分组通常也不会在路由器之间循环传送。（不过，路由表配置错误时，分组可能会循环传送。但我们在 [第 4 章](net-4.md) 中学过，IP 利用数据报首部中的一个特殊字段来限制这种循环。）因此，分组无须局限在一棵生成树上，可以走源与目的地之间的最佳路径。正因为路由器不受生成树的限制，因特网才能构建出丰富多样的拓扑，例如在欧洲与北美洲之间同时存在多条活跃链路。路由器的另一个特点是可以像防火墙一样，阻挡第 <span style="border-bottom:1px dotted currentColor" data-gap="639-1">2</span> 层的广播风暴。不过，路由器最显著的缺点也许是无法即插即用，路由器本身及与其连接的主机都需要配置 IP 地址。此外，路由器必须一直处理到第 <span style="border-bottom:1px dotted currentColor" data-gap="639-2">3</span> 层的字段，因此处理每个分组所需的时间往往比交换机长。最后，router 这个词有两种读法，可以读成“rootor”，也可以读成“rowter”，人们为争论哪一种读音才正确浪费了大量时间 \[Perlman 1999\]。

<a id="b110"></a>

既然交换机和路由器各有优缺点（汇总见 [表 6.1](net-6-4.md#b111)），那么机构网络（如大学校园网或企业园区网）什么时候应该使用交换机，什么时候应该使用路由器呢？由几百台主机组成的小型网络，通常只有几个局域网网段。对这些小型网络来说，交换机就足够了，因为交换机既能把流量限制在局部，又能提高总吞吐量，还无须配置任何 IP 地址。不过，拥有数千台主机的较大网络，内部通常除了交换机之外还有路由器。路由器能提供更稳健的流量隔离，控制广播风暴，并在网络中的各主机之间采用更“智能”的路由。

<a id="b111"></a>

表 6.1： 常用互连设备的典型特性比较

<a id="b112"></a>

|   | 集线器 | 路由器 | 交换机 |
| --- | --- | --- | --- |
| 流量隔离 | 否 | 是 | 是 |
| 即插即用 | 是 | 否 | 是 |
| 最优路由选择 | 否 | 是 | 否 |

<a id="b113"></a>

## 6.4.4 虚拟局域网（VLAN）

<a id="b114"></a>

在先前讨论 [图 6.15](net-6-4.md#b2) 时，我们指出，现代机构的局域网通常采用层次式配置，每个工作组（部门）都有自己的交换局域网，再通过层次化组织的交换机与其他工作组的交换局域网相连。在理想的世界里，这样的配置运行良好，可现实世界往往远非理想。[图 6.15](net-6-4.md#b2) 中的配置有三个缺点。

<a id="b115"></a>

- 缺乏流量隔离。尽管这种层次结构将工作组内部的流量限制在一台交换机以内，广播流量（如携带 ARP 和 DHCP 报文的帧，或自学习交换机尚未学到其目的地址的帧）仍必须传遍整个机构网络。限制这些广播流量的传播范围可以改善局域网的性能。也许更重要的是，出于安全和隐私方面的考虑，我们也可能希望限制局域网的广播流量。例如，如果一个工作组是公司的高管团队，另一个工作组里有心怀不满、正在运行 Wireshark 分组嗅探器的员工，那么网络管理员很可能希望高管的流量压根儿就不会到达这些员工的主机。把 [图 6.15](net-6-4.md#b2) 中间的交换机换成一台路由器就可以实现这类隔离。我们很快就会看到，采用交换式（第 <span style="border-bottom:1px dotted currentColor" data-gap="640-1">2</span> 层）方案同样可以实现这种隔离。

<a id="b116"></a>

- 交换机利用率低。如果机构有 <span style="border-bottom:1px dotted currentColor" data-gap="640-2">10</span> 个工作组，而不是三个，就需要 <span style="border-bottom:1px dotted currentColor" data-gap="640-3">10</span> 台第一级交换机。如果每组规模都很小，比方说不到 <span style="border-bottom:1px dotted currentColor" data-gap="640-4">10</span> 人，那么一台有 <span style="border-bottom:1px dotted currentColor" data-gap="640-5">96</span> 个端口的交换机很可能就足以容纳所有人，可是单独使用这样一台交换机又无法提供流量隔离。

> 中文第 8 版第 345 页　（仅供参校）第 8 版举例说明，若有 10 个组就要用 10 台第一级交换机，而每组少于 10 人时，一台 96 端口的交换机就能容纳所有人。

<a id="b117"></a>

- 用户管理。如果员工从一个工作组调到另一个工作组，就必须改动实际布线，把这名员工连接到 [图 6.15](net-6-4.md#b2) 中的另一台交换机。同时属于两个工作组的员工会使问题变得更加棘手。

<a id="b118"></a>

幸运的是，使用支持虚拟局域网（VLAN）的交换机就能解决上述所有难题。顾名思义，支持 VLAN 的交换机允许在同一套物理局域网基础设施上定义多个虚拟局域网。同一 VLAN 中的主机相互通信时，就好像只有它们连接在这台交换机上，其他主机都没有接入一样。在基于端口的 VLAN 中，网络管理员把交换机的端口（接口）划分为若干组。每个组构成一个 VLAN，每个 VLAN 中的各端口构成一个广播域（即从一个端口发出的广播流量只能到达组内的其他端口）。[图 6.25](net-6-4.md#b120) 展示了一台有 <span style="border-bottom:1px dotted currentColor" data-gap="641-1">16</span> 个端口的交换机。端口 <span style="border-bottom:1px dotted currentColor" data-gap="641-2">2</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="641-3">8</span> 属于 EE VLAN，端口 <span style="border-bottom:1px dotted currentColor" data-gap="641-4">9</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="641-5">15</span> 属于 CS VLAN（端口 <span style="border-bottom:1px dotted currentColor" data-gap="641-6">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="641-7">16</span> 尚未分配）。这种 VLAN 配置解决了前面提到的所有难题。EE VLAN 和 CS VLAN 的帧彼此隔离，[图 6.15](net-6-4.md#b2) 中的两台交换机已由一台交换机取代。如果连接到交换机端口 <span style="border-bottom:1px dotted currentColor" data-gap="641-8">8</span> 的用户加入了 CS 系，网络运营商只需重新配置 VLAN 软件，使端口 <span style="border-bottom:1px dotted currentColor" data-gap="641-9">8</span> 改为关联到 CS VLAN 即可。 不难想象 VLAN 交换机是如何配置和运行的。网络管理员通过交换机管理软件声明某个端口属于指定的 VLAN（未声明的端口属于默认 VLAN），交换机内部维护一张从端口到 VLAN 的映射表，交换机硬件只在属于同一个 VLAN 的端口之间交付帧。

<a id="b120"></a>

![图 6.25 · 一台交换机上的两个 VLAN — 电气工程系使用端口 2 至 8，计算机科学系使用端口 9 至 15。端口 1 和 16 未加入这两个 VLAN。](../../assets/net/drawings/fig-6-25-zh.svg)

<a id="b119"></a>

[图 6.25](net-6-4.md#b120)： 在一台交换机上配置两个 VLAN

<a id="b121"></a>

然而，把两个 VLAN 完全隔离开来，又带来了一个新难题！怎样才能把电气工程系（EE）的流量发送到计算机科学系（CS）呢？一种办法是把 VLAN 交换机的一个端口（如 [图 6.25](net-6-4.md#b120) 中的端口 <span style="border-bottom:1px dotted currentColor" data-gap="642-1">1</span>）连接到外部路由器，并将该端口配置为同时属于 EE 和 CS 两个 VLAN。这样，尽管 EE 系和 CS 系共用同一台物理交换机，逻辑配置看起来却像是两系各有一台交换机，再通过路由器相连。从 EE 系发往 CS 系的 IP 数据报首先穿过 EE VLAN 到达路由器，再由路由器转发回来，经过 CS VLAN 到达 CS 系的主机。好在交换机厂商把 VLAN 交换机和路由器集成到了同一台设备里，网络管理员很容易就能完成这样的配置，无须另设外部路由器。本章末尾有一道习题将更详细地探讨这种情形。

<a id="b122"></a>

再回到 [图 6.15](net-6-4.md#b2)。现在假设学校没有独立的计算机工程系，倒是有些 EE 系和 CS 系的教师在另一栋楼里办公。他们（当然！）需要在那里接入网络，而且（当然！）希望自己仍然属于本系的 VLAN。[图 6.26](net-6-4.md#b125) 展示了第二台有 <span style="border-bottom:1px dotted currentColor" data-gap="642-2">8</span> 个端口的交换机，其端口已按需要分别划归 EE VLAN 或 CS VLAN。但是，应该如何把这两台交换机互连起来呢？一种简单的办法是在每台交换机上指定一个属于 CS VLAN 的端口（对 EE VLAN 也做同样的安排），再把对应的端口彼此相连，如[图 6.26](net-6-4.md#b125)(a) 所示。不过，这种办法的可扩展性很差，因为有 <em>N</em> 个 VLAN 时，单是为了把这两台交换机互连起来，每台交换机就需要用掉 <em>N</em> 个端口。

<a id="b123"></a>

一种可扩展性更好的 VLAN 交换机互连方法称为 VLAN 干线连接。在[图 6.26](net-6-4.md#b125)(b) 所示的 VLAN 干线连接方案中，每台交换机上都有一个专门的端口（左侧交换机的端口 <span style="border-bottom:1px dotted currentColor" data-gap="642-3">16</span> 和右侧交换机的端口 <span style="border-bottom:1px dotted currentColor" data-gap="642-4">1</span>）配置为干线端口，用来互连两台 VLAN 交换机。干线端口属于所有 VLAN，发往任一 VLAN 的帧都会通过干线链路转发到另一台交换机。不过，这又引出了一个问题。交换机怎么知道从干线端口到达的一帧属于哪个 VLAN 呢？IEEE 为通过 VLAN 干线传输的帧定义了一种扩展的以太网帧格式 <span style="border-bottom:1px dotted currentColor" data-gap="643-1">802.1Q</span>。如 [图 6.27](net-6-4.md#b127) 所示，<span style="border-bottom:1px dotted currentColor" data-gap="643-2">802.1Q</span> 帧是在标准以太网帧的首部中加上一个四字节的 VLAN 标签构成的，标签标识了该帧所属的 VLAN。VLAN 干线发送端的交换机负责把 VLAN 标签插入帧中，干线接收端的交换机负责解析并移除标签。VLAN 标签本身包含一个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="643-3">2 字节</span> 的标签协议标识符（TPID）字段（固定取十六进制值 <span style="border-bottom:1px dotted currentColor" data-gap="643-4">81-00</span>），以及一个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="643-5">2 字节</span> 的标签控制信息字段，后者中有一个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="643-6">12 比特</span> 的 VLAN 标识符字段和一个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="643-7">3 比特</span> 的优先级字段，优先级字段的用途类似于 IP 数据报的 TOS 字段。

> 中文第 8 版第 347 页　（仅供参校）第 8 版列出的标签协议标识符为十六进制 81-00，VLAN 标识符占 12 比特，优先级占 3 比特。

<a id="b125"></a>

![图 6.26 · 互连两台 VLAN 交换机 — 图 a 分别用两根电缆连接端口 1 和 8、端口 16 和 1。图 b 仅用一条干线连接左侧端口 16 和右侧端口 1，同时承载两个 VLAN。右侧端口 2、3、6 属于电气工程系，端口 4、5、7 属于计算机科学系。](../../assets/net/drawings/fig-6-26-zh.svg)

<a id="b124"></a>

[图 6.26](net-6-4.md#b125)： 互连配置了两个 VLAN 的两台 VLAN 交换机。（a）使用两根电缆（b）采用干线连接

<a id="b127"></a>

| 原始帧 | 802.1Q 帧 |
| --- | --- |
| 前导码 | 前导码 |
| 目的地址 | 目的地址 |
| 源地址 | 源地址 |
|   | 标签协议标识符 |
|   | 标签控制信息 |
| 类型 | 类型 |
| 数据… | 数据… |
| CRC | CRC（重新计算的 CRT） |

<a id="b126"></a>

[图 6.27](net-6-4.md#b127)： 原始以太网帧（上）和带 802.1Q 标签的以太网 VLAN 帧（下）

<a id="b128"></a>

以上只简要介绍了 VLAN，重点讨论了基于端口的 VLAN。还应指出，VLAN 也可以用其他几种方式定义。在基于 MAC 地址的 VLAN 中，网络管理员指定属于各 VLAN 的 MAC 地址集合。每当有设备接入某个端口时，就根据设备的 MAC 地址把该端口接入相应的 VLAN。还可以根据网络层协议（如 <span style="border-bottom:1px dotted currentColor" data-gap="644-1">IPv4</span>、<span style="border-bottom:1px dotted currentColor" data-gap="644-2">IPv6</span> 或 AppleTalk）和其他准则来定义 VLAN。更多细节参见 <span style="border-bottom:1px dotted currentColor" data-gap="644-3">802.1Q</span> 标准 \[IEEE 802.1q 2005\]。VLAN 还可以跨越 IP 路由器进行扩展，把一个个局域网孤岛连接起来，形成一个可以横跨全球的 VLAN \[Yu 2011\]。实际上，我们将在 [第 6.5.2 节](net-6-5.md#b16) 中介绍的 VXLAN（虚拟可扩展局域网）技术，可以创建跨越的地理距离比 VLAN 更大的虚拟局域网。
