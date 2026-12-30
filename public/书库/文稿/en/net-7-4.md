# 7.4 The Wireless Core Network

原版第 760–771 页 · [中文](../zh/net-7-4.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-7-4.html)

参校 · 中文第 8 版第 388 页 · 7.4 蜂窝网络

<a id="b0"></a>

Having learned about wireless access networks in [Section 7.3](net-7-3.md), we’ll now move from the wireless edge and into the wireless core. The <span style="border-bottom:1px dotted currentColor" data-gap="760-1">5G</span> Core provides higher-level control-plane and management-plane services (e.g., for managing user-device identity, access security, mobility, and more) as well as the data-plane services to forward datagrams between devices in the <span style="border-bottom:1px dotted currentColor" data-gap="760-2">5G</span> RAN and the larger Internet.

<a id="b1"></a>

In this section we’ll focus entirely on <span style="border-bottom:1px dotted currentColor" data-gap="760-3">5G</span> networks rather than covering both <span style="border-bottom:1px dotted currentColor" data-gap="760-4">5G</span> and WiFi networks. Indeed, there is no reason to discuss core control and management for WiFi networks here, since traditional IP networks use the same management and control-plane mechanisms for both wired Ethernet and WiFi. An enterprise views WiFi, or any wireless edge network, as just another link-layer technology in its network.

<a id="b2"></a>

One might wonder why the core network is such a central architectural component in mobile cellular networks, but not in traditional IP networks. The answer undoubtedly lies in <span style="border-bottom:1px dotted currentColor" data-gap="760-5">5G’s</span> roots in mobile cellular telephony. <span style="border-bottom:1px dotted currentColor" data-gap="760-6">1G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="760-7">2G</span> cellular networks were essentially telephone-only networks; <span style="border-bottom:1px dotted currentColor" data-gap="760-8">3G</span> networks were still primarily telephone networks, with packet data grafted on as an additional service. These early cellular networks supported services for managing user identity (e.g., via SIM cards); device mobility within a provider’s network; roaming among different provider networks; and accounting, billing, payment and settlement for services. There was no support for such services in the deployed Internet at the time. <span style="border-bottom:1px dotted currentColor" data-gap="760-9">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="760-10">5G</span> networks have now become “all IP” networks and have adopted many of the services pioneered in traditional IP networks. Nonetheless, native support for services such as identity, mobility, roaming and service billing—services implemented primarily in the <span style="border-bottom:1px dotted currentColor" data-gap="760-11">5G</span> Core—is not implemented in traditional Internet ISPs, and remains a significant difference between <span style="border-bottom:1px dotted currentColor" data-gap="760-12">4G/5G</span> networks and traditional IP networks today.

<a id="b3"></a>

In this section, we’ll provide an overview of the <span style="border-bottom:1px dotted currentColor" data-gap="761-1">5G</span> Core and its services in [Section 7.4.1](net-7-4.md#b4). We'll focus on the User Plane network function and the extensive use of tunneling in [Section 7.4.2](net-7-4.md#b18) and then cover user identity and its role in registration and session establishment in [Section 7.4.3](net-7-4.md#b26). Mobility is such an important topic that we’ll give this a separate treatment in [Section 7.5](net-7-5.md).

<a id="b4"></a>

## 7.4.1 The 5G Core and Network Functions

<a id="b5"></a>

[Figure 7.40](net-7-4.md#b7), adapted from \[3GPP 23.501 2024\], shows a number of the key <span style="border-bottom:1px dotted currentColor" data-gap="761-2">5G</span> <strong>Core</strong> components. The <span style="border-bottom:1px dotted currentColor" data-gap="761-3">5G</span> Core adopts a <strong>Service-Based Architecture</strong> (SBA), with architectural elements in the Core defined in terms of <strong>Network Functions (NFs)</strong> and the services they provide. Although the <span style="border-bottom:1px dotted currentColor" data-gap="761-4">5G</span> specifications do not specify <em>how</em> these functions are to be implemented, a service-based description would naturally map (as suggested by various figures in this chapter) onto microservices implemented in a logically centralized data center. This approach differs significantly from <span style="border-bottom:1px dotted currentColor" data-gap="761-5">4G</span> and earlier cellular network architectures that defined traditional network “entities” that interacted via protocols and were typically implemented by standalone single-function equipment (“boxes”). Perhaps reflecting this break from <span style="border-bottom:1px dotted currentColor" data-gap="761-6">4G</span>, <span style="border-bottom:1px dotted currentColor" data-gap="761-7">5G</span> service elements have completely new names and abbreviations than their <span style="border-bottom:1px dotted currentColor" data-gap="761-8">4G</span> counterparts, causing occasional headaches for students learning about cellular networks who can be overwhelmed by names and acronyms in the cellular network world.

> 中文第 8 版第 399 页　（仅供参校）第 8 版以 4G 核心网对照 5G 的网络功能划分，举例说明 4G 的移动性管理实体 MME 在 5G 中由 AMF 和 SMF 分担相关职责。

<a id="b7"></a>

![Figure 7.40 · 5G Core: key network functions — N1 links the device to AMF, N2 links the base station to AMF, and N3 links the base station to UPF. The control-plane service bus also connects both storage functions.](../../assets/net/drawings/fig-7-40-en.svg)

**Data from the figure**

5G core network functions

| Group | Abbreviation | Function |
| --- | --- | --- |
| Data storage | UDR | Unified Data Repository |
| Data storage | UDSF | Unstructured Data Storage |
| Control plane | AUSF | Authentication Server |
| Control plane | PCF | Policy control |
| Control plane | UDM | Unified Data Management |
| Control plane | NEF | Network Exposure |
| Control plane | AMF | Access, Mobility Management |
| Control plane | SMF | Session Management |
| Control plane | NRF | Network Repository |
| Control plane | AF | Application Function |
| Control plane | SEPP | Security Edge Proxy |
| User plane | UPF | User Plane |

<a id="b6"></a>

[Figure 7.40](net-7-4.md#b7): 5G Core: key network functions

<a id="b8"></a>

Many of the innovations in the <span style="border-bottom:1px dotted currentColor" data-gap="762-1">5G</span> Core—in particular the evolution from “boxes” to “services,” the opportunity for SDN-based implementation of services, and the clear separation between the control plane and user plane—mirror the earlier evolution of the Internet control plane that we learned about in [Chapter 5](net-5.md).

<a id="b9"></a>

### 5G Network Functions

<a id="b10"></a>

If one were to identify the “top three” most centrally important Network Functions in the <span style="border-bottom:1px dotted currentColor" data-gap="762-2">5G</span> Core, these three functions would be leading candidates:

<a id="b11"></a>

- The <strong>User Plane Function (UPF)</strong> is responsible for the data-plane forwarding of traffic between the RAN and the larger Internet. As the <em>only</em> <span style="border-bottom:1px dotted currentColor" data-gap="762-3">5G</span> network function in the data plane, it clearly plays a central role. As we’ll see in [Section 7.4.2](net-7-4.md#b18), the User Plane Function is structured as a tunneled relay that forwards user IP datagrams between the base station and the larger Internet. Every datagram transmitted by a device to the larger Internet and <em>vice versa</em> will pass through the device’s User Plane Function.

<a id="b12"></a>

- The <strong>Access, Mobility Management Function (AMF)</strong> plays the key role in authorizing and establishing device access to a <span style="border-bottom:1px dotted currentColor" data-gap="763-1">5G</span> network’s services and in managing device mobility (discussed in [Section 7.5](net-7-5.md)). The AMF is arguably <em>the</em> central Network Function in the <span style="border-bottom:1px dotted currentColor" data-gap="763-2">5G</span> control plane. As we will see, the AMF works with many other network functions to implement its services. For example, the AMF interacts with the <strong>Authentication Server Function (AUSF)</strong> to authenticate a device that wants to join a <span style="border-bottom:1px dotted currentColor" data-gap="763-3">5G</span> network. The AMF is also the only control-plane network function that exchanges control <span style="border-bottom:1px dotted currentColor" data-gap="763-4">messages with the user device and the base station.</span>

<a id="b13"></a>

Network, user, and application data and state information also figure prominently in the set of network functions. Device profile, service and authentication information is managed by the <strong>Unified Data Management (UDM)</strong> Network Function. The UDM may store its data internally within its function implementation or externally in the <strong>Unified Data Repository (UDR)</strong>. When a Network Function chooses to store data externally in the Unified Data Repository and accesses and updates this information remotely, stateless transactions (similar in spirit to the stateless client/server interaction in HTTP) are possible, naturally leading to scalable and resilient network function implementations in a cloud environment. Other network functions and third-party applications can also store and retrieve data to and from the Unified Data Repository and the <strong>Unstructured Data Storage Function (UDSF)</strong>.

<a id="b14"></a>

In [Section 7.3.3](net-7-3.md#b98), we learned that user application code can run on servers in the <span style="border-bottom:1px dotted currentColor" data-gap="763-5">5G</span> Core or at the base station and communicate with devices to implement an application’s service, a capability known as local breakout. The <strong>Network Exposure Function (NEF)</strong> and <strong>Application Function (AF)</strong> expose select network data and Network Function services to these local-breakout applications, and <em>vice versa</em>.

<a id="b15"></a>

Sometimes a Network Function running in one operator’s <span style="border-bottom:1px dotted currentColor" data-gap="763-6">5G</span> network will need to interact with a counterpart in another operator’s <span style="border-bottom:1px dotted currentColor" data-gap="763-7">5G</span> network. For example, when your smartphone wants to join a network not operated by the network provider with whom you have a paid subscription plan (known as your “home” network), the Authentication Server Function (AUSF) in the network that you want to join will interact with its peer AUSF in your home network to perform authentication and to determine the set of services available to you. The authentication functions in these two networks will securely communicate with each other via their <strong>local Security Edge Protection Proxy (SEPP)</strong> Network Function.

<a id="b16"></a>

Finally, capabilities are needed for network functions to register their services and discover the potentially large number of other network functions. The <strong>Network Repository Function (NRF)</strong> provides these automatic registration and discovery services, obviating the need for complex manual configuration. The <strong>Policy Control Function (PCF)</strong> provides control, management, and centralized repository services for control policy rules used for mobility management, per-device quality of service, and roaming. One important new concept introduced in <span style="border-bottom:1px dotted currentColor" data-gap="764-1">5G</span> is <strong>network slicing</strong>, which involves the virtualization of RAN and Core resources, and the ability to define multiple logical networks that share the network’s underlying physical resources, in much the same way that we learned (in [Section 6.5](net-6-5.md)) that multiple virtual private networks (VPNs) can operate over the same set of physical network resources in traditional IP networks. The <strong>Network Slice Selection Function (NSSF)</strong> is the network function that plays the central role in network slicing, a topic beyond the scope of this book.

<a id="b17"></a>

As we will see, a network function will typically interact with other network functions to implement its service. Network functions can communicate with each other using several different styles of interaction, and the standards do not mandate or recommend one approach over another. NF services may be accessed using the traditional request/response client-server model that we studied in [Chapter 2](net-2.md), which in turn can be implemented via a protocol such as HTTP, or by remote procedure calls in a data center setting. Another form of client-server interaction is the <strong>subscribe/notify model</strong> (aka the <strong>publish/subscribe model</strong> in the distributed systems literature) in which a client registers its interest in a service, and the server notifies the client when results from the service are available (i.e., “pushes” results to subscribed clients). Recall that we learned in [Chapter 5](net-5.md) that the publish/subscribe model is the central organizing principle in Google’s Orion SDN platform.

<a id="b18"></a>

## 7.4.2 User Plane Function

<a id="b19"></a>

We learned above that the User Plane Function is responsible for controlling the data-plane forwarding of traffic between the RAN and the larger Internet. Since the <span style="border-bottom:1px dotted currentColor" data-gap="765-1">5G</span> data plane is an all-IP network, in many ways it functions <em>exactly</em> as we’ve already seen in [Chapters 4](net-4.md) and [5](net-5.md). However, the <span style="border-bottom:1px dotted currentColor" data-gap="765-2">5G</span> control plane configures the data plane to support two key services not always found in traditional IP networks: quality of service (QoS) support and tunneling. <span style="border-bottom:1px dotted currentColor" data-gap="765-3">5G</span> QoS support is an advanced topic beyond the scope of this book; see \[Sauter 2021\] for a discussion. In this subsection, we’ll consider tunneling together with the protocol stacks in the <span style="border-bottom:1px dotted currentColor" data-gap="765-4">5G</span> data plane that implement tunneling.

<a id="b20"></a>

Recall from [Chapters 4](net-4.md) and [6](net-6.md) that tunneling provides the abstraction of a virtual link between two IP devices. In a <span style="border-bottom:1px dotted currentColor" data-gap="765-5">5G</span> setting, a tunnel is established for <em>each</em> device between its base station and its instance of the User Plane Function, as shown in [Figure 7.41](net-7-4.md#b22). With tunneling, the entire sea of routers and links in the <strong>backhaul network</strong> between the base station and the User Plane Function is abstracted as a single virtual link for that device.

<a id="b22"></a>

![Figure 7.41 · 5G protocol stacks, with tunneling — The downlink packet w → z travels inside a GTP-U tunnel from UPF x to base station y. The base station removes the outer encapsulation before radio delivery to z.](../../assets/net/drawings/fig-7-41-en.svg)

<a id="b21"></a>

[Figure 7.41](net-7-4.md#b22): 5G protocol stacks, with tunneling

<a id="b23"></a>

Having studied the RAN protocol stacks in detail in [Section 7.3](net-7-3.md), let’s now focus on the data-plane protocol stacks at the base station and the User Plane Function in the <span style="border-bottom:1px dotted currentColor" data-gap="766-1">5G</span> Core. As discussed in [Section 7.4.3](net-7-4.md#b26), the Session Management Function will establish a tunnel between the base station and the device’s User Plane Function when a device joins the network. When a User Plane Function receives a datagram from the external Internet that is destined for a device in its data plane, the User Plane Function encapsulates that datagram within a UDP segment using the GPRS Tunneling Protocol (GTP) \[3GPP TS 29.281 2022\]. The UDP datagram then becomes the payload in a new IP datagram, which is forwarded from the User Plane Function through the backhaul network to the base station, just like any other IP datagram addressed to the base station. On the receiving side, the base station decapsulates the tunneled UDP datagram from the User Plane Function, extracts the encapsulated IP datagram destined for the device, and forwards that IP datagram over the RAN to the device. As with the use of tunneling in mixed <span style="border-bottom:1px dotted currentColor" data-gap="766-2">IPv4/IPv6</span> networks ([Section 4.3](net-4-3.md)), you should carefully examine the addresses in the datagram-within-a-datagram in [Figure 7.41](net-7-4.md#b22).

<a id="b24"></a>

The protocol details of the tunneling protocol are fairly straightforward and can be found in \[3GPP TS 29.281 2022\]. So rather than diving into those details here, let’s instead consider the more fundamental question of <em>why</em> tunneling is used in the first place. In [Chapter 4](net-4.md), we learned that tunneling allowed <span style="border-bottom:1px dotted currentColor" data-gap="766-3">IPv4</span> and <span style="border-bottom:1px dotted currentColor" data-gap="766-4">IPv6</span> networks to interoperate. But what are the advantages to wrapping a datagram inside a datagram while operating in a pure <span style="border-bottom:1px dotted currentColor" data-gap="766-5">5G</span> network? The answer lies in device mobility, i.e., a device changing the base station to which it is attached ([Section 7.4](net-7-4.md)) as it moves through the cellular provider’s network.

> 校注　此处引用第 7.4 节。5G 设备更换基站时的切换过程见第 7.5.3 节及图 7.45。

> See also  [Section 7.5.3](net-7-5.md#b24) How 5G devices move between base stations · [Figure 7.45](net-7-5.md#b30) RAN and core network operations during handover

<a id="b25"></a>

Consider again the example in [Figure 7.41](net-7-4.md#b22). Without tunneling, <em>all</em> of the routers in the backhaul network would need to maintain up-to-date information about a device’s location (i.e., the base station to which the device is currently attached) in order to forward a datagram to that device. Indeed, the routers would need to maintain that information for <em>all devices</em> in the provider’s network! With tunneling, only the tunnel endpoint (i.e., the User Plane Function) needs to know the identity of the base station to which the device is attached; the backhaul routers need only know how to forward and route datagrams to and from the base stations. The UPF thus serves as an <strong>anchor point</strong> for forwarding datagrams from a device to the larger Internet, and <em>vice versa</em>, for the duration of a device’s attachment to the <span style="border-bottom:1px dotted currentColor" data-gap="767-1">5G</span> network, regardless of the particular base station to which the device happens to be attached at a given time.

<a id="b26"></a>

## 7.4.3 User identity, registration, and session establishment

<a id="b27"></a>

In [Section 7.3.4](net-7-3.md#b159), we learned how a device discovers the existence of a <span style="border-bottom:1px dotted currentColor" data-gap="767-2">5G</span> network and how it initially attaches to a base station. Recall that following this initial attachment, although the device and base station are able to exchange control messages, the device <em>still</em> has not yet really joined the <span style="border-bottom:1px dotted currentColor" data-gap="767-3">5G</span> network—it hasn’t yet exchanged control messages with the <span style="border-bottom:1px dotted currentColor" data-gap="767-4">5G</span> Core and so can’t yet, for example, send or receive data-plane datagrams via a User Plane Function. Let’s begin our discussion of how a device fully joins a 5G network by first considering how the device identifies itself to the network.

<a id="b28"></a>

### Identity: SIM Cards

<a id="b29"></a>

As most cell phone owners know, a <span style="border-bottom:1px dotted currentColor" data-gap="767-5">4G/5G</span> device needs a physical SIM (Subscriber Identity Module) card, or more recently a software-only eSIM, to attach to a <span style="border-bottom:1px dotted currentColor" data-gap="767-6">4G/5G</span> network. Your SIM uniquely identifies you and your “home” network to all cellular network providers globally. In the cellular network world, your SIM <em>is</em> your global network identity!

<a id="b30"></a>

The information included in a SIM can differ from one provider to another, but will generally include the following information:

<a id="b31"></a>

- <strong>IMSI: International Mobile Subscriber Identity.</strong> An IMSI has three parts: a <span style="border-bottom:1px dotted currentColor" data-gap="768-1">3-digit</span> (base <span style="border-bottom:1px dotted currentColor" data-gap="768-2">10</span>) <strong>mobile country code (MCC)</strong>, a <span style="border-bottom:1px dotted currentColor" data-gap="768-3">2-</span> or <span style="border-bottom:1px dotted currentColor" data-gap="768-4">3-digit</span> <strong>mobile network code (MNC)</strong> and a <strong>mobile subscription identification number (MSIN)</strong>. The MCC and MNC together define the SIM’s <strong>home network</strong>, i.e., the cellular provider that provided the SIM card to you and with whom you have a subscription plan. The MSIN uniquely identifies the SIM within the home network. Your SIM also has your cellular phone number and an associated set of cellular services that you’re able to access when attached to your home network. When you’re in an area not served by your home network, you may attach to another provider’s network, in which case you are said to be <strong>roaming</strong> on a <strong>visited network</strong>. You may have a different set of services available to you on visited networks, depending on your subscription plan with your home network and the charging/settlement mechanisms between your home network and the visited network. There may be networks that, with great frustration, you simply cannot join.

> 中文第 8 版第 390 页　（仅供参校）第 8 版在介绍 SIM 卡时只概述了 IMSI 的作用，本版转而分述 MCC、MNC、MSIN 三部分，不能据旧版的总长度说明推定各字段位数。

<a id="b32"></a>

- <strong>Cryptographic keys and PINs</strong> are also stored on a SIM. The cryptographic key is used for authenticating the device when it joins the <span style="border-bottom:1px dotted currentColor" data-gap="768-5">5G</span> network, as discussed below and in [Chapter 8](net-8.md).

<a id="b33"></a>

- <strong>Local Area Identity</strong> information lists current and recently visited networks. Local identity is used to identify networks that a device may try first when <span style="border-bottom:1px dotted currentColor" data-gap="768-8">seeking to join a network.</span>

<a id="b34"></a>

### Joining a 5G network: registration and session establishment

<a id="b35"></a>

When a device wants to join a <span style="border-bottom:1px dotted currentColor" data-gap="768-6">5G</span> network, there are two important sets of actions that are undertaken. The first is <strong>registration</strong>, when the device identifies and then authenticates itself to the network, and <em>vice versa</em>. The second is <strong>PDU Session establishment</strong>, which allocates an IP address for the device and creates a data-plane path between the device and a User Plane Function. “PDU” is an acronym for “Protocol Data Unit”—<span style="border-bottom:1px dotted currentColor" data-gap="768-7">3GPP</span> jargon for a “packet.” After these steps, the device is fully attached to the network, and ready to go (communicate while being mobile)!

<a id="b36"></a>

Both registration and session establishment are performed by network functions in the <span style="border-bottom:1px dotted currentColor" data-gap="769-1">5G</span> Core, with Access and Mobility Management Function (AMF) playing a central role in this process. The AMF is the only Network Function that communicates directly with the base station and the device. It orchestrates authentication (with the AUSF) and session establishment (with the SMF) within the <span style="border-bottom:1px dotted currentColor" data-gap="769-2">5G</span> Core.

<a id="b37"></a>

Let’s now briefly consider the steps involved in registration and session establishment, as shown in [Figure 7.42](net-7-4.md#b39).

<a id="b39"></a>

![Figure 7.42 · Device registration and session establishment: interaction among device, base station and Core Network Functions — RRC setup precedes registration and authentication. A PDU session, UPF tunnel and RAN data plane are configured before the first uplink datagram.](../../assets/net/drawings/fig-7-42-en.svg)

<a id="b38"></a>

[Figure 7.42](net-7-4.md#b39): Device registration and session establishment: interaction among device, base station and Core Network Functions

<a id="b40"></a>

- <strong><em>Registration.</em></strong> Earlier in [Section 7.3.4](net-7-3.md#b159), we learned that the device and base station exchange connection setup request/response messages to establish a RAN signaling channel between themselves. After this exchange, the base station then selects an instance of the AMF for the device and sends a registration request to that AMF for that device. The AMF then contacts the device and requests and receives device identity information. As shown in [Figure 7.42](net-7-4.md#b39), that information is then passed to the Authentication Function which performs mutual authentication with the device; we’ll postpone our discussion of <span style="border-bottom:1px dotted currentColor" data-gap="770-1">5G</span> authentication until [Chapter 8](net-8.md), where we’ll cover this topic in detail. Note that if the network being joined by the device is not its home network, the local Authentication Function in the visited network will serve as a proxy to the Authentication Function in the device’s home network, which will actually perform the authentication. Following a successful authentication, the AMF then registers the device’s identity and subscribed service information in the local UDM, and returns a registration acceptance message to the device.

<a id="b41"></a>

- <strong><em>Session establishment.</em></strong> The device initiates the process that will establish its data plane by sending a PDU session establishment request to the AMF, which in turn selects an SMF that will be responsible for establishing and managing the device’s data plane, while the device is attached to the network. After verifying via the User Data Management Function that the device’s requested session parameters are permissible, the SMF selects an instance of the User Plane Function and establishes the device’s tunnel between its base station and that User Plane Function. The SMF then returns the tunnel, <span style="border-bottom:1px dotted currentColor" data-gap="770-2">IPv4</span> address information, and additional session information to the device via the AMF and the base station. The final step is for the base station and the device to interact to configure the device’s RAN data plane. Once this is done, the device is then ready to send datagrams into the Internet!

<a id="b42"></a>

In the above, we’ve illustrated only the most important interactions among the device, base station, and various network functions in registration and session establishment. We note that the Policy Control Function and the Charging Function are also involved in session establishment and that additional steps are needed to configure <span style="border-bottom:1px dotted currentColor" data-gap="771-1">IPv6</span>, if desired. For a full discussion of the process, see \[3GPP TS 23.502 2024\], and the discussion (<span data-gap="771-2">[…]</span> rather dense pages!) surrounding Figures 4.2.2.2.2-1 and 4.3.2.2.1.
