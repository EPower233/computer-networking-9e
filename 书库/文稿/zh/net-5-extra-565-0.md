# 编程作业——路由选择

原版第 565–566 页 · [English](../en/net-5-extra-565-0.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](../../../双语书架.html#read/net-5-extra-565-0)

<a id="b0"></a>

在这道编程作业中，你将编写一组“分布式”的过程，为下图所示的网络实现分布式异步距离向量路由选择。

<a id="b2"></a>

![Four-node network — Nodes 0 and 2 are joined by a diagonal edge of cost 3.](../../assets/net/drawings/exercise-network.svg)

<a id="b1"></a>

你要编写以下例程，它们将在本作业提供的仿真环境中异步“执行”。对于结点 <span style="border-bottom:1px dotted currentColor" data-gap="565-1">0</span>，需要编写如下例程。

<a id="b3"></a>

- rtinit0()。仿真开始时，这个例程将被调用一次。rtinit0() 没有参数。它应初始化结点 <span style="border-bottom:1px dotted currentColor" data-gap="565-2">0</span> 的距离表，使其反映到结点 <span style="border-bottom:1px dotted currentColor" data-gap="565-5">1、2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="565-6">3</span> 的直接开销分别为 <span style="border-bottom:1px dotted currentColor" data-gap="565-3">1、3</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="565-4">7</span>。上图中的所有链路都是双向的，且两个方向的开销相同。初始化距离表和结点 <span style="border-bottom:1px dotted currentColor" data-gap="565-7">0</span> 的例程所需的其他数据结构后，该例程应将本结点到网络中其他各结点的最低开销发送给直连邻居（本例中为 <span style="border-bottom:1px dotted currentColor" data-gap="565-8">1、2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="565-9">3</span>）。按照完整作业说明中的描述，通过调用 tolayer2() 例程，将这些最低开销信息放在路由更新分组中发送给邻居结点。路由更新分组的格式也见完整作业说明。

<a id="b4"></a>

- rtupdate0(struct rtpkt \*rcvdpkt)。当结点 <span style="border-bottom:1px dotted currentColor" data-gap="566-1">0</span> 收到某个直接相连的邻居发给它的路由分组时，就会调用这个例程。参数 \*rcvdpkt 是指向所收到分组的指针。rtupdate0() 是距离向量算法的“核心”。另一个结点 <span style="border-bottom:1px dotted currentColor" data-gap="566-2">i</span> 发来的路由更新分组中，包含结点 i 当前到网络中其他各结点的最短路径开销。rtupdate0() 按照距离向量算法的规定，利用收到的这些值更新本结点的距离表。如果更新使本结点到另一结点的最低开销发生变化，结点 <span style="border-bottom:1px dotted currentColor" data-gap="566-3">0</span> 就会向直接相连的邻居发送路由 <span style="border-bottom:1px dotted currentColor" data-gap="566-6">分组</span>，将最低开销的这一变化通知它们。

<a id="b5"></a>

结点 <span style="border-bottom:1px dotted currentColor" data-gap="566-4">1、2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="566-5">3</span> 也定义了类似的例程。因此，你一共要编写八个过程，即 rtinit0()、rtinit1()、rtinit2()、rtinit3()、rtupdate0()、rtupdate1()、rtupdate2() 和 rtupdate3()。这些例程将共同完成距离表的分布式异步计算，所用的网络拓扑和开销见前一页的图。

<a id="b6"></a>

你可以在 http://www.pearsonhighered.com/cs-resource 找到这项编程作业的完整说明，以及创建模拟硬件和软件环境所需的 C 代码。这项作业还提供了 Java 版本。
