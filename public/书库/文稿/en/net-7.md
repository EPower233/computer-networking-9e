# Chapter 7 · Wireless and Mobile Networks

原版第 677–679 页 · [中文](../zh/net-7.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-7.html)

参校 · 中文第 8 版第 367 页 · 第 7 章　无线网络和移动网络

<a id="b0"></a>

![Aqueduct](../../assets/net/pdf859.jpg)

<a id="b1"></a>

The past <span data-gap="678-1">[…]</span> years have seen a breathtaking increase in the deployment and use of wireless and mobile networks. In 2008, the number of fixed (wired) broadband Internet subscribers was approximately the same as the number of broadband subscribers attached via wireless technologies. While both subscriber bases have grown since then, there are now (in 2025) <em>five times as many</em> Internet-connected wireless subscribers than wired subscribers. An estimated <span data-gap="678-2">[…]</span> percent of Web site traffic was directed to mobile versus fixed devices in 2025 \[Statista Mobile 2025\]. The many advantages of wireless access are evident to all—anywhere, anytime, untethered access to the global Internet via a highly portable lightweight device. Increasingly, devices such as gaming consoles, home appliances, security systems, watches, eyeglasses, cars, wearable clothing, and so much more are being wirelessly connected to the Internet. Indeed, some have posited that a profoundly important, fourth industrial revolution \[Schwab 2016\]—enabled by wireless networks and cyber-physical systems that integrate the physical and digital worlds—is now underway.

<a id="b2"></a>

The challenges posed by networking wireless and mobile devices are so different from traditional wired computer networks that an individual chapter devoted to the study of wireless and mobile networks (i.e., <em>this</em> chapter) is appropriate. In this chapter, we’ll cover both the principles and the practice of wireless and mobile networks. In [Section 7.1](net-7-1.md), we’ll begin by setting the “big picture” context.

<a id="b3"></a>

As a reader of this book, you know by now that we’re <em>huge</em> fans of a top-down approach. But <em>so</em> many aspects of wireless networking result from the complex, time-varying, capacity-limited, and shared nature of the physical wireless channel that an early mastery of radio channels is needed to appreciate practically any other aspect of wireless networking. Thus, we’ll begin our in-depth study of wireless and mobile networks <em>bottom-up</em>, where we’ll first learn about the properties of wireless radio channels in [Section 7.2](net-7-2.md). In [Section 7.3](net-7-3.md), we’ll then focus on the first-hop radio access network. Here, we’ll learn about techniques for sharing the radio channel, network discovery and device attachment, frame transmission scheduling, energy conservation, and more. In [Section 7.4](net-7-4.md), we’ll learn about the wireless network “core” that provides control-plane services such as identity and mobility management as well as data-plane connectivity to the larger Internet. Throughout [Sections 7.2](net-7-2.md)–[7.4](net-7-4.md), we’ll begin by identifying and studying fundamental principles that transcend any particular networking technology, and then illustrate these principles in practice in the context of WiFi and cellular networks. Our goal here is to separate out the <em>“why” and “how,”</em> from the <em>“what.”</em> There are many books and other documents that describe “what” is done in a particular wireless network architecture. Indeed, there are (rather dry) standards, many of them thousands of pages long, describing the “what” in great detail. [Sections 7.2](net-7-2.md)–[7.4](net-7-4.md) thus aim to provide a foundation to understand the “why”—<em>why</em> an architecture is structured a certain way, or <em>why</em> a protocol takes a particular approach to accomplish a task. This deeper understanding will also last far beyond the lifetime of any specific wireless technology, helping to future-proof your knowledge of wireless and mobile networks!

<a id="b4"></a>

Device mobility is such a unique feature of wireless networks that we’ll devote an entire section ([Section 7.5](net-7-5.md)) to this important topic. While we focus primarily on <span style="border-bottom:1px dotted currentColor" data-gap="679-1">5G</span> and WiFi networks throughout this chapter, there are other widely deployed wireless network architectures as well. In [Section 7.6](net-7-6.md), we’ll thus briefly cover Bluetooth, satellite, and IoT wireless networks. [Section 7.7](net-7-7.md) concludes this chapter. We’ll defer our discussion of security in wireless networks to the next chapter.
