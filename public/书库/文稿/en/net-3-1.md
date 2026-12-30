# 3.1 Introduction and Transport-Layer Services

原版第 249–255 页 · [中文](../zh/net-3-1.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-3-1.html)

参校 · 中文第 8 版第 137 页 · 3.1 概述和运输层服务

<a id="b0"></a>

In the previous two chapters, we touched on the role of the transport layer and the services that it provides. Let’s quickly review what we have already learned about the transport layer.

<a id="b1"></a>

A transport-layer protocol provides for <strong>logical communication</strong> between application processes running on different hosts. By <em>logical communication</em>, we mean that from an application’s perspective, it is as if the hosts running the processes were directly connected; in reality, the hosts may be on opposite sides of the planet, connected via numerous routers and a wide range of link types. Application processes use the logical communication provided by the transport layer to send messages to each other, free from the worry of the details of the physical infrastructure used to carry these messages. [Figure 3.1](net-3-1.md#b3) illustrates the notion of logical communication.

<a id="b3"></a>

![Figure 3.1 · Logical communication at the transport layer — The home laptop and the enterprise server communicate logically through their transport layers. Each of the five routers on the path has only the network, link and physical layers.](../../assets/net/drawings/fig-3-1-en.svg)

<a id="b2"></a>

[Figure 3.1](net-3-1.md#b3): The transport layer provides logical rather than physical communication between application processes

<a id="b4"></a>

As shown in [Figure 3.1](net-3-1.md#b3), transport-layer protocols are implemented in the end systems but not in network routers. On the sending side, the transport layer converts the application-layer messages it receives from a sending application process into transport-layer packets, known as transport-layer <strong>segments</strong> in Internet terminology. We learned in [Section 1.5.2](net-1-5.md#b30) that this is done by (possibly) breaking the application messages into smaller chunks and adding a transport-layer header to each chunk to create the transport-layer segment. The transport layer then passes the segment to the network layer at the sending end system, where the segment is encapsulated within a network-layer packet (a datagram) and sent to the destination. It’s important to note that network routers act only on the network-layer fields of the datagram; that is, they do not examine the fields of the transport-layer segment encapsulated with the datagram. On the receiving side, the network layer extracts the transport-layer segment from the datagram and passes the segment up to the transport layer. The transport layer then processes the received segment, making the data in the segment available to the receiving application.

<a id="b5"></a>

More than one transport-layer protocol may be available to network applications. For example, the Internet has two protocols—TCP and UDP. Each of these protocols provides a different set of transport-layer services to the invoking application.

<a id="b6"></a>

## 3.1.1 Relationship Between Transport and Network Layers

<a id="b7"></a>

Recall that the transport layer lies just above the network layer in the protocol stack. Whereas a transport-layer protocol provides logical communication between <em>processes</em> running on different hosts, a network-layer protocol provides logical-communication between <em>hosts</em>. This distinction is subtle but important. Let’s examine this distinction with the aid of a household analogy.

<a id="b8"></a>

Consider two houses, one on the East Coast and the other on the West Coast, with each house being home to a dozen kids. The kids in the East Coast household are cousins of the kids in the West Coast household. The kids in the two households love to write to each other—each kid writes each cousin every week, with each letter delivered by the traditional postal service in a separate envelope. Thus, each household sends <span style="border-bottom:1px dotted currentColor" data-gap="251-1">144</span> letters to the other household every week. (These kids would save a lot of money if they had e-mail!) In each of the households, there is one kid—Ann in the West Coast house and Bill in the East Coast house—responsible for mail collection and mail distribution. Each week Ann visits all her brothers and sisters, collects the mail, and gives the mail to a postal-service mail carrier, who makes daily visits to the house. When letters arrive at the West Coast house, Ann also has the job of distributing the mail to her brothers and sisters. Bill has a similar job on the East Coast.

> 中文第 8 版第 138 页　旧版中每户有 12 个孩子，每个孩子给对方家庭的 12 个孩子各写一封信，所以每户每周寄出 144 封。

<a id="b9"></a>

In this example, the postal service provides logical communication between the two houses—the postal service moves mail from house to house, not from person to person. On the other hand, Ann and Bill provide logical communication among the cousins—Ann and Bill pick up mail from, and deliver mail to, their brothers and sisters. Note that from the cousins’ perspective, Ann and Bill <em>are</em> the mail service, even though Ann and Bill are only a part (the end-system part) of the end-to-end delivery process. This household example serves as a nice analogy for explaining how the transport layer relates to the network layer:

> 中文第 8 版第 139 页　旧版把信封里的信、孩子和家庭分别比作应用层报文、进程和主机。安和比尔在各自家里收发信件，对应传输层协议，家庭之间的邮政服务对应网络层协议。

<a id="b10"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="252-1">Five correspondences</span>

| Network communication | Household analogy |
| --- | --- |
| Application messages | letters in envelopes |
| Processes | cousins |
| Hosts (end systems) | houses |
| Transport-layer protocol | Ann and Bill |
| Network-layer protocol | postal service (including trucks) |

<a id="b11"></a>

Continuing with this analogy, note that Ann and Bill do all their work within their respective homes; they are not involved, for example, in sorting mail in any intermediate mail center or in moving mail from one mail center to another. Similarly, transport-layer protocols live in the end systems. Within an end system, a transport protocol moves messages from application processes to the network edge (that is, the network layer) and vice versa, but it doesn’t have any say about how the messages are moved within the network core. In fact, as illustrated in [Figure 3.1](net-3-1.md#b3), intermediate routers neither act on, nor recognize, any information that the transport layer may have added to the application messages.

<a id="b12"></a>

Continuing with our family saga, suppose now that when Ann and Bill go on vacation, another cousin pair—say, Susan and Harvey—substitute for them and provide the household-internal collection and delivery of mail. Unfortunately for the two families, Susan and Harvey do not do the collection and delivery in exactly the same way as Ann and Bill. Being younger kids, Susan and Harvey pick up and drop off the mail less frequently and occasionally lose letters (which are sometimes chewed up by the family dog). Thus, the cousin-pair Susan and Harvey do not provide the same set of services (that is, the same service model) as Ann and Bill. In an analogous manner, a computer network may make available multiple transport protocols, with each protocol offering a different service model to applications.

<a id="b13"></a>

The possible services that Ann and Bill can provide are clearly constrained by the possible services that the postal service provides. For example, if the postal service doesn’t provide a maximum bound on how long it can take to deliver mail between the two houses (for example, three days), then there is no way that Ann and Bill can guarantee a maximum delay for mail delivery between any of the cousin pairs. In a similar manner, the services that a transport protocol can provide are often constrained by the service model of the underlying network-layer protocol. If the network-layer protocol cannot provide delay or bandwidth guarantees for transport-layer segments sent between hosts, then the transport-layer protocol cannot provide delay or bandwidth guarantees for application messages sent between processes.

<a id="b14"></a>

Nevertheless, certain services <em>can</em> be offered by a transport protocol even when the underlying network protocol doesn’t offer the corresponding service at the network layer. For example, as we’ll see in this chapter, a transport protocol can offer reliable data transfer service to an application even when the underlying network protocol is unreliable, that is, even when the network protocol loses, garbles, or duplicates packets. As another example (which we’ll explore in [Chapter 8](net-8.md) when we discuss network security), a transport protocol can use encryption to guarantee that application messages are not read by intruders, even when the network layer cannot guarantee the confidentiality of transport-layer segments.

<a id="b15"></a>

## 3.1.2 Overview of the Transport Layer in the Internet

<a id="b16"></a>

Recall that the Internet makes two distinct transport-layer protocols available to the application layer. One of these protocols is <strong>UDP</strong> (User Datagram Protocol), which provides an unreliable, connectionless service to the invoking application. The second of these protocols is <strong>TCP</strong> (Transmission Control Protocol), which provides a reliable, connection-oriented service to the invoking application. When designing a network application, the application developer must specify one of these two transport protocols. As we saw in [Section 2.6](net-2-6.md), the application developer selects between UDP and TCP when creating sockets.

<a id="b17"></a>

To simplify terminology, we refer to the transport-layer packet as a <em>segment</em>. We mention, however, that the Internet literature (for example, the RFCs) also refers to the transport-layer packet for TCP as a segment but often refers to the packet for UDP as a datagram. However, this same Internet literature also uses the term <em>datagram</em> for the network-layer packet! For an introductory book on computer networking such as this, we believe that it is less confusing to refer to both TCP and UDP packets as segments, and reserve the term <em>datagram</em> for the network-layer packet.

<a id="b18"></a>

Before proceeding with our brief introduction of UDP and TCP, it will be useful to say a few words about the Internet’s network layer. (We’ll learn about the network layer in detail in [Chapters 4](net-4.md) and [5](net-5.md).) The Internet’s network-layer protocol has a name—IP, for Internet Protocol. IP provides logical communication between hosts. The IP service model is a <strong>best-effort delivery service</strong>. This means that IP makes its “best effort” to deliver segments between communicating hosts, <em>but it makes no guarantees.</em> In particular, it does not guarantee segment delivery, it does not guarantee orderly delivery of segments, and it does not guarantee the integrity of the data in the segments. For these reasons, IP is said to be an <strong>unreliable service</strong>. We also mention here that every host has at least one network-layer address, a so-called IP address. We’ll examine IP addressing in detail in [Chapter 4](net-4.md); for this chapter we need only keep in mind that each host has an IP address.

<a id="b19"></a>

Having taken a glimpse at the IP service model, let’s now summarize the service models provided by UDP and TCP. The most fundamental responsibility of UDP and TCP is to extend IP’s delivery service between two end systems to a delivery service between two processes running on the end systems. Extending host-to-host delivery to process-to-process delivery is called <strong>transport-layer multiplexing</strong> and <strong>demultiplexing</strong>. We’ll discuss transport-layer multiplexing and demultiplexing in the next section. UDP and TCP also provide integrity checking by including error-detection fields in their segments’ headers. These two minimal transport-layer services—process-to-process data delivery and error checking—are the only two services that UDP provides! In particular, like IP, UDP is an unreliable service—it does not guarantee that data sent by one process will arrive intact (or at all!) to the destination process. UDP is discussed in detail in [Section 3.3](net-3-3.md).

<a id="b20"></a>

TCP, on the other hand, offers several additional services to applications. First and foremost, it provides <strong>reliable data transfer</strong>. Using flow control, sequence numbers, acknowledgments, and timers (techniques we’ll explore in detail in this chapter), TCP ensures that data is delivered from sending process to receiving process, correctly and in order. TCP thus converts IP’s unreliable service between end systems into a reliable data transport service between processes. TCP also provides <strong>congestion control</strong>. Congestion control is not so much a service provided to the invoking application as it is a service for the Internet as a whole, a service for the general good. This is done by regulating the rate at which the sending sides of TCP connections can send traffic into the network. UDP traffic, on the other hand, is unregulated. An application using UDP transport can send at any rate it pleases, for as long as it pleases.

<a id="b21"></a>

A protocol that provides reliable data transfer and congestion control is necessarily complex. We’ll need several sections to cover the principles of reliable data transfer and congestion control, and additional sections to cover the TCP protocol itself. These topics are investigated in [Sections 3.4](net-3-4.md) through [3.7](net-3-7.md). The approach taken in this chapter is to alternate between basic principles and the TCP protocol. For example, we’ll first discuss reliable data transfer in a general setting and then discuss how TCP specifically provides reliable data transfer. Similarly, we’ll first discuss congestion control in a general setting and then discuss how various versions of TCP perform congestion control. But before getting into all this good stuff, let’s first look at transport-layer multiplexing and demultiplexing.
