# 7.2 无线网络中的物理层

原版第 684–711 页 · [English](../en/net-7-2.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-7-2.html)

参校 · 中文第 8 版第 370 页 · 7.2 无线链路和网络特征

<a id="b0"></a>

你也许已经注意到，迄今为止，我们在学习网络时基本上都绕开了物理层。一本书能讲的内容毕竟有限，而要理解[第 2 章](net-2.md)到[第 6 章](net-6.md)中介绍的内容，了解比特传输速率、比特差错率和传播时延等几个简单的物理层特性就足够了。不过，到了无线网络，这可就不够了！因此，在本节和下一节中，我们将深入了解无线网络物理层的细节。我们将更多地从计算机科学的视角来考察无线信道，少用传统的电气工程视角，重在直观地描述物理层，较少采用精确的数学描述。

<a id="b1"></a>

## 7.2.1 无线信道的特性

<a id="b2"></a>

从最基本的层面看，一个地点（发射端）的天线中随时间变化的电流会产生电磁波（无线电波）。电磁波在空间中传播，并在其他地点的接收天线中产生电流。发射机通过改变（也称为“调制”）电磁波的特性，将信息编码到电磁信号中。既然信息要编码在电磁信号中，了解电磁波的这些基本特性就很重要。

<a id="b3"></a>

### 无线电波的振幅、频率与相位

<a id="b4"></a>

[图 7.2](net-7-2.md#b11) 展示了电磁波的电场分量，这幅图或许能让你想起基础物理课上学过的内容。描述电磁波的特征可以使用以下几个量。

<a id="b5"></a>

- 振幅：在特定的空间位置和时刻，波的高度。

<a id="b6"></a>

- 波长 <span style="border-bottom:1px dotted currentColor" data-gap="685-1">（<em>λ</em>）</span>：波中两个相邻波峰之间的距离。

<a id="b7"></a>

- 周期：两个相邻波峰之间的时间间隔。

<a id="b8"></a>

- 频率：<span style="border-bottom:1px dotted currentColor" data-gap="685-2">1 除以一个周期所需的</span> 时间，以赫兹（Hz）为单位。例如，频率为 1 兆赫兹（MHz）的波有 <span style="border-bottom:1px dotted currentColor" data-gap="685-3">每秒一百万次的振荡频率</span>。

<a id="b9"></a>

- 相位：截至时刻 $t$ 已经走过的一个周期的比例。如 [图 7.2](net-7-2.md#b11) 所示，测量相位要从一个参考时刻算起，通常选在波的振幅为零且正在增大时。相位通常也用角度表示，即从 <span style="border-bottom:1px dotted currentColor" data-gap="685-5">0</span> 度到 <span style="border-bottom:1px dotted currentColor" data-gap="685-6">360</span> 度。因此，如果相位等于一个周期的 <span data-gap="685-7">[…]</span>%，那么对应的相位角就是 <span data-gap="685-8">[…]</span> 度。

<a id="b11"></a>

![图 7.2 · 电磁波的振幅、波长和相位 — 波峰间距在空间中为一个波长，在时间上为一个周期。相位从向上通过零点时算起。](../../assets/net/drawings/fig-7-2-zh.svg)

<a id="b10"></a>

[图 7.2](net-7-2.md#b11)： 电磁波的振幅、波长和相位

<a id="b12"></a>

电磁波具有方向性，传播速度约为光速，即 $3\times 10^8\ \mathrm{m/s}$。

<a id="b13"></a>

### 无线电传输中的功率与带宽

<a id="b14"></a>

根据日常经验，我们直观地知道，无线电信号有强有弱，有时清晰，有时则充满杂音（“噪声”）。接下来，我们给这些概念下一个严格的定义。

<a id="b15"></a>

功率是发射机单位时间内注入所发射电磁波的能量。通俗地说，可以把功率理解为信号的强度。功率的计量单位是瓦特，在无线网络中通常使用毫瓦（mW）。电气工程师有时喜欢用分贝毫瓦（dBm）来度量功率，这一度量取的是信号功率（以 mW 为单位）与 1 mW 之比的对数。不过，我们在这里使用更常见的线性度量单位 mW。

<a id="b16"></a>

[图 7.2](net-7-2.md#b11) 中理想化的电磁波只有一个频率。也就是说，辐射出的全部电磁能量都集中在一个特定频率上。实际中，发射机的功率会分布在多个频率上。[图 7.3](net-7-2.md#b18)(a) 中的功率谱密度函数描述了发射机信号中的功率如何随频率分布。如[图 7.3](net-7-2.md#b18)(a) 所示，功率谱密度函数通常以所谓的载波频率为中心。[图 7.3](net-7-2.md#b18)(a) 示例中的载波频率是 <span style="border-bottom:1px dotted currentColor" data-gap="686-2">1 GHz</span>。

<a id="b18"></a>

![图 7.3 · （a）信号的功率谱密度；（b）信号带宽（理想化情形） — 左图的功率谱密度在 1.00 GHz 处达到峰值。右图以 2.438 GHz 为中心，带宽为 22 MHz。](../../assets/net/drawings/fig-7-3-zh.svg)

<a id="b17"></a>

[图 7.3](net-7-2.md#b18)： （a）信号的功率谱密度；（b）信号带宽（理想化情形）

<a id="b19"></a>

有了功率谱密度的概念，现在我们可以严格定义无线电信号的带宽了。带宽是无线网络物理层的一个关键概念。顾名思义，无线电信号的带宽就是该信号所占频率范围的宽度（以 Hz 为单位）。[图 7.3](net-7-2.md#b18)(b) 中信号的带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="687-1">22 </span> MHz，其功率均匀地分布在 <span style="border-bottom:1px dotted currentColor" data-gap="687-2">2.427</span> GHz 到 <span style="border-bottom:1px dotted currentColor" data-gap="687-3">2.449</span> GHz 之间。我们将在 [第 7.6 节](net-7-6.md) 中看到，这条宽度为 <span style="border-bottom:1px dotted currentColor" data-gap="687-4">22</span> MHz 的特定“信道”，即带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="687-5">22 </span> MHz 的无线电信道，对应于 WiFi 网络中的 <span style="border-bottom:1px dotted currentColor" data-gap="687-6">6</span> 号信道。

> 校注　本段指向第 7.6 节。WiFi 的信道划分见第 7.3.2 节图 7.23。图 7.3(b) 展示的是 22 MHz 宽的理想信号，图 7.23(a) 标注的是 20 MHz 信道。

> 另见　[第 7.3.2 节](net-7-3.md#b46) WiFi 的工作频段与信道划分 · [图 7.23](net-7-3.md#b63) 2.4 GHz 和 5 GHz 频段中的 WiFi 信道

<a id="b20"></a>

特别要注意，无线物理层中信号“带宽”的这一精确定义，即无线电信号所占频带的宽度，与网络领域其他地方较为宽泛地用“带宽”一词指代链路比特传输速率或容量的做法很不一样。学生们常常把这两个概念混淆，这是可以理解的。首先请注意，无线电信号的带宽以赫兹为单位，链路的传输速率则以比特每秒（bps）为单位。我们将看到，无线电信道的带宽（以赫兹为单位）与无线链路所能达到的比特传输速率（以比特每秒为单位）有关。一般来说，带宽越大，所能达到的比特传输速率就越高。例如，一条宽度为 <span style="border-bottom:1px dotted currentColor" data-gap="687-7">20</span> MHz 的 <span style="border-bottom:1px dotted currentColor" data-gap="687-8">802.11n</span> WiFi 信道（见 [第 7.3.2 节](net-7-3.md#b46)）支持的最大传输速率为 <span data-gap="687-9">[…]</span> Mbps，而一条 <span style="border-bottom:1px dotted currentColor" data-gap="687-10">宽度为 40 MHz 的</span> <span style="border-bottom:1px dotted currentColor" data-gap="687-11">802.11n</span> WiFi 信道的最大传输速率为 <span data-gap="687-12">[…]</span> Mbps \[Intel 2024\]。不过，我们将看到，无线电信道带宽（以赫兹为单位）与链路传输带宽（以比特每秒为单位）之间的关系相当复杂。在本章中，我们将谨慎地使用“带宽”一词，专指无线电信号所占频带的宽度。

<a id="b21"></a>

日常经验（例如收听调幅、调频或卫星广播）告诉我们，无线电信号有时很清晰，有时却充满噪声。[图 7.4](net-7-2.md#b26) 的上部展示了 [图 7.2](net-7-2.md#b11) 中原来“干净”的信号，发射机与接收机之间又引入了额外的噪声信号（[图 7.4](net-7-2.md#b26) 的中部），最终得到接收信号（[图 7.4](net-7-2.md#b26) 的下部）。看看带噪接收信号中间的那一段，你或许就能体会到从带噪接收信号中提取原始发射信号有多困难。噪声的来源有很多。

<a id="b22"></a>

- 产生干扰的发射机。某些无线电频段专供“免许可”使用，这意味着许多工业设备和消费电子设备只要遵守功率限制，就可以在该频段内发射无线电波。<span style="border-bottom:1px dotted currentColor" data-gap="688-1">2.4 GHz</span> 频段就是其中之一，婴儿监视器、车库门遥控器和许多其他家用设备都可以在这个频段内发射信号。更重要的是，许多网络（如 WiFi、蓝牙和 Zigbee（IEEE 802.15.4）网络）在彼此没有协调的情况下使用免许可的 <span style="border-bottom:1px dotted currentColor" data-gap="688-2">2.4 GHz</span> 频段。当然，自己的 WiFi 网络使用这个频段时没什么问题，但在你的网络看来，附近其他人的网络发出的信号就像噪声一样！俗话说得好：“一个人的网络传输，就是另一个人的噪声。”

> 中文第 8 版第 370 页　（仅供参校）第 8 版以 2.4 GHz 频段为例，说明同频段运行的无绳电话与 802.11b 无线局域网可能相互干扰。

<a id="b23"></a>

- 电磁辐射源。电动机和微波炉，特别是屏蔽较差的老型号，都可能发射无线电波。

<a id="b24"></a>

- 热噪声和电子噪声。自然的热起伏以及发射机或接收机中电子器件的非理想特性，都可能给信号引入噪声。

<a id="b26"></a>

![图 7.4 · 原始信号、噪声和带噪接收信号 — 原始正弦信号包含十二个周期。中段的强噪声使接收信号明显失真。](../../assets/net/drawings/fig-7-4-zh.svg)

<a id="b25"></a>

[图 7.4](net-7-2.md#b26)： 原始信号、噪声和带噪接收信号

<a id="b27"></a>

### 无线信道的噪声、信噪比（SNR）与容量

<a id="b28"></a>

信号功率与噪声功率之比称为信噪比（SNR）。信噪比通常以分贝（dB）为单位表示：

<a id="b29"></a>

$$
\mathrm{SNR}_{\mathrm{dB}}=10\log_{10}\!\left(\frac{P_{\mathrm{signal}}}{P_{\mathrm{noise}}}\right)
$$

<a id="b30"></a>

注意，信噪比为 <span style="border-bottom:1px dotted currentColor" data-gap="689-1">0</span> 意味着信号功率与噪声功率相等。对于 WiFi 网络，接收信号可以接受的最低信噪比约为 <span data-gap="689-2">[…]</span> \[Meraki 2023\]。对于 LTE，按所采用的调制技术不同，可以接受的最低信噪比介于 −<span data-gap="689-3">[…]</span> 和 <span data-gap="689-4">[…]</span> 之间，见 [第 7.2.2 节](net-7-2.md#b88) \[Rohde and Schwarz 2013\]。

<a id="b31"></a>

掌握功率、带宽和噪声的概念后，我们就可以给出通信理论中最重要的结果之一，即香农容量定理。通信信道的容量 C 是指在该信道上无差错地传输数据所能达到的最高速率（以比特每秒为单位）。香农定理给出了信道容量 C 与信道带宽 B、接收信号功率和噪声功率（两种功率都采用线性度量，如以 mW 为单位）之间的关系：

<a id="b32"></a>

$$
C=B\log_2\!\left(1+\frac{P_{\mathrm{signal}}}{P_{\mathrm{noise}}}\right)
$$

<a id="b33"></a>

需要特别注意，香农容量定理给出的是信道容量的上界。它说明，在给定信道带宽和信噪比的情况下，无论采用多么巧妙的方式将数据编码并调制到无线信号中，每秒能收到的数据量都不会超过 C。香农容量定理还具有以下几项重要的实际意义。

<a id="b34"></a>

- 当信噪比给定时，最大信道容量随信道带宽线性增长。信道带宽越大，每秒就有可能传输越多的比特。

<a id="b35"></a>

- 当信噪比已经很高时，再花更多力气提高信噪比，额外收益就很小了，因为最大容量只随信噪比的增大而呈对数增长，也就是说，增长速度低于线性增长。

<a id="b36"></a>

### 无线信道的特性——路径损耗、多径与隐藏终端

<a id="b37"></a>

无线电信号从发射机传播到接收机的过程中，可能会发生一些重要变化。最基本的变化是，波在传播过程中强度会减弱。无线电信号在传播过程中的这种减弱，称为路径损耗或衰减。如果发射机与接收机之间存在一条无遮挡的视距路径，那么接收功率与发射功率之比按平方反比定律减小：

> 校注　本句将按距离平方反比减小的量写成了发射功率与接收功率之比。对照本页下文和图 7.5 的面积示意，固定发射功率时，随距离平方反比减小的是接收功率。

<a id="b38"></a>

$$
\frac{P_{\mathrm{received}}}{P_{\mathrm{transmitted}}}\propto\frac{1}{f^2 d^2}
$$

> 校注　英文底本上一句将发射功率写在比值的前面，但图 7.5 和下文说明，随距离增大而减小的是接收功率。译文据此调换顺序。原式缺失，这里只按上下文补出比例关系，无法确定原式的常数和具体写法。

<a id="b39"></a>

其中，$P_{\mathrm{transmitted}}$ 和 $P_{\mathrm{received}}$ 分别表示发射功率和接收功率，$f$ 表示信号的频率，<span style="border-bottom:1px dotted currentColor" data-gap="690-5"><em>d</em></span> 表示发射机与接收机之间的距离。

<a id="b40"></a>

[图 7.5](net-7-2.md#b42) 直观地说明了这种与距离平方相关的路径损耗。由于球的表面积随球心到球面距离的平方增长，因此在距发送方 <span style="border-bottom:1px dotted currentColor" data-gap="690-6"><em>d</em></span> 处通过单位面积的能量，与在距离 <span style="border-bottom:1px dotted currentColor" data-gap="690-7">2<em>d</em></span> 处通过 4 倍面积的能量、在距离 <span style="border-bottom:1px dotted currentColor" data-gap="690-8">3<em>d</em></span> 处通过 9 倍面积的能量都相同。路径损耗指数为 <span style="border-bottom:1px dotted currentColor" data-gap="690-9">2</span> 的情形对应于空气中所谓的自由空间路径损耗。在室外城市环境中，路径损耗指数通常在 <span data-gap="690-10">[…]</span> 左右，在建筑物内部则常达到 <span data-gap="691-1">[…]</span> 甚至更高，因而更需要关注路径损耗。

<a id="b42"></a>

![图 7.5 · 在自由空间中，路径损耗按发射机与接收机之间距离的平方关系衰减 — 同一束射线在距离 d、2d 和 3d 处穿过的面积之比为 1∶4∶9。](../../assets/net/drawings/fig-7-5-zh.svg)

<a id="b41"></a>

[图 7.5](net-7-2.md#b42)： 在自由空间中，路径损耗按发射机与接收机之间距离的平方关系衰减

<a id="b43"></a>

路径损耗与距离和频率的平方都有关，这对无线电通信有重要影响。低频（如 kHz 量级）无线电往往用于无线电导航等远距离、低数据速率的无线电应用，高频（如 GHz 量级）则往往用于距离相对较短的地面通信应用，包括蜂窝网络和 WiFi 网络。

<a id="b44"></a>

接收功率随距离的增加急剧衰减，由此产生了隐藏终端问题。这一现象对无线链路层多路访问协议的设计有重要影响，例如 WiFi 的 CSMA/CA 协议（见 [第 7.3.1 节](net-7-3.md#b2)）。[图 7.6](net-7-2.md#b46)(a) 展示了这样一种情形：结点 A 和 B 能互相“听见”，即它们接收到的对方信号的功率都高于检测阈值。同样，结点 B 和 C 也能互相听见。然而，由于路径损耗，结点 A 和 C 收到的对方信号的功率已降到检测阈值以下，因此彼此听不见。于是，结点 A 和 C 对彼此来说都是“隐藏”的。现在不难体会隐藏终端会对无线 CSMA 协议造成什么影响。如果 A 和 C 都想向 B 发送数据，它们侦听信道时可能听不到对方正在发送（因为有路径损耗），然而它们发往 B 的信号却会在 B 处相互干扰。[图 7.6](net-7-2.md#b46)(b) 展示了另一种隐藏终端情形，其中 A 和 B 的信号因物理遮挡而无法传到对方。但在这种情况下，它们的传输同样会在 B 处相互干扰。显然，通过无线信道通信要比通过有线信道通信复杂得多！

> 校注　正文写成了 A 与 B 之间受阻。图 7.6(b) 中山体隔开的是 A 与 C，二者都能与 B 通信。这也与图题一致。

<a id="b46"></a>

![图 7.6 · 隐藏终端：A 和 B 能互相听见，B 和 C 能互相听见，但 A 和 C 互相听不见 — A、C 相距较远，接收对方信号时功率低于检测阈值。另一种情形是山体阻隔。两种情形中 B 均能与 A 和 C 通信。](../../assets/net/drawings/fig-7-6-zh.svg)

<a id="b45"></a>

[图 7.6](net-7-2.md#b46)： 隐藏终端：A 和 B 能互相听见，B 和 C 能互相听见，但 A 和 C 互相听不见

<a id="b47"></a>

平方反比定律还表明，接收功率不仅随距离增加而急剧下降，也随频率升高而急剧下降。这种随频率升高而出现的衰减对无线网络也有十分重要的影响。例如，这意味着从频率为 <span data-gap="692-1">[…]</span> 的固定带宽信道切换到频率为 <span data-gap="692-2">[…]</span> 的类似信道后，在 <span data-gap="692-4">[…]</span> 处接收到的功率将降至原来的 <span data-gap="692-3">[…]</span> 分之一！因此，较高频率的信道往往用于较短的通信距离，较低频率的信道则通常用于覆盖更远的距离。

<a id="b48"></a>

[图 7.7](net-7-2.md#b50) 展示了无线通信的另一个重要特性，即多径信号。在图中，发射机发出的无线电信号有一部分沿直达的视距路径到达接收机，[图 7.7](net-7-2.md#b50)(a) 用接收到的绿色脉冲示意这部分信号。不过，发出的信号还会被环境中的物体（如建筑物）反射。由于反射脉冲从发射机到接收机所走的距离更长，它们会在稍晚的不同时间到达接收机。[图 7.7](net-7-2.md#b50)(b) 用红色和紫色脉冲表示这些经多条路径收到的信号。由于多径传播，发送方在某一给定时刻发出的信号，到了接收方却分散在一段时间内陆续收到。显然，多径效应会使接收机重建原始发送信号的工作变得更加复杂。

<a id="b50"></a>

![图 7.7 · （a）视距（LoS）信号（b）视距信号和反射信号的接收 — 视距路径的绿色脉冲最先到达汽车。图（b）中，高楼与厂房反射的红色、紫色脉冲随后依次到达。](../../assets/net/drawings/fig-7-7-zh.svg)

<a id="b49"></a>

[图 7.7](net-7-2.md#b50)： （a）视距（LoS）信号（b）视距信号和反射信号的接收

<a id="b51"></a>

多径效应还限制了发射机改变发送信号的最高速率，从而限制了发射机传输比特的速率。[图 7.8](net-7-2.md#b53) 展示了发送方发出的两个脉冲。发射机发送相邻信号或脉冲的时间间隔必须足够长，使接收机在收到下一个视距信号或脉冲之前，已经收到当前的视距信号（[图 7.8](net-7-2.md#b53) 中的绿色脉冲）及其全部多径反射信号（红色和紫色脉冲）。否则，两个脉冲及其反射信号就会在接收端的时间轴上混杂在一起。这种由接收机决定的、发送方信号两次变化之间所需的最小时间间隔，称为接收机的相干时间。

<a id="b53"></a>

![图 7.8 · 多径反射决定相干时间 — 每个发射脉冲对应一个直达脉冲和两个较晚的反射脉冲。相干时间标在接收端的第一组脉冲下方。](../../assets/net/drawings/fig-7-8-zh.svg)

<a id="b52"></a>

[图 7.8](net-7-2.md#b53)： 多径反射决定相干时间

<a id="b54"></a>

### 天线与多输入多输出（MIMO）技术

<a id="b55"></a>

今天大多数无线蜂窝网络和 WiFi 网络的基站及设备所配备的天线，跟你祖父母那一辈（甚至你父母那一辈）用过的天线已经大不相同了！从 21 世纪初开始，无线网络逐渐从发射端和接收端各配一根天线的系统，转向在收发两端都使用多根天线的多输入多输出（MIMO）天线系统。我们将看到，这些创新的 MIMO 技术使无线电网络得以显著提高发射端与接收端之间的链路吞吐量（每秒成功接收的比特数）。接收端使用多根天线有一个显而易见的好处。粗略地说，采用 $N$ 根接收天线，接收信号的总功率就能达到原来的 $N$ 倍。不过，MIMO 系统的本领可远不止这些！

<a id="b56"></a>

MIMO 系统采用以下两种有根本区别的方式之一，利用发射天线和接收天线之间的多条传播路径，从而取得相对于单天线系统的优势。

<a id="b57"></a>

- MIMO 空间分集。MIMO 空间分集技术从发射端向接收端发送多路冗余信息流。它利用了这样一个事实，即无线电信号从一根或多根发射天线沿不同的物理路径传播到一根或多根接收天线时，会遭受不同的损伤（如多径效应）。这项技术对抗多径衰落的不利影响至关重要。所谓多径衰落，是指建筑物、树木和其他障碍物对信号的反射导致信号强度发生变化。MIMO 系统通过不同路径接收信号的多个副本，再将这些信号合并，使信号强度尽可能大、差错率尽可能低。即使天线之间可能只相距几厘米（如手机上的天线），经不同路径接收的信号所经历的信道条件也可能大不相同。

<a id="b58"></a>

[图 7.9](net-7-2.md#b60)(a) 展示了使用一根发射天线和两根接收天线的情形。也可以利用多根发射天线实现空间分集，不过这里我们只关注最简单的情况。关于更一般的情形，可参阅 \[Halperin 2010\] 中通俗易懂的介绍。

<a id="b60"></a>

![图 7.9 · 简单的 MIMO 示例。（a）空间分集（b）空间复用 — （a）一根天线发出 x，两根天线分别接收。（b）两根天线分别发出两路信号，每根接收天线得到两路信号的叠加。H 的第一下标代表发射天线，第二下标代表接收天线。](../../assets/net/drawings/fig-7-9-zh.svg)

<a id="b59"></a>

[图 7.9](net-7-2.md#b60)： 简单的 MIMO 示例。（a）空间分集（b）空间复用

<a id="b61"></a>

假设发射机发送原始信号 <span style="border-bottom:1px dotted currentColor" data-gap="695-1"><em>x</em></span>。上方的天线接收到信号 <span style="border-bottom:1px dotted currentColor" data-gap="695-2"><em>y</em><sub>1</sub> = <em>H</em><sub>1,1</sub>(<em>x</em>)</span>，其中函数 <span style="border-bottom:1px dotted currentColor" data-gap="695-3"><em>H</em><sub>1,1</sub></span>() 表示发送信号在从唯一的发射天线传播到上方接收天线的过程中发生了怎样的变化（如幅度和相位的变化）。同样，下方的天线接收到另一个不同的信号 <span style="border-bottom:1px dotted currentColor" data-gap="695-4"><em>y</em><sub>2</sub> = <em>H</em><sub>1,2</sub>(<em>x</em>)</span>。可是，接收机该怎样处理收到的这两个不同信号呢？这就需要物理层的信号处理技术了。简单地把信号“加”在一起，实质上只是重现了单天线的多径效应。我们可以改为选择信噪比（SNR）最大的 $y_i$ 信号。也可以先对齐所接收信号的相位（传输过程可能引起相移），再将信号相干相加，或许还可以按两个信号的信噪比对各自的贡献加权。从多个接收信号中恢复原始信号有许多技术，这里只举了其中两种 \[Goldsmith 2005; Tze 2005\]。

<a id="b62"></a>

- MIMO 空间复用。在 MIMO 空间复用中，多路不同的信息流沿发射天线到接收天线之间的不同路径并行传输。[图 7.9](net-7-2.md#b60)(b) 给出了一个例子，由两根不同的发射天线分别发送两路不同的信息流 <span style="border-bottom:1px dotted currentColor" data-gap="696-1"><em>x</em><sub>1</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="696-2"><em>x</em><sub>2</sub></span>。在接收端，每根天线收到的信号都包含这两路信息流，其中各路分量所受的损伤各不相同。例如，上方接收天线收到的信号表示为 <span style="border-bottom:1px dotted currentColor" data-gap="696-3"><em>y</em><sub>1</sub> = <em>H</em><sub>1,1</sub>(<em>x</em><sub>1</sub>) + <em>H</em><sub>2,1</sub>(<em>x</em><sub>2</sub>)</span>，其中的加法表示信号在空中叠加，原始信号 <span style="border-bottom:1px dotted currentColor" data-gap="696-4"><em>x</em><sub>1</sub></span> 在到达上方接收天线的途中经历了 <span style="border-bottom:1px dotted currentColor" data-gap="696-5"><em>H</em><sub>1,1</sub></span>() 所表示的变换，而 <span style="border-bottom:1px dotted currentColor" data-gap="696-6"><em>x</em><sub>2</sub></span> 在到达这根天线的途中经历了 <span style="border-bottom:1px dotted currentColor" data-gap="696-7"><em>H</em><sub>2,1</sub></span>() 所表示的变换。下方天线收到的信号 <span style="border-bottom:1px dotted currentColor" data-gap="696-8"><em>y</em><sub>2</sub></span> 也可作类似解释。

<a id="b63"></a>

接收机的任务是根据接收到的信号 <span style="border-bottom:1px dotted currentColor" data-gap="696-11"><em>y</em><sub>1</sub></span>、<span style="border-bottom:1px dotted currentColor" data-gap="696-12"><em>y</em><sub>2</sub></span>，确定原始信号 <span style="border-bottom:1px dotted currentColor" data-gap="696-9"><em>x</em><sub>1</sub></span>、<span style="border-bottom:1px dotted currentColor" data-gap="696-10"><em>x</em><sub>2</sub></span>。当然，在实践中，$H_{1,1}$() 和 $H_{2,1}$() 都是未知的，不过如果收发双方相互配合，就可以对它们做出估计。再注意到[图 7.9](net-7-2.md#b60)(b) 中有两个方程（一个对应 <span style="border-bottom:1px dotted currentColor" data-gap="696-15"><em>y</em><sub>1</sub></span>，一个对应 <span style="border-bottom:1px dotted currentColor" data-gap="696-16"><em>y</em><sub>2</sub></span>）和两个未知量（<span style="border-bottom:1px dotted currentColor" data-gap="696-17"><em>x</em><sub>1</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="696-18"><em>x</em><sub>2</sub></span>），我们便能大致想到，接收机可以采用哪一类信号处理算法来算出原始信号 <span style="border-bottom:1px dotted currentColor" data-gap="696-19"><em>x</em><sub>1</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="696-20"><em>x</em><sub>2</sub></span>。在实践中，发送方还可以通过编码和调制，帮助接收方更准确地估计 <span style="border-bottom:1px dotted currentColor" data-gap="696-21"><em>x</em><sub>1</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="696-22"><em>x</em><sub>2</sub></span>。

<a id="b64"></a>

MIMO 信号处理技术的理论和实践远远超出了这里所能涵盖的范围。我们在这里的目标比较有限，只是介绍空间分集和空间复用，并让大家对构成 MIMO 系统基础的信号处理技术有个初步印象。如需更深入地了解，请参阅 \[Goldsmith 2005; Tze 2005; Halperin 2010\]。

<a id="b65"></a>

### 波束成形与定向天线

<a id="b66"></a>

波束成形是把发射信号定向送往特定用户或区域，避免向所有方向辐射信号。利用定向天线进行波束成形，能够增强接收端的信号强度，减少干扰，改善无线通信的整体性能。

<a id="b67"></a>

波束成形通常用天线阵列来实现。通过调节每根发射天线上信号的相位和幅度，系统可以使信号在期望的方向上相长干涉，在其他方向上相消干涉，从而形成一“束”无线电波。波束成形可以动态进行，系统根据用户的位置不断调整波束方向。这样，即使用户在移动，也能确保信号质量达到最佳。波束成形有以下好处。

<a id="b68"></a>

1\. 增强信号强度。波束成形将信号集中在特定方向上，增强了目标用户接收到的信号强度，从而提高数据速率，使连接更加可靠。

<a id="b69"></a>

2\. 减少干扰。波束成形尽量减少信号向非期望方向的泄漏，从而减少对其他用户的干扰。这可以改善设备密集环境中的通信性能。

<a id="b70"></a>

3\. 改善覆盖。定向波束能够扩大无线网络的覆盖区域，使覆盖区边缘的连接质量更好。

<a id="b71"></a>

4\. 增大容量。波束成形能更高效地利用可用频谱，从而提高网络的总容量，同时支持更多用户。

<a id="b72"></a>

波束成形广泛用于 WiFi、现代蜂窝网络和卫星通信。

<a id="b73"></a>

### 多用户 MIMO（MU-MIMO）

<a id="b74"></a>

到目前为止，上面对 MIMO 的讨论实际上都集中在单用户 MIMO（SU-MIMO）上，即在发射端和（或）接收端使用多根天线，向单台设备传输数据，如[图 7.10](net-7-2.md#b76)(a) 所示。在实践中，这类系统使用的天线数量不多，例如 WiFi 基站通常有 <span data-gap="698-1">[…]</span> 到 <span data-gap="698-2">[…]</span> 根天线。

<a id="b76"></a>

![图 7.10 · MU-MIMO 中的波束成形 — 左图中三路传输到达同一部手机。右图中天线阵列将多束信号同时指向楼宇、汽车和手机。](../../assets/net/drawings/fig-7-10-zh.svg)

<a id="b75"></a>

[图 7.10](net-7-2.md#b76)： MU-MIMO 中的波束成形

<a id="b77"></a>

在蜂窝网络中，MIMO 技术还用来从一个发送方向多个接收方同时发送数据。这称为多用户 MIMO（MU-MIMO），有时也称为大规模 MIMO。如[图 7.10](net-7-2.md#b76)(b) 所示，MU-MIMO 使用不同的天线子集，同时向多台不同的设备发送数据。每个天线子集又利用 MIMO 空间分集，向一台设备发送多个携带相同信息的信号。此外，MU-MIMO 还经常采用刚刚介绍过的波束成形技术，如[图 7.10](net-7-2.md#b76)(b) 所示。现代 <span style="border-bottom:1px dotted currentColor" data-gap="698-3">5G</span> 基站使用的 MU-MIMO 天线可以包含一个由多达 <span data-gap="698-4">[…]</span> 个波束成形发射单元组成的阵列，以及数量相同或相近的接收天线单元 \[Ericsson 2024; Samsung 2021\]。

<a id="b78"></a>

### 无线电频谱

<a id="b79"></a>

无线电频谱是电磁频谱中从 <span data-gap="698-5">[…]</span> Hz 到 <span data-gap="698-6">[…]</span> THz 的部分。无线电频谱被视为国家资产，因此其使用由各国自行监管，联合国的一个机构——国际电信联盟（ITU）——负责一定的协调工作（但不负责监管）。通常，一个国家会把无线电频谱中的特定频率范围划给特定用途。一张广受欢迎的海报（至少在无线电迷当中很“受欢迎”！）\[NTIA 2016\] 展示了美国无线电频谱在各种用途之间的分配情况，包括海上和航空无线电导航、地面调幅广播、调频广播和电视广播、卫星广播、无线电定位（如 GPS）、业余无线电、射电天文、气象雷达、消费类无线设备，当然也包括[第 7.3 节](net-7-3.md)至[第 7.6 节](net-7-6.md)将要介绍的无线网络。

<a id="b80"></a>

频谱的使用方式大致可分为两类。

<a id="b81"></a>

- 许可频谱。顾名思义，要在许可频段内使用发射机，必须先获得政府颁发的许可证。商业蜂窝网络提供商使用的频段就属于这一类（见 [表 7.1](net-7-2.md#b84)）。

<a id="b82"></a>

在许多国家，频谱通过频谱拍卖分配给商业蜂窝网络提供商。在印度、英国和美国，这类拍卖产生了数百亿至数千亿美元的许可费。商业购买频谱使用权价格高昂（运营蜂窝网络还要支付使用铁塔和土地的费用），其结果之一是，商业蜂窝服务提供商（与 WiFi 提供商等不同）给服务定价时必须确保既能收回全部成本，又有利润可赚。由于许可频谱稀缺且昂贵，人们正在开发新的频谱共享方法，允许非原有用户的设备（即与频谱持证方无关的设备）在特定规则和条件下使用原有用户获许可的频谱。例如，在美国，3.5 GHz 的 CBRS 频段（见 [表 7.1](net-7-2.md#b84)）允许蜂窝基站（非原有用户）在没有海军雷达（原有用户）使用该频谱时发射信号。人们正在探索多种方法，包括动态感知和利用当前闲置频谱的认知无线电方案。近期的一篇综述见 \[Parvini 2023\]。

<a id="b83"></a>

- 免许可频谱。部分频谱也可供免许可使用。这意味着机构和个人无须取得许可证，就可以购买和使用在免许可频谱上工作的设备（如车库门遥控器、婴儿监视器、微波炉等）和无线网络（尤其是 WiFi 网络）。不过，这些设备必须遵守使用规则，例如限制发射功率。此外，由于许多互不协调的设备都能在免许可频谱上发射信号，它们可能会相互干扰。在本章的各个部分，我们都将看到在免许可频谱上运行的无线网络如何采用多种不同的方法来避免、减轻和应对这种干扰。

<a id="b84"></a>

表 7.1： 美国无线网络最常用的频段（未列全，其他国家的频率略有不同）

> 校注　表 7.1 跨第 700、701 页。5 GHz 一行缺少标准名称。按第 723 页表 7.2 的频率列，802.11n、802.11ac、802.11ax 和 802.11be 均可使用这一频段。两表的列举范围不同，未将这份清单抄入空格。续页开头的 at lower speeds 接上一页低频段的说明。末行关于高速率的说明在左括号后截断，原页未给出可读的数值。

<a id="b85"></a>

| 频段（通称） | 网络类型 | 许可（L）或免许可（U） | 备注 |
| --- | --- | --- | --- |
| <span style="border-bottom:1px dotted currentColor" data-gap="700-1">2.4 GHz</span> | WiFi、蓝牙、Zigbee | U | WiFi：<span style="border-bottom:1px dotted currentColor" data-gap="700-2">802.11 b/g/n/ax</span>。见[第 7.3.2 节](net-7-3.md#b46)。蓝牙：见[第 7.6.1 节](net-7-6.md#b1)。 |
| <span style="border-bottom:1px dotted currentColor" data-gap="700-3">5 GHz</span> | WiFi | U | <span data-gap="700-4">[…]</span>。见[第 7.3.2 节](net-7-3.md#b46)。 |
| <span style="border-bottom:1px dotted currentColor" data-gap="700-5">6 GHz</span> | WiFi | U | <span style="border-bottom:1px dotted currentColor" data-gap="700-6">802.11</span> ax/be。见[第 7.3.2 节](net-7-3.md#b46)。 |
| <span data-gap="700-7">[…]</span>（蜂窝网络的各种“低频段”频率） | 蜂窝网络 | L | <span style="border-bottom:1px dotted currentColor" data-gap="700-8">2G/3G/4G/5G</span>。见[第 7.2.2 节](net-7-2.md#b88)。低频段的覆盖距离较远（<span style="border-bottom:1px dotted currentColor" data-gap="700-9">数十</span> 英里），但速率较低。 |
| （蜂窝网络的各种“中频段”频率） | 蜂窝网络 | L | <span style="border-bottom:1px dotted currentColor" data-gap="701-1">2G/3G/4G/5G</span>。见[第 7.3.3 节](net-7-3.md#b98)。中频段是兼顾覆盖距离 <span data-gap="701-2">[…]</span> 和传输速率 <span data-gap="701-3">[…]</span> 的“最佳平衡点”。 |
| <span style="border-bottom:1px dotted currentColor" data-gap="701-4">3.5 GHz</span> 公民宽带无线电服务（CBRS） | 蜂窝网络 | L/U | CBRS 也称为“专用 <span style="border-bottom:1px dotted currentColor" data-gap="701-5">5G</span>”。 |
| （蜂窝网络的各种“高频段”频率） | 蜂窝网络 | L | <span style="border-bottom:1px dotted currentColor" data-gap="701-6">5G</span>。见第 7.3.2 节。高频段的频率也称为“毫米波”频率，覆盖距离短（<span data-gap="701-7">[…]</span> 英里），但速率高（<span data-gap="701-8">[…]</span>）。 |

<a id="b86"></a>

[表 7.1](net-7-2.md#b84) 列出了无线网络中最常用的一些频段，并未穷尽所有频段。

<a id="b87"></a>

本节已经介绍了许多关于无线信道特性的知识，这些知识都将帮助我们理解无线网络的更高层次。不过，在结束对物理层的讨论之前，还需要介绍一个基础概念，即如何把来自链路层的比特转换为符号，再把符号转换为要发射的波形。

<a id="b88"></a>

## 7.2.2 编码与调制——从比特到符号再到波形

<a id="b89"></a>

本小节将沿协议栈向“上”移动一点（仍在物理层内），讨论无线发射机如何将待传输的比特分组，组成一个个“符号”，再将这些符号编码为波形，通过无线信道发射出去。在接收机一端，则从收到的波形中提取符号，并将其还原成比特。

<a id="b90"></a>

[图 7.11](net-7-2.md#b92) 展示了物理层发送与接收的主要步骤。在发射机一端，数据比特从上面的链路层交给物理层。随后，这些比特经过处理，转换为电磁波形，通过信道传播到接收机，再在那里还原成比特，由物理层交给链路层。理想情况下，这些比特还应尽可能快地通过这条处理和传输流水线。

<a id="b92"></a>

![图 7.11 · 物理层发送与接收的主要步骤 — 数据比特依次经过编码、调制、射频发射、含噪信道、射频接收、解调和解码。虚线表示反馈给发射端的信道信息。](../../assets/net/drawings/fig-7-11-zh.svg)

<a id="b91"></a>

[图 7.11](net-7-2.md#b92)： 物理层发送与接收的主要步骤

<a id="b93"></a>

### 物理层编码

<a id="b94"></a>

在第一步（“编码”）中，可以扩充来自链路层的原始数据比特。例如，最简单的做法是在原有比特中加入它们的冗余副本，以防部分传输比特被信道噪声损坏。特别要注意，这里在物理层添加的比特，是在链路层已经添加的检验和或 CRC 比特之外另加的。我们在 [第 6 章](net-6.md) 中研究过那些链路层比特。如果链路层帧包含检验和或 CRC 比特，物理层会把这些比特与链路层帧中的其他比特完全同等地对待。因此，这些比特本身也可能受到物理层新增比特的保护！

<a id="b95"></a>

还可以重新排列要传输的比特，例如，将冗余比特分散在待传输的比特中，使一次突发噪声不至于影响同一个比特的全部副本。随后，接收机逆向执行编码步骤，恢复原始比特流。例如，下面这 8 个原始数据比特

<a id="b96"></a>

$$
b_1\,b_2\,b_3\,b_4\,b_5\,b_6\,b_7\,b_8
$$

<a id="b97"></a>

可以扩充为 <span style="border-bottom:1px dotted currentColor" data-gap="703-4">16 位</span>（其中 $b_i'$ 表示第 $i$ 个比特的副本）：

<a id="b98"></a>

$$
b_1\,b_1'\;b_2\,b_2'\;b_3\,b_3'\;b_4\,b_4'\;b_5\,b_5'\;b_6\,b_6'\;b_7\,b_7'\;b_8\,b_8'
$$

<a id="b99"></a>

随后打乱次序，得到：

<a id="b100"></a>

<span data-gap="703-6">[…]</span>

<a id="b101"></a>

例如，如果传输时连续 3 个比特遭遇突发干扰（其中 <span data-gap="703-7">[…]</span> 表示接收机无法从收到的信号中提取出的比特）：

<a id="b102"></a>

<span data-gap="703-8">[…]</span>

<a id="b103"></a>

那么，接收机把收到的比特恢复到打乱前的次序后，得到：

<a id="b104"></a>

<span data-gap="704-1">[…]</span>

<a id="b105"></a>

即使发生了突发差错，接收机仍有足够的已接收比特来恢复原来的 8 个数据比特。还有许多更精巧的编码技术，效率比上面演示的简单冗余编码更高。事实上，有些课程整门课都在讲这个主题，见 \[Goldsmith 2005\]。

> 校注　第 703 至 704 页缺少打乱次序后的比特串、接收结果和复原次序后的比特串。要从这个例子中的突发差错恢复数据，每个原始比特及其副本中至少要有一个接收成功。满足这个条件的排列有多种，无法据此确定原例的排列及出错位置。

<a id="b106"></a>

最后请注意，[图 7.11](net-7-2.md#b92) 顶部从接收机指向发射机的虚线箭头表示接收机的反馈。发射机利用这些反馈，在不断变化的无线信道条件下选择最适合当前情况的调制技术。稍后在本节末尾，我们将讨论这个主题。

<a id="b107"></a>

### 调制——振幅、频率与相位

<a id="b108"></a>

调制是无线发射机物理层的核心。调制过程从 [图 7.11](net-7-2.md#b92) 所示的编码模块取得编码后的比特，再生成承载这些比特信息的波形。

<a id="b109"></a>

如 [图 7.12](net-7-2.md#b111) 所示，将信息编码到无线电信号（有时称为载波信号）中有 3 种常用方法。每种方法都通过改变或“调制”我们在 [第 7.2.1 节](net-7-2.md#b1) 中讨论的无线电波的 3 种基本特性之一来编码信息，这些特性就是信号的振幅、频率和相位。

<a id="b111"></a>

![图 7.12 · 振幅、频率和相位调制 — 相同的比特序列 0 0 1 0 1 1 分别调制载波的振幅、频率和相位。红色表示 0，蓝色表示 1。](../../assets/net/drawings/fig-7-12-zh.svg)

<a id="b110"></a>

[图 7.12](net-7-2.md#b111)： 振幅调制、频率调制和相位调制

<a id="b112"></a>

- 振幅调制。在振幅调制（也称为幅移键控，ASK）中，通过让载波信号的振幅在几个离散值之间变化，将比特值编码到载波信号中。[图 7.12](net-7-2.md#b111) 中的“振幅调制”时间轴展示了如何将载波信号的振幅分别设为 <span style="border-bottom:1px dotted currentColor" data-gap="705-3">0</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="705-4">1</span>，来编码图中顶部所示的、需要在不同时间段内传输的 <span style="border-bottom:1px dotted currentColor" data-gap="705-1">比特 0</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="705-2">比特 1</span>。

<a id="b113"></a>

- 频率调制。在频率调制（也称为频移键控，FSK）中，通过在不同的时间段改变载波信号的频率，将比特值编码到载波信号中。[图 7.12](net-7-2.md#b111) 中的“频率调制”时间轴展示了如何将信号频率设为两个频率之一，来编码 <span style="border-bottom:1px dotted currentColor" data-gap="705-5">比特 0</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="705-6">比特 1</span>。

<a id="b114"></a>

- 相位调制。在相位调制（也称为相移键控，PSK）中，通过在不同的时间段改变载波信号的相位，将比特值编码到载波信号中。在 [图 7.12](net-7-2.md#b111) 的“相位调制”时间轴上，红色信号在一个时间段开始时取值为零且正在上升，在本例中，这个相位编码的是 <span style="border-bottom:1px dotted currentColor" data-gap="705-7">比特 0</span>。蓝色曲线与红色曲线的相位相差 <span style="border-bottom:1px dotted currentColor" data-gap="705-8">180</span> 度，在一个时间段开始时取值为零且正在下降，编码的是 <span style="border-bottom:1px dotted currentColor" data-gap="705-9">比特 1</span>。

<a id="b115"></a>

从这些例子可以看出，接收机只需测量无线电信号的振幅、频率或相位，就能确定发射机的模拟无线电信号中编码的比特值是 <span style="border-bottom:1px dotted currentColor" data-gap="705-10">0</span> 还是 <span style="border-bottom:1px dotted currentColor" data-gap="705-11">1</span>。注意，检测 <span data-gap="705-12">[…]</span> 的能力

<a id="b116"></a>

### 正交相移键控（QPSK）

<a id="b117"></a>

[图 7.12](net-7-2.md#b111) 中的例子展示了如何用振幅、频率或相位的两个取值来编码单个比特的值。但为什么要止步于两个取值呢？为什么不用两个以上的振幅、相位或频率取值来编码更多的值呢？又为什么不同时调制振幅、相位或频率，以编码更多信息呢？这些问题的答案正是为 <span style="border-bottom:1px dotted currentColor" data-gap="706-1">4G/5G</span>、WiFi、蓝牙等无线网络制定的现代物理层调制技术标准的核心。

<a id="b118"></a>

因此，接下来我们考虑把 [图 7.11](net-7-2.md#b92) 中编码模块输出的串行比特两两分组，每组两个比特。如果两个连续的比特是一个 <span style="border-bottom:1px dotted currentColor" data-gap="706-2">0</span> 后面跟着另一个 <span style="border-bottom:1px dotted currentColor" data-gap="706-3">0</span>，就把它们组成一个符号 <span style="border-bottom:1px dotted currentColor" data-gap="706-4">“00”</span>。如果是一个 <span style="border-bottom:1px dotted currentColor" data-gap="706-5">0</span> 后面跟着一个 <span style="border-bottom:1px dotted currentColor" data-gap="706-6">1</span>，就组成另一个符号 <span style="border-bottom:1px dotted currentColor" data-gap="706-7">“01”</span>。如果是一个 <span style="border-bottom:1px dotted currentColor" data-gap="706-8">1</span> 后面跟着一个 <span style="border-bottom:1px dotted currentColor" data-gap="706-9">0</span>，就组成符号 <span style="border-bottom:1px dotted currentColor" data-gap="706-10">“10”</span>。如果是一个 <span style="border-bottom:1px dotted currentColor" data-gap="706-11">1</span> 后面跟着一个 <span style="border-bottom:1px dotted currentColor" data-gap="706-12">1</span>，就组成符号 <span style="border-bottom:1px dotted currentColor" data-gap="706-13">“11”</span>。现在，发射机传输比特流的任务就转换成了传输符号的任务。由于可以传输的符号有 4 种取值 <span style="border-bottom:1px dotted currentColor" data-gap="706-14">（“00”、“01”、“10”和“11”）</span>，恰好可以用 4 个不同的相移值来表示。这种用 4 个相位值编码 4 种不同符号（分别表示 4 种不同的两比特组合）的方法称为正交相移键控（QPSK），如 [图 7.13](net-7-2.md#b120) 所示。

<a id="b120"></a>

![图 7.13 · 正交相移键控（QPSK） — 四种等幅信号分别表示 00、01、10、11。右图按 00、01、10、01、11、11 的顺序发送。](../../assets/net/drawings/fig-7-13-zh.svg)

<a id="b119"></a>

[图 7.13](net-7-2.md#b120)： 正交相移键控（QPSK）

<a id="b121"></a>

注意，在 QPSK 中，所有信号的振幅都相同，但相位依次相差 <span style="border-bottom:1px dotted currentColor" data-gap="707-1">90</span> 度，分别为 <span style="border-bottom:1px dotted currentColor" data-gap="707-2">45°</span>（红色）、<span style="border-bottom:1px dotted currentColor" data-gap="707-3">135°</span>（绿色）、<span style="border-bottom:1px dotted currentColor" data-gap="707-4">225°</span>（蓝色）和 <span style="border-bottom:1px dotted currentColor" data-gap="707-5">315°</span>（紫色）。接收机只需测量信号的相位，就能判定正在传输的是 4 个符号中的哪一个。还要注意，符号处理速率只有比特率的一半，因此，与逐比特处理信号相比，留给每个符号进行信号处理的时间更长。你可以在 https://www.geogebra.org/m/enkymjtg 这个有趣的交互式网站上学习 QPSK 信号，并亲自动手试一试。

<a id="b122"></a>

QPSK 中的 4 个符号可以用一种称为星座图的图简洁地表示出来。星座图上的一个点表示符号的相位（从正东方向，即 <span style="border-bottom:1px dotted currentColor" data-gap="707-6">3 点钟</span> 的位置开始，沿逆时针方向量取的角度）和振幅（用该点到原点的距离表示）。[图 7.14](net-7-2.md#b124) 中的红点表示 4 个 QPSK 符号。例如，位于右上象限的符号的相位为 <span style="border-bottom:1px dotted currentColor" data-gap="707-7">45</span> 度。正如我们所料，[图 7.14](net-7-2.md#b124) 所示的 4 个 QPSK 符号的相位仍然分别为 <span style="border-bottom:1px dotted currentColor" data-gap="707-8">45°</span>、<span style="border-bottom:1px dotted currentColor" data-gap="707-9">135°</span>、<span style="border-bottom:1px dotted currentColor" data-gap="707-10">225°</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="707-11">315°</span>，而且振幅都相同。

<a id="b124"></a>

![图 7.14 · QPSK 星座图 — 四个等幅符号相对于水平正轴的逆时针相位是 45°、135°、225° 和 315°。](../../assets/net/drawings/fig-7-14-zh.svg)

<a id="b123"></a>

[图 7.14](net-7-2.md#b124)： QPSK 星座图——四个符号分别用相位不同、幅度相同的四种信号波形表示

<a id="b125"></a>

### 正交幅度调制（QAM）

<a id="b126"></a>

在 QPSK 中，只调制信号的相位。在正交幅度调制（QAM）中，则同时调制信号的相位和幅度。用星座图可以很直观地说明 QAM。[图 7.15](net-7-2.md#b128) 给出了 <span style="border-bottom:1px dotted currentColor" data-gap="708-1">4-QAM</span>、<span style="border-bottom:1px dotted currentColor" data-gap="708-2">16-QAM</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="708-3">64-QAM</span> 的星座图。“-QAM”前面的数字表示该种 QAM 的符号数。<span style="border-bottom:1px dotted currentColor" data-gap="708-4">4-QAM</span> 本质上与 QPSK 相同，有 <span style="border-bottom:1px dotted currentColor" data-gap="708-5">4</span> 个符号。[图 7.15](net-7-2.md#b128) 还给出了每个符号所编码的比特值，其中 <span style="border-bottom:1px dotted currentColor" data-gap="708-7">4-QAM</span> 为 <span style="border-bottom:1px dotted currentColor" data-gap="708-6">2 位</span>，<span style="border-bottom:1px dotted currentColor" data-gap="708-9">16-QAM</span> 为 <span style="border-bottom:1px dotted currentColor" data-gap="708-8">4 位</span>，<span style="border-bottom:1px dotted currentColor" data-gap="708-11">64-QAM</span> 为 <span style="border-bottom:1px dotted currentColor" data-gap="708-10">6 位</span>。<span style="border-bottom:1px dotted currentColor" data-gap="708-15">4G/5G</span> 和 WiFi 网络采用了 <span style="border-bottom:1px dotted currentColor" data-gap="708-12">16-QAM</span>、<span style="border-bottom:1px dotted currentColor" data-gap="708-13">64-QAM</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="708-14">256-QAM</span>，而在 <span style="border-bottom:1px dotted currentColor" data-gap="708-17">WiFi 6</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="708-18">WiFi 7</span> 标准中，还出现了更高阶的 QAM <span style="border-bottom:1px dotted currentColor" data-gap="708-16">（1024-QAM）</span>。

<a id="b128"></a>

![图 7.15 · WiFi 的 4-QAM、16-QAM 和 64-QAM 星座编码 — 三个星座图中的红点表示符号，点上方标有对应比特。各图的横纵轴均通过星座中心。](../../assets/net/drawings/fig-7-15-zh.svg)

> 校注　图 7.15 的 64-QAM 星座图中，第五列八个标签在原图里都只有 5 位。按图中的格雷码顺序，前一组应为 110，图中保留原标注 10。

<a id="b127"></a>

[图 7.15](net-7-2.md#b128)： 4-QAM、16-QAM 和 64-QAM 星座图中的比特编码（用于 WiFi）

<a id="b129"></a>

星座图还能帮助我们进一步理解，噪声怎样引起比特差错（更准确地说，是符号差错）。考虑 [图 7.16](net-7-2.md#b131) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="708-19">16-QAM</span> 星座图，假设发送方发出实心红点所示的符号 <span style="border-bottom:1px dotted currentColor" data-gap="708-20">“1111”</span>。由于接收端的电磁噪声和测量噪声不断变化，每次发送 <span style="border-bottom:1px dotted currentColor" data-gap="709-1">“1111”</span> 信号时，接收端得到的幅度和相位都会有所不同。[图 7.16](net-7-2.md#b131) 中的黄色圆点代表接收端可能测得的各组幅度和相位值。大多数黄色圆点所对应的幅度和相位都更接近符号 <span style="border-bottom:1px dotted currentColor" data-gap="709-2">“1111”</span> 的幅度和相位，离星座图中其他任何符号都更远。在这些情况下，接收机都能正确推断出原先发送的符号为 <span style="border-bottom:1px dotted currentColor" data-gap="709-3">“1111”</span>。不过要注意，有一个接收信号离符号 <span style="border-bottom:1px dotted currentColor" data-gap="709-4">“1011”</span> 比离符号“1111”更近。这时，接收机会错误地推断发送的是符号 <span style="border-bottom:1px dotted currentColor" data-gap="709-5">“1011”</span>，而实际发送的是符号 <span style="border-bottom:1px dotted currentColor" data-gap="709-6">“1111”</span>，于是就发生了一次符号接收差错。

<a id="b131"></a>

![图 7.16 · 16-QAM 的发送与接收信号 — 红点是发送符号 1111，黄色点是接收信号。最右侧的一个黄色点更靠近 1011。](../../assets/net/drawings/fig-7-16-zh.svg)

<a id="b130"></a>

[图 7.16](net-7-2.md#b131)： 采用 16-QAM 调制的发送信号与接收信号之比较

<a id="b132"></a>

### 自适应调制

<a id="b133"></a>

[图 7.15](net-7-2.md#b128) 和[图 7.16](net-7-2.md#b131) 还表明，随着 QAM 阶数升高，星座图中的点排列得越来越密，噪声和接收机测量误差的影响就会更加明显。由此，符号差错率会升高，比特差错率也会随之升高。乍看之下，传输速率似乎总是越高越好，因而采用更高阶的 QAM 似乎也总是个好主意，可一旦差错率过高，情况就并非如此了！这一观察结果为物理层无线通信提供了一条宝贵的启示，即发射机和接收机选择与信道条件相适应的调制技术非常重要。

<a id="b134"></a>

[图 7.17](net-7-2.md#b136) 说明了这一点。假设目标是把比特差错率（BER）保持在 <span data-gap="710-1">[…]</span> 以下。当然，在满足这一约束的同时，我们还希望实现尽可能高的比特率。[图 7.17](net-7-2.md#b136) 表明，如果信噪比（SNR，以 dB 为单位）低于 <span data-gap="710-2">[…]</span>，就应使用 <span style="border-bottom:1px dotted currentColor" data-gap="710-3">4-QAM</span>。如果信噪比介于 <span data-gap="710-4">[…]</span> 和 <span data-gap="710-5">[…]</span> 之间，就可以使用 <span style="border-bottom:1px dotted currentColor" data-gap="710-6">16-QAM</span>，比特率也相应提高。如果信噪比高于 <span data-gap="710-7">[…]</span>，就可以使用 <span style="border-bottom:1px dotted currentColor" data-gap="710-8">64-QAM</span>。随着信噪比随时间变化，发射机和接收机可以动态改变所用的调制技术，在满足 BER 约束的前提下，实现当时所能达到的最高吞吐量。当然，这要求收发双方协同测量并报告 BER 和 SNR，还要协调调制技术的切换。学习 4G/5G 无线网络时，我们将看到具体是怎样做的。

> 校注　读图 7.17 时，可在目标 BER 处画一条水平线。它与 16-QAM、64-QAM 曲线交点的横坐标，分别给出可改用这两种调制方式的 SNR 门限。原页缺少目标 BER，图中也没有标出这条水平线，因此两个门限都无法唯一确定。

> 中文第 8 版第 371 页　（仅供参校）第 8 版图 7-3 比较 BPSK、QAM16 和 QAM256，本版图 7.17 比较 4-QAM、16-QAM 和 64-QAM，不能据旧图推定本版的信噪比阈值。

<a id="b136"></a>

![图 7.17 · 4-QAM、16-QAM 和 64-QAM 的信噪比与比特差错率 — 横轴是信噪比，单位为 dB。纵轴按对数刻度表示比特差错率。蓝色实线、红色点线、绿色虚线依次表示 4-QAM、16-QAM、64-QAM。](../../assets/net/drawings/fig-7-17-zh.svg)

<a id="b135"></a>

[图 7.17](net-7-2.md#b136)： 4-QAM、16-QAM 和 64-QAM 的信噪比与比特差错率的关系

<a id="b137"></a>

至此，我们结束了对无线网络物理层的讨论。我们已经学了不少内容！正如本节一开始所说，无线网络就是这样一个例子，在这里，很难用几个简单易懂的概念就把低层的功能抽象掉。如果你的专业是计算机科学，无线网络物理层对你来说可能是一个相当陌生的领域。尽管如此，本节学到的物理层概念将为你更深入、更全面地理解无线网络打下很好的基础。
