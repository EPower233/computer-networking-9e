# 4.6 Summary

原版第 476 页 · [中文](../zh/net-4-6.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-4-6.html)

参校 · 中文第 8 版第 258 页 · 4.6 小结

<a id="b0"></a>

In this chapter, we’ve covered the <strong>data plane</strong> functions of the network layer—the <em>per-router</em> functions that determine how packets arriving on one of a router’s input links are forwarded to one of that router’s output links. We began by taking a detailed look at the internal operations of a router, studying input and output port functionality and destination-based forwarding, a router’s internal switching mechanism, packet queue management and more. We covered both traditional IP forwarding (where forwarding is based on a datagram’s destination address) and generalized forwarding (where forwarding and other functions may be performed using values in several different fields in the datagram’s header) and seen the versatility of the latter approach. We also studied the <span style="border-bottom:1px dotted currentColor" data-gap="476-1">IPv4</span> and <span style="border-bottom:1px dotted currentColor" data-gap="476-2">IPv6</span> protocols in detail, and Internet addressing, which we found to be much deeper, subtler, and more interesting than we might have expected. We completed our study of the network-layer data plane with a study of middleboxes, and a broad discussion of Internet architecture.

<a id="b1"></a>

With our newfound understanding of the network-layer’s data plane, we’re now ready to dive into the network layer’s control plane in [Chapter 5](net-5.md)!
