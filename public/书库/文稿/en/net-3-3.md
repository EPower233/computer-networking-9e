# 3.3 Connectionless Transport: UDP

原版第 267–275 页 · [中文](../zh/net-3-3.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-3-3.html)

参校 · 中文第 8 版第 146 页 · 3.3 无连接运输 UDP

<a id="b0"></a>

In this section, we’ll take a close look at UDP, how it works, and what it does. We encourage you to refer back to [Section 2.1](net-2-1.md), which includes an overview of the UDP service model, and to [Section 2.6.1](net-2-6.md#b6), which discusses socket programming using UDP.

<a id="b1"></a>

To motivate our discussion about UDP, suppose you were interested in designing a no-frills, bare-bones transport protocol. How might you go about doing this? You might first consider using a vacuous transport protocol. In particular, on the sending side, you might consider taking the messages from the application process and passing them directly to the network layer; and on the receiving side, you might consider taking the messages arriving from the network layer and passing them directly to the application process. But as we learned in the previous section, we have to do a little more than nothing! At the very least, the transport layer has to provide a multiplexing/demultiplexing service in order to pass data between the network layer and the correct application-level process.

<a id="b2"></a>

UDP, defined in \[RFC 768\], does just about as little as a transport protocol can do. Aside from the multiplexing/demultiplexing function and some light error checking, it adds nothing to IP. In fact, if the application developer chooses UDP instead of TCP, then the application is almost directly talking with IP. UDP takes messages from the application process, attaches source and destination port number fields for the multiplexing/demultiplexing service, adds two other small fields, and passes the resulting segment to the network layer. The network layer encapsulates the transport-layer segment into an IP datagram and then makes a best-effort attempt to deliver the segment to the receiving host. If the segment arrives at the receiving host, UDP uses the destination port number to deliver the segment’s data to the correct application process. Note that with UDP there is no handshaking between sending and receiving transport-layer entities before sending a segment. For this reason, UDP is said to be <em>connectionless.</em>

<a id="b3"></a>

DNS is an example of an application-layer protocol that typically uses UDP. When the DNS application in a host wants to make a query, it constructs a DNS query message and passes the message to UDP. Without performing any handshaking with the UDP entity running on the destination end system, the host-side UDP adds header fields to the message and passes the resulting segment to the network layer. The network layer encapsulates the UDP segment into a datagram and sends the datagram to a name server. The DNS application at the querying host then waits for a reply to its query. If it doesn’t receive a reply (possibly because the underlying network lost the query or the reply), it might try resending the query, try sending the query to another name server, or inform the invoking application that it can’t get a reply.

<a id="b4"></a>

Now you might be wondering why an application developer would ever choose to build an application over UDP rather than over TCP. Isn’t TCP always preferable, since TCP provides a reliable data transfer service, while UDP does not? The answer is no, as some applications are better suited for UDP for the following reasons:

<a id="b5"></a>

- <em>Finer application-level control over what data is sent, and when.</em> Under UDP, as soon as an application process passes data to UDP, UDP will package the data inside a UDP segment and immediately pass the segment to the network layer. TCP, on the other hand, has a congestion-control mechanism that throttles the transport-layer TCP sender when one or more links between the source and destination hosts become excessively congested. TCP will also continue to resend a segment until the receipt of the segment has been acknowledged by the destination, regardless of how long reliable delivery takes. Since real-time applications often require a minimum sending rate, do not want to overly delay segment transmission, and can tolerate some data loss, TCP’s service model is not particularly well matched to these applications’ needs. As discussed below, these applications can use UDP and implement, as part of the application, any additional functionality that is needed beyond UDP’s no-frills segment-delivery service.

<a id="b6"></a>

- <em>No connection establishment.</em> As we’ll discuss later, TCP uses a three-way handshake before it starts to transfer data. UDP just blasts away without any formal preliminaries. Thus UDP does not introduce any additional setup delay to establish a connection. This is probably the principal reason why DNS usually runs over UDP rather than TCP—DNS would be much slower if it ran over TCP. We learned in [Section 2.2](net-2-2.md) that <span style="border-bottom:1px dotted currentColor" data-gap="269-1">HTTP/1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="269-2">HTTP/2</span> use TCP rather than UDP, since reliability is critical for Web pages with text. But, as we discussed in [Section 2.2](net-2-2.md), the TCP connection-establishment delay in `HTTP` is an important contributor to the delays associated with downloading Web documents. Indeed, <span style="border-bottom:1px dotted currentColor" data-gap="269-3">HTTP/3</span> uses the QUIC protocol (Quick UDP Internet Connection, \[RFC 9000; RFC 9002\]), which uses UDP as its underlying transport protocol and implements reliability in the application layer on top of UDP. We’ll take a closer look at QUIC in [Section 3.8](net-3-8.md).

<a id="b7"></a>

- <em>No connection state.</em> TCP maintains connection state in the end systems. This connection state includes receive and send buffers, congestion-control parameters, and sequence and acknowledgment number parameters. We will see in [Section 3.5](net-3-5.md) that this state information is needed to implement TCP’s reliable data transfer service and to provide congestion control. UDP, on the other hand, does not maintain connection state and does not track any of these parameters. For this reason, a server devoted to a particular application can typically support many more active clients when the application runs over UDP rather than TCP.

<a id="b8"></a>

[Figure 3.6](net-3-3.md#b10) lists popular Internet applications and the transport protocols that they use. As we expect, e-mail, remote terminal access, and file transfer run over TCP—all these applications need the reliable data transfer service of TCP. We learned in [Chapter 2](net-2.md) that early versions of HTTP ran over TCP but that more recent versions of HTTP run over UDP, providing their own error control and congestion control (among other services) at the application layer. Nevertheless, many important applications run over UDP rather than TCP. For example, UDP is used to carry network management (SNMP; see [Section 5.7](net-5-7.md)) data. UDP is preferred to TCP in this case, since network management applications must often run when the network is in a stressed state—precisely when reliable, congestion-controlled data transfer is difficult to achieve. Also, as we mentioned earlier, DNS usually runs over UDP, thereby avoiding TCP’s connection-establishment delays but DNS can also be run over TCP.

<a id="b10"></a>

| Application | Application-Layer Protocol | Underlying Transport Protocol |
| --- | --- | --- |
| Electronic mail | SMTP | TCP |
| Remote terminal access | Telnet | TCP |
| Secure remote terminal access | SSH | TCP |
| Web | HTTP, HTTP/3 | TCP (for HTTP), UDP (for HTTP/3) |
| File transfer | FTP | TCP |
| Remote file server | NFS | Typically UDP |
| Streaming multimedia | DASH | TCP |
| Internet telephony | typically proprietary | UDP or TCP |
| Network management | SNMP | Typically UDP |
| Name translation | DNS | Typically UDP |

<a id="b9"></a>

[Figure 3.6](net-3-3.md#b10): Popular Internet applications and their underlying transport protocols

<a id="b11"></a>

As shown in [Figure 3.6](net-3-3.md#b10), both UDP and TCP are sometimes used today with multimedia applications, such as Internet phone, real-time video conferencing, and streaming of stored audio and video. We just mention now that all of these applications can tolerate a small amount of packet loss, so that reliable data transfer is not absolutely critical for the application’s success. Furthermore, real-time applications, like Internet phone and video conferencing, react very poorly to TCP’s congestion control. For these reasons, developers of multimedia applications may choose to run their applications over UDP instead of TCP. When packet loss rates are low, and with some organizations blocking UDP traffic for security reasons (see [Chapter 8](net-8.md)), TCP becomes an increasingly attractive protocol for streaming media transport.

<a id="b12"></a>

Although commonly done today, running multimedia applications over UDP needs to be done with care. As we mentioned above, UDP has no congestion control. But congestion control is needed to prevent the network from entering a congested state in which very little useful work is done. If everyone were to start streaming high-bit-rate video without using any congestion control, there would be so much packet overflow at routers that very few UDP packets would successfully traverse the source-to-destination path. Moreover, the high loss rates induced by the uncontrolled UDP senders would cause the TCP senders (which, as we’ll see, <em>do</em> decrease their sending rates in the face of congestion) to dramatically decrease their rates. Thus, the lack of congestion control in UDP can result in high loss rates between a UDP sender and receiver, and the crowding out of TCP sessions. Many researchers have proposed new mechanisms to force all sources, including UDP sources, to perform adaptive congestion control \[Mahdavi 1997; Floyd 2000; Kohler 2006: RFC 4340\].

<a id="b13"></a>

Before discussing the UDP segment structure, we mention that it <em>is</em> possible for an application to have reliable data transfer when using UDP. This can be done if reliability is built into the application itself (for example, by adding acknowledgment and retransmission mechanisms, such as those we’ll study in the next section). We mentioned earlier that the QUIC protocol implements reliability in the application-layer on top of UDP. Building reliability directly into the application allows the application to “have its cake and eat it too.” That is, application processes can communicate reliably without being subjected to the transmission-rate constraints imposed by TCP’s congestion-control mechanism.

<a id="b14"></a>

## 3.3.1 UDP Segment Structure

<a id="b15"></a>

The UDP segment structure, shown in [Figure 3.7](net-3-3.md#b17), is defined in RFC 768. The application data occupies the data field of the UDP segment. For example, for DNS, the data field contains either a query message or a response message. For a streaming audio application, audio samples fill the data field. The UDP header has only four fields, each consisting of two bytes. As discussed in the previous section, the port numbers allow the destination host to pass the application data to the correct process running on the destination end system (that is, to perform the demultiplexing function). The length field specifies the number of bytes in the UDP segment (header plus data). An explicit length value is needed since the size of the data field may differ from one UDP segment to the next. The checksum is used by the receiving host to check whether errors have been introduced into the segment. In truth, the checksum is also calculated over a few of the fields in the IP header in addition to the UDP segment. But we ignore this detail in order to see the forest through the trees. We’ll discuss the checksum calculation below. Basic principles of error detection are described in [Section 6.2](net-6-2.md). The length field specifies the length of the UDP segment, including the header, in bytes.

<a id="b17"></a>

<table><caption>32 bits</caption><tbody><tr><td>Source port #</td><td>Dest. port #</td></tr><tr><td>Length</td><td>Checksum</td></tr><tr><td colspan="2">Application data (message)</td></tr></tbody></table>

<a id="b16"></a>

[Figure 3.7](net-3-3.md#b17): UDP segment structure

<a id="b18"></a>

## 3.3.2 UDP Checksum

<a id="b19"></a>

The UDP checksum provides for error detection. That is, the checksum is used to determine whether bits within the UDP segment have been altered (for example, by noise in the links or while stored in a router) as it moved from source to destination. UDP at the sender side performs the <span style="border-bottom:1px dotted currentColor" data-gap="273-1">ones’</span> complement of the sum of all the <span style="border-bottom:1px dotted currentColor" data-gap="273-2">16-bit</span> words in the segment, with any overflow encountered during the sum being wrapped around. This result is put in the checksum field of the UDP segment. Here we give a simple example of the checksum calculation. You can find details about efficient implementation of the calculation in RFC 1071 and performance over real data in \[Stone 1998; Stone 2000\]. As an example, suppose that we have the following three <span style="border-bottom:1px dotted currentColor" data-gap="273-3">16-bit</span> words:

<a id="b20"></a>

```
0110011001100000
0101010101010101
1000111100001100
```

<a id="b21"></a>

The sum of first two of these <span style="border-bottom:1px dotted currentColor" data-gap="273-4">16-bit</span> words is

<a id="b22"></a>

```
0110011001100000
0101010101010101
1011101110110101
```

<a id="b23"></a>

Adding the third word to the above sum gives

<a id="b24"></a>

```
1011101110110101
1000111100001100
0100101011000010
```

<a id="b25"></a>

Note that this last addition had overflow, which was wrapped around. The <span style="border-bottom:1px dotted currentColor" data-gap="274-1">ones’</span> complement is obtained by converting all the 0s to <span style="border-bottom:1px dotted currentColor" data-gap="274-2">1s</span> and converting all the <span style="border-bottom:1px dotted currentColor" data-gap="274-3">1s</span> to <span style="border-bottom:1px dotted currentColor" data-gap="274-4">0s</span>. Thus, the <span style="border-bottom:1px dotted currentColor" data-gap="274-5">ones’</span> complement of the sum `0100101011000010` is `1011010100111101`, which becomes the checksum. At the receiver, all four <span style="border-bottom:1px dotted currentColor" data-gap="274-6">16-bit</span> words are added, including the checksum. If no errors are introduced into the packet, then clearly the sum at the receiver will be `1111111111111111`. If one of the bits is a <span style="border-bottom:1px dotted currentColor" data-gap="274-7">0</span>, then we know that errors have been introduced into the packet.

> 校注　原页在 complement 前留有空缺。对照本页列出的两串比特，第二串是第一串逐位取反的结果。本书讨论因特网检验和时据此译作“反码”。

> 中文第 8 版第 149 页　旧版称这里的逐位取反为“反码”。将回卷进位后的和 0100101011000010 逐位取反，得到检验和 1011010100111101。

<a id="b26"></a>

You may wonder why UDP provides a checksum in the first place, as many link-layer protocols (including the popular Ethernet protocol) also provide error checking. The reason is that there is no guarantee that all the links between source and destination provide error checking; that is, one of the links may use a link-layer protocol that does not provide error checking. Furthermore, even if segments are correctly transferred across a link, it’s possible that bit errors could be introduced when a segment is stored in a router’s memory. Given that neither link-by-link reliability nor in-memory error detection is guaranteed, UDP must provide error detection at the transport layer, <em>on an end-end basis</em>, if the end-end data transfer service is to provide error detection. This is an example of the celebrated <strong>end-end principle</strong> in system design \[Saltzer 1984\], which states that since certain functionality (error detection, in this case) must be implemented on an end-end basis: “functions placed at the lower levels may be redundant or of little value when compared to the cost of providing them at the higher level.”

<a id="b27"></a>

Because IP is supposed to run over just about any <span style="border-bottom:1px dotted currentColor" data-gap="274-8">link-layer</span> protocol, it is useful for the transport layer to provide error checking as a safety measure. Although UDP provides error checking, it does not do anything to recover from an error. Some implementations of UDP simply discard the damaged segment; others pass the damaged segment to the application with a warning.

<a id="b28"></a>

That wraps up our discussion of UDP. We will soon see that TCP offers reliable data transfer to its applications as well as other services that UDP doesn’t offer. Naturally, TCP is also more complex than UDP. Before discussing TCP, however, it will be useful to step back and first discuss the underlying principles of reliable data transfer.
