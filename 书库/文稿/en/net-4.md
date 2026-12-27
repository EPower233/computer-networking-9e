# Chapter 4 · The Network Layer: Data Plane

原版第 389–391 页 · [中文](../zh/net-4.md) · [目录](../目录.md)

[参校 · 中文第 8 版 · 第 4 章　网络层的数据平面](../../references/net.pdf#page=217)

<a id="b0"></a>

![Aqueduct](../../assets/net/pdf859.jpg)

<a id="b1"></a>

We learned in the previous chapter that the transport layer provides various forms of process-to-process communication by relying on the network layer’s host-to-host communication service. We also learned that the transport layer does so without any knowledge about how the network layer actually implements this service. So perhaps you’re now wondering, what’s under the hood of the host-to-host communication service, what makes it tick?

<a id="b2"></a>

In this chapter and the next, we’ll learn exactly how the network layer can provide its host-to-host communication service. We’ll see that unlike the transport and application layers, <em>there is a piece of the network layer in each and every host and router in the network.</em> Because of this, network-layer protocols are among the most challenging (and therefore among the most interesting!) in the protocol stack.

<a id="b3"></a>

Since the network layer is arguably the most complex layer in the protocol stack, we’ll have a lot of ground to cover here. Indeed, there is so much to cover that we cover the network layer in two chapters. We’ll see that the network layer can be decomposed into two interacting parts, the <strong>data plane</strong> and the <strong>control plane</strong>. In [Chapter 4](net-4.md), we’ll first cover the data plane functions of the network layer—the <em>per-router</em> functions in the network layer that determine how a datagram (that is, a network-layer packet) arriving on one of a router’s input links is forwarded to one of that router’s output links. We’ll cover both traditional IP forwarding (where forwarding is based on a datagram’s destination address) and generalized forwarding (where forwarding and other functions may be performed using values in several different fields in the datagram’s header). We’ll study the IPv4 and IPv6 protocols and addressing in detail. In [Chapter 5](net-5.md), we’ll cover the control plane functions of the network layer—the <em>network-wide</em> logic that controls how a datagram is routed among routers along an end-to-end path from the source host to the destination host. We’ll cover routing algorithms, as well as routing protocols, such as OSPF and BGP, that are in widespread use in today’s Internet. Traditionally, these control-plane routing protocols and data-plane forwarding functions have been implemented together, monolithically, within a router. Software-defined networking (SDN) explicitly separates the data plane and control plane by implementing these control plane functions as a separate service, typically in a remote “controller.” We’ll also cover SDN controllers in [Chapter 5](net-5.md).

<a id="b4"></a>

This distinction between data-plane and control-plane functions in the network layer is an important concept to keep in mind as you learn about the network layer—it will help structure your thinking about the network layer and reflects a modern view of the network layer’s role in computer networking.
