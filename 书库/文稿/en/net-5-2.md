# 5.2 Routing Algorithms

原版第 484–504 页 · [中文](../zh/net-5-2.md) · [目录](../目录.md)

> […] marks a gap in the source file. Dotted text is an editorial reading based on another passage. [Check in the reader](../../../双语书架.html#read/net-5-2)

[参校 · 中文第 8 版 · 5.2 路由选择算法](../../references/net.pdf#page=268)

<a id="b0"></a>

In this section, we’ll study <strong>routing algorithms</strong>, whose goal is to determine good paths (equivalently, routes), from senders to receivers, through the network of routers. Typically, a “good” path is one that has the least cost. We’ll see that in practice, however, real-world concerns such as policy issues (for example, a rule such as “router <span data-gap="484-1">[…]</span>, belonging to organization <span data-gap="484-2">[…]</span>, should not forward any packets originating from the network owned by organization <span data-gap="484-3">[…]</span> ”) also come into play. We note that whether the network control plane adopts a per-router control approach or a logically centralized approach, there must always be a well-defined sequence of routers that a packet will cross in traveling from sending to receiving host. Thus, the routing algorithms that compute these paths are of fundamental importance, and another candidate for our <span data-gap="484-4">[…]</span> list of fundamentally important networking concepts.

<a id="b1"></a>

A graph is used to formulate routing problems. Recall that a <strong>graph</strong> <span data-gap="484-5">[…]</span> is a set <span style="border-bottom:1px dotted currentColor" data-gap="484-6"><em>N</em></span> of nodes and a collection <span style="border-bottom:1px dotted currentColor" data-gap="484-7"><em>E</em></span> of edges, where each edge is a pair of nodes from <span style="border-bottom:1px dotted currentColor" data-gap="484-8"><em>N</em></span>. In the context of network-layer routing, the nodes in the graph represent routers—the points at which packet-forwarding decisions are made—and the edges connecting these nodes represent the physical links between these routers. Such a graph abstraction of a computer network is shown in [Figure 5.3](net-5-2.md#b3). When we study the BGP inter-domain routing protocol, we’ll see that nodes represent networks, and the edge connecting two such nodes represents direction connectivity (know as peering) between the two networks. To view some graphs representing real network maps, see CAIDA 2025; NetworkingChannel Diot 2021\]; for a discussion of how well different graph-based models model the Internet, see \[Zegura 1997, Faloutsos 1999, Li 2004\].

<a id="b3"></a>

![Figure 5.3: Abstract graph model of a computer network](../../assets/net/pdf14549.jpg)

<a id="b2"></a>

[Figure 5.3](net-5-2.md#b3): Abstract graph model of a computer network

<a id="b4"></a>

As shown in [Figure 5.3](net-5-2.md#b3), an edge also has a value representing its cost. Typically, an edge’s cost may reflect the physical length of the corresponding link (for example, a transoceanic link might have a higher cost than a short-haul terrestrial link), the link speed, or the monetary cost associated with a link. For our purposes, we’ll simply take the edge costs as a given and won’t worry about how they are determined. For any edge <span data-gap="485-1">[…]</span> in <span style="border-bottom:1px dotted currentColor" data-gap="485-2"><em>E</em></span>, we denote <span data-gap="485-3">[…]</span> as the cost of the edge between nodes <span data-gap="485-4">[…]</span> and <span data-gap="485-5">[…]</span>. If the pair <span data-gap="485-6">[…]</span> does not belong to <span style="border-bottom:1px dotted currentColor" data-gap="485-7"><em>E</em></span>, we set <span data-gap="485-8">[…]</span>. Also, we’ll only consider undirected graphs (i.e., graphs whose edges do not have a direction) in our discussion here, so that edge <span data-gap="485-9">[…]</span> is the same as edge <span data-gap="485-10">[…]</span> and that <span data-gap="485-11">[…]</span>; however, the algorithms we’ll study can be easily extended to the case of directed links with a different cost in each direction. Also, a node <span data-gap="485-12">[…]</span> is said to be a <strong>neighbor</strong> of node <span data-gap="485-13">[…]</span> if <span data-gap="485-14">[…]</span> belongs to <span style="border-bottom:1px dotted currentColor" data-gap="485-15"><em>E</em></span>.

> [中文第 8 版第 268 页](../../references/net.pdf#page=268)　（仅供参校）第 8 版用 c(x,y) 表示边 (x,y) 的开销，若 (x,y) ∉ E，则 c(x,y) = ∞，无向图中 c(x,y) = c(y,x)。

<a id="b5"></a>

Given that costs are assigned to the various edges in the graph abstraction, a natural goal of a routing algorithm is to identify the least costly paths between sources and destinations. To make this problem more precise, recall that a <strong>path</strong> in a graph <span data-gap="485-16">[…]</span> is a sequence of nodes <span data-gap="485-17">[…]</span> such that each of the pairs <span data-gap="485-18">[…]</span>, <span data-gap="485-19">[…]</span>, …, <span data-gap="485-20">[…]</span> are edges in <span style="border-bottom:1px dotted currentColor" data-gap="485-21"><em>E</em></span>. The cost of a path <span data-gap="485-22">[…]</span> is simply the sum of all the edge costs along the path, that is, <span data-gap="485-23">[…]</span>. Given any two nodes <span data-gap="485-24">[…]</span> and <span data-gap="485-25">[…]</span>, there are typically many paths between the two nodes, with each path having a cost. One or more of these paths is a <strong>least-cost path</strong>. The least-cost problem is therefore clear: Find a path between the source and destination that has least cost. In [Figure 5.3](net-5-2.md#b3), for example, the least-cost path between source node <em>u</em> and destination node <span data-gap="485-26">[…]</span> is <span data-gap="485-27">[…]</span> with a path cost of <span data-gap="485-28">[…]</span>. Note that if all edges in the graph have the same cost, the least-cost path is also the <strong>shortest path</strong> (that is, the path with the smallest number of links between the source and the destination).

> [中文第 8 版第 269 页](../../references/net.pdf#page=269)　（仅供参校）第 8 版把图记为 G = (N,E)，路径 (x₁,…,xₚ) 的开销是各段 c(xᵢ,xᵢ₊₁) 之和，图 5-3 中 u → x → y → w 的开销为 3。

<a id="b6"></a>

As a simple exercise, try finding the least-cost path from node <span data-gap="486-1">[…]</span> to <span data-gap="486-2">[…]</span> in [Figure 5.3](net-5-2.md#b3) and reflect for a moment on how you calculated that path. If you are like most people, you found the path from <span data-gap="486-3">[…]</span> to <span data-gap="486-4">[…]</span> by examining [Figure 5.3](net-5-2.md#b3), tracing a few routes from <span data-gap="486-5">[…]</span> to <span data-gap="486-6">[…]</span>, and somehow convincing yourself that the path you had chosen had the least cost among all possible paths. (Did you check all of the <span data-gap="486-7">[…]</span> possible paths between <span data-gap="486-8">[…]</span> and <span data-gap="486-9">[…]</span>? Probably not!) Such a calculation is an example of a centralized routing algorithm—the routing algorithm was run in one location, your brain, with complete information about the network. Broadly, one way in which we can classify routing algorithms is according to whether they are centralized or decentralized.

<a id="b7"></a>

- A <strong>centralized routing algorithm</strong> computes the least-cost path between a source and destination using complete, global knowledge about the network. That is, the algorithm takes the connectivity between all nodes and all link costs as inputs. This then requires that the algorithm somehow obtain this information before actually performing the calculation. The calculation itself can be run at one site (e.g., a logically centralized controller as in [Figure 5.2](net-5-1.md#b8)) or could be replicated in the routing component of each and every router (e.g., as in [Figure 5.1](net-5-1.md#b6)). The key distinguishing feature here, however, is that the algorithm has complete information about connectivity and link costs. Algorithms with global state information are often referred to as <strong>link-state (LS) algorithms</strong>, since the algorithm must be aware of the cost of each link in the network. We’ll study LS algorithms in [Section 5.2.1](net-5-2.md#b11).

<a id="b8"></a>

- In a <strong>decentralized routing algorithm</strong>, the calculation of the least-cost path is carried out in an iterative, distributed manner by the routers. No node has complete information about the costs of all network links. Instead, each node begins with only the knowledge of the costs of its own directly attached links. Then, through an iterative process of calculation and exchange of information with its neighboring nodes, a node gradually calculates the least-cost path to a destination or set of destinations. The decentralized routing algorithm we’ll study below in [Section 5.2.2](net-5-2.md#b39) is called a distance-vector (DV) algorithm, because each node maintains a vector of estimates of the costs (distances) to all other nodes in the network. Such decentralized algorithms, with interactive message exchange between neighboring routers is perhaps more naturally suited to control planes where the routers interact directly with each other, as in [Figure 5.1](net-5-1.md#b6).

<a id="b9"></a>

A second broad way to classify routing algorithms is according to whether they are static or dynamic. In <strong>static routing algorithms</strong>, routes change very slowly over time, often as a result of human intervention (for example, a human manually editing a link costs). <strong>Dynamic routing algorithms</strong> change the routing paths as the network traffic loads or topology change. A dynamic algorithm can be run either periodically or in direct response to topology or link cost changes. While dynamic algorithms are more responsive to network changes, they are also more susceptible to problems such as routing loops and route oscillation.

<a id="b10"></a>

A third way to classify routing algorithms is according to whether they are load-sensitive or load-insensitive. In a <strong>load-sensitive algorithm</strong>, link costs vary dynamically to reflect the current level of congestion in the underlying link. If a high cost is associated with a link that is currently congested, a routing algorithm will tend to choose routes around such a congested link. While early ARPAnet routing algorithms were load-sensitive \[McQuillan 1980\], a number of difficulties were encountered \[Huitema 1998\]. Today’s Internet routing algorithms (such as RIP, OSPF, and BGP) are <strong>load-insensitive</strong>, as a link’s cost does not explicitly reflect its current (or recent past) level of congestion.

<a id="b11"></a>

## 5.2.1 The Link-State (LS) Routing Algorithm

<a id="b12"></a>

> In-class example of execution of Dijkstra's Link State Algorithm

<a id="b13"></a>

Recall that in a link-state algorithm, the network topology and all link costs are known, that is, available as input to the LS algorithm. In practice, this is accomplished by having each node broadcast link-state packets to <em>all</em> other nodes in the network, with each link-state packet containing the identities and costs of its attached links. In practice (for example, with the Internet’s OSPF routing protocol, discussed in [Section 5.3](net-5-3.md)), this is often accomplished by a <strong>link-state broadcast</strong> algorithm \[Perlman 1999\]. The result of the nodes’ broadcast is that all nodes have an identical and complete view of the network. Each node can then run the LS algorithm and compute the same set of least-cost paths as every other node.

<a id="b14"></a>

The link-state routing algorithm we present below is known as <em>Dijkstra’s algorithm</em>, named after its inventor. A closely related algorithm is Prim’s algorithm; see \[Cormen 2001\] for a general discussion of graph algorithms. Dijkstra’s algorithm computes the least-cost path from one node (the source, which we will refer to as <span style="border-bottom:1px dotted currentColor" data-gap="488-1"><em>u</em></span>) to all other nodes in the network. Dijkstra’s algorithm is iterative and has the property that after the <span data-gap="488-2">[…]</span> iteration of the algorithm, the least-cost paths are known to <span data-gap="488-3">[…]</span> destination nodes, and among the least-cost paths to all destination nodes, these <span data-gap="488-4">[…]</span> paths will have the <span data-gap="488-5">[…]</span> smallest costs. Let us define the following notation:

> [中文第 8 版第 270 页](../../references/net.pdf#page=270)　（仅供参校）第 8 版用 k 表示迭代次数，第 k 次迭代结束时已知通往 k 个目的结点的最低开销路径，这 k 条路径的开销是所有目的结点的最低开销中最小的 k 个。

<a id="b15"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="488-6"><em>D</em>(<em>v</em>)</span>: cost of the least-cost path from the source node to destination <span style="border-bottom:1px dotted currentColor" data-gap="488-7"><em>v</em></span> as of this iteration of the algorithm.

<a id="b16"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="488-8"><em>p</em>(<em>v</em>)</span>: previous node (neighbor of <span style="border-bottom:1px dotted currentColor" data-gap="488-9"><em>v</em></span>) along the current least-cost path from the source to <span style="border-bottom:1px dotted currentColor" data-gap="488-10"><em>v</em></span><em>.</em>

<a id="b17"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="489-1"><em>N</em>′</span>: subset of nodes; <span style="border-bottom:1px dotted currentColor" data-gap="489-2"><em>v</em></span> is in <span style="border-bottom:1px dotted currentColor" data-gap="489-3"><em>N</em>′</span> if the least-cost path from the source to <span style="border-bottom:1px dotted currentColor" data-gap="489-4"><em>v</em></span> is definitively known.

<a id="b18"></a>

The centralized routing algorithm consists of an initialization step followed by a loop. The number of times the loop is executed is equal to the number of nodes in the network. Upon termination, the algorithm will have calculated the shortest paths from the source node <span style="border-bottom:1px dotted currentColor" data-gap="489-5"><em>u</em></span> to every other node in the network.

<a id="b19"></a>

### Link-State (LS) Algorithm for Source Node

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

As an example, let’s consider the network in [Figure 5.3](net-5-2.md#b3) and compute the least-cost paths from <span style="border-bottom:1px dotted currentColor" data-gap="489-6"><em>u</em></span> to all possible destinations. A tabular summary of the algorithm’s computation is shown in [Table 5.1](net-5-2.md#b26), where each line in the table gives the values of the algorithm’s variables at the end of the iteration. Let’s consider the few first steps in detail.

<a id="b22"></a>

- In the initialization step, the currently known least-cost paths from <span style="border-bottom:1px dotted currentColor" data-gap="490-1"><em>u</em></span> to its directly attached neighbors, <span style="border-bottom:1px dotted currentColor" data-gap="490-2"><em>v</em></span><em>,</em> <span style="border-bottom:1px dotted currentColor" data-gap="490-3"><em>x</em></span>, and <span style="border-bottom:1px dotted currentColor" data-gap="490-4"><em>w</em></span>, are initialized to <span style="border-bottom:1px dotted currentColor" data-gap="490-5">2</span>, <span style="border-bottom:1px dotted currentColor" data-gap="490-6">1</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="490-7">5</span>, respectively. Note in particular that the cost to <span style="border-bottom:1px dotted currentColor" data-gap="490-8"><em>w</em></span> is set to <span style="border-bottom:1px dotted currentColor" data-gap="490-9">5</span> (even though we will soon see that a lesser-cost path does indeed exist) since this is the cost of the direct (one hop) link from <span style="border-bottom:1px dotted currentColor" data-gap="490-10"><em>u</em></span> to <span style="border-bottom:1px dotted currentColor" data-gap="490-11"><em>w</em></span><em>.</em> The costs to <span data-gap="490-12">[…]</span> and <span data-gap="490-13">[…]</span> are set to infinity because they are not directly connected to <span style="border-bottom:1px dotted currentColor" data-gap="490-14"><em>u</em></span><em>.</em>

> [中文第 8 版第 271 页](../../references/net.pdf#page=271)　（仅供参校）第 8 版表 5-1 从 u 出发，到 v、w、x、y、z 的初始开销依次为 2、5、1、∞、∞。

<a id="b23"></a>

- In the first iteration, we look among those nodes not yet added to the set <span style="border-bottom:1px dotted currentColor" data-gap="490-15"><em>N</em>′</span> and find that node with the least cost as of the end of the previous iteration. That node is <span style="border-bottom:1px dotted currentColor" data-gap="490-16"><em>x</em></span>, with a cost of <span style="border-bottom:1px dotted currentColor" data-gap="490-17">1</span>, and thus <span style="border-bottom:1px dotted currentColor" data-gap="490-18"><em>x</em></span> is added to the set <span style="border-bottom:1px dotted currentColor" data-gap="490-19"><em>N</em>′</span>. Line <span data-gap="490-20">[…]</span> of the LS algorithm is then performed to update <span style="border-bottom:1px dotted currentColor" data-gap="490-21"><em>D</em>(<em>v</em>)</span> for all nodes <span style="border-bottom:1px dotted currentColor" data-gap="490-22"><em>v</em></span>, yielding the results shown in the second line (Step 1) in [Table 5.1](net-5-2.md#b26). The cost of the path to <span data-gap="490-23">[…]</span> is unchanged. The cost of the path to <span style="border-bottom:1px dotted currentColor" data-gap="490-24"><em>w</em></span> (which was <span style="border-bottom:1px dotted currentColor" data-gap="490-25">5</span> at the end of the initialization) through node <span style="border-bottom:1px dotted currentColor" data-gap="490-26"><em>x</em></span> is found to have a cost of <span data-gap="490-27">[…]</span>. Hence this lower-cost path is selected and <span data-gap="490-28">[…]</span> predecessor along the shortest path from <span style="border-bottom:1px dotted currentColor" data-gap="490-29"><em>u</em></span> is set to <span style="border-bottom:1px dotted currentColor" data-gap="490-30"><em>x</em></span>. Similarly, the cost to <span data-gap="490-31">[…]</span> (through <span style="border-bottom:1px dotted currentColor" data-gap="490-32"><em>x</em></span>) is computed to be <span data-gap="490-33">[…]</span>, and the table is updated accordingly.

> [中文第 8 版第 271 页](../../references/net.pdf#page=271)　（仅供参校）第 8 版表 5-1 中，x 第一个加入 N′，到 v 的开销仍为 2，经 x 到 w 和 y 的开销分别为 4 和 2。

<a id="b24"></a>

- In the second iteration, nodes <span data-gap="490-34">[…]</span> and <span data-gap="490-35">[…]</span> are found to have the least-cost paths (2), and we break the tie arbitrarily and add <span data-gap="490-36">[…]</span> to the set <span style="border-bottom:1px dotted currentColor" data-gap="490-37"><em>N</em>′</span> so that <span style="border-bottom:1px dotted currentColor" data-gap="490-38"><em>N</em>′</span> now contains <span data-gap="490-39">[…]</span> and <span data-gap="490-40">[…]</span><em>.</em> The cost to the remaining nodes not yet in <span style="border-bottom:1px dotted currentColor" data-gap="490-41"><em>N</em>′</span>, that is, nodes <span data-gap="490-42">[…]</span> and <span data-gap="490-43">[…]</span>, are updated via line <span data-gap="490-44">[…]</span> of the LS algorithm, yielding the results shown in the third row in [Table 5.1](net-5-2.md#b26).

> [中文第 8 版第 271 页](../../references/net.pdf#page=271)　（仅供参校）第 8 版表 5-1 在同为 2 的 v、y 中先选 y，之后依次加入 v、w、z，最后到 w 和 z 的开销分别为 3 和 4。

<a id="b25"></a>

- And so on . . .

<a id="b26"></a>

Table 5.1: Running the link-state algorithm on the network in [Figure 5.3](net-5-2.md#b3)

> 校注　表 5.1 跨第 490、491 页。第一页的表头只印出 step，续页补见其余可辨的列名。原页右侧截断，最右侧表头只到 D y p，部分表项也没有印出。

<a id="b27"></a>

| <em>step</em> | <em>N</em> | <em>D</em> <em>v</em> <em>p</em> <em>v</em> | <em>D</em> <em>w</em> <em>p</em> <em>w</em> | <em>D</em> <em>x</em> <em>p</em> <em>x</em> | <em>D</em> <em>y</em> <em>p</em> |
| --- | --- | --- | --- | --- | --- |
| 0 | <span style="border-bottom:1px dotted currentColor" data-gap="490-45"><em>u</em></span> | <span style="border-bottom:1px dotted currentColor" data-gap="490-46">2</span>, <span style="border-bottom:1px dotted currentColor" data-gap="490-47"><em>u</em></span> | <span style="border-bottom:1px dotted currentColor" data-gap="490-48">5, <em>u</em></span> | <span style="border-bottom:1px dotted currentColor" data-gap="490-49">1, <em>u</em></span> | <span style="border-bottom:1px dotted currentColor" data-gap="490-50">∞</span> |
| 1 | <span data-gap="490-51">[…]</span> | <span data-gap="490-52">[…]</span>, <span data-gap="490-53">[…]</span> | <span data-gap="490-54">[…]</span> | <span data-gap="490-55">[…]</span> | <span data-gap="490-56">[…]</span> |
| 2 | <span data-gap="491-13">[…]</span> | <span data-gap="491-14">[…]</span>, <span data-gap="491-15">[…]</span> | <span data-gap="491-16">[…]</span> | <span data-gap="491-17">[…]</span> | <span data-gap="491-18">[…]</span> |
| 3 | <span data-gap="491-19">[…]</span> | <span data-gap="491-20">[…]</span> | <span data-gap="491-21">[…]</span> | <span data-gap="491-22">[…]</span> | <span data-gap="491-23">[…]</span> |
| 4 | <span data-gap="491-24">[…]</span> | <span data-gap="491-25">[…]</span> | <span data-gap="491-26">[…]</span> | <span data-gap="491-27">[…]</span> | <span data-gap="491-28">[…]</span> |

<a id="b28"></a>

When the LS algorithm terminates, we have, for each node, its predecessor along the least-cost path from the source node. For each predecessor, we also have <em>its</em> predecessor, and so in this manner we can construct the entire path from the source to all destinations. The forwarding table in a node, say node <span style="border-bottom:1px dotted currentColor" data-gap="491-1"><em>u</em></span>, can then be constructed from this information by storing, for each destination, the next-hop node on the least-cost path from <span style="border-bottom:1px dotted currentColor" data-gap="491-2"><em>u</em></span> to the destination. [Figure 5.4](net-5-2.md#b30) shows the resulting least-cost paths and forwarding table in <span style="border-bottom:1px dotted currentColor" data-gap="491-3"><em>u</em></span> for the network in [Figure 5.3](net-5-2.md#b3).

<a id="b30"></a>

![Figure 5.4: Least cost path for node u](../../assets/net/native-fig-5-4.png)

<a id="b31"></a>

| Destination | Link |
| --- | --- |
| v | (u, v) |
| w | (u, x) |
| x | (u, x) |
| y | (u, x) |
| z | (u, x) |

<a id="b29"></a>

[Figure 5.4](net-5-2.md#b30): Least cost path and forwarding table for node u

<a id="b32"></a>

What is the computational complexity of this algorithm? That is, given <span data-gap="491-4">[…]</span> nodes (not counting the source), how much computation must be done in the worst case to find the least-cost paths from the source to all destinations? In the first iteration, we need to search through all <span data-gap="491-5">[…]</span> nodes to determine the node, <span style="border-bottom:1px dotted currentColor" data-gap="491-6"><em>w</em></span>, not in <span style="border-bottom:1px dotted currentColor" data-gap="491-7"><em>N</em>′</span> that has the minimum cost. In the second iteration, we need to check <span data-gap="491-8">[…]</span> nodes to determine the minimum cost; in the third iteration <span data-gap="491-9">[…]</span> nodes, and so on. Overall, the total number of nodes we need to search through over all the iterations is <span data-gap="491-10">[…]</span>, and thus we say that the preceding implementation of the LS algorithm has worst-case complexity of order <span data-gap="491-11">[…]</span> squared: <span data-gap="491-12">[…]</span>. (A more sophisticated implementation of this algorithm, using a data structure known as a heap, can find the minimum in line <span style="border-bottom:1px dotted currentColor" data-gap="492-1">9</span> in logarithmic rather than linear time, thus reducing the complexity )

> [中文第 8 版第 271 页](../../references/net.pdf#page=271)　（仅供参校）第 8 版设除源结点外还有 n 个结点，逐轮查找的结点总数为 n + (n − 1) + … + 1 = n(n + 1)/2，因此最坏情况时间复杂度为 O(n²)。

<a id="b33"></a>

Before completing our discussion of the LS algorithm, let us consider a pathology that can arise. [Figure 5.5](net-5-2.md#b35) shows a simple network topology where link costs are equal to the load carried on the link, for example, reflecting the delay that would be experienced. In this example, link costs are not symmetric; that is, <span data-gap="492-2">[…]</span> equals <span data-gap="492-3">[…]</span> only if the load carried on both directions on the link <span data-gap="492-4">[…]</span> is the same. In this example, node <span style="border-bottom:1px dotted currentColor" data-gap="492-5"><em>z</em></span> originates a unit of traffic destined for <span style="border-bottom:1px dotted currentColor" data-gap="492-6"><em>w</em></span>, node <span style="border-bottom:1px dotted currentColor" data-gap="492-7"><em>x</em></span> also originates a unit of traffic destined for <span style="border-bottom:1px dotted currentColor" data-gap="492-8"><em>w</em></span>, and node <span style="border-bottom:1px dotted currentColor" data-gap="492-9"><em>y</em></span> injects an amount of traffic equal to <span style="border-bottom:1px dotted currentColor" data-gap="492-10"><em>e</em></span>, also destined for <span style="border-bottom:1px dotted currentColor" data-gap="492-11"><em>w</em></span>. The initial routing is shown in [Figure 5.5(a)](net-5-2.md#b35) with the link costs corresponding to the amount of traffic carried.

<a id="b35"></a>

![Figure 5.5: Oscillations with congestion-sensitive routing](../../assets/net/pdf14927.jpg)

<a id="b34"></a>

[Figure 5.5](net-5-2.md#b35): Oscillations with congestion-sensitive routing

<a id="b36"></a>

When the LS algorithm is next run, node <span data-gap="492-12">[…]</span> determines (based on the link costs shown in [Figure 5.5(a)](net-5-2.md#b35)) that the clockwise path to <span style="border-bottom:1px dotted currentColor" data-gap="492-13"><em>w</em></span> has a cost of <span data-gap="492-14">[…]</span>, while the counterclockwise path to <span style="border-bottom:1px dotted currentColor" data-gap="493-1"><em>w</em></span> (which it had been using) has a cost of <span data-gap="493-2">[…]</span>. Hence <span data-gap="493-3">[…]</span> least-cost path to <span style="border-bottom:1px dotted currentColor" data-gap="493-4"><em>w</em></span> is now clockwise. Similarly, <span style="border-bottom:1px dotted currentColor" data-gap="493-5"><em>x</em></span> determines that its new least-cost path to <span style="border-bottom:1px dotted currentColor" data-gap="493-6"><em>w</em></span> is also clockwise, resulting in costs shown in [Figure 5.5(b)](net-5-2.md#b35). When the LS algorithm is run next, nodes <span style="border-bottom:1px dotted currentColor" data-gap="493-7"><em>x</em></span><em>,</em> <span style="border-bottom:1px dotted currentColor" data-gap="493-8"><em>y</em></span>, and <span style="border-bottom:1px dotted currentColor" data-gap="493-9"><em>z</em></span> all detect a zero-cost path to <span style="border-bottom:1px dotted currentColor" data-gap="493-10"><em>w</em></span> in the counterclockwise direction, and all route their traffic to the counterclockwise routes. The next time the LS algorithm is run, <span style="border-bottom:1px dotted currentColor" data-gap="493-11"><em>x</em>, <em>y</em>,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="493-12"><em>z</em></span> all then route their traffic to the clockwise routes.

<a id="b37"></a>

What can be done to prevent such oscillations (which can occur in any algorithm, not just an LS algorithm, that uses a congestion or delay-based link metric)? One solution would be to mandate that link costs not depend on the amount of traffic carried—an unacceptable solution since one goal of routing is to avoid highly congested (for example, high-delay) links. Another solution is to ensure that not all routers run the LS algorithm at the same time. This seems a more reasonable solution, since we would hope that even if routers ran the LS algorithm with the same periodicity, the execution instance of the algorithm would not be the same at each node. Interestingly, researchers have found that routers in the Internet can self-synchronize among themselves \[Floyd Synchronization 1994\]. That is, even though they initially execute the algorithm with the same period but at different instants of time, the algorithm execution instance can eventually become, and remain, synchronized at the routers. One way to avoid such self-synchronization is for each router to randomize the time it sends out a link advertisement.

<a id="b38"></a>

Having studied the LS algorithm, let’s consider the other major routing algorithm that is used in practice today—the distance-vector routing algorithm.

<a id="b39"></a>

## 5.2.2 The Distance-Vector (DV) Routing Algorithm

<a id="b40"></a>

Whereas the LS algorithm is an algorithm using global information, the <strong>distance-vector (DV)</strong> algorithm is iterative, asynchronous, and distributed. It is <em>distributed</em> in that each node receives some information from one or more of its <em>directly attached</em> neighbors, performs a calculation, and then distributes the results of its calculation back to its neighbors. It is <em>iterative</em> in that this process continues on until no more information is exchanged between neighbors. (Interestingly, the algorithm is also self-terminating—there is no signal that the computation should stop; it just stops.) The algorithm is <em>asynchronous</em> in that it does not require all of the nodes to operate in lockstep with each other. We’ll see that an asynchronous, iterative, self-terminating, distributed algorithm is much more interesting and fun than a centralized algorithm!

<a id="b41"></a>

Before we present the DV algorithm, it will prove beneficial to discuss an important relationship that exists among the costs of the least-cost paths. Let <span data-gap="494-1">[…]</span> be the cost of the least-cost path from node <span data-gap="494-2">[…]</span> to node <span data-gap="494-3">[…]</span>. Then the least costs are related by the celebrated Bellman-Ford equation, namely,

> [中文第 8 版第 273 页](../../references/net.pdf#page=273)　（仅供参校）第 8 版式 (5-1) 为 dₓ(y) = minᵥ {c(x,v) + dᵥ(y)}，其中 v 遍历 x 的全部邻居，dₓ(y) 表示从 x 到 y 的最低路径开销。

<a id="b42"></a>

<span data-gap="494-4">[…]</span>

<a id="b43"></a>

where the <span data-gap="494-5">[…]</span> in the equation is taken over all of <span data-gap="494-6">[…]</span> neighbors. The Bellman-Ford equation is rather intuitive. Indeed, after traveling from <span data-gap="494-7">[…]</span> to <span data-gap="494-8">[…]</span>, if we then take the least-cost path from <span data-gap="494-9">[…]</span> to <span data-gap="494-10">[…]</span>, the path cost will be <span data-gap="494-11">[…]</span>. Since we must begin by traveling to some neighbor <span data-gap="494-12">[…]</span>, the least cost from <span data-gap="494-13">[…]</span> to <span data-gap="494-14">[…]</span> is the minimum of <span data-gap="494-15">[…]</span> taken over all neighbors <span data-gap="494-16">[…]</span>.

<a id="b44"></a>

But for those who might be skeptical about the validity of the equation, let’s check it for source node <span style="border-bottom:1px dotted currentColor" data-gap="494-17"><em>u</em></span> and destination node <span data-gap="494-18">[…]</span> in [Figure 5.3](net-5-2.md#b3). The source node <span style="border-bottom:1px dotted currentColor" data-gap="494-19"><em>u</em></span> has three neighbors: nodes <span style="border-bottom:1px dotted currentColor" data-gap="494-20"><em>v</em></span>, <span style="border-bottom:1px dotted currentColor" data-gap="494-21"><em>x</em></span>, and <span style="border-bottom:1px dotted currentColor" data-gap="494-22"><em>w</em></span>. By walking along various paths in the graph, it is easy to see that <span data-gap="494-23">[…]</span>, <span data-gap="494-24">[…]</span>, and <span data-gap="494-25">[…]</span>. Plugging these values into [Equation 5.1](net-5-2.md#b42), along with the costs <span data-gap="494-26">[…]</span>, <span data-gap="494-27">[…]</span>, and <span data-gap="494-28">[…]</span>, gives <span data-gap="494-29">[…]</span>, which is obviously true and which is exactly what the Dijskstra algorithm gave us for the same network. This quick verification should help relieve any skepticism you may have.

> [中文第 8 版第 273 页](../../references/net.pdf#page=273)　（仅供参校）第 8 版以 z 为目的结点，经 v、w、x 的总开销分别为 2 + 5、5 + 3、1 + 3，因此 dᵤ(z) = 4。

<a id="b45"></a>

The Bellman-Ford equation is not just an intellectual curiosity. It actually has significant practical importance: the solution to the Bellman-Ford equation provides the entries in node <span data-gap="495-1">[…]</span> forwarding table. To see this, let <span data-gap="495-2">[…]</span> be any neighboring node that achieves the minimum in [Equation 5.1](net-5-2.md#b42). Then, if node <span data-gap="495-3">[…]</span> wants to send a packet to node <span data-gap="495-4">[…]</span> along a least-cost path, it should first forward the packet to node <span data-gap="495-5">[…]</span>. Thus, node <span data-gap="495-6">[…]</span> forwarding table would specify node <span data-gap="495-7">[…]</span> as the next-hop router for the ultimate destination <span data-gap="495-8">[…]</span>. Another important practical contribution of the Bellman-Ford equation is that it suggests the form of the neighbor-to-neighbor communication that will take place in the DV algorithm.

<a id="b46"></a>

The basic idea is as follows. Each node <span style="border-bottom:1px dotted currentColor" data-gap="495-9"><em>x</em></span> begins with <span style="border-bottom:1px dotted currentColor" data-gap="495-10"><em>D</em><sub>x</sub>(<em>y</em>)</span>, an estimate of the cost of the least-cost path from itself to node <span style="border-bottom:1px dotted currentColor" data-gap="495-11"><em>y</em></span>, for all nodes, <span style="border-bottom:1px dotted currentColor" data-gap="495-12"><em>y</em></span>, in <span style="border-bottom:1px dotted currentColor" data-gap="495-13"><em>N</em></span>. Let <strong><em>D</em></strong><span style="border-bottom:1px dotted currentColor" data-gap="495-14"><sub>x</sub> = \[<em>D</em><sub>x</sub>(<em>y</em>): <em>y</em> in <em>N</em>\]</span> be node <span style="border-bottom:1px dotted currentColor" data-gap="495-15"><em>x</em>’s</span> distance vector, which is the vector of cost estimates from <span style="border-bottom:1px dotted currentColor" data-gap="495-16"><em>x</em></span> to all other nodes, <span style="border-bottom:1px dotted currentColor" data-gap="495-17"><em>y</em></span>, in <span style="border-bottom:1px dotted currentColor" data-gap="495-18"><em>N</em></span><em>.</em> With the DV algorithm, each node <span style="border-bottom:1px dotted currentColor" data-gap="495-19"><em>x</em></span> maintains the following routing information:

<a id="b47"></a>

- For each neighbor <span data-gap="495-20">[…]</span>, the cost <span data-gap="495-21">[…]</span> from <span style="border-bottom:1px dotted currentColor" data-gap="495-22"><em>x</em></span> to directly attached neighbor, <span data-gap="495-23">[…]</span>

<a id="b48"></a>

- Node <span style="border-bottom:1px dotted currentColor" data-gap="495-24"><em>x</em>’s</span> distance vector, that is, <strong><em>D</em></strong><span style="border-bottom:1px dotted currentColor" data-gap="495-25"><sub>x</sub> = \[<em>D</em><sub>x</sub>(<em>y</em>): <em>y</em> in <em>N</em>\]</span>, containing <em>x</em>’s estimate of its cost to all destinations, <span style="border-bottom:1px dotted currentColor" data-gap="495-26"><em>y</em></span>, in <span style="border-bottom:1px dotted currentColor" data-gap="495-33"><em>N</em>.</span>

<a id="b49"></a>

- The distance vectors of each of its neighbors, that is, <strong><em>D</em></strong><span data-gap="495-27">[…]</span> for each neighbor <span data-gap="495-28">[…]</span> of <span data-gap="495-29">[…]</span>

<a id="b50"></a>

In the distributed, asynchronous algorithm, from time to time, each node sends a copy of its distance vector to each of its neighbors. When a node <span style="border-bottom:1px dotted currentColor" data-gap="495-30"><em>x</em></span> receives a new distance vector from any of its neighbors <span data-gap="495-31">[…]</span>, it saves <span data-gap="495-32">[…]</span> distance vector, and then uses the Bellman-Ford equation to update its own distance vector as follows:

> [中文第 8 版第 274 页](../../references/net.pdf#page=274)　（仅供参校）第 8 版在距离向量更新中写作 Dₓ(y) = minᵥ {c(x,v) + Dᵥ(y)}，其中大写 D 表示当前估计值，小写 d 表示实际的最低开销。

<a id="b51"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="495-34"><em>D</em><sub>x</sub>(<em>y</em>) = min<sub>v</sub>{<em>c</em>(<em>x</em>,<em>v</em>) + <em>D</em><sub>v</sub>(<em>y</em>)}</span>

<a id="b52"></a>

If node <span style="border-bottom:1px dotted currentColor" data-gap="496-1"><em>x</em>’s</span> distance vector has changed as a result of this update step, node <em>x</em> will then send its updated distance vector to each of its neighbors, which can in turn update their own distance vectors. Miraculously enough, as long as all the nodes continue to exchange their distance vectors in an asynchronous fashion, each cost estimate <span style="border-bottom:1px dotted currentColor" data-gap="496-2"><em>D</em><sub>x</sub>(<em>y</em>)</span> converges to <span data-gap="496-3">[…]</span>, the actual cost of the least-cost path from node <span style="border-bottom:1px dotted currentColor" data-gap="496-4"><em>x</em></span> to node <span style="border-bottom:1px dotted currentColor" data-gap="496-5"><em>y</em></span> \[Bertsekas 1991\]!

<a id="b53"></a>

### Distance-Vector (DV) Algorithm

<a id="b54"></a>

At each node, <span style="border-bottom:1px dotted currentColor" data-gap="496-6"><em>x</em></span>:

<a id="b55"></a>

> The PDF cuts off part of the algorithm at the right margin, including the end of line 17.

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

In the DV algorithm, a node <span style="border-bottom:1px dotted currentColor" data-gap="496-7"><em>x</em></span> updates its distance-vector estimate when it either sees a cost change in one of its directly attached links or receives a distance-vector update from some neighbor. But to update its own forwarding table for a given destination <span style="border-bottom:1px dotted currentColor" data-gap="496-8"><em>y</em></span>, what node <em>x</em> really needs to know is not the shortest-path distance to <span style="border-bottom:1px dotted currentColor" data-gap="496-9"><em>y</em></span> but instead the neighboring node <span data-gap="496-10">[…]</span>(<em>y</em>) that is the next-hop router along the shortest path to <span style="border-bottom:1px dotted currentColor" data-gap="496-11"><em>y</em></span>. As you might expect, the next-hop router <span data-gap="496-12">[…]</span> is the neighbor <em>v</em> that achieves the minimum in Line <span style="border-bottom:1px dotted currentColor" data-gap="497-1">14</span> of the DV algorithm. (If there are multiple neighbors <em>v</em> that achieve the minimum, then <span data-gap="497-2">[…]</span>(<span style="border-bottom:1px dotted currentColor" data-gap="497-3"><em>y</em></span>) can be any of the minimizing neighbors.) Thus, in Lines <span data-gap="497-4">[…]</span>, for each destination <span style="border-bottom:1px dotted currentColor" data-gap="497-5"><em>y</em></span>, node <span style="border-bottom:1px dotted currentColor" data-gap="497-6"><em>x</em></span> also determines <span data-gap="497-7">[…]</span> and updates its forwarding table for destination <span style="border-bottom:1px dotted currentColor" data-gap="497-8"><em>y</em></span>.

<a id="b58"></a>

Recall that the LS algorithm is a centralized algorithm in the sense that it requires each node to first obtain a complete map of the network before running the Dijkstra algorithm. The DV algorithm is <em>decentralized</em> and does not use such global information. Indeed, the only information a node will have is the costs of the links to its directly attached neighbors and information it receives from these neighbors. Each node waits for an update from any neighbor (Lines <span style="border-bottom:1px dotted currentColor" data-gap="497-9">10–11</span>), calculates its new distance vector when receiving an update (Line <span style="border-bottom:1px dotted currentColor" data-gap="497-10">14</span>), and distributes its new distance vector to its neighbors (Lines <span style="border-bottom:1px dotted currentColor" data-gap="497-11">16–17</span>). DV-like algorithms are used in many routing protocols in practice, including the Internet’s RIP and BGP, ISO IDRP, Novell IPX, and the original ARPAnet.

<a id="b59"></a>

[Figure 5.6](net-5-2.md#b61) illustrates the operation of the DV algorithm for the simple three-node network shown at the top of the figure. The operation of the algorithm is illustrated in a synchronous manner, where all nodes simultaneously receive distance vectors from their neighbors, compute their new distance vectors, and inform their neighbors if their distance vectors have changed. After studying this example, you should convince yourself that the algorithm operates correctly in an asynchronous manner as well, with node computations and update generation/reception occurring at any time.

<a id="b61"></a>

![Figure 5.6: Distance-vector (DV) algorithm in operation](../../assets/net/pdf15236.jpg)

**Data from the figure**

Node x table

| Position | from | cost to x | cost to y | cost to z |
| --- | --- | --- | --- | --- |
| Left | x | 0 | 2 | 7 |
| Left | y | ∞ | ∞ | ∞ |
| Left | z | ∞ | ∞ | ∞ |
| Middle | x | 0 | 2 | 3 |
| Middle | y | 2 | 0 | 1 |
| Middle | z | 7 | 1 | 0 |
| Right | x | 0 | 2 | 3 |
| Right | y | 2 | 0 | 1 |
| Right | z | 3 | 1 | 0 |



Node y table

| Position | from | cost to x | cost to y | cost to z |
| --- | --- | --- | --- | --- |
| Left | x | ∞ | ∞ | ∞ |
| Left | y | 2 | 0 | 1 |
| Left | z | ∞ | ∞ | ∞ |
| Middle | x | 0 | 2 | 7 |
| Middle | y | 2 | 0 | 1 |
| Middle | z | 7 | 1 | 0 |
| Right | x | 0 | 2 | 3 |
| Right | y | 2 | 0 | 1 |
| Right | z | 3 | 1 | 0 |



Node z table

| Position | from | cost to x | cost to y | cost to z |
| --- | --- | --- | --- | --- |
| Left | x | ∞ | ∞ | ∞ |
| Left | y | ∞ | ∞ | ∞ |
| Left | z | 7 | 1 | 0 |
| Middle | x | 0 | 2 | 7 |
| Middle | y | 2 | 0 | 1 |
| Middle | z | 3 | 1 | 0 |
| Right | x | 0 | 2 | 3 |
| Right | y | 2 | 0 | 1 |
| Right | z | 3 | 1 | 0 |

<a id="b60"></a>

[Figure 5.6](net-5-2.md#b61): Distance-vector (DV) algorithm in operation

<a id="b62"></a>

The leftmost column of the figure displays three initial <strong>routing tables</strong> for each of the three nodes. For example, the table in the upper-left corner is node <span style="border-bottom:1px dotted currentColor" data-gap="498-1"><em>x</em>’s</span> initial routing table. Within a specific routing table, each row is a distance vector—specifically, each node’s routing table includes its own distance vector and that of each of its neighbors. Thus, the first row in node <em>x</em>’s initial routing table is <strong><em>D</em></strong><span style="border-bottom:1px dotted currentColor" data-gap="498-2"><sub>x</sub> = \[0, 2, 7\]</span>. The second and third rows in this table are the most recently received distance vectors from nodes <span style="border-bottom:1px dotted currentColor" data-gap="498-3"><em>y</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="498-4"><em>z</em></span>, respectively. Because at initialization node <span style="border-bottom:1px dotted currentColor" data-gap="498-5"><em>x</em></span> has not received anything from node <span style="border-bottom:1px dotted currentColor" data-gap="498-6"><em>y</em></span> or <span style="border-bottom:1px dotted currentColor" data-gap="498-7"><em>z</em></span>, the entries in the second and third rows are initialized to infinity.

<a id="b63"></a>

After initialization, each node sends its distance vector to each of its two neighbors. This is illustrated in [Figure 5.6](net-5-2.md#b61) by the arrows from the first column of tables to the second column of tables. For example, node <span style="border-bottom:1px dotted currentColor" data-gap="498-8"><em>x</em></span> sends its distance vector <strong><em>D</em></strong><span style="border-bottom:1px dotted currentColor" data-gap="498-9"><sub>x</sub> = \[0, 2, 7\]</span> to both nodes <span style="border-bottom:1px dotted currentColor" data-gap="498-10"><em>y</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="498-11"><em>z</em></span>. After receiving the updates, each node recomputes its own distance vector. For example, node <span style="border-bottom:1px dotted currentColor" data-gap="498-12"><em>x</em></span> computes

<a id="b64"></a>

<span data-gap="499-18">[…]</span>

<a id="b65"></a>

The second column therefore displays, for each node, the node’s new distance vector along with distance vectors just received from its neighbors. Note, for example, that node <span style="border-bottom:1px dotted currentColor" data-gap="499-1"><em>x</em>’s</span> estimate for the least cost to node <span style="border-bottom:1px dotted currentColor" data-gap="499-2"><em>z</em></span>, <span style="border-bottom:1px dotted currentColor" data-gap="499-3"><em>D</em><sub>x</sub>(<em>z</em>)</span>, has changed from <span style="border-bottom:1px dotted currentColor" data-gap="499-4">7</span> to <span style="border-bottom:1px dotted currentColor" data-gap="499-5">3</span>. Also note that for node <span style="border-bottom:1px dotted currentColor" data-gap="499-6"><em>x</em></span>, neighboring node <span style="border-bottom:1px dotted currentColor" data-gap="499-7"><em>y</em></span> achieves the minimum in line 14 of the DV algorithm; thus, at this stage of the algorithm, we have at node <em>x</em> that <span data-gap="499-8">[…]</span> and <span data-gap="499-9">[…]</span>.

> [中文第 8 版第 276 页](../../references/net.pdf#page=276)　（仅供参校）第 8 版在这一步给出 v\*(y) = y 和 v\*(z) = y，即 x 去往 y、z 的下一跳都是 y。

<a id="b66"></a>

After the nodes recompute their distance vectors, they again send their updated distance vectors to their neighbors (if there has been a change). This is illustrated in [Figure 5.6](net-5-2.md#b61) by the arrows from the second column of tables to the third column of tables. Note that only nodes <span style="border-bottom:1px dotted currentColor" data-gap="499-10"><em>x</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="499-11"><em>z</em></span> send updates: node <span style="border-bottom:1px dotted currentColor" data-gap="499-12"><em>y</em>’s</span> distance vector didn’t change so node <span style="border-bottom:1px dotted currentColor" data-gap="499-13"><em>y</em></span> doesn’t send an update. After receiving the updates, the nodes then recompute their distance vectors and update their routing tables, which are shown in the third column.

<a id="b67"></a>

The process of receiving updated distance vectors from neighbors, recomputing routing table entries, and informing neighbors of changed costs of the least-cost path to a destination continues until no update messages are sent. At this point, since no update messages are sent, no further routing table calculations will occur and the algorithm will enter a quiescent state; that is, all nodes will be performing the wait in Lines <span style="border-bottom:1px dotted currentColor" data-gap="499-14">10–11</span> of the DV algorithm. The algorithm remains in the quiescent state until a link cost changes, as discussed next.

<a id="b68"></a>

### Distance-Vector Algorithm: Link-Cost Changes and Link Failure

<a id="b69"></a>

When a node running the DV algorithm detects a change in the link cost from itself to a neighbor (Lines <span style="border-bottom:1px dotted currentColor" data-gap="499-15">10–11</span>), it updates its distance vector (Lines <span style="border-bottom:1px dotted currentColor" data-gap="499-16">13–14</span>) and, if there’s a change in the cost of the least-cost path, informs its neighbors (Lines <span style="border-bottom:1px dotted currentColor" data-gap="499-17">16–17</span>) of its new distance vector. [Figure 5.7(a)](net-5-2.md#b74) illustrates a scenario where the link cost from <span style="border-bottom:1px dotted currentColor" data-gap="500-1"><em>y</em></span> to <span style="border-bottom:1px dotted currentColor" data-gap="500-2"><em>x</em></span> changes from <span style="border-bottom:1px dotted currentColor" data-gap="500-3">4</span> to <span style="border-bottom:1px dotted currentColor" data-gap="500-4">1</span>. We focus here only on <span data-gap="500-5">[…]</span>’ and <span data-gap="500-6">[…]</span> distance table entries to destination <span style="border-bottom:1px dotted currentColor" data-gap="500-7"><em>x</em></span>. The DV algorithm causes the following sequence of events to occur:

> [中文第 8 版第 276 页](../../references/net.pdf#page=276)　（仅供参校）第 8 版图 5-7 的开销下降示例中，t₀ 时 y 发现到 x 的直连开销从 4 降为 1，t₁ 时 z 更新为 2，t₂ 时 y 不再发送更新。

<a id="b70"></a>

- At time <span data-gap="500-8">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="500-9"><em>y</em></span> detects the link-cost change (the cost has changed from <span style="border-bottom:1px dotted currentColor" data-gap="500-10">4</span> to <span style="border-bottom:1px dotted currentColor" data-gap="500-11">1</span>), updates its distance vector, and informs its neighbors of this change since its distance vector has changed.

<a id="b71"></a>

- At time <span data-gap="500-12">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="500-13"><em>z</em></span> receives the update from <span style="border-bottom:1px dotted currentColor" data-gap="500-14"><em>y</em></span> and updates its table. It computes a new least cost to <span style="border-bottom:1px dotted currentColor" data-gap="500-15"><em>x</em></span> (it has decreased from a cost of <span data-gap="500-16">[…]</span> to a cost of <span data-gap="500-17">[…]</span>) and sends its new distance vector to its neighbors.

<a id="b72"></a>

- At time <span data-gap="500-18">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="500-19"><em>y</em></span> receives <span data-gap="500-20">[…]</span> update and updates its distance table. <span data-gap="500-21">[…]</span> least costs do not change and hence <span style="border-bottom:1px dotted currentColor" data-gap="500-22"><em>y</em></span> does not send any message to <span style="border-bottom:1px dotted currentColor" data-gap="500-23"><em>z</em></span>. The algorithm comes to a quiescent state.

<a id="b74"></a>

![Figure 5.7: Changes in link cost](../../assets/net/pdf15340.jpg)

<a id="b73"></a>

[Figure 5.7](net-5-2.md#b74): Changes in link cost

<a id="b75"></a>

Thus, only two iterations are required for the DV algorithm to reach a quiescent state. The good news about the decreased cost between <span style="border-bottom:1px dotted currentColor" data-gap="500-24"><em>x</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="500-25"><em>y</em></span> has propagated quickly through the network.

<a id="b76"></a>

Let’s now consider what can happen when a link cost <em>increases.</em> Suppose that the link cost between <span style="border-bottom:1px dotted currentColor" data-gap="500-26"><em>x</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="500-27"><em>y</em></span> increases from <span style="border-bottom:1px dotted currentColor" data-gap="500-28">4</span> to <span style="border-bottom:1px dotted currentColor" data-gap="500-29">60</span>, as shown in [Figure 5.7(b)](net-5-2.md#b74).

<a id="b77"></a>

<strong>1.</strong> Before the link cost changes, <span data-gap="500-30">[…]</span>, <span data-gap="500-31">[…]</span>, <span data-gap="500-32">[…]</span>, and <span data-gap="500-33">[…]</span>. At time <span data-gap="500-34">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="500-35"><em>y</em></span> detects the link-cost change (the cost has changed from <span style="border-bottom:1px dotted currentColor" data-gap="500-36">4</span> to <span style="border-bottom:1px dotted currentColor" data-gap="500-37">60</span>). <em>y</em> computes its new minimum-cost path to <span style="border-bottom:1px dotted currentColor" data-gap="500-38"><em>x</em></span> to have a cost of

> [中文第 8 版第 276 页](../../references/net.pdf#page=276)　（仅供参校）第 8 版中，y 和 z 到 x 的原开销分别为 4 和 5，y 与 z 之间的开销为 1，t₀ 时 y 到 x 的直连开销升至 60，y 依据旧通告算得 min{60 + 0, 1 + 5} = 6。

<a id="b78"></a>

<span data-gap="501-58">[…]</span>

<a id="b79"></a>

Of course, with our global view of the network, we can see that this new cost via <span style="border-bottom:1px dotted currentColor" data-gap="501-1"><em>z</em></span> is <em>wrong.</em> But the only information node <em>y</em> has is that its direct cost to <span style="border-bottom:1px dotted currentColor" data-gap="501-2"><em>x</em></span> is <span style="border-bottom:1px dotted currentColor" data-gap="501-3">60</span> and that <span style="border-bottom:1px dotted currentColor" data-gap="501-4"><em>z</em></span> has last told <span style="border-bottom:1px dotted currentColor" data-gap="501-5"><em>y</em></span> that <span style="border-bottom:1px dotted currentColor" data-gap="501-6"><em>z</em></span> could get to <span style="border-bottom:1px dotted currentColor" data-gap="501-7"><em>x</em></span> with a cost of <span data-gap="501-8">[…]</span>. So in order to get to <span style="border-bottom:1px dotted currentColor" data-gap="501-9"><em>x</em></span><em>, y</em> would now route through <em>z</em>, fully expecting that <span style="border-bottom:1px dotted currentColor" data-gap="501-10"><em>z</em></span> will be able to get to <span style="border-bottom:1px dotted currentColor" data-gap="501-11"><em>x</em></span> with a cost of <span data-gap="501-12">[…]</span>. As of <span data-gap="501-13">[…]</span> we have a <strong>routing loop</strong>—in order to get to <span style="border-bottom:1px dotted currentColor" data-gap="501-14"><em>x</em></span><em>,</em> <span style="border-bottom:1px dotted currentColor" data-gap="501-15"><em>y</em></span> routes through <em>z</em>, and <em>z</em> routes through <span style="border-bottom:1px dotted currentColor" data-gap="501-16"><em>y</em></span>. A routing loop is like a black hole—a packet destined for <span style="border-bottom:1px dotted currentColor" data-gap="501-17"><em>x</em></span> arriving at <span data-gap="501-18">[…]</span> or <span data-gap="501-19">[…]</span> as of <span data-gap="501-20">[…]</span> will bounce back and forth between these two nodes forever (or until the forwarding tables are changed).

<a id="b80"></a>

<strong>2.</strong> Since node <span style="border-bottom:1px dotted currentColor" data-gap="501-21"><em>y</em></span> has computed a new minimum cost to <span style="border-bottom:1px dotted currentColor" data-gap="501-22"><em>x</em></span>, it informs <span style="border-bottom:1px dotted currentColor" data-gap="501-23"><em>z</em></span> of its new distance vector at time <span data-gap="501-24">[…]</span>.

<a id="b81"></a>

<strong>3.</strong> Sometime after <span data-gap="501-25">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="501-26"><em>z</em></span> receives <span style="border-bottom:1px dotted currentColor" data-gap="501-27"><em>y</em>’s</span> new distance vector, which indicates that <span style="border-bottom:1px dotted currentColor" data-gap="501-28"><em>y</em>’s</span> minimum cost to <em>x</em> is 6. <span style="border-bottom:1px dotted currentColor" data-gap="501-29"><em>z</em></span> knows it can get to <span style="border-bottom:1px dotted currentColor" data-gap="501-30"><em>y</em></span> with a cost of <span style="border-bottom:1px dotted currentColor" data-gap="501-31">1</span> and hence computes a new least cost to <span style="border-bottom:1px dotted currentColor" data-gap="501-32"><em>x</em></span> of <span data-gap="501-33">[…]</span>. Since <em>z</em>’s least cost to <span style="border-bottom:1px dotted currentColor" data-gap="501-34"><em>x</em></span> has increased, it then informs <span style="border-bottom:1px dotted currentColor" data-gap="501-35"><em>y</em></span> of its new distance vector at <span data-gap="501-36">[…]</span>.

<a id="b82"></a>

<strong>4.</strong> In a similar manner, after receiving <span style="border-bottom:1px dotted currentColor" data-gap="501-37"><em>z</em>’s</span> new distance vector, <em>y</em> determines <span data-gap="501-38">[…]</span> and sends <span style="border-bottom:1px dotted currentColor" data-gap="501-39"><em>z</em></span> its distance vector. <span style="border-bottom:1px dotted currentColor" data-gap="501-40"><em>z</em></span> then determines <span data-gap="501-41">[…]</span> and sends <span style="border-bottom:1px dotted currentColor" data-gap="501-42"><em>y</em></span> its distance vector, and so on.

<a id="b83"></a>

How long will the process continue? You should convince yourself that the loop will persist for <span data-gap="501-43">[…]</span> iterations (message exchanges between <span data-gap="501-44">[…]</span> and <span data-gap="501-45">[…]</span>)—until <span data-gap="501-46">[…]</span> eventually computes the cost of its path via <span data-gap="501-47">[…]</span> to be greater than <span style="border-bottom:1px dotted currentColor" data-gap="501-48">50</span>. At this point, <span style="border-bottom:1px dotted currentColor" data-gap="501-49"><em>z</em></span> will (finally!) determine that its least-cost path to <span style="border-bottom:1px dotted currentColor" data-gap="501-50"><em>x</em></span> is via its direct connection to <span style="border-bottom:1px dotted currentColor" data-gap="501-51"><em>x</em></span>. <span data-gap="501-52">[…]</span> will then route to <span style="border-bottom:1px dotted currentColor" data-gap="501-53"><em>x</em></span> via <span style="border-bottom:1px dotted currentColor" data-gap="501-54"><em>z</em></span>. The result of the bad news about the increase in link cost has indeed traveled slowly! What would have happened if the link cost <span data-gap="501-55">[…]</span>(<span data-gap="501-56">[…]</span><em>,</em> <span style="border-bottom:1px dotted currentColor" data-gap="501-57"><em>x</em></span>) had changed from <span data-gap="502-1">[…]</span> to <span data-gap="502-2">[…]</span> and the cost <span data-gap="502-3">[…]</span>(<span data-gap="502-4">[…]</span><em>,</em> <span data-gap="502-5">[…]</span>) had been <span data-gap="502-6">[…]</span>? Because of such scenarios, the problem we have seen is sometimes referred to as the count-to-infinity problem.

> [中文第 8 版第 277 页](../../references/net.pdf#page=277)　（仅供参校）第 8 版图 5-7 的例子给出 y 与 z 间的 44 次迭代，直至 z 算出经 y 的开销大于直连开销 50，随后 y 改经 z 前往 x。

<a id="b84"></a>

### Distance-Vector Algorithm: Adding Poisoned Reverse

<a id="b85"></a>

The specific looping scenario just described can be avoided using a technique known as <em>poisoned reverse.</em> The idea is simple—if <span data-gap="502-7">[…]</span> routes through <span data-gap="502-8">[…]</span> to get to destination <span data-gap="502-9">[…]</span>, then <span data-gap="502-10">[…]</span> will advertise to <span data-gap="502-11">[…]</span> that its distance to <span data-gap="502-12">[…]</span> is infinity, that is, <span data-gap="502-13">[…]</span> will advertise to <span data-gap="502-14">[…]</span> that <span data-gap="502-15">[…]</span> (even though <span data-gap="502-16">[…]</span> knows <span data-gap="502-17">[…]</span> in truth). <span data-gap="502-18">[…]</span> will continue telling this little white lie to <span data-gap="502-19">[…]</span> as long as it routes to <span data-gap="502-20">[…]</span> via <span data-gap="502-21">[…]</span>. Since <span data-gap="502-22">[…]</span> believes that <span data-gap="502-23">[…]</span> has no path to <span data-gap="502-24">[…]</span><em>,</em> <span data-gap="502-25">[…]</span> will never attempt to route to <span data-gap="502-26">[…]</span> via <span data-gap="502-27">[…]</span>, as long as <span data-gap="502-28">[…]</span> continues to route to <span data-gap="502-29">[…]</span> via <span data-gap="502-30">[…]</span> (and lies about doing so).

> [中文第 8 版第 277 页](../../references/net.pdf#page=277)　（仅供参校）第 8 版以 z 经 y 去往 x 为例，z 虽然知道实际开销为 5，却向 y 通告到 x 的距离为 ∞，从而避免 y 反过来选 z 为下一跳。

<a id="b86"></a>

Let’s now see how poisoned reverse solves the particular looping problem we encountered before in [Figure 5.5(b)](net-5-2.md#b35). As a result of the poisoned reverse, <span data-gap="502-31">[…]</span> distance table indicates <span data-gap="502-32">[…]</span>. When the cost of the (<span style="border-bottom:1px dotted currentColor" data-gap="502-33"><em>x</em></span>, <span style="border-bottom:1px dotted currentColor" data-gap="502-34"><em>y</em></span>) link changes from <span style="border-bottom:1px dotted currentColor" data-gap="502-35">4</span> to <span style="border-bottom:1px dotted currentColor" data-gap="502-36">60</span> at time <span data-gap="502-37">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="502-38"><em>y</em></span> updates its table and continues to route directly to <span style="border-bottom:1px dotted currentColor" data-gap="502-39"><em>x</em></span>, albeit at a higher cost of <span style="border-bottom:1px dotted currentColor" data-gap="502-40">60</span>, and informs <span style="border-bottom:1px dotted currentColor" data-gap="502-41"><em>z</em></span> of its new cost to <span style="border-bottom:1px dotted currentColor" data-gap="502-42"><em>x</em></span>, that is, <span data-gap="502-43">[…]</span>. After receiving the update at <span data-gap="502-44">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="502-45"><em>z</em></span> immediately shifts its route to <span style="border-bottom:1px dotted currentColor" data-gap="502-46"><em>x</em></span> to be via the direct (<span style="border-bottom:1px dotted currentColor" data-gap="502-47"><em>z</em></span><em>,</em> <span style="border-bottom:1px dotted currentColor" data-gap="502-48"><em>x</em></span>) link at a cost of <span style="border-bottom:1px dotted currentColor" data-gap="502-49">50</span>. Since this is a new least-cost path to <span style="border-bottom:1px dotted currentColor" data-gap="502-50"><em>x</em></span>, and since the path no longer passes through <span style="border-bottom:1px dotted currentColor" data-gap="502-51"><em>y</em></span><em>,</em> <span style="border-bottom:1px dotted currentColor" data-gap="502-52"><em>z</em></span> now informs <span style="border-bottom:1px dotted currentColor" data-gap="502-53"><em>y</em></span> that <span data-gap="502-54">[…]</span> at <span data-gap="502-55">[…]</span>. After receiving the update from <span data-gap="502-56">[…]</span><em>,</em> <span data-gap="502-57">[…]</span> updates its distance table with <span data-gap="502-58">[…]</span>. Also, since <span data-gap="502-59">[…]</span> is now on <span data-gap="502-60">[…]</span> least-cost path to <span data-gap="502-61">[…]</span>, <span data-gap="502-62">[…]</span> poisons the reverse path from <span data-gap="502-63">[…]</span> to <span data-gap="502-64">[…]</span> by informing <span data-gap="502-65">[…]</span> at time <span data-gap="502-66">[…]</span> that <span data-gap="502-67">[…]</span> (even though <em>y</em> knows that <span data-gap="502-68">[…]</span> in truth).

> [中文第 8 版第 277 页](../../references/net.pdf#page=277)　（仅供参校）第 8 版此处引用图 5-7(b)，例中 y 先通告 60，z 改走开销为 50 的直连链路，y 再更新为 51。本版正文写图 5.5(b)，但本版对应链路开销变化的图是图 5.7。

<a id="b87"></a>

Does poisoned reverse solve the general count-to-infinity problem? It does not. You should convince yourself that loops involving three or more nodes (rather than simply two immediately neighboring nodes) will not be detected by the poisoned reverse technique.

<a id="b88"></a>

### A Comparison of LS and DV Routing Algorithms

<a id="b89"></a>

The DV and LS algorithms take complementary approaches toward computing routing. In the DV algorithm, each node talks to <em>only</em> its directly connected neighbors, but it provides its neighbors with least-cost estimates from itself to <em>all</em> the nodes (that it knows about) in the network. The LS algorithm requires global information. Consequently, when implemented in each and every router, for example, as in [Figures 4.2](net-4-1.md#b10) and 5.1, each node would need to communicate with <em>all</em> other nodes (via broadcast), but it tells them <em>only</em> the costs of its directly connected links. Let’s conclude our study of LS and DV algorithms with a quick comparison of some of their attributes. Recall that <span style="border-bottom:1px dotted currentColor" data-gap="503-1"><em>N</em></span> is the set of nodes (routers) and <span style="border-bottom:1px dotted currentColor" data-gap="503-2"><em>E</em></span> is the set of edges (links).

<a id="b90"></a>

- <em>Message complexity.</em> We have seen that LS requires each node to know the cost of each link in the network. This requires <span data-gap="503-3">[…]</span> messages to be sent. Also, whenever a link cost changes, the new link cost must be sent to all nodes. The DV algorithm requires message exchanges between directly connected neighbors at each iteration. We have seen that the time needed for the algorithm to converge can depend on many factors. When link costs change, the DV algorithm will propagate the results of the changed link cost only if the new link cost results in a changed least-cost path for one of the nodes attached to that link.

> [中文第 8 版第 278 页](../../references/net.pdf#page=278)　（仅供参校）第 8 版用 O(|N| |E|) 表示链路状态算法的报文数量，用 O(|N|²) 表示这里采用的实现的计算复杂度。

<a id="b91"></a>

- <em>Speed of convergence.</em> We have seen that our implementation of LS is an <span data-gap="503-4">[…]</span> algorithm requiring O(|N| |E|)) messages. The DV algorithm can converge slowly and can have routing loops while the algorithm is converging. DV also suffers from the count-to-infinity problem.

<a id="b92"></a>

- <em>Robustness.</em> What can happen if a router fails, misbehaves, or is sabotaged? Under LS, a router could broadcast an incorrect cost for one of its attached links (but no others). A node could also corrupt or drop any packets it received as part of an LS broadcast. But an LS node is computing only its own forwarding tables; other nodes are performing similar calculations for themselves. This means route calculations are somewhat separated under LS, providing a degree of robustness. Under DV, a node can advertise incorrect least-cost paths to any or all destinations. (Indeed, in 1997, a malfunctioning router in a small ISP provided national backbone routers with erroneous routing information. This caused other routers to flood the malfunctioning router with traffic and caused large portions of the Internet to become disconnected for up to several hours \[Neumann 1997\].) More generally, we note that, at each iteration, a node’s calculation in DV is passed on to its neighbor and then indirectly to its neighbor’s neighbor on <span data-gap="504-1">[…]</span>

<a id="b93"></a>

In the end, neither algorithm is an obvious winner over the other; indeed, both algorithms are used in the Internet.
