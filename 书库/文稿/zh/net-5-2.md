# 5.2 路由选择算法

原版第 484–504 页 · [English](../en/net-5-2.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。点线内容是按同册文字或图表校补的读法。 [在阅读版中核对依据](../../../双语书架.html#read/net-5-2)

[参校 · 中文第 8 版 · 5.2 路由选择算法](../../references/net.pdf#page=268)

<a id="b0"></a>

本节将学习路由选择算法。它的目标是在路由器组成的网络中，确定从发送方到接收方的良好路径（也称路由）。通常，“好”路径是指开销最低的路径。不过我们将看到，在实践中，策略等现实因素也会发挥作用（例如，可能有这样一条规则，“属于组织 <span data-gap="484-2">[…]</span> 的路由器 <span data-gap="484-1">[…]</span> 不应转发来自组织 <span data-gap="484-3">[…]</span> 所拥有网络的任何分组”）。注意，无论网络控制平面采用逐路由器控制方法，还是逻辑集中式控制方法，分组从发送主机前往接收主机的途中所经过的路由器都必须构成一个明确的序列。因此，计算这些路径的路由选择算法具有根本的重要性，也有资格列入我们那份包含 <span data-gap="484-4">[…]</span> 个最基本、最重要的网络概念的清单。

<a id="b1"></a>

我们用图来描述路由选择问题。回想一下，图 <span data-gap="484-5">[…]</span> 由结点集合 <span style="border-bottom:1px dotted currentColor" data-gap="484-6"><em>N</em></span> 和边集合 <span style="border-bottom:1px dotted currentColor" data-gap="484-7"><em>E</em></span> 组成，其中每条边都是由 <span style="border-bottom:1px dotted currentColor" data-gap="484-8"><em>N</em></span> 中的两个结点组成的结点对。在网络层路由选择的背景下，图中的结点表示路由器，即做出分组转发决策的地方，而连接这些结点的边表示路由器之间的物理链路。[图 5.3](net-5-2.md#b3) 展示了这样一个计算机网络的抽象图模型。学习 BGP 域间路由选择协议时，我们将看到结点代表网络，而连接两个这样的结点的边则代表两个网络之间的直接连接（称为对等互连）。要查看一些表示实际网络拓扑的图，可参见 \[CAIDA 2025; NetworkingChannel Diot 2021\]。关于各种基于图的模型能在多大程度上刻画因特网的讨论，参见 \[Zegura 1997, Faloutsos 1999, Li 2004\]。

<a id="b3"></a>

![Figure 5.3: Abstract graph model of a computer network](../../assets/net/pdf14549.jpg)

<a id="b2"></a>

[图 5.3](net-5-2.md#b3)： 计算机网络的抽象图模型

<a id="b4"></a>

如 [图 5.3](net-5-2.md#b3) 所示，每条边还带有一个表示其开销的数值。通常，边的开销可以反映相应链路的物理长度（例如，跨洋链路的开销可能高于短途陆地链路）、链路速率，或使用链路所需的货币成本。这里我们只把边的开销视为已知量，不去考虑它们是如何确定的。对于 <span style="border-bottom:1px dotted currentColor" data-gap="485-2"><em>E</em></span> 中的任意一条边 <span data-gap="485-1">[…]</span>，我们用 <span data-gap="485-3">[…]</span> 表示结点 <span data-gap="485-4">[…]</span> 与 <span data-gap="485-5">[…]</span> 之间这条边的开销。如果结点对 <span data-gap="485-6">[…]</span> 不属于 <span style="border-bottom:1px dotted currentColor" data-gap="485-7"><em>E</em></span>，就令 <span data-gap="485-8">[…]</span>。此外，这里只讨论无向图（即边没有方向的图），因此边 <span data-gap="485-9">[…]</span> 与边 <span data-gap="485-10">[…]</span> 是同一条边，且 <span data-gap="485-11">[…]</span>。不过，我们将学习的算法很容易扩展到有向链路在两个方向上的开销不同的情形。另外，如果 <span data-gap="485-14">[…]</span> 属于 <span style="border-bottom:1px dotted currentColor" data-gap="485-15"><em>E</em></span>，就称结点 <span data-gap="485-12">[…]</span> 是结点 <span data-gap="485-13">[…]</span> 的邻居。

> [中文第 8 版第 268 页](../../references/net.pdf#page=268)　（仅供参校）第 8 版用 c(x,y) 表示边 (x,y) 的开销，若 (x,y) ∉ E，则 c(x,y) = ∞，无向图中 c(x,y) = c(y,x)。

<a id="b5"></a>

既然在抽象图模型中为各条边都指定了开销，那么路由选择算法的一个自然目标就是找出源与目的地之间开销最低的路径。为了更精确地表述这个问题，回想一下，图 <span data-gap="485-16">[…]</span> 中的一条路径是一个结点序列 <span data-gap="485-17">[…]</span>，其中每个结点对 <span data-gap="485-18">[…]</span>、<span data-gap="485-19">[…]</span>、…、<span data-gap="485-20">[…]</span> 都是 <span style="border-bottom:1px dotted currentColor" data-gap="485-21"><em>E</em></span> 中的边。路径 <span data-gap="485-22">[…]</span> 的开销就是沿途所有边的开销之和，即 <span data-gap="485-23">[…]</span>。给定任意两个结点 <span data-gap="485-24">[…]</span> 和 <span data-gap="485-25">[…]</span>，它们之间通常有许多条路径，每条路径都有相应的开销。其中有一条或多条路径的开销最低。因此，最低开销问题很明确，就是找出源与目的地之间一条开销最低的路径。例如，在 [图 5.3](net-5-2.md#b3) 中，源结点 <em>u</em> 与目的结点 <span data-gap="485-26">[…]</span> 之间的最低开销路径是 <span data-gap="485-27">[…]</span>，路径开销为 <span data-gap="485-28">[…]</span>。注意，如果图中所有边的开销都相同，最低开销路径也就是最短路径（即源与目的地之间所含链路数最少的路径）。

> [中文第 8 版第 269 页](../../references/net.pdf#page=269)　（仅供参校）第 8 版把图记为 G = (N,E)，路径 (x₁,…,xₚ) 的开销是各段 c(xᵢ,xᵢ₊₁) 之和，图 5-3 中 u → x → y → w 的开销为 3。

<a id="b6"></a>

作为一个简单的练习，试着在 [图 5.3](net-5-2.md#b3) 中找出从结点 <span data-gap="486-1">[…]</span> 到 <span data-gap="486-2">[…]</span> 的最低开销路径，再回想一下自己是怎样算出这条路径的。如果你和大多数人一样，大概是先观察 [图 5.3](net-5-2.md#b3)，沿着从 <span data-gap="486-5">[…]</span> 到 <span data-gap="486-6">[…]</span> 的几条路线走一走，再设法说服自己，选中的那条路径在所有可能的路径中开销最低，就这样找到了从 <span data-gap="486-3">[…]</span> 到 <span data-gap="486-4">[…]</span> 的路径。（你检查了 <span data-gap="486-8">[…]</span> 与 <span data-gap="486-9">[…]</span> 之间全部 <span data-gap="486-7">[…]</span> 条可能的路径吗？大概没有吧！）这种计算就是集中式路由选择算法的一个例子。路由选择算法只在一个地方，也就是你的大脑中运行，掌握着网络的全部信息。大体上说，区分集中式与分散式是对路由选择算法进行分类的一种方式。

<a id="b7"></a>

- 集中式路由选择算法利用有关整个网络的完整信息，计算从源到目的地的最低开销路径。也就是说，算法的输入是所有结点之间的连通关系和全部链路的开销。这就要求算法在实际执行计算之前，先以某种方式获得这些信息。计算本身可以在一个地点执行（例如 [图 5.2](net-5-1.md#b8) 中逻辑上集中的控制器），也可以在每台路由器的路由选择组件中各自执行一遍（如 [图 5.1](net-5-1.md#b6) 所示）。不过，区分这类算法的关键特征在于，算法掌握了关于连通关系和链路开销的完整信息。具有全局状态信息的算法通常称为链路状态（LS）算法，因为算法必须知道网络中每条链路的开销。我们将在 [第 5.2.1 节](net-5-2.md#b11) 中研究 LS 算法。

<a id="b8"></a>

- 在分散式路由选择算法中，各台路由器以分布式、迭代的方式计算最低开销路径。没有任何一个结点掌握网络中所有链路开销的完整信息。起初，每个结点只知道与自己直接相连的链路的开销。随后，结点通过反复计算并与邻居结点交换信息，逐渐算出到某个或某组目的结点的最低开销路径。我们将在 [第 5.2.2 节](net-5-2.md#b39) 中研究的分散式路由选择算法，称为距离向量（DV）算法，因为每个结点都维护一个向量，其中包含到网络中所有其他结点的开销（距离）的估计值。这类分散式算法需要相邻路由器相互交换报文，因而也许更自然地适用于 [图 5.1](net-5-1.md#b6) 所示的控制平面，其中各台路由器直接交互。

<a id="b9"></a>

路由选择算法的第二种基本分类方式，是区分静态算法和动态算法。采用静态路由选择算法时，路由随时间变化得很慢，往往是由于人工干预才发生变化（例如有人手动修改链路开销）。动态路由选择算法则会随着网络流量负载或拓扑的变化而改变路由。动态算法既可以周期性地运行，也可以在拓扑或链路开销发生变化时立即运行。动态算法对网络变化的反应更灵敏，但也更容易出现路由环路和路由振荡等问题。

<a id="b10"></a>

路由选择算法的第三种分类方式，是看算法对负载是否敏感。在负载敏感算法中，链路开销动态变化，以反映相应链路当前的拥塞程度。如果将当前拥塞的链路的开销设得较高，路由选择算法就会倾向于选择绕开这条拥塞链路的路由。早期 ARPAnet 的路由选择算法对负载敏感 \[McQuillan 1980\]，但在使用中遇到了不少困难 \[Huitema 1998\]。当今因特网的路由选择算法（如 RIP、OSPF 和 BGP）对负载不敏感，因为链路开销并不显式反映其当前（或不久前）的拥塞程度。

<a id="b11"></a>

## 5.2.1 链路状态（LS）路由选择算法

<a id="b12"></a>

> 课堂示例：Dijkstra 链路状态算法的执行过程

<a id="b13"></a>

回想一下，在链路状态算法中，网络拓扑和所有链路的开销都是已知的，也就是说，可以作为 LS 算法的输入。在实际中，为了做到这一点，每个结点都向网络中的所有其他结点广播链路状态分组，每个分组包含与该结点相连的各条链路的标识和开销。这通常通过链路状态广播算法 \[Perlman 1999\] 来实现（例如，[第 5.3 节](net-5-3.md) 将讨论的因特网 OSPF 路由选择协议就采用了这种做法）。各个结点广播的结果是，所有结点都获得了相同且完整的网络视图。随后，每个结点都可以运行 LS 算法，计算出与其他各结点相同的一组最低开销路径。

<a id="b14"></a>

下面要介绍的链路状态路由选择算法以其发明者的名字命名，称为 Dijkstra 算法。与它密切相关的另一种算法是 Prim 算法。有关图算法的一般性讨论，可参阅 \[Cormen 2001\]。Dijkstra 算法计算从一个结点（源结点，记为 <span style="border-bottom:1px dotted currentColor" data-gap="488-1"><em>u</em></span>）到网络中所有其他结点的最低开销路径。Dijkstra 算法是一种迭代算法，具有如下性质：算法经过 <span data-gap="488-2">[…]</span> 轮迭代后，到 <span data-gap="488-3">[…]</span> 个目的结点的最低开销路径就已确定，而且在通往所有目的结点的最低开销路径中，这 <span data-gap="488-4">[…]</span> 条路径的开销是最小的 <span data-gap="488-5">[…]</span> 个值。下面定义所用的记号。

> [中文第 8 版第 270 页](../../references/net.pdf#page=270)　（仅供参校）第 8 版用 k 表示迭代次数，第 k 次迭代结束时已知通往 k 个目的结点的最低开销路径，这 k 条路径的开销是所有目的结点的最低开销中最小的 k 个。

<a id="b15"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="488-6"><em>D</em>(<em>v</em>)</span>：截至本轮迭代，从源结点到目的结点 <span style="border-bottom:1px dotted currentColor" data-gap="488-7"><em>v</em></span> 的已知最低开销。

<a id="b16"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="488-8"><em>p</em>(<em>v</em>)</span>：在从源到 <span style="border-bottom:1px dotted currentColor" data-gap="488-10"><em>v</em></span> 的当前最低开销路径上，紧接在 <span style="border-bottom:1px dotted currentColor" data-gap="488-9"><em>v</em></span> 之前的结点（即其邻居）。

<a id="b17"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="489-1"><em>N</em>′</span>：结点的一个子集。如果从源到 <span style="border-bottom:1px dotted currentColor" data-gap="489-4"><em>v</em></span> 的最低开销路径已经确定，那么 <span style="border-bottom:1px dotted currentColor" data-gap="489-2"><em>v</em></span> 就属于 <span style="border-bottom:1px dotted currentColor" data-gap="489-3"><em>N</em>′</span>。

<a id="b18"></a>

这个集中式路由选择算法由一个初始化步骤和随后的一个循环组成。循环的执行次数等于网络中的结点数。算法终止时，就已算出从源结点 <span style="border-bottom:1px dotted currentColor" data-gap="489-5"><em>u</em></span> 到网络中其他每个结点的最短路径。

<a id="b19"></a>

### 从源结点出发的链路状态（LS）算法

<a id="b20"></a>

```
 1  Initialization:
 2   N’ = {u}
 3   for all nodes v
 4     if v is a neighbor of u
 5       then D(v) = c(u,v)
 6     else D(v) = ∞
 7  
 8  Loop
 9   find w not in N’ such that D(w) is a minimum
10   add w to N’
11   update D(v) for each neighbor v of w and not in N’:
12         D(v) = min(D(v), D(w)+ c(w,v) )
13    /* new cost to v is either old cost to v or known
14     least path cost to w plus cost from <w> to v */
15   until N’= N
```

<a id="b21"></a>

举个例子，考虑 [图 5.3](net-5-2.md#b3) 中的网络，计算从 <span style="border-bottom:1px dotted currentColor" data-gap="489-6"><em>u</em></span> 到所有可能的目的结点的最低开销路径。[表 5.1](net-5-2.md#b26) 以表格形式汇总了算法的计算过程，其中每一行给出一轮迭代结束时算法中各个变量的值。下面详细考察最初几步。

<a id="b22"></a>

- 在初始化步骤中，从 <span style="border-bottom:1px dotted currentColor" data-gap="490-1"><em>u</em></span> 到其直接相连的邻居 <span style="border-bottom:1px dotted currentColor" data-gap="490-2"><em>v</em></span>、<span style="border-bottom:1px dotted currentColor" data-gap="490-3"><em>x</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="490-4"><em>w</em></span> 的当前已知最低路径开销分别初始化为 <span style="border-bottom:1px dotted currentColor" data-gap="490-5">2</span>、<span style="border-bottom:1px dotted currentColor" data-gap="490-6">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="490-7">5</span>。特别要注意，到 <span style="border-bottom:1px dotted currentColor" data-gap="490-8"><em>w</em></span> 的开销设为 <span style="border-bottom:1px dotted currentColor" data-gap="490-9">5</span>（尽管我们很快就会看到，确实存在一条开销更低的路径），因为这是从 <span style="border-bottom:1px dotted currentColor" data-gap="490-10"><em>u</em></span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="490-11"><em>w</em></span> 的直连链路（一跳）的开销。由于 <span data-gap="490-12">[…]</span> 和 <span data-gap="490-13">[…]</span> 都不与 <span style="border-bottom:1px dotted currentColor" data-gap="490-14"><em>u</em></span> 直接相连，到这两个结点的开销都设为无穷大。

> [中文第 8 版第 271 页](../../references/net.pdf#page=271)　（仅供参校）第 8 版表 5-1 从 u 出发，到 v、w、x、y、z 的初始开销依次为 2、5、1、∞、∞。

<a id="b23"></a>

- 在第一轮迭代中，我们在尚未加入集合 <span style="border-bottom:1px dotted currentColor" data-gap="490-15"><em>N</em>′</span> 的结点中，查找截至上一轮迭代结束时开销最低的结点。这个结点是 <span style="border-bottom:1px dotted currentColor" data-gap="490-16"><em>x</em></span>，开销为 <span style="border-bottom:1px dotted currentColor" data-gap="490-17">1</span>，于是将 <span style="border-bottom:1px dotted currentColor" data-gap="490-18"><em>x</em></span> 加入集合 <span style="border-bottom:1px dotted currentColor" data-gap="490-19"><em>N</em>′</span>。随后，执行 LS 算法第 <span data-gap="490-20">[…]</span> 行，更新所有结点 <span style="border-bottom:1px dotted currentColor" data-gap="490-22"><em>v</em></span> 的 <span style="border-bottom:1px dotted currentColor" data-gap="490-21"><em>D</em>(<em>v</em>)</span>，得到 [表 5.1](net-5-2.md#b26) 第二行（步骤 1）所示的结果。到 <span data-gap="490-23">[…]</span> 的路径开销保持不变。我们发现，经过结点 <span style="border-bottom:1px dotted currentColor" data-gap="490-26"><em>x</em></span> 到达 <span style="border-bottom:1px dotted currentColor" data-gap="490-24"><em>w</em></span> 的路径的开销为 <span data-gap="490-27">[…]</span>（初始化结束时的开销为 <span style="border-bottom:1px dotted currentColor" data-gap="490-25">5</span>）。因此，选中这条开销更低的路径，并将从 <span style="border-bottom:1px dotted currentColor" data-gap="490-29"><em>u</em></span> 出发的最短路径上 <span data-gap="490-28">[…]</span> 的前驱设为 <span style="border-bottom:1px dotted currentColor" data-gap="490-30"><em>x</em></span>。类似地，算出到 <span data-gap="490-31">[…]</span>（经过 <span style="border-bottom:1px dotted currentColor" data-gap="490-32"><em>x</em></span>）的开销为 <span data-gap="490-33">[…]</span>，并相应地更新表格。

> [中文第 8 版第 271 页](../../references/net.pdf#page=271)　（仅供参校）第 8 版表 5-1 中，x 第一个加入 N′，到 v 的开销仍为 2，经 x 到 w 和 y 的开销分别为 4 和 2。

<a id="b24"></a>

- 在第二轮迭代中，发现到结点 <span data-gap="490-34">[…]</span> 和 <span data-gap="490-35">[…]</span> 的路径开销并列最低（均为 2）。我们任意选取其中一个，将 <span data-gap="490-36">[…]</span> 加入集合 <span style="border-bottom:1px dotted currentColor" data-gap="490-37"><em>N</em>′</span>，这样 <span style="border-bottom:1px dotted currentColor" data-gap="490-38"><em>N</em>′</span> 现在就包含 <span data-gap="490-39">[…]</span> 和 <span data-gap="490-40">[…]</span>。通过执行 LS 算法第 <span data-gap="490-44">[…]</span> 行，更新到其余尚未加入 <span style="border-bottom:1px dotted currentColor" data-gap="490-41"><em>N</em>′</span> 的结点（即结点 <span data-gap="490-42">[…]</span> 和 <span data-gap="490-43">[…]</span>）的开销，得到 [表 5.1](net-5-2.md#b26) 第三行所示的结果。

> [中文第 8 版第 271 页](../../references/net.pdf#page=271)　（仅供参校）第 8 版表 5-1 在同为 2 的 v、y 中先选 y，之后依次加入 v、w、z，最后到 w 和 z 的开销分别为 3 和 4。

<a id="b25"></a>

- 如此继续下去……

<a id="b26"></a>

表 5.1： 在[图 5.3](net-5-2.md#b3) 的网络上运行链路状态算法

> 校注　表 5.1 跨第 490、491 页。第一页的表头只印出 step，续页补见其余可辨的列名。原页右侧截断，最右侧表头只到 D y p，部分表项也没有印出。

<a id="b27"></a>

| 步骤 | <em>N</em> | <em>D</em> <em>v</em> <em>p</em> <em>v</em> | <em>D</em> <em>w</em> <em>p</em> <em>w</em> | <em>D</em> <em>x</em> <em>p</em> <em>x</em> | <em>D</em> <em>y</em> <em>p</em> |
| --- | --- | --- | --- | --- | --- |
| 0 | <span style="border-bottom:1px dotted currentColor" data-gap="490-45"><em>u</em></span> | <span style="border-bottom:1px dotted currentColor" data-gap="490-46">2</span>, <span style="border-bottom:1px dotted currentColor" data-gap="490-47"><em>u</em></span> | <span style="border-bottom:1px dotted currentColor" data-gap="490-48">5, <em>u</em></span> | <span style="border-bottom:1px dotted currentColor" data-gap="490-49">1, <em>u</em></span> | <span style="border-bottom:1px dotted currentColor" data-gap="490-50">∞</span> |
| 1 | <span data-gap="490-51">[…]</span> | <span data-gap="490-52">[…]</span>, <span data-gap="490-53">[…]</span> | <span data-gap="490-54">[…]</span> | <span data-gap="490-55">[…]</span> | <span data-gap="490-56">[…]</span> |
| 2 | <span data-gap="491-13">[…]</span> | <span data-gap="491-14">[…]</span>, <span data-gap="491-15">[…]</span> | <span data-gap="491-16">[…]</span> | <span data-gap="491-17">[…]</span> | <span data-gap="491-18">[…]</span> |
| 3 | <span data-gap="491-19">[…]</span> | <span data-gap="491-20">[…]</span> | <span data-gap="491-21">[…]</span> | <span data-gap="491-22">[…]</span> | <span data-gap="491-23">[…]</span> |
| 4 | <span data-gap="491-24">[…]</span> | <span data-gap="491-25">[…]</span> | <span data-gap="491-26">[…]</span> | <span data-gap="491-27">[…]</span> | <span data-gap="491-28">[…]</span> |

<a id="b28"></a>

LS 算法终止时，对于每个结点，我们都得到了它在从源结点出发的最低开销路径上的前驱。对于每个前驱，我们又知道它的前驱，这样就能构造出从源到所有目的结点的完整路径。随后，可以根据这些信息构造一个结点（比如结点 <span style="border-bottom:1px dotted currentColor" data-gap="491-1"><em>u</em></span>）的转发表。具体做法是，对每个目的结点，存储从 <span style="border-bottom:1px dotted currentColor" data-gap="491-2"><em>u</em></span> 到该目的结点的最低开销路径上的下一跳结点。对于 [图 5.3](net-5-2.md#b3) 中的网络，[图 5.4](net-5-2.md#b30) 展示了由此得到的最低开销路径和 <span style="border-bottom:1px dotted currentColor" data-gap="491-3"><em>u</em></span> 中的转发表。

<a id="b30"></a>

![Figure 5.4: Least cost path for node u](../../assets/net/native-fig-5-4.png)

<a id="b31"></a>

| 目的地 | 链路 |
| --- | --- |
| v | (u, v) |
| w | (u, x) |
| x | (u, x) |
| y | (u, x) |
| z | (u, x) |

<a id="b29"></a>

[图 5.4](net-5-2.md#b30)： 结点 u 的最低开销路径和转发表

<a id="b32"></a>

这个算法的计算复杂度是多少？也就是说，给定 <span data-gap="491-4">[…]</span> 个结点（不计源结点），在最坏情况下，要做多少计算才能找出从源到所有目的结点的最低开销路径？在第一轮迭代中，需要遍历全部 <span data-gap="491-5">[…]</span> 个结点，才能确定不在 <span style="border-bottom:1px dotted currentColor" data-gap="491-7"><em>N</em>′</span> 中且开销最小的结点 <span style="border-bottom:1px dotted currentColor" data-gap="491-6"><em>w</em></span>。第二轮迭代需要检查 <span data-gap="491-8">[…]</span> 个结点以确定最小开销，第三轮需要检查 <span data-gap="491-9">[…]</span> 个结点，依此类推。综合所有迭代，需要检查的结点总数为 <span data-gap="491-10">[…]</span>，因此我们说，上述 LS 算法实现的最坏情况复杂度为 <span data-gap="491-11">[…]</span> 的平方量级，即 <span data-gap="491-12">[…]</span>。（如果用一种称为堆的数据结构来更巧妙地实现这一算法，就可以在对数时间内找到第 <span style="border-bottom:1px dotted currentColor" data-gap="492-1">9</span> 行所需的最小值，无须耗费线性时间，从而降低复杂度。）

> [中文第 8 版第 271 页](../../references/net.pdf#page=271)　（仅供参校）第 8 版设除源结点外还有 n 个结点，逐轮查找的结点总数为 n + (n − 1) + … + 1 = n(n + 1)/2，因此最坏情况时间复杂度为 O(n²)。

<a id="b33"></a>

结束对 LS 算法的讨论之前，我们来考察一种可能出现的异常现象。[图 5.5](net-5-2.md#b35) 展示了一个简单的网络拓扑，其中链路开销等于链路承载的负载，例如可以用这种方式反映可能经历的时延。在这个例子中，链路开销是不对称的，也就是说，只有链路 <span data-gap="492-4">[…]</span> 两个方向上承载的负载相同时，<span data-gap="492-2">[…]</span> 才等于 <span data-gap="492-3">[…]</span>。在本例中，结点 <span style="border-bottom:1px dotted currentColor" data-gap="492-5"><em>z</em></span> 产生一个单位的流量，发往 <span style="border-bottom:1px dotted currentColor" data-gap="492-6"><em>w</em></span>，结点 <span style="border-bottom:1px dotted currentColor" data-gap="492-7"><em>x</em></span> 也产生一个单位的流量，发往 <span style="border-bottom:1px dotted currentColor" data-gap="492-8"><em>w</em></span>，而结点 <span style="border-bottom:1px dotted currentColor" data-gap="492-9"><em>y</em></span> 注入大小为 <span style="border-bottom:1px dotted currentColor" data-gap="492-10"><em>e</em></span> 的流量，同样发往 <span style="border-bottom:1px dotted currentColor" data-gap="492-11"><em>w</em></span>。初始路由如[图 5.5](net-5-2.md#b35)(a) 所示，各链路的开销对应于所承载的流量大小。

<a id="b35"></a>

![Figure 5.5: Oscillations with congestion-sensitive routing](../../assets/net/pdf14927.jpg)

<a id="b34"></a>

[图 5.5](net-5-2.md#b35)： 对拥塞敏感的路由选择引起的振荡

<a id="b36"></a>

下一次运行 LS 算法时，结点 <span data-gap="492-12">[…]</span> 根据[图 5.5](net-5-2.md#b35)(a) 中的链路开销，算出沿顺时针方向到 <span style="border-bottom:1px dotted currentColor" data-gap="492-13"><em>w</em></span> 的路径开销为 <span data-gap="492-14">[…]</span>，而沿逆时针方向到 <span style="border-bottom:1px dotted currentColor" data-gap="493-1"><em>w</em></span> 的路径（它先前一直使用的路径）开销为 <span data-gap="493-2">[…]</span>。因此，<span data-gap="493-3">[…]</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="493-4"><em>w</em></span> 的最低开销路径现在沿顺时针方向。同样，<span style="border-bottom:1px dotted currentColor" data-gap="493-5"><em>x</em></span> 确定它到 <span style="border-bottom:1px dotted currentColor" data-gap="493-6"><em>w</em></span> 的新最低开销路径也是顺时针方向的，结果各链路开销变为[图 5.5](net-5-2.md#b35)(b) 所示的值。再次运行 LS 算法时，结点 <span style="border-bottom:1px dotted currentColor" data-gap="493-7"><em>x</em></span>、<span style="border-bottom:1px dotted currentColor" data-gap="493-8"><em>y</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="493-9"><em>z</em></span> 都发现沿逆时针方向到 <span style="border-bottom:1px dotted currentColor" data-gap="493-10"><em>w</em></span> 有一条开销为零的路径，于是都把流量转到逆时针方向的路由上。再下一次运行 LS 算法时，<span style="border-bottom:1px dotted currentColor" data-gap="493-11"><em>x</em>、<em>y</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="493-12"><em>z</em></span> 又都把流量转到顺时针方向的路由上。

<a id="b37"></a>

怎样才能防止这种振荡呢？（凡是使用基于拥塞或时延的链路度量的算法，都可能出现这种振荡，LS 算法只是其中之一。）一种办法是硬性规定链路开销不得取决于它所承载的流量。这个方案不可接受，因为路由选择的目标之一就是避开严重拥塞（如时延很高）的链路。另一种办法是确保各台路由器不会全都同时运行 LS 算法。这个办法看起来更合理，因为即使各台路由器运行 LS 算法的周期相同，我们也希望各结点执行算法的具体时刻有所不同。有趣的是，研究人员发现，因特网中的路由器之间会出现自同步现象 \[Floyd Synchronization 1994\]。也就是说，尽管最初各台路由器以相同的周期、在不同的时刻执行算法，但它们执行算法的时刻最终可能变得同步，并保持同步。避免这种自同步现象的一种方法，是让每台路由器随机选择发出链路通告的时刻。

<a id="b38"></a>

学过了 LS 算法，下面我们来考察当今实践中采用的另一种主要路由选择算法——距离向量路由选择算法。

<a id="b39"></a>

## 5.2.2 距离向量（DV）路由选择算法

<a id="b40"></a>

LS 算法使用全局信息，距离向量（DV）算法则是一种迭代的、异步的、分布式的算法。说它是分布式的，是因为每个结点都从一个或多个与自己直接相连的邻居那里接收一些信息，进行计算，再把计算结果分发给邻居。说它是迭代的，是因为这个过程会一直持续到邻居之间不再交换信息为止。（有趣的是，这个算法还会自行终止。没有任何信号指示计算应该停止，它自己就停了。）说它是异步的，是因为它并不要求所有结点步调一致地运行。我们将看到，一个异步、迭代、能自行终止的分布式算法，比集中式算法有意思得多，也好玩得多！

<a id="b41"></a>

在介绍 DV 算法之前，我们先来看看不同结点对之间的最低开销有何联系。设 <span data-gap="494-1">[…]</span> 为从结点 <span data-gap="494-2">[…]</span> 到结点 <span data-gap="494-3">[…]</span> 的最低开销。著名的贝尔曼–福特方程给出了这些最低开销之间的关系，即

> [中文第 8 版第 273 页](../../references/net.pdf#page=273)　（仅供参校）第 8 版式 (5-1) 为 dₓ(y) = minᵥ {c(x,v) + dᵥ(y)}，其中 v 遍历 x 的全部邻居，dₓ(y) 表示从 x 到 y 的最低路径开销。

<a id="b42"></a>

<span data-gap="494-4">[…]</span>

<a id="b43"></a>

其中，方程中的 <span data-gap="494-5">[…]</span> 是对 <span data-gap="494-6">[…]</span> 的所有邻居取的。贝尔曼–福特方程很直观。确实，从 <span data-gap="494-7">[…]</span> 走到 <span data-gap="494-8">[…]</span> 之后，如果再沿着从 <span data-gap="494-9">[…]</span> 到 <span data-gap="494-10">[…]</span> 的最低开销路径走，整条路径的开销就是 <span data-gap="494-11">[…]</span>。由于第一步必定要走到某个邻居 <span data-gap="494-12">[…]</span>，因此从 <span data-gap="494-13">[…]</span> 到 <span data-gap="494-14">[…]</span> 的最低开销就是在所有邻居 <span data-gap="494-16">[…]</span> 中取 <span data-gap="494-15">[…]</span> 的最小值。

<a id="b44"></a>

如果你仍对这个方程的正确性有所怀疑，我们不妨用 [图 5.3](net-5-2.md#b3) 中的源结点 <span style="border-bottom:1px dotted currentColor" data-gap="494-17"><em>u</em></span> 和目的结点 <span data-gap="494-18">[…]</span> 来验证一下。源结点 <span style="border-bottom:1px dotted currentColor" data-gap="494-19"><em>u</em></span> 有三个邻居，即结点 <span style="border-bottom:1px dotted currentColor" data-gap="494-20"><em>v</em></span>、<span style="border-bottom:1px dotted currentColor" data-gap="494-21"><em>x</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="494-22"><em>w</em></span>。沿图中的各条路径走一走，不难看出 <span data-gap="494-23">[…]</span>、<span data-gap="494-24">[…]</span> 且 <span data-gap="494-25">[…]</span>。把这些值连同开销 <span data-gap="494-26">[…]</span>、<span data-gap="494-27">[…]</span> 和 <span data-gap="494-28">[…]</span> 一并代入式 5.1，得到 <span data-gap="494-29">[…]</span>。这个结果显然是正确的，而且与针对同一网络运行 Dijkstra 算法所得的结果完全一致。这个简单的验证应该有助于消除你的疑虑。

> [中文第 8 版第 273 页](../../references/net.pdf#page=273)　（仅供参校）第 8 版以 z 为目的结点，经 v、w、x 的总开销分别为 2 + 5、5 + 3、1 + 3，因此 dᵤ(z) = 4。

<a id="b45"></a>

贝尔曼–福特方程除了在理论上引人入胜，还有重大的实际意义。它的解给出了结点 <span data-gap="495-1">[…]</span> 的转发表项。要看清这一点，设 <span data-gap="495-2">[…]</span> 是使[式 5.1](net-5-2.md#b42) 取得最小值的任意一个邻居结点。那么，如果结点 <span data-gap="495-3">[…]</span> 想沿一条最低开销路径向结点 <span data-gap="495-4">[…]</span> 发送分组，第一步就应当把分组转发到结点 <span data-gap="495-5">[…]</span>。因此，结点 <span data-gap="495-6">[…]</span> 的转发表应当把结点 <span data-gap="495-7">[…]</span> 指定为通往最终目的地 <span data-gap="495-8">[…]</span> 的下一跳路由器。贝尔曼–福特方程的另一个重要实际贡献是，它提示了 DV 算法中相邻结点之间应当怎样通信。

<a id="b46"></a>

基本思想如下。起初，对于 <span style="border-bottom:1px dotted currentColor" data-gap="495-13"><em>N</em></span> 中的所有结点 <span style="border-bottom:1px dotted currentColor" data-gap="495-12"><em>y</em></span>，每个结点 <span style="border-bottom:1px dotted currentColor" data-gap="495-9"><em>x</em></span> 都有一个估计值 <span style="border-bottom:1px dotted currentColor" data-gap="495-10"><em>D</em><sub>x</sub>(<em>y</em>)</span>，用来估计从自己到结点 <span style="border-bottom:1px dotted currentColor" data-gap="495-11"><em>y</em></span> 的最低开销。令 <strong><em>D</em></strong><span style="border-bottom:1px dotted currentColor" data-gap="495-14"><sub>x</sub> = \[<em>D</em><sub>x</sub>(<em>y</em>): <em>y</em> in <em>N</em>\]</span> 为结点 <span style="border-bottom:1px dotted currentColor" data-gap="495-15"><em>x</em></span> 的距离向量，即由从 <span style="border-bottom:1px dotted currentColor" data-gap="495-16"><em>x</em></span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="495-18"><em>N</em></span> 中其他所有结点 <span style="border-bottom:1px dotted currentColor" data-gap="495-17"><em>y</em></span> 的开销估计值组成的向量。在 DV 算法中，每个结点 <span style="border-bottom:1px dotted currentColor" data-gap="495-19"><em>x</em></span> 都维护以下路由选择信息。

<a id="b47"></a>

- 对每个邻居 <span data-gap="495-20">[…]</span>，保存从 <span style="border-bottom:1px dotted currentColor" data-gap="495-22"><em>x</em></span> 到与其直接相连的邻居 <span data-gap="495-23">[…]</span> 的开销 <span data-gap="495-21">[…]</span>

<a id="b48"></a>

- 结点 <span style="border-bottom:1px dotted currentColor" data-gap="495-24"><em>x</em></span> 的距离向量，即 <strong><em>D</em></strong><span style="border-bottom:1px dotted currentColor" data-gap="495-25"><sub>x</sub> = \[<em>D</em><sub>x</sub>(<em>y</em>): <em>y</em> in <em>N</em>\]</span>，其中包含 <em>x</em> 到 <span style="border-bottom:1px dotted currentColor" data-gap="495-33"><em>N</em></span> 中各目的地 <span style="border-bottom:1px dotted currentColor" data-gap="495-26"><em>y</em></span> 的开销估计值

<a id="b49"></a>

- 各邻居的距离向量，即对 <span data-gap="495-29">[…]</span> 的每个邻居 <span data-gap="495-28">[…]</span>，保存 <strong><em>D</em></strong><span data-gap="495-27">[…]</span>

<a id="b50"></a>

在这种分布式异步算法中，每个结点不时地向它的每个邻居发送一份自己的距离向量副本。当结点 <span style="border-bottom:1px dotted currentColor" data-gap="495-30"><em>x</em></span> 从任意一个邻居 <span data-gap="495-31">[…]</span> 收到新的距离向量时，它会保存 <span data-gap="495-32">[…]</span> 的距离向量，再利用贝尔曼–福特方程，按以下方式更新自己的距离向量。

> [中文第 8 版第 274 页](../../references/net.pdf#page=274)　（仅供参校）第 8 版在距离向量更新中写作 Dₓ(y) = minᵥ {c(x,v) + Dᵥ(y)}，其中大写 D 表示当前估计值，小写 d 表示实际的最低开销。

<a id="b51"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="495-34"><em>D</em><sub>x</sub>(<em>y</em>) = min<sub>v</sub>{<em>c</em>(<em>x</em>,<em>v</em>) + <em>D</em><sub>v</sub>(<em>y</em>)}</span>

<a id="b52"></a>

如果经过这一步更新，结点 <span style="border-bottom:1px dotted currentColor" data-gap="496-1"><em>x</em></span> 的距离向量发生了变化，那么结点 <em>x</em> 就会把更新后的距离向量发送给每个邻居，这些邻居随后又可以更新各自的距离向量。奇妙的是，只要所有结点都继续以异步方式交换各自的距离向量，每个开销估计值 <span style="border-bottom:1px dotted currentColor" data-gap="496-2"><em>D</em><sub>x</sub>(<em>y</em>)</span> 都会收敛到 <span data-gap="496-3">[…]</span>，即从结点 <span style="border-bottom:1px dotted currentColor" data-gap="496-4"><em>x</em></span> 到结点 <span style="border-bottom:1px dotted currentColor" data-gap="496-5"><em>y</em></span> 的实际最低开销 \[Bertsekas 1991\]！

<a id="b53"></a>

### 距离向量（DV）算法

<a id="b54"></a>

在每个结点 <span style="border-bottom:1px dotted currentColor" data-gap="496-6"><em>x</em></span> 上执行

<a id="b55"></a>

> PDF 右侧页边截去了部分算法内容，包括第 17 行的末尾。

<a id="b56"></a>

```
1   Initialization:
2      for all destinations y in N:
3         Dx(y)= c(x,y)/* if y is not a neighbor then c(x,y)= ∞ */
4      for each neighbor w
5         Dw(y) = ? for all destinations y in N
6      for each neighbor w
7         send distance vector Dx = [Dx(y): y in N] to w
8
9   loop
10      wait (until I see a link cost change to some neighbor w or
11              until I receive a distance vector from some neighbor
12
13      for each y in N:
14          Dx(y) = minv{c(x,v) + Dv(y)}
15
16   if Dx(y) changed for any destination y
17          send distance vector Dx = [Dx(y): y in N] to all neighbo
18
19  forever
```

<a id="b57"></a>

在 DV 算法中，当结点 <span style="border-bottom:1px dotted currentColor" data-gap="496-7"><em>x</em></span> 发现与它直接相连的一条链路的开销发生变化，或者从某个邻居收到距离向量更新时，就会更新自己的距离向量估计值。不过，要更新转发表中对应于给定目的地 <span style="border-bottom:1px dotted currentColor" data-gap="496-8"><em>y</em></span> 的表项，结点 <em>x</em> 真正需要知道的是通往 <span style="border-bottom:1px dotted currentColor" data-gap="496-11"><em>y</em></span> 的最短路径上充当下一跳路由器的邻居结点 <span data-gap="496-10">[…]</span>（<em>y</em>），而非到 <span style="border-bottom:1px dotted currentColor" data-gap="496-9"><em>y</em></span> 的最短路径距离。正如你所预料的，下一跳路由器 <span data-gap="496-12">[…]</span> 就是使 DV 算法第 <span style="border-bottom:1px dotted currentColor" data-gap="497-1">14</span> 行取得最小值的邻居 <em>v</em>。（如果有多个邻居 <em>v</em> 都能使这个值最小，那么 <span data-gap="497-2">[…]</span>（<span style="border-bottom:1px dotted currentColor" data-gap="497-3"><em>y</em></span>）可以是其中任意一个。）因此，在第 <span data-gap="497-4">[…]</span> 行中，对于每个目的地 <span style="border-bottom:1px dotted currentColor" data-gap="497-5"><em>y</em></span>，结点 <span style="border-bottom:1px dotted currentColor" data-gap="497-6"><em>x</em></span> 还会确定 <span data-gap="497-7">[…]</span>，并更新转发表中对应于目的地 <span style="border-bottom:1px dotted currentColor" data-gap="497-8"><em>y</em></span> 的表项。

<a id="b58"></a>

回想一下，LS 算法之所以被称为集中式算法，是因为它要求每个结点先获得完整的网络拓扑图，再运行 Dijkstra 算法。DV 算法是分散式的，无须使用这样的全局信息。实际上，一个结点掌握的信息只有通往其直连邻居的链路的开销，以及从这些邻居收到的信息。每个结点等待任意邻居发来更新（第 <span style="border-bottom:1px dotted currentColor" data-gap="497-9">10–11</span> 行），收到更新时计算自己的新距离向量（第 <span style="border-bottom:1px dotted currentColor" data-gap="497-10">14</span> 行），并把新距离向量分发给各邻居（第 <span style="border-bottom:1px dotted currentColor" data-gap="497-11">16–17</span> 行）。实践中，许多路由选择协议都采用了类似 DV 的算法，包括因特网的 RIP 和 BGP、ISO 的 IDRP、Novell 的 IPX，以及最初的 ARPAnet 所用的路由选择协议。

<a id="b59"></a>

[图 5.6](net-5-2.md#b61) 展示了 DV 算法在图上方所示的简单三结点网络中的运行过程。图中以同步方式演示算法的运行，即所有结点同时从邻居那里接收距离向量，计算各自的新距离向量，如果自己的距离向量发生了变化，就通知邻居。学完这个例子后，你应当自己想一想，确信算法以异步方式运行也能得到正确结果，即使各结点的计算以及更新的生成和接收都可以发生在任意时刻。

<a id="b61"></a>

![Figure 5.6: Distance-vector (DV) algorithm in operation](../../assets/net/pdf15236.jpg)

**图中表格**

结点 x 的表

| 图中位置 | 出发点 | 到 x 的代价 | 到 y 的代价 | 到 z 的代价 |
| --- | --- | --- | --- | --- |
| 左 | x | 0 | 2 | 7 |
| 左 | y | ∞ | ∞ | ∞ |
| 左 | z | ∞ | ∞ | ∞ |
| 中 | x | 0 | 2 | 3 |
| 中 | y | 2 | 0 | 1 |
| 中 | z | 7 | 1 | 0 |
| 右 | x | 0 | 2 | 3 |
| 右 | y | 2 | 0 | 1 |
| 右 | z | 3 | 1 | 0 |



结点 y 的表

| 图中位置 | 出发点 | 到 x 的代价 | 到 y 的代价 | 到 z 的代价 |
| --- | --- | --- | --- | --- |
| 左 | x | ∞ | ∞ | ∞ |
| 左 | y | 2 | 0 | 1 |
| 左 | z | ∞ | ∞ | ∞ |
| 中 | x | 0 | 2 | 7 |
| 中 | y | 2 | 0 | 1 |
| 中 | z | 7 | 1 | 0 |
| 右 | x | 0 | 2 | 3 |
| 右 | y | 2 | 0 | 1 |
| 右 | z | 3 | 1 | 0 |



结点 z 的表

| 图中位置 | 出发点 | 到 x 的代价 | 到 y 的代价 | 到 z 的代价 |
| --- | --- | --- | --- | --- |
| 左 | x | ∞ | ∞ | ∞ |
| 左 | y | ∞ | ∞ | ∞ |
| 左 | z | 7 | 1 | 0 |
| 中 | x | 0 | 2 | 7 |
| 中 | y | 2 | 0 | 1 |
| 中 | z | 3 | 1 | 0 |
| 右 | x | 0 | 2 | 3 |
| 右 | y | 2 | 0 | 1 |
| 右 | z | 3 | 1 | 0 |

<a id="b60"></a>

[图 5.6](net-5-2.md#b61)： 距离向量（DV）算法的运行过程

<a id="b62"></a>

图中最左边一列展示了三张初始路由表，分别对应三个结点。例如，左上角的表就是结点 <span style="border-bottom:1px dotted currentColor" data-gap="498-1"><em>x</em></span> 的初始路由表。在每一张路由表中，每一行都是一个距离向量。具体来说，每个结点的路由表中都包含它自己的距离向量和每个邻居的距离向量。因此，结点 <em>x</em> 的初始路由表的第一行是 <strong><em>D</em></strong><span style="border-bottom:1px dotted currentColor" data-gap="498-2"><sub>x</sub> = \[0, 2, 7\]</span>。这张表的第二行和第三行分别是最近从结点 <span style="border-bottom:1px dotted currentColor" data-gap="498-3"><em>y</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="498-4"><em>z</em></span> 收到的距离向量。由于初始化时结点 <span style="border-bottom:1px dotted currentColor" data-gap="498-5"><em>x</em></span> 还没有从结点 <span style="border-bottom:1px dotted currentColor" data-gap="498-6"><em>y</em></span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="498-7"><em>z</em></span> 收到任何信息，第二行和第三行的表项都初始化为无穷大。

<a id="b63"></a>

初始化后，每个结点都把自己的距离向量发送给它的两个邻居。[图 5.6](net-5-2.md#b61) 中从第一列表格指向第二列表格的箭头表示这一过程。例如，结点 <span style="border-bottom:1px dotted currentColor" data-gap="498-8"><em>x</em></span> 把自己的距离向量 <strong><em>D</em></strong><span style="border-bottom:1px dotted currentColor" data-gap="498-9"><sub>x</sub> = \[0, 2, 7\]</span> 发送给结点 <span style="border-bottom:1px dotted currentColor" data-gap="498-10"><em>y</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="498-11"><em>z</em></span>。收到更新后，每个结点都重新计算自己的距离向量。例如，结点 <span style="border-bottom:1px dotted currentColor" data-gap="498-12"><em>x</em></span> 计算

<a id="b64"></a>

<span data-gap="499-18">[…]</span>

<a id="b65"></a>

因此，第二列针对每个结点，给出了该结点的新距离向量以及刚从各邻居收到的距离向量。例如，注意结点 <span style="border-bottom:1px dotted currentColor" data-gap="499-1"><em>x</em></span> 对到达结点 <span style="border-bottom:1px dotted currentColor" data-gap="499-2"><em>z</em></span> 的最低开销的估计值 <span style="border-bottom:1px dotted currentColor" data-gap="499-3"><em>D</em><sub>x</sub>(<em>z</em>)</span> 已从 <span style="border-bottom:1px dotted currentColor" data-gap="499-4">7</span> 变为 <span style="border-bottom:1px dotted currentColor" data-gap="499-5">3</span>。还要注意，对于结点 <span style="border-bottom:1px dotted currentColor" data-gap="499-6"><em>x</em></span>，邻居结点 <span style="border-bottom:1px dotted currentColor" data-gap="499-7"><em>y</em></span> 使 DV 算法的第 14 行取得最小值。因此，在算法的这个阶段，结点 <em>x</em> 处有 <span data-gap="499-8">[…]</span> 且 <span data-gap="499-9">[…]</span>。

> [中文第 8 版第 276 页](../../references/net.pdf#page=276)　（仅供参校）第 8 版在这一步给出 v\*(y) = y 和 v\*(z) = y，即 x 去往 y、z 的下一跳都是 y。

<a id="b66"></a>

各结点重新计算距离向量后，如果有变化，就再次向各邻居发送更新后的距离向量。[图 5.6](net-5-2.md#b61) 中从第二列表格指向第三列表格的箭头表示这一过程。注意，只有结点 <span style="border-bottom:1px dotted currentColor" data-gap="499-10"><em>x</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="499-11"><em>z</em></span> 发送了更新。结点 <span style="border-bottom:1px dotted currentColor" data-gap="499-12"><em>y</em></span> 的距离向量没有变化，因此结点 <span style="border-bottom:1px dotted currentColor" data-gap="499-13"><em>y</em></span> 不发送更新。收到更新后，各结点重新计算自己的距离向量，并更新各自的路由表，结果如第三列所示。

<a id="b67"></a>

从邻居接收更新后的距离向量、重新计算路由表项、把到达某个目的地的最低开销变化通知邻居，这个过程一直持续到没有结点再发送更新报文为止。此时，由于没有结点发送更新报文，路由表的计算也就不再进行，算法进入静止状态。也就是说，所有结点都在执行 DV 算法第 <span style="border-bottom:1px dotted currentColor" data-gap="499-14">10–11</span> 行中的等待操作。算法会一直保持静止状态，直到某条链路的开销发生变化。下面我们就来讨论这种情况。

<a id="b68"></a>

### 距离向量算法——链路开销变化与链路故障

<a id="b69"></a>

运行 DV 算法的结点检测到自己与某个邻居之间的链路开销发生变化（第 <span style="border-bottom:1px dotted currentColor" data-gap="499-15">10–11</span> 行）时，就会更新自己的距离向量（第 <span style="border-bottom:1px dotted currentColor" data-gap="499-16">13–14</span> 行）。如果最低开销发生了变化，它就把自己的新距离向量通知各邻居（第 <span style="border-bottom:1px dotted currentColor" data-gap="499-17">16–17</span> 行）。[图 5.7](net-5-2.md#b74)(a) 展示了从 <span style="border-bottom:1px dotted currentColor" data-gap="500-1"><em>y</em></span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="500-2"><em>x</em></span> 的链路开销由 <span style="border-bottom:1px dotted currentColor" data-gap="500-3">4</span> 变为 <span style="border-bottom:1px dotted currentColor" data-gap="500-4">1</span> 的情形。这里我们只关注 <span data-gap="500-5">[…]</span> 和 <span data-gap="500-6">[…]</span> 的距离表中与目的地 <span style="border-bottom:1px dotted currentColor" data-gap="500-7"><em>x</em></span> 对应的表项。DV 算法使以下事件依次发生。

> [中文第 8 版第 276 页](../../references/net.pdf#page=276)　（仅供参校）第 8 版图 5-7 的开销下降示例中，t₀ 时 y 发现到 x 的直连开销从 4 降为 1，t₁ 时 z 更新为 2，t₂ 时 y 不再发送更新。

<a id="b70"></a>

- 在时刻 <span data-gap="500-8">[…]</span>，<span style="border-bottom:1px dotted currentColor" data-gap="500-9"><em>y</em></span> 检测到链路开销发生变化（开销从 <span style="border-bottom:1px dotted currentColor" data-gap="500-10">4</span> 变为 <span style="border-bottom:1px dotted currentColor" data-gap="500-11">1</span>），于是更新自己的距离向量。由于距离向量发生了变化，它便把这一变化通知各邻居。

<a id="b71"></a>

- 在时刻 <span data-gap="500-12">[…]</span>，<span style="border-bottom:1px dotted currentColor" data-gap="500-13"><em>z</em></span> 收到 <span style="border-bottom:1px dotted currentColor" data-gap="500-14"><em>y</em></span> 发来的更新，随即更新自己的表。它算出到 <span style="border-bottom:1px dotted currentColor" data-gap="500-15"><em>x</em></span> 的新最低开销（从 <span data-gap="500-16">[…]</span> 降至 <span data-gap="500-17">[…]</span>），并把新的距离向量发送给各邻居。

<a id="b72"></a>

- 在时刻 <span data-gap="500-18">[…]</span>，<span style="border-bottom:1px dotted currentColor" data-gap="500-19"><em>y</em></span> 收到 <span data-gap="500-20">[…]</span> 的更新，并更新自己的距离表。<span data-gap="500-21">[…]</span> 的各项最低开销都没有变化，因此 <span style="border-bottom:1px dotted currentColor" data-gap="500-22"><em>y</em></span> 不向 <span style="border-bottom:1px dotted currentColor" data-gap="500-23"><em>z</em></span> 发送任何报文。算法进入静止状态。

<a id="b74"></a>

![Figure 5.7: Changes in link cost](../../assets/net/pdf15340.jpg)

<a id="b73"></a>

[图 5.7](net-5-2.md#b74)： 链路开销的变化

<a id="b75"></a>

因此，DV 算法只需两次迭代就进入了静止状态。<span style="border-bottom:1px dotted currentColor" data-gap="500-24"><em>x</em></span> 与 <span style="border-bottom:1px dotted currentColor" data-gap="500-25"><em>y</em></span> 之间的开销降低了，这个好消息很快就传遍了整个网络。

<a id="b76"></a>

现在让我们看看链路开销增大时可能会发生什么。假设 <span style="border-bottom:1px dotted currentColor" data-gap="500-26"><em>x</em></span> 与 <span style="border-bottom:1px dotted currentColor" data-gap="500-27"><em>y</em></span> 之间的链路开销从 <span style="border-bottom:1px dotted currentColor" data-gap="500-28">4</span> 增至 <span style="border-bottom:1px dotted currentColor" data-gap="500-29">60</span>，如[图 5.7](net-5-2.md#b74)(b) 所示。

<a id="b77"></a>

<strong>1.</strong> 在链路开销变化之前，<span data-gap="500-30">[…]</span>、<span data-gap="500-31">[…]</span>、<span data-gap="500-32">[…]</span> 且 <span data-gap="500-33">[…]</span>。在时刻 <span data-gap="500-34">[…]</span>，<span style="border-bottom:1px dotted currentColor" data-gap="500-35"><em>y</em></span> 检测到链路开销发生了变化（开销从 <span style="border-bottom:1px dotted currentColor" data-gap="500-36">4</span> 变为 <span style="border-bottom:1px dotted currentColor" data-gap="500-37">60</span>）。<em>y</em> 算出自己到 <span style="border-bottom:1px dotted currentColor" data-gap="500-38"><em>x</em></span> 的新最低开销为

> [中文第 8 版第 276 页](../../references/net.pdf#page=276)　（仅供参校）第 8 版中，y 和 z 到 x 的原开销分别为 4 和 5，y 与 z 之间的开销为 1，t₀ 时 y 到 x 的直连开销升至 60，y 依据旧通告算得 min{60 + 0, 1 + 5} = 6。

<a id="b78"></a>

<span data-gap="501-58">[…]</span>

<a id="b79"></a>

当然，凭借我们对全网的了解，可以看出这个经由 <span style="border-bottom:1px dotted currentColor" data-gap="501-1"><em>z</em></span> 的新开销是错的。但结点 <em>y</em> 掌握的信息仅限于，它直接到 <span style="border-bottom:1px dotted currentColor" data-gap="501-2"><em>x</em></span> 的开销是 <span style="border-bottom:1px dotted currentColor" data-gap="501-3">60</span>，而且 <span style="border-bottom:1px dotted currentColor" data-gap="501-4"><em>z</em></span> 上一次告诉 <span style="border-bottom:1px dotted currentColor" data-gap="501-5"><em>y</em></span>，<span style="border-bottom:1px dotted currentColor" data-gap="501-6"><em>z</em></span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="501-7"><em>x</em></span> 的开销为 <span data-gap="501-8">[…]</span>。因此，为了到达 <span style="border-bottom:1px dotted currentColor" data-gap="501-9"><em>x</em></span>，y 现在会选择经由 <em>z</em> 的路由，满以为 <span style="border-bottom:1px dotted currentColor" data-gap="501-10"><em>z</em></span> 能以 <span data-gap="501-12">[…]</span> 的开销到达 <span style="border-bottom:1px dotted currentColor" data-gap="501-11"><em>x</em></span>。从 <span data-gap="501-13">[…]</span> 起，就出现了一个路由环路。为了到达 <span style="border-bottom:1px dotted currentColor" data-gap="501-14"><em>x</em></span>，<span style="border-bottom:1px dotted currentColor" data-gap="501-15"><em>y</em></span> 选择经由 <em>z</em> 的路由，而 <em>z</em> 又选择经由 <span style="border-bottom:1px dotted currentColor" data-gap="501-16"><em>y</em></span> 的路由。路由环路就像一个黑洞，从 <span data-gap="501-20">[…]</span> 起，任何目的地为 <span style="border-bottom:1px dotted currentColor" data-gap="501-17"><em>x</em></span> 的分组一旦到达 <span data-gap="501-18">[…]</span> 或 <span data-gap="501-19">[…]</span>，就会在这两个结点之间永远来回打转（或者直到转发表发生变化为止）。

<a id="b80"></a>

<strong>2.</strong> 由于结点 <span style="border-bottom:1px dotted currentColor" data-gap="501-21"><em>y</em></span> 已经算出了到 <span style="border-bottom:1px dotted currentColor" data-gap="501-22"><em>x</em></span> 的新最低开销，它在时刻 <span data-gap="501-24">[…]</span> 将自己的新距离向量通知 <span style="border-bottom:1px dotted currentColor" data-gap="501-23"><em>z</em></span>。

<a id="b81"></a>

<strong>3.</strong> 在 <span data-gap="501-25">[…]</span> 之后的某个时刻，<span style="border-bottom:1px dotted currentColor" data-gap="501-26"><em>z</em></span> 收到 <span style="border-bottom:1px dotted currentColor" data-gap="501-27"><em>y</em></span> 的新距离向量，从中得知 <span style="border-bottom:1px dotted currentColor" data-gap="501-28"><em>y</em></span> 到 <em>x</em> 的最低开销为 6。<span style="border-bottom:1px dotted currentColor" data-gap="501-29"><em>z</em></span> 知道自己可以用 <span style="border-bottom:1px dotted currentColor" data-gap="501-31">1</span> 的开销到达 <span style="border-bottom:1px dotted currentColor" data-gap="501-30"><em>y</em></span>，因此算出到 <span style="border-bottom:1px dotted currentColor" data-gap="501-32"><em>x</em></span> 的新最低开销为 <span data-gap="501-33">[…]</span>。由于 <em>z</em> 到 <span style="border-bottom:1px dotted currentColor" data-gap="501-34"><em>x</em></span> 的最低开销增大了，它随后在 <span data-gap="501-36">[…]</span> 时刻将自己的新距离向量通知 <span style="border-bottom:1px dotted currentColor" data-gap="501-35"><em>y</em></span>。

<a id="b82"></a>

<strong>4.</strong> 类似地，收到 <span style="border-bottom:1px dotted currentColor" data-gap="501-37"><em>z</em></span> 的新距离向量后，<em>y</em> 确定 <span data-gap="501-38">[…]</span>，并把自己的距离向量发给 <span style="border-bottom:1px dotted currentColor" data-gap="501-39"><em>z</em></span>。接下来，<span style="border-bottom:1px dotted currentColor" data-gap="501-40"><em>z</em></span> 确定 <span data-gap="501-41">[…]</span>，并把自己的距离向量发给 <span style="border-bottom:1px dotted currentColor" data-gap="501-42"><em>y</em></span>，如此继续下去。

<a id="b83"></a>

这个过程会持续多久？请你自己验证一下，这个环路将持续 <span data-gap="501-43">[…]</span> 轮迭代（即 <span data-gap="501-44">[…]</span> 与 <span data-gap="501-45">[…]</span> 之间的报文交换），直到 <span data-gap="501-46">[…]</span> 最终算出它经由 <span data-gap="501-47">[…]</span> 的路径开销大于 <span style="border-bottom:1px dotted currentColor" data-gap="501-48">50</span>。到这个时候，<span style="border-bottom:1px dotted currentColor" data-gap="501-49"><em>z</em></span> 才会（终于！）确定它到 <span style="border-bottom:1px dotted currentColor" data-gap="501-50"><em>x</em></span> 的最低开销路径就是与 <span style="border-bottom:1px dotted currentColor" data-gap="501-51"><em>x</em></span> 直接相连的链路。随后，<span data-gap="501-52">[…]</span> 将选择经由 <span style="border-bottom:1px dotted currentColor" data-gap="501-54"><em>z</em></span> 到达 <span style="border-bottom:1px dotted currentColor" data-gap="501-53"><em>x</em></span> 的路由。看来，链路开销增大这个坏消息传播得确实很慢！如果链路开销 <span data-gap="501-55">[…]</span>(<span data-gap="501-56">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="501-57"><em>x</em></span>) 从 <span data-gap="502-1">[…]</span> 变为 <span data-gap="502-2">[…]</span>，而开销 <span data-gap="502-3">[…]</span>(<span data-gap="502-4">[…]</span>, <span data-gap="502-5">[…]</span>) 为 <span data-gap="502-6">[…]</span>，情况又会怎样呢？正是由于这类情形，我们看到的这个问题有时称为无穷计数问题。

> [中文第 8 版第 277 页](../../references/net.pdf#page=277)　（仅供参校）第 8 版图 5-7 的例子给出 y 与 z 间的 44 次迭代，直至 z 算出经 y 的开销大于直连开销 50，随后 y 改经 z 前往 x。

<a id="b84"></a>

### 距离向量算法——引入毒性逆转

<a id="b85"></a>

使用一种称为毒性逆转的技术，可以避免刚才描述的这种特定环路。其思路很简单，如果 <span data-gap="502-7">[…]</span> 经由 <span data-gap="502-8">[…]</span> 到达目的结点 <span data-gap="502-9">[…]</span>，那么 <span data-gap="502-10">[…]</span> 就向 <span data-gap="502-11">[…]</span> 通告自己到 <span data-gap="502-12">[…]</span> 的距离为无穷大，也就是说，<span data-gap="502-13">[…]</span> 向 <span data-gap="502-14">[…]</span> 通告 <span data-gap="502-15">[…]</span>（尽管 <span data-gap="502-16">[…]</span> 知道实际情况是 <span data-gap="502-17">[…]</span>）。只要 <span data-gap="502-18">[…]</span> 仍经由 <span data-gap="502-21">[…]</span> 前往 <span data-gap="502-20">[…]</span>，它就会继续向 <span data-gap="502-19">[…]</span> 说这个善意的小谎。由于 <span data-gap="502-22">[…]</span> 相信 <span data-gap="502-23">[…]</span> 没有到 <span data-gap="502-24">[…]</span> 的路径，因此只要 <span data-gap="502-28">[…]</span> 继续经由 <span data-gap="502-30">[…]</span> 到达 <span data-gap="502-29">[…]</span>（并隐瞒这一事实），<span data-gap="502-25">[…]</span> 就决不会尝试经由 <span data-gap="502-27">[…]</span> 到达 <span data-gap="502-26">[…]</span>。

> [中文第 8 版第 277 页](../../references/net.pdf#page=277)　（仅供参校）第 8 版以 z 经 y 去往 x 为例，z 虽然知道实际开销为 5，却向 y 通告到 x 的距离为 ∞，从而避免 y 反过来选 z 为下一跳。

<a id="b86"></a>

现在来看看毒性逆转如何解决我们先前在[图 5.5](net-5-2.md#b35)(b) 中遇到的那个环路问题。由于采用了毒性逆转，<span data-gap="502-31">[…]</span> 的距离表显示 <span data-gap="502-32">[…]</span>。当时刻 <span data-gap="502-37">[…]</span> 到来，链路 (<span style="border-bottom:1px dotted currentColor" data-gap="502-33"><em>x</em></span>, <span style="border-bottom:1px dotted currentColor" data-gap="502-34"><em>y</em></span>) 的开销从 <span style="border-bottom:1px dotted currentColor" data-gap="502-35">4</span> 变为 <span style="border-bottom:1px dotted currentColor" data-gap="502-36">60</span> 时，<span style="border-bottom:1px dotted currentColor" data-gap="502-38"><em>y</em></span> 更新自己的表，仍然选择直接到达 <span style="border-bottom:1px dotted currentColor" data-gap="502-39"><em>x</em></span> 的路由，尽管开销已升至 <span style="border-bottom:1px dotted currentColor" data-gap="502-40">60</span>，同时把自己到 <span style="border-bottom:1px dotted currentColor" data-gap="502-42"><em>x</em></span> 的新开销（即 <span data-gap="502-43">[…]</span>）通知 <span style="border-bottom:1px dotted currentColor" data-gap="502-41"><em>z</em></span>。在 <span data-gap="502-44">[…]</span> 时刻收到更新后，<span style="border-bottom:1px dotted currentColor" data-gap="502-45"><em>z</em></span> 立即把到 <span style="border-bottom:1px dotted currentColor" data-gap="502-46"><em>x</em></span> 的路由改为走直连链路 (<span style="border-bottom:1px dotted currentColor" data-gap="502-47"><em>z</em></span>, <span style="border-bottom:1px dotted currentColor" data-gap="502-48"><em>x</em></span>)，开销为 <span style="border-bottom:1px dotted currentColor" data-gap="502-49">50</span>。由于这是到 <span style="border-bottom:1px dotted currentColor" data-gap="502-50"><em>x</em></span> 的一条新的最低开销路径，并且该路径不再经过 <span style="border-bottom:1px dotted currentColor" data-gap="502-51"><em>y</em></span>，因此 <span style="border-bottom:1px dotted currentColor" data-gap="502-52"><em>z</em></span> 现在会在 <span data-gap="502-55">[…]</span> 时刻通知 <span style="border-bottom:1px dotted currentColor" data-gap="502-53"><em>y</em></span>，告知它 <span data-gap="502-54">[…]</span>。收到 <span data-gap="502-56">[…]</span> 的更新后，<span data-gap="502-57">[…]</span> 用 <span data-gap="502-58">[…]</span> 更新自己的距离表。此外，由于 <span data-gap="502-59">[…]</span> 现在位于 <span data-gap="502-60">[…]</span> 到 <span data-gap="502-61">[…]</span> 的最低开销路径上，<span data-gap="502-62">[…]</span> 就会对从 <span data-gap="502-63">[…]</span> 到 <span data-gap="502-64">[…]</span> 的反向路径实施毒性逆转，具体做法是在时刻 <span data-gap="502-66">[…]</span> 通知 <span data-gap="502-65">[…]</span>，告知它 <span data-gap="502-67">[…]</span>（尽管 <em>y</em> 知道实际情况是 <span data-gap="502-68">[…]</span>）。

> [中文第 8 版第 277 页](../../references/net.pdf#page=277)　（仅供参校）第 8 版此处引用图 5-7(b)，例中 y 先通告 60，z 改走开销为 50 的直连链路，y 再更新为 51。本版正文写图 5.5(b)，但本版对应链路开销变化的图是图 5.7。

<a id="b87"></a>

毒性逆转能解决一般情况下的无穷计数问题吗？不能。请你自己验证一下，毒性逆转技术无法检测出涉及 3 个或更多结点的环路（这种环路不只涉及两个直接相邻的结点）。

<a id="b88"></a>

### 链路状态与距离向量路由选择算法的比较

<a id="b89"></a>

DV 和 LS 算法采用相互补充的方式计算路由。在 DV 算法中，每个结点只与直接相连的邻居通信，但它向邻居提供的是从自己到网络中所有已知结点的最低开销估计值。LS 算法则需要全局信息。因此，当每台路由器中都实现了 LS 算法时（例如[图 4.2](net-4-1.md#b10) 和[图 5.1](net-5-1.md#b6) 所示的情形），每个结点都需要与所有其他结点通信（通过广播），但它只告诉其他结点自己直接相连的各条链路的开销。最后，我们简要比较一下这两种算法的几个特性，以此结束对 LS 和 DV 算法的学习。回想一下，<span style="border-bottom:1px dotted currentColor" data-gap="503-1"><em>N</em></span> 是结点（路由器）的集合，<span style="border-bottom:1px dotted currentColor" data-gap="503-2"><em>E</em></span> 是边（链路）的集合。

<a id="b90"></a>

- 报文复杂度。我们已经看到，LS 要求每个结点都知道网络中每条链路的开销。这需要发送 <span data-gap="503-3">[…]</span> 条报文。此外，每当某条链路的开销发生变化时，都必须将新开销发送给所有结点。DV 算法要求直接相连的邻居在每一轮迭代中交换报文。我们已经看到，算法收敛所需的时间可能取决于许多因素。当链路开销发生变化时，只有在新开销导致该链路所连接的某个结点的最低开销路径发生变化的情况下，DV 算法才会传播链路开销变化带来的结果。

> [中文第 8 版第 278 页](../../references/net.pdf#page=278)　（仅供参校）第 8 版用 O(|N| |E|) 表示链路状态算法的报文数量，用 O(|N|²) 表示这里采用的实现的计算复杂度。

<a id="b91"></a>

- 收敛速度。我们已经看到，这里实现的 LS 算法的复杂度为 <span data-gap="503-4">[…]</span>，需要 O(|N| |E|) 条报文。DV 算法可能收敛得很慢，且在收敛过程中可能出现路由环路。DV 还存在无穷计数问题。

<a id="b92"></a>

- 健壮性。如果某台路由器发生故障、行为异常或遭到蓄意破坏，会有什么后果？在 LS 算法中，一台路由器可能为自己直接相连的某条链路广播错误的开销（但无法为其他链路这样做）。一个结点也可能损坏或丢弃它在 LS 广播过程中收到的任何分组。不过，LS 结点只计算自己的转发表，其他结点也各自进行类似的计算。这意味着，采用 LS 时，各结点的路由计算在一定程度上彼此独立，因而具有一定的健壮性。在 DV 算法中，一个结点可以对任意一个乃至全部目的结点通告错误的最低开销路径。（事实上，1997 年，一家小型 ISP 中一台发生故障的路由器向全国骨干网路由器提供了错误的路由信息。这导致其他路由器将大量流量涌向这台故障路由器，使因特网的大部分区域断开连接，时间长达数小时 \[Neumann 1997\]。）更一般地说，我们注意到，在 DV 的每轮迭代中，一个结点的计算结果会传给邻居，继而间接传给邻居的邻居，<span data-gap="504-1">[…]</span>。

<a id="b93"></a>

归根结底，两种算法都没有明显胜过对方。事实上，这两种算法在因特网上都得到了应用。
