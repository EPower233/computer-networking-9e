# 5.7 Network Management and SNMP, NETCONF/YANG

原版第 548–561 页 · [中文](../zh/net-5-7.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-5-7.html)

参校 · 中文第 8 版第 298 页 · 5.7 网络管理、SNMP 和 NETCONF/YANG

<a id="b0"></a>

Having now made our way to the end of our study of the network layer, with only the link-layer before us, we’re well aware that a network consists of many complex, interacting pieces of hardware and software—from the links, switches, routers, hosts, and other devices that comprise the physical components of the network to the many protocols that control and coordinate these devices. When hundreds or thousands of such components are brought together by an organization to form a network, the job of the network administrator to keep the network “up and running” is surely a challenge. We saw in [Section 5.5](net-5-5.md) that the logically centralized controller can help with this process in an SDN context. But the challenge of network management has been around long before SDN, with a rich set of network management tools and approaches that help the network administrator monitor, manage, and control the network. We’ll study these tools and techniques in this section, as well as new tools and techniques that have co-evolved along with SDN.

<a id="b1"></a>

An often-asked question is “What is network management?” A well-conceived, single-sentence (albeit a rather long run-on sentence) definition of network management from \[Saydam 1996\] is:

<a id="b2"></a>

> <em>Network management includes the deployment, integration, and coordination of the hardware, software, and human elements to monitor, test, poll, configure, analyze, evaluate, and control the network and element resources to meet the real-time, operational performance, and Quality of Service requirements at a reasonable cost.</em>

<a id="b3"></a>

Given this broad definition, we’ll cover only the rudiments of network management in this section—the architecture, protocols, and data used by a network administrator in performing their task. We’ll not cover the administrator’s decision-making processes, where topics such as fault identification \[Labovitz 1997; Steinder 2002; Feamster 2005; Wu 2005; Teixeira 2006\], anomaly detection \[Lakhina 2005; Barford 2009\], network design/engineering to meet contracted Service Level Agreements (SLA’s) \[Huston 1999a\], and more come into consideration. Our focus is thus purposefully narrow; the interested reader should consult these references, the excellent overviews in \[Subramanian 2000; Schonwalder 2010; Claise 2019\], and the more detailed treatment of network management available on the Web site for this text.

<a id="b4"></a>

## 5.7.1 The Network Management Framework

<a id="b5"></a>

[Figure 5.20](net-5-7.md#b12) shows the key components of network management:

<a id="b6"></a>

- <em>Managing server.</em> The managing server is an application, typically with <strong>network managers</strong> (humans) in the loop, running in a centralized network management station in the network operations center (NOC). The managing server is the locus of activity for network management: it controls the collection, processing, analysis, and dispatching of network management information and commands. It is here that actions are initiated to configure, monitor, and control the network’s managed devices. In practice, a network may have several such managing servers.

<a id="b7"></a>

- <em>Managed device.</em> A managed device is a piece of network equipment (including its software) that resides on a managed network. A managed device might be a host, router, switch, middlebox, modem, thermometer, or other network-connected device. The device itself will have many manageable components (e.g., a network interface is but one component of a host or router), and configuration parameters for these hardware and software components (e.g., an intra-AS routing protocol, such as OSPF).

<a id="b8"></a>

- <em>Data.</em> Each managed device will have data, also known as “state,” associated with it. There are several different types of data. <strong>Configuration data</strong> is device information explicitly configured by the network manager, for example, a manager-assigned/configured IP address or interface speed for a device interface. <strong>Operational data</strong> is information that the device acquires as it operates, for example, the list of immediate neighbors in OSPF protocol. <strong>Device statistics</strong> are status indicators and counts that are updated as the device operators (e.g., the number of dropped packets on an interface, or the device’s cooling fan speed). The network manager can query remote device data, and in some cases, control the remote device by writing device data values, as discussed below. As shown in [Figure 5.20](net-5-7.md#b12), the managing server also maintains its own copy of configuration, operational and statistics data from its managed devices as well as network-wide data (e.g., the network’s topology).

<a id="b9"></a>

- <em>Network management agent.</em> The network management agent is a software process running in the managed device that communicates with the managing server, taking local actions at the managed device under the command and control of the managing server. The network management agent is similar to the routing agent that we saw in [Figure 5.2](net-5-1.md#b8).

<a id="b10"></a>

- <em>Network management protocol.</em> The final component of a network management framework is the network management protocol. This protocol runs between the managing server and the managed devices, allowing the managing server to query the status of managed devices and take actions at these devices via its agents. Agents can use the network management protocol to inform the managing server of exceptional events (e.g., component failures or violation of performance thresholds). It’s important to note that the network management protocol does not itself manage the network. Instead, it provides capabilities that network managers can use to manage (“monitor, test, poll, configure, analyze, evaluate, and control”) the network. This is a subtle, but important, distinction.

<a id="b12"></a>

![Figure 5.20 · Elements of network management — A managing server or controller exchanges messages with five device agents. Each agent accesses data on its managed device.](../../assets/net/drawings/fig-5-20-en.svg)

<a id="b11"></a>

[Figure 5.20](net-5-7.md#b12): Elements of network management

<a id="b13"></a>

In practice, there are three commonly used ways in a network operator can manage the network, using the components described above:

<a id="b14"></a>

- <em>CLI.</em> A network operator may issue direct <strong>Command Line Interface (CLI)</strong> commands to the device. These commands can be typed directly on a managed device’s console (if the operator is physically present at the device), or over a Telnet or secure shell (SSH) connection, possibly via scripting, between the managing server/controller and the managed device. CLI commands are vendor- and device-specific and can be rather arcane. While seasoned network wizards may be able to use CLI to flawlessly configure network devices, CLI use is prone to errors, and it is difficult to automate or efficiently scale for large networks. Consumer-oriented network devices, such as your wireless home router, may export a management menu that you (the network manager!) can access via HTTP to configure that device. While this approach may work well for single, simple devices and is less error-prone than CLI, it also doesn’t scale to larger-sized networks.

<a id="b15"></a>

- <em>SNMP/MIB.</em> In this approach, the network operator can query/set the data contained in a device’s <strong>Management Information Base (MIB)</strong> objects using the <strong>Simple Network Management Protocol (SNMP)</strong>. Some MIBs are device- and vendor-specific, while other MIBs (e.g., the number of IP datagrams discarded at a router due to errors in an IP datagram header, or the number of UDP segments received at a host) are device-agnostic, providing abstraction and generality. A network operator would most typically use this approach to query and monitor operational state and device statistics, and then use CLI to actively control/configure the device. We note, importantly, that both approaches manage devices <em>individually</em>. We’ll cover the SNMP and MIBs, which have been in use since the late 1980s, in [Section 5.7.2](net-5-7.md#b17) below. A network-management workshop convened by the Internet Architecture Board in 2002 \[RFC 3535\] noted not only the value of the SNMP/MIB approach for device monitoring but also noted its shortcomings, particularly for device configuration and network management at scale. This gave rise to the most recent approach for network management, using NETCONF and YANG.

<a id="b16"></a>

- <em>NETCONF/YANG.</em> The NETCONF/YANG approach takes a more abstract, network-wide, and holistic view toward network management, with a much stronger emphasis on configuration management, including specifying correctness constraints and providing atomic management operations over multiple controlled devices. <strong>YANG</strong> \[RFC 6020\] is a data modeling language used to model configuration and operational data. The <strong>NETCONF</strong> protocol \[RFC 6241\] is used to communicate YANG-compatible actions and data to/from/among remote devices.

<a id="b17"></a>

## 5.7.2 The Simple Network Management Protocol (SNMP) and the Management Information Base (MIB)

<a id="b18"></a>

The <strong>Simple Network Management Protocol</strong> version 3 (<span style="border-bottom:1px dotted currentColor" data-gap="553-1">SNMPv3</span>) \[RFC 3410\] is an application-layer protocol used to convey network-management control and information messages between a managing server and an agent executing on behalf of that managing server. The most common usage of SNMP is in a request-response mode in which an SNMP managing server sends a request to an SNMP agent, who receives the request, performs some action, and sends a reply to the request. Typically, a request will be used to query (retrieve) or modify (set) MIB object values associated with a managed device. A second common usage of SNMP is for an agent to send an unsolicited message, known as a trap message, to a managing server. Trap messages are used to notify a managing server of an exceptional situation (e.g., a link interface going up or down) that has resulted in changes to MIB object values.

<a id="b19"></a>

MIB objects are specified in a data description language known as SMI (Structure of Management Information) \[RFC 2578; RFC 2579; RFC 2580\], a rather oddly named component of the network management framework whose name gives no hint of its functionality. A formal definition language is used to ensure that the syntax and semantics of the network management data are well defined and unambiguous. Related MIB objects are gathered into MIB modules. As of late 2024, there are more than <span data-gap="554-1">[…]</span> MIB-related RFCs and a much larger number of vendor-specific (private) MIB modules.

<a id="b20"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="554-2">SNMPv3</span> defines seven types of messages, known generically as protocol data units—PDUs—as shown in [Table 5.2](net-5-7.md#b26) and described below.

<a id="b21"></a>

- The `GetRequest`, `GetNextRequest,` and `GetBulkRequest` PDUs are all sent from a managing server to an agent to request the value of one or more MIB objects at the agent’s managed device. The MIB objects whose values are being requested are specified in the variable binding portion of the PDU. `GetRequest`, `GetNextRequest`, and `GetBulkRequest` differ in the granularity of their data requests. `GetRequest` can request an arbitrary set of MIB values; multiple `GetNextRequest`s can be used to sequence through a list or table of MIB objects; `GetBulkRequest` allows a large block of data to be returned, avoiding the overhead incurred if multiple `GetRequest` or `GetNextRequest` messages were to be sent. In all three cases, the agent responds with a `Response PDU` containing the object identifiers and their associated values.

<a id="b22"></a>

- The `SetRequest` PDU is used by a managing server to set the value of one or more MIB objects in a managed device. An agent replies with a `Response` PDU with the “noError” error status to confirm that the value has indeed been set.

<a id="b23"></a>

- The `InformRequest` PDU is used by a managing server to notify another managing server of MIB information that is remote to the receiving server.

<a id="b24"></a>

- The `Response PDU` is typically sent from a managed device to the managing server in response to a request message from that server, returning the requested information.

<a id="b25"></a>

- The final type of <span style="border-bottom:1px dotted currentColor" data-gap="555-1">SNMPv3</span> PDU is the trap message. Trap messages are generated asynchronously; that is, they are not generated in response to a received request but rather in response to an event for which the managing server requires notification. RFC 3418 defines well-known trap types that include a cold or warm start by a device, a link going up or down, the loss of a neighbor, or an authentication failure event. A received trap request has no required response from a managing server.

<a id="b26"></a>

Table 5.2: SNMPv3 PDU types

<a id="b27"></a>

| SNMPv3 PDU Type | Sender-receiver | Description |
| --- | --- | --- |
| `GetRequest` | manager-to-agent | get value of one or more MIB object instances |
| `GetNextRequest` | manager-to-agent | get value of next MIB object instance in list or table |
| `GetBulkRequest` | manager-to-agent | get values in large block of data, for example, values in a large table |
| `InformRequest` | manager-to-manager | inform remote managing entity of MIB values remote to its access |
| `SetRequest` | manager-to-agent | set value of one or more MIB object instances |
| `Response` | agent-to-manager or manager-to-manager | generated in response to `GetRequest,` `GetNextRequest,` `GetBulkRequest,` `SetRequest PDU,` or `InformRequest` |

<a id="b28"></a>

Given the request-response nature of SNMP, it is worth noting here that although SNMP PDUs can be carried via many different transport protocols, the SNMP PDU is typically carried in the payload of a UDP datagram. Indeed, RFC 3417 states that UDP is “the preferred transport mapping.” However, since UDP is an unreliable transport protocol, there is no guarantee that a request, or its response, will be received at the intended destination. Interestingly, SNMP standard does not mandate any particular procedure for retransmission, or even if retransmission is to be done in the first place. It only requires that the managing server “needs to act responsibly in respect to the frequency and duration of retransmissions.” This, of course, leads one to wonder how a “responsible” protocol should act!

<a id="b29"></a>

SNMP has evolved through three versions. The designers of <span style="border-bottom:1px dotted currentColor" data-gap="556-1">SNMPv3</span> have said that “<span style="border-bottom:1px dotted currentColor" data-gap="556-2">SNMPv3</span> can be thought of as <span style="border-bottom:1px dotted currentColor" data-gap="556-3">SNMPv2</span> with additional security and administration capabilities” \[RFC 3410\]. Certainly, there are changes in <span style="border-bottom:1px dotted currentColor" data-gap="556-4">SNMPv3</span> over <span style="border-bottom:1px dotted currentColor" data-gap="556-5">SNMPv2</span>, but nowhere are those changes more evident than in the area of administration and security. The central role of security in <span style="border-bottom:1px dotted currentColor" data-gap="556-6">SNMPv3</span> was particularly important, since the lack of adequate security resulted in SNMP being used primarily for monitoring rather than control (for example, `SetRequest` is rarely used in <span style="border-bottom:1px dotted currentColor" data-gap="556-7">SNMPv1</span>). Once again, we see that security—a topic we’ll cover in detail in [Chapter 8](net-8.md) — is of critical concern, but once again a concern whose importance had been realized perhaps a bit late and only then “added on.”

> 中文第 8 版第 302 页　（仅供参校）第 8 版在此比较 SNMPv3 与 SNMPv2，强调前者增加了安全和管理功能，末尾用来说明 SetRequest 很少使用的版本是 SNMPv1。

<a id="b30"></a>

### The Management Information Base (MIB)

<a id="b31"></a>

We learned earlier that a managed device’s operational state data (and to some extent its configuration data) in the SNMP/MIB approach to network management are represented as objects that are gathered together into an MIB for that device. An MIB object might be a counter, such as the number of IP datagrams discarded at a router due to errors in an IP datagram header; or the number of carrier sense errors in an Ethernet interface card; descriptive information such as the version of the software running on a DNS server; status information such as whether a particular device is functioning correctly; or protocol-specific information such as a routing path to a destination. Related MIB objects are gathered into MIB modules. There are over <span data-gap="557-1">[…]</span> MIB modules defined in various IETC RFC’s; there are many more device- and vendor-specific MIBs. \[RFC 4293\] specifies the MIB module that defines managed objects (including ipSystemStatsInDelivers) for managing implementations of the Internet Protocol (IP) and its associated Internet Control Message Protocol (ICMP). \[RFC 4022\] specifies the MIB module for TCP, and \[RFC 4113\] specifies the MIB module for UDP.

<a id="b32"></a>

While MIB-related RFCs make for rather tedious and dry reading, it is nonetheless instructive (i.e., like eating vegetables, it is “good for you”) to consider an example of a MIB object, The `ipSystem-StatsInDelivers` object-type definition from \[RFC 4293\] defines a <span style="border-bottom:1px dotted currentColor" data-gap="557-2">32-bit</span> read-only counter that keeps track of the number of IP datagrams that were received at the managed device and were successfully delivered to an upper-layer protocol. In the example below, <span style="border-bottom:1px dotted currentColor" data-gap="557-3">Counter32</span> is one of the basic data types defined in the SMI.

<a id="b33"></a>

```
ipSystemStatsInDelivers OBJECT-TYPE
    SYNTAX Counter32
    MAX-ACCESS read-only
    STATUS current
    DESCRIPTION
       “The total number of datagrams successfully de-
       livered to IPuser-protocols (including ICMP).
       ...
 ::= { ipSystemStatsEntry 18 }
```

<a id="b34"></a>

## 5.7.3 The Network Configuration Protocol (NETCONF) and YANG

<a id="b35"></a>

The NETCONF protocol operates between the managing server and the managed network devices, providing messaging to <em>(i)</em> retrieve, set, and modify configuration data at managed devices; <em>(ii)</em> to query operational data and statistics at managed devices; and <em>(iii)</em> to subscribe to notifications generated by managed devices. The managing server actively controls a managed device by sending it configurations, which are specified in a structured XML document, and activating a configuration at the managed device. NETCONF uses a remote procedure call (RPC) paradigm, where protocol messages are also encoded in XML and exchanged between the managing server and a managed device over a secure, connection-oriented session such as the TLS (Transport Layer Security) protocol (discussed in [Chapter 8](net-8.md)) over TCP.

<a id="b36"></a>

[Figure 5.21](net-5-7.md#b38) shows an example NETCONF session. First, the managing server establishes a secure connection to the managed device. (In NETCONF parlance, the managing server is actually referred to as the “client” and the managed device as the “server,” since the managing server establishes the connection to the managed device. But we’ll ignore that here for consistency with the longer-standing network-management server/client terminology shown in [Figure 5.20](net-5-7.md#b12).) Once a secure connection has been established, the managing server and the managed device exchange &lt;hello&gt; messages, declaring their “capabilities”—NETCONF functionality that supplements the base NETCONF specification in \[RFC 6241\]. Interactions between the managing server and managed device take the form of a remote procedure call, using the &lt;rpc&gt; and &lt;rpc-response&gt; messages. These messages are used to retrieve, set, query and modify device configurations, operational data and statistics, and to subscribe to device notifications. Device notifications themselves are proactively sent from managed device to the managing server using NETCONF &lt;notification&gt; messages. A session is closed with the &lt;session-close message&gt;.

> 校注　本段末将关闭会话的操作写作 session-close，图 5.21 底部标为 &lt;close-session&gt;。这里保留原文差异。

<a id="b38"></a>

![Figure 5.21 · NETCONF session between managing server/controller and managed device — Peers exchange capabilities with hello. The manager sends RPCs and receives replies and an asynchronous notification. A close-session exchange terminates the session.](../../assets/net/drawings/fig-5-21-en.svg)

<a id="b37"></a>

[Figure 5.21](net-5-7.md#b38): NETCONF session between managing server/controller and managed device

<a id="b39"></a>

[Table 5.3](net-5-7.md#b40) shows a number of the important NETCONF operations that a managing server can perform at a managed device. As in the case of SNMP, we see operations for retrieving operational state data (&lt;get&gt;), and for event notification. However, the &lt;get-config&gt;, &lt;edit-config&gt;, &lt;lock&gt; and &lt;unlock&gt; operation demonstrate NETCONF’s particular emphasis on device configuration. Using the basic operations shown in [Table 5.3](net-5-7.md#b40), it is also possible to create a <em>set</em> of more sophisticated network management transactions that either complete atomically (i.e., as a group) and successfully on a <em>set</em> of devices, or are fully reversed and leave the devices in their pre-transaction state. Such multi-device transactions—“enabl\[ing\] operators to concentrate on the <em>configuration</em> of the network as a whole rather than individual devices” was an important operator requirement put forth in \[RFC 3535\].

<a id="b40"></a>

Table 5.3: Selected NETCONF operations

<a id="b41"></a>

| NETCONF Operation | Description |
| --- | --- |
| `<get-config>` | Retrieve all or part of a given configuration. A device may have multiple configurations. There is always a `running/` configuration that describes the devices current (running) configuration. |
| `<get>` | Retrieve all or part of both configuration state and operational state data. |
| `<edit-config>` | Change all or part of a specified configuration at the managed device. If the running/configuration is specified, then the device’s current (running) configuration will be changed. If the managed device was able to satisfy the request, an &lt;rpc-reply&gt; is sent containing an &lt;ok&gt; element; otherwise &lt;rpc-error&gt; response is returned. On error, the device’s configuration state can be roll-ed-back to its previous state. |
| `<lock>, <unlock>` | The &lt;lock&gt; (&lt;unlock&gt;) operation allows the managing server to lock (unlock) the entire configuration datastore system of a managed device. Locks are intended to be short-lived and allow a client to make a change without fear of interaction with other NETCONF, SNMP, or CLIs commands from other sources. |
| `<create-` | This operation initiates an event notification subscription that will |

> 校注　表 5.3 的末行在原页就只印到“&lt;create-”与“that will”。下一页没有续表，未补写余文。

<a id="b42"></a>

A full description of NETCONF is beyond our scope here; \[RFC 6241, RFC 5277, Claise 2019; Schonwalder 2010\] provide more in-depth coverage.

<a id="b43"></a>

### YANG

<a id="b44"></a>

YANG is the data modeling language used to precisely specify the structure, syntax, and semantics of network management data used by NETCONF, in much the same way that the SMI is used to specify MIBs in SNMP. All YANG definitions are contained in modules, and an XML document describing a device and its capabilities can be generated from a YANG module.

<a id="b45"></a>

YANG features a small set of built-in data types (as in the case of SMI) and also allows data modelers to express constraints that must be satisfied by a valid NETCONF configuration—a powerful aid in helping ensure that NETCONF configurations satisfy specified correctness and consistency constraints. YANG is also used to specify NETCONF notifications.

<a id="b46"></a>

A fuller discussion of YANG is beyond our scope here. For more information, we refer the interested reader to the excellent book \[Claise 2019\].
