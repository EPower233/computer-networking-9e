# 3.4 可靠数据传输原理

原版第 276–303 页 · [English](../en/net-3-4.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-3-4.html)

参校 · 中文第 8 版第 150 页 · 3.4 可靠数据传输原理

<a id="b0"></a>

> 传输层 第 1 部分

<a id="b1"></a>

> 传输层 第 2 部分

<a id="b2"></a>

本节将从一般情形出发，考察可靠数据传输问题。这样做很合适，因为如何实现可靠数据传输这个问题，除了出现在传输层，也会出现在链路层和应用层。因此，这个一般性问题在网络领域居于核心地位。事实上，如果要在整个网络领域选出“十大”最重要的基本问题，这个问题甚至有望位居榜首。下一节我们将看到，TCP 运用了许多我们即将介绍的原理。

<a id="b3"></a>

[图 3.8](net-3-4.md#b5) 展示了我们研究可靠数据传输所用的框架。向上层实体提供的抽象服务是一条可以传送数据的可靠信道。有了可靠信道，传送的数据比特既不会受损（从 <span style="border-bottom:1px dotted currentColor" data-gap="276-1">0</span> 翻转为 <span style="border-bottom:1px dotted currentColor" data-gap="276-2">1</span>，或反向翻转），也不会丢失，而且全部按发送顺序交付。这正是 TCP 向调用它的因特网应用提供的服务模型。

<a id="b5"></a>

![图 3.8 · 可靠数据传输的服务模型与服务实现 — 左图的可靠信道把数据从发送进程送到接收进程。右图展示传输层两端的可靠数据传输协议如何通过不可靠信道交换分组并向上交付数据。](../../assets/net/drawings/fig-3-8-zh.svg)

<a id="b4"></a>

[图 3.8](net-3-4.md#b5)： 可靠数据传输的服务模型与服务实现

<a id="b6"></a>

实现这一抽象服务是可靠数据传输协议的职责。这项任务的难点在于，可靠数据传输协议的下一层可能并不可靠。例如，TCP 是一种可靠数据传输协议，却是在不可靠的端到端网络层（IP）之上实现的。更一般地说，进行可靠通信的两个端点之下的这一层，可能由一条物理链路构成（如链路层数据传输协议的情形），也可能由一个全球性的互联网络构成（如传输层协议的情形）。不过，就我们的讨论而言，只需将这一底层看作一条不可靠的点对点信道。

<a id="b7"></a>

本节中，我们将考虑逐渐复杂的底层信道模型，一步步设计可靠数据传输协议的发送方和接收方。例如，我们会考察底层信道可能使比特受损或使整个分组丢失时，需要哪些协议机制。在这里的整个讨论中，我们都采用一个假设，即分组将按其发送顺序交付，其中可能有些分组丢失。换言之，底层信道不会打乱分组的次序。[图 3.8](net-3-4.md#b5)(b) 展示了数据传输协议的接口。上层通过调用 `rdt_send()` 来调用数据传输协议的发送方，并传入需要交付给接收方上层的数据。（这里，`rdt` 代表可靠数据传输协议，`_send` 表明被调用的是 `rdt` 的发送方。设计任何协议的第一步都是给它取个好名字！）在接收端，当有分组从信道的接收端到达时，`rdt_rcv()` 就会被调用。`rdt` 协议需要向上层交付数据时，就会调用 `deliver_data()`。 下文使用“分组”这个术语，不再沿用传输层的术语“报文段”。因为本节建立的理论普遍适用于计算机网络，适用范围不限于因特网传输层，所以这里用更通用的术语“分组”或许更合适。

<a id="b8"></a>

本节只考虑单向数据传输，即数据从发送方传到接收方。可靠的双向（即全双工）数据传输在概念上并不更难理解，但讲解起来却要烦琐得多。需要特别注意的是，虽然我们只考虑单向数据传输，但如 [图 3.8](net-3-4.md#b5) 所示，协议的发送方和接收方仍需要在两个方向上传送分组。我们很快就会看到，除了交换包含待传数据的分组之外，`rdt` 的发送方和接收方还需要来回交换控制分组。`rdt` 的发送方和接收方都通过调用 `udt_send()` 向对方发送分组（其中 udt 代表不可靠数据传输）。

<a id="b9"></a>

## 3.4.1 构建可靠数据传输协议

<a id="b10"></a>

现在，我们将逐步考察一系列越来越复杂的协议，最终得到一个没有缺陷的可靠数据传输协议。

<a id="b11"></a>

### 经完全可靠信道的可靠数据传输（`rdt1.0`）

<a id="b12"></a>

首先考虑最简单的情形，底层信道完全可靠。此时协议本身非常简单，我们称之为 `rdt1.0`。[图 3.9](net-3-4.md#b14) 给出了 `rdt1.0` 的发送方和接收方的有限状态机（FSM）定义。[图 3.9](net-3-4.md#b14)(a) 中的 FSM 定义了发送方的操作，[图 3.9](net-3-4.md#b14)(b) 中的 FSM 定义了接收方的操作。特别要注意，发送方和接收方各有一个独立的 FSM。[图 3.9](net-3-4.md#b14) 中发送方和接收方的 FSM 各自都只有一个状态。FSM 描述中的箭头表示协议从一个状态到另一个状态的转换。（由于 [图 3.9](net-3-4.md#b14) 中每个 FSM 都只有一个状态，转换必然是从这个状态回到它自身。稍后我们就会看到更复杂的状态图。）在标注转换的横线上方写出引起转换的事件，在横线下方写出该事件发生时采取的动作。如果发生某个事件时不采取任何动作，或者没有发生事件却采取了某个动作，我们将分别在横线下方或上方使用符号 <span style="border-bottom:1px dotted currentColor" data-gap="279-1">Λ</span>，明确表示没有动作或没有事件。FSM 的初始状态用虚线箭头标明。 虽然 [图 3.9](net-3-4.md#b14) 中的 FSM 都只有一个状态，但我们很快就会看到具有多个状态的 FSM，因此明确每个 FSM 的初始状态十分重要。

<a id="b14"></a>

![图 3.9 · rdt1.0 发送方和接收方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-9-zh.svg)

**状态转移表**

rdt1.0 · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 等待上层 调用（不变） | `rdt_send(data)`<br>`packet=make_pkt(data)`<br>`udt_send(packet)` |
| 等待下层 调用（不变） | `rdt_rcv(packet)`<br>`extract(packet,data)`<br>`deliver_data(data)` |

<a id="b13"></a>

[图 3.9](net-3-4.md#b14)： `rdt1.0`：适用于完全可靠信道的协议

<a id="b15"></a>

`rdt` 的发送方只需通过 `rdt_send(data)` 事件接收来自上层的数据，创建一个包含这些数据的分组（通过 `make_pkt(data)` 动作），再将该分组送入信道。实际运行时，`rdt_send(data)` 事件由上层应用发起的一次过程调用（如调用 `rdt_send()`）引起。

<a id="b16"></a>

在接收端，rdt 通过 `rdt_rcv(packet)` 事件从底层信道接收一个分组，从分组中取出数据（通过 `extract (packet, data)` 动作），再将数据向上交给上层（通过 `deliver_data(data)` 动作）。实际运行时，`rdt_rcv(packet)` 事件由下层协议发起的一次过程调用（如调用 `rdt_rcv()`）引起。

<a id="b17"></a>

在这个简单的协议中，一个数据单元与一个分组没有区别。而且，所有分组都从发送方流向接收方。由于信道完全可靠，不可能出任何差错，接收方自然无须向发送方提供任何反馈！请注意，这里我们还假定，无论发送方发送数据的速度有多快，接收方都能以同样的速度接收数据。因此，接收方也就无须要求发送方放慢速度了！

<a id="b18"></a>

### 经有比特差错的信道的可靠数据传输（`rdt2.0`）

<a id="b19"></a>

一种更符合实际的底层信道模型是，分组中的比特可能受损。这类比特差错通常发生在网络的物理部件中，可能出现在分组的传输、传播或缓存过程中。我们暂时仍假定，所有发出的分组都会按发送顺序被接收（尽管其中的比特可能受损）。

<a id="b20"></a>

在为这样的信道设计可靠通信协议之前，先想想人们可能会如何应对类似情况。设想你要在电话里口述一段很长的留言。通常，对方每听完、听懂并记下一句话，可能就会说一声“好”。如果有句话听不清楚，对方就会请你把这句话再说一遍。这个口述留言的协议既使用了肯定确认（“好”），也使用了否定确认（“请再说一遍”）。借助这些控制消息，接收方可以让发送方知道哪些内容已经正确收到，哪些内容接收有误、需要重说。在计算机网络中，基于这类重传机制的可靠数据传输协议称为自动重传请求（ARQ）协议。

<a id="b21"></a>

从根本上说，为了应对比特差错，ARQ 协议还需要具备以下 3 项功能。

<a id="b22"></a>

- 差错检测。首先，需要有一种机制，让接收方能检测出何时发生了比特差错。回想上一节，UDP 使用因特网检验和字段正是出于这个目的。在 [第 6 章](net-6.md) 中，我们将更详细地考察差错检测和纠正技术。利用这些技术，接收方可以检测出分组中的比特差错，还有可能将其纠正。现在，我们只需知道，采用这些技术要求发送方在待传原始数据的比特之外，再向接收方发送一些额外的比特。这些比特将集中放入 `rdt2.0` 数据分组的检验和字段中。

<a id="b23"></a>

- 接收方反馈。由于发送方和接收方通常在不同的端系统上运行，彼此可能相隔数千英里，因此，发送方要想知道接收方看到的情况（这里指分组是否被正确接收），唯一的办法就是让接收方向发送方提供明确的反馈。在口述留言的例子中，肯定确认（ACK）和否定确认（NAK）这两种回答就是这样的反馈。类似地，我们的 `rdt2.0` 协议也会让接收方向发送方回送 ACK 和 NAK 分组。原则上，这些分组只需一个比特长。例如，可以用值 <span style="border-bottom:1px dotted currentColor" data-gap="281-1">0</span> 表示 NAK，用值 <span style="border-bottom:1px dotted currentColor" data-gap="281-2">1</span> 表示 ACK。

<a id="b24"></a>

- 重传。接收方收到的分组如果有差错，发送方就会重传该分组。

<a id="b25"></a>

[图 3.10](net-3-4.md#b27) 给出了 `rdt2.0` 的有限状态机（FSM）表示。这是一种采用差错检测、肯定确认和否定确认的数据传输协议。

<a id="b27"></a>

![图 3.10 · rdt2.0 发送方和接收方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-10-zh.svg)

**状态转移表**

rdt2.0 · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 等待上层 调用 → 等待 ACK 或 NAK | `rdt_send(data)`<br>`sndpkt=make_pkt(data,checksum)`<br>`udt_send(sndpkt)` |
| 等待 ACK 或 NAK（不变） | `rdt_rcv(rcvpkt) && isNAK(rcvpkt)`<br>`udt_send(sndpkt)` |
| 等待 ACK 或 NAK → 等待上层 调用 | `rdt_rcv(rcvpkt) && isACK(rcvpkt)`<br>`Λ` |
| 等待下层 调用（不变） | `rdt_rcv(rcvpkt) && corrupt(rcvpkt)`<br>`sndpkt=make_pkt(NAK)`<br>`udt_send(sndpkt)` |
| 等待下层 调用（不变） | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK)`<br>`udt_send(sndpkt)` |

<a id="b26"></a>

[图 3.10](net-3-4.md#b27)： `rdt2.0`——适用于存在比特差错的信道的协议

<a id="b28"></a>

`rdt2.0` 的发送方有两个状态。在最左边的状态中，发送方协议等待上层把数据传下来。发生 `rdt_send(data)` 事件时，发送方会创建一个分组（`sndpkt`），其中包含待发送的数据以及分组检验和（例如 [第 3.3.2 节](net-3-3.md#b18) 中讨论 UDP 报文段时介绍的那种检验和），然后通过 `udt_send(sndpkt)` 操作发送该分组。在最右边的状态中，发送方协议等待接收方发来 ACK 或 NAK 分组。如果收到了 ACK 分组（[图 3.10](net-3-4.md#b27) 中的记号 `rdt_rcv(rcvpkt) && isACK(rcvpkt)` 对应这一事件），发送方就知道最近发出的分组已被正确接收，协议于是回到等待上层数据的状态。如果收到的是 NAK，协议就重传上一个分组，并等待接收方针对重传的数据分组返回 ACK 或 NAK。有一点很重要，当发送方处于等待 ACK 或 NAK 的状态时，它无法再从上层取得数据。也就是说，`rdt_send()` 事件不可能发生，只有在发送方收到 ACK 并离开这个状态之后，该事件才可能发生。因此，直到确信接收方已正确收到当前分组，发送方才会发送下一块新数据。 由于具有这种行为，`rdt2.0` 这样的协议称为停等协议。

<a id="b29"></a>

`rdt2.0` 的接收方 FSM 仍然只有一个状态。分组到达时，接收方根据收到的分组是否受损，返回 ACK 或 NAK。在 [图 3.10](net-3-4.md#b27) 中，记号 `rdt_rcv(rcvpkt) && corrupt(rcvpkt)` 对应的是收到一个分组并发现它有差错这一事件。

<a id="b30"></a>

`rdt2.0` 协议看上去似乎可行，但遗憾的是，它有个致命的缺陷。具体来说，我们没有考虑到 ACK 或 NAK 分组也可能受损！（继续读下去之前，你不妨先想想该如何解决这个问题。）不幸的是，这点小疏忽的后果可不像表面上看起来那么轻微。至少，我们得在 ACK 和 NAK 分组中加上检验和比特，才能检测出这类差错。更棘手的问题是，协议该如何从 ACK 或 NAK 分组的差错中恢复过来。难就难在，ACK 或 NAK 一旦受损，发送方就无从知道接收方是否已正确收到上次发送的那块数据。

<a id="b31"></a>

对于受损的 ACK 或 NAK，我们考虑三种可能的处理办法。

<a id="b32"></a>

- 第一种办法，不妨想想在前面口述消息的情景中，人会怎么做。如果说话人没听清接收方回答的“好”或“请重复一遍”，很可能会问“你说什么？”（这就在协议中引入了一种新的从发送方发往接收方的分组）。接收方于是重复刚才的回答。可是，假如说话人问的那句“你说什么？”也受损了呢？接收方不知道这句含糊不清的话究竟是口述内容的一部分，还是要求重复刚才的回答，很可能也会回一句“你说什么？”当然，这句回答也可能含糊不清。显然，沿着这条路走下去，事情只会越来越难办。

<a id="b33"></a>

- 第二种办法是添加足够多的检验和比特，使发送方既能检测出比特差错，又能纠正这些差错。对于可能损坏分组却不会丢失分组的信道，这就解决了眼前的问题。

<a id="b34"></a>

- 第三种办法是，发送方每当收到受损的 ACK 或 NAK 分组，就干脆重发当前的数据分组。然而，这种做法会让从发送方到接收方的信道中出现重复分组。重复分组带来的根本困难在于，接收方不知道自己上次发送的 ACK 或 NAK 是否已被发送方正确收到。因此，它无法事先知道到达的分组包含新数据，还是一个重传分组！

<a id="b35"></a>

解决这个新问题有个简单的办法（包括 TCP 在内，现有的数据传输协议几乎都采用这种办法），就是在数据分组中增加一个字段，让发送方把序号填入该字段，为自己的数据分组编号。这样，接收方只需检查这个序号，就能确定收到的分组是否是重传的。在这个简单的停等协议中，<span style="border-bottom:1px dotted currentColor" data-gap="284-1">1 比特</span> 的序号就足够了。它能让接收方判断发送方是在重发上一次发送的分组（收到的分组与上一次收到的分组序号相同），还是在发送新分组（序号发生变化，按 <span style="border-bottom:1px dotted currentColor" data-gap="284-2">模 2</span> 运算“前进”一步）。由于我们目前假设信道不会丢失分组，因此 ACK 和 NAK 分组本身无须指明所确认的分组的序号。发送方知道，收到的 ACK 或 NAK 分组（无论是否受损）都是针对它最近发送的数据分组生成的。

> 中文第 8 版第 154 页　旧版在这种停等情形下使用 1 比特序号，新分组的序号按模 2 运算，在 0 和 1 之间交替。

<a id="b36"></a>

[图 3.11](net-3-4.md#b38) 和[图 3.12](net-3-4.md#b40) 给出了 `rdt2.1` 的 FSM 描述，这是我们对 `rdt2.0` 修正后的版本。现在，`rdt2.1` 的发送方 FSM 和接收方 FSM 的状态数都增至原来的两倍。这是因为协议状态现在必须反映当前发送方正在发送或接收方正在等待的分组的序号应该是 <span style="border-bottom:1px dotted currentColor" data-gap="285-1">0</span> 还是 <span style="border-bottom:1px dotted currentColor" data-gap="285-2">1</span>。注意，在发送或等待序号为 <span style="border-bottom:1px dotted currentColor" data-gap="285-3">0</span> 的分组的那些状态中，所执行的动作与发送或等待序号为 <span style="border-bottom:1px dotted currentColor" data-gap="285-4">1</span> 的分组的相应状态中的动作互为镜像，唯一的区别在于对序号的处理。

<a id="b38"></a>

![图 3.11 · rdt2.1 发送方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-11-zh.svg)

**状态转移表**

rdt2.1 · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 等待上层 调用 0 → 等待 ACK 或 NAK 0 | `rdt_send(data)`<br>`sndpkt=make_pkt(0,data,checksum)`<br>`udt_send(sndpkt)` |
| 等待 ACK 或 NAK 0 → 等待上层 调用 1 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt)`<br>`Λ` |
| 等待 ACK 或 NAK 0（不变） | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isNAK(rcvpkt))`<br>`udt_send(sndpkt)` |
| 等待上层 调用 1 → 等待 ACK 或 NAK 1 | `rdt_send(data)`<br>`sndpkt=make_pkt(1,data,checksum)`<br>`udt_send(sndpkt)` |
| 等待 ACK 或 NAK 1 → 等待上层 调用 0 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt)`<br>`Λ` |
| 等待 ACK 或 NAK 1（不变） | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isNAK(rcvpkt))`<br>`udt_send(sndpkt)` |

<a id="b37"></a>

[图 3.11](net-3-4.md#b38)： `rdt2.1` 发送方

<a id="b40"></a>

![图 3.12 · rdt2.1 接收方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-12-zh.svg)

**状态转移表**

rdt2.1 · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 等待下层 的分组 0 → 等待下层 的分组 1 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq0(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK,checksum)`<br>`udt_send(sndpkt)` |
| 等待下层 的分组 0（不变） | `rdt_rcv(rcvpkt) && corrupt(rcvpkt)`<br>`sndpkt=make_pkt(NAK,checksum)`<br>`udt_send(sndpkt)` |
| 等待下层 的分组 0（不变） | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq1(rcvpkt)`<br>`sndpkt=make_pkt(ACK,checksum)`<br>`udt_send(sndpkt)` |
| 等待下层 的分组 1 → 等待下层 的分组 0 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq1(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK,checksum)`<br>`udt_send(sndpkt)` |
| 等待下层 的分组 1（不变） | `rdt_rcv(rcvpkt) && corrupt(rcvpkt)`<br>`sndpkt=make_pkt(NAK,checksum)`<br>`udt_send(sndpkt)` |
| 等待下层 的分组 1（不变） | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq0(rcvpkt)`<br>`sndpkt=make_pkt(ACK,checksum)`<br>`udt_send(sndpkt)` |

<a id="b39"></a>

[图 3.12](net-3-4.md#b40)： `rdt2.1` 接收方

<a id="b41"></a>

在 `rdt2.1` 协议中，接收方既会向发送方发回肯定确认，也会发回否定确认。收到失序分组时，接收方会对已收到的分组发送肯定确认。收到受损分组时，接收方会发送否定确认。其实，只要对上一次正确收到的分组发回 ACK，就能达到与发送 NAK 相同的效果。发送方如果收到针对同一个分组的两个 ACK（即收到重复 ACK），就知道接收方未能正确收到被确认两次的那个分组的下一个分组。[图 3.13](net-3-4.md#b43) 和[图 3.14](net-3-4.md#b45) 给出了我们为存在比特差错的信道设计的、不使用 NAK 的可靠数据传输协议 `rdt2.2`。从 `rtdt2.1` 到 `rdt2.2` 有一个细微的变化。现在，接收方必须在 ACK 报文中包含所确认分组的序号（接收方 FSM 在 `make_pkt()` 中加入 `ACK`, `0` 或 `ACK`, `1` 这组参数来实现这一点），发送方也必须检查收到的 ACK 报文所确认的分组的序号（发送方 FSM 在 `isACK()` 中加入参数 `0` 或 `1` 来实现这一点）。

> 校注　原页在比较两个版本时误写为 rtdt2.1。同段开头的协议名为 rdt2.1。

<a id="b43"></a>

![图 3.13 · rdt2.2 发送方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-13-zh.svg)

**状态转移表**

rdt2.2 · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 等待上层 调用 0 → 等待 ACK 0 | `rdt_send(data)`<br>`sndpkt=make_pkt(0,data,checksum)`<br>`udt_send(sndpkt)` |
| 等待 ACK 0 → 等待上层 调用 1 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt,0)`<br>`Λ` |
| 等待 ACK 0（不变） | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isACK(rcvpkt,1))`<br>`udt_send(sndpkt)` |
| 等待上层 调用 1 → 等待 ACK 1 | `rdt_send(data)`<br>`sndpkt=make_pkt(1,data,checksum)`<br>`udt_send(sndpkt)` |
| 等待 ACK 1 → 等待上层 调用 0 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt,1)`<br>`Λ` |
| 等待 ACK 1（不变） | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isACK(rcvpkt,0))`<br>`udt_send(sndpkt)` |

<a id="b42"></a>

[图 3.13](net-3-4.md#b43)： `rdt2.2` 发送方

<a id="b45"></a>

![图 3.14 · rdt2.2 接收方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-14-zh.svg)

**状态转移表**

rdt2.2 · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 等待下层 的分组 0 → 等待下层 的分组 1 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq0(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK,0,checksum)`<br>`udt_send(sndpkt)` |
| 等待下层 的分组 0（不变） | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| has_seq1(rcvpkt))`<br>`sndpkt=make_pkt(ACK,1,checksum)`<br>`udt_send(sndpkt)` |
| 等待下层 的分组 1 → 等待下层 的分组 0 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq1(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK,1,checksum)`<br>`udt_send(sndpkt)` |
| 等待下层 的分组 1（不变） | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| has_seq0(rcvpkt))`<br>`sndpkt=make_pkt(ACK,0,checksum)`<br>`udt_send(sndpkt)` |

<a id="b44"></a>

[图 3.14](net-3-4.md#b45)： `rdt2.2` 接收方

<a id="b46"></a>

### 经有比特差错的丢包信道的可靠数据传输（`rdt3.0`）

<a id="b47"></a>

现在假设底层信道除了会引入比特差错，还可能丢失分组。在今天的计算机网络（包括因特网）中，这种情况并不少见。协议现在还必须解决两个问题，即如何检测丢包，以及丢包时该怎么办。利用我们已经在 `rdt2.2` 中引入的检验和、序号、ACK 分组和重传等技术，就能解决后一个问题。要解决第一个问题，还需要增加一种新的协议机制。

<a id="b48"></a>

处理丢包的办法有许多种（本章末尾的练习还将探讨其中几种）。在这里，我们把检测丢包和从丢包中恢复的任务交给发送方。假设发送方发出一个数据分组，随后或者是该分组丢失了，或者是接收方对该分组的 ACK 丢失了。无论哪种情况，发送方都等不到接收方的应答。如果发送方愿意等足够长的时间，长到能确定已经发生丢包，那么它只需重传该数据分组即可。你应当自己想一想，确信这个协议的确能正常工作。

<a id="b49"></a>

可是，发送方究竟得等多久才能确定有分组丢失了呢？显然，发送方至少要等上发送方和接收方之间的一个往返时延（其中可能包括分组在中间路由器中缓冲的时间），再加上接收方处理一个分组所需的时间。在许多网络中，这种最坏情况下的最大时延连估计起来都很困难，更不用说确切地知道它是多少了。此外，理想情况下，协议应当尽快从丢包中恢复过来。如果按最坏情况下的时延等待，可能要等很久才能开始差错恢复。因此，实践中采取的办法是由发送方审慎地选择一个时间值，等过这段时间后，虽不能断定发生了丢包，但丢包的可能性已经很大。如果在这段时间内没有收到 ACK，就重传分组。注意，如果分组经历了特别长的时延，即使数据分组和它的 ACK 都没有丢失，发送方也可能重传分组。这样，从发送方到接收方的信道中就可能出现重复的数据分组。好在 `rdt2.2` 协议已有足够的功能（即序号）来处理重复分组的情况。

<a id="b50"></a>

在发送方看来，重传是个万用的办法。发送方并不知道究竟是数据分组丢了，还是 ACK 丢了，抑或只是分组或 ACK 延迟得太久。无论出现哪种情况，采取的动作都一样，那就是重传。要实现基于时间的重传机制，需要一个倒计时定时器，它能在给定的时间过去后中断发送方的操作。因此，发送方必须能够（1）在每次发送分组时（无论是首次发送还是重传）启动定时器，（2）响应定时器中断（采取适当的动作），以及（3）停止定时器。

<a id="b51"></a>

[图 3.15](net-3-4.md#b53) 给出了 `rdt3.0` 的发送方 FSM，这种协议能在可能损坏或丢失分组的信道上可靠地传输数据。课后习题将要求你给出 `rdt3.0` 的接收方 FSM。[图 3.16](net-3-4.md#b55) 展示了该协议在没有分组丢失或延迟时如何工作，以及如何处理数据分组丢失的情况。在 [图 3.16](net-3-4.md#b55) 中，时间从图的上方向下方推进。注意，由于存在传输时延和传播时延，分组的接收时刻必然晚于其发送时刻。在[图 3.16](net-3-4.md#b55)(b)–(d) 中，发送方一侧的括号标明了定时器的设置时刻以及随后的超时时刻。本章末尾的练习将探讨该协议的几个较为微妙的细节。由于分组序号在 <span style="border-bottom:1px dotted currentColor" data-gap="289-1">0</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="289-2">1</span> 之间交替变化，`rdt3.0` 协议有时也称为交替比特协议。

<a id="b53"></a>

![图 3.15 · rdt3.0 发送方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-15-zh.svg)

**状态转移表**

rdt3.0 · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 等待上层 调用 0 → 等待 ACK 0 | `rdt_send(data)`<br>`sndpkt=make_pkt(0,data,checksum)`<br>`udt_send(sndpkt)`<br>`start_timer` |
| 等待 ACK 0 → 等待上层 调用 1 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt,0)`<br>`stop_timer` |
| 等待 ACK 0（不变） | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isACK(rcvpkt,1))`<br>`Λ` |
| 等待 ACK 0（不变） | `timeout`<br>`udt_send(sndpkt)`<br>`start_timer` |
| 等待上层 调用 0（不变） | `rdt_rcv(rcvpkt)`<br>`Λ` |
| 等待上层 调用 1 → 等待 ACK 1 | `rdt_send(data)`<br>`sndpkt=make_pkt(1,data,checksum)`<br>`udt_send(sndpkt)`<br>`start_timer` |
| 等待 ACK 1 → 等待上层 调用 0 | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt,1)`<br>`stop_timer` |
| 等待 ACK 1（不变） | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isACK(rcvpkt,0))`<br>`Λ` |
| 等待 ACK 1（不变） | `timeout`<br>`udt_send(sndpkt)`<br>`start_timer` |
| 等待上层 调用 1（不变） | `rdt_rcv(rcvpkt)`<br>`Λ` |

<a id="b52"></a>

[图 3.15](net-3-4.md#b53)： `rdt3.0` 发送方

<a id="b55"></a>

![图 3.16 · 交替比特协议 rdt3.0 的运行过程 — 依次显示无丢失、分组 1 丢失、ACK1 丢失和过早超时。接收方识别重复分组，发送方忽略重复确认。](../../assets/net/drawings/fig-3-16-zh.svg)

<a id="b54"></a>

[图 3.16](net-3-4.md#b55)： 交替比特协议 `rdt3.0` 的运行过程

<a id="b56"></a>

至此，我们已经把数据传输协议的关键要素组合了起来。检验和、序号、定时器以及肯定确认和否定确认分组，在协议运行中都发挥着至关重要、不可或缺的作用。现在，我们有了一个能正常工作的可靠数据传输协议！

<a id="b57"></a>

## 3.4.2 流水线式可靠数据传输协议

<a id="b58"></a>

协议 `rdt3.0` 在功能上是正确的，但恐怕很难有人会对它的性能感到满意，尤其是在当今的高速网络中。`rdt3.0` 性能问题的根源在于，它是一个停等协议。

<a id="b59"></a>

为了了解这种停等行为对性能的影响，考虑 [图 3.17](net-3-4.md#b62) 所示的理想情形，有两台主机，一台位于美国西海岸，另一台位于东海岸。以光速在这两个端系统之间传播的往返时延 RTT 约为 <span style="border-bottom:1px dotted currentColor" data-gap="291-1">30 毫秒</span>。假设连接它们的信道的传输速率 <span style="border-bottom:1px dotted currentColor" data-gap="291-2"><em>R</em></span> 为 <span style="border-bottom:1px dotted currentColor" data-gap="291-3">1 Gbps</span>（每秒 $10^9\,\text{比特}$）。若分组长度 <span style="border-bottom:1px dotted currentColor" data-gap="291-5"><em>L</em></span> 为每个分组 <span style="border-bottom:1px dotted currentColor" data-gap="291-6">1,000 字节</span> <span style="border-bottom:1px dotted currentColor" data-gap="291-7">（8,000 比特）</span>，包括首部字段和数据在内，则实际将一个分组送入这条 <span style="border-bottom:1px dotted currentColor" data-gap="291-8">1 Gbps</span> 链路所需的时间为

> 中文第 8 版第 159 页　旧版例中，RTT 约为 30 毫秒，链路速率为 1 Gbps。每个分组长 1,000 字节，即 8,000 比特，发送耗时 L/R = 8 微秒。

<a id="b60"></a>

$$
t_{\mathrm{trans}}=\frac{L}{R}=\frac{8000\,\mathrm{bit}}{10^9\,\mathrm{bit/s}}=8\,\mu\mathrm{s}
$$

<a id="b62"></a>

![图 3.17 · 停等协议与流水线协议的比较 — 美国东西海岸的两台主机之间，停等协议同一时间只有一个数据分组在途。流水线协议允许多个数据分组和反向传输的确认分组同时在途。](../../assets/net/drawings/fig-3-17-zh.svg)

<a id="b61"></a>

[图 3.17](net-3-4.md#b62)： 停等协议与流水线协议的比较

<a id="b63"></a>

[图 3.18](net-3-4.md#b66)(a) 表明，使用停等协议时，如果发送方在 <span style="border-bottom:1px dotted currentColor" data-gap="291-9"><em>t</em> = 0</span> 开始发送分组，那么在 $t=L/R=8$ 微秒时，最后一个比特从发送端进入信道。分组随后踏上历时 <span style="border-bottom:1px dotted currentColor" data-gap="291-11">15 毫秒</span> 的横跨美国之旅，最后一个比特在 $t=\mathrm{RTT}/2+L/R=15.008\,\mathrm{ms}$ 到达接收方。为简单起见，假设 ACK 分组极小（因此可忽略其传输时间），且接收方一收到数据分组的最后一个比特就能发出 ACK，那么 ACK 在 $t=\mathrm{RTT}+L/R=30.008$ 毫秒时返回发送方。到这时，发送方才能发送下一条报文。因此，在 <span style="border-bottom:1px dotted currentColor" data-gap="291-14">30.008 毫秒</span> 的时间内，发送方实际用于发送的时间只有 <span style="border-bottom:1px dotted currentColor" data-gap="291-15">0.008 毫秒</span>。如果把发送方（或信道）的利用率定义为发送方实际忙于向信道发送比特的时间所占的比例，那么[图 3.18](net-3-4.md#b66)(a) 中的分析表明，停等协议的发送方利用率 $U_{\mathrm{sender}}$ 低得惊人，仅为

> 中文第 8 版第 159 页　按旧版例中的时间轴，接收方在 15.008 毫秒时收齐分组，发送方在 30.008 毫秒时收到确认。发送方利用率为 (L/R)/(RTT + L/R) = 0.008/30.008，约为 0.00027。

<a id="b64"></a>

$$
U_{\mathrm{sender}}=\frac{\dfrac{L}{R}}{\mathrm{RTT}+\dfrac{L}{R}}=\frac{0.008}{30.008}\approx 0.00027
$$

<a id="b66"></a>

![图 3.18 · 停等发送和流水线发送 — 一个分组的发送时间是 L/R。首个 ACK 在 RTT + L/R 时到达发送方。在此之前，流水线方式已连续发送三个分组，停等方式只发了一个。](../../assets/net/drawings/fig-3-18-zh.svg)

<a id="b65"></a>

[图 3.18](net-3-4.md#b66)： 停等发送和流水线发送

<a id="b67"></a>

也就是说，发送方处于忙碌状态的时间只占总时间的万分之 <span style="border-bottom:1px dotted currentColor" data-gap="292-1">2.7</span>！换个角度看，发送方在 <span style="border-bottom:1px dotted currentColor" data-gap="293-1">30.008 毫秒</span> 内只能发送 <span style="border-bottom:1px dotted currentColor" data-gap="292-2">1,000 字节</span>，有效吞吐量仅为 <span style="border-bottom:1px dotted currentColor" data-gap="293-2">267 kbps</span>，尽管它可以使用一条速率为 <span style="border-bottom:1px dotted currentColor" data-gap="293-3">1 Gbps</span> 的链路！想象一下，网络管理员刚刚花了一大笔钱买下一条吉比特级容量的链路，结果每秒的吞吐量只有 <span style="border-bottom:1px dotted currentColor" data-gap="293-4">267 千比特</span>，他该有多不高兴！这个例子生动地说明，网络协议可能限制底层网络硬件能力的发挥。而且，我们还忽略了发送方和接收方处理下层协议所需的时间，以及发送方和接收方之间各台中间路由器可能产生的处理时延和排队时延。把这些因素考虑在内，只会使时延进一步增加，性能低下的问题更加突出。

> 中文第 8 版第 159 页　旧版以每 30.008 毫秒发送 1,000 字节计算，有效吞吐量约为 267 kbps，尽管链路速率为 1 Gbps。

<a id="b68"></a>

解决这一性能问题的办法很简单。如[图 3.17](net-3-4.md#b62)(b) 所示，允许发送方在无须等待确认的情况下连续发送多个分组，摆脱发一个就停下来等一等的工作方式。[图 3.18](net-3-4.md#b66)(b) 表明，如果允许发送方连续传送 3 个分组后再等待确认，那么发送方的利用率基本上就能提高到原来的 3 倍。从发送方到接收方途中有许多分组，可以把它们想象成填满了一根管道，因此这项技术称为流水线技术。采用流水线技术对可靠数据传输协议有以下影响。

<a id="b69"></a>

- 必须扩大序号的取值范围，因为每个在途分组（重传的分组不计）都必须有唯一的序号，而在途中尚未得到确认的分组可能有多个。

<a id="b70"></a>

- 协议的发送方和接收方可能都要缓存多个分组。发送方至少要缓存已经发出但尚未得到确认的分组。如下文所述，接收方也可能需要缓存已经正确接收的分组。

<a id="b71"></a>

- 所需的序号范围和缓存容量，取决于数据传输协议如何应对分组丢失、损坏和时延过大的情况。流水线传输中的差错恢复有两种基本方法，即回退 N 步和选择重传。

<a id="b72"></a>

## 3.4.3 回退 N 步（GBN）

<a id="b73"></a>

在回退 N 步（GBN）协议中，只要有分组可发，发送方就可以不等确认而连续发送多个分组，但流水线中尚未得到确认的分组数不能超过允许的最大值 <span style="border-bottom:1px dotted currentColor" data-gap="294-1"><em>N</em></span>。本节将较为详细地介绍 <span style="border-bottom:1px dotted currentColor" data-gap="294-2">GBN</span> 协议。不过，在继续阅读之前，建议你先到本书配套网站上动手试试 GBN 动画（一个很棒的交互式动画）。

<a id="b74"></a>

[图 3.19](net-3-4.md#b76) 展示了 GBN 协议中发送方所看到的序号范围。如果把 `base` 定义为最早发出但尚未得到确认的分组的序号，把 `nextseqnum` 定义为尚未使用的最小序号（即下一个待发送分组的序号），那么就可以把序号范围划分为 4 个区间。区间 \[`0,base-1`\] 内的序号对应于已经发送且已得到确认的分组。区间 `[base,nextseqnum-1]` 对应于已经发送但尚未得到确认的分组。如果有数据从上层到达，就可以使用区间 `[nextseqnum,base+N-1]` 内的序号立即发送分组。最后，只有当流水线中当前某个尚未得到确认的分组（具体来说，就是序号为 `base` 的分组）得到确认后，才能使用大于或等于 `base+N` 的序号。

<a id="b76"></a>

![图 3.19 · 回退 N 步协议中发送方所看到的序号 — 发送窗口从 base 开始，覆盖 N 个序号。nextseqnum 是窗口内下一个可用的序号。](../../assets/net/drawings/fig-3-19-zh.svg)

<a id="b75"></a>

[图 3.19](net-3-4.md#b76)： 回退 N 步协议中发送方所看到的序号

<a id="b77"></a>

如 [图 3.19](net-3-4.md#b76) 所示，已发送但尚未得到确认的分组所允许使用的序号范围，可以看作整个序号范围内一个大小为 <em>N</em> 的窗口。随着协议运行，这个窗口沿序号空间向前滑动。因此，<span style="border-bottom:1px dotted currentColor" data-gap="295-1"><em>N</em></span> 常称为窗口大小，GBN 协议本身也称为滑动窗口协议。你可能在想，为什么一开始就要把已发出但尚未得到确认的分组数限制在 <span style="border-bottom:1px dotted currentColor" data-gap="295-2"><em>N</em></span> 以内呢？为什么不允许这种分组的数量不受限制呢？我们将在 [第 3.5 节](net-3-5.md) 中看到，对发送方施加限制的一个原因是要进行流量控制。在 [第 3.7 节](net-3-7.md) 中研究 TCP 拥塞控制时，我们还将考察另一个原因。

<a id="b78"></a>

实际上，分组的序号放在分组首部中一个长度固定的字段里。如果分组序号字段有 $k$ 个比特，序号的取值范围就是 $[0,2^k-1]$。由于序号的取值范围有限，所有涉及序号的算术运算都必须采用模 $2^k$ 运算。（也就是说，可以把序号空间看作一个大小为 $2^k$ 的环，紧跟在序号 $2^k-1$ 后面的是序号 <span style="border-bottom:1px dotted currentColor" data-gap="295-8">0</span>。）回想一下，`rdt3.0` 使用的是 <span style="border-bottom:1px dotted currentColor" data-gap="295-9">1 比特</span> 的序号，序号的取值范围为 $[0,1]$。本章末尾有几道习题专门探讨序号范围有限会带来哪些影响。我们将在 [第 3.5 节](net-3-5.md) 中看到，TCP 有一个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="295-11">32 位</span> 的序号字段，TCP 序号对字节流中的字节计数，而非对分组计数。

> 中文第 8 版第 161 页　旧版用 k 表示序号字段的比特数，序号范围为 0 至 2ᵏ−1，按模 2ᵏ 运算。最大序号之后回到 0。

<a id="b79"></a>

[图 3.20](net-3-4.md#b81) 和[图 3.21](net-3-4.md#b83) 用扩展 FSM 描述了一种使用 ACK 而不使用 NAK 的 GBN 协议的发送方和接收方。之所以把这种描述称为扩展 FSM，是因为我们添加了 `base` 和 `nextseqnum` 这两个变量（类似于编程语言中的变量），还添加了对这些变量的操作和涉及这些变量的条件动作。注意，扩展 FSM 的规约现在看起来已经有些像用编程语言写成的规约了。\[Bochman 1984\] 对 FSM 技术的其他扩展，以及以编程语言为基础来描述协议的其他技术，都作了出色的综述。

<a id="b81"></a>

![图 3.20 · GBN 发送方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-20-zh.svg)

**状态转移表**

GBN · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 初始 → 等待 | `Λ`<br>`base=1`<br>`nextseqnum=1` |
| 等待（不变） | `rdt_send(data)`<br>`if(nextseqnum<base+N){`<br><code>   sndpkt[nextseqnum]=make_pkt(nextseqnum,data,checksum)</code><br><code>   udt_send(sndpkt[nextseqnum])</code><br><code>   if(base==nextseqnum)</code><br><code>      start_timer</code><br><code>   nextseqnum++</code><br><code>   }</code><br>`else`<br><code>   refuse_data(data)</code> |
| 等待（不变） | `timeout`<br>`start_timer`<br>`udt_send(sndpkt[base])`<br>`udt_send(sndpkt[base+1])`<br>`⋮`<br>`udt_send(sndpkt[nextseqnum-1])` |
| 等待（不变） | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt)`<br>`base=getacknum(rcvpkt)+1`<br>`if(base==nextseqnum)`<br><code>   stop_timer</code><br>`else`<br><code>   start_timer</code> |
| 等待（不变） | `rdt_rcv(rcvpkt) && corrupt(rcvpkt)`<br>`Λ` |

<a id="b80"></a>

[图 3.20](net-3-4.md#b81)： GBN 发送方的扩展 FSM 描述

<a id="b83"></a>

![图 3.21 · GBN 接收方 — 虚线箭头指向初始状态。各转移的横线上方是事件，下方是动作，Λ 表示空动作或空事件。](../../assets/net/drawings/fig-3-21-zh.svg)

**状态转移表**

GBN · 状态转移

| 状态变化 | 事件与动作 |
| --- | --- |
| 等待（不变） | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && hasseqnum(rcvpkt,expectedseqnum)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(expectedseqnum,ACK,checksum)`<br>`udt_send(sndpkt)`<br>`expectedseqnum++` |
| 初始 → 等待 | `Λ`<br>`expectedseqnum=1`<br>`sndpkt=make_pkt(0,ACK,checksum)` |
| 等待（不变） | `default`<br>`udt_send(sndpkt)` |

<a id="b82"></a>

[图 3.21](net-3-4.md#b83)： GBN 接收方的扩展 FSM 描述

<a id="b84"></a>

GBN 发送方必须响应 3 类事件。

<a id="b85"></a>

- 来自上层的调用。上层调用 `rdt_send()` 时，发送方先检查窗口是否已满，也就是说，是否已有 <em>N</em> 个已发出但尚未得到确认的分组。如果窗口未满，就创建并发送一个分组，同时相应地更新变量。如果窗口已满，发送方就直接把数据退回上层，以此含蓄地表明窗口已满。上层大概只能等一会儿再试。在实际实现中，发送方更可能把这些数据缓存起来（但不立即发送），或者采用某种同步机制（如信号量或标志），使上层只有在窗口未满时才能调用 `rdt_send()`。

<a id="b86"></a>

- 收到 ACK。在我们的 GBN 协议中，对序号为 $n$ 的分组的确认被视为累积确认，表示接收方已正确收到序号小于或等于 $n$ 的所有分组。稍后考察 GBN 接收方时，我们还会回到这个问题。

<a id="b87"></a>

- 发生超时。协议的名称“回退 N 步”源自发送方在分组丢失或时延过大时的行为。与停等协议一样，这里仍将使用定时器来处理数据分组或确认分组丢失的情况。一旦超时，发送方就重发先前已经发出但尚未得到确认的所有分组。[图 3.20](net-3-4.md#b81) 中的发送方只使用一个定时器，可以将其看作专门为最早发出但尚未得到确认的分组设置的定时器。如果收到一个 ACK 后仍有其他已发出但尚未得到确认的分组，就重新启动定时器。如果所有已发出的分组都已得到确认，就停止定时器。

<a id="b88"></a>

GBN 接收方的操作也很简单。如果正确收到序号为 $n$ 的分组，且该分组按序到达（即上一次交付给上层的数据来自序号为 $n-1$ 的分组），接收方就发送对分组 $n$ 的 ACK，并将该分组的数据部分交付给上层。在其他所有情况下，接收方都丢弃该分组，并重新发送对最近一个按序收到的分组的 ACK。注意，由于分组是逐个按序交付给上层的，如果分组 $k$ 已经收到并交付，那么序号小于 $k$ 的所有分组也都已交付。因此，对 GBN 而言，使用累积确认是很自然的选择。

> 中文第 8 版第 163 页　旧版以 n 表示正确且按序到达的分组序号。上次交付的是 n−1 号分组，本次对 n 号分组的确认也涵盖此前所有按序收到的分组。

<a id="b89"></a>

在我们的 GBN 协议中，如果一个分组接收无误，但序号大于 `expectedseqnum`，接收方也会丢弃它。例如，如果 GBN 接收方正在等待序号为 $n$ 的分组，此时到达的却是序号为 $n+1$ 的分组，那么 [图 3.21](net-3-4.md#b83) 中的 GBN 接收方会把这个分组丢弃，尽管这个分组中的数据最终仍需要交付给接收端的上层。为什么不先缓存收到的分组 $n+1$ 中的数据（但暂不发送 ACK），等到最终正确收到序号为 $n$ 的分组后，再确认并交付先前缓存的这个分组呢？虽然在接收端缓存分组会增加 GBN 接收方的复杂性，还要占用更多的接收端内存，但在实际中，对于正确收到、序号却大于预期值的数据，确实经常采用这种缓存做法。

> 中文第 8 版第 163 页　旧版举例时，接收方正等候 n 号分组，此时到达的 n+1 号分组即使无误，也会被这个 GBN 接收方丢弃。

<a id="b90"></a>

[图 3.22](net-3-4.md#b92) 展示了窗口大小为四个分组时 GBN 协议的运行过程。受窗口大小的限制，发送方发出分组 <span style="border-bottom:1px dotted currentColor" data-gap="298-7">0</span> 至 <span style="border-bottom:1px dotted currentColor" data-gap="298-8">3</span> 后，必须等到其中一个或多个分组得到确认，才能继续发送。随着 ACK（例如 `ACK0` 和 `ACK1`）陆续到达，每收到一个 ACK，窗口就向前滑动一步，发送方就可以再发送一个新分组（分别为 <span style="border-bottom:1px dotted currentColor" data-gap="298-9">pkt4</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="298-10">pkt5</span>）。在接收方，由于分组 <span style="border-bottom:1px dotted currentColor" data-gap="298-11">2</span> 丢失，分组 <span style="border-bottom:1px dotted currentColor" data-gap="298-12">3</span>、<span style="border-bottom:1px dotted currentColor" data-gap="298-13">4</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="298-14">5</span> 都被判定为失序分组而遭到丢弃。

<a id="b92"></a>

![图 3.22 · 回退 N 步协议的运行过程 — 分组 2 丢失。接收方丢弃失序到达的分组 3、4 和 5，并重复发送 ACK1。分组 2 超时，发送方重传分组 2 至 5。](../../assets/net/drawings/fig-3-22-zh.svg)

<a id="b91"></a>

[图 3.22](net-3-4.md#b92)： 回退 N 步协议的运行过程

<a id="b93"></a>

在结束对 GBN 的讨论之前，值得指出的是，在协议栈中实现这一协议时，其结构很可能与 [图 3.20](net-3-4.md#b81) 中的扩展 FSM 相似。具体实现很可能还会采用一系列过程的形式，每个过程实现响应各种可能事件时所需执行的动作。在这种基于事件的编程中，各个过程或者由协议栈中的其他过程调用，或者由中断触发。在发送方，这些事件包括（1）上层实体调用 `rdt_send()`，（2）定时器中断，以及（3）分组到达时下层调用 `rdt_rcv()`。本章末尾的编程练习将让你有机会在一个模拟的、但接近真实情况的网络环境中动手实现这些例程。

<a id="b94"></a>

我们在 [第 3.5 节](net-3-5.md) 学习 TCP 的可靠数据传输部分时会遇到的技术，GBN 协议几乎全都用到了。这些技术包括序号、累积确认、检验和以及超时重传操作。

<a id="b95"></a>

## 3.4.4 选择重传（SR）

<a id="b96"></a>

使用 GBN 协议，发送方有可能用分组“填满”[图 3.17](net-3-4.md#b62) 中的“流水线”，从而避免我们在停等协议中看到的信道利用率问题。然而，在有些情况下，GBN 本身也会遇到性能问题。特别是当窗口大小和带宽时延积都很大时，流水线中可能同时有许多分组。这样一来，单个分组出错就可能引起 GBN 重传大量分组。其中许多分组如果已被正确接收，只是因为失序到达而暂时缓存在接收方，就根本没有必要重传。随着信道出错概率增大，这些不必要的重传可能会占满整个流水线。回想一下前面口述消息的情景，假如每次听不清一个词，都得把它周围的 <span style="border-bottom:1px dotted currentColor" data-gap="300-1">1,000</span> 个词重新说一遍（例如，窗口大小为 <span style="border-bottom:1px dotted currentColor" data-gap="300-2">1,000</span> 个词），那么一遍遍重复这么多词，口述的进度就会慢下来。

<a id="b97"></a>

顾名思义，选择重传协议让发送方只重传接收方未能正确收到的分组（即丢失或受损的分组），从而避免不必要的重传。这种按需逐个重传的做法，要求接收方逐个确认正确收到的分组。这里仍然使用大小为 <span style="border-bottom:1px dotted currentColor" data-gap="300-3"><em>N</em></span> 的窗口来限制流水线中已发送而尚未得到确认的分组数量。不过，与 GBN 不同的是，发送方可能已经收到了窗口中部分分组的 ACK。[图 3.23](net-3-4.md#b99) 展示了从 SR 发送方角度看到的序号空间。[图 3.24](net-3-4.md#b101) 详细列出了 SR 发送方执行的各种动作。

<a id="b99"></a>

![图 3.23 · 选择重传的发送窗口和接收窗口 — 两个窗口的大小都是 N。虚线对应接收窗口的起点。接收方仍在等待这个分组，后续三个分组已缓存并确认。](../../assets/net/drawings/fig-3-23-zh.svg)

<a id="b98"></a>

[图 3.23](net-3-4.md#b99)： 从选择重传（SR）发送方和接收方角度看到的序号空间

<a id="b100"></a>

[图 3.24](net-3-4.md#b101)： SR 发送方的事件和动作

<a id="b101"></a>

1\. 收到上层数据。收到来自上层的数据时，SR 发送方检查可供该分组使用的下一个序号。如果序号落在发送窗口内，就将数据封装成分组并发送。否则，与 GBN 一样，先缓存这些数据，或将其退回上层，留待以后发送。

<a id="b102"></a>

2\. 超时。这里仍用定时器来应对分组丢失。不过，现在每个分组都必须有自己的逻辑定时器，因为超时时只会重传一个分组。可以用一个硬件定时器模拟多个逻辑定时器的运行 \[Varghese 1997\]。

<a id="b103"></a>

3\. 收到 ACK。收到 ACK 时，如果相应分组在窗口内，SR 发送方就把该分组标记为已被接收。如果该分组的序号等于 `send_base`，就将窗口基序号向前移到尚未得到确认的分组中的最小序号。若窗口移动后有尚未发送的分组的序号落入窗口内，就发送这些分组。

<a id="b104"></a>

对于正确收到的分组，无论是否按序到达，SR 接收方都会予以确认。失序到达的分组会被缓冲起来，直到缺失的分组（即序号较小的分组）全部收到为止，这时就可以把一批分组按序交付给上层。[图 3.25](net-3-4.md#b106) 逐项列出了 SR 接收方执行的各种动作。[图 3.26](net-3-4.md#b110) 给出了发生丢包时 SR 运行的一个例子。注意，在 [图 3.26](net-3-4.md#b110) 中，接收方先把分组 <span style="border-bottom:1px dotted currentColor" data-gap="301-1">3</span>、<span style="border-bottom:1px dotted currentColor" data-gap="301-2">4</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="301-3">5</span> 缓冲起来，等到分组 <span style="border-bottom:1px dotted currentColor" data-gap="301-5">2</span> 终于到达时，再把它们和分组 <span style="border-bottom:1px dotted currentColor" data-gap="301-4">2</span> 一起交付给上层。

<a id="b105"></a>

[图 3.25](net-3-4.md#b106)： SR 接收方的事件和动作

<a id="b106"></a>

1\. 正确收到序号在 `[rcv_base, rcv_base+N-1]` 内的分组。在这种情况下，收到的分组落在接收窗口内，接收方向发送方回送一个选择确认分组。如果以前没有收到过该分组，就将其缓存。如果这个分组的序号等于接收窗口的基序号（[图 3.22](net-3-4.md#b92) 中的 `rcv_base`），就把这个分组以及先前缓存的、与它序号连续的所有分组（从 `rcv_base` 开始）交付给上层。随后，接收窗口向前移动，移动的格数等于交付给上层的分组数。以 [图 3.26](net-3-4.md#b110) 为例，收到序号为 `rcv_base=2` 的分组时，就可以将它和分组 3、4、5 一起交付给上层。

<a id="b107"></a>

2\. 正确收到序号在 `[rcv_base-N, rcv_base-1]` 内的分组。这时，即使接收方以前已确认过该分组，也必须生成一个 ACK。

<a id="b108"></a>

3\. 其他情况。忽略该分组。

<a id="b110"></a>

![图 3.26 · 选择重传协议的运行过程 — 阴影表示大小为 4 的窗口。分组 2 丢失后，接收方缓存并确认分组 3、4 和 5。发送方只重传分组 2，接收方随后按序交付分组 2 至 5。](../../assets/net/drawings/fig-3-26-zh.svg)

<a id="b109"></a>

[图 3.26](net-3-4.md#b110)： SR 的运行过程

<a id="b111"></a>

特别要注意，在 [图 3.25](net-3-4.md#b106) 的第 2 步中，对于某些序号小于当前窗口基序号、已经收到过的分组，接收方会再次确认，而不会置之不理。你应当仔细想一想，确信再次确认的确有必要。例如，考虑 [图 3.23](net-3-4.md#b99) 所示的发送方和接收方序号空间。如果从接收方到发送方的途中没有针对分组 `send_base` 的 ACK，发送方最终就会重传分组 `send_base`，尽管接收方显然已经收到过这个分组（这是我们清楚，发送方可不清楚！）。如果接收方不确认这个分组，发送方的窗口就永远无法向前移动！这个例子说明了 SR 协议（以及许多其他协议）的一个重要特点。对于哪些分组已经正确收到、哪些还没有，发送方与接收方的认识并不总是一致。对 SR 协议而言，这意味着发送窗口和接收窗口并不总是重合的。

<a id="b112"></a>

在结束对可靠数据传输协议的讨论之前，我们再考虑一下底层信道模型中尚未讨论的一个假设。回想一下，我们一直假设分组在发送方和接收方之间的信道内不会发生乱序。当发送方和接收方通过一根物理导线连接时，这通常是个合理的假设。然而，当连接两者的“信道”是一个网络时，分组就可能发生乱序。一种表现是，即使发送方和接收方的窗口都不包含 $x$，序号或确认号为 $x$ 的分组的旧副本仍可能出现。存在分组乱序时，可以认为信道实际上把分组缓冲起来了，随时可能在未来的某一时刻自行放出这些分组。由于序号可能重复使用，必须小心防范这样的重复分组。实践中的做法是，在发送方“确信”先前发送的所有序号为 $x$ 的分组都已不在网络中之前，确保不重复使用这个序号。为此，我们假设分组在网络中的“存活”时间不会超过某个固定的最大值。 面向高速网络的 TCP 扩展假定分组的最长生存时间约为三分钟 \[RFC 7323\]。\[Sunshine 1978\] 介绍了一种使用序号的方法，可以完全避免乱序引发的问题。
