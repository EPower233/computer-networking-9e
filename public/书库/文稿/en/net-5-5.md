# 5.5 The SDN Control Plane

原版第 528–544 页 · [中文](../zh/net-5-5.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-5-5.html)

参校 · 中文第 8 版第 289 页 · 5.5 SDN 控制平面

<a id="b0"></a>

In this section, we’ll dive into the SDN control plane—the network-wide logic that controls packet forwarding among a network’s SDN-enabled devices, as well as the configuration and management of these devices and their services. Our study here builds on our earlier discussion of generalized SDN forwarding in [Section 4.4](net-4-4.md), so you might want to first review that section, as well as [Section 5.1](net-5-1.md) of this chapter, before continuing on. As in [Section 4.4](net-4-4.md), we’ll again adopt the terminology used in the SDN literature and refer to the network’s forwarding devices as “packet switches” (or just switches, with “packet” being understood), since forwarding decisions can be made on the basis of network-layer source/destination addresses, link-layer source/destination addresses, as well as many other values in transport, network, and link-layer packet-header fields. Our discussion here will also be a good foundation for our discussion of the control plane in <span style="border-bottom:1px dotted currentColor" data-gap="528-1">5G</span> cellular networks, which adopts an SDN-like approach.

<a id="b1"></a>

Four key characteristics of an SDN architecture can be identified \[Kreutz 2015\]:

<a id="b2"></a>

- <em>Flow-based forwarding.</em> Packet forwarding by SDN-controlled switches can be based on any number of header field values in the transport-layer, network-layer, or link-layer header. We saw in [Section 4.4](net-4-4.md) that the OpenFlow <span style="border-bottom:1px dotted currentColor" data-gap="528-2">1.0</span> abstraction allows forwarding based on eleven different header field values. This contrasts sharply with the traditional approach to router-based forwarding that we studied in [Sections 5.2](net-5-2.md)–[5.4](net-5-4.md), where forwarding of IP datagrams was based solely on a datagram’s destination IP address. Recall from [Figure 5.2](net-5-1.md#b8) that packet forwarding rules are specified in a switch’s flow table; it is the job of the SDN control plane to compute, manage and install flow table entries in all of the network’s switches.

<a id="b3"></a>

- <em>Separation of data plane and control plane.</em> This separation is shown clearly in [Figures 5.2](net-5-1.md#b8) and [5.14](net-5-5.md#b7). The data plane consists of the network’s switches—relatively simple (but fast) devices that execute the “match plus action” rules in their flow tables. The control plane consists of servers and software that determine and manage the switches’ flow tables.

<a id="b4"></a>

- <em>Network control functions: external to data-plane switches.</em> Given that the “S” in SDN is for “software,” it’s perhaps not surprising that the SDN control plane is implemented in software. Unlike traditional routers, however, this software executes on servers that are both distinct and remote from the network’s switches. As shown in [Figure 5.14](net-5-5.md#b7), the control plane itself consists of two components—an SDN controller (or network operating system \[Gude 2008\]) and a set of network-control applications. The controller maintains accurate network state information (e.g., the state of remote links, switches, and hosts); provides this information to the network-control applications running in the control plane; and provides the means through which these applications can monitor, program, and control the underlying network devices. Although the controller in [Figure 5.14](net-5-5.md#b7) is shown as a single central server, in practice the controller is only logically centralized; it is typically implemented on several servers that provide coordinated, scalable performance and high availability.

<a id="b5"></a>

- <em>A programmable network control plane.</em> The network control plane is programmable through the network-control applications running in the control plane. These applications represent the “brains” of the SDN control plane, using the APIs provided by the SDN controller to specify and control the data plane in the network devices. For example, a routing network-control application might determine the end-end paths between sources and destinations (for example, by executing Dijkstra’s algorithm using the node-state and link-state information maintained by the SDN controller). Another network application might perform access control, that is, determine which packets are to be blocked at a switch, as in our third example in [Section 4.4.3](net-4-4.md#b26). Yet another application might have switches forward packets in a <span style="border-bottom:1px dotted currentColor" data-gap="529-1">way that balances the load, as in our second example in Section 4.4.3.</span>

> See also  [Section 4.4.3](net-4-4.md#b26) Load balancing in the second OpenFlow example

<a id="b7"></a>

![Figure 5.14 · Components of the SDN architecture: SDN-controlled switches, the SDN controller, network-control applications — Routing, access control and load balancing use the northbound API. The controller manages five switches through the southbound API.](../../assets/net/drawings/fig-5-14-en.svg)

<a id="b6"></a>

[Figure 5.14](net-5-5.md#b7): Components of the SDN architecture: SDN-controlled switches, the SDN controller, network-control applications

<a id="b8"></a>

From this discussion, we can see that SDN represents a significant “unbundling” of network functionality—data plane switches, SDN controllers, and network-control applications are separate entities that may each be provided by different vendors and organizations. This contrasts with the pre-SDN model in which a switch/router (together with its embedded control plane software and protocol implementations) was monolithic, vertically integrated, and sold by a single vendor. This unbundling of network functionality in SDN has been likened to the earlier evolution from mainframe computers (where hardware, system software, and applications were provided by a single vendor) to personal computers (with their separate hardware, operating systems, and applications). The unbundling of computing hardware, system software, and applications has led to a rich, open ecosystem driven by innovation in all three of these areas; one hope for SDN is that it will continue to drive and enable such rich innovation.

<a id="b9"></a>

Given our understanding of the SDN architecture of [Figure 5.14](net-5-5.md#b7), many questions naturally arise. How and where are the flow tables actually computed? How are these tables updated in response to events at SDN-controlled devices (e.g., an attached link going up/down)? And how are the flow table entries at multiple switches coordinated in such a way as to result in orchestrated and consistent network-wide functionality (e.g., end-to-end paths for forwarding packets from sources to destinations, or coordinated distributed firewalls)? It is the role of the SDN control plane to provide these, and many other, capabilities.

<a id="b10"></a>

## 5.5.1 The SDN Control Plane: SDN Controller and SDN Network-control Applications

<a id="b11"></a>

Let’s begin our discussion of the SDN control plane in the abstract, by considering the generic capabilities that the control plane must provide. As we’ll see, this abstract, “first principles” approach will lead us to an overall architecture that reflects how SDN control planes have been implemented in practice.

<a id="b12"></a>

As noted above, the SDN control plane divides broadly into two components—the SDN controller and the SDN network-control applications. Let’s explore the controller first. Although many different SDN controllers have been developed \[Kreutz 2015\] since the earliest SDN controller \[Gude 2008\], their structure can be broadly organized into three layers. Let’s consider these layers in an uncharacteristically bottom-up fashion:

<a id="b13"></a>

- <em>A communication layer: communicating between the SDN controller and controlled network devices.</em> Clearly, if an SDN controller is going to control the operation of a remote SDN-enabled switch, host, or other device, a protocol is needed to transfer information between the controller and that device. In addition, a device must be able to communicate locally-observed events to the controller (for example, a message indicating that an attached link has gone up or down, that a device has just joined the network, or a heartbeat indicating that a device is up and operational). These events provide the SDN controller with an up-to-date view of the network’s state. This protocol constitutes the lowest layer of the controller architecture, as shown in [Figure 5.15](net-5-5.md#b17). The communication between the controller and the controlled devices cross what has come to be known as the controller’s “southbound” interface. In [Section 5.5.2](net-5-5.md#b20), we’ll study OpenFlow—a specific protocol that provides this communication functionality. OpenFlow is implemented in most, if not all, SDN controllers.

<a id="b14"></a>

- <em>A network-wide state-management layer.</em> The ultimate control decisions made by the SDN control plane—for example, configuring flow tables in all switches to achieve the desired end-end forwarding, to implement load balancing, or to implement a particular firewalling capability—will require that the controller have up-to-date information about state of the networks’ hosts, links, switches, and other SDN-controlled devices. A switch’s flow table contains counters whose values might also be profitably used by network-control applications; these values should thus be available to the applications. Since the ultimate aim of the control plane is to determine flow tables for the various controlled devices, a controller might also maintain a copy of these tables. These pieces of information all constitute examples of the network-wide “state” maintained by the SDN controller.

<a id="b15"></a>

- <em>The interface to the network-control application layer.</em> The controller interacts with network-control applications through its “northbound” interface. This API allows network-control applications to read/write network state and flow tables within the state-management layer. Applications can register to be notified when state-change events occur, so that they can take actions in response to network event notifications sent from SDN-controlled devices. Different types of APIs may be provided; we’ll see that two popular SDN controllers communicate with their applications using a REST \[Fielding 2000\] request-response interface.

<a id="b17"></a>

![Figure 5.15 · Components of an SDN controller — The controller provides application abstractions, distributed network state, and communication with controlled devices.](../../assets/net/drawings/fig-5-15-en.svg)

<a id="b16"></a>

[Figure 5.15](net-5-5.md#b17): Components of an SDN controller

<a id="b18"></a>

We have noted several times that an SDN controller can be considered to be “logically centralized,” that is, that the controller may be viewed externally (for example, from the point of view of SDN-controlled devices and external network-control applications) as a single, monolithic service. However, these services and the databases used to hold state information are implemented in practice by a <em>distributed</em> set of servers for fault tolerance, high availability, or for performance reasons. With controller functions being implemented by a <em>set</em> of servers, the semantics of the controller’s internal operations (e.g., maintaining logical time ordering of events, consistency, consensus, and more) must be considered \[Panda 2013; Ferguson 2021\]. Such concerns are common across many different distributed systems; see \[Lamport 1989, Lampson 1996\] for elegant solutions to these challenges. Modern controllers such as ONOS \[ONOS 2025\] and ORION \[Ferguson 2021\] (see sidebar) have placed considerable emphasis on architecting a logically centralized but physically distributed controller platform that provides scalable services and high availability to the controlled devices and network-control applications alike.

<a id="b19"></a>

The architecture depicted in [Figure 5.15](net-5-5.md#b17) closely resembles the architecture of the originally proposed NOX controller in 2008 \[Gude 2008\], as well as that of today’s controllers (see sidebar). We’ll cover an example of controller operation in [Section 5.5.3](net-5-5.md#b31). First, however, let’s examine the OpenFlow protocol, the earliest and now one of several protocols that can be used for communication between an SDN controller and a controlled device, which lies in the controller’s communication layer.

<a id="b20"></a>

## 5.5.2 OpenFlow Protocol

<a id="b21"></a>

The OpenFlow protocol \[OpenFlow 2025\] operates between an SDN controller and an SDN-controlled switch or other device implementing the OpenFlow API that we studied earlier in [Section 4.4](net-4-4.md). The OpenFlow protocol operates over TCP, with a default port number of <span style="border-bottom:1px dotted currentColor" data-gap="534-1">6653</span>.

> 中文第 8 版第 292 页　（仅供参校）第 8 版在介绍 OpenFlow 通信时列出的默认 TCP 端口为 6653。

<a id="b22"></a>

Among the important messages flowing from the controller to the controlled switch are the following:

<a id="b23"></a>

- <em>Configuration.</em> This message allows the controller to query and set a switch’s configuration parameters.

<a id="b24"></a>

- <em>Modify-State.</em> This message is used by a controller to add/delete or modify entries in the switch’s flow table, and to set switch port properties.

<a id="b25"></a>

- <em>Read-State.</em> This message is used by a controller to collect statistics and counter values from the switch’s flow table and ports.

<a id="b26"></a>

- <em>Send-Packet.</em> This message is used by the controller to send a specific packet out of a specified port at the controlled switch. The message itself contains the packet to be sent in its payload.

<a id="b27"></a>

Among the messages flowing from the SDN-controlled switch to the controller are the following:

<a id="b28"></a>

- <em>Flow-Removed.</em> This message informs the controller that a flow table entry has been removed, for example by a timeout or as the result of a received <em>modify-state</em> message.

<a id="b29"></a>

- <em>Port-status.</em> This message is used by a switch to inform the controller of a change in port status.

<a id="b30"></a>

- <em>Packet-in.</em> Recall from [Section 4.4](net-4-4.md) that a packet arriving at a switch port and not matching any flow table entry is sent to the controller for additional processing. Matched packets may also be sent to the controller, as an action to be taken on a match. The <em>packet-in</em> message is used to send such packets to the controller.

<a id="b31"></a>

## 5.5.3 Data and Control Plane Interaction: An Example

<a id="b32"></a>

In order to solidify our understanding of the interaction between SDN-controlled switches and the SDN controller, let’s consider the example shown in [Figure 5.16](net-5-5.md#b36), in which Dijkstra’s algorithm (which we studied in [Section 5.2](net-5-2.md)) is used to determine shortest path routes. The SDN scenario in [Figure 5.16](net-5-5.md#b36) has two important differences from the earlier per-router-control scenario of [Sections 5.2.1](net-5-2.md#b11) and [5.3](net-5-3.md), where Dijkstra’s algorithm was implemented in each and every router and link-state updates were flooded among all network routers:

<a id="b33"></a>

- Dijkstra’s algorithm is executed as a separate application, outside of the packet switches.

<a id="b34"></a>

- Packet switches send link updates to the SDN controller and not to each other.

<a id="b36"></a>

![Figure 5.16 · SDN controller scenario: Link-state change — After s1 reports a link change, the Dijkstra application obtains updated state. OpenFlow distributes new flow rules to s1, s2 and s4, leaving s3 unchanged.](../../assets/net/drawings/fig-5-16-en.svg)

<a id="b35"></a>

[Figure 5.16](net-5-5.md#b36): SDN controller scenario: Link-state change

<a id="b37"></a>

In this example, let’s assume that the link between switch <span style="border-bottom:1px dotted currentColor" data-gap="536-1">s1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="536-2">s2</span> goes down; that shortest path routing is implemented, and consequently and that incoming and outgoing flow forwarding rules at <span style="border-bottom:1px dotted currentColor" data-gap="537-1">s1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="537-2">s2</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="537-3">s4</span> are affected, but that <span style="border-bottom:1px dotted currentColor" data-gap="537-4">s3’s</span> operation is unchanged. Let’s also assume that OpenFlow is used as the communication layer protocol, and that the control plane performs no other function other than link-state routing.

> 中文第 8 版第 293 页　（仅供参校）第 8 版此段将运行不变的交换机写成 s2，却又在下一页第 6 步把 s2 列为更新对象，前后不一致，应以本版拓扑和处理步骤为准。

<a id="b38"></a>

<strong>1.</strong> Switch <span style="border-bottom:1px dotted currentColor" data-gap="537-5">s1</span>, experiencing a link failure between itself and <span style="border-bottom:1px dotted currentColor" data-gap="537-6">s2</span>, notifies the SDN controller of the link-state change using the OpenFlow <em>port-status</em> message.

<a id="b39"></a>

<strong>2.</strong> The SDN controller receives the OpenFlow message indicating the link-state change, and notifies the link-state manager, which updates a link-state database.

<a id="b40"></a>

<strong>3.</strong> The network-control application that implements Dijkstra’s link-state routing has previously registered to be notified when link state changes. That application receives the notification of the link-state change.

<a id="b41"></a>

<strong>4.</strong> The link-state routing application interacts with the link-state manager to get updated link state; it might also consult other components in the state-management layer. It then computes the new least-cost paths.

<a id="b42"></a>

<strong>5.</strong> The link-state routing application then interacts with the flow table manager, which determines the flow tables to be updated.

<a id="b43"></a>

<strong>6.</strong> The flow table manager then uses the OpenFlow protocol to update flow table entries at affected switches—<span style="border-bottom:1px dotted currentColor" data-gap="537-7">s1</span> (which will now route packets destined to <span style="border-bottom:1px dotted currentColor" data-gap="537-8">s2</span> via <span style="border-bottom:1px dotted currentColor" data-gap="537-9">s4</span>), <span style="border-bottom:1px dotted currentColor" data-gap="537-10">s2</span> (which will now begin receiving packets from <span style="border-bottom:1px dotted currentColor" data-gap="537-11">s1</span> via intermediate switch <span style="border-bottom:1px dotted currentColor" data-gap="537-12">s4</span>), and <span style="border-bottom:1px dotted currentColor" data-gap="537-13">s4</span> (which must now forward packets from <span style="border-bottom:1px dotted currentColor" data-gap="537-14">s1</span> destined to <span style="border-bottom:1px dotted currentColor" data-gap="537-15">s2</span>).

> 中文第 8 版第 294 页　（仅供参校）第 8 版第 6 步中，s1 与 s2 的直连链路断开后，更新 s1、s2、s4 的流表，使分组按 s1 → s4 → s2 的路径转发。

<a id="b44"></a>

This example is simple but illustrates how the SDN control plane provides control-plane services (in this case, network-layer routing) that had been previously implemented with per-router control exercised in each and every network router. One can now easily appreciate how an SDN-enabled ISP could easily switch from least-cost path routing to a more hand-tailored approach to routing. Indeed, since the controller can tailor the flow tables as it pleases, it can implement <em>any</em> form of forwarding that it pleases—simply by changing its application-control software. This ease of change should be contrasted to the case of a traditional per-router control plane, where software in all routers (which might be provided to the ISP by multiple independent vendors) must be changed.

<a id="b45"></a>

### Principles in Practice

<a id="b46"></a>

#### SDN Controller Case Studies: The Onos and Orion Controllers

<a id="b47"></a>

In the earliest days of SDN, there was a single SDN protocol (OpenFlow \[McKeown 2008; OpenFlow 2025\]) and a single SDN controller (NOX \[Gude 2008\]). Since then, the number of SDN controllers in particular has grown significantly \[Kreutz 2015\]. Some SDN controllers are company-specific and proprietary, particularly when used to control internal proprietary networks (e.g., within or among a company’s data centers). In this sidebar we describe two SDN controllers that demonstrate how the principle of a logically centralized is implemented in practice.

<a id="b48"></a>

#### The ONOS Controller

<a id="b49"></a>

Open Network Operating System (ONOS<sup>®</sup>) \[ONOS 2025\] is an open-source SDN controller created, distributed, and supported by the Open Networking Foundation \[OpenNetworking 2025\].

<a id="b50"></a>

[Figure 5.17](net-5-5.md#b55) presents a simplified view of the ONOS controller Similar to the canonical controller in [Figure 5.15](net-5-5.md#b17), three layers can be identified in the ONOS controller:

<a id="b51"></a>

- <em>Northbound abstractions and protocols.</em> A unique feature of ONOS is its intent framework, which allows an application to request a high-level service (e.g., to setup a connection between host A and Host B, or conversely to not allow Host A and host B to communicate) without having to know the details of how this service is performed. State information is provided to network-control applications across the northbound API either synchronously (via query) or asynchronously (via listener callbacks, e.g., when network state changes).

<a id="b52"></a>

- <em>Distributed core.</em> The state of the network’s links, hosts, and devices is maintained in ONOS’s distributed core. ONOS is deployed as a service on a set of interconnected servers, with each server running an identical copy of the ONOS software; an increased number of servers offers an increased service capacity. The ONOS core provides the mechanisms for service replication and coordination among instances, providing the applications above and the network devices below with the abstraction of logically centralized core services.

<a id="b53"></a>

- <em>Southbound abstractions and protocols.</em> The southbound abstractions mask the heterogeneity of the underlying hosts, links, switches, and protocols, allowing the distributed core to be both device and protocol agnostic. Because of this abstraction, the southbound interface below the distributed core is logically higher than in our canonical controller in [Figure 5.14](net-5-5.md#b7).

<a id="b55"></a>

![Figure 5.17 · ONOS controller architecture — The ONOS distributed core sits between northbound application abstractions and southbound abstractions and protocols for switches.](../../assets/net/drawings/fig-5-17-en.svg)

<a id="b54"></a>

[Figure 5.17](net-5-5.md#b55): ONOS controller architecture

<a id="b56"></a>

#### Orion

<a id="b57"></a>

Orion \[Ferguson 2021\] is the second-generation SDN platform used to control Google’s Jupiter datacenter networks \[Singh 2015\] as well as the internal <span style="border-bottom:1px dotted currentColor" data-gap="540-1">B4</span> wide-area network \[Jain 2013\] that globally connects these data centers. [Figure 5.18](net-5-5.md#b59) presents of high-level view of Orion. Orion’s overall structure and context are remarkably similar to that of ONOS, shown in [Figure 5.17](net-5-5.md#b55). Indeed, the Orion creators note \[Ferguson 2021\] how the “architecture of Orion ... maps to the textbook ONF view” \[ONF 2013\]. We see the Orion SDN core at the center of [Figure 7.18](net-7-3.md#b11), with a northbound interface to the Orion apps, and a southbound interface to the Orion-controlled routers and switches. But we can find many important differences from ONOS beneath this common high-level view.

> 校注　本段后半将 Orion 架构图引作图 7.18。对照本段开头和第 541 页图内的 Orion core，应参看图 5.18。图 7.18 描绘无线信道的功率谱。

> See also  [Figure 5.18](net-5-5.md#b59) The Orion core and its northbound interface

<a id="b59"></a>

![Figure 5.18 · Google’s Orion SDN — Orion apps and core components share a network information base. The flow and topology managers connect to the OpenFlow front end, which exchanges messages with devices in the Orion domain.](../../assets/net/drawings/fig-5-18-en.svg)

<a id="b58"></a>

[Figure 5.18](net-5-5.md#b59): Google’s Orion SDN

<a id="b60"></a>

Each Google network is divided into one or more domains, with an Orion SDN controller instance being responsible for managing and controlling the devices within its domain. The use of domains purposefully limits the scope and impact of any failures, as well as the amount of work that must be performed by an Orion controller.

<a id="b61"></a>

At the heart of the Orion core is the <strong>Network Information Base (NIB)</strong>. The NIB is a logically centralized data store, coupled with a data-driven publication/subscribe (pub/sub) system for that allows Orion apps and core components to read/write NIB data, as well as receive notifications when NIB data changes. A logically centralized data store also has the advantage of globally ordering network events, which significantly helps with debugging and trouble-shooting problems. \[Ferguson 2021\] notes “Based on years of experience, the NIB has been one of our most successful design elements.” An Orion MIB can process roughly a million read/write events per second.

> 校注　本段末和下文配置管理器一段使用了 MIB。原页同段开头及图 5.18 将 Orion 的网络信息库标为 NIB（Network Information Base）。两种写法均照录。

<a id="b62"></a>

The following components, implemented as microservices, are found in the Orion core:

<a id="b63"></a>

- The <strong>Topology Manager</strong> maintains the state of the links, routers and switches in the Orion controller’s domain. It also queries and receives runtime port statistics.

<a id="b64"></a>

- The <strong>Config Manager</strong> configures components in the Orion controller’s domain by setting configuration parameter properties in the MIB table. The Config Manager can also check and validate configurations for correctness.

<a id="b65"></a>

- The <strong>Flow Manager</strong> ensures that the intended network state and behavior registered by apps in the NIB matches with the collective state reported by the controlled devices, and performs flow state reconciliation, as needed.

<a id="b66"></a>

The Orion apps sit above the Orion core and interact with each other and with other Orion components via the NIB. The Routing Engine is the intra-domain routing app, and provides the abstracted topology and reachability information needed by interdomain routing apps, e.g., Raven, and datacenter spline routing apps, e.g., IBR-C. The TE app shown in [Figure 7.18](net-7-3.md#b11) performs traffic engineering and the Path Exporter app exports data-plane state to services outside of Orion.

> 校注　原页引作图 7.18。标有 TE App、Routing Engine 和 Path Exporter 的 Orion 架构图是图 5.18（第 541 页）。

> See also  [Figure 5.18](net-5-5.md#b59) The traffic engineering application in Orion

<a id="b67"></a>

Orion enables an approach to network management and control known as <strong>intent-based networking</strong>. \[Ferguson 2021\] notes that “Intent-based networks specify management or design changes by describing the new intended end-state of the network (the “what”) rather than prescribing the sequence of modification to bring the network to that end-state (the “how”). For example, the intended network topology is specified in terms of an abstract model \[Mogul 2020\]. This is high-level intent and is authoritative in that it then requires that lower-level network apps (e.g., link activation, routing apps) to monitor, set and change their configurations so that this high-level intent is met. Intent thus propagates top-down and remains stable of longer time scales; network state, and the changes needed to reconcile network state with high-level intent occur bottom up and change more rapidly as network conditions change. Intent, configuration settings, and monitored device state are all stored in NIB, and the NIB’s pub/sub mechanism is used to notify apps when they need to take actions in response to a changed NIB value. For a discussion of Orion’s intent-based networking, see \[Ferguson 2021\].

<a id="b68"></a>

## 5.5.4 SDN: Past and Future

<a id="b69"></a>

Although the intense interest in SDN is a relatively recent phenomenon, a number of SDN’s technical roots—the separation of the data and control planes in particular—go back considerably further. The ARPAnet, the ancestor of today’s Internet, purposefully emphasized a decentralized protocol-based approach to network control. However, two other data networks from the early 1970’s fully embraced centralized control and a clear separation of data and control planes. TYMNET I \[Tymes 1981\] was a virtual-circuit data network that had a centralized controller with a physically separate tree-based control network connecting the control portions of TYMNET nodes to the centralized controller at the root of the tree. The data-plane of TYMNET I nodes, however, could be connected in an arbitrary mesh topology. AT&amp;T’s Spider network \[Fraser 1993\] also had a clear data/control-plane separation, with a dedicated virtual circuit reserved for sending control message to/from a node and the centralized controller.

<a id="b70"></a>

In the 1990s and into the 2000s, data/control plane separation again came to the forefront. \[van der Merwe 1998\] describes a control framework for ATM networks \[Black 1995\] with multiple controllers, each controlling a number of ATM switches. In 2004, \[Feamster 2004; Lakshman 2004; RFC 3746\] all argued for the separation of the network’s data and control planes. In addition to logically-centralized control and data/control plane separation, other attributes often associated with SDN include network virtualization, softwareization, and programmability. \[Feamster 2014; Anenousis 2021\] both delve into the history of the concepts underlying SDN.

<a id="b71"></a>

The Ethane project \[Casado 2007\] pioneered the notion of a network of simple flow-based Ethernet switches with match-plus-action flow tables, a centralized controller that managed flow admission and routing, and the forwarding of unmatched packets from the switch to the controller. A network of more than <span style="border-bottom:1px dotted currentColor" data-gap="543-1">300</span> Ethane switches was operational in 2007. Ethane quickly evolved into the OpenFlow project, and the rest (as the saying goes) is history!

<a id="b72"></a>

Numerous research efforts are aimed at developing future SDN architectures and capabilities. As we have seen, the SDN revolution is leading to the disruptive replacement of dedicated monolithic switches and routers (with both data and control planes) by simple commodity switching hardware and a sophisticated software control plane. A generalization of SDN known as network functions virtualization (NFV) (which we discussed earlier in [Section 4.5](net-4-5.md)) similarly aims at disruptive replacement of sophisticated middleboxes (such as middleboxes with dedicated hardware and proprietary software for media caching/service) with simple commodity servers, switching, and storage. Another important challenge is to structure SDN controllers to be robust with respect to failures (e.g., router or computer crashes, loss of connectivity) and to be able to recover rapidly when failures do occur \[Ferguson 2021; Krentsel 2024\].
