# 3.2 Multiplexing and Demultiplexing

原版第 256–265 页 · [中文](../zh/net-3-2.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-3-2.html)

参校 · 中文第 8 版第 141 页 · 3.2 多路复用与多路分解

<a id="b0"></a>

In this section, we discuss transport-layer multiplexing and demultiplexing, that is, extending the host-to-host delivery service provided by the network layer to a process-to-process delivery service for applications running on the hosts. In order to keep the discussion concrete, we’ll discuss this basic transport-layer service in the context of the Internet. We emphasize, however, that a multiplexing/demultiplexing service is needed for all computer networks.

<a id="b1"></a>

At the destination host, the transport layer receives segments from the network layer just below. The transport layer has the responsibility of delivering the data in these segments to the appropriate application process running in the host. Let’s take a look at an example. Suppose you are sitting in front of your computer, and you are downloading Web pages while running one Zoom session and two ssh sessions. You therefore have four network application processes running—two ssh processes, one Zoom process, and one HTTP process. When the transport layer in your computer receives data from the network layer below, it needs to direct the received data to one of these four processes. Let’s now examine how this is done.

<a id="b2"></a>

First recall from [Section 2.6](net-2-6.md) that a process (as part of a network application) can have one or more <strong>sockets</strong>, doors through which data passes from the network to the process and through which data passes from the process to the network. Thus, as shown in [Figure 3.2](net-3-2.md#b4), the transport layer in the receiving host does not actually deliver data directly to a process, but instead to an intermediary socket. Because at any given time there can be more than one socket in the receiving host, each socket has a unique identifier. The format of the identifier depends on whether the socket is a UDP or a TCP socket, as we’ll discuss shortly.

<a id="b4"></a>

![Figure 3.2 · Transport-layer multiplexing and demultiplexing — The left host’s P3 communicates with P1 on the middle host. P4 on the right communicates with P2 on the middle host. Each process uses its own socket.](../../assets/net/drawings/fig-3-2-en.svg)

<a id="b3"></a>

[Figure 3.2](net-3-2.md#b4): Transport-layer multiplexing and demultiplexing

<a id="b5"></a>

Now let’s consider how a receiving host directs an incoming transport-layer segment to the appropriate socket. Each transport-layer segment has a set of fields in the segment for this purpose. At the receiving end, the transport layer examines these fields to identify the receiving socket and then directs the segment to that socket. This job of delivering the data in a transport-layer segment to the correct socket is called <strong>demultiplexing</strong>. The job of gathering data chunks at the source host from different sockets, encapsulating each data chunk with header information (that will later be used in demultiplexing) to create segments, and passing the segments to the network layer is called <strong>multiplexing</strong>. Note that the transport layer in the middle host in [Figure 3.2](net-3-2.md#b4) must demultiplex segments arriving from the network layer below to either process <span style="border-bottom:1px dotted currentColor" data-gap="257-1"><em>P</em><sub>1</sub></span> or <span style="border-bottom:1px dotted currentColor" data-gap="257-2"><em>P</em><sub>2</sub></span> above; this is done by directing the arriving segment’s data to the corresponding process’s socket. The transport layer in the middle host must also gather outgoing data from these sockets, form transport-layer segments, and pass these segments down to the network layer. Although we have introduced multiplexing and demultiplexing in the context of the Internet transport protocols, it’s important to realize that they are concerns whenever a single protocol at one layer (at the transport layer or elsewhere) is used by multiple protocols at the next higher layer.

<a id="b6"></a>

To illustrate the demultiplexing job, recall the household analogy in the previous section. Each of the kids is identified by his or her name. When Bill receives a batch of mail from the mail carrier, he performs a demultiplexing operation by observing to whom the letters are addressed and then hand delivering the mail to his brothers and sisters. Ann performs a multiplexing operation when she collects letters from her brothers and sisters and gives the collected mail to the mail person.

<a id="b7"></a>

Now that we understand the roles of transport-layer multiplexing and demultiplexing, let us examine how it is actually done in a host. From the discussion above, we know that transport-layer multiplexing requires (1) that sockets have unique identifiers, and (2) that each segment have special fields that indicate the socket to which the segment is to be delivered. These special fields, illustrated in [Figure 3.3](net-3-2.md#b9), are the <strong>source port number field</strong> and the <strong>destination port number field</strong>. (The UDP and TCP segments have other fields as well, as discussed in the subsequent sections of this chapter.) Each port number is a <span style="border-bottom:1px dotted currentColor" data-gap="258-1">16-bit</span> number, ranging from <span style="border-bottom:1px dotted currentColor" data-gap="258-2">0</span> to <span style="border-bottom:1px dotted currentColor" data-gap="258-3">65535</span>. The port numbers ranging from <span style="border-bottom:1px dotted currentColor" data-gap="258-4">0</span> to <span style="border-bottom:1px dotted currentColor" data-gap="258-5">1023</span> are called <strong>well-known port numbers</strong> and are restricted, which means that they are reserved for use by well-known application protocols such as HTTP (which uses port number <span style="border-bottom:1px dotted currentColor" data-gap="258-6">80</span>) and FTP (which uses port number <span style="border-bottom:1px dotted currentColor" data-gap="258-7">21</span>). The list of well-known port numbers is given in RFC <span style="border-bottom:1px dotted currentColor" data-gap="258-8">1700</span> and is updated at http://www.iana.org \[RFC 3232\]. When we develop a new application (such as the simple application developed in [Section 2.6](net-2-6.md)), we must assign the application a port number.

> 中文第 8 版第 142 页　旧版把端口号写作 16 比特整数，范围为 0 至 65535。其中 0 至 1023 为周知端口号，举例包括 HTTP 的 80 和 FTP 的 21。

<a id="b9"></a>

<table><caption>32 bits</caption><tbody><tr><td>Source port #</td><td>Dest. port #</td></tr><tr><td colspan="2">Other header fields</td></tr><tr><td colspan="2">Application data (message)</td></tr></tbody></table>

<a id="b8"></a>

[Figure 3.3](net-3-2.md#b9): Source and destination port-number fields in a transport-layer segment

<a id="b10"></a>

It should now be clear how the transport layer <em>could</em> implement the demultiplexing service: Each socket in the host could be assigned a port number, and when a segment arrives at the host, the transport layer examines the destination port number in the segment and directs the segment to the corresponding socket. The segment’s data then passes through the socket into the attached process. As we’ll see, this is basically how UDP does it. However, we’ll also see that multiplexing/demultiplexing in TCP is a bit more subtle.

<a id="b11"></a>

### Connectionless Multiplexing and Demultiplexing with UDP

<a id="b12"></a>

Recall from [Section 2.6.1](net-2-6.md#b6) that the Python program running in a host can create a UDP socket with the line

<a id="b13"></a>

```
clientSocket = socket(AF_INET, SOCK_DGRAM)
```

<a id="b14"></a>

When a UDP socket is created in this manner, the transport layer automatically assigns a port number to the socket. In particular, the transport layer assigns a port number in the range <span style="border-bottom:1px dotted currentColor" data-gap="259-1">1024</span> to <span style="border-bottom:1px dotted currentColor" data-gap="259-2">65535</span> that is currently not being used by any other UDP port in the host. Alternatively, we can add a line into our Python program after we create the socket to associate a specific port number (say, <span style="border-bottom:1px dotted currentColor" data-gap="259-3">19157</span>) to this UDP socket via the socket <strong>bind()</strong> method:

> 中文第 8 版第 142 页　旧版示例从 1024 至 65535 中选取本机尚未使用的 UDP 端口号。这个示例不表示所有系统都采用相同的自动分配范围。

<a id="b15"></a>

```
clientSocket.bind((’’, 19157))
```

<a id="b16"></a>

If the application developer writing the code were implementing the server side of a “well-known protocol,” then the developer would have to assign the corresponding well-known port number. Typically, the client side of the application lets the transport layer automatically (and transparently) assign the port number, whereas the server side of the application assigns a specific port number.

<a id="b17"></a>

With port numbers assigned to UDP sockets, we can now precisely describe UDP multiplexing/demultiplexing. Suppose a process in Host A, with UDP port <span style="border-bottom:1px dotted currentColor" data-gap="259-4">19157</span>, wants to send a chunk of application data to a process with UDP port <span style="border-bottom:1px dotted currentColor" data-gap="259-5">46428</span> in Host B. The transport layer in Host A creates a transport-layer segment that includes the application data, the source port number <span style="border-bottom:1px dotted currentColor" data-gap="260-1">(19157),</span> the destination port number <span style="border-bottom:1px dotted currentColor" data-gap="260-2">(46428)</span>, and two other values (which will be discussed later, but are unimportant for the current discussion). The transport layer then passes the resulting segment to the network layer. The network layer encapsulates the segment in an IP datagram and makes a best-effort attempt to deliver the segment to the receiving host. If the segment arrives at the receiving Host B, the transport layer at the receiving host examines the destination port number in the segment <span style="border-bottom:1px dotted currentColor" data-gap="260-3">(46428)</span> and delivers the segment to its socket identified by port <span style="border-bottom:1px dotted currentColor" data-gap="260-4">46428</span>. Note that Host B could be running multiple processes, each with its own UDP socket and associated port number. As UDP segments arrive from the network, Host B directs (demultiplexes) each segment to the appropriate socket by examining the segment’s destination port number.

<a id="b18"></a>

It is important to note that a UDP socket is fully identified by a two-tuple consisting of a destination IP address and a destination port number. As a consequence, if two UDP segments have different source IP addresses and/or source port numbers, but have the same <em>destination</em> IP address and <em>destination</em> port number, then the two segments will be directed to the same destination process via the same destination socket.

<a id="b19"></a>

You may be wondering now, what is the purpose of the source port number? As shown in [Figure 3.4](net-3-2.md#b21), in the A-to-B segment the source port number serves as part of a “return address”—when B wants to send a segment back to A, the destination port in the B-to-A segment will take its value from the source port value of the A-to-B segment. (The complete return address is A’s IP address and the source port number.) As an example, recall the UDP server program studied in [Section 2.7](net-2-7.md). In `UDPServer.py`, the server uses the `recvfrom()` method to extract the client-side (source) port number from the segment it receives from the client; it then sends a new segment to the client, with the extracted source port number serving as the destination port number in this new segment.

> See also  [Section 2.6.1](net-2-6.md#b6) The recvfrom() call in UDPServer.py

<a id="b21"></a>

![Figure 3.4 · The inversion of source and destination port numbers — Host A sends from port 19157 to port 46428 on server B. The reply goes from port 46428 on B to port 19157 on A.](../../assets/net/drawings/fig-3-4-en.svg)

**Data from the figure**

Port numbers

| Direction | source port | dest. port |
| --- | --- | --- |
| A → B | 19157 | 46428 |
| B → A | 46428 | 19157 |

<a id="b20"></a>

[Figure 3.4](net-3-2.md#b21): The inversion of source and destination port numbers

<a id="b22"></a>

### Connection-Oriented Multiplexing and Demultiplexing with TCP

<a id="b23"></a>

In order to understand TCP demultiplexing, we have to take a close look at TCP sockets and TCP connection establishment. One subtle difference between a TCP socket and a UDP socket is that a TCP socket is identified by a four-tuple: (source IP address, source port number, destination IP address, destination port number). Thus, when a TCP segment arrives from the network to a host, the host uses <em>all four values</em> to direct (demultiplex) the segment to the appropriate socket. In particular, and in contrast with UDP, two arriving TCP segments with different source IP addresses or source port numbers will (with the exception of a TCP segment carrying the original connection-establishment request) be directed to two different sockets, even if they have the same destination IP address and destination port number. To gain further insight, let’s reconsider the TCP client-server programming example in [Section 2.6.2](net-2-6.md#b56):

<a id="b24"></a>

- The TCP server application has a “welcoming socket,” that waits for connection-establishment requests from TCP clients (see [Figure 2.24](net-2-6.md#b66)) on port number <span style="border-bottom:1px dotted currentColor" data-gap="261-1">12000</span>.

<a id="b25"></a>

- The TCP client creates a socket and sends a connection establishment request segment with the lines:

<a id="b26"></a>

```
clientSocket = socket(AF_INET, SOCK_STREAM)
clientSocket.connect((serverName,12000))
```

<a id="b27"></a>

- A connection-establishment request is nothing more than a TCP segment with destination port number <span style="border-bottom:1px dotted currentColor" data-gap="262-1">12000</span> and a special connection-establishment bit set in the TCP header (discussed in [Section 3.5](net-3-5.md)). The segment also includes a source port number that was chosen by the client.

<a id="b28"></a>

- When the host operating system of the computer running the server process receives the incoming connection-request segment with destination port <span style="border-bottom:1px dotted currentColor" data-gap="262-2">12000</span>, it locates the server process that is waiting to accept a connection on port number <span style="border-bottom:1px dotted currentColor" data-gap="262-3">12000</span>. The server process then creates a new socket:

<a id="b29"></a>

```
connectionSocket, addr = serverSocket.accept()
```

<a id="b30"></a>

- Also, the transport layer at the server notes the following four values in the connection-request segment: (1) the source port number in the segment, (2) the IP address of the source host, (3) the destination port number in the segment, and (4) its own IP address. The newly created connection socket is identified by these four values; all subsequently arriving segments whose source port, source IP address, destination port, and destination IP address match these four values will be demultiplexed to this socket. With the TCP connection now in place, the client and server can now send data to each other.

<a id="b31"></a>

The server host may support many simultaneous TCP connection sockets, with each socket attached to a process, and with each socket identified by its own four-tuple. When a TCP segment arrives at the host, all four fields (source IP address, source port, destination IP address, destination port) are used to direct (demultiplex) the segment to the appropriate socket.

<a id="b32"></a>

### Focus on Security

<a id="b33"></a>

#### Port Scanning

<a id="b34"></a>

We’ve seen that a server process waits patiently on an open port for contact by a remote client. Some ports are reserved for well-known applications (e.g., Web, FTP, DNS, and SMTP servers); other ports are used by convention by popular applications (e.g., the Microsoft Windows SQL server listens for requests on UDP port <span data-gap="263-1">[…]</span>). Thus, if we determine that a port is open on a host, we may be able to map that port to a specific application running on the host. This is very useful for system administrators, who are often interested in knowing which network applications are running on the hosts in their networks. But attackers, in order to “case the joint,” also want to know which ports are open on target hosts. If a host is found to be running an application with a known security flaw (e.g., a SQL server listening on port <span data-gap="263-2">[…]</span> was subject to a buffer overflow, allowing a remote user to execute arbitrary code on the vulnerable host, a flaw exploited by the Slammer worm \[Kristoff 2023\]), then that host is ripe for attack.

<a id="b35"></a>

Determining which applications are listening on which ports is a relatively easy task. Indeed there are a number of public domain programs, called port scanners, that do just that. Perhaps the most widely used of these is nmap, freely available at http://nmap.org and included in most Linux distributions. For TCP, nmap sequentially scans ports, looking for ports that are accepting TCP connections. For UDP, nmap again sequentially scans ports, looking for UDP ports that respond to transmitted UDP segments. In both cases, nmap returns a list of open, closed, or unreachable ports. A host running nmap can attempt to scan any target host <em>anywhere</em> in the Internet.

<a id="b36"></a>

The situation is illustrated in [Figure 3.5](net-3-2.md#b38), in which Host C initiates two HTTP sessions to server B, and Host A initiates one HTTP session to B. Hosts A and C and server B each have their own unique IP address—A, C, and B, respectively. Host C assigns two different source port numbers (<span style="border-bottom:1px dotted currentColor" data-gap="264-1">26145</span> and <span style="border-bottom:1px dotted currentColor" data-gap="264-2">7532</span>) to its two HTTP connections. Because Host A is choosing source port numbers independently of C, it might also assign a source port of <span style="border-bottom:1px dotted currentColor" data-gap="264-3">26145</span> to its HTTP connection. But this is not a problem—server B will still be able to correctly demultiplex the two connections having the same source port number, since the two connections have different source IP addresses.

<a id="b38"></a>

![Figure 3.5 · Two clients, using the same destination port number (80) to communicate with the same Web server application — The connections from C:26145, C:7532 and A:26145 all reach B:80. The transport layer directs them to the left, middle and right HTTP processes respectively.](../../assets/net/drawings/fig-3-5-en.svg)

**Data from the figure**

Segment headers

| source port | dest. port | source IP | dest. IP |
| --- | --- | --- | --- |
| 7532 | 80 | C | B |
| 26145 | 80 | C | B |
| 26145 | 80 | A | B |

<a id="b37"></a>

[Figure 3.5](net-3-2.md#b38): Two clients, using the same destination port number (80) to communicate with the same Web server application

<a id="b39"></a>

### Web Servers and TCP

<a id="b40"></a>

Before closing this discussion, it’s instructive to say a few additional words about Web servers and how they use port numbers. Consider a host running a Web server, such as an Apache Web server, on port <span style="border-bottom:1px dotted currentColor" data-gap="264-4">80</span>. When clients (for example, browsers) send segments to the server, <em>all</em> segments will have destination port <span style="border-bottom:1px dotted currentColor" data-gap="265-1">80</span>. In particular, both the initial connection-establishment segments and the segments carrying HTTP request messages will have destination port <span style="border-bottom:1px dotted currentColor" data-gap="265-2">80</span>. As we have just described, the server distinguishes the segments from the different clients using source IP addresses and source port numbers.

<a id="b41"></a>

[Figure 3.5](net-3-2.md#b38) shows a Web server that spawns a new process for each connection. As shown in [Figure 3.5](net-3-2.md#b38), each of these processes has its own connection socket through which HTTP requests arrive and HTTP responses are sent. We mention, however, that there is not always a one-to-one correspondence between connection sockets and processes. In fact, today’s high-performing Web servers often use only one process, and create a new thread with a new connection socket for each new client connection. (A thread can be viewed as a lightweight subprocess.) If you did the first programming assignment in [Chapter 2](net-2.md), you built a Web server that does just this. For such a server, at any given time there may be many connection sockets (with different identifiers) attached to the same process.

<a id="b42"></a>

If the client and server are using persistent HTTP, then throughout the duration of the persistent connection the client and server exchange HTTP messages via the same server socket. However, if the client and server use non-persistent HTTP, then a new TCP connection is created and closed for every request/response, and hence a new socket is created and later closed for every request/response. This frequent creating and closing of sockets can severely impact the performance of a busy Web server (although a number of operating system tricks can be used to mitigate the problem). Readers interested in the operating system issues surrounding persistent and non-persistent HTTP are encouraged to see \[Nielsen 1997; Nahum 2002\].

<a id="b43"></a>

Now that we’ve discussed transport-layer multiplexing and demultiplexing, let’s move on and discuss one of the Internet’s transport protocols, UDP. In the next section, we’ll see that UDP adds little more to the network-layer protocol than a multiplexing/demultiplexing service.
