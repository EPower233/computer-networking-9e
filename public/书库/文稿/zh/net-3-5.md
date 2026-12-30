# 3.5 面向连接的传输——TCP

原版第 305–339 页 · [English](../en/net-3-5.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-3-5.html)

参校 · 中文第 8 版第 168 页 · 3.5 面向连接的运输 TCP

<a id="b0"></a>

我们已介绍了可靠数据传输的基本原理，现在来看看 TCP，即因特网传输层中面向连接的可靠传输协议。本节将看到，为了提供可靠数据传输，TCP 借助了上一节讨论的许多基本原理，包括差错检测、重传、累积确认、定时器，以及首部中的序号字段和确认号字段。TCP 最初由 RFC 793 定义，多年来又通过多份 RFC 陆续更新，其中包括 RFC 1122、RFC 2018、RFC 5681 和 RFC 7323。这些改动和其他一些改动已连同最初的 RFC 793 TCP 规范汇编成一份新的 RFC \[RFC 9293\]，由它正式宣布 RFC 793“作废”。

<a id="b1"></a>

## 3.5.1 TCP 连接

<a id="b2"></a>

之所以说 TCP 是面向连接的，是因为一个应用进程在开始向另一个应用进程发送数据之前，两个进程必须先相互“握手”，也就是先互相发送一些预备报文段，以便确定随后传输数据所用的参数。作为建立 TCP 连接的一部分，连接双方都要初始化许多与该 TCP 连接相关的 TCP 状态变量（本节和 [第 3.7 节](net-3-7.md) 将讨论其中的许多变量）。

<a id="b3"></a>

TCP 的“连接”不同于电路交换网络中的端到端 TDM 或 FDM 电路。这里的“连接”是逻辑上的，双方共有的状态只保存在两个通信端系统的 TCP 实体中。回想一下，TCP 协议只在端系统中运行，中间网络设备（路由器和链路层交换机）并不运行 TCP，因而也不维护 TCP 连接状态。实际上，中间路由器对于 TCP 连接的存在毫无所知，它们只看到一个个数据报，看不到连接。

<a id="b4"></a>

TCP 连接提供全双工服务。如果一台主机上的进程 A 与另一台主机上的进程 B 之间有一条 TCP 连接，那么应用层数据就可以在从进程 A 流向进程 B 的同时，也从进程 B 流向进程 A。TCP 连接还始终是点对点的，即只涉及一个发送方和一个接收方。所谓“多播”（见本书在线补充材料），即通过一次发送操作把数据从一个发送方传送给多个接收方，用 TCP 是做不到的。对于 TCP 来说，两台主机正好作伴，三台可就嫌挤了！

<a id="b5"></a>

现在我们来看看 TCP 连接是怎样建立的。假设一台主机中运行的某个进程想与另一台主机中的另一个进程建立连接。回想一下，发起连接的进程称为客户进程，另一个进程称为服务器进程。客户应用进程首先通知客户端的传输层，它想与服务器中的某个进程建立连接。回顾 [第 2.6.2 节](net-2-6.md#b56) 可知，Python 客户程序通过发出以下命令来完成这件事

<a id="b6"></a>

```
clientSocket.connect((serverName,serverPort))
```

<a id="b7"></a>

### 案例回顾

<a id="b8"></a>

#### Vinton Cerf、Robert Kahn 与 TCP/IP

<a id="b9"></a>

20 世纪 70 年代初，分组交换网络开始大量涌现，因特网的前身 ARPAnet 只是其中之一。每个网络都有自己的协议。两位研究人员 Vinton Cerf 和 Robert Kahn 认识到了把这些网络互连起来的重要性，发明了一种名为 TCP/IP 的跨网络协议，即传输控制协议/网际协议。尽管 Cerf 和 Kahn 最初把这个协议视为一个整体，后来它还是被拆分成了各自独立运行的 TCP 和 IP 两部分。1974 年 5 月，Cerf 和 Kahn 在《IEEE 通信技术汇刊》上发表了一篇关于 TCP/IP 的论文 \[Cerf 1974\]。

<a id="b10"></a>

TCP/IP 协议是当今因特网赖以运行的基础。设计这一协议时，个人计算机、工作站、智能手机和平板电脑都还没有问世，以太网、电缆接入、DSL、WiFi 等接入网技术也尚未普及，更没有 Web、社交媒体和流式视频。Cerf 和 Kahn 看到了对这样一种网络协议的需求，它一方面要能广泛支持尚未定义的应用，另一方面要能让任意主机和链路层协议相互协作。

<a id="b11"></a>

2004 年，Cerf 和 Kahn 获得了美国计算机学会（ACM）颁发的图灵奖，这一奖项被誉为“计算机界的诺贝尔奖”。获奖理由是他们“在网络互连方面做出了开创性的工作，包括设计和实现因特网的基本通信协议 TCP/IP，并在网络领域发挥了鼓舞人心的领导作用”。

<a id="b12"></a>

其中，`serverName` 是服务器的名称，`serverPort` 标识服务器上的进程。随后，客户端的 TCP 开始与服务器的 TCP 建立一条 TCP 连接。本节末尾我们会较为详细地讨论连接建立过程。现在只需知道，客户端先发送一个特殊的 TCP 报文段，服务器用第二个特殊的 TCP 报文段作出响应，最后客户端再用第三个特殊的报文段作出响应。前两个报文段不携带有效载荷，即不含应用层数据，第三个报文段则可以携带有效载荷。由于两台主机之间共发送了 3 个报文段，这一连接建立过程常称为三次握手。

<a id="b13"></a>

TCP 连接一旦建立，两个应用进程就可以相互发送数据。我们来考虑从客户进程向服务器进程发送数据的情形。如 [第 2.6 节](net-2-6.md) 所述，客户进程将一串数据送过套接字（进程的门）。数据一旦穿过这扇门，就交到了运行在客户机上的 TCP 手中。如 [图 3.27](net-3-5.md#b15) 所示，TCP 将这些数据送入该连接的发送缓冲区，这是最初三次握手期间为连接预留的缓冲区之一。TCP 会不时从发送缓冲区取出一些数据块，交给网络层。有趣的是，最初的 TCP 规范 \[RFC 793\] 对 TCP 究竟何时发送缓冲区中的数据规定得十分宽松，只说 TCP 应当“在自己方便的时候将这些数据放入报文段发送”。每次能取出并放入一个报文段的数据量受最大报文段长度（MSS）的限制。 设置 MSS 时，通常先确定本地发送主机能够发送的最大链路层帧的长度，即所谓的最大传输单元（MTU），然后设置 MSS，以确保一个 TCP 报文段中的数据加上 TCP/IP 首部（长度通常为 <span style="border-bottom:1px dotted currentColor" data-gap="308-1">40 字节</span>）后，所形成的 IP 数据报能装进一个链路层帧。以太网和 PPP 这两种链路层协议的 MTU 都是 <span style="border-bottom:1px dotted currentColor" data-gap="308-2">1,500 字节</span>。因此，MSS 的一个典型值是 <span style="border-bottom:1px dotted currentColor" data-gap="308-3">1,460 字节</span>。也有人提出先探明路径 MTU，即从源到目的地的所有链路都能发送的最大链路层帧的长度 \[RFC 1191\]，再根据路径 MTU 设置 MSS。注意，MSS 指的是报文段中应用层数据的最大长度，并非包含首部在内的整个 TCP 报文段的最大长度。（这个术语容易让人混淆，但用法早已约定俗成，我们也只好接受。）

> 中文第 8 版第 169 页　旧版的普通示例取 MTU 为 1,500 字节，IP 与 TCP 首部合计 40 字节，因而 MSS 为 1,460 字节。

<a id="b15"></a>

![图 3.27 · TCP 的发送缓冲区和接收缓冲区 — 发送进程通过套接字向 TCP 发送缓冲区写入数据。两个报文段向右传输。接收进程通过套接字从 TCP 接收缓冲区读取数据。](../../assets/net/drawings/fig-3-27-zh.svg)

<a id="b14"></a>

[图 3.27](net-3-5.md#b15)： TCP 的发送缓冲区和接收缓冲区

<a id="b16"></a>

TCP 为来自客户端的每个数据块配上一个 TCP 首部，形成 TCP 报文段。这些报文段向下交给网络层，在那里分别封装进网络层的 IP 数据报中。随后，IP 数据报被送入网络。在另一端，TCP 收到一个报文段后，会将其中的数据放入该 TCP 连接的接收缓冲区，如 [图 3.27](net-3-5.md#b15) 所示。应用从这个缓冲区读取数据流。连接双方各有自己的发送缓冲区和接收缓冲区。（你可以到作者的网站 http://gaia.cs.umass.edu/kurose\_ross 或出版社的网站 https://media.pearsoncmg.com/ov2/ph/esm/ecs\_kurose\_compnetwork\_9/cw/ 观看在线流量控制交互动画，其中动态展示了发送缓冲区和接收缓冲区的工作过程。）

<a id="b17"></a>

从上面的讨论可以看出，一条 TCP 连接包括一台主机中的缓冲区、变量以及与某个进程相连的套接字，还包括另一台主机中相应的一组缓冲区、变量以及与某个进程相连的套接字。如前所述，两台主机之间的网络设备（路由器、交换机和中继器）不会为这条连接分配任何缓冲区或变量。

<a id="b18"></a>

## 3.5.2 TCP 报文段结构

<a id="b19"></a>

简要了解了 TCP 连接之后，我们来考察 TCP 报文段的结构。TCP 报文段由首部中的各个字段和一个数据字段组成。数据字段中包含一块应用数据。如上所述，MSS 限制了报文段中数据字段的最大长度。TCP 发送大文件（如网页中的一幅图像）时，通常会把文件分成大小为 MSS 的数据块（最后一块除外，它往往小于 MSS）。不过，交互式应用传送的数据块往往小于 MSS。例如，使用 Telnet 和 ssh 等远程登录应用时，TCP 报文段中的数据字段往往只有一个字节。由于 TCP 首部通常长 <span style="border-bottom:1px dotted currentColor" data-gap="309-1">20 字节</span>（比 UDP 首部长 <span style="border-bottom:1px dotted currentColor" data-gap="309-2">12 字节</span>），因此 Telnet 和 ssh 发出的报文段可能只有 <span style="border-bottom:1px dotted currentColor" data-gap="309-3">21 字节</span> 长。

> 中文第 8 版第 170 页　旧版取 TCP 首部为 20 字节，比 UDP 首部多 12 字节。只承载 1 字节数据时，整个 TCP 报文段为 21 字节。

<a id="b20"></a>

[图 3.28](net-3-5.md#b27) 展示了 TCP 报文段的结构。与 UDP 一样，首部包含源端口号和目的端口号，用于对来自上层应用的数据进行多路复用，并将发往上层应用的数据进行多路分解。与 UDP 相同，首部也包含检验和字段。TCP 报文段首部还包含以下字段。

<a id="b21"></a>

- TCP 发送方和接收方利用长度为 <span style="border-bottom:1px dotted currentColor" data-gap="310-1">32 位</span> 的序号字段和长度为 <span style="border-bottom:1px dotted currentColor" data-gap="310-2">32 位</span> 的确认号字段来实现可靠数据传输服务，下文将对此展开讨论。

<a id="b22"></a>

- 长度为 <span style="border-bottom:1px dotted currentColor" data-gap="310-3">16 比特</span> 的接收窗口字段用于流量控制。我们很快就会看到，它用来指明接收方愿意接收的字节数。

> 中文第 8 版第 170 页　旧版中，接收窗口字段本身占 16 比特，所通告的接收量以字节计。

<a id="b23"></a>

- 长度为 <span style="border-bottom:1px dotted currentColor" data-gap="310-4">4 比特</span> 的首部长度字段指明 TCP 首部的长度，以每字 <span style="border-bottom:1px dotted currentColor" data-gap="310-5">32 比特</span> 的字为单位。由于 TCP 首部中有选项字段，因此首部长度可变。（通常选项字段为空，所以典型的 TCP 首部长度为 <span style="border-bottom:1px dotted currentColor" data-gap="310-6">20 字节</span>。）

> 中文第 8 版第 170 页　旧版用 4 比特表示 TCP 首部长度，以 32 比特的字为单位计数。无选项时首部通常为 20 字节。

<a id="b24"></a>

- 选项字段可有可无，长度可变，供发送方和接收方协商最大报文段长度（MSS）时使用，也可以用来携带高速网络中采用的窗口缩放因子。此外，还定义了时间戳选项。更多细节可参阅 RFC 854 和 RFC 1323。

<a id="b25"></a>

- 标志字段包含 <span style="border-bottom:1px dotted currentColor" data-gap="311-1">8 个比特</span>。ACK 比特用于指明确认字段中携带的值是有效的，也就是说，该报文段包含对某个已成功接收的报文段的确认。RST、SYN 和 FIN 比特用于建立和拆除连接，正如我们 <span style="border-bottom:1px dotted currentColor" data-gap="311-3">将在本节稍后看到的那样。CWR 和 ECE 用于显式拥塞通知。PSH 位置为 1 时，接收方应立即把数据交给上层。URG 位表示发送应用将部分数据标记为紧急数据。16 比特的紧急数据指针指明紧急数据的终点，TCP 会通知接收应用</span>。

<a id="b27"></a>

<table><caption>32 比特</caption><tbody><tr><td>源端口号</td><td>目的端口号</td></tr><tr><td colspan="2">序号</td></tr><tr><td colspan="2">确认号</td></tr><tr><td>首部长度 · 未使用<br><code>CWR</code> <code>ECE</code> <code>URG</code> <code>ACK</code> <code>PSH</code> <code>RST</code> <code>SYN</code> <code>FIN</code></td><td>接收窗口</td></tr><tr><td>因特网检验和</td><td>紧急数据指针</td></tr><tr><td colspan="2">选项</td></tr><tr><td colspan="2">数据</td></tr></tbody></table>

<a id="b26"></a>

[图 3.28](net-3-5.md#b27)： TCP 报文段结构

<a id="b28"></a>

根据教学经验，学生们有时会觉得讨论分组格式相当枯燥，甚至有点乏味。如果想从有趣而富于想象力的角度来看 TCP 首部字段，特别是如果你和我们一样喜欢 <span style="border-bottom:1px dotted currentColor" data-gap="311-2">乐高玩具</span>，不妨读一读 \[Pomeranz 2010\]。

<a id="b29"></a>

### 序号与确认号

<a id="b30"></a>

TCP 报文段首部中最重要的两个字段是序号字段和确认号字段。它们是 TCP 实现可靠数据传输服务的关键。不过，在讨论如何利用这两个字段提供可靠数据传输之前，先来说明 TCP 究竟在这两个字段中填入什么内容。

<a id="b31"></a>

TCP 把数据看作一个没有内部结构却有顺序的字节流。TCP 对序号的使用体现了这一观点，它给传送的字节流中的各个字节编号，而非给依次传送的各个报文段编号。因此，一个报文段的序号就是该报文段中第一个字节在字节流中的编号。我们来看一个例子。假设主机 A 上的一个进程想通过一条 TCP 连接向主机 B 上的一个进程发送一个数据流。主机 A 中的 TCP 会隐式地给数据流中的每个字节编号。假设数据流由一个大小为 <span style="border-bottom:1px dotted currentColor" data-gap="312-1">500,000 字节</span> 的文件组成，MSS 为 <span style="border-bottom:1px dotted currentColor" data-gap="312-2">1,000 字节</span>，且数据流的第一个字节编号为 0。如 [图 3.29](net-3-5.md#b33) 所示，TCP 从这个数据流中构造出 <span style="border-bottom:1px dotted currentColor" data-gap="312-3">500</span> 个报文段。第一个报文段分配到的序号是 <span style="border-bottom:1px dotted currentColor" data-gap="312-4">0</span>，第二个报文段的序号是 <span style="border-bottom:1px dotted currentColor" data-gap="312-5">1,000</span>，第三个报文段的序号是 <span style="border-bottom:1px dotted currentColor" data-gap="312-6">2,000</span>，依此类推。每个序号都填入相应 TCP 报文段首部的序号字段中。

> 中文第 8 版第 171 页　旧版取文件长度为 500,000 字节，MSS 为 1,000 字节，共分成 500 个报文段。若起始字节编号为 0，前三段的序号依次为 0、1,000、2,000。

<a id="b33"></a>

![图 3.29 · TCP 报文段与文件字节 — 文件从字节 0 开始。第一个报文段的起点为 0，第二个覆盖 1,000 到 1,999，文件末尾的字节编号为 499,999。](../../assets/net/drawings/fig-3-29-zh.svg)

<a id="b32"></a>

[图 3.29](net-3-5.md#b33)： 将文件数据划分为 TCP 报文段

<a id="b34"></a>

现在来考虑确认号。它比序号稍难理解一些。回想一下，TCP 是全双工的，因此主机 A 向主机 B 发送数据的同时，也可能正在从主机 B 接收数据（使用同一条 TCP 连接）。从主机 B 到达的每个报文段都带有一个序号，对应于从 B 流向 A 的数据。主机 A 在自己发送的报文段中填入的确认号，就是主机 A 期望从主机 B 收到的下一个字节的序号。看几个例子有助于理解这里的情形。假设主机 A 已经从 B 收到编号从 <span style="border-bottom:1px dotted currentColor" data-gap="312-7">0</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="312-8">535</span> 的所有字节，现在正准备向主机 B 发送一个报文段。主机 A 正在等待主机 B 的数据流中编号为 <span style="border-bottom:1px dotted currentColor" data-gap="312-9">536</span> 的字节以及其后的所有字节。因此，主机 A 将 <span style="border-bottom:1px dotted currentColor" data-gap="313-1">536</span> 填入 <span style="border-bottom:1px dotted currentColor" data-gap="313-2">发往主机 B 的报文段的确认号字段</span>。

> 中文第 8 版第 171 页　旧版例中，A 已连续收到编号 0 至 535 的字节，因此给 B 的确认号填 536，表示下一个期望收到的字节编号。

<a id="b35"></a>

再举一个例子。假设主机 A 已从主机 B 收到一个包含第 <span style="border-bottom:1px dotted currentColor" data-gap="313-3">0</span> 到第 <span style="border-bottom:1px dotted currentColor" data-gap="313-4">535</span> 号字节的报文段，以及另一个包含第 <span style="border-bottom:1px dotted currentColor" data-gap="313-5">900</span> 到第 <span style="border-bottom:1px dotted currentColor" data-gap="313-6">1,000</span> 号字节的报文段。由于某种原因，主机 A 还没有收到第 <span style="border-bottom:1px dotted currentColor" data-gap="313-7">536</span> 到第 <span style="border-bottom:1px dotted currentColor" data-gap="313-8">899</span> 号字节。在这个例子中，为了重建 B 的数据流，主机 A 仍在等待第 <span style="border-bottom:1px dotted currentColor" data-gap="313-9">536</span> 号字节（以及后续字节）。因此，A 发往 B 的下一个报文段中的确认号字段将填入 <span style="border-bottom:1px dotted currentColor" data-gap="313-10">536</span>。由于 TCP 只确认数据流中第一个缺失字节之前的所有字节，因此称 TCP 提供累积确认。

> 中文第 8 版第 172 页　旧版例中，A 已收到 0 至 535 和 900 至 1,000 两段字节，缺少 536 至 899。累积确认号仍为 536。

<a id="b36"></a>

上一个例子还引出了一个重要而又微妙的问题。主机 A 在收到第二个报文段（第 <span style="border-bottom:1px dotted currentColor" data-gap="313-13">536</span> 到第 <span style="border-bottom:1px dotted currentColor" data-gap="313-14">899</span> 号字节）之前，就先收到了第三个报文段（第 <span style="border-bottom:1px dotted currentColor" data-gap="313-11">900</span> 到第 <span style="border-bottom:1px dotted currentColor" data-gap="313-12">1,000</span> 号字节）。因此，第三个报文段是失序到达的。微妙之处在于，主机在一条 TCP 连接上收到失序报文段时，该怎样处理呢？有趣的是，TCP 的各份 RFC 对此没有作出任何规定，而是把决定权留给了实现 TCP 的程序员。基本上有两种选择。（1）接收方立即丢弃失序报文段（如前所述，这可以简化接收方的设计）。（2）接收方保留失序到达的字节，等待缺失的字节到达后填补空缺。显然，后一种选择能更有效地利用网络带宽，实际中采用的也是这种做法。

<a id="b37"></a>

在 [图 3.29](net-3-5.md#b33) 中，我们假设初始序号为零。实际上，TCP 连接的双方各自随机选取一个初始序号。这样做是为了尽可能避免出现以下情况。两台主机之间一条早已终止的连接仍有报文段滞留在网络中，而这两台主机后来又建立了一条连接（恰巧还使用了与旧连接相同的端口号），以致旧连接遗留的报文段被误认为新连接中的有效报文段 \[Sunshine 1978\]。

<a id="b38"></a>

### 以 Telnet 为例看序号和确认号

<a id="b39"></a>

Telnet 由 RFC 854 定义，是一种常用的远程登录应用层协议。它运行在 TCP 之上，设计目标是在任意两台主机之间都能工作。与 [第 2 章](net-2.md) 中讨论过的大批量数据传输应用不同，Telnet 是一种交互式应用。这里讨论一个 Telnet 的例子，因为它能很好地说明 TCP 的序号和确认号。需要指出的是，如今用户更愿意使用 SSH 协议来代替 Telnet，因为 Telnet 连接上传送的数据（包括口令！）未经加密，使得 Telnet 容易遭受窃听攻击。

<a id="b40"></a>

假设主机 A 向主机 B 发起一个 Telnet 会话。由于会话由主机 A 发起，我们称主机 A 为客户，称主机 B 为服务器。用户（在客户端）敲入的每个字符都会发送到远程主机，远程主机会把每个字符原样发回，显示在 Telnet 用户的屏幕上。这种“回显”是为了确保 Telnet 用户看到的字符都已经由远端接收并处理。因此，从用户按下按键到字符显示在用户的屏幕上，每个字符都要穿越网络两次。

<a id="b41"></a>

现在假设用户只敲了一个字母“C”，就去拿咖啡了。我们来考察客户与服务器之间传送的 TCP 报文段。如 [图 3.30](net-3-5.md#b43) 所示，假设客户和服务器的起始序号分别为 <span style="border-bottom:1px dotted currentColor" data-gap="314-1">42</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="314-2">79</span>。回想一下，报文段的序号就是数据字段中第一个字节的序号。因此，客户发出的第一个报文段的序号为 <span style="border-bottom:1px dotted currentColor" data-gap="314-3">42</span>，服务器发出的第一个报文段的序号为 <span style="border-bottom:1px dotted currentColor" data-gap="314-4">79</span>。再回想一下，确认号是主机正在等待的下一个数据字节的序号。TCP 连接建立之后、尚未发送任何数据之前，客户等待的是字节 <span style="border-bottom:1px dotted currentColor" data-gap="314-5">79</span>，服务器等待的是字节 <span style="border-bottom:1px dotted currentColor" data-gap="314-6">42</span>。

<a id="b43"></a>

![图 3.30 · 简单 Telnet 应用中的 TCP 序号和确认号 — 主机 A 发送字符 C，序号为 42，确认号为 79。主机 B 回显 C，序号为 79，确认号为 43。主机 A 发送序号为 43、确认号为 80 的纯确认报文段。](../../assets/net/drawings/fig-3-30-zh.svg)

<a id="b42"></a>

[图 3.30](net-3-5.md#b43)： 运行在 TCP 之上的简单 Telnet 应用中的序号和确认号

<a id="b44"></a>

如 [图 3.30](net-3-5.md#b43) 所示，双方共发送了三个报文段。第一个报文段从客户发往服务器，数据字段中包含字母“C”的 <span style="border-bottom:1px dotted currentColor" data-gap="315-1">1 字节</span> ASCII 编码。如前所述，第一个报文段的序号字段为 <span style="border-bottom:1px dotted currentColor" data-gap="315-2">42</span>。此外，因为客户还没有收到来自服务器的任何数据，所以该报文段的确认号字段为 <span style="border-bottom:1px dotted currentColor" data-gap="315-3">79</span>。

<a id="b45"></a>

第二个报文段从服务器发往客户，兼有两个用途。首先，它对服务器已收到的数据进行确认。服务器在确认号字段中填入 <span style="border-bottom:1px dotted currentColor" data-gap="315-4">43</span>，就是告诉客户，它已成功收到截至字节 <span style="border-bottom:1px dotted currentColor" data-gap="315-5">42</span>（含该字节）的全部数据，现在正等待从字节 <span style="border-bottom:1px dotted currentColor" data-gap="315-6">43</span> 开始的后续数据。这个报文段的第二个用途是回显字母“C”。因此，第二个报文段的数据字段中包含“C”的 ASCII 编码。由于这是服务器发出的第一个数据字节，第二个报文段的序号就是这条 TCP 连接中从服务器到客户的数据流的初始序号 <span style="border-bottom:1px dotted currentColor" data-gap="315-7">79</span>。注意，对客户发往服务器的数据的确认，是由一个携带服务器发往客户的数据的报文段带回的。我们说，这个确认被捎带在从服务器发往客户的数据报文段中。

<a id="b46"></a>

第三个报文段从客户发往服务器。它的唯一用途是确认客户从服务器收到的数据。（别忘了，第二个报文段中包含服务器发给客户的数据，即字母“C”。）这个报文段的数据字段为空（也就是说，该确认没有捎带在任何由客户发往服务器的数据中）。这个报文段的确认号字段为 <span style="border-bottom:1px dotted currentColor" data-gap="315-8">80</span>，因为客户已收到字节流中截至序号 <span style="border-bottom:1px dotted currentColor" data-gap="315-9">79</span>（含该字节）的所有字节，现在正等待从字节 <span style="border-bottom:1px dotted currentColor" data-gap="315-10">80</span> 开始的后续数据。你也许觉得奇怪，这个报文段不含数据，怎么也有序号呢？不过，既然 TCP 首部中有序号字段，报文段就总得有个序号。

<a id="b47"></a>

## 3.5.3 往返时间估算与超时

<a id="b48"></a>

和我们在 [第 3.4 节](net-3-4.md) 中介绍的 `rdt` 协议一样，TCP 使用超时重传机制从报文段丢失中恢复。这个概念虽然简单，但在 TCP 这样的实际协议中实现超时重传机制时，会遇到许多微妙的问题。最显而易见的问题或许就是超时间隔该设多长。显然，超时间隔应当大于连接的往返时间（RTT），即从发出一个报文段到收到对它的确认所经过的时间。否则就会发生不必要的重传。但是，究竟应该大多少呢？首先，又该如何估计 RTT 呢？每个尚未得到确认的报文段都应该配一个定时器吗？问题真不少！本节的讨论以 \[Jacobson 1988\] 中关于 TCP 的研究和 IETF 目前关于 TCP 定时器管理的建议 \[RFC 6298\] 为基础。

<a id="b49"></a>

### 估算往返时间

<a id="b50"></a>

我们从 TCP 如何估计发送方与接收方之间的往返时间入手，学习 TCP 的定时器管理。具体做法如下。一个报文段的样本 RTT 记作 `SampleRTT`，是从该报文段发出（即交给 IP）到收到对该报文段的确认所经过的时间。大多数 TCP 实现一次只测量一个 `SampleRTT`，无须对发出的每个报文段都测量 `SampleRTT`。也就是说，在任意时刻，对于已经发送但尚未得到确认的报文段，TCP 只估计其中一个报文段的 `SampleRTT`，因此大约每过一个 RTT 就能得到一个新的 `SampleRTT` 值。此外，TCP 从不为重传过的报文段计算 `SampleRTT`，只为仅发送过一次的报文段测量 `SampleRTT` \[Karn 1987\]。（本章末尾有一道习题要求你思考其中的原因。）

<a id="b51"></a>

显然，由于路由器中的拥塞以及端系统负载的变化，不同报文段的 `SampleRTT` 值会有所波动。由于这种波动，任何单个 `SampleRTT` 值都可能不具代表性。因此，要估计典型的 RTT，一个自然的做法是对 `SampleRTT` 值取某种平均。TCP 维护着 `SampleRTT` 值的一个平均值，称为 `EstimatedRTT`。每获得一个新的 `SampleRTT`，TCP 就按照下面的公式更新 `EstimatedRTT`。

<a id="b52"></a>

$$
\mathrm{EstimatedRTT}=(1-\alpha)\cdot \mathrm{EstimatedRTT}+\alpha\cdot \mathrm{SampleRTT}
$$

<a id="b53"></a>

上述公式写成了程序设计语言中语句的形式，即 EstimatedRTT 的新值是 EstimatedRTT 的旧值与 SampleRTT 的新值的加权组合。<span style="border-bottom:1px dotted currentColor" data-gap="317-1">α</span> 的推荐取值是 <span style="border-bottom:1px dotted currentColor" data-gap="317-2">0.125</span>（即 <span style="border-bottom:1px dotted currentColor" data-gap="317-3">1/8</span>）\[RFC 6298\]，此时上式变为

> 中文第 8 版第 174 页　旧版取 α = 0.125，即 1/8。更新 EstimatedRTT 时，旧估计值占 7/8，新样本占 1/8。

<a id="b54"></a>

$$
\mathrm{EstimatedRTT}=0.875\cdot \mathrm{EstimatedRTT}+0.125\cdot \mathrm{SampleRTT}
$$

<a id="b55"></a>

注意，EstimatedRTT 是各个 SampleRTT 值的加权平均。本章末尾的一道习题将讨论，这种加权平均赋予近期样本的权重大于较早样本的权重。这样做很自然，因为较新的样本能更好地反映网络当前的拥塞状况。在统计学中，这种平均称为指数加权移动平均（EWMA）。EWMA 之所以称为“指数”加权，是因为随着一次次更新，任意一个 `SampleRTT` 的权重都以指数方式衰减。课后习题将要求你推导出 `EstimatedRTT` 中的指数项。

<a id="b56"></a>

[图 3.31](net-3-5.md#b58) 给出了 `gaia.cs.umass.edu`（位于马萨诸塞州阿默斯特）与 `fantasia.eurecom.fr`（位于法国南部）之间一条 TCP 连接在 $\alpha=1/8$ 时的 `SampleRTT` 值和 `EstimatedRTT` 值。显然，在计算 `EstimatedRTT` 的过程中，`SampleRTT` 的波动被平滑掉了。

<a id="b58"></a>

![Figure 3.31: RTT samples and RTT estimates](../../assets/net/pdf9017.jpg)

<a id="b57"></a>

[图 3.31](net-3-5.md#b58)： RTT 样本与 RTT 估计值

<a id="b59"></a>

除了估计 RTT 本身，能够衡量 RTT 的变动程度也很有价值。\[RFC 6298\] 定义了 RTT 偏差 `DevRTT`，用它来估计 `SampleRTT` 通常会偏离 `EstimatedRTT` 多少。

<a id="b60"></a>

$$
\mathrm{DevRTT}=(1-\beta)\cdot \mathrm{DevRTT}+\beta\cdot\lvert \mathrm{SampleRTT}-\mathrm{EstimatedRTT}\rvert
$$

<a id="b61"></a>

注意，`DevRTT` 是 `SampleRTT` 与 `EstimatedRTT` 之差的绝对值的指数加权移动平均。如果 `SampleRTT` 值波动很小，`DevRTT` 就会很小。反之，如果波动很大，`DevRTT` 就会很大。<span style="border-bottom:1px dotted currentColor" data-gap="318-2">β</span> 的推荐取值为 <span style="border-bottom:1px dotted currentColor" data-gap="318-3">0.25</span>。

> 中文第 8 版第 174 页　旧版取 β = 0.25，用于更新往返时间偏差的估计值 DevRTT。这个系数与更新 EstimatedRTT 所用的 α 不同。

<a id="b62"></a>

### 设置与管理重传超时间隔

<a id="b63"></a>

已知 `EstimatedRTT` 和 `DevRTT` 的值，TCP 的超时间隔应当取多大呢？显然，这个间隔应当大于或等于 `EstimatedRTT`，否则就会引起不必要的重传。不过，超时间隔也不应比 `EstimatedRTT` 大太多，否则一旦报文段丢失，TCP 就无法迅速重传该报文段，导致较大的数据传输时延。因此，最好把超时间隔设为 `EstimatedRTT` 再加上一定的余量。`SampleRTT` 值波动很大时，余量应当大一些，波动很小时，余量就应当小一些。可见，这里就该用到 `DevRTT` 的值了。TCP 用以下方法确定重传超时间隔，其中考虑了上述所有因素。

<a id="b64"></a>

$$
\mathrm{TimeoutInterval}=\mathrm{EstimatedRTT}+4\cdot \mathrm{DevRTT}
$$

<a id="b65"></a>

### 原理与实践

<a id="b66"></a>

TCP 利用肯定确认和定时器来提供可靠数据传输，其方式与我们在 [第 3.4 节](net-3-4.md) 中学习的大致相同。TCP 会对正确收到的数据进行确认。当它认为某个报文段或相应的确认已经丢失或受损时，就会重传该报文段。某些版本的 TCP 还有一种隐式 NAK 机制。在 TCP 的快速重传机制中，收到针对某个报文段的三个重复 ACK，就相当于收到了针对下一个报文段的隐式 NAK，从而在超时之前就触发该报文段的重传。TCP 利用序号让接收方能够识别丢失或重复的报文段。和我们的可靠数据传输协议 `rdt3.0` 一样，TCP 本身无法确切判断一个报文段或它的 ACK 究竟是丢失了、受损了，还是延迟得太久了。在发送方，TCP 的应对方式都一样，即重传相应的报文段。

<a id="b67"></a>

TCP 还采用了流水线技术，允许发送方在任意时刻都有多个已发送但尚未得到确认的报文段。前面我们看到，当报文段大小与往返时延之比较小时，流水线技术可以大幅提高会话的吞吐量。发送方究竟可以有多少个已发送但尚未得到确认的报文段，由 TCP 的流量控制机制和拥塞控制机制共同决定。本节末尾将讨论 TCP 流量控制，[第 3.7 节](net-3-7.md) 将讨论 TCP 拥塞控制。目前，我们只需知道 TCP 发送方采用了流水线技术。

<a id="b68"></a>

\[RFC 6298\] 建议把 `TimeoutInterval` 的初始值设为 <span style="border-bottom:1px dotted currentColor" data-gap="320-1">1</span> 秒。此外，发生超时时，`TimeoutInterval` 的值会加倍，以免后续本来很快就会得到确认的报文段过早超时。不过，一旦收到报文段并更新了 `EstimatedRTT`，就会再次用上面的公式计算 `TimeoutInterval`。

> 中文第 8 版第 175 页　旧版所举初始超时间隔为 1 秒。取得往返时间估计后，计算式为 TimeoutInterval = EstimatedRTT + 4 × DevRTT。

<a id="b69"></a>

## 3.5.4 可靠数据传输

<a id="b70"></a>

回想一下，因特网的网络层服务（IP 服务）是不可靠的。IP 不保证数据报一定能交付，不保证数据报按序交付，也不保证数据报中数据的完整性。使用 IP 服务时，数据报可能因路由器缓冲区溢出而永远到不了目的地，可能失序到达，数据报中的比特也可能受损（从 <span style="border-bottom:1px dotted currentColor" data-gap="320-2">0</span> 翻转为 <span style="border-bottom:1px dotted currentColor" data-gap="320-3">1</span>，或反过来）。由于传输层报文段是由 IP 数据报携带着穿越网络的，传输层报文段同样可能遭遇这些问题。

<a id="b71"></a>

TCP 在 IP 提供的不可靠的尽力而为服务之上构建了可靠数据传输服务。TCP 的可靠数据传输服务确保进程从其 TCP 接收缓冲区中读出的数据流没有损坏、没有缺漏、没有重复，而且顺序正确。也就是说，读出的字节流与连接另一端的端系统发出的字节流完全相同。TCP 提供可靠数据传输的方式涉及我们在 [第 3.4 节](net-3-4.md) 中学习的许多原理。

<a id="b72"></a>

在前面逐步构建可靠数据传输技术时，为每个已发送但尚未得到确认的报文段各设一个定时器，在概念上最容易理解。这种做法在理论上很好，但管理定时器可能需要相当大的开销。因此，推荐的 TCP 定时器管理规程 \[RFC 6298\] 即使面对多个已发送但尚未得到确认的报文段，也只使用一个重传定时器。本节介绍的 TCP 协议遵循这一只用单个定时器的建议。

<a id="b73"></a>

我们将分两步，由浅入深地讨论 TCP 如何提供可靠数据传输。首先给出一个大为简化的 TCP 发送方，只靠超时来处理报文段丢失的情况。随后给出更完整的描述，除了超时还要用到重复确认。在接下来的讨论中，我们假设数据只沿一个方向传送，即从主机 A 传向主机 B，并且主机 A 正在发送一个大文件。

<a id="b74"></a>

[图 3.32](net-3-5.md#b76) 给出了大为简化的 TCP 发送方的描述。可以看到，TCP 发送方中与数据发送和重传有关的主要事件有 3 个，即收到上层应用交来的数据、定时器超时以及收到 ACK。第一个主要事件发生时，TCP 从应用接收数据，把数据封装在一个报文段中，再把报文段交给 IP。注意，如 [第 3.5.2 节](net-3-5.md#b18) 所述，每个报文段都包含一个序号，即该报文段中第一个数据字节在字节流中的编号。还要注意，如果定时器尚未因其他报文段而运行，TCP 就会在将这个报文段交给 IP 时启动定时器。（不妨把定时器看作与最早发出但尚未得到确认的报文段相关联。）该定时器的超时间隔是 `TimeoutInterval`，如 [第 3.5.3 节](net-3-5.md#b47) 所述，它由 `EstimatedRTT` 和 `DevRTT` 计算得出。

<a id="b75"></a>

[图 3.32](net-3-5.md#b76)： 简化的 TCP 发送方

<a id="b76"></a>

```
/* Assume sender is not constrained by TCP flow or congestion control, that data from above is less
than MSS in size, and that data transfer is in one direction only. */

NextSeqNum=InitialSeqNumber
SendBase=InitialSeqNumber

loop (forever) {
    switch(event)

        event: data received from application above
            create TCP segment with sequence number NextSeqNum
            if (timer currently not running)
                start timer
            pass segment to IP
            NextSeqNum=NextSeqNum+length(data)
            break;

        event: timer timeout
            retransmit not-yet-acknowledged segment with
                smallest sequence number
            start timer
            break;

        event: ACK received, with ACK field value of y
            if (y > SendBase) {
                SendBase=y
                if (there are currently any not-yet-acknowledged segments)
                    start timer
                }
            break;

    } /* end of loop forever */
```

<a id="b77"></a>

第二个主要事件是超时。发生超时后，TCP 重传引起超时的那个报文段，随后重新启动定时器。

<a id="b78"></a>

TCP 发送方必须处理的第三个主要事件是收到接收方发来的确认报文段（ACK），更准确地说，是收到一个 ACK 字段的值有效的报文段。该事件发生时，TCP 将 ACK 的值 `y` 与变量 `SendBase` 进行比较。TCP 状态变量 `SendBase` 是最早发出但尚未得到确认的字节的序号。（因此，`SendBase–1` 是已知接收方正确且按序收到的最后一个字节的序号。）如前所述，TCP 使用累积确认，因此 `y` 确认的是编号为 `y` 的字节之前的所有字节都已收到。如果 `y > SendBase`，就说明这个 ACK 确认了一个或多个先前尚未得到确认的报文段。于是发送方更新变量 `SendBase`。如果此时仍有尚未得到确认的报文段，发送方还会重新启动定时器。

<a id="b79"></a>

### 几个值得研究的情形

<a id="b80"></a>

我们刚刚介绍了 TCP 实现可靠数据传输的一种大为简化的方式。不过，即使在这个大为简化的版本中，也有许多微妙之处。为了直观地理解这个协议如何工作，现在我们逐一考察几种简单情形。[图 3.33](net-3-5.md#b82) 描绘了第一种情形，主机 A 向主机 B 发送一个报文段。假设这个报文段的序号为 <span style="border-bottom:1px dotted currentColor" data-gap="323-1">92</span>，包含 <span style="border-bottom:1px dotted currentColor" data-gap="323-2">8 字节</span> 的数据。发出这个报文段后，主机 A 等待 B 发来确认号为 <span style="border-bottom:1px dotted currentColor" data-gap="323-3">100</span> 的报文段。虽然 B 收到了 A 发来的报文段，但 B 发回 A 的确认丢失了。在这种情况下，就会发生超时事件，主机 A 重传同一个报文段。当然，主机 B 收到重传的报文段时，根据序号就能看出其中的数据已经收到过。因此，主机 B 的 TCP 会丢弃重传报文段中的字节。

<a id="b82"></a>

![图 3.33 · 确认丢失引起的重传 — 主机 A 发送序号为 92 的 8 字节数据，主机 B 发回的 ACK=100 丢失。A 超时后重传同一报文段，B 再次发回 ACK=100。](../../assets/net/drawings/fig-3-33-zh.svg)

<a id="b81"></a>

[图 3.33](net-3-5.md#b82)： 确认丢失引起的重传

<a id="b83"></a>

在 [图 3.34](net-3-5.md#b85) 所示的第二种情形中，主机 A 紧接着发送了两个报文段。第一个报文段的序号为 <span style="border-bottom:1px dotted currentColor" data-gap="324-1">92</span>，携带 <span style="border-bottom:1px dotted currentColor" data-gap="324-2">8 字节</span> 的数据，第二个报文段的序号为 <span style="border-bottom:1px dotted currentColor" data-gap="324-3">100</span>，携带 <span style="border-bottom:1px dotted currentColor" data-gap="324-4">20 字节</span> 的数据。假设两个报文段都完好无损地到达 B，B 分别为这两个报文段各发回一个确认。第一个确认的确认号为 <span style="border-bottom:1px dotted currentColor" data-gap="324-5">100</span>，第二个确认的确认号为 <span style="border-bottom:1px dotted currentColor" data-gap="324-6">120</span>。现在假设两个确认在超时前都没有到达主机 A。超时事件发生时，主机 A 重发序号为 <span style="border-bottom:1px dotted currentColor" data-gap="324-7">92</span> 的第一个报文段，并重新启动定时器。只要对第二个报文段的 ACK 在下一次超时之前到达，第二个报文段就不会重传。

<a id="b85"></a>

![图 3.34 · 报文段 100 未被重传 — 主机 A 先后发送序号为 92 和 100 的报文段，分别携带 8 和 20 字节。两个确认都迟到，A 超时后只重传序号为 92 的报文段。ACK=100 和 ACK=120 在第二次超时前到达，B 对重传段再次回复 ACK=120。](../../assets/net/drawings/fig-3-34-zh.svg)

<a id="b84"></a>

[图 3.34](net-3-5.md#b85)： 报文段 100 未被重传

<a id="b86"></a>

在第三种也是最后一种情形中，假设主机 A 与第二个例子中一样发送了那两个报文段。对第一个报文段的确认在网络中丢失了，但就在即将超时之前，主机 A 收到了一个确认号为 <span style="border-bottom:1px dotted currentColor" data-gap="324-8">120</span> 的确认。主机 A 因而知道，主机 B 已收到截至第 <span style="border-bottom:1px dotted currentColor" data-gap="325-1">119</span> 号字节（含该字节）的所有数据，所以主机 A 对这两个报文段都不重传。[图 3.35](net-3-5.md#b88) 展示了这种情形。

> 中文第 8 版第 178 页　旧版例中，确认号 120 表示序号截至 119 的字节已全部收到，因而覆盖了先前丢失的那次确认。

<a id="b88"></a>

![图 3.35 · 累积确认避免了第一个报文段的重传 — 主机 B 发回的 ACK=100 丢失。主机 A 在超时前收到 ACK=120，得知两个报文段都已收到，无须重传。](../../assets/net/drawings/fig-3-35-zh.svg)

<a id="b87"></a>

[图 3.35](net-3-5.md#b88)： 累积确认避免了第一个报文段的重传

<a id="b89"></a>

### 快速重传

<a id="b90"></a>

超时触发重传的一个问题是，超时间隔可能相对较长。报文段丢失时，过长的超时间隔迫使发送方推迟重发丢失的分组，从而增加了端到端时延。幸运的是，发送方往往能通过观察所谓的重复 ACK，在超时事件发生之前很久就推断出分组丢失。如果发送方已经收到某个报文段的确认，随后又收到对同一报文段的确认，后者就称为重复 ACK。要理解发送方如何响应重复 ACK，首先必须弄清接收方为什么会发送重复 ACK。

<a id="b91"></a>

当 TCP 接收方收到一个报文段，发现其序号大于按序接收时所期望的下一个序号，就检测到了数据流中的一个缺口，即缺少了一个报文段。这个缺口可能是网络中报文段丢失或乱序造成的。由于 TCP 采用累积确认，检测到缺口时，TCP 接收方只需再次确认已经按序收到的最后一个数据字节（即为其生成一个重复 ACK）。由于发送方采用流水线方式，发送方和接收方之间可能有许多正在传输的报文段。如果其中一个报文段丢失，TCP 接收方就很可能会接连生成许多重复 ACK。因此，如果 TCP 发送方收到了针对同一数据的 3 个重复 ACK（即先收到对该数据的初始 ACK，随后又收到对同一数据的 3 个 ACK），就会认为，紧跟在这个已被确认 4 次的报文段之后的那个报文段已经丢失。（在课后习题中，我们将探讨为什么发送方要等到收到 3 个重复 ACK，而只收到 1 个还不够。）一旦收到 3 个重复 ACK，TCP 发送方就执行快速重传 \[RFC 5681\]，在缺失报文段的计时器到期之前重传该报文段。

<a id="b92"></a>

### 回退 N 步还是选择重传？

<a id="b93"></a>

在结束对 TCP 差错恢复机制的研究之前，我们来考虑一个问题。TCP 属于 GBN 协议还是 SR 协议？回想一下，TCP 采用累积确认，对于正确收到但失序到达的报文段，接收方不会单独发送 ACK。因此，如 [图 3.32](net-3-5.md#b76) 所示（另见 [图 3.19](net-3-4.md#b76)），TCP 发送方只需维护已发送但尚未得到确认的字节中的最小序号（`SendBase`），以及下一个待发送字节的序号（`NextSeqNum`）。从这个意义上说，TCP 很像 GBN 一类的协议。不过，TCP 和回退 N 步协议之间也有一些显著差异。许多 TCP 实现会缓存正确收到但失序到达的报文段 \[Stevens 1994\]。再考虑这样一种情形，发送方依次发送报文段 <span style="border-bottom:1px dotted currentColor" data-gap="326-1">1</span>、<span style="border-bottom:1px dotted currentColor" data-gap="326-2">2</span>、…、$N$，所有报文段都按序、无误地到达接收方。进一步假设对分组 $n<N$ 的确认丢失了，但其余 $N-1$ 个确认都在各自超时之前到达发送方。在这个例子中，GBN 不仅会重传分组 $n$，还会重传所有后续分组 $n+1$、$n+2$、…、$N$。TCP 则至多重传一个报文段，即报文段 $n$。 而且，如果对报文段 $n+1$ 的确认在报文段 $n$ 超时之前到达，那么 TCP 连报文段 $n$ 也不会重传。

<a id="b94"></a>

有人提出了对 TCP 的一项改进，称为选择确认 \[RFC 2018\]。它允许 TCP 接收方有选择地确认失序到达的报文段，不再局限于对最后一个正确且按序收到的报文段发出累积确认。再结合选择重传，即跳过那些接收方已作选择确认的报文段，不再重传它们，TCP 就与我们介绍的一般 SR 协议十分相似了。因此，或许最恰当的说法是，TCP 的差错恢复机制结合了 GBN 和 SR 两种协议的特点。

<a id="b95"></a>

## 3.5.5 流量控制

<a id="b96"></a>

回想一下，TCP 连接两端的主机都会为连接预留一个接收缓冲区。TCP 连接正确且按序收到字节时，就将这些数据放入接收缓冲区。与连接关联的应用进程会从这个缓冲区读取数据，但未必在数据到达时立即读取。事实上，接收方应用可能正忙于其他任务，甚至可能在数据到达很久之后才尝试读取。如果应用读取数据的速度比较慢，发送方过快地发送过多数据，就很容易使连接的接收缓冲区溢出。

<a id="b97"></a>

TCP 向应用提供流量控制服务，以消除发送方使接收方缓冲区溢出的可能性。因此，流量控制是一种速率匹配服务，让发送方发送数据的速率与接收方应用读取数据的速率相匹配。如前所述，IP 网络内部发生拥塞时，TCP 发送方的速率也可能受到限制。这种对发送方的控制称为拥塞控制，我们将在[第 3.6 节](net-3-6.md)和[第 3.7 节](net-3-7.md)中详细探讨。尽管流量控制和拥塞控制采取的动作相似（都是限制发送方的速率），但显然出于截然不同的原因。遗憾的是，许多作者混用这两个术语，细心的读者应注意区分。现在来讨论 TCP 如何提供流量控制服务。为了把握全局，不陷入细枝末节，本节始终假设所采用的 TCP 实现会让 TCP 接收方丢弃失序报文段。

<a id="b98"></a>

TCP 让发送方维护一个称为接收窗口的变量，以此提供流量控制。通俗地说，接收窗口让发送方了解接收方还有多少空闲的缓冲区空间。由于 TCP 是全双工的，连接两端的发送方各自维护一个独立的接收窗口。下面通过文件传送来考察接收窗口。假设主机 A 正通过一条 TCP 连接向主机 B 发送一个大文件。主机 B 为这条连接分配了一个接收缓冲区，用 `RcvBuffer` 表示其大小。主机 B 中的应用进程不时从缓冲区读取数据。我们定义以下变量。

<a id="b99"></a>

- `LastByteRead` 表示 B 中的应用进程已从缓冲区读出的数据流中最后一个字节的编号

<a id="b100"></a>

- `LastByteRcvd` 表示已从网络到达并存入 B 的接收缓冲区的数据流中最后一个字节的编号

<a id="b101"></a>

由于 TCP 不允许已分配的缓冲区发生溢出，因此必须满足

<a id="b102"></a>

$$
\mathrm{LastByteRcvd}-\mathrm{LastByteRead}\le \mathrm{RcvBuffer}
$$

<a id="b103"></a>

接收窗口记为 `rwnd`，其值设为缓冲区中可用空间的大小，即

<a id="b104"></a>

$$
\mathrm{rwnd}=\mathrm{RcvBuffer}-[\mathrm{LastByteRcvd}-\mathrm{LastByteRead}]
$$

<a id="b105"></a>

由于可用空间随时间而变化，`rwnd` 也是动态变化的。[图 3.36](net-3-5.md#b107) 图示了变量 `rwnd` 的含义。

<a id="b107"></a>

![图 3.36 · 接收窗口与接收缓存 — rwnd 是接收缓存 RcvBuffer 的可用空间。左边是来自 IP 层的数据，右边是读取数据的应用进程。](../../assets/net/drawings/fig-3-36-zh.svg)

<a id="b106"></a>

[图 3.36](net-3-5.md#b107)： 接收窗口 `(rwnd)` 和接收缓冲区 `(RcvBuffer)`

<a id="b108"></a>

连接如何利用变量 `rwnd` 提供流量控制服务呢？主机 B 在发往 A 的每个报文段的接收窗口字段中填入 `rwnd` 的当前值，以此告诉主机 A 自己的连接缓冲区还有多少可用空间。起初，主机 B 设置 `rwnd = RcvBuffer`。注意，为了做到这一点，主机 B 必须跟踪几个与这条连接相关的变量。

<a id="b109"></a>

主机 A 则跟踪两个含义不言自明的变量 `LastByteSent` 和 `LastByteAcked`。注意，这两个变量之差 `LastByteSent – LastByteAcked` 就是 A 已送入连接但尚未得到确认的数据量。只要让未确认的数据量始终小于 `rwnd` 的值，主机 A 就能确保不会使主机 B 的接收缓冲区溢出。因此，在连接的整个生存期内，主机 A 始终确保

<a id="b110"></a>

$$
\mathrm{LastByteSent}-\mathrm{LastByteAcked}\le \mathrm{rwnd}
$$

<a id="b111"></a>

这种方案在技术上有个小问题。为了看清这一点，假设主机 B 的接收缓冲区已满，因而 `rwnd = 0`。再假设 B 向主机 A 通告 `rwnd = 0` 之后，没有任何东西要发给 A。现在考虑会发生什么。在 B 上的应用进程逐渐清空缓冲区的过程中，TCP 并不会向主机 A 发送携带新 `rwnd` 值的报文段。事实上，TCP 只有在需要发送数据或确认时，才会向主机 A 发送报文段。这样，主机 A 就始终得不到通知，无从得知主机 B 的接收缓冲区已腾出了一些空间。主机 A 被阻塞，无法再发送数据了！为解决这个问题，TCP 规范要求，当 B 的接收窗口为零时，主机 A 仍要继续发送只含一个数据字节的报文段。接收方会对这些报文段进行确认。最终，缓冲区会开始腾出空间，确认报文段中就会带有非零的 `rwnd` 值。

<a id="b112"></a>

本书配套网站提供了一段交互式动画，演示 TCP 接收窗口的工作过程。

<a id="b113"></a>

介绍完 TCP 的流量控制服务后，这里顺带提一下，UDP 不提供流量控制，因此接收方可能因缓冲区溢出而丢失报文段。例如，考虑从主机 A 的一个进程向主机 B 的一个进程发送一系列 UDP 报文段。在典型的 UDP 实现中，UDP 会把报文段依次追加到相应套接字（即通往进程的门）“前面”的一个容量有限的缓冲区中。进程每次从缓冲区读取一个完整的报文段。如果进程从缓冲区读取报文段的速度不够快，缓冲区就会溢出，报文段也就会被丢弃。

<a id="b114"></a>

## 3.5.6 TCP 连接管理

<a id="b115"></a>

本小节将更仔细地考察 TCP 连接是如何建立和拆除的。这个话题或许听起来并不特别令人兴奋，但它很重要，因为建立 TCP 连接可能显著增加用户感受到的时延（例如浏览网页时）。此外，许多最常见的网络攻击，包括极为流行的 SYN 洪泛攻击（见有关 SYN 洪泛攻击的专栏），都利用了 TCP 连接管理中的薄弱环节。我们先来看 TCP 连接是怎样建立的。假设一台主机（客户）中的某个进程想向另一台主机（服务器）中的另一个进程发起连接。客户应用进程首先通知客户端 TCP，它想与服务器中的某个进程建立连接。接着，客户端 TCP 按以下方式与服务器端 TCP 建立一条 TCP 连接。

<a id="b116"></a>

- 第 1 步。客户端 TCP 首先向服务器端 TCP 发送一个特殊的 TCP 报文段。这个特殊报文段不含应用层数据，但其首部中的一个标志位（见 [图 3.28](net-3-5.md#b27)），即 SYN 位，被置为 <span style="border-bottom:1px dotted currentColor" data-gap="331-1">1</span>。因此，这个特殊报文段称为 SYN 报文段。此外，客户随机选择一个初始序号（`client_isn`），把这个数填入最初发送的 TCP SYN 报文段的序号字段。这个报文段被封装在一个 IP 数据报中，发送到服务器。为了防范某些安全攻击，如何让 `client_isn` 的选择具有适当的随机性，一直备受关注 \[RFC 4987\]。

<a id="b117"></a>

- 第 2 步。一旦包含 TCP SYN 报文段的 IP 数据报到达服务器主机（假定它的确到达了！），服务器就从数据报中提取 TCP SYN 报文段，为该连接分配 TCP 缓冲区和变量，并向客户端 TCP 发送一个准许连接的报文段。（我们将在 [第 8 章](net-8.md) 中看到，在完成三次握手的第三步之前就分配这些缓冲区和变量，使得 TCP 容易遭受一种称为 SYN 洪泛的拒绝服务攻击。）这个准许连接的报文段同样不含应用层数据，但其首部含有三项重要信息。首先，SYN 位置为 1。其次，TCP 报文段首部中的确认号字段置为 `client_isn+1`。最后，服务器选择自己的初始序号（`server`<span style="border-bottom:1px dotted currentColor" data-gap="332-1">\_</span>`isn`），并将 <span style="border-bottom:1px dotted currentColor" data-gap="332-2">其填入序号字段。这个报文段称为 SYNACK，既确认了客户的 SYN，也告知客户服务器的初始序号。• 第 3 步。客户收到 SYNACK 后，为连接分配缓冲区和变量，并向服务器发送确认报文段，将确认号置为 server\_isn + 1，SYN 位置为 0。这个报文段也可以携带应用数据。</span>

> 中文第 8 版第 182 页　旧版在第二步将 server\_isn 填入服务器的序号字段，随后还列出第三步。客户端回送确认号 server\_isn + 1，SYN 位置 0，这一报文段可以携带数据。

<a id="b118"></a>

完成这三步后，客户主机和服务器主机就可以相互发送含有数据的报文段了。在后来发送的每个报文段中，SYN 位都置为零。注意，如 [图 3.37](net-3-5.md#b120) 所示，为建立这条连接，两台主机之间共发送了三个分组。因此，这一连接建立过程常称为三次握手。课后习题将探讨 TCP 三次握手的几个方面（为什么需要初始序号？为什么需要三次握手，两次握手不行吗？）。有趣的是，攀岩者与保护员（站在攀岩者下方，负责操控攀岩者的安全绳）所用的三次握手通信协议与 TCP 的如出一辙，目的是确保攀岩者开始攀登前双方都已做好准备。

<a id="b120"></a>

![图 3.37 · TCP 三次握手中的报文段交换 — 客户主机以 client_isn 为初始序号请求连接。服务器主机用 server_isn 和确认号 client_isn+1 准许连接。客户主机将 SYN 置为 0，以 server_isn+1 确认。](../../assets/net/drawings/fig-3-37-zh.svg)

<a id="b119"></a>

[图 3.37](net-3-5.md#b120)： TCP 三次握手中的报文段交换

<a id="b121"></a>

发起三次握手的 TCP 客户必须等到收到服务器发来的 SYNACK 报文，才能知道服务器已经接受连接并初始化了连接状态。由此看来，任何这样的握手协议在建立连接时似乎都免不了一个 RTT 的时延（例如，我们将在 [第 8 章](net-8.md) 学习的 TLS 协议，或在 [第 2 章](net-2.md) 学过且本章稍后还将再次讨论的 QUIC 协议）。然而，如果客户和服务器以前通信过，就有可能利用一种称为“快速打开”的技术把握手时间缩短到零！也就是说，客户可以立即向曾经通信过的面向连接的服务器发送数据，无须执行传统 <span style="border-bottom:1px dotted currentColor" data-gap="333-1">三次</span> 握手的前两步。

<a id="b122"></a>

快速打开有时也称为 <span style="border-bottom:1px dotted currentColor" data-gap="333-2">0-RTT</span> 握手。其核心思想是，在传统的三次握手期间，客户还可以请求服务器提供一个快速打开 cookie，其中编码了日后建立连接所需的全部连接信息。客户和服务器都会保存这个 cookie。客户下次想与这台服务器建立连接时，就会在发给服务器的第一份报文中把快速打开 cookie 和应用层数据一起发过去。服务器检查 cookie，如果认为可以接受，就接受这条连接，根据 cookie 确定连接参数，并针对初始报文中包含的客户应用层数据，发回服务器的应用层响应数据。这样，就完全省去了三次握手中在发送数据之前要经历的一个 RTT 的时延。

<a id="b123"></a>

要特别注意，对客户而言，快速打开只是一种可能奏效的优化。服务器可能出于策略上的原因拒绝接受快速打开 cookie，例如，服务器可能不再想与该客户通信，或想强制该客户重新进行身份鉴别（例如在 TLS 握手中）。客户给服务器带来了 cookie（小甜饼），可不意味着服务器就非得吃下（接受）它不可！当然，创建快速打开 cookie 时必须采用我们将在 [第 8 章](net-8.md) 学习的技术，确保它在密码学意义上是安全的。RFC 7413 描述了 TCP 快速打开。TLS（见 [第 8 章](net-8.md) 和 RFC 8446）和 QUIC 协议 \[RFC 9000; RFC 9002\] 也都支持零 RTT 快速打开。

<a id="b124"></a>

天下没有不散的筵席，TCP 连接也不例外。参与 TCP 连接的两个进程中的任何一个都可以结束连接。连接结束时，主机中分配给它的“资源”（即缓冲区和变量）将被释放。例如，假设客户决定关闭连接，如 [图 3.38](net-3-5.md#b126) 所示。客户应用进程发出关闭命令，使客户端 TCP 向服务器进程发送一个特殊的 TCP 报文段。这个特殊报文段首部中的一个标志位，即 FIN 位（见 [图 3.28](net-3-5.md#b27)），被置为 <span style="border-bottom:1px dotted currentColor" data-gap="334-1">1</span>。服务器收到这个报文段后，向客户发回一个确认报文段。随后，服务器发送自己的关闭报文段，其中 FIN 位置为 <span style="border-bottom:1px dotted currentColor" data-gap="334-2">1</span>。最后，客户对服务器的关闭报文段进行确认。至此，两台主机上为连接分配的资源就全部释放了。

<a id="b126"></a>

![图 3.38 · 关闭一条 TCP 连接 — 客户先发出 FIN，服务器回复 ACK。随后服务器也发出 FIN，客户回复 ACK。客户经过定时等待后关闭连接。](../../assets/net/drawings/fig-3-38-zh.svg)

<a id="b125"></a>

[图 3.38](net-3-5.md#b126)： 关闭一条 TCP 连接

<a id="b127"></a>

在一条 TCP 连接的生存期内，各主机上运行的 TCP 协议会经历各种 TCP 状态之间的转换。[图 3.39](net-3-5.md#b129) 展示了客户端 TCP 经历的一组典型的 TCP 状态序列。客户端 TCP 从 CLOSED 状态开始。客户端的应用发起一条新的 TCP 连接（在 [第 2 章](net-2.md) 的 Python 示例中，通过创建 Socket 对象发起连接）。这使客户端 TCP 向服务器端 TCP 发送一个 SYN 报文段。发送 SYN 报文段后，客户端 TCP 进入 SYN\_SENT 状态。处于 SYN\_SENT 状态时，客户端 TCP 等待服务器端 TCP 发来一个报文段，该报文段既包含对客户先前发出的报文段的确认，SYN 位又被置为 <span style="border-bottom:1px dotted currentColor" data-gap="335-1">1</span>。收到这样的报文段后，客户端 TCP 进入 ESTABLISHED 状态。在 ESTABLISHED 状态下，TCP 客户可以收发包含有效载荷数据（即应用生成的数据）的 TCP 报文段。

<a id="b129"></a>

![图 3.39 · 客户端 TCP 的典型状态序列 — 客户端发起连接，随后主动关闭连接。在这个例子中，客户端在 TIME_WAIT 状态等待 30 秒，再回到 CLOSED。](../../assets/net/drawings/fig-3-39-zh.svg)

<a id="b128"></a>

[图 3.39](net-3-5.md#b129)： 客户端 TCP 经历的典型 TCP 状态序列

<a id="b130"></a>

假设客户应用决定关闭连接。（注意，服务器也可以选择关闭连接。）这使客户端 TCP 发送一个 FIN 位置为 <span style="border-bottom:1px dotted currentColor" data-gap="336-1">1</span> 的 TCP 报文段，并进入 FIN\_WAIT\_1 状态。在 FIN\_WAIT\_1 状态下，客户端 TCP 等待服务器发来一个携带确认的 TCP 报文段。收到这个报文段后，客户端 TCP 进入 FIN\_WAIT\_2 状态。在 FIN\_WAIT\_2 状态下，客户等待服务器再发来一个 FIN 位置为 <span style="border-bottom:1px dotted currentColor" data-gap="336-2">1</span> 的报文段。收到这个报文段后，客户端 TCP 对服务器的报文段进行确认，并进入 TIME\_WAIT 状态。TIME\_WAIT 状态使 TCP 客户能在最后的 ACK 丢失时重发这个确认。在 TIME\_WAIT 状态停留的时间随实现而异，典型值为 <span style="border-bottom:1px dotted currentColor" data-gap="336-3">30</span> 秒、<span style="border-bottom:1px dotted currentColor" data-gap="336-4">1</span> 分钟和 <span style="border-bottom:1px dotted currentColor" data-gap="336-5">2</span> 分钟。等待结束后，连接正式关闭，客户端的所有资源（包括端口号）都被释放。

> 中文第 8 版第 184 页　旧版中，双方各自发起关闭时均将 FIN 位置 1。TIME\_WAIT 的持续时间随实现而异，旧版列举了 30 秒、1 分钟和 2 分钟。

<a id="b131"></a>

[图 3.40](net-3-5.md#b133) 展示了在客户端发起连接拆除的情况下，服务器端 TCP 通常会经历的一系列状态。图中的状态转换一目了然。这两张状态转换图只展示了正常情况下 TCP 连接如何建立和关闭，并未描述某些异常情形下会发生什么，例如连接双方都想同时发起连接或同时关闭连接。对这个问题以及 TCP 的其他高级问题感兴趣的读者，不妨参阅 Stevens 那本内容详尽的著作 \[Stevens 1994\]。

<a id="b133"></a>

![图 3.40 · 服务器端 TCP 的典型状态序列 — 服务器监听 SYN，建立连接，再响应客户端的 FIN。收到最后一个 ACK 后，服务器回到 CLOSED。](../../assets/net/drawings/fig-3-40-zh.svg)

<a id="b132"></a>

[图 3.40](net-3-5.md#b133)： 服务器端 TCP 通常经历的状态序列

<a id="b134"></a>

上面的讨论假设客户端和服务器都已准备好通信，即服务器正在客户端发出 SYN 报文段所指向的端口上监听。现在考虑一下，一台主机收到一个 TCP 报文段，但其中的端口号或源 IP 地址与主机上现有的任何套接字都不匹配，会发生什么情况。例如，假设一台主机收到一个目的端口为 <span style="border-bottom:1px dotted currentColor" data-gap="337-1">80</span> 的 TCP SYN 分组，但这台主机并不在 <span style="border-bottom:1px dotted currentColor" data-gap="337-2">80</span> 号端口上接受连接（即它没有在 <span style="border-bottom:1px dotted currentColor" data-gap="337-3">80</span> 号端口上运行 Web 服务器）。这时，主机会向源主机发送一个特殊的复位报文段。这个 TCP 报文段的 RST 标志位（见 [第 3.5.2 节](net-3-5.md#b18)）被置为 <span style="border-bottom:1px dotted currentColor" data-gap="337-4">1</span>。因此，主机发送复位报文段，就是在告诉源主机：“我没有与那个报文段对应的套接字。请不要重发该报文段。”如果主机收到一个 UDP 分组，其目的端口号与现有的任何 UDP 套接字都不匹配，那么主机就会发送一个特殊的 ICMP 数据报，详见 [第 5 章](net-5.md)。

<a id="b135"></a>

### 安全专题

<a id="b136"></a>

#### SYN 洪泛攻击

<a id="b137"></a>

在讨论 TCP 三次握手时我们已经看到，服务器收到 SYN 后，会分配并初始化连接变量和缓存。然后，服务器回送一个 SYNACK，并等待来自客户的 ACK 报文段。如果客户没有发送 ACK 来完成这次 <span style="border-bottom:1px dotted currentColor" data-gap="337-5">3</span> 次握手的第 3 步，服务器最终（通常在 1 分钟或更长时间后）会终止这个半开连接，收回已分配的资源。

<a id="b138"></a>

TCP 的这种连接管理规程给一种经典的拒绝服务（DoS）攻击提供了可乘之机，这种攻击称为 SYN 洪泛攻击。在这种攻击中，攻击者发送大量 TCP SYN 报文段，却不完成握手的第三步。面对如此大量的 SYN 报文段，服务器的连接资源不断分配给半开连接（却从未真正使用！），最终耗尽，使合法客户端无法获得服务。SYN 洪泛攻击是最早有记录的 DoS 攻击之一。30 年后，SYN 洪泛攻击仍占 DoS 攻击的 <span data-gap="338-1">[…]</span> \[Fastly 2024\]。幸运的是，如今大多数主流操作系统都已部署了一种称为 SYN cookie 的有效防御机制 \[RFC 4987\]。SYN cookie 的工作方式如下。

<a id="b139"></a>

- 服务器收到一个 SYN 报文段时，并不知道该报文段来自合法用户，还是 SYN 洪泛攻击的一部分。因此，服务器暂不为这个 SYN 创建半开 TCP 连接，而是根据 SYN 报文段的源 IP 地址、目的 IP 地址、源端口号和目的端口号，再加上一个只有服务器知道的秘密数，通过一个复杂的函数（散列函数）计算出 TCP 的初始序号。这个经过精心构造的初始序号就是所谓的“cookie”。随后，服务器向客户端发送一个携带这一特殊初始序号的 SYNACK 分组。关键在于，服务器不保存该 cookie，也不保存与这个 SYN 对应的其他任何状态信息。

<a id="b140"></a>

- 合法客户端会返回一个 ACK 报文段。服务器收到这个 ACK 时，必须验证它是否对应于先前发出的某个 SYN。然而，服务器没有保留关于 SYN 报文段的任何记录，怎么验证呢？你可能已经猜到，要靠 cookie 来完成。回想一下，对于合法的 ACK，确认字段的值等于 SYNACK 中的初始序号（这里就是 cookie 的值）加 1（见 [图 3.37](net-3-5.md#b120)）。于是，服务器可以利用 SYNACK 中的源和目的 IP 地址及端口号（与原始 SYN 中的是同一组值），连同那个秘密数，再计算一次相同的散列函数。如果函数结果加 1 等于客户端 SYNACK 中的确认值（cookie），服务器就判定该 ACK 对应于先前的某个 SYN 报文段，因而有效。随后，服务器创建一条完全打开的连接，并同时创建一个套接字。

<a id="b141"></a>

- 反过来，如果客户端没有返回 ACK 报文段，那么原来的 SYN 也没有给服务器造成损害，因为服务器尚未为最初那个伪造的 SYN 分配任何资源。

<a id="b142"></a>

至此，我们介绍完了 TCP 的差错控制和流量控制。在 [第 3.7 节](net-3-7.md) 中，我们将回到 TCP，较为深入地考察 TCP 拥塞控制。不过，在此之前，我们先退一步，从更一般的角度考察拥塞控制问题。
