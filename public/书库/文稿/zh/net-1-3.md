# 1.3 网络核心

原版第 64–81 页 · [English](../en/net-1-3.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-1-3.html)

参校 · 中文第 8 版第 34 页 · 1.3 网络核心

<a id="b0"></a>

考察过因特网的边缘后，现在让我们深入网络核心，看看这个由分组交换机和链路交织而成、把因特网中各个端系统互连起来的网状结构。[图 1.10](net-1-3.md#b2) 用带阴影的粗线突出了网络核心。

<a id="b2"></a>

![图 1.10 · 网络核心 — 蓝色粗线标出网络核心中路由器之间的链路。细线表示接入设备和端系统的连接。](../../assets/net/drawings/fig-1-10-zh.svg)

<a id="b1"></a>

[图 1.10](net-1-3.md#b2)： 网络核心

<a id="b3"></a>

## 1.3.1 分组交换

<a id="b4"></a>

在网络应用中，端系统彼此交换报文。报文可以包含应用设计者想要的任何内容。报文可以起控制作用（例如 [图 1.2](net-1-1.md#b22) 中握手实例里的“你好”消息），也可以携带数据，如一封电子邮件、一幅 JPEG 图像或一个 <span style="border-bottom:1px dotted currentColor" data-gap="65-1">MP3</span> 音频文件。为了将报文从源端系统发送到目的端系统，源端系统把长报文分成较小的数据块，称为分组。从源到目的地，每个分组都要经过通信链路和分组交换机（主要有路由器和链路层交换机两类）。分组在每条通信链路上都以该链路的全部传输速率传输。因此，如果源端系统或分组交换机正在一条传输速率为 <span style="border-bottom:1px dotted currentColor" data-gap="65-3"><em>R</em> bits/sec</span> 的链路上发送一个长 <span style="border-bottom:1px dotted currentColor" data-gap="65-2"><em>L</em></span> 比特的分组，传输该分组所需的时间就是 <span style="border-bottom:1px dotted currentColor" data-gap="65-4"><em>L</em>/<em>R</em></span> 秒。

> 中文第 8 版第 35 页　旧版用 R 表示链路传输速率，单位为比特/秒。长度为 L 比特的分组占用链路 L/R 秒。

<a id="b5"></a>

### 存储转发传输

<a id="b6"></a>

大多数分组交换机在链路的输入端采用存储转发传输方式。所谓存储转发传输，是指分组交换机必须先接收到整个分组，才能开始将分组的第一个比特传输到出链路上。为了更详细地探讨存储转发传输，我们来考察一个简单的网络，其中两个端系统通过一台路由器相连，如 [图 1.11](net-1-3.md#b8) 所示。路由器的任务是把到达的分组交换到一条出链路上，因此通常有许多条链路与它相连。在这个简单的例子中，路由器的任务相当简单，只需把分组从一条链路（入链路）转到与它相连的仅有的另一条链路上。在这个例子中，源要向目的地发送三个分组，每个分组含 <span style="border-bottom:1px dotted currentColor" data-gap="65-5"><em>L</em></span> 比特。在 [图 1.11](net-1-3.md#b8) 所示的时刻，源已经发出了分组 <span style="border-bottom:1px dotted currentColor" data-gap="65-6">1</span> 的一部分，分组 <span style="border-bottom:1px dotted currentColor" data-gap="65-7">1</span> 的前端已经到达路由器。由于路由器采用存储转发方式，此时它还不能把已经收到的比特发送出去，必须先把分组的比特缓存（即“存储”）起来。只有在收到该分组的全部比特后，路由器才能开始将分组发送（即“转发”）到出链路上。 为了进一步理解存储转发传输，我们来计算一下，从源开始发送分组到目的地收到整个分组，究竟经过了多长时间。（这里暂不考虑传播时延，即比特以接近光速的速度穿过导线所需的时间。我们将在 [第 1.4 节](net-1-4.md) 讨论这种时延。）源在时刻 <span style="border-bottom:1px dotted currentColor" data-gap="66-1">0</span> 开始发送。到 <span style="border-bottom:1px dotted currentColor" data-gap="66-2"><em>L</em>/<em>R</em></span> 秒时，源已经发完了整个分组，路由器也已经接收并存储了整个分组（因为没有传播时延）。在 <span style="border-bottom:1px dotted currentColor" data-gap="66-3"><em>L</em>/<em>R</em></span> 秒这一时刻，路由器刚好收到整个分组，可以开始将分组发送到通往目的地的出链路上。到时刻 <span style="border-bottom:1px dotted currentColor" data-gap="66-4">2<em>L</em>/<em>R</em></span>，路由器已经发完了整个分组，目的地也已收到整个分组。因此，总时延为 <span style="border-bottom:1px dotted currentColor" data-gap="66-5">2<em>L</em>/<em>R</em></span>。如果交换机一收到比特就立即转发（无须先收到整个分组），那么由于比特在路由器处没有滞留，总时延就会是 <span style="border-bottom:1px dotted currentColor" data-gap="66-6"><em>L</em>/<em>R</em></span>。不过，正如我们将在 [第 1.4 节](net-1-4.md) 讨论的，路由器需要先接收、存储并处理整个分组，然后才能转发。

<a id="b8"></a>

![图 1.11 · 存储转发分组交换 — 源按顺序发送三个分组。路由器已缓存分组 1 的前端，要等其余比特全部到达才能转发。](../../assets/net/drawings/fig-1-11-zh.svg)

<a id="b7"></a>

[图 1.11](net-1-3.md#b8)： 存储转发分组交换

<a id="b9"></a>

现在我们来计算一下，从源开始发送第一个分组，到目的地收到全部三个分组，需要经过多长时间。和前面一样，在时刻 <span style="border-bottom:1px dotted currentColor" data-gap="66-7"><em>L</em>/<em>R</em></span>，路由器开始转发第一个分组。而同样在时刻 <span style="border-bottom:1px dotted currentColor" data-gap="66-8"><em>L</em>/<em>R</em></span>，源刚好发完第一个分组，因而也将开始发送第二个分组。于是，到时刻 <span style="border-bottom:1px dotted currentColor" data-gap="66-9">2<em>L</em>/<em>R</em></span>，目的地已收到第一个分组，路由器已收到第二个分组。类似地，到时刻 <span style="border-bottom:1px dotted currentColor" data-gap="66-10">3<em>L</em>/<em>R</em></span>，目的地已收到前两个分组，路由器已收到第三个分组。最后，到时刻 <span style="border-bottom:1px dotted currentColor" data-gap="66-11">4<em>L</em>/<em>R</em></span>，目的地已经收到全部三个分组了！

> 中文第 8 版第 35 页　在旧版的两段等速链路例子中，忽略传播时延，三个分组分别在 2L/R、3L/R、4L/R 时刻收齐。后两个分组可以与前一个分组在不同链路上同时传输。

<a id="b10"></a>

现在来考虑一般情形。沿一条由 $N$ 条链路组成的路径从源向目的地发送一个分组，每条链路的速率均为 <span style="border-bottom:1px dotted currentColor" data-gap="66-13"><em>R</em></span>（因此，源与目的地之间有 $N-1$ 台路由器）。运用与上面相同的推理，可得端到端时延为

<a id="b11"></a>

$$
d_{\text{end-end}}=N\frac{L}{R}\tag{1.1}
$$

<a id="b12"></a>

现在你不妨试着求一求，沿着依次相连的 $N$ 条链路发送 $P$ 个分组，时延会是多少。

> 中文第 8 版第 36 页　旧版式（1-1）给出单个分组经过 N 条等速链路的时延 d\_end-end = NL/R。随后的提问将分组数记为 P，链路数仍为 N。

<a id="b13"></a>

### 排队时延与丢包

<a id="b14"></a>

每台分组交换机都连接着多条链路。对于每条相连的链路，分组交换机都设有一个输出缓存（也称为输出队列），用来存放路由器即将发往该链路的分组。输出缓存在分组交换中起着关键作用。如果一个到达的分组需要发往某条链路，却发现该链路正忙于传输另一个分组，那么刚到达的分组就必须在输出缓存中等待。于是，除了存储转发时延外，分组还会经历输出缓存中的排队时延。这些时延是变化的，取决于网络中的拥塞程度。由于缓存空间有限，一个分组到达时，缓存中可能已经挤满了其他等候传输的分组。这时就会发生分组丢失，即刚到达的分组或某个已经在队列中的分组将被丢弃。

<a id="b15"></a>

[图 1.12](net-1-3.md#b17) 展示了一个简单的分组交换网。与 [图 1.11](net-1-3.md#b8) 一样，图中用立体块表示分组，块的宽度表示分组所含的比特数。图中所有块的宽度都相同，因此所有分组的长度也相同。假设主机 A 和 B 正在向主机 E 发送分组。主机 A 和 B 先沿着 <span style="border-bottom:1px dotted currentColor" data-gap="67-4">100 Mbps</span> 的以太网链路把各自的分组发送给第一台路由器，路由器再将这些分组导向速率为 <span style="border-bottom:1px dotted currentColor" data-gap="67-5">15 Mbps</span> 的链路。如果在短短一段时间内，分组到达路由器的速率（换算成每秒比特数后）超过 <span style="border-bottom:1px dotted currentColor" data-gap="67-6">15 Mbps</span>，分组就会在发往该链路之前在该链路的输出缓存中排队，路由器处便会发生拥塞。例如，假如主机 A 和 B 同时各自一口气接连发出五个分组，那么其中大多数分组都要在队列中等上一段时间。其实，这与日常生活中的许多情形完全一样，比如我们在银行柜台前排队等候办理业务，或是在收费站前排队等候。我们将在 [第 1.4 节](net-1-4.md) 中更详细地考察这种排队时延。

<a id="b17"></a>

![图 1.12 · 分组交换 — 主机 A 和 B 通过 100 Mbps 以太网发送分组。两路分组在速率为 15 Mbps 的出链路前排队。](../../assets/net/drawings/fig-1-12-zh.svg)

<a id="b16"></a>

[图 1.12](net-1-3.md#b17)： 分组交换

<a id="b18"></a>

### 转发表与路由选择协议

<a id="b19"></a>

前面说过，路由器从与它相连的一条通信链路上接收分组，再把该分组转发到与它相连的另一条通信链路上。但是，路由器如何确定应该把这个分组转发到哪条链路上呢？实际上，不同类型的计算机网络采用不同的分组转发方式。这里我们简要介绍因特网中的做法。

<a id="b20"></a>

在因特网中，每个端系统都有一个称为 IP 地址的地址。源端系统想要向目的端系统发送分组时，会把目的端系统的 IP 地址放入分组的首部。与邮政地址一样，这个地址也具有层次结构。当分组到达网络中的某台路由器时，路由器会检查分组目的地址的一部分，并将该分组转发给一台相邻路由器。更具体地说，每台路由器都有一张转发表，将目的地址（或目的地址的一部分）映射到该路由器的出链路。分组到达路由器时，路由器检查其地址，并根据这个目的地址查找转发表，找到适当的出链路。然后，路由器就把分组导向这条出链路。

<a id="b21"></a>

端到端的路由选择过程，就好比一位开车时不用地图、喜欢沿途问路的司机寻找路线。例如，假设 Joe 要从费城开车前往佛罗里达州奥兰多市湖滨路 <span style="border-bottom:1px dotted currentColor" data-gap="69-1">156</span> 号。Joe 先开到自家附近的加油站，询问去佛罗里达州奥兰多市湖滨路 <span style="border-bottom:1px dotted currentColor" data-gap="69-2">156</span> 号怎么走。加油站的工作人员从地址中提取出“佛罗里达州”这一部分，告诉 Joe 应该驶上 <span style="border-bottom:1px dotted currentColor" data-gap="69-3">95</span> 号州际公路的南行线，入口就在加油站旁。他还告诉 Joe，进入佛罗里达州后再找当地人问路。于是 Joe 沿 <span style="border-bottom:1px dotted currentColor" data-gap="69-4">95</span> 号公路南行，直到抵达佛罗里达州的杰克逊维尔市，在那里他又向另一位加油站工作人员问路。这位工作人员从地址中提取出“奥兰多市”这一部分，告诉 Joe 应当沿 <span style="border-bottom:1px dotted currentColor" data-gap="69-5">95</span> 号公路继续开到代托纳比奇市，然后再找人问路。到了代托纳比奇市，另一位加油站工作人员同样从地址中提取出“奥兰多市”这一部分，告诉 Joe 应该沿 <span style="border-bottom:1px dotted currentColor" data-gap="69-6">4</span> 号公路直达奥兰多市。Joe 驶上 <span style="border-bottom:1px dotted currentColor" data-gap="69-7">4</span> 号公路，在奥兰多市出口下了公路。Joe 又去向一位加油站工作人员问路，这回工作人员从地址中提取出“湖滨路”这一部分，告诉 Joe 沿哪条路走才能到达湖滨路。 到达湖滨路后，Joe 向一个骑自行车的孩子打听怎么去目的地。孩子从地址中提取出 <span style="border-bottom:1px dotted currentColor" data-gap="69-8">156 号</span> 这一部分，指了指那座房子。Joe 终于到达了最终目的地。在上面的类比中，加油站工作人员和骑自行车的孩子就相当于路由器。

<a id="b22"></a>

我们刚刚了解到，路由器以分组的目的地址为索引查找转发表，确定适当的出链路。不过，这又引出了另一个问题，转发表是如何设置的呢？是逐台路由器手工配置，还是因特网采用了某种更为自动化的过程？我们将在 [第 5 章](net-5.md) 深入研究这个问题。这里先透露一点，激起你的兴趣。因特网有多种专门用来自动设置转发表的路由选择协议。例如，路由选择协议可以确定从每台路由器到每个目的地的最短路径，再利用求得的最短路径来配置各台路由器中的转发表。

<a id="b23"></a>

## 1.3.2 电路交换

<a id="b24"></a>

在由链路和交换机构成的网络中传送数据，有两种基本方法，即电路交换和分组交换。上一小节介绍了分组交换网络，现在我们来看电路交换网络。

<a id="b25"></a>

在电路交换网络中，端系统之间通信所需的沿途资源（缓冲区、链路传输速率）会在整个通信会话期间为它们预留。在分组交换网络中，这些资源不作预留。会话中的报文按需使用资源，所以可能得等待（即排队）才能使用通信链路。打个简单的比方，假设有两家餐馆，一家要求预订，另一家既不要求也不接受预订。去要求预订的餐馆吃饭，出门前得费点事，先打个电话。不过到了餐馆，原则上就可以马上入座、点菜。去无须预订的餐馆吃饭，倒是省了订位的麻烦，可到了餐馆，可能要等有了空桌才能入座。

<a id="b26"></a>

传统电话网就是电路交换网络的一个例子。想一想，一个人要通过电话网向另一个人发送信息（语音或传真）时，会发生什么？发送方能够发送信息之前，网络必须先在收发双方之间建立连接。这是一条实实在在的连接，收发双方之间沿途的交换机都要维护这条连接的状态。用电话通信的行话说，这条连接称为一条电路。网络在建立电路时，还会在沿途各条链路上为这条连接预留固定的传输速率（占每条链路传输容量的一部分），一直保留到连接结束。由于从发送方到接收方的这条连接已经预留了一定的传输速率，发送方就能以这个有保证的固定速率把数据传给接收方。

<a id="b27"></a>

[图 1.13](net-1-3.md#b29) 展示了一个电路交换网络。网中的四台电路交换机由四条链路互连。每条链路有四条电路，因而可同时支持四条连接。每台主机（如个人计算机和工作站）都直接连到其中一台交换机。当两台主机想要通信时，网络就在二者之间建立一条专用的端到端连接。因此，要让主机 A 与主机 B 通信，网络必须先在两条链路上各预留一条电路。在这个例子中，专用的端到端连接使用第一条链路上的第二条电路和第二条链路上的第四条电路。由于每条链路都有四条电路，在整个连接期间，这条端到端连接在所经的每条链路上，都能获得该链路总传输容量的四分之一。例如，如果相邻交换机之间每条链路的传输速率为 <span style="border-bottom:1px dotted currentColor" data-gap="71-1">1 Mbps</span>，那么每条端到端电路交换连接就能获得 <span style="border-bottom:1px dotted currentColor" data-gap="71-2">250 kbps</span> 的专用传输速率。

> 中文第 8 版第 38 页　旧版以 1 Mbps 链路为例，四条电路均分容量，每条端到端连接分得 250 kbps。

<a id="b29"></a>

![图 1.13 · 由四台交换机和四条链路构成的电路交换网络 — 每条链路含四条电路。蓝色表示预留的端到端连接，经过顶部链路的第二条电路和右侧链路的第四条电路。](../../assets/net/drawings/fig-1-13-zh.svg)

<a id="b28"></a>

[图 1.13](net-1-3.md#b29)： 由四台交换机和四条链路构成的简单电路交换网络

<a id="b30"></a>

再来看看一台主机想通过因特网这样的分组交换网络向另一台主机发送分组时，会发生什么。与电路交换一样，分组要经过一系列通信链路传输。不过，分组在送入网络前无须预留任何链路资源，这一点与电路交换不同。如果其中一条链路因为同时还有其他分组要传输而发生拥塞，那么这个分组就得在该链路发送端的缓冲区里等待，从而产生时延。因特网会尽最大努力及时交付分组，但不作任何保证。

<a id="b31"></a>

### 电路交换网络中的多路复用

<a id="b32"></a>

链路上的电路可以通过频分复用（FDM）或时分复用（TDM）来实现。采用 FDM 时，链路的频谱由在该链路上建立的各条连接分用。具体来说，在连接存续期间，链路会为每条连接划出一个专用频带。在电话网中，这个频带的宽度通常为 <span style="border-bottom:1px dotted currentColor" data-gap="72-1">4 kHz</span>（即 <span style="border-bottom:1px dotted currentColor" data-gap="72-2">4,000 赫兹</span>，也就是每秒 <span style="border-bottom:1px dotted currentColor" data-gap="72-3">4,000</span> 个周期）。顾名思义，频带的宽度就叫带宽。调频广播电台也使用 FDM 来共享 <span style="border-bottom:1px dotted currentColor" data-gap="72-4">88 MHz</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="72-5">108 MHz</span> 之间的频谱，每个电台都分配到一个特定的频带。

> 中文第 8 版第 38 页　旧版电话电路的带宽示例为 4 kHz，即每秒 4,000 个周期。调频广播示例中的各电台在 88 至 108 MHz 的范围内分用频谱。

<a id="b33"></a>

在 TDM 链路上，时间被划分为持续时间固定的帧，每帧又被划分为固定数量的时隙。当网络在一条链路上建立连接时，就在每一帧中为这条连接分配一个专用时隙。这些时隙只供该连接使用，它在每一帧中都有一个时隙可用来传输自己的数据。

<a id="b34"></a>

[图 1.14](net-1-3.md#b36) 以一条最多可支持四条电路的网络链路为例，说明了 FDM 和 TDM 的工作方式。采用 FDM 时，频域被分为四个频带，每个频带的带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="72-6">4 kHz</span>。采用 TDM 时，时域被分为一帧一帧，每帧包含四个时隙。在周而复始的 TDM 帧中，每条电路都分配到位置相同的专用时隙。对于 TDM，一条电路的传输速率等于帧速率乘以每个时隙的比特数。例如，如果链路每秒传输 <span style="border-bottom:1px dotted currentColor" data-gap="73-1">8,000</span> 帧，每个时隙包含 <span style="border-bottom:1px dotted currentColor" data-gap="73-2">8</span> 比特，那么每条电路的传输速率就是 <span style="border-bottom:1px dotted currentColor" data-gap="73-3">64 kbps</span>。

> 中文第 8 版第 38 页　旧版图例中，频分复用的每段带宽为 4 kHz。时分复用示例中，每秒 8,000 帧，每条电路每帧占一个 8 比特时隙，速率为 64 kbps。

<a id="b36"></a>

![图 1.14 · 频分复用与时分复用 — FDM 以 4 kHz 为单位划分频带。TDM 每帧四个时隙，各帧的时隙 2 供同一对发送方和接收方使用。](../../assets/net/drawings/fig-1-14-zh.svg)

<a id="b35"></a>

[图 1.14](net-1-3.md#b36)： 采用 FDM 时，每条电路持续占用一部分带宽。采用 TDM 时，每条电路周期性地在短暂的时间间隔（即时隙）内占用全部带宽。

<a id="b37"></a>

分组交换的支持者一直认为，电路交换会浪费资源，因为在静默期，专用电路会闲置。例如，通话中的一方暂停说话时，其他正在进行的连接无法利用由此空闲下来的网络资源（连接路径上各链路中的频带或时隙）。再举一个资源利用不充分的例子。假设一位放射科医生通过电路交换网络远程调阅一系列 X 光片。医生先建立连接，请求一幅影像，仔细查看之后，再请求下一幅影像。医生在看片时，网络资源已经分配给这条连接，却没有得到使用，也就白白浪费了。分组交换的支持者还喜欢指出，建立端到端电路和预留端到端传输容量相当复杂，需要复杂的信令软件来协调端到端路径上各台交换机的工作。

<a id="b38"></a>

在结束对电路交换的讨论之前，我们来算一个数值例子，以便加深理解。考虑通过电路交换网络从主机 A 向主机 B 发送一个大小为 <span style="border-bottom:1px dotted currentColor" data-gap="74-1">640,000</span> 比特的文件需要多长时间。假设网络中的所有链路均采用每帧有 <span style="border-bottom:1px dotted currentColor" data-gap="74-2">24</span> 个时隙的 TDM，比特率均为 <span style="border-bottom:1px dotted currentColor" data-gap="74-3">1.536 Mbps</span>。再假设主机 A 开始传输文件之前，需要用 <span style="border-bottom:1px dotted currentColor" data-gap="74-4">500 msec</span> 来建立一条端到端电路。那么，发送这个文件要多长时间？每条电路的传输速率为 $1.536\,\mathrm{Mbps}/24=64$ <span style="border-bottom:1px dotted currentColor" data-gap="74-6">kbps</span>，因此传输文件需要 $640{,}000\,\mathrm{bits}/\allowbreak (64\,\mathrm{kbps})=10\,\mathrm{s}$。在这 <span style="border-bottom:1px dotted currentColor" data-gap="74-8">10 秒</span> 的基础上加上建立电路所需的时间，发送文件共需 <span style="border-bottom:1px dotted currentColor" data-gap="74-9">10.5 秒</span>。注意，传输时间与链路数无关。无论端到端电路经过一条链路还是一百条链路，传输时间都是 <span style="border-bottom:1px dotted currentColor" data-gap="74-10">10 秒</span>。（实际的端到端时延还包括传播时延，见 [第 1.4 节](net-1-4.md)。）

> 中文第 8 版第 39 页　旧版例中，1.536 Mbps 的链路分为 24 个时隙，每条电路分得 64 kbps。传送 640,000 比特需要 10 秒，计入 500 毫秒的建连时间后共需 10.5 秒。

<a id="b39"></a>

### 分组交换与电路交换的比较

<a id="b40"></a>

介绍了电路交换和分组交换之后，我们来比较一下二者。批评分组交换的人常常认为，分组交换的端到端时延变化不定、难以预测（主要原因是排队时延变化不定、难以预测），所以不适合实时业务（例如电话和视频会议）。支持分组交换的人则认为，(1) 与电路交换相比，分组交换能让用户更充分地共享传输容量，(2) 分组交换比电路交换更简单、效率更高、实现成本更低。\[Molinero-Fernandez 2002\] 对分组交换和电路交换的比较很有意思。一般说来，嫌去餐馆吃饭还得订位太麻烦的人，会更喜欢分组交换。

<a id="b41"></a>

为什么分组交换的效率更高呢？我们来看一个简单的例子。假设若干用户共享一条速率为 <span style="border-bottom:1px dotted currentColor" data-gap="74-11">1 Mbps</span> 的链路。每个用户交替处于活动期和空闲期，活动时以 <span style="border-bottom:1px dotted currentColor" data-gap="74-12">100 kbps</span> 的恒定速率产生数据，空闲时不产生数据。进一步假设每个用户只在 <span style="border-bottom:1px dotted currentColor" data-gap="74-13">10</span>% 的时间里处于活动状态（其余 <span style="border-bottom:1px dotted currentColor" data-gap="74-14">90</span>% 的时间都在悠闲地喝咖啡）。采用电路交换时，必须始终为每个用户预留 <span style="border-bottom:1px dotted currentColor" data-gap="74-15">100 kbps</span> 的速率。例如，若采用时分复用（TDM）电路交换，把一秒长的帧分为 <span style="border-bottom:1px dotted currentColor" data-gap="75-1">10</span> 个时隙，每个时隙长 <span style="border-bottom:1px dotted currentColor" data-gap="75-2">100 ms</span>，那么每个用户将分得一个 <span style="border-bottom:1px dotted currentColor" data-gap="75-3">时隙。</span>

> 中文第 8 版第 40 页　旧版假设用户共用一条 1 Mbps 链路，每人有 10% 的时间以 100 kbps 发送数据。电路交换把每秒划成 10 个各长 100 毫秒的时隙，每人固定占用一个。

<a id="b42"></a>

因此，这条电路交换链路只能同时支持 $10\ (=1\,\mathrm{Mbps}/100\,\mathrm{kbps})$ 个用户。采用分组交换时，某个特定用户处于活动状态的概率为 <span style="border-bottom:1px dotted currentColor" data-gap="75-5">0.1</span>（即 <span style="border-bottom:1px dotted currentColor" data-gap="75-6">10</span>%）。如果共有 <span style="border-bottom:1px dotted currentColor" data-gap="75-7">35</span> 个用户，同时处于活动状态的用户达到或超过 <span style="border-bottom:1px dotted currentColor" data-gap="75-8">11</span> 个的概率约为 <span style="border-bottom:1px dotted currentColor" data-gap="75-9">0.0004</span>（课后习题 P8 概述了如何求得这一概率）。当同时活动的用户不超过 <span style="border-bottom:1px dotted currentColor" data-gap="75-10">10</span> 个时（这种情况出现的概率为 <span style="border-bottom:1px dotted currentColor" data-gap="75-11">0.9996</span>），数据的总到达速率小于或等于链路的输出速率 <span style="border-bottom:1px dotted currentColor" data-gap="75-12">1 Mbps</span>。因此，当活动用户不超过 <span style="border-bottom:1px dotted currentColor" data-gap="75-13">10</span> 个时，与电路交换一样，用户的分组通过链路时基本上没有时延。当同时活动的用户超过 <span style="border-bottom:1px dotted currentColor" data-gap="75-14">10</span> 个时，分组的总到达速率超过链路的输出能力，输出队列便开始增长。（队列会持续增长，直到总输入速率回落到 <span style="border-bottom:1px dotted currentColor" data-gap="75-15">1 Mbps</span> 以下，队列长度才会开始缩短。）在这个例子中，同时活动的用户超过 <span style="border-bottom:1px dotted currentColor" data-gap="75-16">10</span> 个的概率极小，因此分组交换能提供与电路交换基本相同的性能，所能容纳的用户数却是电路交换的三倍以上。

> 中文第 8 版第 40 页　旧版以 35 个用户为例，同时活跃的用户达到 11 个或更多的概率约为 0.0004，不超过 10 个的概率约为 0.9996。

<a id="b43"></a>

现在来看第二个简单的例子。假设有 <span style="border-bottom:1px dotted currentColor" data-gap="75-17">10</span> 个用户，其中一个用户突然产生了一千个长度为 <span style="border-bottom:1px dotted currentColor" data-gap="75-18">1,000 比特</span> 的分组，而其他用户则保持静默，不产生分组。在每帧有 <span style="border-bottom:1px dotted currentColor" data-gap="75-19">10</span> 个时隙、每个时隙含 <span style="border-bottom:1px dotted currentColor" data-gap="75-20">1,000 比特</span> 的 TDM 电路交换中，活动用户在每帧中只能利用自己的那一个时隙传输数据，而每帧其余九个时隙都处于空闲状态。要经过 <span style="border-bottom:1px dotted currentColor" data-gap="75-21">10 秒</span>，才能把这个活动用户的一百万比特数据全部传送完。采用分组交换时，由于没有其他用户产生分组，也就无须把其他分组和活动用户的分组复用在一起，因此该活动用户可以按链路的全部速率 <span style="border-bottom:1px dotted currentColor" data-gap="75-22">1 Mbps</span> 连续发送分组。在这种情况下，活动用户的全部数据在 <span style="border-bottom:1px dotted currentColor" data-gap="75-23">1 秒</span> 内就能传送完毕。

> 中文第 8 版第 40 页　旧版假定 10 位用户中仅一位发送 1,000 个各长 1,000 比特的分组。该用户在 10 个时隙中固定占一个时需 10 秒，独占 1 Mbps 链路时只需 1 秒。

<a id="b44"></a>

上述例子从两个方面说明了分组交换的性能可以优于电路交换，也突出了多条数据流共享链路传输速率的这两种方式之间的关键区别。电路交换无论有无需求都预先分配传输链路的使用权，已分配但用不上的链路时间只能白白闲置。分组交换则按需分配链路的使用权。只有那些确有分组需要通过该链路传送的用户，才会以分组为单位共享链路的传输能力。

<a id="b45"></a>

尽管分组交换和电路交换在当今的电信网中都很普遍，但发展趋势显然偏向分组交换。即使在当今的电路交换电话网中，也有许多正在逐步转向分组交换。具体来说，电话网经常对通话中费用高昂的跨洋传输段采用分组交换。

<a id="b46"></a>

## 1.3.3 由网络互联而成的网络

<a id="b47"></a>

前面我们看到，端系统（PC、智能手机、Web 服务器、邮件服务器等）通过接入 ISP 连接到因特网。接入 ISP 可以利用 DSL、电缆、FTTH、Wi-Fi 和蜂窝通信等多种接入技术，提供有线或无线连接。请注意，接入 ISP 未必是电话公司或有线电视公司，也可以是一所大学（为学生、职员和教师提供因特网接入），或是一家企业（为员工提供接入）。然而，把最终用户和内容提供商连接到接入 ISP，只是解决如何将组成因特网的数十亿个端系统互连起来这一难题的一小步。要彻底解决这个难题，接入 ISP 本身也必须互连。为此，人们构建了一个“网络的网络”。理解这个说法，是理解因特网的关键。

<a id="b48"></a>

多年来，构成因特网的这个“网络的网络”已经演变成一种非常复杂的结构。推动这一演变的主要因素是经济和国家政策，性能方面的考虑反倒居于其次。为了理解当今因特网的网络结构，我们来逐步构建一系列网络结构，使每一种新结构都比前一种更接近今天复杂的因特网。回想一下，总体目标是把各个接入 ISP 互连起来，使所有端系统都能彼此发送分组。一种直观却过于简单的办法是，让每个接入 ISP 都与其他每个接入 ISP 直接相连。这样的网状设计对接入 ISP 来说，费用当然太高了，因为每个接入 ISP 与分布在世界各地的其余数十万个接入 ISP 之间，都得分别有一条独立的通信链路。

<a id="b49"></a>

我们构建的第一种网络结构称为网络结构 1，它通过一家全球性中转 ISP 把所有接入 ISP 互连起来。这家假想的全球性中转 ISP 是由路由器和通信链路组成的网络，既覆盖全球，又在数十万个接入 ISP 中的每一个附近至少设有一台路由器。当然，建造如此庞大的网络，这家全球性 ISP 的成本会非常高。为了盈利，它自然要向每个接入 ISP 收取连接费用，收费标准会反映接入 ISP 与全球性 ISP 之间交换的流量大小（但未必与之成正比）。由于接入 ISP 向全球性中转 ISP 付费，前者称为客户，后者称为提供商。

<a id="b50"></a>

现在，假如某家公司建起一家全球性中转 ISP，经营起来还有利可图，其他公司自然也会建立自己的全球性中转 ISP，与原来的全球性中转 ISP 竞争。这样就得到了网络结构 2，它由数十万个接入 ISP 和多个全球性中转 ISP 组成。与网络结构 1 相比，接入 ISP 当然更喜欢网络结构 2，因为它们现在可以根据价格和服务，在相互竞争的全球性中转提供商之间作出选择。不过要注意，全球性中转 ISP 本身也必须互连。否则，连接到某家全球性中转提供商的接入 ISP 就无法与连接到其他全球性中转提供商的接入 ISP 通信。

<a id="b51"></a>

刚才描述的网络结构 2 是一个两层的层次结构，全球性中转提供商位于顶层，接入 ISP 位于底层。这里假定全球性中转 ISP 既有能力将网络延伸到每个接入 ISP 附近，又认为这样做在经济上划得来。实际上，虽然有些 ISP 在全球的覆盖范围确实相当广，也确实与许多接入 ISP 直接相连，但没有哪家 ISP 在世界上的每个城市都设有网点。实际情况是，在任一给定区域，都可能有一家区域 ISP 供本区域内的接入 ISP 连接。每个区域 ISP 再连接到 <span style="border-bottom:1px dotted currentColor" data-gap="78-1">第一层</span> ISP。<span style="border-bottom:1px dotted currentColor" data-gap="78-2">第一层</span> ISP 与我们假想的全球性中转 ISP 类似，但现实中确实存在的 <span style="border-bottom:1px dotted currentColor" data-gap="78-3">第一层</span> ISP 并没有在世界上的每个城市都设立网点。大约有十几家 <span style="border-bottom:1px dotted currentColor" data-gap="78-4">第一层</span> ISP，包括 Level 3 Communications、AT&amp;T、Sprint 和 NTT。有趣的是，没有任何组织正式授予 <span style="border-bottom:1px dotted currentColor" data-gap="78-5">第一层</span> 资格。俗话说，如果你得开口问自己算不算某个圈子里的人，那你多半就不算。

<a id="b52"></a>

回到这个“网络的网络”，其中既有多家相互竞争的 <span style="border-bottom:1px dotted currentColor" data-gap="78-6">第一层</span> ISP，一个区域内也可能有多家相互竞争的区域 ISP。在这样的层次结构中，每个接入 ISP 向自己连接的区域 ISP 付费，每个区域 ISP 又向自己连接的 <span style="border-bottom:1px dotted currentColor" data-gap="78-7">第一层</span> ISP 付费。（接入 ISP 也可以直接连接到 <span style="border-bottom:1px dotted currentColor" data-gap="78-8">第一层</span> ISP，这时它就向第一层 ISP 付费。）可见，层次结构的每一级都存在客户与提供商的关系。注意，<span style="border-bottom:1px dotted currentColor" data-gap="78-9">第一层</span> ISP 处在整个层次结构的顶端，无须向任何人付费。情况还可能更复杂一些。在某些区域，可能有一家规模更大（也许覆盖整个国家）的区域 ISP，区域内较小的区域 ISP 都接入这家较大的区域 ISP，后者再接入一家 <span style="border-bottom:1px dotted currentColor" data-gap="78-10">第一层</span> ISP。例如，在中国，各城市的接入 ISP 连接到省级 ISP，省级 ISP 又连接到全国性 ISP，最后由全国性 ISP 连接到 <span style="border-bottom:1px dotted currentColor" data-gap="78-11">第一层</span> ISP \[Tian 2012\]。我们把这种多层次结构称为网络结构 3，它仍然只是对当今因特网的粗略近似。

<a id="b53"></a>

要构建一个更接近当今因特网的网络，我们必须在分层的网络结构 3 中加入存在点（PoP）、多宿、对等互连和因特网交换点（IXP）。除最底层（接入 ISP 层）之外，层次结构的各层都设有 PoP。PoP 就是提供商网络中位于同一地点的一台或多台路由器，客户 ISP 可以在这里接入提供商 ISP。客户网络要接入提供商的 PoP，可以向第三方电信服务提供商租用一条高速链路，将自己的一台路由器直接连接到 PoP 的一台路由器。任何 ISP（<span style="border-bottom:1px dotted currentColor" data-gap="78-12">第一层</span> ISP 除外）都可以选择多宿，即同时连接到两家或更多家提供商 ISP。例如，一个接入 ISP 可以通过多宿连接到两家区域 ISP，也可以同时连接到两家区域 ISP 和一家 <span style="border-bottom:1px dotted currentColor" data-gap="79-1">第一层</span> ISP。类似地，一家区域 ISP 可以通过多宿连接到多家 <span style="border-bottom:1px dotted currentColor" data-gap="79-2">第一层</span> ISP。ISP 采用多宿后，即使它的某一家提供商发生故障，它仍然可以通过因特网收发分组。

<a id="b54"></a>

刚才我们了解到，客户 ISP 通过向提供商 ISP 付费，获得与全球因特网的互连。客户 ISP 向提供商 ISP 支付的费用反映了它与提供商之间交换的流量大小。为了降低这些费用，位于同一层次且相距较近的两家 ISP 可以采用对等互连，即把各自的网络直接连接起来，让双方之间的全部流量都经由这条直接连接传送，无须经过上游中间网络。两家 ISP 对等互连时通常免结算，即双方都无须向对方付费。如前所述，<span style="border-bottom:1px dotted currentColor" data-gap="79-3">第一层</span> ISP 之间也采用免结算的对等互连。有关对等互连和客户与提供商关系的通俗介绍，参见 \[Van der Berg 2008\]。沿着同样的思路，第三方公司可以设立一个因特网交换点（IXP），作为多家 ISP 进行对等互连的汇聚场所。IXP 通常设在一栋独立建筑内，配有自己的交换机 \[Ager 2012\]。如今，因特网中有超过 <span data-gap="79-4">[…]</span> 个 IXP \[PeeringDB 2025\]。我们把这个由接入 ISP、区域 ISP、<span style="border-bottom:1px dotted currentColor" data-gap="79-5">第一层</span> ISP、PoP、多宿、对等互连和 IXP 组成的生态系统称为网络结构 4。

<a id="b55"></a>

现在终于轮到网络结构 5 了，它描述的就是今天的因特网。[图 1.15](net-1-3.md#b57) 所示的网络结构 5 是在网络结构 <span style="border-bottom:1px dotted currentColor" data-gap="79-6">4</span> 的基础上增加了内容提供商网络而形成的。谷歌目前就是这类内容提供商网络的典型代表之一。谷歌在北美、欧洲、亚洲和南美设有超过 <span data-gap="79-7">[…]</span> 个大型数据中心 \[Google datacenters 2024\]，每个数据中心都有数万甚至数十万台服务器。此外，谷歌还有一些较小的数据中心，每个有几百台服务器，通常设在因特网交换点（IXP）内。谷歌的所有数据中心都通过其私有 TCP/IP 网络互连。这个网络覆盖全球，却独立于公共因特网。重要的是，谷歌的私有网络只承载进出谷歌服务器的流量。[图 1.15](net-1-3.md#b57) 展示了截至 2024 年谷歌的全球云网络 \[Google Cloud 2025\]。

<a id="b57"></a>

![Figure 1.15: Google cloud locations and network](../../assets/net/pdf2083.jpg)

<a id="b56"></a>

[图 1.15](net-1-3.md#b57)： 谷歌云的站点分布和网络

<a id="b58"></a>

如 [图 1.16](net-1-3.md#b60) 所示，谷歌的私有网络通过与较低层的 ISP 建立对等互联关系（双方互不结算），设法“绕过”因特网的较高层。谷歌可以与这些 ISP 直接相连，也可以在 IXP 与它们相连 \[Labovitz 2010\]。但由于很多接入 ISP 仍然只能经由 <span style="border-bottom:1px dotted currentColor" data-gap="80-1">第一层</span> 网络转接才能到达，谷歌网络也连接到 <span style="border-bottom:1px dotted currentColor" data-gap="80-2">第一层</span> ISP，并根据与这些 ISP 交换的流量向它们付费。通过自建网络，内容提供商既能减少支付给高层 ISP 的费用，也能更好地控制自己的服务最终如何送达用户。截至 2020 年，亚马逊、谷歌、IBM 和微软这些云服务提供商合起来，已经能在不经过 <span style="border-bottom:1px dotted currentColor" data-gap="80-4">第一层</span> ISP 的情况下到达因特网的 <span data-gap="80-3">[…]</span> \[Arnold 2020\]。

<a id="b60"></a>

![图 1.16 · ISP 和内容提供商网络的互联 — 图中有 8 家接入 ISP、2 家区域 ISP、2 家第一层 ISP、1 家内容提供商和 3 个互联网交换点。](../../assets/net/drawings/fig-1-16-zh.svg)

<a id="b59"></a>

[图 1.16](net-1-3.md#b60)： ISP 与内容提供商网络的互连

<a id="b61"></a>

总之，今天的因特网是一个由众多网络组成的复杂网络，其中包括十几家 <span style="border-bottom:1px dotted currentColor" data-gap="81-1">第一层</span> ISP 和数十万家较低层的 ISP。各家 ISP 的覆盖范围差异很大，有的横跨多个大洲和大洋，有的则局限于很小的地理区域。低层 ISP 连接到高层 ISP，高层 ISP 之间彼此互连。用户和内容提供商是低层 ISP 的客户，低层 ISP 又是高层 ISP 的客户。近年来，大型内容提供商也纷纷自建网络，并尽可能直接连到低层 ISP。
