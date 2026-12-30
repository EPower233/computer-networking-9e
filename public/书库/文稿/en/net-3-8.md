# 3.8 Evolution of Transport-Layer Functionality

原版第 376–379 页 · [中文](../zh/net-3-8.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-3-8.html)

参校 · 中文第 8 版第 203 页 · 3.8 运输层功能的演化

<a id="b0"></a>

Our discussion of specific Internet transport protocols in this chapter has focused on UDP and TCP—the two “work horses” of the Internet transport layer. However, as we’ve seen, four decades of experience with these two protocols has identified circumstances in which neither is ideally suited, and so the design and implementation of transport layer functionality has continued to evolve since these protocols were first standardized. We’ve already considered a number of advances in TCP’s evolution in [Sections 3.5](net-3-5.md) and [3.7.2](net-3-7.md#b37).

<a id="b1"></a>

The Datagram Congestion Control Protocol (DCCP) \[RFC 4340\] provides a low-overhead, message-oriented, UDP-like unreliable service, but with an application-selected form of congestion control that is compatible with TCP. One of DCCP’s selectable forms of congestion control is the TCP-Friendly Rate Control (TFRC) protocol \[RFC 5348\], which smooths out the “saw tooth” behavior (see [Figure 3.50](net-3-7.md#b27)) in TCP congestion control, while maintaining a long-term sending rate that is “reasonably” close to that of TCP. With a smoother sending rate than TCP, TFRC is well-suited for multimedia applications such as IP telephony or streaming media. TFRC is an “equation-based” protocol that uses the measured packet loss rate as input to an equation \[Padhye 2000\] that estimates what TCP’s throughput would be if a TCP session experienced that loss rate. This rate is then taken as TFRC’s target sending rate. DCCP is envisioned for use in applications such as streaming media that can exploit the tradeoff between timeliness and reliability of data delivery, but that want to be responsive to network congestion. If reliable or semi-reliable data transfer was needed by an application using DCCP, then this would be performed within the application itself, likely using the mechanisms we have studied in [Section 3.4](net-3-4.md).

<a id="b2"></a>

In addition to these changes, the transport layer has witnessed an even more seismic change over the past decade—the migration of TCP’s reliable data transfer, flow control, congestion control and other services into the <em>application</em> layer in the form of application-level modules that provide TCP-like services over UDP. The most well-known protocol illustrating this trend is the QUIC (Quick UDP Internet Connections) protocol \[RFC 9000; RFC 9002\], which we studied earlier in the context of <span style="border-bottom:1px dotted currentColor" data-gap="377-1">HTTP/3</span> in [Section 2.2](net-2-2.md), and will consider in more detail below.

<a id="b3"></a>

Today, an application designer can still choose between native TCP and UDP services implemented in the operating system. But now there is a third choice—an application designer can “roll their own” transport layer services in the application layer, on top of UDP using QUIC. The authors of an earlier version of QUIC \[Langley 2017\] noted that implementing of transport-layer functions in the application layer means that changes can be made to QUIC at “application-update timescales,” that is, with feature velocity much faster than that of TCP or UDP update timescales. Or, as rather humorously suggested in RFC 1263, “to be able to design and distribute protocols in less time than it takes a standards committee to agree on an acceptable meeting time.”

<a id="b4"></a>

Let’s now take a closer look at QUIC, which will also serve as a nice culmination of our study of the transport layer, as QUIC uses many of the approaches for reliable data transfer, congestion control, and connection management that we’ve studied in this chapter. Before reading on, you might want to review our discussion of QUIC in [Section 2.2.7](net-2-2.md#b100) and [Figure 2.11](net-2-2.md#b106). Some of QUIC’s major features include:

<a id="b5"></a>

- <strong><em>Connection-Oriented and Secure.</em></strong> Like TCP, QUIC is a connection-oriented protocol between two endpoints. This requires a handshake between endpoints to set up QUIC connection state. Two of these pieces of connection state are the source and destination connection ID. All QUIC packets are encrypted, and as suggested in [Figure 3.57](net-3-8.md#b9), QUIC combines the handshakes needed to establish connection state with those needed for authentication and encryption (transport layer security (TLS) topics that we’ll study in [Chapter 8](net-8.md)) to provide much quicker connection establishment than in the case where multiple RTTs are required to first establish a TCP connection, and then establish a TLS connection over the TCP connection.

<a id="b6"></a>

- <strong><em>Streams.</em></strong> QUIC allows several different application-level “streams” to be multiplexed through a single QUIC connection. A stream is an abstraction for the reliable, in-order bi-directional delivery of data between two QUIC endpoints. Each connection has a connection ID, and each stream within a connection has a stream ID; both of these IDs are contained in a QUIC packet header (along with other header information). Data from multiple streams may be contained within a single QUIC segment, which is carried over UDP. The Stream Control Transmission Protocol (SCTP) \[RFC 4960; RFC 3286\] is an earlier reliable, message-oriented protocol that pioneered the notion of several different application-level “streams” being multiplexed through a single SCTP connection.

<a id="b7"></a>

- <strong><em>Reliable, TCP-friendly congestion-controlled data transfer.</em></strong> As illustrated in [Figure 3.57](net-3-8.md#b9), QUIC provides reliable data transfer to each QUIC stream <em>separately</em>. [Figure 3.57(a)](net-3-8.md#b9) shows the case of <span style="border-bottom:1px dotted currentColor" data-gap="378-1">HTTP/1.1</span> sending multiple HTTP requests over a single TCP connection. Since TCP provides reliable, in-order byte delivery, this means that the multiple HTTP requests must be delivered in-order at the destination HTTP server. Thus, if bytes from one HTTP request are lost the remaining HTTP requests cannot be delivered QUIC’s congestion control is based on TCP NewReno \[RFC 6582\], a slight modification to the TCP Reno protocol that we studied in [Section 3.7.2](net-3-7.md#b37). QUIC’s specification on loss detection and congestion control \[RFC 9002\] notes: “Readers familiar with TCP’s loss detection and congestion control will find algorithms here that parallel well-known TCP ones.” Since we’ve carefully studied TCP’s congestion control in [Section 3.7](net-3-7.md), we’d be right at home reading the details of QUIC’s specification of its congestion control algorithm!

<a id="b9"></a>

![Figure 3.57 · HTTP over TCP and QUIC — HTTP/1.1 has TLS over TCP. In HTTP/3 each stream has QUIC encryption and reliable data transfer, sharing congestion control above UDP.](../../assets/net/drawings/fig-3-57-en.svg)

<a id="b8"></a>

[Figure 3.57](net-3-8.md#b9): (a) `HTTP1.1` using TLS over TCP; `HTTP3` using QUIC
