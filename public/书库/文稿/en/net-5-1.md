# 5.1 Introduction

原版第 481–483 页 · [中文](../zh/net-5-1.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-5-1.html)

参校 · 中文第 8 版第 266 页 · 5.1 概述

<a id="b0"></a>

> Introduction to the network layer control plane

<a id="b1"></a>

Let’s quickly set the context for our study of the network control plane by recalling [Figures 4.2](net-4-1.md#b10) and [4.3](net-4-1.md#b18). There, we saw that the forwarding table (in the case of destination-based forwarding) and the flow table (in the case of generalized forwarding) were the principal elements that linked the network layer’s data and control planes. We learned that these tables specify the local data-plane forwarding behavior of a router. We saw that in the case of generalized forwarding, the actions taken could include not only forwarding a packet to a router’s output port, but also dropping a packet, replicating a packet, and/or rewriting layer <span style="border-bottom:1px dotted currentColor" data-gap="481-1">2</span>, <span style="border-bottom:1px dotted currentColor" data-gap="481-2">3</span> or <span style="border-bottom:1px dotted currentColor" data-gap="481-3">4</span> packet-header fields.

> 中文第 8 版第 266 页　（仅供参校）第 8 版此处列出的可改写字段分别来自第 2、3、4 层的首部。

<a id="b2"></a>

In this chapter, we’ll study how those forwarding and flow tables are computed, maintained and installed. In our introduction to the network layer in [Section 4.1](net-4-1.md), we learned that there are two possible approaches for doing so.

<a id="b3"></a>

- <em>Per-router control</em>. [Figure 5.1](net-5-1.md#b6) illustrates the case where a routing algorithm runs in each and every router; both a forwarding and a routing function are contained within each router. Each router has a routing component that communicates with the routing components in other routers to compute the values for its forwarding table. This per-router control approach has been used in the Internet for decades. The OSPF and BGP protocols that we’ll study in [Sections 5.3](net-5-3.md) and [5.4](net-5-4.md) are based on this per-router approach to control.

<a id="b4"></a>

- <em>Logically centralized control</em>. [Figure 5.2](net-5-1.md#b8) illustrates the case in which a logically centralized controller computes and distributes the forwarding tables to be used by each and every router. As we saw in [Sections 4.4](net-4-4.md) and [4.5](net-4-5.md), the generalized match-plus-action abstraction allows the router to perform traditional IP forwarding as well as a rich set of other functions (load sharing, firewalling, and NAT) that had been previously implemented in separate middleboxes.

<a id="b6"></a>

![Figure 5.1 · Per-router control: Individual routing algorithm components interact in the control plane — Five routing components exchange information in the control plane and compute their own forwarding tables.](../../assets/net/drawings/fig-5-1-en.svg)

<a id="b5"></a>

[Figure 5.1](net-5-1.md#b6): Per-router control: Individual routing algorithm components interact in the control plane

<a id="b8"></a>

![Figure 5.2 · Logically centralized control: A distinct, typically remote, controller interacts with local control agents (CAs) — A logically centralized controller communicates separately with each local control agent. The agents do not communicate with one another.](../../assets/net/drawings/fig-5-2-en.svg)

<a id="b7"></a>

[Figure 5.2](net-5-1.md#b8): Logically centralized control: A distinct, typically remote, controller interacts with local control agents (CAs)

<a id="b9"></a>

The controller interacts with a control agent (CA) in each of the routers via a well-defined protocol to configure and manage that router’s flow table. Typically, the CA has minimum functionality; its job is to communicate with the controller, and to do as the controller commands. Unlike the routing algorithms in [Figure 5.1](net-5-1.md#b6), the CAs do not directly interact with each other nor do they actively take part in computing the forwarding table. This is a key distinction between per-router control and logically centralized control.

<a id="b10"></a>

By “logically centralized” control \[Levin 2012\] we mean that the routing control service is accessed as if it were a single central service point, even though the service is likely to be implemented via multiple servers for fault-tolerance, and performance scalability reasons. As we will see in [Section 5.5](net-5-5.md), SDN adopts this notion of a logically centralized controller—an approach that is finding increased use in production deployments. \[Cisco Trends 2020\] noted that SDN has seen wide adoption across data centers (<span data-gap="483-1">[…]</span>), WANs (<span data-gap="483-2">[…]</span>), and access networks (<span data-gap="483-3">[…]</span>) in 2020. In [Section 5.5](net-5-5.md), we’ll study Google’s ORION SDN \[Ferguson 2021\], which Google uses to control the networks within its data centers as well as the global WAN that interconnects these data centers.
