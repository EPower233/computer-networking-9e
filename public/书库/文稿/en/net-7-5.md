# 7.5 Mobility

原版第 772–783 页 · [中文](../zh/net-7-5.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-7-5.html)

参校 · 中文第 8 版第 399 页 · 7.5 移动性管理原理

<a id="b0"></a>

Having covered the characteristics of wireless links and the physical layer of wireless networks in [Section 7.2](net-7-2.md), wireless access networks in [Section 7.3](net-7-3.md) and wireless core networks in [Section 7.4](net-7-4.md), let’s now turn our attention to one of the most unique and interesting aspects of wireless networks—the need to support device <em>mobility</em>. Indeed, this topic is <em>so</em> important that we are devoting an entire section to the topic! We’ll begin in [Section 7.5.1](net-7-5.md#b1) by discussing the challenges introduced by the need to support mobile devices and the principles and broad approaches towards doing so. While WiFi naturally supports mobility in the vicinity of an access point, we’ll see that WiFi ([Section 7.5.2](net-7-5.md#b18)) only provides limited support for mobility among nearby WiFi WLANs. By contrast, cellular networks have had mobility “baked in” as a first-class, “must-have” service since their earliest days due to their roots in the mobile telephony world. We’ll cover the extensive support for mobility in <span style="border-bottom:1px dotted currentColor" data-gap="772-1">5G</span> networks in [Section 7.5.3](net-7-5.md#b24). In [Section 7.5.4](net-7-5.md#b36), we’ll wrap our discussion of mobility with observations about past IETF efforts for supporting network-layer mobility within and among non-cellular IP networks, and possibly why such mobile Internet service has not been deployed to date.

<a id="b1"></a>

## 7.5.1 Mobility Principles

<a id="b2"></a>

### What is “mobility”?

<a id="b3"></a>

Let’s begin our discussion of device mobility by carefully considering what we mean by “mobility” in the first place. Suppose a device is “on” and communicating as it moves, and let’s consider how “far” such a device can move <em>while communicating without interruption</em> (e.g., maintaining ongoing TCP connections and not needing to explicitly join any new networks). Drawing on the distinction made between inter-domain and intra-domain routing, we can identify three distinct mobility scenarios, depending on whether or not a device is able to move without interrupting ongoing communication within and among access networks (e.g., <span style="border-bottom:1px dotted currentColor" data-gap="773-1">802.11</span> WLANs or <span style="border-bottom:1px dotted currentColor" data-gap="773-2">5G</span> RANs) with a single provider’s network, and within and among the multiple provider networks

<a id="b4"></a>

- <em>Mobility only within a single access network</em>. At one end of the spectrum, scenario (a) in [Figure 7.43](net-7-5.md#b8), a mobile device maintains its communication connectivity only while attached to a given access network. In this scenario, a device must disconnect from the base station in one access network, and then connect to a new base station in another access network, as it moves between access networks. For example, a student might disconnect from a wireless classroom network and power down their laptop or smartphone, head to the dining commons and connect to the wireless access network there while eating, and then disconnect and power down from the dining commons network, walk to the library, and connect to the library’s wireless network while studying. In this case, the device serially associates with (joins), and later disassociates from (leaves), each wireless access network encountered. This case of limited device mobility can be completely handled using the networking mechanisms we’ve already studied in [Sections 7.3](net-7-3.md) and [7.4](net-7-4.md).

<a id="b5"></a>

- <em>Mobility among access networks within a single provider network</em>. Our interest in device mobility really starts with case (b), where a device moves among multiple access networks within a provider’s network while continuing to send and receive IP datagrams, and while maintaining higher-level (e.g., TCP) connections. Here, the network will need to provide <strong>handover</strong>—a transfer of responsibility for forwarding datagrams to/from one base station to another as the device moves among WLANs or RANs. When handover occurs within access networks belonging to a single network provider, that single provider’s network orchestrates handover on its own.

<a id="b6"></a>

- <em>Mobility among multiple network providers</em>. When a mobile device roams between multiple provider networks, as in scenario (c) in [Figure 7.43](net-7-5.md#b8), the providers must coordinate handover to ensure uninterrupted ongoing communication. This inter-provider handoff significantly complicates the process.

<a id="b8"></a>

|   | Limited mobility → High mobility |
| --- | --- |
| a. | <strong>Mobility only within a single access network.</strong> Device moves within an access network, but must disconnect and connect again when moving between access networks. |
| b. | <strong>Mobility among access networks within a single provider network.</strong> Device moves among <em>several access networks</em> in <em>single provider</em> network, while maintaining ongoing communication. |
| c. | <strong>Mobility among multiple network providers.</strong> Device moves among multiple provider networks, while maintaining ongoing communication. |

<a id="b7"></a>

[Figure 7.43](net-7-5.md#b8): Various degrees of mobility, as a device maintains connectivity

<a id="b9"></a>

As scenario (c) is more complex and occurs less often as cellular network providers increase their geographical footprints, we’ll focus our attention here on case (b). See [Chapter 7](net-7.md) in earlier editions of this book, available on our publisher’s and authors’ Web sites, for a discussion of scenario (c).

<a id="b10"></a>

### Mobility: challenges and approaches

<a id="b11"></a>

Any approach toward supporting device mobility among access networks within a single provider network (case (b) in [Figure 7.43](net-7-5.md#b8)) must consider three fundamental questions:

<a id="b12"></a>

- <em>Is device mobility supported only at the link layer, or is the network layer involved as well?</em> If mobility is supported only at the link layer, a device may be able to move among wireless <em>access</em> (link-layer) networks, but this may restrict a device’s mobility range while communicating without interruption to be within its current subnet (in the addressing sense of [Section 4.3](net-4-3.md)). This is because, with only link-layer mobility support, incoming datagrams from the larger Internet that are destined to the device will always be forwarded to this subnet for delivery to the device. As we will see in [Section 7.5.3](net-7-5.md#b24), this is the approach taken in enterprise WiFi networks.

> 校注　本段指向第 7.5.3 节。企业 WiFi 的移动性见第 7.5.2 节，下一段关于蜂窝网络的第 7.5.3 节引用正确。

> See also  [Section 7.5.2](net-7-5.md#b18) Mobility in enterprise WiFi networks

<a id="b13"></a>

On the other hand, if device mobility is supported across the provider’s entire network, network-layer (and/or higher-layer) support will be needed. For example, the core network will need to know the particular access network to which the mobile device is currently attached, so that incoming datagrams from the larger Internet can be forwarded to that subnet for delivery to the device. As we will see in [Section 7.5.3](net-7-5.md#b24), this is the approach taken in <span style="border-bottom:1px dotted currentColor" data-gap="775-1">5G</span> (and <span style="border-bottom:1px dotted currentColor" data-gap="775-2">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="775-3">3G</span>) cellular networks.

<a id="b14"></a>

- <em>Why is handover initiated, and who initiates handover?</em> When a device changes its point of attachment to the network from one base station to another, why is that change made in the first place? As we saw in [Section 7.2](net-7-2.md), as a device moves, the quality of the radio signal between itself and the base station (and hence packet throughput and latency) can change. A device might thus change access networks to improve its performance. However, the network itself may choose to move the device from one access network to another in order to <strong>load-balance</strong> devices among its access networks. The WiFi and <span style="border-bottom:1px dotted currentColor" data-gap="775-4">5G</span> standards do not specify specific algorithms to be used by a base station to determine whether or not to perform handover, or which target base station to choose. That decision is left up to network operators and remains an active area of research \[Haghrah 2023\].

<a id="b15"></a>

A wireless device will also typically measure the signal quality of all base stations within range and report that information back to the base station to which it is currently attached. We learned in [Section 7.3.5](net-7-3.md#b179) that in <span style="border-bottom:1px dotted currentColor" data-gap="776-1">5G</span> networks, a base station periodically broadcasts reference signal symbols and that a device periodically reports a <span style="border-bottom:1px dotted currentColor" data-gap="776-2">4-bit</span> channel quality indication (CQI) to the base station based on its measured reception of these reference signals. WiFi devices measure the strength of the signal received from various APs and return a <strong>Received Signal Strength Indicator</strong> for each of these APs. These measured and reported values can then be used to decide whether a device should be handed over to a different base station. A device or network could also predict future device mobility and radio signal strength (e.g., using machine learning) and proactively perform handover, rather than relying just on current measurements. The decision to perform a handover may be initiated and controlled primarily by the device, or by the control plane in the network’s base stations.

<a id="b16"></a>

- <em>How is handoff accomplished?</em> When a device that is associated with one base station is handed off to another base station, two important tasks must be accomplished. First, device state (e.g., the authenticated status of the device, the device’s allowed services) within the WLAN or RAN control plane in one base station must be transferred to the neighboring base station. Without this transfer, a device would have to disassociate from the old base station, and associate with the new base station. Secondly, to ensure the uninterrupted bi-directional flow of datagrams to and from the mobile device, forwarding tables in routers and switches must be modified to redirect datagrams to and from the device when there is a new point of attachment to the network.

<a id="b17"></a>

In the following two subsections, we’ll study how these mobility considerations are addressed in institutional WiFi networks ([Section 7.5.3](net-7-5.md#b24)) and <span style="border-bottom:1px dotted currentColor" data-gap="776-3">5G</span> cellular networks ([Section 7.5.4](net-7-5.md#b36)).

> 校注　原页将 WiFi 与蜂窝网络的移动性分别指向第 7.5.3 节与第 7.5.4 节。本版对应的是第 7.5.2 节和第 7.5.3 节。

> See also  [Section 7.5.2](net-7-5.md#b18) Mobility in WiFi networks · [Section 7.5.3](net-7-5.md#b24) Mobility in 5G networks

<a id="b18"></a>

## 7.5.2 Mobility in a WiFi network

<a id="b19"></a>

The <span style="border-bottom:1px dotted currentColor" data-gap="777-1">IEEE 802.11</span> WiFi standard adopts a decidedly link-layer-only approach towards mobility, perhaps not surprising because <span style="border-bottom:1px dotted currentColor" data-gap="777-2">802.11</span> is a link-layer standard. Consequently, WiFi mobility is supported only among access points that are within the same subnet (in the addressing sense of [Section 4.3](net-4-3.md)).

<a id="b20"></a>

We learned in [Section 7.3.2](net-7-3.md#b46) ([Figure 7.22](net-7-3.md#b59)) that the traditional WiFi network, known as the Basic Service Set (BSS), contains a single AP and one or more attached wireless devices. [Figure 7.44](net-7-5.md#b22) shows the concept of an Extended Service Set (ESS), which consists of multiple BSSs (e.g., <span style="border-bottom:1px dotted currentColor" data-gap="777-3">BSS<sub>2</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="777-4">BSS<sub>3</sub></span>) and their set of access points (e.g., <span style="border-bottom:1px dotted currentColor" data-gap="777-5">AP<sub>2</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="777-6">AP<sub>3</sub></span> in [Figure 7.44](net-7-5.md#b22)). Assuming that each AP in the ESS uses the same SSID, an <em>ESS appears logically to be just a single WLAN</em> from both the device point of view and from the network-layer point of view, since the devices and APs in the ESS are in the same layer-<span style="border-bottom:1px dotted currentColor" data-gap="777-7">3</span> subnet. Indeed, a device that moves between <span style="border-bottom:1px dotted currentColor" data-gap="777-8">BSS<sub>2</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="777-9">BSS<sub>3</sub></span> in [Figure 7.44](net-7-5.md#b22) is not even mobile from a network-layer point of view, since it never leaves its subnet! The IEEE 802.11 standard introduced Fast Basic Service Set Transition (FT) to accelerate the <span style="border-bottom:1px dotted currentColor" data-gap="777-10">802.11</span> authentication when a device moves between APs in an ESS, and to allow APs to suggest alternative APs to which a device may wish to attach within the ESS.

> 中文第 8 版第 385 页　（仅供参校）第 8 版用 H1 从 BSS1 移到 BSS2 说明跨接入点切换时保持 IP 地址的条件，即设备仍在同一 IP 子网内。本版采用图 7.44 的扩展服务集示例，应按本版图中的编号阅读。

<a id="b22"></a>

![Figure 7.44 · WiFi: handover within the ESS — BSS 2 and BSS 3 share one ESS via switch S2. A device moves from AP2 toward AP3. AP1 reaches router R1 through a different switch S1.](../../assets/net/drawings/fig-7-44-en.svg)

<a id="b21"></a>

[Figure 7.44](net-7-5.md#b22): WiFi: handover within the ESS

<a id="b23"></a>

In addition to these <span style="border-bottom:1px dotted currentColor" data-gap="778-1">802.11</span> standard capabilities, large WiFi equipment vendors provide proprietary solutions that provide support for mobility, e.g., to manage device handover between two APs in an ESS \[Cisco 802.11r 2016\].

<a id="b24"></a>

## 7.5.3 Mobility in a 5G network

<a id="b25"></a>

While <span style="border-bottom:1px dotted currentColor" data-gap="778-2">802.11</span> mobility occurs exclusively at the link layer, mobility in a cellular <span style="border-bottom:1px dotted currentColor" data-gap="778-3">5G</span> network is a <em>network-wide</em> undertaking, involving both RANs <em>and</em> the <span style="border-bottom:1px dotted currentColor" data-gap="778-4">5G</span> Core network. <span style="border-bottom:1px dotted currentColor" data-gap="778-5">5G’s</span> extensive support for device mobility undoubtedly reflects its roots in the mobile cellular telephony world. The earliest generations of cellular networks provided call handover with uninterrupted voice service as a user ranged from cell to cell across a provider’s network, as well as from one provider’s network to another. With mobility “baked in” to the earliest cellular network architectures, the addition of mobile data services followed quite naturally in later generation cellular networks.

<a id="b26"></a>

In this subsection, we’ll focus on the handover process in <span style="border-bottom:1px dotted currentColor" data-gap="778-6">5G</span> networks. As we’ll see, handover is carefully orchestrated within the RAN and <span style="border-bottom:1px dotted currentColor" data-gap="778-7">5G</span> Core control planes, and also involves the reconfiguration of the device’s RAN and <span style="border-bottom:1px dotted currentColor" data-gap="778-8">5G</span> Core data planes, making it a truly network-wide activity.

<a id="b27"></a>

### 5G Handover

<a id="b28"></a>

Let’s consider an active <span style="border-bottom:1px dotted currentColor" data-gap="778-9">5G</span> device that is currently associated with a base station in one RAN (the “source” base station for the handover) that will be handed over to a second base station (the “target” base station) in another RAN. Let’s suppose that the device is “active” in the sense that it has an on-going TCP connection with a remote host in the larger Internet and an active data-plane connection via a tunnel to/from its User Plane Function in the Core (see [Section 7.4.2](net-7-4.md#b18)). After handover, the device will be associated with the target base station, the source base station will have released the device state it had been maintaining, the data-plane tunnel to and from the device will now end in the second RAN (assuming for simplicity that the other tunnel endpoint remains at the same User Plane Function), and all device states in the <span style="border-bottom:1px dotted currentColor" data-gap="779-1">5G</span> Core will reflect the fact that the device is now located in the newly-joined base station. So many changes that will need to be made! [Figure 7.45](net-7-5.md#b30), adapted from Figures 4.9.1.2.2-1 in \[3GPP TS 23.502 2024\] and 9.2.3.2.1-1 in \[3GPP TS 38.300 2024\], illustrates the handover process. <span style="border-bottom:1px dotted currentColor" data-gap="779-2">5G</span> handover begins in the RANs, and then completes in the Core. Most of the handover interactions shown in [Figure 7.45](net-7-5.md#b30) are in the control plane, but the data-plane tunnel between the User Plane Function and the base station to which the user is associated will also change during the process. We can identify three distinct phases in <span style="border-bottom:1px dotted currentColor" data-gap="779-3">5G</span> handover:

<a id="b30"></a>

![Figure 7.45 · Device handover: RAN and Core actions — Device data initially travels through the source base station. During handover the target buffers data from the source. After the path switch and end marker, data travels through the target.](../../assets/net/drawings/fig-7-45-en.svg)

<a id="b29"></a>

[Figure 7.45](net-7-5.md#b30): Device handover: RAN and Core actions

<a id="b31"></a>

- <em>Making the handover decision</em>. Handover begins in the RAN, with the device measuring the quality of the radio channels of the base stations that it can hear, and then reporting these measurements to the source base station. If a handover is deemed desirable by the source base station, it sends a handover request message to the target base station, which then decides whether or not to accept the handover and returns its decision (in the case of the example in [Figure 7.45](net-7-5.md#b30), a positive acknowledgment) to the source base station.

<a id="b32"></a>

- <em>Transferring the device between base stations</em>. The source base station, target base station and the device then work together to transfer the device’s RAN connection from the source base station to the target base station. This process begins with the source base station sending two messages: a reconfiguration message to the device and a transfer status message to the target base station that transfers device state to the target base station. The device and the target base station can then set up a new RAN connection. The process completes when the device sends a reconfiguration complete message to the target base station and the target and source base stations perform a final handshake. Note that the endpoint of the tunnel between the base station and the User Plane Function remains unchanged during this process. However, rather than delivering datagrams to the device over the source RAN, the source base station instead begins forwarding datagrams addressed to the device to the target base station. The target base station will buffer these datagrams for later delivery to the device, ensuring that no incoming datagrams destined for the device are lost in the handover process.

<a id="b33"></a>

- <em>Updating device state and UPF tunnel in the Core</em>. Handover activity now shifts to the Core. The target base station, which is now fully in charge of the device’s RAN connection, signals to the Session Management Function (SMF) via the AMF that it is the new base station for the device being handed over. The SMF then signals to the User Plane Function to change the device’s tunnel to be terminated at the target base station. The User Plane Function then sends a data-end marker to the source base station, which then knows that the device tunnel endpoint has been switched and informs the target base station. At this point, the target base station can deliver to the device any buffered datagrams forwarded to it from the source base station during handover. Additionally, datagrams will now flow directly from the device’s User Plane Function to the target base station. Following some cleanup handshaking, the handover process is now complete!

<a id="b34"></a>

While our description above might seem rather complicated, it actually only considers the simplest of handover scenarios! One common scenario not covered above is the case in which a device has powered off its radio to conserve power. Recall from [Section 7.3](net-7-3.md) that after periods of inactivity, there are sleep periods that are even longer than the DRX sleep cycles we encountered in [Figure 7.38](net-7-3.md#b222). During these periods of long sleep, a device will first enter the Idle state and then the Inactive state. In the Idle state, a device must take additional steps to re-establish its active presence in the RAN before it can send or receive user data. In the Inactive state, additional handover steps must be taken in both the RAN and in the Core. In particular, if a device moves among base stations while Idle or Inactive, the <span style="border-bottom:1px dotted currentColor" data-gap="781-1">5G</span> Core may not even know the RAN in which the device is located. <strong>Tracking area update</strong> procedures can be used so that the Core knows the general area where the device is located. <strong>Paging</strong> procedures can then be used by the Core to pinpoint the device’s RAN. These topics are beyond the scope of our discussion here; see \[Alsaeedy 2019\] for a discussion.

<a id="b35"></a>

A more complex handover also occurs when a device is handed over from the RAN in one provider’s mobile cellular network to the RAN in another provider’s network. In this case, the cellular provider to which the device is attached changes and inter-provider signaling is needed; see \[3GPP TS 138.300 2024\] for details.

<a id="b36"></a>

## 7.5.4 Internet Mobility

<a id="b37"></a>

Today’s traditional (non-cellular) Internet does not have any widely deployed infrastructure that provides the type of services for “on the go” mobile users that we encountered for <span style="border-bottom:1px dotted currentColor" data-gap="782-1">5G</span> cellular networks. This, however, is not due to the lack of technical solutions for providing such services! Indeed, a Mobile IP architecture and protocols \[RFC 5944\] were standardized in Internet RFCs more than 25 years ago. Interested readers can consult earlier editions of our book and \[Perkins 1998\] for an in-depth treatment of Mobile IP. And research has continued on new, more secure and more generalized Internet mobility solutions \[Venkataramani 2014\].

<a id="b38"></a>

Given Mobile IP’s technical solutions, it has perhaps been the lack of motivating business and use cases \[Arkko 2012\] and the timely, first-mover development and deployment of alternative mobility solutions in cellular networks that blunted the deployment of Mobile IP. Recall that 25 years ago, <span data-gap="782-2">[…]</span> cellular networks had already provided a solution for mobile voice services (the “killer app” for mobile users) as well as the beginnings of global mobile data services. Behind these services was a paid subscription model with a home network provider, and inter-provider business agreements and payments that allowed users to roam from their home networks to visited networks. The traditional Internet lacks such a business infrastructure in support of roaming.

> 中文第 8 版第 409 页　（仅供参校）第 8 版第 7.6.2 节单列移动 IP，写作时称相关协议已标准化 20 多年。本版将其并入移动性讨论，时间表述已更新，不应沿用旧版年数。

<a id="b39"></a>

Today, mobile Internet connectivity is provided via a dual technology solution—mobile services via cellular networks when we are truly mobile and “on the go” (i.e., the center and rightmost side of the mobility spectrum in [Figure 7.44](net-7-5.md#b22)) and Internet services via <span style="border-bottom:1px dotted currentColor" data-gap="782-3">802.11</span> networks or wireline networks when we are stationary or moving locally (i.e., the center and leftmost side of the mobility spectrum in [Figure 7.44](net-7-5.md#b22)). Perhaps this dual-technology solution that we’ve now had in place for <span data-gap="783-1">[…]</span>

> 校注　本段两次将设备移动程度的范围指向图 7.44。对应的图是第 774 页的图 7.43，图 7.44 讲的是 WiFi 扩展服务集内的切换。

> See also  [Figure 7.43](net-7-5.md#b8) Degrees of mobility while a device stays connected

<a id="b40"></a>

The one indisputable fact however, is that 15 years ago there were approximately equal numbers of subscribers attached to the Internet via fixed (wired) broadband technologies and via wireless technologies. While both subscriber bases have grown since then, there are now <em>five times as many</em> Internet-connected wireless subscribers than wired subscribers. There’s a saying that customers “vote with their feet.” That may be a particularly apt description of the choices that highly mobile Internet users have made.
