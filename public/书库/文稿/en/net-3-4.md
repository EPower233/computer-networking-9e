# 3.4 Principles of Reliable Data Transfer

原版第 276–303 页 · [中文](../zh/net-3-4.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-3-4.html)

参校 · 中文第 8 版第 150 页 · 3.4 可靠数据传输原理

<a id="b0"></a>

> Transport Layer Part 1

<a id="b1"></a>

> Transport Layer Part 2

<a id="b2"></a>

In this section, we consider the problem of reliable data transfer in a general context. This is appropriate since the problem of implementing reliable data transfer occurs not only at the transport layer, but also at the link layer and the application layer as well. The general problem is thus of central importance to networking. Indeed, if one had to identify a “top-ten” list of fundamentally important problems in all of networking, this would be a candidate to lead the list. In the next section, we’ll see that TCP uses many of the principles that we are about to describe.

<a id="b3"></a>

[Figure 3.8](net-3-4.md#b5) illustrates the framework for our study of reliable data transfer. The service abstraction provided to the upper-layer entities is that of a reliable channel through which data can be transferred. With a reliable channel, no transferred data bits are corrupted (flipped from <span style="border-bottom:1px dotted currentColor" data-gap="276-1">0</span> to <span style="border-bottom:1px dotted currentColor" data-gap="276-2">1</span>, or vice versa) or lost, and all are delivered in the order in which they were sent. This is precisely the service model offered by TCP to the Internet applications that invoke it.

<a id="b5"></a>

![Figure 3.8 · Reliable data transfer: Service model and service implementation — The reliable channel on the left delivers data from the sending process to the receiver. On the right, the transport protocols exchange packets over an unreliable channel and deliver data to the application.](../../assets/net/drawings/fig-3-8-en.svg)

<a id="b4"></a>

[Figure 3.8](net-3-4.md#b5): Reliable data transfer: Service model and service implementation

<a id="b6"></a>

It is the responsibility of a <strong>reliable data transfer protocol</strong> to implement this service abstraction. This task is made difficult by the fact that the layer <em>below</em> the reliable data transfer protocol may be unreliable. For example, TCP is a reliable data transfer protocol that is implemented on top of an unreliable (IP) end-to-end network layer. More generally, the layer beneath the two reliably communicating end points might consist of a single physical link (as in the case of a link-level data transfer protocol) or a global internetwork (as in the case of a transport-level protocol). For our purposes, however, we can view this lower layer simply as an unreliable point-to-point channel.

<a id="b7"></a>

In this section, we will incrementally develop the sender and receiver sides of a reliable data transfer protocol, considering increasingly complex models of the underlying channel. For example, we’ll consider what protocol mechanisms are needed when the underlying channel can corrupt bits or lose entire packets. One assumption we’ll adopt throughout our discussion here is that packets will be delivered in the order in which they were sent, with some packets possibly being lost; that is, the underlying channel will not reorder packets. [Figure 3.8(b)](net-3-4.md#b5) illustrates the interfaces for our data transfer protocol. The sending side of the data transfer protocol will be invoked from above by a call to `rdt_send()`. It will pass the data to be delivered to the upper layer at the receiving side. (Here `rdt` stands for <em>reliable data transfer</em> protocol and `_send` indicates that the sending side of `rdt` is being called. The first step in developing any protocol is to choose a good name!) On the receiving side, `rdt_rcv()` will be called when a packet arrives from the receiving side of the channel. When the `rdt` protocol wants to deliver data to the upper layer, it will do so by calling `deliver_data()`. In the following, we use the terminology “packet” rather than transport-layer “segment.” Because the theory developed in this section applies to computer networks in general and not just to the Internet transport layer, the generic term “packet” is perhaps more appropriate here.

<a id="b8"></a>

In this section, we consider only the case of <strong>unidirectional data transfer</strong>, that is, data transfer from the sending to the receiving side. The case of reliable <strong>bidirectional</strong> (that is, full-duplex) <strong>data transfer</strong> is conceptually no more difficult but considerably more tedious to explain. Although we consider only unidirectional data transfer, it is important to note that the sending and receiving sides of our protocol will nonetheless need to transmit packets in <em>both</em> directions, as indicated in [Figure 3.8](net-3-4.md#b5). We will see shortly that, in addition to exchanging packets containing the data to be transferred, the sending and receiving sides of `rdt` will also need to exchange control packets back and forth. Both the send and receive sides of `rdt` send packets to the other side by a call to `udt_send()` (where udt stands for <em>unreliable data transfer</em>).

<a id="b9"></a>

## 3.4.1 Building a Reliable Data Transfer Protocol

<a id="b10"></a>

We now step through a series of protocols, each one becoming more complex, arriving at a flawless, reliable data transfer protocol.

<a id="b11"></a>

### Reliable Data Transfer over a Perfectly Reliable Channel: `rdt1.0`

<a id="b12"></a>

We first consider the simplest case, in which the underlying channel is completely reliable. The protocol itself, which we’ll call `rdt1.0`, is trivial. The <strong>finite-state machine (FSM)</strong> definitions for the `rdt1.0` sender and receiver are shown in [Figure 3.9](net-3-4.md#b14). The FSM in [Figure 3.9(a)](net-3-4.md#b14) defines the operation of the sender, while the FSM in [Figure 3.9(b)](net-3-4.md#b14) defines the operation of the receiver. It is important to note that there are <em>separate</em> FSMs for the sender and for the receiver. The sender and receiver FSMs in [Figure 3.9](net-3-4.md#b14) each have just one state. The arrows in the FSM description indicate the transition of the protocol from one state to another. (Since each FSM in [Figure 3.9](net-3-4.md#b14) has just one state, a transition is necessarily from the one state back to itself; we’ll see more complicated state diagrams shortly.) The event causing the transition is shown above the horizontal line labeling the transition, and the actions taken when the event occurs are shown below the horizontal line. When no action is taken on an event, or no event occurs and an action is taken, we’ll use the symbol <span style="border-bottom:1px dotted currentColor" data-gap="279-1">Λ</span> below or above the horizontal, respectively, to explicitly denote the lack of an action or event. The initial state of the FSM is indicated by the dashed arrow. Although the FSMs in [Figure 3.9](net-3-4.md#b14) have but one state, the FSMs we will see shortly have multiple states, so it will be important to identify the initial state of each FSM

<a id="b14"></a>

![Figure 3.9 · rdt1.0 sender and receiver — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-9-en.svg)

**State transitions**

rdt1.0 · State transitions

| From → To | Event / actions |
| --- | --- |
| Wait for call from above (same state) | `rdt_send(data)`<br>`packet=make_pkt(data)`<br>`udt_send(packet)` |
| Wait for call from below (same state) | `rdt_rcv(packet)`<br>`extract(packet,data)`<br>`deliver_data(data)` |

<a id="b13"></a>

[Figure 3.9](net-3-4.md#b14): `rdt1.0`—A protocol for a completely reliable channel

<a id="b15"></a>

The sending side of `rdt` simply accepts data from the upper layer via the `rdt_send(data)` event, creates a packet containing the data (via the action `make_pkt(data)`) and sends the packet into the channel. In practice, the `rdt_send(data)` event would result from a procedure call (for example, to `rdt_send()`) by the upper-layer application.

<a id="b16"></a>

On the receiving side, rdt receives a packet from the underlying channel via the `rdt_rcv(packet)` event, removes the data from the packet (via the action `extract (packet, data)`) and passes the data up to the upper layer (via the action `deliver_data(data)`). In practice, the `rdt_rcv(packet)` event would result from a procedure call (for example, to `rdt_rcv()`) from the lower-layer protocol.

<a id="b17"></a>

In this simple protocol, there is no difference between a unit of data and a packet. Also, all packet flow is from the sender to receiver; with a perfectly reliable channel there is no need for the receiver side to provide any feedback to the sender since nothing can go wrong! Note that we have also assumed that the receiver is able to receive data as fast as the sender happens to send data. Thus, there is no need for the receiver to ask the sender to slow down!

<a id="b18"></a>

### Reliable Data Transfer over a Channel with Bit Errors: `rdt2.0`

<a id="b19"></a>

A more realistic model of the underlying channel is one in which bits in a packet may be corrupted. Such bit errors typically occur in the physical components of a network as a packet is transmitted, propagates, or is buffered. We’ll continue to assume for the moment that all transmitted packets are received (although their bits may be corrupted) in the order in which they were sent.

<a id="b20"></a>

Before developing a protocol for reliably communicating over such a channel, first consider how people might deal with such a situation. Consider how you yourself might dictate a long message over the phone. In a typical scenario, the message taker might say “OK” after each sentence has been heard, understood, and recorded. If the message taker hears a garbled sentence, you’re asked to repeat the garbled sentence. This message-dictation protocol uses both <strong>positive acknowledgments</strong> (“OK”) and <strong>negative acknowledgments</strong> (“Please repeat that.”). These control messages allow the receiver to let the sender know what has been received correctly, and what has been received in error and thus requires repeating. In a computer network setting, reliable data transfer protocols based on such retransmission are known as <strong>ARQ (Automatic Repeat reQuest) protocols</strong>.

<a id="b21"></a>

Fundamentally, three additional protocol capabilities are required in ARQ protocols to handle the presence of bit errors:

<a id="b22"></a>

- <em>Error detection.</em> First, a mechanism is needed to allow the receiver to detect when bit errors have occurred. Recall from the previous section that UDP uses the Internet checksum field for exactly this purpose. In [Chapter 6](net-6.md), we’ll examine error-detection and -correction techniques in greater detail; these techniques allow the receiver to detect and possibly correct packet bit errors. For now, we need only know that these techniques require that extra bits (beyond the bits of original data to be transferred) be sent from the sender to the receiver; these bits will be gathered into the packet checksum field of the `rdt2.0` data packet.

<a id="b23"></a>

- <em>Receiver feedback.</em> Since the sender and receiver are typically executing on different end systems, possibly separated by thousands of miles, the only way for the sender to learn of the receiver’s view of the world (in this case, whether or not a packet was received correctly) is for the receiver to provide explicit feedback to the sender. The positive (ACK) and negative (NAK) acknowledgment replies in the message-dictation scenario are examples of such feedback. Our `rdt2.0` protocol will similarly send ACK and NAK packets back from the receiver to the sender. In principle, these packets need only be one bit long; for example, a <span style="border-bottom:1px dotted currentColor" data-gap="281-1">0</span> value could indicate a NAK and a value of <span style="border-bottom:1px dotted currentColor" data-gap="281-2">1</span> could indicate an ACK.

<a id="b24"></a>

- <em>Retransmission.</em> A packet that is received in error at the receiver will be retransmitted by the sender.

<a id="b25"></a>

[Figure 3.10](net-3-4.md#b27) shows the FSM representation of `rdt2.0`, a data transfer protocol employing error detection, positive acknowledgments, and negative acknowledgments.

<a id="b27"></a>

![Figure 3.10 · rdt2.0 sender and receiver — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-10-en.svg)

**State transitions**

rdt2.0 · State transitions

| From → To | Event / actions |
| --- | --- |
| Wait for call from above → Wait for ACK or NAK | `rdt_send(data)`<br>`sndpkt=make_pkt(data,checksum)`<br>`udt_send(sndpkt)` |
| Wait for ACK or NAK (same state) | `rdt_rcv(rcvpkt) && isNAK(rcvpkt)`<br>`udt_send(sndpkt)` |
| Wait for ACK or NAK → Wait for call from above | `rdt_rcv(rcvpkt) && isACK(rcvpkt)`<br>`Λ` |
| Wait for call from below (same state) | `rdt_rcv(rcvpkt) && corrupt(rcvpkt)`<br>`sndpkt=make_pkt(NAK)`<br>`udt_send(sndpkt)` |
| Wait for call from below (same state) | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK)`<br>`udt_send(sndpkt)` |

<a id="b26"></a>

[Figure 3.10](net-3-4.md#b27): `rdt2.0`—A protocol for a channel with bit errors

<a id="b28"></a>

The send side of `rdt2.0` has two states. In the leftmost state, the send-side protocol is waiting for data to be passed down from the upper layer. When the `rdt_send(data)` event occurs, the sender will create a packet (`sndpkt`) containing the data to be sent, along with a packet checksum (for example, as discussed in [Section 3.3.2](net-3-3.md#b18) for the case of a UDP segment), and then send the packet via the `udt_send(sndpkt)` operation. In the rightmost state, the sender protocol is waiting for an ACK or a NAK packet from the receiver. If an ACK packet is received (the notation `rdt_rcv(rcvpkt) && isACK(rcvpkt)` in [Figure 3.10](net-3-4.md#b27) corresponds to this event), the sender knows that the most recently transmitted packet has been received correctly and thus the protocol returns to the state of waiting for data from the upper layer. If a NAK is received, the protocol retransmits the last packet and waits for an ACK or NAK to be returned by the receiver in response to the retransmitted data packet. It is important to note that when the sender is in the wait-for-ACK-or-NAK state, it <em>cannot</em> get more data from the upper layer; that is, the `rdt_send()` event can not occur; that will happen only after the sender receives an ACK and leaves this state. Thus, the sender will not send a new piece of data until it is sure that the receiver has correctly received the current packet. Because of this behavior, protocols such as `rdt2.0` are known as <strong>stop-and-wait</strong> protocols.

<a id="b29"></a>

The receiver-side FSM for `rdt2.0` still has a single state. On packet arrival, the receiver replies with either an ACK or a NAK, depending on whether or not the received packet is corrupted. In [Figure 3.10](net-3-4.md#b27), the notation `rdt_rcv(rcvpkt) && corrupt(rcvpkt)` corresponds to the event in which a packet is received and is found to be in error.

<a id="b30"></a>

Protocol `rdt2.0` may look as if it works but, unfortunately, it has a fatal flaw. In particular, we haven’t accounted for the possibility that the ACK or NAK packet could be corrupted! (Before proceeding on, you should think about how this problem may be fixed.) Unfortunately, our slight oversight is not as innocuous as it may seem. Minimally, we will need to add checksum bits to ACK/NAK packets in order to detect such errors. The more difficult question is how the protocol should recover from errors in ACK or NAK packets. The difficulty here is that if an ACK or NAK is corrupted, the sender has no way of knowing whether or not the receiver has correctly received the last piece of transmitted data.

<a id="b31"></a>

Consider three possibilities for handling corrupted ACKs or NAKs:

<a id="b32"></a>

- For the first possibility, consider what a human might do in the message-dictation scenario. If the speaker didn’t understand the “OK” or “Please repeat that” reply from the receiver, the speaker would probably ask, “What did you say?” (thus introducing a new type of sender-to-receiver packet to our protocol). The receiver would then repeat the reply. But what if the speaker’s “What did you say?” is corrupted? The receiver, having no idea whether the garbled sentence was part of the dictation or a request to repeat the last reply, would probably then respond with “What did <em>you</em> say?” And then, of course, that response might be garbled. Clearly, we’re heading down a difficult path.

<a id="b33"></a>

- A second alternative is to add enough checksum bits to allow the sender not only to detect, but also to recover from, bit errors. This solves the immediate problem for a channel that can corrupt packets but not lose them.

<a id="b34"></a>

- A third approach is for the sender simply to resend the current data packet when it receives a garbled ACK or NAK packet. This approach, however, introduces <strong>duplicate packets</strong> into the sender-to-receiver channel. The fundamental difficulty with duplicate packets is that the receiver doesn’t know whether the ACK or NAK <em>it</em> last sent was received correctly at the sender. Thus, it cannot know <em>a priori</em> whether an arriving packet contains new data or is a retransmission!

<a id="b35"></a>

A simple solution to this new problem (and one adopted in almost all existing data transfer protocols, including TCP) is to add a new field to the data packet and have the sender number its data packets by putting a <strong>sequence number</strong> into this field. The receiver then need only check this sequence number to determine whether or not the received packet is a retransmission. For this simple case of a stop-and-wait protocol, a <span style="border-bottom:1px dotted currentColor" data-gap="284-1">1-bit</span> sequence number will suffice, since it will allow the receiver to know whether the sender is resending the previously transmitted packet (the sequence number of the received packet has the same sequence number as the most recently received packet) or a new packet (the sequence number changes, moving “forward” in <span style="border-bottom:1px dotted currentColor" data-gap="284-2">modulo-2</span> arithmetic). Since we are currently assuming a channel that does not lose packets, ACK and NAK packets do not themselves need to indicate the sequence number of the packet they are acknowledging. The sender knows that a received ACK or NAK packet (whether garbled or not) was generated in response to its most recently transmitted data packet.

> 中文第 8 版第 154 页　旧版在这种停等情形下使用 1 比特序号，新分组的序号按模 2 运算，在 0 和 1 之间交替。

<a id="b36"></a>

[Figures 3.11](net-3-4.md#b38) and [3.12](net-3-4.md#b40) show the FSM description for `rdt2.1`, our fixed version of `rdt2.0`. The `rdt2.1` sender and receiver FSMs each now have twice as many states as before. This is because the protocol state must now reflect whether the packet currently being sent (by the sender) or expected (at the receiver) should have a sequence number of <span style="border-bottom:1px dotted currentColor" data-gap="285-1">0</span> or <span style="border-bottom:1px dotted currentColor" data-gap="285-2">1</span>. Note that the actions in those states where a <span style="border-bottom:1px dotted currentColor" data-gap="285-3">0</span>-numbered packet is being sent or expected are mirror images of those where a <span style="border-bottom:1px dotted currentColor" data-gap="285-4">1</span>-numbered packet is being sent or expected; the only differences have to do with the handling of the sequence number.

<a id="b38"></a>

![Figure 3.11 · rdt2.1 sender — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-11-en.svg)

**State transitions**

rdt2.1 · State transitions

| From → To | Event / actions |
| --- | --- |
| Wait for call 0 from above → Wait for ACK or NAK 0 | `rdt_send(data)`<br>`sndpkt=make_pkt(0,data,checksum)`<br>`udt_send(sndpkt)` |
| Wait for ACK or NAK 0 → Wait for call 1 from above | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt)`<br>`Λ` |
| Wait for ACK or NAK 0 (same state) | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isNAK(rcvpkt))`<br>`udt_send(sndpkt)` |
| Wait for call 1 from above → Wait for ACK or NAK 1 | `rdt_send(data)`<br>`sndpkt=make_pkt(1,data,checksum)`<br>`udt_send(sndpkt)` |
| Wait for ACK or NAK 1 → Wait for call 0 from above | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt)`<br>`Λ` |
| Wait for ACK or NAK 1 (same state) | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isNAK(rcvpkt))`<br>`udt_send(sndpkt)` |

<a id="b37"></a>

[Figure 3.11](net-3-4.md#b38): `rdt2.1` sender

<a id="b40"></a>

![Figure 3.12 · rdt2.1 receiver — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-12-en.svg)

**State transitions**

rdt2.1 · State transitions

| From → To | Event / actions |
| --- | --- |
| Wait for 0 from below → Wait for 1 from below | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq0(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK,checksum)`<br>`udt_send(sndpkt)` |
| Wait for 0 from below (same state) | `rdt_rcv(rcvpkt) && corrupt(rcvpkt)`<br>`sndpkt=make_pkt(NAK,checksum)`<br>`udt_send(sndpkt)` |
| Wait for 0 from below (same state) | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq1(rcvpkt)`<br>`sndpkt=make_pkt(ACK,checksum)`<br>`udt_send(sndpkt)` |
| Wait for 1 from below → Wait for 0 from below | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq1(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK,checksum)`<br>`udt_send(sndpkt)` |
| Wait for 1 from below (same state) | `rdt_rcv(rcvpkt) && corrupt(rcvpkt)`<br>`sndpkt=make_pkt(NAK,checksum)`<br>`udt_send(sndpkt)` |
| Wait for 1 from below (same state) | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq0(rcvpkt)`<br>`sndpkt=make_pkt(ACK,checksum)`<br>`udt_send(sndpkt)` |

<a id="b39"></a>

[Figure 3.12](net-3-4.md#b40): `rdt2.1` receiver

<a id="b41"></a>

Protocol `rdt2.1` uses both positive and negative acknowledgments from the receiver to the sender. When an out-of-order packet is received, the receiver sends a positive acknowledgment for the packet it has received. When a corrupted packet is received, the receiver sends a negative acknowledgment. We can accomplish the same effect as a NAK if, instead of sending a NAK, we send an ACK for the last correctly received packet. A sender that receives two ACKs for the same packet (that is, receives <strong>duplicate ACKs</strong>) knows that the receiver did not correctly receive the packet following the packet that is being ACKed twice. Our NAK-free reliable data transfer protocol for a channel with bit errors is `rdt2.2`, shown in [Figures 3.13](net-3-4.md#b43) and [3.14](net-3-4.md#b45). One subtle change between `rtdt2.1` and `rdt2.2` is that the receiver must now include the sequence number of the packet being acknowledged by an ACK message (this is done by including the `ACK`, `0` or `ACK`, `1` argument in `make_pkt()` in the receiver FSM), and the sender must now check the sequence number of the packet being acknowledged by a received ACK message (this is done by including the `0` or `1` argument in `isACK()` in the sender FSM).

> 校注　原页在比较两个版本时误写为 rtdt2.1。同段开头的协议名为 rdt2.1。

<a id="b43"></a>

![Figure 3.13 · rdt2.2 sender — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-13-en.svg)

**State transitions**

rdt2.2 · State transitions

| From → To | Event / actions |
| --- | --- |
| Wait for call 0 from above → Wait for ACK 0 | `rdt_send(data)`<br>`sndpkt=make_pkt(0,data,checksum)`<br>`udt_send(sndpkt)` |
| Wait for ACK 0 → Wait for call 1 from above | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt,0)`<br>`Λ` |
| Wait for ACK 0 (same state) | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isACK(rcvpkt,1))`<br>`udt_send(sndpkt)` |
| Wait for call 1 from above → Wait for ACK 1 | `rdt_send(data)`<br>`sndpkt=make_pkt(1,data,checksum)`<br>`udt_send(sndpkt)` |
| Wait for ACK 1 → Wait for call 0 from above | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt,1)`<br>`Λ` |
| Wait for ACK 1 (same state) | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isACK(rcvpkt,0))`<br>`udt_send(sndpkt)` |

<a id="b42"></a>

[Figure 3.13](net-3-4.md#b43): `rdt2.2` sender

<a id="b45"></a>

![Figure 3.14 · rdt2.2 receiver — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-14-en.svg)

**State transitions**

rdt2.2 · State transitions

| From → To | Event / actions |
| --- | --- |
| Wait for 0 from below → Wait for 1 from below | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq0(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK,0,checksum)`<br>`udt_send(sndpkt)` |
| Wait for 0 from below (same state) | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| has_seq1(rcvpkt))`<br>`sndpkt=make_pkt(ACK,1,checksum)`<br>`udt_send(sndpkt)` |
| Wait for 1 from below → Wait for 0 from below | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && has_seq1(rcvpkt)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(ACK,1,checksum)`<br>`udt_send(sndpkt)` |
| Wait for 1 from below (same state) | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| has_seq0(rcvpkt))`<br>`sndpkt=make_pkt(ACK,0,checksum)`<br>`udt_send(sndpkt)` |

<a id="b44"></a>

[Figure 3.14](net-3-4.md#b45): `rdt2.2` receiver

<a id="b46"></a>

### Reliable Data Transfer over a Lossy Channel with Bit Errors: `rdt3.0`

<a id="b47"></a>

Suppose now that in addition to corrupting bits, the underlying channel can <em>lose</em> packets as well, a not-uncommon event in today’s computer networks (including the Internet). Two additional concerns must now be addressed by the protocol: how to detect packet loss and what to do when packet loss occurs. The use of checksumming, sequence numbers, ACK packets, and retransmissions—the techniques already developed in `rdt2.2`—will allow us to answer the latter concern. Handling the first concern will require adding a new protocol mechanism.

<a id="b48"></a>

There are many possible approaches toward dealing with packet loss (several more of which are explored in the exercises at the end of the chapter). Here, we’ll put the burden of detecting and recovering from lost packets on the sender. Suppose that the sender transmits a data packet and either that packet, or the receiver’s ACK of that packet, gets lost. In either case, no reply is forthcoming at the sender from the receiver. If the sender is willing to wait long enough so that it is <em>certain</em> that a packet has been lost, it can simply retransmit the data packet. You should convince yourself that this protocol does indeed work.

<a id="b49"></a>

But how long must the sender wait to be certain that something has been lost? The sender must clearly wait at least as long as a round-trip delay between the sender and receiver (which may include buffering at intermediate routers) plus whatever amount of time is needed to process a packet at the receiver. In many networks, this worst-case maximum delay is very difficult even to estimate, much less know with certainty. Moreover, the protocol should ideally recover from packet loss as soon as possible; waiting for a worst-case delay could mean a long wait until error recovery is initiated. The approach thus adopted in practice is for the sender to judiciously choose a time value such that packet loss is likely, although not guaranteed, to have happened. If an ACK is not received within this time, the packet is retransmitted. Note that if a packet experiences a particularly large delay, the sender may retransmit the packet even though neither the data packet nor its ACK have been lost. This introduces the possibility of <strong>duplicate data packets</strong> in the sender-to-receiver channel. Happily, protocol `rdt2.2` already has enough functionality (that is, sequence numbers) to handle the case of duplicate packets.

<a id="b50"></a>

From the sender’s viewpoint, retransmission is a panacea. The sender does not know whether a data packet was lost, an ACK was lost, or if the packet or ACK was simply overly delayed. In all cases, the action is the same: retransmit. Implementing a time-based retransmission mechanism requires a <strong>countdown timer</strong> that can interrupt the sender after a given amount of time has expired. The sender will thus need to be able to (1) start the timer each time a packet (either a first-time packet or a retransmission) is sent, (2) respond to a timer interrupt (taking appropriate actions), and (3) stop the timer.

<a id="b51"></a>

[Figure 3.15](net-3-4.md#b53) shows the sender FSM for `rdt3.0`, a protocol that reliably transfers data over a channel that can corrupt or lose packets; in the homework problems, you’ll be asked to provide the receiver FSM for `rdt3.0`. [Figure 3.16](net-3-4.md#b55) shows how the protocol operates with no lost or delayed packets and how it handles lost data packets. In [Figure 3.16](net-3-4.md#b55), time moves forward from the top of the diagram toward the bottom of the diagram; note that a receive time for a packet is necessarily later than the send time for a packet as a result of transmission and propagation delays. In [Figures 3.16(b)](net-3-4.md#b55)–(d), the send-side brackets indicate the times at which a timer is set and later times out. Several of the more subtle aspects of this protocol are explored in the exercises at the end of this chapter. Because packet sequence numbers alternate between <span style="border-bottom:1px dotted currentColor" data-gap="289-1">0</span> and <span style="border-bottom:1px dotted currentColor" data-gap="289-2">1</span>, protocol `rdt3.0` is sometimes known as the <strong>alternating-bit protocol</strong>

<a id="b53"></a>

![Figure 3.15 · rdt3.0 sender — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-15-en.svg)

**State transitions**

rdt3.0 · State transitions

| From → To | Event / actions |
| --- | --- |
| Wait for call 0 from above → Wait for ACK 0 | `rdt_send(data)`<br>`sndpkt=make_pkt(0,data,checksum)`<br>`udt_send(sndpkt)`<br>`start_timer` |
| Wait for ACK 0 → Wait for call 1 from above | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt,0)`<br>`stop_timer` |
| Wait for ACK 0 (same state) | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isACK(rcvpkt,1))`<br>`Λ` |
| Wait for ACK 0 (same state) | `timeout`<br>`udt_send(sndpkt)`<br>`start_timer` |
| Wait for call 0 from above (same state) | `rdt_rcv(rcvpkt)`<br>`Λ` |
| Wait for call 1 from above → Wait for ACK 1 | `rdt_send(data)`<br>`sndpkt=make_pkt(1,data,checksum)`<br>`udt_send(sndpkt)`<br>`start_timer` |
| Wait for ACK 1 → Wait for call 0 from above | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && isACK(rcvpkt,1)`<br>`stop_timer` |
| Wait for ACK 1 (same state) | `rdt_rcv(rcvpkt) && (corrupt(rcvpkt) \|\| isACK(rcvpkt,0))`<br>`Λ` |
| Wait for ACK 1 (same state) | `timeout`<br>`udt_send(sndpkt)`<br>`start_timer` |
| Wait for call 1 from above (same state) | `rdt_rcv(rcvpkt)`<br>`Λ` |

<a id="b52"></a>

[Figure 3.15](net-3-4.md#b53): `rdt3.0` sender

<a id="b55"></a>

![Figure 3.16 · Operation of the alternating-bit protocol rdt3.0 — The four traces show normal operation, loss of packet 1, loss of ACK1, and a premature timeout. Duplicate packets are detected and redundant acknowledgments ignored.](../../assets/net/drawings/fig-3-16-en.svg)

<a id="b54"></a>

[Figure 3.16](net-3-4.md#b55): Operation of `rdt3.0`, the alternating-bit protocol

<a id="b56"></a>

We have now assembled the key elements of a data transfer protocol. Checksums, sequence numbers, timers, and positive and negative acknowledgment packets each play a crucial and necessary role in the operation of the protocol. We now have a working reliable data transfer protocol!

<a id="b57"></a>

## 3.4.2 Pipelined Reliable Data Transfer Protocols

<a id="b58"></a>

Protocol `rdt3.0` is a functionally correct protocol, but it is unlikely that anyone would be happy with its performance, particularly in today’s high-speed networks. At the heart of `rdt3.0`’s performance problem is the fact that it is a stop-and-wait protocol.

<a id="b59"></a>

To appreciate the performance impact of this stop-and-wait behavior, consider an idealized case of two hosts, one located on the West Coast of the United States and the other located on the East Coast, as shown in [Figure 3.17](net-3-4.md#b62). The speed-of-light round-trip propagation delay between these two end systems, RTT, is approximately <span style="border-bottom:1px dotted currentColor" data-gap="291-1">30 milliseconds</span>. Suppose that they are connected by a channel with a transmission rate, <span style="border-bottom:1px dotted currentColor" data-gap="291-2"><em>R</em></span>, of <span style="border-bottom:1px dotted currentColor" data-gap="291-3">1 Gbps</span> ($10^9\,\mathrm{bits}$ per second). With a packet size, <span style="border-bottom:1px dotted currentColor" data-gap="291-5"><em>L</em></span>, of <span style="border-bottom:1px dotted currentColor" data-gap="291-6">1,000 bytes</span> <span style="border-bottom:1px dotted currentColor" data-gap="291-7">(8,000 bits)</span> per packet, including both header fields and data, the time needed to actually transmit the packet into the <span style="border-bottom:1px dotted currentColor" data-gap="291-8">1 Gbps</span> link is

> 中文第 8 版第 159 页　旧版例中，RTT 约为 30 毫秒，链路速率为 1 Gbps。每个分组长 1,000 字节，即 8,000 比特，发送耗时 L/R = 8 微秒。

<a id="b60"></a>

$$
t_{\mathrm{trans}}=\frac{L}{R}=\frac{8000\,\mathrm{bit}}{10^9\,\mathrm{bit/s}}=8\,\mu\mathrm{s}
$$

<a id="b62"></a>

![Figure 3.17 · Stop-and-wait versus pipelining — Two hosts on opposite US coasts exchange packets. With stop-and-wait, just one data packet is in flight. Pipelining allows several data packets and returning ACKs in flight together.](../../assets/net/drawings/fig-3-17-en.svg)

<a id="b61"></a>

[Figure 3.17](net-3-4.md#b62): Stop-and-wait versus pipelined protocol

<a id="b63"></a>

[Figure 3.18(a)](net-3-4.md#b66) shows that with our stop-and-wait protocol, if the sender begins sending the packet at <span style="border-bottom:1px dotted currentColor" data-gap="291-9"><em>t</em> = 0</span>, then at $t=L/R=8$ microseconds, the last bit enters the channel at the sender side. The packet then makes its <span style="border-bottom:1px dotted currentColor" data-gap="291-11">15-msec</span> cross-country journey, with the last bit of the packet emerging at the receiver at $t=\mathrm{RTT}/2+L/R=15.008\,\mathrm{ms}$. Assuming for simplicity that ACK packets are extremely small (so that we can ignore their transmission time) and that the receiver can send an ACK as soon as the last bit of a data packet is received, the ACK emerges back at the sender at $t=\mathrm{RTT}+L/R=30.008$ msec. At this point, the sender can now transmit the next message. Thus, in <span style="border-bottom:1px dotted currentColor" data-gap="291-14">30.008 msec</span> the sender was sending for only <span style="border-bottom:1px dotted currentColor" data-gap="291-15">0.008 msec</span>. If we define the <strong>utilization</strong> of the sender (or the channel) as the fraction of time the sender is actually busy sending bits into the channel, the analysis in [Figure 3.18(a)](net-3-4.md#b66) shows that the stop-and-wait protocol has a rather dismal sender utilization, $U_{\mathrm{sender}}$, of

> 中文第 8 版第 159 页　按旧版例中的时间轴，接收方在 15.008 毫秒时收齐分组，发送方在 30.008 毫秒时收到确认。发送方利用率为 (L/R)/(RTT + L/R) = 0.008/30.008，约为 0.00027。

<a id="b64"></a>

$$
U_{\mathrm{sender}}=\frac{\dfrac{L}{R}}{\mathrm{RTT}+\dfrac{L}{R}}=\frac{0.008}{30.008}\approx 0.00027
$$

<a id="b66"></a>

![Figure 3.18 · Stop-and-wait and pipelined sending — A packet takes L/R to transmit. By the time the first acknowledgment returns at RTT + L/R, pipelining has sent three packets while stop-and-wait has sent one.](../../assets/net/drawings/fig-3-18-en.svg)

<a id="b65"></a>

[Figure 3.18](net-3-4.md#b66): Stop-and-wait and pipelined sending

<a id="b67"></a>

That is, the sender was busy only <span style="border-bottom:1px dotted currentColor" data-gap="292-1">2.7</span> hundredths of one percent of the time! Viewed another way, the sender was able to send only <span style="border-bottom:1px dotted currentColor" data-gap="292-2">1,000 bytes</span> in <span style="border-bottom:1px dotted currentColor" data-gap="293-1">30.008 milliseconds</span>, an effective throughput of only <span style="border-bottom:1px dotted currentColor" data-gap="293-2">267 kbps</span>—even though a <span style="border-bottom:1px dotted currentColor" data-gap="293-3">1 Gbps</span> link was available! Imagine the unhappy network manager who just paid a fortune for a gigabit capacity link but manages to get a throughput of only <span style="border-bottom:1px dotted currentColor" data-gap="293-4">267 kilobits</span> per second! This is a graphic example of how network protocols can limit the capabilities provided by the underlying network hardware. Also, we have neglected lower-layer protocol-processing times at the sender and receiver, as well as the processing and queuing delays that would occur at any intermediate routers between the sender and receiver. Including these effects would serve only to further increase the delay and further accentuate the poor performance.

> 中文第 8 版第 159 页　旧版以每 30.008 毫秒发送 1,000 字节计算，有效吞吐量约为 267 kbps，尽管链路速率为 1 Gbps。

<a id="b68"></a>

The solution to this particular performance problem is simple: Rather than operate in a stop-and-wait manner, the sender is allowed to send multiple packets without waiting for acknowledgments, as illustrated in [Figure 3.17(b)](net-3-4.md#b62). [Figure 3.18(b)](net-3-4.md#b66) shows that if the sender is allowed to transmit three packets before having to wait for acknowledgments, the utilization of the sender is essentially tripled. Since the many in-transit sender-to-receiver packets can be visualized as filling a pipeline, this technique is known as <strong>pipelining</strong>. Pipelining has the following consequences for reliable data transfer protocols:

<a id="b69"></a>

- The range of sequence numbers must be increased, since each in-transit packet (not counting retransmissions) must have a unique sequence number and there may be multiple, in-transit, unacknowledged packets.

<a id="b70"></a>

- The sender and receiver sides of the protocols may have to buffer more than one packet. Minimally, the sender will have to buffer packets that have been transmitted but not yet acknowledged. Buffering of correctly received packets may also be needed at the receiver, as discussed below.

<a id="b71"></a>

- The range of sequence numbers needed and the buffering requirements will depend on the manner in which a data transfer protocol responds to lost, corrupted, and overly delayed packets. Two basic approaches toward pipelined error recovery can be identified: <strong>Go-Back-N</strong> and <strong>selective repeat</strong>.

<a id="b72"></a>

## 3.4.3 Go-Back-N (GBN)

<a id="b73"></a>

In a <strong>Go-Back-N (GBN) protocol</strong>, the sender is allowed to transmit multiple packets (when available) without waiting for an acknowledgment, but is constrained to have no more than some maximum allowable number, <span style="border-bottom:1px dotted currentColor" data-gap="294-1"><em>N</em></span>, of unacknowledged packets in the pipeline. We describe the <span style="border-bottom:1px dotted currentColor" data-gap="294-2">GBN</span> protocol in some detail in this section. But before reading on, you are encouraged to play with the GBN animation (an awesome interactive animation) at the companion Web site.

<a id="b74"></a>

[Figure 3.19](net-3-4.md#b76) shows the sender’s view of the range of sequence numbers in a GBN protocol. If we define `base` to be the sequence number of the oldest unacknowledged packet and `nextseqnum` to be the smallest unused sequence number (that is, the sequence number of the next packet to be sent), then four intervals in the range of sequence numbers can be identified. Sequence numbers in the interval \[`0,base-1`\] correspond to packets that have already been transmitted and acknowledged. The interval `[base,nextseqnum-1]` corresponds to packets that have been sent but not yet acknowledged. Sequence numbers in the interval `[nextseqnum,base+N-1]` can be used for packets that can be sent immediately, should data arrive from the upper layer. Finally, sequence numbers greater than or equal to `base+N` cannot be used until an unacknowledged packet currently in the pipeline (specifically, the packet with sequence number `base`) has been acknowledged.

<a id="b76"></a>

![Figure 3.19 · Sender’s view of sequence numbers in Go-Back-N — The window starts at base and spans N sequence numbers. The next unused sequence number is nextseqnum.](../../assets/net/drawings/fig-3-19-en.svg)

<a id="b75"></a>

[Figure 3.19](net-3-4.md#b76): Sender’s view of sequence numbers in Go-Back-N

<a id="b77"></a>

As suggested by [Figure 3.19](net-3-4.md#b76), the range of permissible sequence numbers for transmitted but not yet acknowledged packets can be viewed as a window of size <em>N</em> over the range of sequence numbers. As the protocol operates, this window slides forward over the sequence number space. For this reason, <span style="border-bottom:1px dotted currentColor" data-gap="295-1"><em>N</em></span> is often referred to as the <strong>window size</strong> and the GBN protocol itself as a <strong>sliding-window protocol</strong>. You might be wondering why we would even limit the number of outstanding, unacknowledged packets to a value of <span style="border-bottom:1px dotted currentColor" data-gap="295-2"><em>N</em></span> in the first place. Why not allow an unlimited number of such packets? We’ll see in [Section 3.5](net-3-5.md) that flow control is one reason to impose a limit on the sender. We’ll examine another reason to do so in [Section 3.7](net-3-7.md), when we study TCP congestion control.

<a id="b78"></a>

In practice, a packet’s sequence number is carried in a fixed-length field in the packet header. If $k$ is the number of bits in the packet sequence number field, the range of sequence numbers is thus $[0,2^k-1]$. With a finite range of sequence numbers, all arithmetic involving sequence numbers must then be done using modulo $2^k$ arithmetic. (That is, the sequence number space can be thought of as a ring of size $2^k$, where sequence number $2^k-1$ is immediately followed by sequence number <span style="border-bottom:1px dotted currentColor" data-gap="295-8">0</span>.) Recall that `rdt3.0` had a <span style="border-bottom:1px dotted currentColor" data-gap="295-9">1-bit</span> sequence number and a range of sequence numbers of $[0,1]$. Several of the problems at the end of this chapter explore the consequences of a finite range of sequence numbers. We will see in [Section 3.5](net-3-5.md) that TCP has a <span style="border-bottom:1px dotted currentColor" data-gap="295-11">32-bit</span> sequence number field, where TCP sequence numbers count bytes in the byte stream rather than packets.

> 中文第 8 版第 161 页　旧版用 k 表示序号字段的比特数，序号范围为 0 至 2ᵏ−1，按模 2ᵏ 运算。最大序号之后回到 0。

<a id="b79"></a>

[Figures 3.20](net-3-4.md#b81) and [3.21](net-3-4.md#b83) give an extended FSM description of the sender and receiver sides of an ACK-based, NAK-free, GBN protocol. We refer to this FSM description as an <em>extended FSM</em> because we have added variables (similar to programming-language variables) for `base` and `nextseqnum`, and added operations on these variables and conditional actions involving these variables. Note that the extended FSM specification is now beginning to look somewhat like a programming-language specification. \[Bochman 1984\] provides an excellent survey of additional extensions to FSM techniques as well as other programming-language-based techniques for specifying protocols.

<a id="b81"></a>

![Figure 3.20 · GBN sender — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-20-en.svg)

**State transitions**

GBN · State transitions

| From → To | Event / actions |
| --- | --- |
| Start → Wait | `Λ`<br>`base=1`<br>`nextseqnum=1` |
| Wait (same state) | `rdt_send(data)`<br>`if(nextseqnum<base+N){`<br><code>   sndpkt[nextseqnum]=make_pkt(nextseqnum,data,checksum)</code><br><code>   udt_send(sndpkt[nextseqnum])</code><br><code>   if(base==nextseqnum)</code><br><code>      start_timer</code><br><code>   nextseqnum++</code><br><code>   }</code><br>`else`<br><code>   refuse_data(data)</code> |
| Wait (same state) | `timeout`<br>`start_timer`<br>`udt_send(sndpkt[base])`<br>`udt_send(sndpkt[base+1])`<br>`⋮`<br>`udt_send(sndpkt[nextseqnum-1])` |
| Wait (same state) | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt)`<br>`base=getacknum(rcvpkt)+1`<br>`if(base==nextseqnum)`<br><code>   stop_timer</code><br>`else`<br><code>   start_timer</code> |
| Wait (same state) | `rdt_rcv(rcvpkt) && corrupt(rcvpkt)`<br>`Λ` |

<a id="b80"></a>

[Figure 3.20](net-3-4.md#b81): Extended FSM description of the GBN sender

<a id="b83"></a>

![Figure 3.21 · GBN receiver — State diagram. A dashed arrow enters the initial state. Each transition shows the event above the line and the actions below it. Λ denotes no action or a null event.](../../assets/net/drawings/fig-3-21-en.svg)

**State transitions**

GBN · State transitions

| From → To | Event / actions |
| --- | --- |
| Wait (same state) | `rdt_rcv(rcvpkt) && notcorrupt(rcvpkt) && hasseqnum(rcvpkt,expectedseqnum)`<br>`extract(rcvpkt,data)`<br>`deliver_data(data)`<br>`sndpkt=make_pkt(expectedseqnum,ACK,checksum)`<br>`udt_send(sndpkt)`<br>`expectedseqnum++` |
| Start → Wait | `Λ`<br>`expectedseqnum=1`<br>`sndpkt=make_pkt(0,ACK,checksum)` |
| Wait (same state) | `default`<br>`udt_send(sndpkt)` |

<a id="b82"></a>

[Figure 3.21](net-3-4.md#b83): Extended FSM description of the GBN receiver

<a id="b84"></a>

The GBN sender must respond to three types of events:

<a id="b85"></a>

- <em>Invocation from above.</em> When `rdt_send()` is called from above, the sender first checks to see if the window is full, that is, whether there are <em>N</em> outstanding, unacknowledged packets. If the window is not full, a packet is created and sent, and variables are appropriately updated. If the window is full, the sender simply returns the data back to the upper layer, an implicit indication that the window is full. The upper layer would presumably then have to try again later. In a real implementation, the sender would more likely have either buffered (but not immediately sent) this data, or would have a synchronization mechanism (for example, a semaphore or a flag) that would allow the upper layer to call `rdt_send()` only when the window is not full.

<a id="b86"></a>

- <em>Receipt of an ACK.</em> In our GBN protocol, an acknowledgment for a packet with sequence number $n$ will be taken to be a <strong>cumulative acknowledgment</strong>, indicating that all packets with a sequence number up to and including $n$ have been correctly received at the receiver. We’ll come back to this issue shortly when we examine the receiver side of GBN.

<a id="b87"></a>

- <em>A timeout event.</em> The protocol’s name, “Go-Back-N,” is derived from the sender’s behavior in the presence of lost or overly delayed packets. As in the stop-and-wait protocol, a timer will again be used to recover from lost data or acknowledgment packets. If a timeout occurs, the sender resends <em>all</em> packets that have been previously sent but that have not yet been acknowledged. Our sender in [Figure 3.20](net-3-4.md#b81) uses only a single timer, which can be thought of as a timer for the oldest transmitted but not yet acknowledged packet. If an ACK is received but there are still additional transmitted but not yet acknowledged packets, the timer is restarted. If there are no outstanding, unacknowledged packets, the timer is stopped.

<a id="b88"></a>

The receiver’s actions in GBN are also simple. If a packet with sequence number $n$ is received correctly and is in order (that is, the data last delivered to the upper layer came from a packet with sequence number $n-1$), the receiver sends an ACK for packet $n$ and delivers the data portion of the packet to the upper layer. In all other cases, the receiver discards the packet and resends an ACK for the most recently received in-order packet. Note that since packets are delivered one at a time to the upper layer, if packet $k$ has been received and delivered, then all packets with a sequence number lower than $k$ have also been delivered. Thus, the use of cumulative acknowledgments is a natural choice for GBN.

> 中文第 8 版第 163 页　旧版以 n 表示正确且按序到达的分组序号。上次交付的是 n−1 号分组，本次对 n 号分组的确认也涵盖此前所有按序收到的分组。

<a id="b89"></a>

In our GBN protocol, the receiver discards a packet that has been received correctly but has a sequence number that is larger than `expectedseqnum`. For example, if the GBN receiver is waiting for a packet with sequence number $n$, and a packet with sequence number $n+1$ arrives, that packet is discarded by the GBN receiver in [Figure 3.21](net-3-4.md#b83), even though the data in the arriving packet will eventually need to be delivered to the upper layer at the receiver. Why not buffer (but not ACK) the received data in packet $n+1$, and then ACK and deliver this packet later, following the eventual correct receipt of a packet with sequence number $n$? While the need for receiver buffering introduces additional complexity into the GBN receiver and requires more receiver memory, this buffering of correctly-received data with larger-than-expected sequence numbers is indeed often performed in practice.

> 中文第 8 版第 163 页　旧版举例时，接收方正等候 n 号分组，此时到达的 n+1 号分组即使无误，也会被这个 GBN 接收方丢弃。

<a id="b90"></a>

[Figure 3.22](net-3-4.md#b92) shows the operation of the GBN protocol for the case of a window size of four packets. Because of this window size limitation, the sender sends packets <span style="border-bottom:1px dotted currentColor" data-gap="298-7">0</span> through <span style="border-bottom:1px dotted currentColor" data-gap="298-8">3</span> but then must wait for one or more of these packets to be acknowledged before proceeding. As each successive ACK (for example, `ACK0` and `ACK1`) is received, the window slides forward and the sender can transmit one new packet (<span style="border-bottom:1px dotted currentColor" data-gap="298-9">pkt4</span> and <span style="border-bottom:1px dotted currentColor" data-gap="298-10">pkt5</span>, respectively). On the receiver side, packet <span style="border-bottom:1px dotted currentColor" data-gap="298-11">2</span> is lost and thus packets <span style="border-bottom:1px dotted currentColor" data-gap="298-12">3</span>, <span style="border-bottom:1px dotted currentColor" data-gap="298-13">4</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="298-14">5</span> are found to be out of order and are discarded.

<a id="b92"></a>

![Figure 3.22 · Go-Back-N in operation — Packet 2 is lost. The receiver discards packets 3, 4, and 5 and repeats ACK1. When packet 2 times out, the sender retransmits packets 2 through 5.](../../assets/net/drawings/fig-3-22-en.svg)

<a id="b91"></a>

[Figure 3.22](net-3-4.md#b92): Go-Back-N in operation

<a id="b93"></a>

Before closing our discussion of GBN, it is worth noting that an implementation of this protocol in a protocol stack would likely have a structure similar to that of the extended FSM in [Figure 3.20](net-3-4.md#b81). The implementation would also likely be in the form of various procedures that implement the actions to be taken in response to the various events that can occur. In such <strong>event-based programming</strong>, the various procedures are called (invoked) either by other procedures in the protocol stack, or as the result of an interrupt. In the sender, these events would be (1) a call from the upper-layer entity to invoke `rdt_send()`, (2) a timer interrupt, and (3) a call from the lower layer to invoke `rdt_rcv()` when a packet arrives. The programming exercises at the end of this chapter will give you a chance to actually implement these routines in a simulated, but realistic, network setting.

<a id="b94"></a>

The GBN protocol incorporates almost all of the techniques that we will encounter when we study the reliable data transfer components of TCP in [Section 3.5](net-3-5.md). These techniques include the use of sequence numbers, cumulative acknowledgments, checksums, and a timeout/retransmit operation.

<a id="b95"></a>

## 3.4.4 Selective Repeat (SR)

<a id="b96"></a>

The GBN protocol allows the sender to potentially “fill the pipeline” in [Figure 3.17](net-3-4.md#b62) with packets, thus avoiding the channel utilization problems we noted with stop-and-wait protocols. There are, however, scenarios in which GBN itself suffers from performance problems. In particular, when the window size and bandwidth-delay product are both large, many packets can be in the pipeline. A single packet error can thus cause GBN to retransmit a large number of packets, many unnecessarily if they have been correctly received but are out-of-order and thus buffered at the receiver. As the probability of channel errors increases, the pipeline can become filled with these unnecessary retransmissions. Imagine, in our message-dictation scenario, that if every time a word was garbled, the surrounding <span style="border-bottom:1px dotted currentColor" data-gap="300-1">1,000</span> words (for example, a window size of <span style="border-bottom:1px dotted currentColor" data-gap="300-2">1,000</span> words) had to be repeated. The dictation would be slowed by all of the reiterated words.

<a id="b97"></a>

As the name suggests, selective-repeat protocols avoid unnecessary retransmissions by having the sender retransmit only those packets that were received in error (that is, were lost or corrupted) at the receiver. This individual, as-needed, retransmission will require that the receiver <em>individually</em> acknowledge correctly received packets. A window size of <span style="border-bottom:1px dotted currentColor" data-gap="300-3"><em>N</em></span> will again be used to limit the number of outstanding, unacknowledged packets in the pipeline. However, unlike GBN, the sender will have already received ACKs for some of the packets in the window. [Figure 3.23](net-3-4.md#b99) shows the SR sender’s view of the sequence number space. [Figure 3.24](net-3-4.md#b101) details the various actions taken by the SR sender.

<a id="b99"></a>

![Figure 3.23 · Selective-repeat sender and receiver windows — Both windows span N sequence numbers. The dashed line marks the packet the receiver is waiting for. The next three packets are buffered and acknowledged.](../../assets/net/drawings/fig-3-23-en.svg)

<a id="b98"></a>

[Figure 3.23](net-3-4.md#b99): Selective-repeat (SR) sender and receiver views of sequence-number space

<a id="b100"></a>

[Figure 3.24](net-3-4.md#b101): SR sender events and actions

<a id="b101"></a>

1\. <em>Data received from above.</em> When data is received from above, the SR sender checks the next available sequence number for the packet. If the sequence number is within the sender’s window, the data is packetized and sent; otherwise it is either buffered or returned to the upper layer for later transmission, as in GBN.

<a id="b102"></a>

2\. <em>Timeout.</em> Timers are again used to protect against lost packets. However, each packet must now have its own logical timer, since only a single packet will be transmitted on timeout. A single hardware timer can be used to mimic the operation of multiple logical timers \[Varghese 1997\].

<a id="b103"></a>

3\. <em>ACK received.</em> If an ACK is received, the SR sender marks that packet as having been received, provided it is in the window. If the packet’s sequence number is equal to `send_base`, the window base is moved forward to the unacknowledged packet with the smallest sequence number. If the window moves and there are untransmitted packets with sequence numbers that now fall within the window, these packets are transmitted.

<a id="b104"></a>

The SR receiver will acknowledge a correctly received packet whether or not it is in order. Out-of-order packets are buffered until any missing packets (that is, packets with lower sequence numbers) are received, at which point a batch of packets can be delivered in order to the upper layer. [Figure 3.25](net-3-4.md#b106) itemizes the various actions taken by the SR receiver. [Figure 3.26](net-3-4.md#b110) shows an example of SR operation in the presence of lost packets. Note that in [Figure 3.26](net-3-4.md#b110), the receiver initially buffers packets <span style="border-bottom:1px dotted currentColor" data-gap="301-1">3</span>, <span style="border-bottom:1px dotted currentColor" data-gap="301-2">4</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="301-3">5</span>, and delivers them together with packet <span style="border-bottom:1px dotted currentColor" data-gap="301-4">2</span> to the upper layer when packet <span style="border-bottom:1px dotted currentColor" data-gap="301-5">2</span> is finally received.

<a id="b105"></a>

[Figure 3.25](net-3-4.md#b106): SR receiver events and actions

<a id="b106"></a>

1\. <em>Packet with sequence number in</em> `[rcv_base, rcv_base+N-1]` <em>is correctly received.</em> In this case, the received packet falls within the receiver’s window and a selective ACK packet is returned to the sender. If the packet was not previously received, it is buffered. If this packet has a sequence number equal to the base of the receive window (`rcv_base` in [Figure 3.22](net-3-4.md#b92)), then this packet, and any previously buffered and consecutively numbered (beginning with `rcv_base`) packets are delivered to the upper layer. The receive window is then moved forward by the number of packets delivered to the upper layer. As an example, consider [Figure 3.26](net-3-4.md#b110). When a packet with a sequence number of `rcv_base=2` is received, it and packets 3, 4, and 5 can be delivered to the upper layer.

<a id="b107"></a>

2\. <em>Packet with sequence number in</em> `[rcv_base-N, rcv_base-1]` <em>is correctly received.</em> In this case, an ACK must be generated, even though this is a packet that the receiver has previously acknowledged.

<a id="b108"></a>

3\. <em>Otherwise.</em> Ignore the packet.

<a id="b110"></a>

![Figure 3.26 · Selective repeat in operation — Shading marks a window of four. When packet 2 is lost, the receiver buffers and acknowledges packets 3, 4, and 5. Only packet 2 is retransmitted, allowing delivery of packets 2 through 5.](../../assets/net/drawings/fig-3-26-en.svg)

<a id="b109"></a>

[Figure 3.26](net-3-4.md#b110): SR operation

<a id="b111"></a>

It is important to note that in Step 2 in [Figure 3.25](net-3-4.md#b106), the receiver reacknowledges (rather than ignores) already received packets with certain sequence numbers <em>below</em> the current window base. You should convince yourself that this reacknowledgment is indeed needed. Given the sender and receiver sequence number spaces in [Figure 3.23](net-3-4.md#b99), for example, if there is no ACK for packet `send_base` propagating from the receiver to the sender, the sender will eventually retransmit packet `send_base`, even though it is clear (to us, not the sender!) that the receiver has already received that packet. If the receiver were not to acknowledge this packet, the sender’s window would never move forward! This example illustrates an important aspect of SR protocols (and many other protocols as well). The sender and receiver will not always have an identical view of what has been received correctly and what has not. For SR protocols, this means that the sender and receiver windows will not always coincide.

<a id="b112"></a>

Let’s conclude our discussion of reliable data transfer protocols by considering one remaining assumption in our underlying channel model. Recall that we have assumed that packets cannot be reordered within the channel between the sender and receiver. This is generally a reasonable assumption when the sender and receiver are connected by a single physical wire. However, when the “channel” connecting the two is a network, packet reordering can occur. One manifestation of packet reordering is that old copies of a packet with a sequence or acknowledgment number of $x$ can appear, even though neither the sender’s nor the receiver’s window contains $x$. With packet reordering, the channel can be thought of as essentially buffering packets and spontaneously emitting these packets at <em>any</em> point in the future. Because sequence numbers may be reused, some care must be taken to guard against such duplicate packets. The approach taken in practice is to ensure that a sequence number is not reused until the sender is “sure” that any previously sent packets with sequence number $x$ are no longer in the network. This is done by assuming that a packet cannot “live” in the network for longer than some fixed maximum amount of time. A maximum packet lifetime of approximately three minutes is assumed in the TCP extensions for high-speed networks \[RFC 7323\]. \[Sunshine 1978\] describes a method for using sequence numbers such that reordering problems can be completely avoided.
