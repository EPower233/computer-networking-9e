# 4.5 Architectural Principles of the Internet

原版第 472–475 页 · [中文](../zh/net-4-5.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-4-5.html)

参校 · 中文第 8 版第 257 页 · 4.5 实践原则 · 互联网架构原则

<a id="b0"></a>

Given the phenomenal success of the Internet, one might naturally wonder about the architectural principles that have guided the development of what is arguably the largest and most complex engineered system ever built by humankind. RFC 1958, entitled “Architectural Principles of the Internet,” suggests that these principles, if indeed they exist, are truly minimal:

<a id="b1"></a>

“Many members of the Internet community would argue that there is no architecture, but only a tradition, which was not written down for the first 25 years (or at least not by the IAB). However, in very general terms, the community believes that the goal is connectivity, the tool is the Internet Protocol, and the intelligence is end to end rather than hidden in the network.” \[RFC 1958\]

<a id="b2"></a>

So there we have it! The goal was to provide connectivity, there would be just one network-layer protocol (the celebrated IP protocol we have studied in this chapter), and “intelligence” (one might say the “complexity”) would be placed at the network edge, rather than in the network core. Let’s look these last two considerations in a bit more detail.

<a id="b3"></a>

## The IP Hourglass

<a id="b4"></a>

By now, we’re well acquainted with the five-layer Internet protocol stack that we first encountered in [Figure 1.24](net-1-5.md#b16). Another visualization of this stack, shown in [Figure 4.31](net-4-5.md#b6) and sometimes known as the “<strong>IP hourglass</strong>,” illustrates the “<strong>narrow waist</strong>” of the layered Internet architecture. While the Internet has many protocols in the physical, link, transport, and application layers, there is only <strong><em>one</em></strong> network layer protocol—the IP protocol. This is the one protocol that <strong><em>must</em></strong> be implemented by each and every of the billions of Internet-connected devices. This narrow waist has played a critical role in the phenomenal growth of the Internet. The relative simplicity of the IP protocol, and the fact that it is the <strong><em>only</em></strong> universal requirement for Internet connectivity has allowed a rich variety of networks—with very different underlying link-layer technologies, from Ethernet to WiFi to cellular to optical networks to become part of the Internet. \[Clark 1997\] notes that role of the narrow waist, which he refers to as a “spanning layer,” is to “… hide the detailed differences among these various \[underlying\] technologies and present a uniform service interface to the applications above.” For the IP layer in particular: “How does the IP spanning layer achieve its purpose? It defines a basic set of services, which were carefully designed so that they could be constructed from a wide range of underlying network technologies. Software, as a part of the Internet \[i.e., network\] layer, translates what each of these lower-layer technologies offers into the common service of the Internet layer.”

<a id="b6"></a>

![Figure 4.31 · The narrow-waisted Internet hourglass — IP at the waist connects many applications and transports to diverse link protocols and physical media.](../../assets/net/drawings/fig-4-31-en.svg)

<a id="b5"></a>

[Figure 4.31](net-4-5.md#b6): The narrow-waisted Internet hourglass

<a id="b7"></a>

For a discussion the narrow waist, including examples beyond the Internet, see \[Beck 2019; Akhshabi 2011\]. We note here that as the Internet architecture enters mid-life (certainly, the Internet’s age of 40 to 50 years qualifies it for middle age!), one might observe that its “narrow waist” may indeed be widening a bit (as often happens in middle age!) via the rise of middleboxes.

<a id="b8"></a>

For a recent interesting recent perspective (and retrospective) on the Internet hourglass design, we recommending reading \[Davie 2024\].

<a id="b9"></a>

## The End-to-End Argument

<a id="b10"></a>

The third principle in RFC 1958— that “intelligence is end to end rather than hidden in the network”—speaks to the placement of functionality within the network. Here, we’ve seen that until the recent rise of middleboxes, most Internet functionality was indeed placed at the network’s edge. It’s worth noting that, in direct contrast with the <span style="border-bottom:1px dotted currentColor" data-gap="474-1">20th</span> century telephone network—which had “dumb” (non-programmable) endpoints and smart switches—the Internet has always had smart endpoints (programmable computers), enabling complex functionality to be placed at those endpoints. But a more principled argument for actually placing functionality at the endpoints was made in an extremely influential paper \[Saltzer 1984\] that articulated the “end-to-end argument.” It stated:

> 中文第 8 版第 258 页　（仅供参校）第 8 版以 20 世纪的电话网为例，比较电话网与因特网在端点和网络内部之间的功能分配。

<a id="b11"></a>

“ . . . there is a list of functions each of which might be implemented in any of several ways: by the communication subsystem, by its client, as a joint venture, or perhaps redundantly, each doing its own version. In reasoning about this choice, the requirements of the application provide the basis for a class of arguments, which go as follows:

<a id="b12"></a>

> The function in question can completely and correctly be implemented only with the knowledge and help of the application standing at the end points of the communication system. Therefore, providing that questioned function as a feature of the communication system itself is not possible. (Sometimes an incomplete version of the function provided by the communication system may be useful as a performance enhancement.)

<a id="b13"></a>

We call this line of reasoning against low-level function implementation the “end-to-end argument.”

<a id="b14"></a>

An example illustrating the end-to-end argument is that of reliable data transfer. Since packets can be lost within the network (e.g., even without buffer overflows, a router holding a queued packet could crash, or a portion of the network in which a packet is queued becomes detached due to link failures), the endpoints (in this case via the TCP protocol) <em>must</em> perform error control. As we will see in [Chapter 6](net-6.md), some link-layer protocols do indeed perform local error control, but this local error control alone is “incomplete” and not sufficient to provide end-to-end reliable data transfer. And so reliable data transfer must be implemented end to end.

<a id="b15"></a>

RFC 1958 deliberately includes only two references, both of which are “fundamental papers on the Internet architecture.” One of these is the end-to-end paper itself \[Saltzer 1984\]; the second paper \[Clark 1988\] discusses the design philosophy of the DARPA Internet Protocols. Both are interesting “must reads” for anyone interested in Internet architecture. Follow-ons to \[Clark 1988\] are \[Blumenthal 2001; Clark 2005\] which reconsider Internet architecture in light of the much more complex environment in which today’s Internet must now operate. Two thoughtful and thought-provoking books on Internet architecture are \[Clark 2018; Zave 2024\].
