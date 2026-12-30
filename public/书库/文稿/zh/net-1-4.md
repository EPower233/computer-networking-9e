# 1.4 分组交换网络中的时延、丢包与吞吐量

原版第 82–98 页 · [English](../en/net-1-4.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-1-4.html)

参校 · 中文第 8 版第 43 页 · 1.4 分组交换网中的时延、丢包和吞吐量

<a id="b0"></a>

在 [第 1.1 节](net-1-1.md) 中我们说过，可以把因特网看作一种基础设施，为运行在端系统上的分布式应用提供服务。理想情况下，我们希望因特网能够在任意两个端系统之间，瞬间传送我们想传送的任意多的数据，而且一个比特也不丢。可惜，这个远大的目标在现实中无法实现。计算机网络必然会限制端系统之间的吞吐量（每秒能传送的数据量），在端系统之间引入时延，而且确实可能丢失分组。一方面，现实世界的物理定律带来了时延和丢包，还限制了吞吐量，这实在令人遗憾。另一方面，正因为计算机网络有这些问题，如何应对它们就引出了许多引人入胜的课题，足够讲一门计算机网络课程，甚至足以催生数千篇博士论文！本节将开始探讨并量化计算机网络中的时延、丢包和吞吐量。

<a id="b1"></a>

## 1.4.1 分组交换网络中的时延概述

<a id="b2"></a>

回想一下，一个分组从一台主机（源）出发，经过一系列路由器，最终到达另一台主机（目的地）。分组沿这条路径从一个结点（主机或路由器）前往下一个结点（主机或路由器）时，在沿途每个结点都会经历几种时延。其中最重要的是结点处理时延、排队时延、传输时延和传播时延。这几种时延相加，就得到结点总时延。许多因特网应用的性能都深受网络时延的影响，例如搜索、网页浏览、电子邮件、地图、即时通信和 IP 语音。要深入了解分组交换和计算机网络，就必须认识这些时延的性质和重要性。

<a id="b3"></a>

### 时延的类型

<a id="b4"></a>

我们结合 [图 1.17](net-1-4.md#b6) 来考察这些时延。在从源到目的地的端到端路径上，有一段路程是分组从上游结点出发，经路由器 A 到达路由器 B。我们的目标是刻画分组在路由器 A 处的结点时延。注意，路由器 A 有一条通向路由器 B 的出链路。在这条链路之前有一个队列（也叫缓冲区）。当分组从上游结点到达路由器 A 时，路由器 A 检查分组首部，确定合适的出链路，然后把分组送往这条链路。在这个例子中，该分组的出链路就是通向路由器 B 的那一条。只有当链路上没有其他分组正在传输，队列中也没有其他分组排在它前面时，才能在这条链路上传输这个分组。如果链路正忙，或者已有其他分组在排队等待使用这条链路，新到达的分组就会加入队列。

<a id="b6"></a>

![图 1.17 · 路由器 A 处的结点时延 — 分组经路由器 A 发往路由器 B。各段分别表示结点处理时延、排队时延、传输时延和传播时延。](../../assets/net/drawings/fig-1-17-zh.svg)

<a id="b5"></a>

[图 1.17](net-1-4.md#b6)： 路由器 A 处的结点时延

<a id="b7"></a>

#### 处理时延

<a id="b8"></a>

检查分组首部并确定该把分组送往何处所需的时间，是处理时延的一部分。处理时延还可能包括其他操作所花的时间，例如检查分组中的比特从上游结点传到路由器 A 的过程中是否发生比特差错所需的时间。高速路由器的处理时延通常在微秒量级，甚至更短。完成上述结点处理后，路由器就将分组送入通向路由器 B 的链路前的队列。（我们将在 [第 4 章](net-4.md) 详细研究路由器的工作原理。）

<a id="b9"></a>

#### 排队时延

<a id="b10"></a>

分组在队列里等待被传输到链路上时，会经历排队时延。某个分组的排队时延有多长，取决于在它之前到达、还在排队等待传输到链路上的分组有多少。如果队列为空，当前也没有其他分组正在传输，那么这个分组的排队时延就是零。反过来，如果流量很大，许多其他分组也在等待传输，排队时延就会很长。我们很快就会看到，一个分组到达时预计会遇到多少个分组在排队，取决于到达该队列的流量强度和流量特性。在实际网络中，排队时延可能在微秒到毫秒量级。

<a id="b11"></a>

#### 传输时延

<a id="b12"></a>

假设分组按先来先服务的方式传输，这在分组交换网络中很常见。那么，只有先于当前分组到达的所有分组都传输完毕之后，才能传输当前分组。记分组长度为 <span style="border-bottom:1px dotted currentColor" data-gap="84-1"><em>L</em></span> 比特，从路由器 A 到路由器 B 的链路传输速率为 <span style="border-bottom:1px dotted currentColor" data-gap="84-2"><em>R</em> bits/sec</span>。例如，对于一条 <span style="border-bottom:1px dotted currentColor" data-gap="84-3">10 Mbps</span> 以太网链路，速率为 $R=10$ <span style="border-bottom:1px dotted currentColor" data-gap="84-5">Mbps</span>。对于一条 <span style="border-bottom:1px dotted currentColor" data-gap="84-6">100 Mbps</span> 以太网链路，速率为 $R=100\,\mathrm{Mbps}$。传输时延为 <span style="border-bottom:1px dotted currentColor" data-gap="84-8"><em>L</em>/<em>R</em></span>。这是将分组的所有比特推入（即传输到）链路所需的时间。在实际网络中，传输时延通常在微秒到毫秒量级。

> 中文第 8 版第 44 页　旧版用 R 表示从 A 到 B 的链路传输速率，举例时分别取 10 Mbps 和 100 Mbps。

<a id="b13"></a>

#### 传播时延

<a id="b14"></a>

比特一旦被推入链路，就需要沿链路传播到路由器 B。从链路起点传播到路由器 B 所需的时间就是传播时延。比特以链路的传播速度传播。传播速度取决于链路的物理介质（如光纤、双绞铜线等），其取值范围为

<a id="b15"></a>

$$
(2\times10^8\text{–}3\times10^8)\,\mathrm{m/s}
$$

<a id="b16"></a>

即等于或略低于光速。传播时延等于两台路由器之间的距离除以传播速度。也就是说，传播时延为 $d/s$，其中 $d$ 是路由器 A 和路由器 B 之间的距离，<em>s</em> 是链路的传播速度。当分组的最后一个比特传播到结点 B 时，它和此前到达的所有比特都已存入路由器 B。接下来，路由器 B 执行转发，上述过程继续进行。在广域网中，传播时延通常在毫秒量级。

> 中文第 8 版第 44 页　旧版将链路长度记为 d，将传播速率记为 s，传播时延为 d/s。所举介质的传播速率约为 2×10⁸ 至 3×10⁸ 米/秒。

<a id="b17"></a>

> 传播时延与传输时延

<a id="b18"></a>

### 传输时延与传播时延的比较

<a id="b19"></a>

初学计算机网络的人，有时不太容易理解传输时延和传播时延的区别。两者的区别虽细微，却很重要。传输时延是路由器把分组推出去所需的时间。它取决于分组长度和链路传输速率，与两台路由器之间的距离无关。传播时延则是一个比特从一台路由器传播到下一台路由器所需的时间。它取决于两台路由器之间的距离，与分组长度和链路传输速率无关。

<a id="b20"></a>

打个比方，或许能让传输时延和传播时延的概念更加清楚。设想一条高速公路，每隔 <span style="border-bottom:1px dotted currentColor" data-gap="86-1">100</span> 千米就有一个收费站，如 [图 1.18](net-1-4.md#b22) 所示。可以把收费站之间的路段看作链路，把收费站看作路由器。假设汽车在高速公路上以 <span style="border-bottom:1px dotted currentColor" data-gap="86-2">100 km/h</span> 的速度行驶（即传播）。也就是说，一辆车离开收费站时，瞬间加速到 <span style="border-bottom:1px dotted currentColor" data-gap="86-3">100 km/h</span>，并在两座收费站之间保持这个速度。再假设有 <span style="border-bottom:1px dotted currentColor" data-gap="86-4">10</span> 辆车组成一支车队，按固定的顺序依次行驶。可以把每辆车看作一个比特，把整个车队看作一个分组。还假设每个收费站以每 <span style="border-bottom:1px dotted currentColor" data-gap="86-5">12 秒</span> 放行一辆车的速率提供服务（即传输），而且此时已是深夜，高速公路上只有这支车队。最后，假设每当车队的第一辆车到达一个收费站时，它就在入口处等候，直到其余九辆车全部到达并在后面排好队。（这样，整个车队必须先存储在收费站，才能开始转发。）收费站把整个车队放行到高速公路上所需的时间为 $(10\ \text{辆})/\allowbreak (5\ \text{辆/分钟})=2\ \text{分钟}$。这段时间相当于路由器的传输时延。一辆车从一个收费站出口行驶到下一个收费站所需的时间为 $100\,\mathrm{km}/\allowbreak (100\,\mathrm{km/h})=1\,\mathrm{h}$。 这段时间相当于传播时延。因此，从车队在一个收费站前集结完毕，到它在下一个收费站前集结完毕，所需时间等于传输时延和传播时延之和，在这个例子中就是 <span style="border-bottom:1px dotted currentColor" data-gap="86-8">62 分钟</span>。

> 中文第 8 版第 45 页　旧版中，10 辆车按每分钟 5 辆的速度放行，共需 2 分钟。以每小时 100 千米行驶 100 千米另需 60 分钟，两项合计 62 分钟。

<a id="b22"></a>

![图 1.18 · 车队类比 — 一支由 10 辆车组成的车队驶向收费站，相邻收费站相距 100 千米。](../../assets/net/drawings/fig-1-18-zh.svg)

<a id="b21"></a>

[图 1.18](net-1-4.md#b22)： 车队类比

<a id="b23"></a>

我们再深入考察一下这个类比。如果收费站为整个车队提供服务所需的时间，比一辆车在两座收费站之间行驶所需的时间还长，会怎样呢？例如，现在假设汽车以 <span style="border-bottom:1px dotted currentColor" data-gap="86-9">1,000 km/h</span> 的速度行驶，收费站每分钟放行一辆车。那么，两座收费站之间的行驶时延为 <span style="border-bottom:1px dotted currentColor" data-gap="86-10">6 分钟</span>，为整个车队提供服务所需的时间为 <span style="border-bottom:1px dotted currentColor" data-gap="86-11">10 分钟</span>。这样，车队的前几辆车会在最后几辆车离开第一个收费站之前就到达第二个收费站。分组交换网络中也会出现这种情况。一个分组的前几个比特可能已经到达一台路由器，而这个分组余下的许多比特还在等着由上一台路由器发出。

> 中文第 8 版第 45 页　在旧版第二种情形中，车速改为每小时 1,000 千米，站间行驶用时 6 分钟。整支车队通过收费站却要 10 分钟，所以车头到达下一站时车尾尚未出发。

<a id="b24"></a>

如果说一幅图胜过千言万语，那么一段动画就抵得上百万言。本教材的网站提供了一段交互式动画，生动地演示了传输时延和传播时延，并对两者作了比较。我们强烈建议读者去看看这段动画。\[Smith 2009\] 对传播时延、排队时延和传输时延的讨论也十分通俗易懂。

<a id="b25"></a>

若用 $d_{\mathrm{proc}}$、$d_{\mathrm{queue}}$、$d_{\mathrm{trans}}$ 和 $d_{\mathrm{prop}}$ 分别表示处理时延、排队时延、传输时延和传播时延，则结点总时延为

> 中文第 8 版第 45 页　旧版将结点总时延写作 d\_nodal = d\_proc + d\_queue + d\_trans + d\_prop，右侧依次为处理、排队、传输和传播时延。

<a id="b26"></a>

$$
d_{\mathrm{nodal}}=d_{\mathrm{proc}}+d_{\mathrm{queue}}+d_{\mathrm{trans}}+d_{\mathrm{prop}}
$$

<a id="b27"></a>

各项时延在总时延中所占的比重可能相差很大。例如，对于连接同一所大学校园内两台路由器的链路，$d_{\mathrm{prop}}$ 可能小到可以忽略（例如仅几微秒）。然而，对于由地球静止轨道卫星链路互连的两台路由器，$d_{\mathrm{prop}}$ 可达数百毫秒，可能是 $d_{\mathrm{nodal}}$ 中的主要部分。类似地，$d_{\mathrm{trans}}$ 既可能小到可以忽略，也可能相当大。当传输速率达到或超过 <span style="border-bottom:1px dotted currentColor" data-gap="87-10">10 Mbps</span> 时（例如在局域网中），这一项通常可以忽略。但对于经低速拨号调制解调器链路发送的大型因特网分组，它可能长达数百毫秒。处理时延 $d_{\mathrm{proc}}$ 往往可以忽略，但它却强烈影响着路由器的最大吞吐量，即路由器转发分组所能达到的最高速率。

<a id="b28"></a>

## 1.4.2 排队时延与丢包

<a id="b29"></a>

结点时延中最复杂也最有趣的部分是排队时延 $d_{\mathrm{queue}}$。事实上，排队时延在计算机网络中既重要又有趣，人们为此撰写了数千篇论文和许多专著 \[Bertsekas 1991; Kleinrock 1975, Kleinrock 1976\]。这里我们只从总体上对排队时延作些直观的讨论。有兴趣深究的读者不妨翻阅其中几本书（说不定将来还会就这个题目写一篇博士论文呢！）。与其他三种时延（即 $d_{\mathrm{proc}}$、$d_{\mathrm{trans}}$ 和 $d_{\mathrm{prop}}$）不同，排队时延可能因分组而异。例如，如果 <span style="border-bottom:1px dotted currentColor" data-gap="88-5">10</span> 个分组同时到达一个空队列，第一个被传输的分组就没有排队时延，而最后一个被传输的分组则会经历相对较长的排队时延（它要等待其他九个分组传输完毕）。因此，在描述排队时延的特征时，人们通常使用统计量，如平均排队时延、排队时延的方差，以及排队时延超过某个指定值的概率。

<a id="b30"></a>

什么时候排队时延很大，什么时候又小到可以忽略不计呢？答案取决于流量到达队列的速率、链路的传输速率以及到达流量的性质，即流量是周期性到达还是突发到达。为了深入理解这一点，设 <em>a</em> 表示分组到达队列的平均速率（<span style="border-bottom:1px dotted currentColor" data-gap="88-6"><em>a</em></span> 的单位为分组/秒）。回想一下，<span style="border-bottom:1px dotted currentColor" data-gap="88-7"><em>R</em></span> 是传输速率，即比特被推出队列的速率（单位为比特/秒）。为简单起见，再假设所有分组都由 <span style="border-bottom:1px dotted currentColor" data-gap="88-8"><em>L</em></span> 比特组成。那么，比特到达队列的平均速率就是 <span style="border-bottom:1px dotted currentColor" data-gap="88-9"><em>La</em> bits/sec</span>。最后，假设队列非常大，基本上可以容纳无限多个比特。比值 <span style="border-bottom:1px dotted currentColor" data-gap="88-10"><em>La</em>/<em>R</em></span> 称为流量强度，在估计排队时延的大小时常起着重要作用。如果 $La/R>1$，那么比特到达队列的平均速率就超过了比特能够从队列中传输出去的速率。在这种糟糕的情况下，队列长度将趋于无限增长，排队时延也将趋于无穷大！因此，流量工程的一条金科玉律就是，设计系统时要使流量强度不大于 <span style="border-bottom:1px dotted currentColor" data-gap="88-12">1</span>。

> 中文第 8 版第 46 页　旧版以 La 表示每秒平均到达的比特数，以 R 表示每秒能传出的比特数。当 La/R &gt; 1 时，平均到达速率超过链路容量。

<a id="b31"></a>

现在考虑 $La/R\le 1$ 的情形。此时，到达流量的性质会影响排队时延。例如，如果分组周期性到达，即每隔 <span style="border-bottom:1px dotted currentColor" data-gap="89-2"><em>L</em>/<em>R</em></span> 秒到达一个分组，那么每个分组到达时队列都是空的，因而没有排队时延。另一方面，如果分组按周期成批突发到达，平均排队时延就可能相当大。例如，假设每隔 $NL/R$ 秒就有 $N$ 个分组同时到达。那么，第一个传输的分组没有排队时延，第二个传输的分组的排队时延为 <span style="border-bottom:1px dotted currentColor" data-gap="89-5"><em>L</em>/<em>R</em></span> 秒，更一般地说，第 $n$ 个传输的分组的排队时延为 $(n-1)$ <span style="border-bottom:1px dotted currentColor" data-gap="89-8"><em>L</em>/<em>R</em></span> 秒。我们把计算这个例子中的平均排队时延留给你作为练习。

> 中文第 8 版第 46 页　旧版在 La/R ≤ 1 的情形下，举例说明每隔 NL/R 秒同时到达 N 个分组。每批中第 n 个发送的分组需排队 (n−1)L/R 秒。

<a id="b32"></a>

上述两个周期性到达的例子略显理想化。通常，分组到达队列的过程是随机的，也就是说，到达没有固定的规律，相邻分组的到达时间间隔是随机的。在这种更符合实际的情况下，通常仅凭 <span style="border-bottom:1px dotted currentColor" data-gap="89-9"><em>La</em>/<em>R</em></span> 这个量还不足以完整描述排队时延的统计特性。不过，它有助于我们直观地理解排队时延的大小。具体来说，如果流量强度接近零，那么到达的分组很少，间隔也很长，一个分组到达时队列中不大可能还有别的分组。因此，平均排队时延将接近零。另一方面，当流量强度接近 <span style="border-bottom:1px dotted currentColor" data-gap="89-10">1</span> 时，由于分组到达速率有所波动，在某些时段，到达速率会超过传输能力，这些时段内就会形成队列。当到达速率低于传输能力时，队列长度又会缩短。尽管如此，随着流量强度趋近 <span style="border-bottom:1px dotted currentColor" data-gap="89-11">1</span>，平均队列长度会越来越大。[图 1.19](net-1-4.md#b34) 定性地给出了平均排队时延与流量强度之间的关系。

<a id="b34"></a>

![图 1.19 · 平均排队时延与流量强度 — 当 La/R 接近 1 时，时延急剧增大。](../../assets/net/drawings/fig-1-19-zh.svg)

<a id="b33"></a>

[图 1.19](net-1-4.md#b34)： 平均排队时延与流量强度的关系

<a id="b35"></a>

[图 1.19](net-1-4.md#b34) 揭示的一个重要现象是，随着流量强度趋近 <span style="border-bottom:1px dotted currentColor" data-gap="90-1">1</span>，平均排队时延会迅速增长。流量强度只增加很小的百分比，时延增加的百分比就会大得多。你也许在公路上体验过这种现象。如果你常在一条平日里就很拥堵的路上开车，那么路上经常拥堵，就意味着它的流量强度接近 <span style="border-bottom:1px dotted currentColor" data-gap="90-2">1</span>。如果某件事使车流量比平时哪怕只多一点，你也可能耽搁很长时间。

<a id="b36"></a>

为了切实体会排队时延是怎么回事，我们再次建议你访问本教材的网站，那里有一段演示排队过程的交互式动画。如果你把分组到达速率调得足够高，使流量强度超过 <span style="border-bottom:1px dotted currentColor" data-gap="90-3">1</span>，就会看到队列随时间慢慢变长。

<a id="b37"></a>

### 丢包

<a id="b38"></a>

在上面的讨论中，我们假设队列可以容纳无穷多个分组。实际上，链路前的队列容量有限，具体能容纳多少分组，在很大程度上取决于路由器的设计和成本。由于队列容量有限，当流量强度趋近 <span style="border-bottom:1px dotted currentColor" data-gap="90-4">1</span> 时，分组时延实际上并不会趋于无穷大。可能发生的情况是，一个分组到达时发现队列已满。由于没有地方存放它，路由器就会丢弃这个分组，也就是说，分组丢失了。当流量强度大于 <span style="border-bottom:1px dotted currentColor" data-gap="90-5">1</span> 时，在前面的交互式动画中也可以看到这种队列溢出现象。

<a id="b39"></a>

从端系统的角度看，分组丢失就像是分组已经送入网络核心，却始终没有在目的地从网络中出来。丢失的分组所占的比例随流量强度增大而上升。因此，衡量结点的性能时，往往既要看时延，又要看丢包概率。正如后续各章将要讨论的，为了确保所有数据最终都从源传到目的地，可以对丢失的分组进行端到端重传。

<a id="b40"></a>

## 1.4.3 端到端时延

<a id="b41"></a>

到目前为止，我们的讨论都集中在结点时延上，即在单台路由器处产生的时延。现在我们考虑从源到目的地的总时延。为了把握这个概念，假设源主机与目的主机之间有 $N-1$ 台路由器。我们还暂且假设网络没有拥塞（因而排队时延可以忽略），每台路由器和源主机的处理时延均为 $d_{\mathrm{proc}}$，每台路由器和源主机向外发送的传输速率均为 <span style="border-bottom:1px dotted currentColor" data-gap="91-3"><em>R</em> bits/sec</span>，每条链路的传播时延均为 $d_{\mathrm{prop}}$。把各个结点的时延累加起来，就得到端到端时延

> 中文第 8 版第 47 页　旧版式（1-2）假设有 N 条链路、N−1 台中间路由器，各段时延相同且忽略排队。总时延为 d\_end-end = N(d\_proc + d\_trans + d\_prop)，其中 d\_trans = L/R。

<a id="b42"></a>

$$
d_{\text{end-end}}=N(d_{\mathrm{proc}}+d_{\mathrm{trans}}+d_{\mathrm{prop}})\tag{1.2}
$$

<a id="b43"></a>

其中，仍有 $d_{\mathrm{trans}}=L/R$，<span style="border-bottom:1px dotted currentColor" data-gap="91-7"><em>L</em></span> 是分组长度。请注意，[式 1.2](net-1-4.md#b42) 是[式 1.1](net-1-3.md#b11) 的推广，[式 1.1](net-1-3.md#b11) 没有考虑处理时延和传播时延。如何将[式 1.2](net-1-4.md#b42) 推广到各结点的时延互不相同、每个结点又都有平均排队时延的情况，留给你来完成。

<a id="b44"></a>

### 路由跟踪工具 Traceroute

<a id="b45"></a>

要亲身体会计算机网络中的端到端时延，我们可以借助 Traceroute 程序。Traceroute 是一个能在任何因特网主机上运行的简单程序。当用户指定目的主机名后，源主机上的这个程序就会朝该目的地发送多个特殊分组。这些分组在前往目的地的途中会经过一系列路由器。路由器收到这样的特殊分组时，会向源发回一条包含该路由器名称和地址的简短报文。

<a id="b46"></a>

具体来说，源向网络发送一系列特殊分组，每个分组的目的地址都是最终目的地的地址。其中，第一个分组的标记值为 <span style="border-bottom:1px dotted currentColor" data-gap="92-1">1</span>，第二个为 <span style="border-bottom:1px dotted currentColor" data-gap="92-2">2</span>，依此类推。源与目的地之间的路由器每收到一个这种特殊分组，就把标记值减一，然后将分组继续向前转发。不过，如果标记值在某台路由器上减为零，这台路由器就不再向目的地转发该分组，而是向源发回一条报文。目的主机收到标记值为 <span style="border-bottom:1px dotted currentColor" data-gap="92-3">1</span> 的分组时，也会向源发回一条报文。（源收到目的主机发来的报文后，就停止发送这些特殊分组。）源记录从发送分组到收到相应返回报文所经过的时间，还会记录返回该报文的路由器（或目的主机）的名称和地址。通过这种方式，源可以重建分组从源到目的地所经过的路由，还能确定到沿途每台路由器的往返时延。 实际上，Traceroute 会将刚才描述的实验重复三次，因此源实际向目的地发送 $3N$ 个分组，其中 $N-1$ 是源和目的地之间的路由器数。RFC <span style="border-bottom:1px dotted currentColor" data-gap="92-6">1393</span> 详细介绍了 Traceroute。

<a id="b47"></a>

下面给出 Traceroute 程序输出的一个例子。这次跟踪的路由从源主机 gaia.cs.umass.edu（位于马萨诸塞大学）通往巴黎索邦大学（原名 UPMC）计算机科学系的一台主机。输出共六列，第一列是前面所说的标记值，即路由器沿途所处的序号，第二列是路由器的名称，第三列是路由器的地址（形式为 <span style="border-bottom:1px dotted currentColor" data-gap="93-1">xxx.xxx.xxx.xxx</span>），最后三列是三次实验的往返时延。如果因网络丢包，源主机从某台路由器收到的报文不足三条，Traceroute 就会在该路由器的序号后加一个星号，列出的往返时延也会少于三个。

<a id="b48"></a>

> 所提供的 PDF 中，traceroute 输出有几行在页面右边缘被截断。

<a id="b49"></a>

```
 1  gw-vlan-2451.cs.umass.edu (128.119.245.1) 1.899 ms 3.266 ms 3.2
 2  j-cs-gw-int-10-240.cs.umass.edu (10.119.240.254) 1.296 ms 1.276
 3  n5-rt-1-1-xe-2-1-0.gw.umass.edu (128.119.3.33) 2.237 ms 2.217 m
 4  core1-rt-et-5-2-0.gw.umass.edu (128.119.0.9) 0.351 ms 0.392 ms
 5  border1-rt-et-5-0-0.gw.umass.edu (192.80.83.102) 0.345 ms 0.345
 6  nox300gw1-umass-re.nox.org (192.5.89.101) 3.260 ms 0.416 ms 3.1
 7  nox300gw1-umass-re.nox.org (192.5.89.101) 3.165 ms 7.326 ms 7.3
 8  198.71.45.237 (198.71.45.237) 77.826 ms 77.246 ms 77.744 ms
 9  renater-lb1-gw.mx1.par.fr.geant.net (62.40.124.70) 79.357 ms 77
10  193.51.180.109 (193.51.180.109) 78.379 ms 79.936 80.042 ms
11  * 193.51.180.109 (193.51.180.109) 80.640 ms *
12  * 195.221.127.182 (195.221.127.182) 78.408 ms *
13  195.221.127.182 (195.221.127.182) 80.686 ms 80.796 ms 78.434 ms
14  r-upmc1.reseau.jussieu.fr (134.157.254.10) 78.399 ms * 81.353 m
```

<a id="b50"></a>

在上面的跟踪结果中，源与目的地之间有 <span style="border-bottom:1px dotted currentColor" data-gap="93-2">14</span> 台路由器。其中大多数路由器都有名称，所有路由器都有地址。例如，路由器 <span style="border-bottom:1px dotted currentColor" data-gap="93-3">4</span> 的名称为 `core1-rt-et-5-2-0.gw.umass.edu`，地址为 `128.119.0.9`。查看这台路由器对应的数据可以看出，在 3 次试验中的第 1 次，源与这台路由器之间的往返时延为 <span style="border-bottom:1px dotted currentColor" data-gap="93-4">0.351 毫秒</span>。随后两次试验的往返时延分别为 <span style="border-bottom:1px dotted currentColor" data-gap="93-5">0.392</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="93-6">0.380 毫秒</span>。这些往返时延包括刚才讨论的所有时延，即传输时延、传播时延、路由器处理时延和排队时延。

<a id="b51"></a>

由于排队时延随时间变化，发往路由器 $n$ 的分组 $n$ 的往返时延，有时会比发往路由器 $n+1$ 的分组 $n+1$ 的往返时延更长。上例中就出现了这种现象，到路由器 <span style="border-bottom:1px dotted currentColor" data-gap="93-11">12</span> 的时延比到路由器 <span style="border-bottom:1px dotted currentColor" data-gap="93-12">11</span> 的时延还短。还请注意，从路由器 <span style="border-bottom:1px dotted currentColor" data-gap="93-13">7</span> 到路由器 <span style="border-bottom:1px dotted currentColor" data-gap="93-14">8</span>，往返时延大幅增加。这是因为路由器 <span style="border-bottom:1px dotted currentColor" data-gap="94-1">7</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="94-2">8</span> 之间有一条横跨大西洋的光纤链路，产生了较大的传播时延。有不少免费软件为 Traceroute 提供了图形界面，PingPlotter \[PingPlotter 2025\] 就是我们最喜欢的一款。另一个常用工具是 Whois，它通过查询分布式的 Whois 数据库，提供 IP 地址的注册信息。

<a id="b52"></a>

### 端系统时延、应用时延及其他时延

<a id="b53"></a>

除了处理时延、传输时延和传播时延，端系统中还可能产生其他不容忽视的时延。例如，当端系统想向共享介质发送分组时（如使用 WiFi 或电缆调制解调器时），它可能会有意推迟发送，这是它与其他端系统共享介质所遵循的协议的一部分。我们将在 [第 6 章](net-6.md) 中详细讨论这类协议。另一种重要的时延是媒体分组化时延，Zoom 和 Google Hangouts 等视频会议应用中就有这种时延。在视频会议中，发送方必须先用经过编码的数字化视频和语音填满一个分组，才能将这个分组交给因特网。

<a id="b54"></a>

## 1.4.4 计算机网络中的吞吐量

<a id="b55"></a>

除了时延和丢包率，计算机网络中另一个关键的性能指标是端到端吞吐量。为了定义吞吐量，我们来考虑通过计算机网络把一个大文件从主机 A 传送到主机 B 的情形。例如，传送的可能是从一台计算机发往另一台计算机的一段很大的视频。在任一时刻，瞬时吞吐量就是主机 B 在该时刻接收文件的速率（以 <span style="border-bottom:1px dotted currentColor" data-gap="94-3">比特/秒</span> 为单位）。（许多应用在下载时都会在用户界面上显示瞬时吞吐量，你或许早就注意到了！不妨用 Speedtest 应用 \[Speedtest 2025\] 测量一下你的设备与因特网上各处服务器之间的端到端时延和下载吞吐量。）如果文件由 $F$ 比特组成，主机 B 用了 $T$ 秒接收全部 $F$ 比特，那么这次文件传送的平均吞吐量就是 $F/T\ \mathrm{bits/sec}$。对于因特网电话等应用，我们希望时延低，且瞬时吞吐量始终高于某个阈值（例如，某些因特网电话应用要求超过 <span style="border-bottom:1px dotted currentColor" data-gap="95-3">24 kbps</span>，某些实时视频应用则要求超过 <span style="border-bottom:1px dotted currentColor" data-gap="95-4">256 kbps</span>）。对于另一些应用，包括涉及文件传送的应用，时延并不关键，但我们希望吞吐量尽可能高。

> 中文第 8 版第 49 页　旧版用 F 表示文件的比特数，用 T 表示接收完整文件所需的秒数，平均吞吐量为 F/T 比特/秒。

<a id="b56"></a>

为了进一步理解吞吐量这一重要概念，我们来看几个例子。[图 1.20](net-1-4.md#b58)(a) 中，两个端系统（一个服务器和一个客户机）通过两条通信链路和一台路由器相连。考虑从服务器向客户机传送文件时的吞吐量。用 <span style="border-bottom:1px dotted currentColor" data-gap="95-5"><em>R</em><sub>s</sub></span> 表示服务器与路由器之间的链路速率，用 <span style="border-bottom:1px dotted currentColor" data-gap="95-6"><em>R</em><sub>c</sub></span> 表示路由器与客户机之间的链路速率。假设整个网络中传送的比特都由服务器发往客户机。现在要问，在这种理想情况下，从服务器到客户机的吞吐量是多少？为回答这个问题，我们可以把比特想象成流体，把通信链路想象成管道。显然，服务器向其链路泵入比特的速率不能超过 <span style="border-bottom:1px dotted currentColor" data-gap="95-7"><em>R</em><sub>s</sub></span> bps，路由器转发比特的速率也不能超过 <span style="border-bottom:1px dotted currentColor" data-gap="95-8"><em>R</em><sub>c</sub></span> bps。如果 $R_s<R_c$，那么服务器泵入的比特会直接“流过”路由器，以 <span style="border-bottom:1px dotted currentColor" data-gap="95-10"><em>R</em><sub>s</sub></span> bps 的速率到达客户机，因而吞吐量为 <span style="border-bottom:1px dotted currentColor" data-gap="95-11"><em>R</em><sub>s</sub></span> bps。反之，如果 $R_c<R_s$，那么路由器转发比特的速度就会赶不上接收比特的速度。 在这种情况下，比特只能以速率 <span style="border-bottom:1px dotted currentColor" data-gap="95-13"><em>R</em><sub>c</sub></span> 离开路由器，因而端到端吞吐量为 <span style="border-bottom:1px dotted currentColor" data-gap="95-14"><em>R</em><sub>c</sub></span>。（还要注意，如果比特持续以速率 <span style="border-bottom:1px dotted currentColor" data-gap="95-15"><em>R</em><sub>s</sub></span> 到达路由器，又持续以速率 <span style="border-bottom:1px dotted currentColor" data-gap="95-16"><em>R</em><sub>c</sub></span> 离开，那么路由器中积压的等待发往客户机的比特就会越来越多。这可太糟糕了！）因此，对于这个只有两条链路的简单网络，吞吐量为 min$\{R_c,R_s\}$，也就是瓶颈链路的传输速率。确定了吞吐量，现在就可以估算出，从服务器向客户机传送一个大小为 $F$ 比特的大文件所需的时间约为 $F/\min\{R_c,R_s\}$。举个具体的例子，假设你正在下载一个 <span style="border-bottom:1px dotted currentColor" data-gap="95-20">MP3</span> 文件，大小为 $F=32\times 10^6$ 比特，服务器的传输速率为 $R_s=2\,\mathrm{Mbps}$，你的接入链路速率为 $R_c=1\,\mathrm{Mbps}$。那么，传送该文件所需的时间为 <span style="border-bottom:1px dotted currentColor" data-gap="95-24">32 秒</span>。当然，这些计算吞吐量和传送时间的表达式都只给出了近似值，因为它们没有考虑存储转发时延、处理时延以及协议 <span style="border-bottom:1px dotted currentColor" data-gap="96-11">开销</span>。

> 中文第 8 版第 49 页　旧版的两条链路串联且没有其他流量时，吞吐量取 min{R\_s, R\_c}，传完 F 比特约需 F/min{R\_s, R\_c} 秒。旧版示例取 32×10⁶ 比特、2 Mbps 和 1 Mbps，约需 32 秒。

<a id="b58"></a>

![图 1.20 · 从服务器向客户机传送文件时的吞吐量 — 上图的两条链路速率为 R_s 和 R_c。下图显示一条包含 N 条链路的路径，依次标出第 1、第 2 和第 N 条链路的速率。](../../assets/net/drawings/fig-1-20-zh.svg)

<a id="b57"></a>

[图 1.20](net-1-4.md#b58)： 从服务器向客户机传送文件时的吞吐量

<a id="b59"></a>

再看[图 1.20](net-1-4.md#b58)(b)，这个网络中服务器与客户机之间有 <em>N</em> 条链路，这 <span style="border-bottom:1px dotted currentColor" data-gap="96-1"><em>N</em></span> 条链路的传输速率分别为 $R_1,R_2,\ldots,R_N$。采用与分析两条链路的网络时相同的方法，可以得到从服务器向客户机传送文件时的吞吐量为 min $\{R_1,R_2,\ldots,R_N\}$，同样是服务器与客户机之间路径上瓶颈链路的传输速率。

> 中文第 8 版第 49 页　旧版把各链路速率依次记为 R₁、R₂、…、R\_N。在没有其他流量的例子中，吞吐量为 min{R₁, R₂, …, R\_N}。

<a id="b60"></a>

现在来看另一个取材于当今因特网的例子。[图 1.21](net-1-4.md#b62)(a) 中有两个连接到计算机网络的端系统，一个服务器和一个客户机。考虑从服务器向客户机传送文件时的吞吐量。服务器通过速率为 <span style="border-bottom:1px dotted currentColor" data-gap="96-4"><em>R</em><sub>s</sub></span> 的接入链路连接到网络，客户机则通过速率为 <span style="border-bottom:1px dotted currentColor" data-gap="96-5"><em>R</em><sub>c</sub></span> 的接入链路连接到网络。现在假设通信网络核心中所有链路的传输速率都很高，远高于 <span style="border-bottom:1px dotted currentColor" data-gap="96-6"><em>R</em><sub>s</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="96-7"><em>R</em><sub>c</sub></span>。事实上，如今因特网核心中的高速链路都预留了充足的容量，很少发生拥塞。再假设整个网络中传送的比特都由服务器发往客户机。在这个例子中，计算机网络的核心就像一根粗大的管道，因此比特从源流向目的地的速率仍然是 <span style="border-bottom:1px dotted currentColor" data-gap="96-8"><em>R</em><sub>s</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="96-9"><em>R</em><sub>c</sub></span> 中的较小值，即 $\text{吞吐量}=\min\{R_s,R_c\}$。因此，在当今的因特网中，限制吞吐量的通常是接入网。

<a id="b62"></a>

![图 1.21 · 端到端吞吐量 — 左图是一台客户机从一台服务器下载。右图中，十对服务器与客户机同时传输文件，共享网络核心中速率为 R 的瓶颈链路。](../../assets/net/drawings/fig-1-21-zh.svg)

<a id="b61"></a>

[图 1.21](net-1-4.md#b62)： 端到端吞吐量。（a）一台客户机从一台服务器下载文件。（b）10 台客户机分别从 10 台服务器下载文件。

<a id="b63"></a>

作为最后一个例子，来看[图 1.21](net-1-4.md#b62)(b)，其中有 <span style="border-bottom:1px dotted currentColor" data-gap="97-1">10</span> 台服务器和 <span style="border-bottom:1px dotted currentColor" data-gap="97-2">10</span> 台客户机连接到计算机网络的核心。在这个例子中，有 <span style="border-bottom:1px dotted currentColor" data-gap="97-3">10</span> 个下载任务同时进行，涉及 <span style="border-bottom:1px dotted currentColor" data-gap="97-4">10</span> 对客户机和服务器。假设当前网络中只有这 <span style="border-bottom:1px dotted currentColor" data-gap="97-5">10</span> 个下载任务产生的流量。如图所示，网络核心中有一条链路，全部 <span style="border-bottom:1px dotted currentColor" data-gap="97-6">10</span> 个下载任务的数据都要经过这条链路。用 <span style="border-bottom:1px dotted currentColor" data-gap="97-7"><em>R</em></span> 表示这条链路的传输速率 <span data-gap="97-8">[…]</span>。假设所有服务器的接入链路速率均为 <span style="border-bottom:1px dotted currentColor" data-gap="97-9"><em>R</em><sub>s</sub></span>，所有客户机的接入链路速率均为 <span style="border-bottom:1px dotted currentColor" data-gap="97-10"><em>R</em><sub>c</sub></span>，网络核心中除速率为 <span style="border-bottom:1px dotted currentColor" data-gap="97-11"><em>R</em></span> 的那条共享链路外，其余所有链路的传输速率都远大于 <span style="border-bottom:1px dotted currentColor" data-gap="97-12"><em>R</em><sub>s</sub></span>、<span style="border-bottom:1px dotted currentColor" data-gap="97-13"><em>R</em><sub>c</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="97-14"><em>R</em></span>。现在我们要问，各个下载任务的吞吐量是多少？显然，如果共享链路的速率 <span style="border-bottom:1px dotted currentColor" data-gap="97-15"><em>R</em></span> 很高，比如达到 <span style="border-bottom:1px dotted currentColor" data-gap="97-16"><em>R</em><sub>s</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="97-17"><em>R</em><sub>c</sub></span> 的上百倍，那么每个下载任务的吞吐量仍将是 $\min\{R_s,R_c\}$。但如果共享链路的速率与 <span style="border-bottom:1px dotted currentColor" data-gap="97-19"><em>R</em><sub>s</sub></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="97-20"><em>R</em><sub>c</sub></span> 处于同一数量级，又会怎样呢？这时吞吐量是多少？我们来看一个具体的例子。假设 $R_s=2\,\mathrm{Mbps}$，$R_c=1\,\mathrm{Mbps}$，$R=5\,\mathrm{Mbps}$，且共享链路将其传输速率平均分配给这 10 个下载任务。 这时，每个下载任务的瓶颈就从接入网转移到了网络核心中的那条共享链路上，这条链路只能为每个下载任务提供 <span style="border-bottom:1px dotted currentColor" data-gap="98-1">500 kbps</span> 的吞吐量。因此，每个下载任务的端到端吞吐量现在降到了 <span style="border-bottom:1px dotted currentColor" data-gap="98-2">500 kbps</span>。

> 中文第 8 版第 50 页　旧版例中，服务器和客户机的接入速率分别为 2 Mbps、1 Mbps。10 个下载平分 5 Mbps 的共享链路，每个下载只能分到 500 kbps。

<a id="b64"></a>

[图 1.20](net-1-4.md#b58) 和[图 1.21](net-1-4.md#b62)(a) 中的例子表明，吞吐量取决于数据流经的各条链路的传输速率。我们看到，当没有其他流量干扰时，只需取源与目的地之间路径上的最低传输速率，就可以得到吞吐量的近似值。[图 1.21](net-1-4.md#b62)(b) 中的例子表明，更一般地说，吞吐量既取决于路径上各条链路的传输速率，也取决于途中的其他流量。特别是，如果还有许多其他数据流经过某条链路，那么即使这条链路的传输速率很高，它也可能成为某次文件传送的瓶颈链路。我们将在课后习题和后续各章中更深入地考察计算机网络的吞吐量。
