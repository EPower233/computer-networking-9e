# 7.1 Introduction

原版第 680–683 页 · [中文](../zh/net-7-1.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-7-1.html)

参校 · 中文第 8 版第 367 页 · 7.1 概述

<a id="b0"></a>

[Figure 7.1](net-7-1.md#b2) shows the setting for our discussion of wireless and mobile networks. We’ll begin by keeping our discussion general enough to cover a wide range of networks, including <span style="border-bottom:1px dotted currentColor" data-gap="680-1">5G</span> cellular networks, WiFi local area networks (WLANs), and ad hoc networks including Bluetooth and IoT networks.

<a id="b2"></a>

![Figure 7.1 · Elements of a wireless network — The two access networks enter the core through their base stations. Core routers connect to servers, storage and an Internet gateway.](../../assets/net/drawings/fig-7-1-en.svg)

<a id="b1"></a>

[Figure 7.1](net-7-1.md#b2): Elements of a wireless network

<a id="b3"></a>

We can identify the following key common elements in a wireless network:

<a id="b4"></a>

- <em>Wireless access networks</em>. At the highest level, a wireless network has one or more wireless access networks. The <strong>wireless access network</strong> lies at the outermost “edge” of the entire network, connecting devices into a larger network via a wireless radio channel. An access network can be thought of as a type of local area network, as studied in [Chapter 6](net-6.md): it has limited geographic scope, is under the control of a single service provider, and primarily provides a link-layer service. In cellular networks, the wireless access network is known as the <strong>Radio Access Network (RAN)</strong>. In WiFi networks, the wireless access network is often referred to as a <strong>Wireless Local Area Network (WLAN).</strong>

<a id="b5"></a>

- <em>Wireless core network</em>. The <strong>wireless core network</strong> consists of servers, storage, routers, and (typically wired) links that lie between the devices in a provider’s access network and the external network. The core network may be geographically distributed, e.g., with some parts collocated with infrastructure in the access network and other parts located in distant data centers. The core network implements higher-level control-plane and management-plane services (e.g., for user and device identity, mobility, and access-security management) as well as data-plane services that forward datagrams from devices in the access network to the larger Internet, and <em>vice versa</em>. In cellular networks, there is a well-defined core network operated by the cellular network provider; we’ll study the <span style="border-bottom:1px dotted currentColor" data-gap="681-1">4G/5G</span> core network in [Section 7.4](net-7-4.md). Unlike <span style="border-bottom:1px dotted currentColor" data-gap="681-2">4G/5G</span>, there is no corresponding wireless core network for WiFi. Instead, an enterprise uses the same infrastructure for WLANs that it uses for its wired LANs. In this sense, an enterprise views WiFi as just another link-layer technology in its enterprise network.

> 中文第 8 版第 399 页　（仅供参校）第 8 版在蜂窝网络部分简述 5G 核心网，本版第 7.4 节专述 5G 核心网，WiFi 的接入与企业有线网共用基础设施。

<a id="b6"></a>

- <em>Wireless devices</em>. A wireless device might be a smartphone, tablet, or laptop, or an IoT device such as a sensor or appliance. As in the case of wired networks, it is these devices that host and run applications. As shown in [Figure 7.1](net-7-1.md#b2), wireless devices attach to a wireless access network. We note that wireless devices may or may not be mobile—a topic we’ll return to in [Section 7.5](net-7-5.md).

<a id="b7"></a>

- <em>Base station</em>. The base station is arguably the most important and most unique part of a wireless network, as it has no counterpart in a wired network. A base station is responsible for sending and receiving packets to and from the wireless user devices that are associated with that base station. That is all wireless devices that send packets into the Internet and receive <span style="border-bottom:1px dotted currentColor" data-gap="682-1">packets from it do so through the base station with which they are associated.</span>

<a id="b8"></a>

In <span style="border-bottom:1px dotted currentColor" data-gap="682-2">5G</span> networks, the base station is known as a <strong>gNodeB</strong>, abbreviated <strong>gNB</strong>, which stands for “Next Generation Node B” in the <span style="border-bottom:1px dotted currentColor" data-gap="682-3">5G</span> standards. In <span style="border-bottom:1px dotted currentColor" data-gap="682-4">4G</span> networks, the base station is referred to as an <strong>eNodeB</strong>, which stands for “evolved Node B,” abbreviated <strong>eNB</strong>. These are possibly the least intuitive, least self-explanatory, and most impenetrable acronyms in all of networking! For that reason, and always preferring to use descriptive language rather than jargon, we’ll refer to base stations in <span style="border-bottom:1px dotted currentColor" data-gap="682-5">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="682-6">5G</span> networks simply as “base stations.” However, if you’re going to dig into the technical standards, keep in mind that “eNB” and “gNB” are <span style="border-bottom:1px dotted currentColor" data-gap="682-7">3GPP</span> terminology for “base station” in a <span style="border-bottom:1px dotted currentColor" data-gap="682-8">4G</span> or <span style="border-bottom:1px dotted currentColor" data-gap="682-9">5G</span> network, respectively. In WiFi networks, a base station is referred to as an <strong>Access Point (AP)</strong>. Since that terminology is more descriptive and in common use, we’ll also occasionally refer to WiFi base stations as APs.

<a id="b9"></a>

Devices associated with a base station are often referred to as operating in <strong>infrastructure mode</strong>, since traditional network services (e.g., address assignment, identity and access privileges, and routing) are provided by the network infrastructure to which a device is connected via the base station. In <strong>ad hoc networks</strong>, wireless devices have no such infrastructure with which to connect. In the absence of such infrastructure, the devices themselves must self-organize and provide for services such as routing, address assignment, DNS-like name translation, and more. WiFi networks can operate in either infrastructure or ad hoc mode, but we’ll assume throughout this chapter that WiFi networks have a base station, i.e., operate in infrastructure mode. Bluetooth networks, which we’ll study in [Section 7.6](net-7-6.md), are an example of purely ad hoc networks. \[Mohapatra 2004\] provides a detailed study of ad hoc networks.

<a id="b10"></a>

When a mobile device moves beyond the range of one base station and into the range of another, it will change its point of attachment into the larger network, i.e., change the base station with which it is associated—a process referred to as <strong>handoff</strong> or <strong>handover</strong>. Such mobility raises many challenging questions. If a wireless device can move, how does one find the mobile device’s current location in the network so that data can be forwarded to that mobile device? How is addressing performed, given that a device can be in one of many possible locations? If the device moves during a TCP connection or voice/video call, how are datagrams forwarded so that the connection continues uninterrupted? We’ll look at the answer to these and many other mobility-related questions in [Section 7.5](net-7-5.md).

<a id="b11"></a>

Let’s now dive deeper into our study of wireless networks, bottom-up and beginning at the network edge, with a study of wireless radio channels.
