# Chapter 5 · The Network Layer: Control Plane

原版第 478–479 页 · [中文](../zh/net-5.md) · [目录](../目录.md)

[参校 · 中文第 8 版 · 第 5 章　网络层的控制平面](../../references/net.pdf#page=266)

<a id="b0"></a>

![Aqueduct](../../assets/net/pdf859.jpg)

<a id="b1"></a>

In this chapter, we’ll complete our journey through the network layer by covering the <strong>control-plane</strong> of the network layer—the <em>network-wide</em> logic that controls not only how a datagram is routed along an end-to-end path from the source host to the destination host, but also how network-layer components and services are configured and managed. In [Section 5.2](net-5-2.md), we’ll cover traditional routing algorithms for computing least cost paths in a graph; these algorithms are the basis for two widely deployed Internet routing protocols: OSPF and BGP, that we’ll cover in [Sections 5.3](net-5-3.md) and 5.4, respectively. As we’ll see, OSPF is a routing protocol that operates within a single ISP’s network. BGP is a routing protocol that serves to interconnect all of the networks in the Internet; BGP is thus often referred to as the “glue” that holds the Internet together. Traditionally, control-plane routing protocols have been implemented together with data-plane forwarding functions, monolithically, within a router. As we learned in the introduction to [Chapter 4](net-4.md), software-defined networking (SDN) makes a clear separation between the data and control planes, implementing control-plane functions in a separate “controller” service that is distinct, and remote, from the forwarding components of the routers it controls. We’ll cover SDN controllers in [Section 5.5](net-5-5.md).

<a id="b2"></a>

In [Sections 5.6](net-5-6.md) and 5.7, we’ll cover some of the nuts and bolts of managing an IP network: ICMP (the Internet Control Message Protocol) and SNMP (the Simple Network Management Protocol).
