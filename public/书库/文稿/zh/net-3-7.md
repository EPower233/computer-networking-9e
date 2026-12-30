# 3.7 TCP 拥塞控制

原版第 353–375 页 · [English](../en/net-3-7.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-3-7.html)

参校 · 中文第 8 版第 192 页 · 3.7 TCP 拥塞控制

<a id="b0"></a>

本节我们回到 TCP 的研究。如 [第 3.5 节](net-3-5.md) 所述，TCP 在运行于不同主机上的两个进程之间提供可靠的传输服务。TCP 的另一个关键组成部分是拥塞控制机制。如上一节所述，由于 IP 层没有向端系统明确反馈网络拥塞状况，因此我们所谓的“经典”TCP，即 \[RFC 2581; RFC 5681\] 中标准化的 TCP 版本，采用的是端到端拥塞控制，而非网络辅助的拥塞控制。我们先在 [第 3.7.1 节](net-3-7.md#b1) 中深入介绍这一“经典”版本的 TCP。接着，在 [第 3.7.2 节](net-3-7.md#b37) 中考察一些较新的 TCP 变体，它们实现端到端拥塞控制的方式与经典 TCP 不同。在 [第 3.7.3 节](net-3-7.md#b69) 中，我们将研究一种利用网络层提供的显式拥塞指示的 TCP 版本。随后在 [第 3.7.4 节](net-3-7.md#b77) 中，我们将讨论当多个传输层数据流必须共享一条拥塞链路时，如何保证它们之间的公平性这一难题。

<a id="b1"></a>

## 3.7.1 经典的端到端 TCP 拥塞控制

<a id="b2"></a>

TCP 采取的办法是让每个发送方根据自己感知到的网络拥塞状况，限制其向连接中注入流量的速率。如果 TCP 发送方感到自己与目的地之间的路径上几乎没有拥塞，就提高发送速率。如果感到路径上存在拥塞，就降低发送速率。不过，这种方法引出了 3 个问题。第一，TCP 发送方如何限制自己向连接中注入流量的速率？第二，TCP 发送方如何感知自己与目的地之间的路径上存在拥塞？第三，发送方应该使用什么算法，根据感知到的端到端拥塞状况改变发送速率？

<a id="b3"></a>

如今，因特网上使用的 TCP 拥塞控制有许多不同的变体。\[Ware 2024\] 报告了在排名前 <span data-gap="354-1">[…]</span> 的网站上观察到的 12 种最常用的 TCP 拥塞控制变体的使用情况。本节将介绍其中 4 种 TCP 拥塞控制算法，即“经典”TCP、TCP Vegas、CUBIC TCP 和 BBR，看看它们如何以不同的方式回答上面 3 个问题，以及为什么各自采用这样的方式。

<a id="b4"></a>

我们从“经典”TCP 入手研究 TCP 拥塞控制，看看 TCP 发送方如何限制自己向连接中注入流量的速率。在 [第 3.5 节](net-3-5.md) 中，我们看到 TCP 连接的每一端都包含一个接收缓冲区、一个发送缓冲区和若干变量（`LastByteRead`、`rwnd` 等）。运行在发送方的 TCP 拥塞控制机制还要跟踪另一个变量，即拥塞窗口。拥塞窗口记作 `cwnd`，它对 TCP 发送方能够向网络注入流量的速率施加了限制。具体来说，发送方已发出但尚未得到确认的数据量，不得超过 `cwnd` 和 `rwnd` 中的较小值，即

<a id="b5"></a>

$$
\mathrm{LastByteSent}-\mathrm{LastByteAcked}\le\min\{\mathrm{cwnd},\mathrm{rwnd}\}
$$

<a id="b6"></a>

为了集中讨论拥塞控制（暂不考虑流量控制），从现在起我们假定 TCP 接收缓冲区足够大，可以忽略接收窗口的限制。因此，发送方尚未得到确认的数据量只受限于 `cwnd`。我们还假定发送方始终有数据可发，即拥塞窗口中的所有报文段都会发出。

<a id="b7"></a>

上述约束限制了发送方尚未得到确认的数据量，从而间接限制了发送方的发送速率。为理解这一点，考虑一条丢包和分组传输时延都可忽略的连接。粗略地说，在每个 RTT 开始时，这一约束允许发送方向连接中发送 `cwnd` 字节的数据。到这个 RTT 结束时，发送方收到对这些数据的确认。因此，发送方的发送速率约为每秒 cwnd/RTT 字节。于是，发送方通过调整 `cwnd` 的值，就能调整自己向连接发送数据的速率。

<a id="b8"></a>

接下来考虑经典 TCP 的发送方如何感知自己与目的地之间的路径上存在拥塞。我们把 TCP 发送方发生超时或收到接收方发来的 3 个重复 ACK 定义为一次“丢包事件”。（回想一下，我们在 [第 3.5.4 节](net-3-5.md#b69) 中讨论了 [图 3.32](net-3-5.md#b76) 中的超时事件，随后又对协议作了修改，加入了收到 3 个重复 ACK 时进行快速重传的机制。）当拥塞过于严重时，路径上有一台或多台路由器的缓冲区会溢出，导致数据报（其中包含一个 TCP 报文段）被丢弃。数据报被丢弃又会引起发送方发生一次丢包事件，即超时或收到 3 个重复 ACK。发送方据此判断，从发送方到接收方的路径上出现了拥塞。需要指出，经典 TCP 通过丢包事件推断拥塞，而我们将要研究的其他 TCP 拥塞控制变体，还会使用其他可测量的事件（如 RTT 的变化）作为拥塞指示。

<a id="b9"></a>

考察过经典 TCP 如何检测拥塞后，我们再来看看比较乐观的情形，即网络中没有拥塞，也就是说，没有发生丢包事件。这时，TCP 发送方会陆续收到对先前尚未得到确认的报文段的确认。我们将看到，经典 TCP 把这些确认的到达看作一切正常的信号，说明送入网络的报文段正顺利交付到目的地，于是利用这些确认来增大拥塞窗口（从而提高发送速率）。注意，如果确认到达得比较慢（例如，端到端路径的时延很大，或其中有一条低带宽链路），那么拥塞窗口也会增长得比较慢。反过来，如果确认到达得快，拥塞窗口也会增长得更快。由于 TCP 利用确认来触发拥塞窗口的增长（即以确认作为时钟信号），因此称 TCP 具有自时钟特性。

<a id="b10"></a>

有了通过调整 `cwnd` 的值来控制发送速率的机制之后，仍然有一个关键问题。单个 TCP 发送方应当怎样确定自己应以多快的速率发送数据？如果所有 TCP 发送方合计的发送速率过高，就可能造成网络拥塞，进而导致我们在 [图 3.46](net-3-6.md#b29) 中看到的那种拥塞崩溃。事实上，我们马上要学习的经典 TCP 拥塞控制算法，正是为了应对早期版本 TCP 运行时观察到的因特网拥塞崩溃现象而开发的 \[Jacobson 1988\]。然而，如果 TCP 发送方过于谨慎，发得太慢，就可能不能充分利用网络带宽。换言之，TCP 发送方本来可以用更高的速率发送数据而不造成网络拥塞。那么，TCP 发送方应如何确定各自的发送速率，才能既不使网络拥塞，又能用足所有可用带宽呢？各个 TCP 发送方之间有明确的协调机制吗？还是存在某种分布式方法，让 TCP 发送方仅凭本地信息就能设定各自的发送速率？经典 TCP 依据下面几条指导原则来回答这些问题。

<a id="b11"></a>

- 报文段丢失意味着存在拥塞，因此丢失报文段时应当降低 TCP 发送方的速率。回想 [第 3.5.4 节](net-3-5.md#b69) 中的讨论，超时或收到对某个报文段的 4 次确认（一个最初的 ACK 加上随后 3 个重复 ACK），会被解读为隐含的“丢包事件”指示。重复确认的情形意味着被确认 4 次的报文段之后紧接着的那个报文段已经丢失，因而触发对丢失报文段的重传。从拥塞控制的角度来看，问题在于，TCP 发送方应当如何响应据此推断出的丢包事件，缩小拥塞窗口，进而降低发送速率。

<a id="b12"></a>

- 报文段得到确认，表明网络正在将发送方的报文段交付给接收方。因此，当一个先前尚未得到确认的报文段收到 ACK 时，发送方可以提高发送速率。确认的到达被看作一切正常的隐含信号，说明报文段正顺利地从发送方交付给接收方，因而网络并未发生拥塞。于是，拥塞窗口可以增大。

<a id="b13"></a>

- 带宽探测。既然 ACK 表示从源到目的地的路径上没有拥塞，而丢包事件表示路径已经拥塞，那么 TCP 调整发送速率的策略就是，每当 ACK 到达就提高发送速率，直到发生丢包事件，再降低发送速率。这样，TCP 发送方通过提高发送速率来探测拥塞开始出现时的速率，从这个速率回退一些，随后再次开始探测，看看开始出现拥塞的速率是否发生了变化。TCP 发送方的行为或许就像一个孩子，不断讨要（也不断得到）更多好吃的，直到终于有人说“不行！”，这才收敛一点，但没过多久又开始要了。请注意，网络并没有显式地发出拥塞状态信号，ACK 和丢包事件起着隐式信号的作用。每个 TCP 发送方都根据本地信息采取行动，与其他 TCP 发送方异步运行。

<a id="b14"></a>

对 TCP 拥塞控制有了总体了解之后，我们就可以考察著名的 TCP 拥塞控制算法的细节了。我们将这种算法称为“经典”TCP，它最早由 \[Jacobson 1988\] 提出，后由 \[RFC 5681\] 标准化。该算法包含 3 个主要部分，即（1）慢启动，（2）拥塞避免，以及（3）快速恢复。慢启动和拥塞避免都是 TCP 必须具备的组成部分，两者的区别在于，收到 ACK 后增大 cwnd 的方式不同。我们很快就会看到，虽然名字里有个“慢”字，慢启动增大 `cwnd` 的速度却比拥塞避免快得多！对于 TCP 发送方，快速恢复是建议采用的机制，并无强制要求。

<a id="b15"></a>

### 慢启动

<a id="b16"></a>

一条 TCP 连接开始时，`cwnd` 通常初始化为一个很小的值 <span style="border-bottom:1px dotted currentColor" data-gap="357-1">1</span> MSS \[RFC 3390\]，因而初始发送速率大约为 MSS/RTT。例如，若 $\mathrm{MSS}=500$ 字节且 $\mathrm{RTT}=200\,\mathrm{ms}$，初始发送速率就只有约 <span style="border-bottom:1px dotted currentColor" data-gap="357-4">20 kbps</span>。由于 TCP 发送方可用的带宽可能远大于 MSS/RTT，发送方希望尽快探明有多少带宽可用。于是，在慢启动状态下，cwnd 的值从 <span style="border-bottom:1px dotted currentColor" data-gap="358-1">1</span> MSS 开始，每当一个已发送的报文段首次得到确认，就增加 <span style="border-bottom:1px dotted currentColor" data-gap="358-2">1</span> MSS。在 [图 3.49](net-3-7.md#b18) 的例子中，TCP 把第一个报文段送入网络，等待确认。确认到达后，TCP 发送方把拥塞窗口增大一个 MSS，发出两个最大长度的报文段。随后，这两个报文段也得到确认。每确认一个报文段，发送方就把拥塞窗口增大 <span style="border-bottom:1px dotted currentColor" data-gap="358-3">1</span> MSS，这样拥塞窗口就达到 <span style="border-bottom:1px dotted currentColor" data-gap="358-4">4</span> MSS，依此类推。这个过程使发送速率每经过一个 RTT 就翻一番。可见，在慢启动阶段，TCP 发送速率虽然起步慢，增长起来却是指数级的。

> 中文第 8 版第 194 页　旧版在初始窗口为 1 MSS 的例子中，取 MSS 为 500 字节，RTT 为 200 毫秒，初始发送速率约为 20 kbps。

<a id="b18"></a>

![图 3.49 · TCP 慢启动 — 主机 A 先发送 1 个报文段，收到确认后发送 2 个，接着发送 4 个。首轮发送和确认用时一个 RTT。](../../assets/net/drawings/fig-3-49-zh.svg)

<a id="b17"></a>

[图 3.49](net-3-7.md#b18)： TCP 慢启动

<a id="b19"></a>

可是，这种指数增长应在什么时候结束呢？慢启动对此给出了几种答案。首先，如果超时表明出现了丢包事件（即发生拥塞），TCP 发送方就把 `cwnd` 的值设为 <span style="border-bottom:1px dotted currentColor" data-gap="358-5">1</span>，重新开始慢启动过程。同时，它还把另一个状态变量 `ssthresh`（“慢启动门限”的缩写）的值设为 `cwnd/2`，即检测到拥塞时拥塞窗口值的一半。结束慢启动的第二种方式与 `ssthresh` 的值直接相关。由于 `ssthresh` 是上一次检测到拥塞时 `cwnd` 值的一半，如果 `cwnd` 的值已经达到或超过 ssthresh 还继续让它翻倍，可能就有些冒失了。因此，当 `cwnd` 的值等于 `ssthresh` 时，慢启动结束，TCP 转入拥塞避免模式。我们将看到，在拥塞避免模式下，TCP 增大 `cwnd` 时会更加谨慎。慢启动算法可以追溯到 \[Jacobson 1988\]，\[Jain 1986\] 也曾独立提出与慢启动类似的方法。

<a id="b20"></a>

### 拥塞避免

<a id="b21"></a>

刚进入拥塞避免状态时，`cwnd` 的值大约为上次发生拥塞时的一半，拥塞可能很快就会再次出现！因此，TCP 采取了更加保守的做法，不再每经过一个 RTT 就把 `cwnd` 的值翻倍，而是每个 RTT 只把 `cwnd` 的值增加一个 MSS \[RFC 5681\]。实现这一点有几种办法。一种常见的做法是，每当有新的确认到达时，TCP 发送方就把 cwnd 增加 MSS/cwnd 字节。例如，如果 MSS 为 <span style="border-bottom:1px dotted currentColor" data-gap="359-1">1,460 字节</span>，`cwnd` 为 <span style="border-bottom:1px dotted currentColor" data-gap="359-2">14,600 字节</span>，那么一个 RTT 内会发送 <span style="border-bottom:1px dotted currentColor" data-gap="359-3">10</span> 个报文段。每到达一个 ACK（假设每个报文段对应一个 ACK），拥塞窗口就增大 $1/10$ MSS，因此当全部 <span style="border-bottom:1px dotted currentColor" data-gap="359-5">10</span> 个 ACK 报文段都收到时，拥塞窗口就增大了一个 MSS。

> 中文第 8 版第 196 页　旧版把每个新确认对应的窗口增量写成 MSS × (MSS/cwnd) 字节，例中 MSS 为 1,460 字节，cwnd 为 14,600 字节，每次约增加 1/10 MSS。第 9 版此处写作 MSS/cwnd 字节，两版的单位换算有差异。

<a id="b22"></a>

可是，如果在拥塞避免期间（根据超时或收到三个重复 ACK）推断出发生了丢包，会怎样呢？在拥塞避免期间发生超时时，TCP 的拥塞避免算法采取的动作与慢启动时相同，即把 `cwnd` 的值设为 <span style="border-bottom:1px dotted currentColor" data-gap="359-6">1</span> MSS，把 `ssthresh` 的值更新为丢包事件发生时 `cwnd` 值的一半。如果是根据收到三个重复 ACK 这一事件推断出发生了丢包，我们就知道网络仍在把某些报文段从发送方交付到接收方（收到重复 ACK 就说明了这一点）。因此，经典 TCP 对这类丢包事件的反应比对超时所表明的丢包要温和一些。TCP 将 `cwnd` 的值减半（考虑到收到了三个重复 ACK，再额外加上 <span style="border-bottom:1px dotted currentColor" data-gap="359-7">3</span> MSS），并把 `ssthresh` 的值设为收到三个重复 ACK 时 `cwnd` 值的一半。

<a id="b23"></a>

如果 TCP 实现了可选的快速恢复功能，它调整 `cwnd` 值的方式就会与拥塞避免时略有不同。具体来说，每收到一个针对缺失报文段的重复 ACK，就将 `cwnd` 增加 <span style="border-bottom:1px dotted currentColor" data-gap="360-1">1</span> MSS。一旦收到确认新数据的 ACK，或是发生超时，TCP 就分别返回慢启动阶段或拥塞避免阶段。本书早期版本更详细地讨论了快速恢复，还给出了经典 TCP 的详细 FSM 描述。这些存档资料可在出版社网站或作者网站（https://gaia.cs.umass.edu/kurose\_ross）查阅。

> 校注　本句用 respectively 配对两类事件和两个阶段，顺序与后文不一致。第 362 页明确提到超时后进入慢启动。阅读时请留意这一差异。

<a id="b24"></a>

TCP 最早的版本之一称为 TCP Tahoe。无论是超时还是收到三个重复 ACK 表明出现了丢包事件，它总是把拥塞窗口减至 <span style="border-bottom:1px dotted currentColor" data-gap="360-2">1</span> MSS，进入慢启动阶段。下一个 TCP 拥塞控制版本 TCP Reno 做出了改变，对三个重复 ACK 所表明的拥塞采取了较为温和的应对方式，即把 cwnd 的值减半（再加三）。

<a id="b25"></a>

[图 3.50](net-3-7.md#b27) 展示了 Reno 和 Tahoe 两个版本的 TCP 拥塞窗口的演变过程。在这幅图中，门限的初始值为 <span style="border-bottom:1px dotted currentColor" data-gap="360-3">8</span> MSS。前八轮传输中，Tahoe 和 Reno 的动作完全相同。在慢启动期间，拥塞窗口呈指数增长，在第 4 轮传输时达到门限。随后，拥塞窗口线性增长，直到第 <span style="border-bottom:1px dotted currentColor" data-gap="360-4">8</span> 轮传输刚结束就发生了三个重复 ACK 事件。注意，发生这次丢包事件时，拥塞窗口为 <span style="border-bottom:1px dotted currentColor" data-gap="360-5">12</span> MSS。此时，`ssthresh` 的值被设为 $0.5$ $\times\mathrm{cwnd}$ $=6\,\mathrm{MSS}$。采用 TCP Reno 时，拥塞窗口被设为 $\mathrm{cwnd}$ $=9\,\mathrm{MSS}$，随后线性增长。采用 TCP Tahoe 时，拥塞窗口被设为 <span style="border-bottom:1px dotted currentColor" data-gap="360-11">1</span> MSS，随后呈指数增长，直到达到 `ssthresh` 的值，才转为线性增长。

> 中文第 8 版第 197 页　旧版例中，出现三个重复 ACK 时窗口为 12 MSS，门限降至 6 MSS。Reno 在快速恢复时将窗口设为 9 MSS，Tahoe 则从 1 MSS 重新开始。

<a id="b27"></a>

![图 3.50 · TCP 拥塞窗口的演变（Tahoe 和 Reno） — 横轴为传输轮次，纵轴为拥塞窗口。蓝色实线表示 Tahoe，绿色点线表示 Reno，红色虚线标出 ssthresh。](../../assets/net/drawings/fig-3-50-zh.svg)

<a id="b26"></a>

[图 3.50](net-3-7.md#b27)： TCP 拥塞窗口的演变（Tahoe 和 Reno）

<a id="b28"></a>

### 回顾 TCP 拥塞控制

<a id="b29"></a>

深入了解了慢启动、拥塞避免和快速恢复的细节后，现在值得退一步看看全貌。如果忽略连接开始时最初的慢启动阶段，并假设丢包都是由三个重复 ACK 而非超时表明的，那么 TCP 的拥塞控制过程就是每经过一个 RTT 将 `cwnd` 线性增加（加性增）一个 MSS，发生三个重复 ACK 事件时再将 `cwnd` 减半（乘性减）。正因如此，TCP 拥塞控制常被称为加性增、乘性减（AIMD）式拥塞控制。AIMD 拥塞控制产生了 [图 3.51](net-3-7.md#b31) 所示的“锯齿状”变化，这也很好地说明了我们先前对 TCP“探测”带宽的直观认识。TCP 线性增大拥塞窗口（从而提高传输速率），直到发生三个重复 ACK 事件。然后，它把拥塞窗口减半，接着又开始线性增大窗口，探测是否还有额外的可用带宽。TCP 的 AIMD 算法凝聚了大量工程实践经验，也建立在对实际运行的网络进行大量拥塞控制实验的基础之上。 颇为惊人的是，TCP 研发和部署十年之后，理论分析表明，TCP 的拥塞控制算法实际上起到了一种分布式异步优化算法的作用，能够同时优化用户性能和网络性能的多个重要方面 \[Kelly 1998\]！从那以后，人们又发展出内容丰富的拥塞控制理论 \[Srikant 2012\]。

<a id="b31"></a>

![图 3.51 · 加性增、乘性减 — 拥塞窗口线性增长，发生丢包时降至约一半。](../../assets/net/drawings/fig-3-51-zh.svg)

<a id="b30"></a>

[图 3.51](net-3-7.md#b31)： 加性增、乘性减（AIMD）拥塞控制

<a id="b32"></a>

### 从宏观上描述 TCP Reno 的吞吐量

<a id="b33"></a>

看到 TCP Reno 的锯齿状变化后，很自然就会想到，一条长期存在的 TCP Reno 连接的平均吞吐量（即平均速率）可能是多少呢？在这项分析中，我们忽略超时事件之后出现的慢启动阶段。（这些阶段通常很短，因为发送方以指数级的速度增长，很快就能结束这个阶段。）在某个往返时间间隔内，TCP 发送数据的速率取决于拥塞窗口和当前的 RTT。当窗口大小为 $w$ 字节、当前往返时间为 RTT 秒时，TCP 的传输速率大约为 $w/\mathrm{RTT}$。随后，TCP 每个 RTT 将 $w$ 增加 <span style="border-bottom:1px dotted currentColor" data-gap="362-4">1</span> MSS，探测是否还有额外的可用带宽，直到发生丢包事件。用 $W$ 表示发生丢包事件时 $w$ 的值。假设在连接持续期间 RTT 和 $W$ 大致保持不变，那么 TCP 传输速率的变化范围就是从 $W/(2\times\mathrm{RTT})$ 到 $W/\mathrm{RTT}$。

> 中文第 8 版第 199 页　旧版用 w 表示当前窗口的字节数，用 W 表示检测到丢包时的窗口大小。假定 W 和 RTT 基本不变，发送速率在 W/(2 × RTT) 与 W/RTT 之间变化。

<a id="b34"></a>

由这些假设可以得到一个高度简化的宏观模型，用来描述 TCP 的稳态行为。当速率增至 $W/\mathrm{RTT}$ 时，网络丢弃这条连接的一个分组。随后速率减半，再每经过一个 RTT 就增加 $\mathrm{MSS}/\mathrm{RTT}$，直到重新达到 $W/\mathrm{RTT}$。这个过程周而复始。由于 TCP 的吞吐量（即速率）在两个极值之间线性增长，所以有

> 中文第 8 版第 199 页　在旧版的简化稳态模型中，发送速率减半后，每经过一个 RTT 就增加 MSS/RTT。由两个端点速率取平均，得到平均吞吐量约为 0.75 × W/RTT。

<a id="b35"></a>

$$
\text{平均吞吐量}=\frac{0.75\times W}{\mathrm{RTT}}
$$

<a id="b36"></a>

利用这个高度理想化的 TCP 稳态动态模型，我们还能推导出一个有趣的表达式，把一条连接的丢包率和可用带宽联系起来 \[Mathis 1997\]。课后习题给出了这一推导的思路。\[Padhye 2000\] 提供了一个更精细的模型，实证研究发现它与测量数据相符。

<a id="b37"></a>

## 3.7.2 近年来的端到端 TCP 拥塞控制算法

<a id="b38"></a>

过去 25 年间，人们开发并部署了许多新的端到端 TCP 拥塞控制算法。事实上，最近针对最受欢迎的前 <span data-gap="363-1">[…]</span> 个网站 \[Durumeric 2025\] 所用拥塞控制算法的测量研究 \[Ware 2024\] 表明，上一节学习的“经典”TCP 拥塞控制算法在很大程度上已被本节要学习的新型 TCP 拥塞控制算法所取代（尤其是 BBR，以及在它之前的 TCP CUBIC）。我们将看到，有些新方法只对经典 TCP 把丢包视为拥塞迹象的做法略加改动，另一些则采用了截然不同的思路。

<a id="b39"></a>

### TCP CUBIC——改进加性增机制

<a id="b40"></a>

看到 TCP Reno 采用加性增、乘性减的拥塞控制方法，人们很自然会想，要“探测”一个刚好低于触发丢包门限的分组发送速率，这种办法是最好的吗？事实上，先把发送速率减半（甚至像 TCP Tahoe 那样，直接降到每个 RTT 一个分组），然后再慢慢提高，或许过于谨慎了。如果发生丢包的那条拥塞链路的状态没有太大变化，那么较好的办法也许是先迅速提高发送速率，使其接近丢包前的发送速率，再开始谨慎地探测带宽。这一见解正是 TCP 的一个版本 TCP CUBIC \[Ha 2008; RFC 8312\] 及其前身 BIC \[Xu 2004\] 的核心思想。

<a id="b41"></a>

TCP CUBIC 与 TCP Reno 只有细微差别。同样，只有在收到 ACK 时才增大拥塞窗口。CUBIC 只对拥塞避免阶段做了以下改动。

<a id="b42"></a>

- 设 <span style="border-bottom:1px dotted currentColor" data-gap="364-1"><em>W</em><sub>max</sub></span> 为 TCP 上一次检测到丢包时的拥塞窗口大小，并假定此后没有丢包，用 $K$ 表示将来 TCP CUBIC 的窗口大小再次达到 <span style="border-bottom:1px dotted currentColor" data-gap="364-3"><em>W</em><sub>max</sub></span> 的时刻。$K$ 的值由 CUBIC 的几个可调参数决定，也就是说，这些参数决定了协议的拥塞窗口多快能达到 <span style="border-bottom:1px dotted currentColor" data-gap="364-5"><em>W</em><sub>max</sub></span>。

> 中文第 8 版第 198 页　旧版把当前时刻记为 t，把不再丢包时窗口重新达到 W\_max 的时刻记为 K。t 越接近 K，窗口增长越慢，越过 K 并逐渐远离后增长又加快。

<a id="b43"></a>

- CUBIC TCP 按照当前时刻 $t$ 与 $K$ 之差的三次方来增大拥塞窗口。因此，当 $t$ 离 $K$ 较远时，拥塞窗口的增幅远大于 $t$ 接近 $K$ 时的增幅。也就是说，CUBIC 先快速提高 TCP 的发送速率，使之接近丢包前的速率 <span style="border-bottom:1px dotted currentColor" data-gap="364-12"><em>W</em><sub>max</sub></span>，然后才在接近 <span style="border-bottom:1px dotted currentColor" data-gap="364-13"><em>W</em><sub>max</sub></span> 的过程中谨慎地探测带宽。

<a id="b44"></a>

- 当 $t$ 大于 $K$ 时，根据三次方规则，如果 $t$ 仍然接近 $K$，CUBIC 的拥塞窗口增幅就很小（如果引起丢包的链路的拥塞程度没有太大变化，这样做很有好处）。但随着 $t$ 超出 $K$ 越来越多，窗口就会迅速增大（如果引起丢包的链路的拥塞程度发生了显著变化，这样做能让 CUBIC 更快地找到新的工作点）。

<a id="b45"></a>

[图 3.52](net-3-7.md#b47) 改编自 \[Huston 2017\]，比较了 TCP Reno 和 TCP CUBIC 按照这些规则运行时的理想化性能。可以看到，慢启动阶段在 <span style="border-bottom:1px dotted currentColor" data-gap="364-20"><em>t</em><sub>0</sub></span> 结束。此后，当 <span style="border-bottom:1px dotted currentColor" data-gap="364-21"><em>t</em><sub>1</sub></span>、<span style="border-bottom:1px dotted currentColor" data-gap="364-22"><em>t</em><sub>2</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="364-23"><em>t</em><sub>3</sub></span> 时刻因拥塞而发生丢包时，CUBIC 都会更快地回升到接近 <span style="border-bottom:1px dotted currentColor" data-gap="364-24"><em>W</em><sub>max</sub></span> 的水平（因而获得比 TCP Reno 更高的总体吞吐量）。从图中我们可以直观地看到，TCP CUBIC 如何力图让数据流尽可能长时间地保持在略低于拥塞阈值（发送方并不知道该阈值）的水平上。注意，在 <span style="border-bottom:1px dotted currentColor" data-gap="365-1"><em>t</em><sub>4</sub></span> 时刻，拥塞程度似乎已明显降低，使 TCP Reno 和 TCP CUBIC 都能达到高于 $W_{\max}$ 的发送速率。

<a id="b47"></a>

![图 3.52 · TCP Reno 和 TCP CUBIC 在拥塞避免阶段的发送速率 — 慢启动在 t₀ 结束。丢包后，CUBIC 比 Reno 更快地接近原先的最大发送速率。到 t₄，两个算法的发送速率都能超过原来的最大值。](../../assets/net/drawings/fig-3-52-zh.svg)

<a id="b46"></a>

[图 3.52](net-3-7.md#b47)： TCP 拥塞避免阶段的发送速率：TCP Reno 和 TCP CUBIC

<a id="b48"></a>

TCP CUBIC 起初得到了广泛部署。<span style="border-bottom:1px dotted currentColor" data-gap="365-2">2000</span> 前后对热门 Web 服务器的测量表明，当时几乎所有服务器都在运行经典 TCP \[Padhye 2001\]。到 2014 年，对最热门的 <span style="border-bottom:1px dotted currentColor" data-gap="365-3">5000</span> 台 Web 服务器的测量显示，其中近 <span style="border-bottom:1px dotted currentColor" data-gap="365-4">50%</span> 已经运行某个版本的 TCP CUBIC \[Yang 2014\]。CUBIC 也曾是 Linux 操作系统默认使用的 TCP 版本。不过，到 2024 年，BBR 的使用量已远远超过 CUBIC，甚至远远超过了所有其他 TCP 拥塞控制变体的使用量之和 \[Ware 2024\]！

<a id="b49"></a>

### TCP Vegas——基于时延的拥塞控制

<a id="b50"></a>

经典 TCP、CUBIC 和许多其他 TCP 变体都以报文段丢失作为拥塞的标志，而报文段丢失是根据 TCP 超时事件或收到 3 个重复 ACK 的事件推断出来的。TCP Vegas \[Brakmo 1995\] 是一种端到端的拥塞控制方法，它利用测得的 RTT 主动检测拥塞的出现，力求在丢包之前就发现拥塞。

<a id="b51"></a>

在 TCP Vegas 中，发送方对所有得到确认的分组都测量从源到目的地的路径的 RTT。设 $\mathrm{RTT}_{\min}$ 为发送方这些测量值中的最小值，它出现在路径没有拥塞、分组经历的排队时延最小时。如果 TCP Vegas 的拥塞窗口大小为 `cwnd`，那么无拥塞时的吞吐量就是 cwnd/$\mathrm{RTT}_{\min}$。TCP Vegas 背后的直观想法是，如果发送方实际测得的吞吐量接近这个值，就可以提高 TCP 的发送速率，因为根据定义和测量结果，路径尚未拥塞。反之，如果发送方实际测得的吞吐量显著低于无拥塞时的吞吐量，就说明路径已经拥塞，TCP Vegas 发送方便会降低发送速率。详细说明见 \[Brakmo 1995\]。

> 中文第 8 版第 200 页　旧版用 RTT\_min 表示已测得的最小往返时间。窗口为 cwnd 时，Vegas 用 cwnd/RTT\_min 估计无拥塞时的吞吐量。

<a id="b52"></a>

TCP Vegas 是较早使用实测 RTT 的因特网拥塞控制协议之一，后来也有许多其他协议采用了基于时延的方法。有关这些协议的综述以及对使用时延作为拥塞信号的更广泛讨论，可参阅 \[Al-Saadi 2019\]。

<a id="b53"></a>

### BBR——瓶颈带宽与往返传播时间

<a id="b54"></a>

TCP Vegas 的基本思路是，TCP 发送方应当“让管道恰好充满，多一点也不要”\[Kleinrock 2018\]。“让管道充满”是说，管道中限制吞吐量的瓶颈链路应当一直忙于传输，做有用的工作。“多一点也不要”是说，在保持管道充满的同时，如果任由队列越积越长，便得不到任何好处（只会增加时延！）。最初由 Google 开发、如今已经发展到第三版 \[Cardwell 2024\] 的 BBR（瓶颈带宽和 RTT）拥塞控制协议 \[Cardwell 2017\] 也基于这一认识。截至 2024 年，BBR 已成为部署最广泛的 TCP 拥塞控制变体 \[Ware 2024\]。

<a id="b55"></a>

为了理解 BBR，我们回顾一下 [第 3.6.1 节](net-3-6.md#b2) 和 [图 3.48](net-3-6.md#b47) 中对瓶颈链路的讨论，再次考虑 <span style="border-bottom:1px dotted currentColor" data-gap="366-2"><em>N</em></span> 条连接通过一条瓶颈链路的情形。现在，假设每条连接都允许从发送方到接收方途中的未确认分组逐渐增多，看看会发生什么。在途分组数 <span style="border-bottom:1px dotted currentColor" data-gap="366-3"><em>n</em><sub>inflight</sub></span> 与[图 3.42](net-3-6.md#b11)、[图 3.44](net-3-6.md#b19) 和[图 3.46](net-3-6.md#b29) 中 <span style="border-bottom:1px dotted currentColor" data-gap="366-5">横轴</span> 上标出的 $\lambda'_{\mathrm{in}}$ 输入值有些微妙的区别。

> 另见　[图 3.47](net-3-6.md#b34) 多条连接共享一条瓶颈链路

<a id="b56"></a>

- 首先，$\lambda'_{\mathrm{in}}$ 严格来说是对传输速率的度量，而在途分组数统计的是处于传输途中的分组有多少个。注意，<span style="border-bottom:1px dotted currentColor" data-gap="367-2"><em>n</em><sub>inflight</sub></span> 还隐含地取决于分组处于途中多长时间，即 RTT。直观地说，如果我们的目标是“让管道恰好充满”，就必须考虑到这样一个事实：RTT 较长的管道可以比 RTT 较短的管道容纳更多分组。

<a id="b57"></a>

- 其次，如果我们的目标是“让管道恰好充满，多一点也不要”，那么就应当让链路上的队列保持较短的长度。虽然需要缓冲区来吸收瞬时到达速率的统计波动，但应该避免队列持续存在。

<a id="b58"></a>

- 第三，我们应考虑链路传输容量对管道能容纳多少在途分组的影响。直观上，我们会认为，随着路径中各条链路容量的增大，这条路径能够容纳更多在途分组。事实上，人们对“又长又粗的管道”的拥塞控制已经研究了数十年 \[RFC 1072\]。这类连接的链路带宽大，RTT 也大，等价地说，带宽时延积很大。如下文所述，我们将看到，可以用 <span style="border-bottom:1px dotted currentColor" data-gap="367-3">带宽时延积</span>来估算若干条连接（如 [图 3.47](net-3-6.md#b34) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="367-4"><em>N</em></span> 条连接）在不丢包的情况下能容纳的平均在途数据量。

<a id="b59"></a>

[图 3.53](net-3-7.md#b61) 展示了 BBR 背后的直观想法。我们来看看，随着发送方增大 <span style="border-bottom:1px dotted currentColor" data-gap="367-5"><em>n</em><sub>inflight</sub></span>，会发生什么情况。起初，各条连接的吞吐量也随之增大，同时 RTT 保持不变。我们可以把在途数据看作均匀分布在整个管道中，由于各条链路上都没有排队，RTT 只包含传播时延。

<a id="b61"></a>

![图 3.53 · RTT 和吞吐量随在途数据量的变化 — 上图为 RTT，下图为吞吐量。两条竖直虚线分别标出 BBR 和基于丢包的拥塞控制所寻求的工作点。](../../assets/net/drawings/fig-3-53-zh.svg)

<a id="b60"></a>

[图 3.53](net-3-7.md#b61)： RTT 和吞吐量随在途数据量的变化

<a id="b62"></a>

当在途数据量达到这些连接的 <span style="border-bottom:1px dotted currentColor" data-gap="368-1">带宽时延积</span>时，管道就“恰好充满”了。再增加在途流量，就会有在途数据在瓶颈链路上排起队来（其余数据可以看作仍均匀分布在整个管道中）。如 [图 3.53](net-3-7.md#b61) 下图所示，把 <span style="border-bottom:1px dotted currentColor" data-gap="368-2"><em>n</em><sub>inflight</sub></span> 增大到超过 <span style="border-bottom:1px dotted currentColor" data-gap="368-3">带宽时延积</span>的水平并不能提高吞吐量，因为在这个近似模型中，瓶颈链路上已经存在持续排队的在途数据，所以这条链路一直处于忙碌状态。把 <span style="border-bottom:1px dotted currentColor" data-gap="368-4"><em>n</em><sub>inflight</sub></span> 增大到超过 <span style="border-bottom:1px dotted currentColor" data-gap="368-5">带宽时延积</span>的水平，还会因瓶颈链路上排队时延的增大而使 RTT 增大。

<a id="b63"></a>

综合上述考虑，可以把 <span style="border-bottom:1px dotted currentColor" data-gap="368-6"><em>n</em><sub>inflight</sub></span> 等于 <span style="border-bottom:1px dotted currentColor" data-gap="368-7">带宽时延积</span>的点看作“理想”工作点，此时管道恰好充满，多一点也没有。上述认识仅以平均速率为依据，实际中，到达瓶颈队列的流量速率会有统计波动。有关瓶颈链路模型中时延与吞吐量的更严格的排队论分析，可参阅 \[Kleinrock 2018\]。该分析得出的结论与我们上面针对平均情形的分析基本一致。

<a id="b64"></a>

BBR 直接测量 RTT，估算 <span style="border-bottom:1px dotted currentColor" data-gap="368-8">带宽时延积</span>，并据此设定 <span style="border-bottom:1px dotted currentColor" data-gap="368-9"><em>n</em><sub>inflight</sub></span> 的值。BBR 在两种时间尺度上运行。每隔较长一段时间，BBR 就会减小 <span style="border-bottom:1px dotted currentColor" data-gap="368-10"><em>n</em><sub>inflight</sub></span>，以排空流水线，看看能否测到新的、更小的 RTT。在较短的时间尺度上，BBR 循环经历以下 3 个阶段。

> 校注　原页在此写作 BRR。同段前文和下文所述的拥塞控制算法均为 BBR，译文采用 BBR。

<a id="b65"></a>

- 加速。BBR 提高发送速率，增大 <span style="border-bottom:1px dotted currentColor" data-gap="369-1"><em>n</em><sub>inflight</sub></span>，直到吞吐量如 [图 3.53](net-3-7.md#b61) 所示不再上升，此时该数据流可用的链路容量已经用尽。

<a id="b66"></a>

- 巡航。BBR 根据收到的 ACK 判断网络交付数据的速率，并以该速率发送数据。

<a id="b67"></a>

- 减速。BBR 以低于网络交付数据的速率发送数据，减小 <span style="border-bottom:1px dotted currentColor" data-gap="369-2"><em>n</em><sub>inflight</sub></span>，缓解排队压力，并寻找更低的 <span style="border-bottom:1px dotted currentColor" data-gap="369-5">RTT</span>。

<a id="b68"></a>

BBR 还设有控制发送节奏的机制，防止一大批报文段突发式地接连发出。\[Cardwell 2024\] 详细介绍了 <span style="border-bottom:1px dotted currentColor" data-gap="369-3">BBRv3</span> 的工作原理。早期版本的 BBR 曾引发一项关于公平性（见 [第 7.3.4 节](net-7-3.md#b159)）的担忧。当它与采用传统的基于丢包的拥塞控制方法（如 TCP CUBIC 或 Reno）的 TCP 数据流在瓶颈链路上竞争时，能否公平地共享带宽 \[Ware 2019\]？<span style="border-bottom:1px dotted currentColor" data-gap="369-4">BBRv3</span> 专门处理了这一问题。

> 另见　[第 3.7.4 节](net-3-7.md#b77) TCP 流如何公平共享带宽

<a id="b69"></a>

## 3.7.3 网络辅助的显式拥塞通知

<a id="b70"></a>

上一节讨论了“经典”TCP、CUBIC TCP、TCP Vegas 和 BBR 所采用的几种端到端拥塞控制方法。这些方法之所以属于端到端拥塞控制，是因为它们依据 TCP 发送方观察到的丢包、RTT 和实际吞吐量来进行拥塞控制。

<a id="b71"></a>

人们已经提出、实现并部署了对 IP 和 TCP 的一组扩展 \[RFC 3168\]，统称为显式拥塞通知（ECN）。这些扩展使网络能够向 TCP 发送方和接收方显式地发出拥塞信号。如 [图 3.54](net-3-7.md#b75) 所示，TCP 和 IP 都参与了 ECN。

<a id="b72"></a>

在网络层，IP 数据报首部的服务类型字段（将在 [第 4.3 节](net-4-3.md) 讨论）中有两个比特（共 4 种可能的取值）用于 ECN。这两个比特有两类设置方式。一类由路由器设置，用来表明它正在经历拥塞。这个拥塞指示随带有标记的 IP 数据报一起到达目的主机，再由目的主机通知发送主机，如 [图 3.54](net-3-7.md#b75) 所示。RFC 3168 没有规定路由器在何种情况下算是拥塞。路由器厂商提供相应的配置选项，由网络运营商作出决定。不过，其基本思路是，在实际发生丢包之前就可以设置拥塞指示位，向发送方发出拥塞开始出现的信号。另一类 ECN 比特设置由发送主机使用，用来告知路由器，发送方和接收方都支持 ECN，因而能对 ECN 所指示的网络拥塞采取相应措施。

<a id="b73"></a>

如 [图 3.54](net-3-7.md#b75) 所示，当接收主机的 TCP 通过收到的数据报获得 ECN 拥塞指示时，它会设置从接收方发往发送方的 TCP ACK 报文段中的 ECE（显式拥塞通知回显）比特（见 [图 3.28](net-3-5.md#b27)），将拥塞指示通知发送主机的 TCP。TCP 发送方收到带有拥塞指示的 ACK 后，就像使用快速重传应对报文段丢失时那样，将拥塞窗口减半，并在下一个从发送方发往接收方的 TCP 报文段首部中设置 CWR（拥塞窗口已减小）比特。

<a id="b75"></a>

![图 3.54 · 显式拥塞通知与 TCP 回显 — 拥塞路由器将 IP 数据报首部中的 ECN 比特置为 11。接收方 B 在发给 A 的 TCP ACK 报文段中将 ECN Echo 位置为 1。](../../assets/net/drawings/fig-3-54-zh.svg)

<a id="b74"></a>

[图 3.54](net-3-7.md#b75)： 显式拥塞通知示例——网络辅助的拥塞控制

<a id="b76"></a>

除 TCP 外，其他传输层协议也可以利用网络层发出的 ECN 信号。数据报拥塞控制协议（DCCP）\[RFC 4340\] 利用 ECN，提供一种开销低、带有拥塞控制、类似 UDP 的不可靠服务。专为数据中心网络设计的 DCTCP（数据中心 TCP）\[Alizadeh 2010; RFC 8257\] 和 DCQCN（数据中心量化拥塞通知）\[Zhu 2015\] 也使用了 ECN。最近对因特网的测量表明，热门 Web 服务器及其通往客户的路径中，支持 ECN 功能的比例超过 <span data-gap="371-1">[…]</span> \[Lim 2022\]。

<a id="b77"></a>

## 3.7.4 公平性

<a id="b78"></a>

考虑 $K$ 条 TCP 连接，它们各有不同的端到端路径，都采用基于丢包的 AIMD 方法进行拥塞控制。每条连接都经过同一条传输速率为 $R\,\mathrm{bps}$ 的瓶颈链路（见 [第 7.6.2 节](net-7-6.md#b17)）。（所谓瓶颈链路，是指对每条连接来说，其路径上的所有其他链路都没有拥塞，与这条链路相比，其他链路的传输容量十分充裕。）假设每条连接都在传输一个大文件，且没有 UDP 流量经过这条瓶颈链路。如果每条连接的平均传输速率都近似等于 $R/K$，也就是说每条连接都分得同样多的链路容量，我们就称这种拥塞控制机制是公平的。

> 中文第 8 版第 201 页　旧版把连接数记为 K，瓶颈链路速率记为 R。若每条连接的平均速率都接近 R/K，就达到了例中所说的公平。

> 另见　[第 3.6.1 节](net-3-6.md#b2) 瓶颈链路如何影响吞吐量 · [图 3.47](net-3-6.md#b34) 多条连接共享一条瓶颈链路

<a id="b79"></a>

TCP 的 AIMD 算法公平吗？尤其要考虑到，不同的 TCP 连接可能在不同的时刻开始，因此在某个给定时刻可能有不同的窗口大小。\[Chiu 1989\] 给出了一个巧妙而直观的解释，说明为什么 TCP 拥塞控制最终会收敛到使相互竞争的 TCP 连接均分瓶颈链路容量的状态。

<a id="b80"></a>

我们来考虑一个简单的情况。如 [图 3.55](net-3-7.md#b82) 所示，两条 TCP 连接共享一条传输速率为 <em>R</em> 的链路。假设两条连接具有相同的 MSS 和 RTT（因此，当拥塞窗口大小相同时，吞吐量也相同），都有大量数据要发送，而且没有其他 TCP 连接或 UDP 数据报经过这条共享链路。此外，忽略 TCP 的慢启动阶段，假设这两条 TCP 连接始终工作在拥塞避免（CA）模式下，采用 AIMD。

<a id="b82"></a>

![图 3.55 · 两条 TCP 连接共享一条瓶颈链路 — 绿色的 TCP 连接 1 和紫色的 TCP 连接 2 在容量为 R 的瓶颈路由器处汇合，共用通往下一台路由器的链路。](../../assets/net/drawings/fig-3-55-zh.svg)

<a id="b81"></a>

[图 3.55](net-3-7.md#b82)： 两条 TCP 连接共享一条瓶颈链路

<a id="b83"></a>

[图 3.56](net-3-7.md#b85) 描绘了这两条 TCP 连接实际获得的吞吐量。如果 TCP 要在两条连接之间平分链路容量，那么表示实际吞吐量的点应当落在从原点出发的 <span style="border-bottom:1px dotted currentColor" data-gap="372-1">45°</span> 箭头上（表示均分链路容量）。理想情况下，两个吞吐量之和应等于 <span style="border-bottom:1px dotted currentColor" data-gap="372-2"><em>R</em></span>。（当然，如果两条连接分到的链路容量相等却都是零，那可不是我们想要的结果！）因此，我们的目标应该是让表示实际吞吐量的点落在 [图 3.56](net-3-7.md#b85) 中容量均分线与充分利用线的交点附近。

<a id="b85"></a>

![图 3.56 · TCP 连接 1 和 2 的吞吐量 — 横轴和纵轴分别表示连接 1 和连接 2 的吞吐量。两者以相同的增量增长，在 B、D 处同时减半，逐渐接近均分线。](../../assets/net/drawings/fig-3-56-zh.svg)

<a id="b84"></a>

[图 3.56](net-3-7.md#b85)： TCP 连接 1 和 2 实际获得的吞吐量

<a id="b86"></a>

假设在某一时刻，TCP 窗口的大小使连接 <span style="border-bottom:1px dotted currentColor" data-gap="373-1">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="373-2">2</span> 获得的吞吐量如 [图 3.56](net-3-7.md#b85) 中的点 <em>A</em> 所示。由于两条连接合计占用的链路容量小于 <span style="border-bottom:1px dotted currentColor" data-gap="373-3"><em>R</em></span>，不会发生丢包，因此根据 TCP 的拥塞避免算法，两条连接每经过一个 RTT 都会将窗口增大 $1\,\mathrm{MSS}$。于是，表示两条连接吞吐量的点就从点 <em>A</em> 出发，沿一条 <span style="border-bottom:1px dotted currentColor" data-gap="373-5">45°</span> 直线移动（两条连接的增量相等）。最终，两条连接合计占用的链路容量会超过 <span style="border-bottom:1px dotted currentColor" data-gap="373-6"><em>R</em></span>，进而出现丢包。假设连接 <span style="border-bottom:1px dotted currentColor" data-gap="373-7">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="373-8">2</span> 在吞吐量达到点 <em>B</em> 所示的值时发生了丢包。于是，连接 <span style="border-bottom:1px dotted currentColor" data-gap="373-9">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="373-10">2</span> 都把窗口减半。这样得到的吞吐量对应于点 <em>C</em>，它位于从 <em>B</em> 指向原点的向量的中点。由于在点 <em>C</em> 处两条连接合计占用的容量小于 <span style="border-bottom:1px dotted currentColor" data-gap="373-11"><em>R</em></span>，两条连接的吞吐量又从 <em>C</em> 出发，沿一条 <span style="border-bottom:1px dotted currentColor" data-gap="373-12">45°</span> 直线增长。最终还会发生丢包，例如在点 <em>D</em> 处，两条连接又都将窗口减半，如此反复。 你应当自己推想一下，确信这两条连接实际获得的容量最终会沿着容量均分线上下波动。还要想清楚，无论两条连接最初处在这个二维空间中的什么位置，最终都会收敛到这种变化模式！尽管这一情形建立在若干理想化假设上，它仍然能让我们直观地理解为什么 TCP 会使各条连接平分容量。

> 中文第 8 版第 202 页　旧版假设两条连接在每个 RTT 内各将窗口增大 1 MSS。在两条坐标轴采用相同比例的吞吐量图中，两个分量等量增长对应沿 45° 直线移动。

<a id="b87"></a>

在理想化的情形中，我们假设只有 TCP 连接经过瓶颈链路，各条连接的 RTT 值相同，而且每一对源主机和目的主机之间只有一条 TCP 连接。在实践中，这些条件通常得不到满足，因此各个客户—服务器应用获得的链路容量份额可能相差很大。特别是，研究表明，当多条连接共享同一个瓶颈时，链路上一有容量空出来，RTT 较小的会话就能更快地抢到这些可用容量（即更快地增大其拥塞窗口），因而能比 RTT 较大的连接获得更高的吞吐量 \[Lakshman 1997\]。

<a id="b88"></a>

### 公平性与 UDP

<a id="b89"></a>

我们刚刚看到 TCP 拥塞控制如何通过拥塞窗口机制调节应用的传输速率。正是出于这一原因，因特网电话和视频会议等许多多媒体应用通常不在 TCP 上运行。即使网络非常拥塞，它们也不希望传输速率受到限制。这些应用更愿意运行在没有内置拥塞控制的 UDP 之上。使用 UDP 时，应用可以按恒定速率把音视频送入网络，容忍偶尔丢失几个分组，无须为了避免任何丢包而在拥塞时把速率降到“公平”的水平。从 TCP 的角度看，运行在 UDP 之上的多媒体应用并不公平，它们既不与其他连接配合，也不适当调整自己的传输速率。随着拥塞（丢包）加剧，TCP 拥塞控制会降低传输速率，而 UDP 源无须这样做，因此 UDP 源有可能把 TCP 流量挤出去。人们已经为因特网提出了多种拥塞控制机制，以防止 UDP 流量使因特网的吞吐量降到几乎为零 \[Floyd 1999; Floyd 2000; Kohler 2006; RFC 4340\]。

<a id="b90"></a>

### 公平性与并行 TCP 连接

<a id="b91"></a>

不过，即使能强制 UDP 流量公平行事，公平性问题仍未彻底解决。这是因为没有什么能阻止基于 TCP 的应用使用多条并行连接。例如，Web 浏览器经常使用多条并行 TCP 连接来传输一个 Web 页面中的多个对象。（在大多数浏览器中，并行连接的具体数量是可以配置的。）应用使用多条并行连接时，就会在拥塞链路上获得较大的带宽份额。举例来说，考虑一条速率为 $R$ 的链路，正在为九个运行中的客户—服务器应用提供服务，每个应用使用一条 TCP 连接。如果又来了一个新应用，同样只使用一条 TCP 连接，那么每个应用获得的传输速率就都大约是 $R/10$。但是，如果这个新应用改用 <span style="border-bottom:1px dotted currentColor" data-gap="375-3">11</span> 条并行 TCP 连接，它获得的份额就会超过 $R/2$，这样的分配就不公平了。由于 Web 流量在因特网上无处不在，使用多条并行连接的情况相当常见。

> 中文第 8 版第 203 页　旧版设链路速率为 R，原有九个应用各占一条连接。新应用若开一条连接，约分得 R/10，若开 11 条并行连接，便能独占超过一半的带宽。

<a id="b92"></a>

到这里，我们就结束了对 TCP 拥塞控制的讨论。在学术文献和实际部署中，恐怕还没有其他因特网协议像它这样受到如此广泛的研究和关注。想进一步了解 TCP 拥塞控制，\[Peterson 2025\] 是一份很好的参考资料。
