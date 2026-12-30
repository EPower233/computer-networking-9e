# Programming Assignment: Routing

原版第 565–566 页 · [中文](../zh/net-5-extra-565-0.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-5-extra-565-0.html)

<a id="b0"></a>

In this programming assignment, you will be writing a “distributed” set of procedures that implements a distributed asynchronous distance-vector routing for the network shown below.

<a id="b2"></a>

![Four-node network — Nodes 0 and 2 are joined by a diagonal edge of cost 3.](../../assets/net/drawings/exercise-network.svg)

<a id="b1"></a>

You are to write the following routines that will “execute” asynchronously within the emulated environment provided for this assignment. For node <span style="border-bottom:1px dotted currentColor" data-gap="565-1">0</span>, you will write the routines:

<a id="b3"></a>

- <em>rtinit0()</em>. This routine will be called once at the beginning of the emulation. <em>rtinit0()</em> has no arguments. It should initialize your distance table in node <span style="border-bottom:1px dotted currentColor" data-gap="565-2">0</span> to reflect the direct costs of <span style="border-bottom:1px dotted currentColor" data-gap="565-3">1, 3</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="565-4">7</span> to nodes <span style="border-bottom:1px dotted currentColor" data-gap="565-5">1, 2,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="565-6">3</span>, respectively. In the figure above, all links are bidirectional and the costs in both directions are identical. After initializing the distance table and any other data structures needed by your node <span style="border-bottom:1px dotted currentColor" data-gap="565-7">0</span> routines, it should then send its directly connected neighbors (in this case, <span style="border-bottom:1px dotted currentColor" data-gap="565-8">1, 2</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="565-9">3</span>) the cost of its minimum-cost paths to all other network nodes. This minimum-cost information is sent to neighboring nodes in a routing update packet by calling the routine <em>tolayer2()</em>, as described in the full assignment. The format of the routing update packet is also described in the full assignment.

<a id="b4"></a>

- <em>rtupdate0(struct rtpkt \*rcvdpkt)</em>. This routine will be called when node <span style="border-bottom:1px dotted currentColor" data-gap="566-1">0</span> receives a routing packet that was sent to it by one of its directly connected neighbors. The parameter <em>\*rcvdpkt</em> is a pointer to the packet that was received. <em>rtupdate0()</em> is the “heart” of the distance-vector algorithm. The values it receives in a routing update packet from some other node <span style="border-bottom:1px dotted currentColor" data-gap="566-2">i</span> contain <em>i’</em>s current shortest-path costs to all other network nodes. <em>rtupdate0()</em> uses these received values to update its own distance table (as specified by the distance-vector algorithm). If its own minimum cost to another node changes as a result of the update, node <span style="border-bottom:1px dotted currentColor" data-gap="566-3">0</span> informs its directly connected neighbors of this change in minimum cost by sending them a routing <span style="border-bottom:1px dotted currentColor" data-gap="566-6">packet.</span>

<a id="b5"></a>

Similar routines are defined for nodes <span style="border-bottom:1px dotted currentColor" data-gap="566-4">1, 2</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="566-5">3</span>. Thus, you will write eight procedures in all: <em>rtinit0(), rtinit1(), rtinit2(), rtinit3(), rtupdate0(), rtupdate1(), rtupdate2()</em>, and <em>rtupdate3().</em> These routines will together implement a distributed, asynchronous computation of the distance tables for the topology and costs shown in the figure on the preceding page.

<a id="b6"></a>

You can find the full details of the programming assignment, as well as C code that you will need to create the simulated hardware/software environment, at http://www.pearsonhighered.com/cs-resource. A Java version of the assignment is also available.
