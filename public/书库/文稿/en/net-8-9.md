# 8.9 Operational Security: Firewalls and Intrusion Detection Systems

原版第 893–908 页 · [中文](../zh/net-8-9.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-8-9.html)

参校 · 中文第 8 版第 458 页 · 8.9 防火墙和入侵检测

<a id="b0"></a>

We’ve seen throughout this chapter that the Internet is not a very safe place—bad guys are out there, wreaking all sorts of havoc. Given the hostile nature of the Internet, let’s now consider an organization’s network and the network administrator who administers it. From a network administrator’s point of view, the world divides quite neatly into two camps—the good guys (who belong to the organization’s network, and who should be able to access resources inside the organization’s network in a relatively unconstrained manner) and the bad guys (everyone else, whose access to network resources must be carefully scrutinized). In many organizations, ranging from medieval castles to modern corporate office buildings, there is a single point of entry/exit where both good guys and bad guys entering and leaving the organization are security-checked. In a castle, this was done at a gate at one end of the drawbridge; in a corporate building, this is done at the security desk. In a computer network, when traffic entering/leaving a network is security-checked, logged, dropped, or forwarded, it is done by operational devices known as firewalls, intrusion detection systems (IDSs), and intrusion prevention systems (IPSs).

<a id="b1"></a>

## 8.9.1 Firewalls

<a id="b2"></a>

A <strong>firewall</strong> is a combination of hardware and software that isolates an organization’s internal network from the Internet at large, allowing some packets to pass and blocking others. A firewall allows a network administrator to control access between the outside world and resources within the administered network by managing the traffic flow to and from these resources. A firewall has three goals:

<a id="b3"></a>

- <em>All traffic from outside to inside, and vice versa, passes through the firewall</em>. [Figure 8.34](net-8-9.md#b7) shows a firewall, sitting squarely at the boundary between the administered network and the rest of the Internet. While large organizations may use multiple levels of firewalls or distributed firewalls \[Skoudis 2006\], locating a firewall at a single access point to the network, as shown in [Figure 8.34](net-8-9.md#b7), makes it easier to manage and enforce a security-access policy.

<a id="b4"></a>

- <em>Only authorized traffic, as defined by the local security policy, will be allowed to pass</em>. With all traffic entering and leaving the institutional network passing through the firewall, the firewall can restrict access to authorized traffic.

<a id="b5"></a>

- <em>The firewall itself is immune to penetration</em>. The firewall itself is a device connected to the network. If not designed or installed properly, it can be compromised, in which case it provides only a false sense of security (which is worse than no firewall at all!).

<a id="b7"></a>

![Figure 8.34 · Firewall placement between the administered network and the outside world — The firewall sits between the administered network and the public Internet.](../../assets/net/drawings/fig-8-34-en.svg)

<a id="b6"></a>

[Figure 8.34](net-8-9.md#b7): Firewall placement between the administered network and the outside world

<a id="b8"></a>

Palo Alto Networks, Cisco and Check Point are two of the leading firewall vendors today. Furthermore, as discussed in [Chapters 4](net-4.md) and [5](net-5.md), firewalls are now frequently implemented in routers and controlled remotely using SDNs.

<a id="b9"></a>

Firewalls can be classified in three categories: <strong>traditional packet filters</strong>, <strong>stateful filters</strong>, and <strong>application gateways</strong>. We’ll cover each of these in turn in the following subsections.

<a id="b10"></a>

### Traditional Packet Filters

<a id="b11"></a>

As shown in [Figure 8.34](net-8-9.md#b7), an organization typically has a gateway router connecting its internal network to its ISP (and hence to the larger public Internet). All traffic leaving and entering the internal network passes through this router, and it is at this router where <strong>packet filtering</strong> occurs. A packet filter examines each datagram in isolation, determining whether the datagram should be allowed to pass or should be dropped based on administrator-specific rules. Filtering decisions are typically based on:

<a id="b12"></a>

- IP source or destination address

<a id="b13"></a>

- Protocol type in IP datagram field: TCP, UDP, ICMP, OSPF, and so on

<a id="b14"></a>

- TCP or UDP source and destination port

<a id="b15"></a>

- TCP flag bits: SYN, ACK, and so on

<a id="b16"></a>

- ICMP message type

<a id="b17"></a>

- Different rules for datagrams leaving and entering the network

<a id="b18"></a>

- Different rules for the different router interfaces

<a id="b19"></a>

A network administrator configures the firewall based on the policy of the organization. The policy may take user productivity and bandwidth usage into account as well as the security concerns of an organization. [Table 8.5](net-8-9.md#b20) lists a number of possible polices an organization may have, and how they would be addressed with a packet filter. For example, if the organization doesn’t want any incoming TCP connections except those for its public Web server, it can block all incoming TCP SYN segments except TCP SYN segments with destination port <span data-gap="896-1">[…]</span> and the destination IP address corresponding to the Web server. If the organization doesn’t want its users to monopolize access bandwidth with Internet radio applications, it can block all not-critical UDP traffic (since Internet radio is often sent over UDP). If the organization doesn’t want its internal network to be mapped (tracerouted) by an outsider, it can block all ICMP TTL expired messages leaving the organization’s network.

<a id="b20"></a>

Table 8.5: Policies and corresponding filtering rules for an organization’s network 130.207/16 with Web server at 130.207.244.203

<a id="b21"></a>

| Policy | Firewall Setting |
| --- | --- |
| No outside Web access. | Drop all outgoing packets to any IP address, port <span style="border-bottom:1px dotted currentColor" data-gap="896-3">80</span>. |
| No incoming TCP connections, except those for organization’s public Web server only. | Drop all incoming TCP SYN packets to any IP except <span style="border-bottom:1px dotted currentColor" data-gap="896-4">130.207.244.203</span>, port <span style="border-bottom:1px dotted currentColor" data-gap="896-5">80</span>. |
| Prevent Web-radios from eating up the available bandwidth. | Drop all incoming UDP packets—except DNS packets. |
| Prevent your network from being used for a smurf DoS attack. | Drop all ICMP ping packets going to a “broadcast” address (eg <span data-gap="896-6">[…]</span>). |
| Prevent your network from being tracerouted. | Drop all outgoing ICMP TTL expired traffic. |

<a id="b22"></a>

A filtering policy can be based on a combination of addresses and port numbers. For example, a filtering router could forward all Telnet datagrams (those with a port number of <span data-gap="896-2">[…]</span>) except those going to and coming from a list of specific IP addresses. This policy permits Telnet connections to and from hosts on the allowed list. Unfortunately, basing the policy on external addresses provides no protection against datagrams that have had their source addresses spoofed. Filtering can also be based on whether or not the TCP ACK bit is set. This trick is quite useful if an organization wants to let its internal clients connect to external servers but wants to prevent external clients from connecting to internal servers. Recall from [Section 3.5](net-3-5.md) that the first segment in every TCP connection has the ACK bit set to <span data-gap="897-1">[…]</span>, whereas all the other segments in the connection have the ACK bit set to <span data-gap="897-2">[…]</span>. Thus, if an organization wants to prevent external clients from initiating connections to internal servers, it simply filters all incoming segments with the ACK bit set to <span data-gap="897-3">[…]</span>. This policy kills all TCP connections originating from the outside, but permits connections originating internally.

<a id="b23"></a>

Firewall rules are implemented in routers with access control lists, with each router interface having its own list. An example of an access control list for an organization <span data-gap="897-4">[…]</span> is shown in [Table 8.6](net-8-9.md#b24). This access control list is for an interface that connects the router to the organization’s external ISPs. Rules are applied to each datagram that passes through the interface from top to bottom. The first two rules together allow internal users to surf the Web: The first rule allows any TCP packet with destination port <span style="border-bottom:1px dotted currentColor" data-gap="897-5">80</span> to leave the organization’s network; the second rule allows any TCP packet with source port <span style="border-bottom:1px dotted currentColor" data-gap="897-6">80</span> and the ACK bit set to enter the organization’s network. Note that if an external source attempts to establish a TCP connection with an internal host, the connection will be blocked, even if the source or destination port is <span style="border-bottom:1px dotted currentColor" data-gap="897-7">80</span>. The second two rules together allow DNS packets to enter and leave the organization’s network. In summary, this rather restrictive access control list blocks all traffic except Web traffic initiated from within the organization and DNS traffic. \[SEI Best Practices 2017\] discusses best practices for network border protection at firewalls.

<a id="b24"></a>

Table 8.6: An access control list for a router interface

<a id="b25"></a>

| action | source address | dest address | protocol | source port | dest port | flag bit |
| --- | --- | --- | --- | --- | --- | --- |
| allow | <span data-gap="898-3">[…]</span> | outside of <span data-gap="898-4">[…]</span> | TCP | <span data-gap="898-5">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="898-6">80</span> | any |
| allow | outside of <span data-gap="898-7">[…]</span> | <span data-gap="898-8">[…]</span> | TCP | <span style="border-bottom:1px dotted currentColor" data-gap="898-9">80</span> | <span data-gap="898-10">[…]</span> | ACK |
| allow | <span data-gap="898-11">[…]</span> | outside of <span data-gap="898-12">[…]</span> | UDP | <span data-gap="898-13">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="898-14">53</span> | — |
| <span data-gap="898-15">[…]</span> | <span data-gap="898-16">[…]</span> | <span data-gap="898-17">[…]</span> | <span data-gap="898-18">[…]</span> | <span data-gap="898-19">[…]</span> | <span data-gap="898-20">[…]</span> | <span data-gap="898-21">[…]</span> |

<a id="b26"></a>

Readers with sharp memories may recall we encountered access control lists similar to [Table 8.6](net-8-9.md#b24) when we studied generalized forwarding in [Section 4.4.3](net-4-4.md#b26) of [Chapter 4](net-4.md). Indeed, we provided an example there of how generalized forwarding rules can be used to build a packet-filtering firewall.

<a id="b27"></a>

### Stateful Packet Filters

<a id="b28"></a>

In a traditional packet filter, filtering decisions are made on each packet in isolation. Stateful filters actually track TCP connections, and use this knowledge to make filtering decisions.

<a id="b29"></a>

To understand stateful filters, let’s reexamine the access control list in [Table 8.6](net-8-9.md#b24). Although rather restrictive, the access control list in [Table 8.6](net-8-9.md#b24) nevertheless allows any packet arriving from the outside with <span data-gap="898-1">[…]</span> and source port <span data-gap="898-2">[…]</span> to get through the filter. Such packets could be used by attackers in attempts to crash internal systems with malformed packets, carry out denial-of-service attacks, or map the internal network. The naive solution is to block TCP ACK packets as well, but such an approach would prevent the organization’s internal users from surfing the Web.

<a id="b30"></a>

Stateful filters solve this problem by tracking all ongoing TCP connections in a connection table. This is possible because the firewall can observe the beginning of a new connection by observing a three-way handshake (SYN, SYNACK, and ACK); and it can observe the end of a connection when it sees a FIN packet for the connection. The firewall can also (conservatively) assume that the connection is over when it hasn’t seen any activity over the connection for, say, 60 seconds. An example connection table for a firewall is shown in [Table 8.7](net-8-9.md#b31). This connection table indicates that there are currently three ongoing TCP connections, all of which have been initiated from within the organization. Additionally, the stateful filter includes a new column, “check connection,” in its access control list, as shown in [Table 8.8](net-8-9.md#b33). Note that [Table 8.8](net-8-9.md#b33) is identical to the access control list in [Table 8.6](net-8-9.md#b24), except now it indicates that the connection should be checked for two of the rules.

<a id="b31"></a>

Table 8.7: Connection table for stateful filter

<a id="b32"></a>

| source address | dest address | source port | dest port |
| --- | --- | --- | --- |
| <span data-gap="899-1">[…]</span> | <span data-gap="899-2">[…]</span> | <span data-gap="899-3">[…]</span> | <span data-gap="899-4">[…]</span> |
| <span data-gap="899-5">[…]</span> | <span data-gap="899-6">[…]</span> | <span data-gap="899-7">[…]</span> | <span data-gap="899-8">[…]</span> |
| <span data-gap="899-9">[…]</span> | <span data-gap="899-10">[…]</span> | <span data-gap="899-11">[…]</span> | <span data-gap="899-12">[…]</span> |

<a id="b33"></a>

Table 8.8: Access control list for stateful filter

<a id="b34"></a>

| action | source address | dest address | protocol | source port | dest port | flag bit | check conxion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| allow | <span data-gap="899-13">[…]</span> | outside of <span data-gap="899-14">[…]</span> | TCP | <span data-gap="899-15">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="899-16">80</span> | any |   |
| allow | outside of <span data-gap="899-17">[…]</span> | <span data-gap="899-18">[…]</span> | TCP | <span style="border-bottom:1px dotted currentColor" data-gap="899-19">80</span> | <span data-gap="899-20">[…]</span> | ACK | X |
| allow | <span data-gap="899-21">[…]</span> | outside of <span data-gap="899-22">[…]</span> | UDP | <span data-gap="899-23">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="899-24">53</span> | — |   |
| allow | outside of <span data-gap="899-25">[…]</span> | <span data-gap="899-26">[…]</span> | UDP | <span style="border-bottom:1px dotted currentColor" data-gap="899-27">53</span> | <span data-gap="899-28">[…]</span> | — | X |

<a id="b35"></a>

Let’s walk through some examples to see how the connection table and the extended access control list work hand-in-hand. Suppose an attacker attempts to send a malformed packet into the organization’s network by sending a datagram with TCP source port <span data-gap="900-1">[…]</span> and with the ACK flag set. Further suppose that this packet has source port number <span data-gap="900-2">[…]</span> and source IP address <span data-gap="900-3">[…]</span>. When this packet reaches the firewall, the firewall checks the access control list in [Table 8.7](net-8-9.md#b31), which indicates that the connection table must also be checked before permitting this packet to enter the organization’s network. The firewall duly checks the connection table, sees that this packet is not part of an ongoing TCP connection, and rejects the packet. As a second example, suppose that an internal user wants to surf an external Web site. Because this user first sends a TCP SYN segment, the user’s TCP connection gets recorded in the connection table. When the Web server sends back packets (with the ACK bit necessarily set), the firewall checks the table and sees that a corresponding connection is in progress. The firewall will thus let these packets pass, thereby not interfering with the internal user’s Web surfing activity.

<a id="b36"></a>

### Application Gateway

<a id="b37"></a>

In the examples above, we have seen that packet-level filtering allows an organization to perform coarse-grain filtering on the basis of the contents of IP and TCP/UDP headers, including IP addresses, port numbers, and acknowledgment bits. But what if an organization wants to provide, say, an SSH service to a restricted set of internal users (as opposed to IP addresses)? And what if the organization wants such privileged users to authenticate themselves first before being allowed to create SSH sessions to the outside world? Such tasks are beyond the capabilities of traditional and stateful filters. Indeed, information about the identity of the internal users is application-layer data and is not included in the IP/TCP/UDP headers.

<a id="b38"></a>

To have finer-level security, firewalls must combine packet filters with application gateways. Application gateways look beyond the IP/TCP/UDP headers and make policy decisions based on application data. An <strong>application gateway</strong> is an application-specific server through which all application data (inbound and outbound) must pass. Multiple application gateways can run on the same host, but each gateway is a separate server with its own processes.

<a id="b39"></a>

To get some insight into application gateways, let’s design a firewall that allows only a restricted set of internal users to SSH outside and prevents all external clients from SSH inside. Such a policy can be accomplished by implementing a combination of a packet filter (in a router) and a SSH application gateway, as shown in [Figure 8.35](net-8-9.md#b41). The router’s filter is configured to block all SSH connections except those that originate from the IP address of the application gateway. Such a filter configuration forces all outbound SSH connections to pass through the application gateway. Consider now an internal user who wants to SSH to the outside world. The user must first set up a Telnet session with the application gateway. An application running in the gateway, which listens for incoming SSH sessions, prompts the user for a user ID and password. When the user supplies this information, the application gateway checks to see if the user has permission to SSH to the outside world. If not, the SSH connection from the internal user to the gateway is terminated by the gateway. If the user has permission, then the gateway (1) prompts the user for the host name of the external host to which the user wants to connect, (2) sets up a SSH session between the gateway and the external host, and (3) relays to the external host all data arriving from the user, and relays to the user all data arriving from the external host. Thus, the SSH application gateway not only performs user authorization but also acts as a SSH server and a SSH client, relaying information between the user and the remote SSH server. Note that the filter will permit step 2 because the gateway initiates the SSH connection to the outside world.

<a id="b41"></a>

![Figure 8.35 · Firewall consisting of an application gateway and a filter — Two SSH sessions meet at the application gateway.](../../assets/net/drawings/fig-8-35-en.svg)

<a id="b40"></a>

[Figure 8.35](net-8-9.md#b41): Firewall consisting of an application gateway and a filter

<a id="b42"></a>

### Case History

<a id="b43"></a>

#### Anonymity and Privacy

<a id="b44"></a>

Suppose you want to visit a controversial Web site (for example, a political activist site) and you (1) don’t want to reveal your IP address to the Web site, (2) don’t want your local ISP (which may be your home or office ISP) to know that you are visiting the site, and (3) don’t want your local ISP to see the data you are exchanging with the site. If you use the traditional approach of connecting directly to the Web site without any encryption, you fail on all three counts. Even if you use TLS, you fail on the first two counts: Your source IP address is presented to the Web site in every datagram you send; and the destination address of every packet you send can easily be sniffed by your local ISP.

<a id="b45"></a>

To obtain privacy and anonymity, you can instead use a combination of a trusted proxy server and TLS, as shown in [Figure 8.36](net-8-9.md#b47). With this approach, you first make an TLS connection to the trusted proxy. You then send, into this TLS connection, an HTTP request for a page at the desired site. When the proxy receives the TLS-encrypted HTTP request, it decrypts the request and forwards the cleartext HTTP request to the Web site. The Web site then responds to the proxy, which in turn forwards the response to you over TLS. Because the Web site only sees the IP address of the proxy, and not of your client’s address, you are indeed obtaining anonymous access to the Web site. And because all traffic between you and the proxy is encrypted, your local ISP cannot invade your privacy by logging the site you visited or recording the data you are exchanging. Many companies today (such as proxify.com) make available such proxy services.

<a id="b47"></a>

![Figure 8.36 · Providing anonymity and privacy with a proxy — The path from Alice to the proxy is marked TLS. The next segment is marked cleartext.](../../assets/net/drawings/fig-8-36-en.svg)

<a id="b46"></a>

[Figure 8.36](net-8-9.md#b47): Providing anonymity and privacy with a proxy

<a id="b48"></a>

Of course, in this solution, your proxy knows everything: It knows your IP address and the IP address of the site you’re surfing; and it can see all the traffic in cleartext exchanged between you and the Web site. Such a solution, therefore, is only as good as the trustworthiness of the proxy. A more robust approach, taken by the TOR anonymizing and privacy service, is to route your traffic through a series of non-colluding proxy servers \[TOR 2020\]. In particular, TOR allows independent individuals to contribute proxies to its proxy pool. When a user connects to a server using TOR, TOR randomly chooses (from its proxy pool) a chain of three proxies and routes all traffic between client and server over the chain. In this manner, assuming the proxies do not collude, no one knows that communication took place between your IP address and the target Web site. Furthermore, although cleartext is sent between the last proxy and the server, the last proxy doesn’t know what IP address is sending and receiving the cleartext.

<a id="b49"></a>

Application gateways do not come without their disadvantages. First, a different application gateway is needed for each application. Second, there is a performance penalty to be paid, since all data will be relayed via the gateway. This becomes a concern particularly when multiple users or applications are using the same gateway machine. Finally, the client software must know how to contact the gateway when the user makes a request, and must know how to tell the application gateway what external server to connect to.

<a id="b50"></a>

## 8.9.2 Intrusion Detection Systems

<a id="b51"></a>

We’ve just seen that a packet filter (traditional and stateful) inspects IP, TCP, UDP, and ICMP header fields when deciding which packets to let pass through the firewall. However, to detect many attack types, we need to perform <strong>deep packet inspection</strong>, that is, look beyond the header fields and into the actual application data that the packets carry. As we saw in [Section 8.9.1](net-8-9.md#b1), application gateways often do deep packet inspection. But an application gateway only does this for a specific application.

<a id="b52"></a>

Clearly, there is a niche for yet another device—a device that not only examines the headers of all packets passing through it (like a packet filter), but also performs deep packet inspection (unlike a packet filter). When such a device observes a suspicious packet, or a suspicious series of packets, it could prevent those packets from entering the organizational network. Or, because the activity is only deemed as suspicious, the device could let the packets pass, but send alerts to a network administrator, who can then take a closer look at the traffic and take appropriate actions. A device that generates alerts when it observes potentially malicious traffic is called an <strong>intrusion detection system (IDS)</strong>. A device that filters out suspicious traffic is called an <strong>intrusion prevention system (IPS)</strong>. In this section we study both systems—IDS and IPS—together, since the most interesting technical aspect of these systems is how they detect suspicious traffic (and not whether they send alerts or drop packets). We will henceforth collectively refer to IDS systems and IPS systems as IDS systems.

<a id="b53"></a>

An IDS can be used to detect a wide range of attacks, including network mapping (emanating, for example, from nmap), port scans, TCP stack scans, DoS bandwidth-flooding attacks, worms and viruses, OS vulnerability attacks, and application vulnerability attacks. (See [Section 1.6](net-1-6.md) for a survey of network attacks.) Today, thousands of organizations employ IDS systems. Many of these deployed systems are proprietary, marketed by Palo Alto Networks, Check Point, and other security and router/switch equipment vendors. But many of the deployed IDS systems are public-domain systems, such as the immensely popular Snort IDS system (which we’ll discuss shortly).

<a id="b54"></a>

An organization may deploy one or more IDS sensors in its organizational network. [Figure 8.37](net-8-9.md#b56) shows an organization that has three IDS sensors. When multiple sensors are deployed, they typically work in concert, sending information about suspicious traffic activity to a central IDS processor, which collects and integrates the information and sends alarms to network administrators when deemed appropriate. In [Figure 8.37](net-8-9.md#b56), the organization has partitioned its network into two regions: a high-security region, protected by a packet filter and an application gateway and monitored by IDS sensors; and a lower-security region—referred to as the <strong>demilitarized zone (DMZ)</strong>—which is protected only by the packet filter, but also monitored by IDS sensors. Note that the DMZ includes the organization’s servers that need to communicate with the outside world, such as its public Web server and its authoritative DNS server.

<a id="b56"></a>

![Figure 8.37 · An organization deploying a filter, an application gateway, and IDS sensors — Two IDS sensors on the internal network and a third on the link to the demilitarized zone.](../../assets/net/drawings/fig-8-37-en.svg)

<a id="b55"></a>

[Figure 8.37](net-8-9.md#b56): An organization deploying a filter, an application gateway, and IDS sensors

<a id="b57"></a>

You may be wondering at this stage, why multiple IDS sensors? Why not just place one IDS sensor just behind the packet filter (or even integrated with the packet filter) in [Figure 8.37](net-8-9.md#b56)? We will soon see that an IDS not only needs to do deep packet inspection, but must also compare each passing packet with tens of thousands of “signatures”; this can be a significant amount of processing, particularly if the organization receives Gigabits/sec of traffic from the Internet. By placing the IDS sensors further downstream, each sensor sees only a fraction of the organization’s traffic, and can more easily keep up. Nevertheless, high-performance IDS and IPS systems are available today, and many organizations can actually get by with just one sensor located near its access router.

<a id="b58"></a>

IDS systems are broadly classified as either <strong>signature-based systems</strong> or <strong>anomaly-based systems</strong>. A signature-based IDS maintains an extensive database of attack signatures. Each signature is a set of rules pertaining to an intrusion activity. A signature may simply be a list of characteristics about a single packet (e.g., source and destination port numbers, protocol type, and a specific string of bits in the packet payload) or may relate to a series of packets. The signatures are normally created by skilled network security engineers who research known attacks. An organization’s network administrator can customize the signatures or add its own to the database.

<a id="b59"></a>

Operationally, a signature-based IDS sniffs every packet passing by it, comparing each sniffed packet with the signatures in its database. If a packet (or series of packets) matches a signature in the database, the IDS generates an alert. The alert could be sent to the network administrator in an e-mail message, could be sent to the network management system, or could simply be logged for future inspection.

<a id="b60"></a>

Signature-based IDS systems, although widely deployed, have a number of limitations. Most importantly, they require previous knowledge of the attack to generate an accurate signature. In other words, a signature-based IDS is completely blind to new attacks that have yet to be recorded. Another disadvantage is that even if a signature is matched, it may not be the result of an attack, so that a false alarm is generated. Finally, because every packet must be compared with an extensive collection of signatures, the IDS can become overwhelmed with processing and actually fail to detect many malicious packets.

<a id="b61"></a>

An anomaly-based IDS creates a traffic profile as it observes traffic in normal operation. It then looks for packet streams that are statistically unusual, for example, an inordinate percentage of ICMP packets or a sudden exponential growth in port scans and ping sweeps. The great thing about anomaly-based IDS systems is that they don’t rely on previous knowledge about existing attacks—that is, they can potentially detect new, undocumented attacks. On the other hand, it is an extremely challenging problem to distinguish between normal traffic and statistically unusual traffic. To date, most IDS deployments are primarily signature-based, although some include some anomaly-based features.

<a id="b62"></a>

### Snort

<a id="b63"></a>

Snort is a public-domain, open source IDS with hundreds of thousands of existing deployments \[Snort 2012; Koziol 2003\]. It can run on Linux, UNIX, and Windows platforms. It uses the generic sniffing interface libpcap, which is also used by Wireshark and many other packet sniffers. It can easily handle <span data-gap="907-1">[…]</span> of traffic; for installations with Gibabit/sec traffic rates, multiple Snort sensors may be needed.

<a id="b64"></a>

To gain some insight into Snort, let’s take a look at an example of a Snort signature:

<a id="b65"></a>

```
alert icmp $EXTERNAL_NET any -> $HOME_NET any
(msg:”ICMP PING NMAP”; dsize: 0; itype: 8;)
```

<a id="b66"></a>

This signature is matched by any ICMP packet that enters the organization’s network (`$HOME_NET`) from the outside (`$EXTERNAL_NET`), is of type 8 (ICMP ping), and has an empty payload <span data-gap="908-1">[…]</span>. Since nmap (see [Section 1.6](net-1-6.md)) generates ping packets with these specific characteristics, this signature is designed to detect nmap ping sweeps. When a packet matches this signature, Snort generates an alert that includes the message “`ICMP PING NMAP`”.

<a id="b67"></a>

Perhaps what is most impressive about Snort is the vast community of users and security experts that maintain its signature database. Typically, within a few hours of a new attack, the Snort community writes and releases an attack signature, which is then downloaded by the hundreds of thousands of Snort deployments distributed around the world. Moreover, using the Snort signature syntax, network administrators can tailor the signatures to their own organization’s needs by either modifying existing signatures or creating entirely new ones.
