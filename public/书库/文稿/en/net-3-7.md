# 3.7 TCP Congestion Control

原版第 353–375 页 · [中文](../zh/net-3-7.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-3-7.html)

参校 · 中文第 8 版第 192 页 · 3.7 TCP 拥塞控制

<a id="b0"></a>

In this section, we return to our study of TCP. As we learned in [Section 3.5](net-3-5.md), TCP provides a reliable transport service between two processes running on different hosts. Another key component of TCP is its congestion-control mechanism. As indicated in the previous section, what we might refer to as “Classic” TCP—the version of TCP standardized in \[RFC 2581; RFC 5681\] —uses end-to-end congestion control rather than network-assisted congestion control, since the IP layer provides no explicit feedback to the end systems regarding network congestion. We’ll first cover this “classic” version of TCP in depth in [Section 3.7.1](net-3-7.md#b1). In [Section 3.7.2](net-3-7.md#b37), we’ll then look at newer flavors of TCP that use end-end congestion control in different ways than, i.e., “classic TCP. In [Section 3.7.3](net-3-7.md#b69), we’ll study a version of TCP that use an explicit congestion indication provided by the network layer. We’ll then cover the challenge of providing fairness among transport layer flows that must share a congested link in [Section 3.7.4](net-3-7.md#b77).

<a id="b1"></a>

## 3.7.1 Classic End-End TCP Congestion Control

<a id="b2"></a>

The approach taken by TCP is to have each sender limit the rate at which it sends traffic into its connection as a function of perceived network congestion. If a TCP sender perceives that there is little congestion on the path between itself and the destination, then the TCP sender increases its send rate; if the sender perceives that there is congestion along the path, then the sender reduces its send rate. But this approach raises three questions. First, how does a TCP sender limit the rate at which it sends traffic into its connection? Second, how does a TCP sender perceive that there is congestion on the path between itself and the destination? And third, what algorithm should the sender use to change its send rate as a function of perceived end-to-end congestion?

<a id="b3"></a>

There are now many different “flavors” of TCP congestion control that are used in the Internet. \[Ware 2024\] reports on the usage of a dozen of the most widely used TCP congestion control flavors as seen on the Top <span data-gap="354-1">[…]</span> Web sites. We’ll learn in this section how and <em>why</em> four of these TCP congestion control algorithms—“Classic” TCP, TCP Vegas, CUBIC TCP, and BBR—answer these three questions above in different ways.

<a id="b4"></a>

Let’s begin our study of TCP congestion control with “Classic” TCP, and examine how a TCP sender limits the rate at which it sends traffic into its connection. In [Section 3.5](net-3-5.md), we saw that each side of a TCP connection consists of a receive buffer, a send buffer, and several variables (`LastByteRead`, `rwnd`, and so on). The TCP congestion-control mechanism operating at the sender keeps track of an additional variable, the <strong>congestion window</strong>. The congestion window, denoted `cwnd`, imposes a constraint on the rate at which a TCP sender can send traffic into the network. Specifically, the amount of unacknowledged data at a sender may not exceed the minimum of `cwnd` and `rwnd`, that is:

<a id="b5"></a>

$$
\mathrm{LastByteSent}-\mathrm{LastByteAcked}\le\min\{\mathrm{cwnd},\mathrm{rwnd}\}
$$

<a id="b6"></a>

In order to focus on congestion control (as opposed to flow control), let’s assume from now on that the TCP receive buffer is so large that the receive-window constraint can be ignored; thus, the amount of unacknowledged data at the sender is solely limited by `cwnd.` We’ll also assume that the sender always has data to send, that is, that all segments in the congestion window are sent.

<a id="b7"></a>

The constraint above limits the amount of unacknowledged data at the sender and therefore indirectly limits the sender’s send rate. To see this, consider a connection for which loss and packet transmission delays are negligible. Then, roughly, at the beginning of every RTT, the constraint permits the sender to send `cwnd` bytes of data into the connection; at the end of the RTT the sender receives acknowledgments for this data. <em>Thus the sender’s send rate is roughly cwnd/RTT bytes/sec. By adjusting the value of</em> `cwnd`<em>, the sender can therefore adjust the rate at which it sends data into its connection.</em>

<a id="b8"></a>

Let’s next consider how a classic TCP sender perceives that there is congestion on the path between itself and the destination. Let us define a “loss event” at a TCP sender as the occurrence of either a timeout or the receipt of three duplicate ACKs from the receiver. (Recall our discussion in [Section 3.5.4](net-3-5.md#b69) of the timeout event in [Figure 3.32](net-3-5.md#b76) and the subsequent modification to include fast retransmit on receipt of three duplicate ACKs.) When there is excessive congestion, then one (or more) router buffers along the path overflows, causing a datagram (containing a TCP segment) to be dropped. The dropped datagram, in turn, results in a loss event at the sender—either a timeout or the receipt of three duplicate ACKs—which is taken by the sender to be an indication of congestion on the sender-to-receiver path. We should note that while classic TCP infers congestion via a loss event, there are other measurable events (for example, changes in the RTT) that serve as congestion indications in other flavors of TCP congestion control that we will study.

<a id="b9"></a>

Having considered how congestion is detected in classic TCP, let’s next consider the more optimistic case when the network is congestion-free, that is, when a loss event doesn’t occur. In this case, acknowledgments for previously unacknowledged segments will be received at the TCP sender. As we’ll see, classic TCP will take the arrival of these acknowledgments as an indication that all is well—that segments being transmitted into the network are being successfully delivered to the destination—and will use acknowledgments to increase its congestion window size (and hence its transmission rate). Note that if acknowledgments arrive at a relatively slow rate (e.g., if the end-end path has high delay or contains a low-bandwidth link), then the congestion window will be increased at a relatively slow rate. On the other hand, if acknowledgments arrive at a high rate, then the congestion window will be increased more quickly. Because TCP uses acknowledgments to trigger (or clock) its increase in congestion window size, TCP is said to be <strong>self-clocking</strong>.

<a id="b10"></a>

Given the <em>mechanism</em> of adjusting the value of `cwnd` to control the sending rate, the critical question remains: <em>How</em> should an individual TCP sender determine the rate at which it should send? If TCP senders collectively send too fast, they can congest the network, leading to the type of congestion collapse that we saw in [Figure 3.46](net-3-6.md#b29). Indeed, the classic TCP congestion-control algorithm that we’ll study shortly was developed in response to observed Internet congestion collapse \[Jacobson 1988\] under earlier versions of TCP. However, if TCP senders are too cautious and send too slowly, they could underutilize the bandwidth in the network; that is, it would be possible for TCP senders to send at a higher rate without congesting the network. How then do the TCP senders determine their sending rates such that they don’t congest the network but at the same time make use of all the available bandwidth? Are TCP senders explicitly coordinated, or is there a distributed approach in which the TCP senders can set their sending rates based only on local information? Classic TCP answers these questions using the following guiding principles:

<a id="b11"></a>

- <em>A lost segment implies congestion, and hence, the TCP sender’s rate should be decreased when a segment is lost</em>. Recall from our discussion in [Section 3.5.4](net-3-5.md#b69), that a timeout event or the receipt of four acknowledgments for a given segment (one original ACK and then three duplicate ACKs) is interpreted as an implicit “loss event” indication of the segment following the quadruply ACKed segment, triggering a retransmission of the lost segment. From a congestion-control standpoint, the question is how the TCP sender should decrease its congestion window size, and hence its sending rate, in response to this inferred loss event.

<a id="b12"></a>

- <em>An acknowledged segment indicates that the network is delivering the sender’s segments to the receiver, and hence, the sender’s rate can be increased when an ACK arrives for a previously unacknowledged segment</em>. The arrival of acknowledgments is taken as an implicit indication that all is well—segments are being successfully delivered from sender to receiver, and the network is thus not congested. The congestion-window size can thus be increased.

<a id="b13"></a>

- <em>Bandwidth probing</em>. Given ACKs indicating a congestion-free source-to-destination path and loss events indicating a congested path, TCP’s strategy for adjusting its transmission rate is to increase its rate in response to arriving ACKs until a loss event occurs, at which point, the transmission rate is decreased. The TCP sender thus increases its transmission rate to <em>probe</em> for the rate that at which congestion onset begins, backs off from that rate, and then to begins probing again to see if the congestion onset rate has changed. The TCP sender’s behavior is perhaps analogous to the child who requests (and gets) more and more goodies until finally he/she is finally told “No!”, backs off a bit, but then begins making requests again shortly afterward. Note that there is no explicit signaling of congestion state by the network—ACKs and loss events serve as implicit signals—and that each TCP sender acts on local information asynchronously from other TCP senders.

<a id="b14"></a>

Given this overview of TCP congestion control, we’re now in a position to consider the details of the celebrated <strong>TCP congestion-control algorithm</strong>, which we refer to as “classic” TCP and which was first described in \[Jacobson 1988\] and is standardized in \[RFC 5681\]. The algorithm has three major components: (1) slow start, (2) congestion avoidance, and (3) fast recovery. Slow start and congestion avoidance are mandatory components of TCP, differing in how they increase the size of cwnd in response to received ACKs. We’ll see shortly that slow start increases the size of `cwnd` more rapidly (despite its name!) than congestion avoidance. Fast recovery is recommended, but not required, for TCP senders.

<a id="b15"></a>

### Slow Start

<a id="b16"></a>

When a TCP connection begins, the value of `cwnd` is typically initialized to a small value of <span style="border-bottom:1px dotted currentColor" data-gap="357-1">1</span> MSS \[RFC 3390\], resulting in an initial sending rate of roughly MSS/RTT. For example, if $\mathrm{MSS}=500$ bytes and $\mathrm{RTT}=200\,\mathrm{ms}$, the resulting initial sending rate is only about <span style="border-bottom:1px dotted currentColor" data-gap="357-4">20 kbps</span>. Since the available bandwidth to the TCP sender may be much larger than MSS/RTT, the TCP sender would like to find the amount of available bandwidth quickly. Thus, in the <strong>slow-start</strong> state, the value of cwnd begins at <span style="border-bottom:1px dotted currentColor" data-gap="358-1">1</span> MSS and increases by <span style="border-bottom:1px dotted currentColor" data-gap="358-2">1</span> MSS every time a transmitted segment is first acknowledged. In the example of [Figure 3.49](net-3-7.md#b18), TCP sends the first segment into the network and waits for an acknowledgment. When this acknowledgment arrives, the TCP sender increases the congestion window by one MSS and sends out two maximum-sized segments. These segments are then acknowledged, with the sender increasing the congestion window by <span style="border-bottom:1px dotted currentColor" data-gap="358-3">1</span> MSS for each of the acknowledged segments, giving a congestion window of <span style="border-bottom:1px dotted currentColor" data-gap="358-4">4</span> MSS, and so on. This process results in a doubling of the sending rate every RTT. Thus, the TCP send rate starts slow but grows <em>exponentially fast</em> during the slow-start phase

> 中文第 8 版第 194 页　旧版在初始窗口为 1 MSS 的例子中，取 MSS 为 500 字节，RTT 为 200 毫秒，初始发送速率约为 20 kbps。

<a id="b18"></a>

![Figure 3.49 · TCP slow-start — Host A sends one segment to host B, then two, then four as acknowledgments arrive. The bracket marks the first round-trip time.](../../assets/net/drawings/fig-3-49-en.svg)

<a id="b17"></a>

[Figure 3.49](net-3-7.md#b18): TCP slow-start

<a id="b19"></a>

But when should this exponential growth end? Slow start provides several answers to this question. First, if there is a loss event (i.e., congestion) indicated by a timeout, the TCP sender sets the value of `cwnd` to <span style="border-bottom:1px dotted currentColor" data-gap="358-5">1</span> and begins the slow-start process anew. It also sets the value of a second state variable, `ssthresh` (short-hand for “slow-start threshold”) to `cwnd/2`— half of the value of the congestion-window value when congestion was detected. The second way in which slow start may end is directly tied to the value of `ssthresh`. Since `ssthresh` is half the value of `cwnd` when congestion was last detected, it might be a bit reckless to keep doubling `cwnd` when it reaches or surpasses the value of ssthresh. Thus, when the value of `cwnd` equals `ssthresh`, slow-start ends and TCP transitions into <strong>congestion avoidance</strong> mode. As we’ll see, TCP increases `cwnd` more cautiously when in congestion-avoidance mode. The slow-start algorithm traces its roots to \[Jacobson 1988\]; an approach similar to slow-start was also proposed independently in \[Jain 1986\].

<a id="b20"></a>

### Congestion Avoidance

<a id="b21"></a>

On entry to the congestion-avoidance state, the value of `cwnd` is approximately half its value when congestion was last encountered—congestion could be just around the corner! Thus, rather than doubling the value of `cwnd` every RTT, TCP adopts a more conservative approach and increases the value of `cwnd` by just a single MSS every RTT \[RFC 5681\]. This can be accomplished in several ways. A common approach is for the TCP sender to increase cwnd by MSS/cwnd bytes whenever a new acknowledgment arrives. For example, if MSS is <span style="border-bottom:1px dotted currentColor" data-gap="359-1">1,460 bytes</span> and `cwnd` is <span style="border-bottom:1px dotted currentColor" data-gap="359-2">14,600 bytes,</span> then <span style="border-bottom:1px dotted currentColor" data-gap="359-3">10</span> segments are being sent within an RTT. Each arriving ACK (assuming one ACK per segment) increases the congestion window size by $1/10$ MSS, and thus, the value of the congestion window will have increased by one MSS when all <span style="border-bottom:1px dotted currentColor" data-gap="359-5">10</span> ACKs segments have been received.

> 中文第 8 版第 196 页　旧版把每个新确认对应的窗口增量写成 MSS × (MSS/cwnd) 字节，例中 MSS 为 1,460 字节，cwnd 为 14,600 字节，每次约增加 1/10 MSS。第 9 版此处写作 MSS/cwnd 字节，两版的单位换算有差异。

<a id="b22"></a>

But what happens when a loss event is inferred (by timeout or the receipt of triple duplicate ACKs) during congestion avoidance? When a timeout occurs during congestion avoidance, TCP’s congestion-avoidance algorithm behaves the same as in the case of slow-start: the value of `cwnd` is set to <span style="border-bottom:1px dotted currentColor" data-gap="359-6">1</span> MSS, and the value of `ssthresh` is updated to half the value of `cwnd` when the loss event occurred. If loss is inferred by a triple duplicate ACK event, we know that the network is continuing to deliver some segments from sender to receiver (as indicated by the receipt of duplicate ACKs). So classic TCP’s behavior to this type of loss event is less drastic than with a timeout-indicated loss: TCP halves the value of `cwnd` (adding in <span style="border-bottom:1px dotted currentColor" data-gap="359-7">3</span> MSS for good measure to account for the triple duplicate ACKs received) and sets the value of `ssthresh` to be half the value of `cwnd` when the triple duplicate ACKs were received.

<a id="b23"></a>

If TCP (optionally) implements fast-recovery, it will manipulate the value of `cwnd` in a slightly different manner than in congestion avoidance, specifically by increasing `cwnd` by <span style="border-bottom:1px dotted currentColor" data-gap="360-1">1</span> MSS for every <em>duplicate</em> ACK received for the missing segment. As soon as an ACK arrives that acknowledges new data, or a timeout occurs, TCP returns to the slow-start, or congestion-avoidance phase, respectively. Earlier editions of this book discuss Fast Recovery in more detail, and provide a detailed FSM description of classic TCP; see the publisher’s Web site or authors’ Web site (https://gaia.cs.umass.edu/kurose\_ross) for this archived information.

> 校注　本句用 respectively 配对两类事件和两个阶段，顺序与后文不一致。第 362 页明确提到超时后进入慢启动。阅读时请留意这一差异。

<a id="b24"></a>

One of the earliest versions of TCP, known as <strong>TCP Tahoe</strong>, always cut its congestion window to <span style="border-bottom:1px dotted currentColor" data-gap="360-2">1</span> MSS and entered the slow-start phase after either a timeout-indicated or triple-duplicate-ACK-indicated loss event. The next version of TCP congestion control, <strong>TCP Reno</strong>, incorporated the change of responding less drastically to congestion indicated by a triple duplicate ACK, i.e., by halving the value of cwnd (and adding three).

<a id="b25"></a>

[Figure 3.50](net-3-7.md#b27) illustrates the evolution of TCP’s congestion window for both Reno and Tahoe. In this figure, the threshold is initially equal to <span style="border-bottom:1px dotted currentColor" data-gap="360-3">8</span> MSS. For the first eight transmission rounds, Tahoe and Reno take identical actions. The congestion window climbs exponentially fast during slow start and hits the threshold at the fourth round of transmission. The congestion window then climbs linearly until a triple duplicate-ACK event occurs, just after transmission round <span style="border-bottom:1px dotted currentColor" data-gap="360-4">8</span>. Note that the congestion window is <span style="border-bottom:1px dotted currentColor" data-gap="360-5">12</span> <em>MSS</em> when this loss event occurs. The value of `ssthresh` is then set to $0.5$ $\times\mathrm{cwnd}$ $=6\,\mathrm{MSS}.$ Under TCP Reno, the congestion window is set to $\mathrm{cwnd}$ $=9\,\mathrm{MSS}$ and then grows linearly. Under TCP Tahoe, the congestion window is set to <span style="border-bottom:1px dotted currentColor" data-gap="360-11">1</span> MSS and grows exponentially until it reaches the value of `ssthresh`, at which point it grows linearly.

> 中文第 8 版第 197 页　旧版例中，出现三个重复 ACK 时窗口为 12 MSS，门限降至 6 MSS。Reno 在快速恢复时将窗口设为 9 MSS，Tahoe 则从 1 MSS 重新开始。

<a id="b27"></a>

![Figure 3.50 · Evolution of TCP’s congestion window (Tahoe and Reno) — Congestion window by transmission round. The solid blue line is TCP Tahoe, the dotted green line is TCP Reno, and the red dashed lines mark ssthresh.](../../assets/net/drawings/fig-3-50-en.svg)

<a id="b26"></a>

[Figure 3.50](net-3-7.md#b27): Evolution of TCP’s congestion window (Tahoe and Reno)

<a id="b28"></a>

### TCP Congestion Control: Retrospective

<a id="b29"></a>

Having delved into the details of slow start, congestion avoidance, and fast recovery, it’s worthwhile to now step back and view the forest from the trees. Ignoring the initial slow-start period when a connection begins and assuming that losses are indicated by triple duplicate ACKs rather than timeouts, TCP’s congestion control consists of linear (additive) increase in `cwnd` of one MSS per RTT and then a halving (multiplicative decrease) of `cwnd` on a triple duplicate-ACK event. For this reason, TCP congestion control is often referred to as an <strong>additive-increase, multiplicative-decrease (AIMD)</strong> form of congestion control. AIMD congestion control gives rise to the “saw tooth” behavior shown in [Figure 3.51](net-3-7.md#b31), which also nicely illustrates our earlier intuition of TCP “probing” for bandwidth—TCP linearly increases its congestion window size (and hence its transmission rate) until a triple duplicate-ACK event occurs. It then decreases its congestion window size by a factor of two but then again begins increasing it linearly, probing to see if there is additional available bandwidth. TCP’s AIMD algorithm was developed based on a tremendous amount of engineering insight and experimentation with congestion control in operational networks. Rather amazingly, ten years after TCP’s development and deployment, theoretical analyses showed that TCP’s congestion-control algorithm serves as a distributed asynchronous-optimization algorithm that results in several important aspects of user and network performance being simultaneously optimized \[Kelly 1998\]! A rich theory of congestion control has since been developed \[Srikant 2012\].

<a id="b31"></a>

![Figure 3.51 · Additive increase and multiplicative decrease — The congestion window grows linearly and drops approximately by half at each loss.](../../assets/net/drawings/fig-3-51-en.svg)

<a id="b30"></a>

[Figure 3.51](net-3-7.md#b31): Additive-increase, multiplicative-decrease (AIMD) congestion control

<a id="b32"></a>

### Macroscopic Description of TCP Reno Throughput

<a id="b33"></a>

Given the saw-toothed behavior of TCP Reno, it’s natural to consider what the average throughput (that is, the average rate) of a long-lived TCP Reno connection might be. In this analysis, we’ll ignore the slow-start phases that occur after timeout events. (These phases are typically very short, since the sender grows out of the phase exponentially fast.) During a particular round-trip interval, the rate at which TCP sends data is a function of the congestion window and the current <em>RTT</em>. When the window size is $w$ bytes and the current round-trip time is <em>RTT</em> seconds, then TCP’s transmission rate is roughly $w/\mathrm{RTT}\text{. TCP}$ then probes for additional bandwidth by increasing $w$ by <span style="border-bottom:1px dotted currentColor" data-gap="362-4">1</span> MSS each <em>RTT</em> until a loss event occurs. Denote by $W$ the value of $w$ when a loss event occurs. Assuming that <em>RTT</em> and $W$ are approximately constant over the duration of the connection, the TCP transmission rate ranges from $W/(2\times\mathrm{RTT})$ to $W/\mathrm{RTT}$.

> 中文第 8 版第 199 页　旧版用 w 表示当前窗口的字节数，用 W 表示检测到丢包时的窗口大小。假定 W 和 RTT 基本不变，发送速率在 W/(2 × RTT) 与 W/RTT 之间变化。

<a id="b34"></a>

These assumptions lead to a highly simplified macroscopic model for the steady-state behavior of TCP. The network drops a packet from the connection when the rate increases to $W/\mathrm{RTT}$<em>;</em> the rate is then cut in half and then increases by $\mathrm{MSS}/\mathrm{RTT}$ every <em>RTT</em> until it again reaches $W/\mathrm{RTT}$. This process repeats itself over and over again. Because TCP’s throughput (that is, rate) increases linearly between the two extreme values, we have

> 中文第 8 版第 199 页　在旧版的简化稳态模型中，发送速率减半后，每经过一个 RTT 就增加 MSS/RTT。由两个端点速率取平均，得到平均吞吐量约为 0.75 × W/RTT。

<a id="b35"></a>

$$
\text{Average throughput}=\frac{0.75\times W}{\mathrm{RTT}}
$$

<a id="b36"></a>

Using this highly idealized model for the steady-state dynamics of TCP, we can also derive an interesting expression that relates a connection’s loss rate to its available bandwidth \[Mathis 1997\]. This derivation is outlined in the homework problems. A more sophisticated model that has been found empirically to agree with measured data is \[Padhye 2000\].

<a id="b37"></a>

## 3.7.2 Recent End-End TCP Congestion Control Algorithms

<a id="b38"></a>

Over the past 25 years, many new end-end TCP congestion control algorithms have been developed and deployed. Indeed, recent measurements \[Ware 2024\] of the congestion control algorithms used by the top <span data-gap="363-1">[…]</span> most popular web sites \[Durumeric 2025\] have shown that the “classic” TCP congestion control algorithms that we studied in the last section have largely been replaced by the newer flavors of TCP congestion control (in particular, BBR, and before that TCP CUBIC) that we will study in this section. As we’ll see, some of these newer approaches make relatively minor changes to classic TCP’s loss-as-an-indication-of-congestion approaches, while others take a fundamentally different approach.

<a id="b39"></a>

### TCP CUBIC: improving on additive increase

<a id="b40"></a>

Given TCP Reno’s additive-increase, multiplicative-decrease approach to congestion control, one might naturally wonder whether this is the best way to “probe” for a packet sending rate that is just below the threshold of triggering packet loss. Indeed, cutting the sending rate in half (or even worse, cutting the sending rate to one packet per RTT as in TCP Tahoe) and then increasing rather slowly over time may be overly cautious. If the state of the congested link where packet loss occurred hasn’t changed much, then perhaps it’s better to more quickly ramp up the sending rate to get close to the pre-loss sending rate and only then probe cautiously for bandwidth. This insight lies at the heart of a flavor of TCP known as TCP CUBIC \[Ha 2008; RFC 8312\] and its predecessor, BIC \[Xu 2004\].

<a id="b41"></a>

TCP CUBIC differs only slightly from TCP Reno. Once again, the congestion window is increased only on ACK receipt. CUBIC only changes the congestion avoidance phase, as follows:

<a id="b42"></a>

- Let <span style="border-bottom:1px dotted currentColor" data-gap="364-1"><em>W</em><sub>max</sub></span> be the size of TCP’s congestion control window when loss was last detected, and let $K$ be the future point in time when TCP CUBIC’s window size will again reach <span style="border-bottom:1px dotted currentColor" data-gap="364-3"><em>W</em><sub>max</sub></span>, assuming no losses. Several tunable CUBIC parameters determine the value of $K$, that is, how quickly the protocol’s congestion window size would reach <span style="border-bottom:1px dotted currentColor" data-gap="364-5"><em>W</em><sub>max</sub></span>.

> 中文第 8 版第 198 页　旧版把当前时刻记为 t，把不再丢包时窗口重新达到 W\_max 的时刻记为 K。t 越接近 K，窗口增长越慢，越过 K 并逐渐远离后增长又加快。

<a id="b43"></a>

- CUBIC TCP increases the congestion window as a function of the <em>cube</em> of the distance between the current time, $t$, and $K$. Thus, when $t$ is further away from $K$, the congestion window size increases are much larger than when $t$ is close to $K$. That is, CUBIC quickly ramps up TCP’s sending rate to get close to the pre-loss rate, <span style="border-bottom:1px dotted currentColor" data-gap="364-12"><em>W</em><sub>max</sub></span>, and only then probes cautiously for bandwidth as it approaches <span style="border-bottom:1px dotted currentColor" data-gap="364-13"><em>W</em><sub>max</sub></span>.

<a id="b44"></a>

- When $t$ is greater than $K$, the cubic rule implies that CUBIC’s congestion window increases are small when $t$ is still close to $K$ (which is good if the congestion level of the link causing loss hasn’t changed much) but then increases rapidly as $t$ exceeds $K$ (which allows CUBIC to more quickly find a new operating point if the congestion level of the link that caused loss has changed significantly).

<a id="b45"></a>

Under these rules, the idealized performance of TCP Reno and TCP CUBIC are compared in [Figure 3.52](net-3-7.md#b47), adapted from \[Huston 2017\]. We see the slow start phase ending at <span style="border-bottom:1px dotted currentColor" data-gap="364-20"><em>t</em><sub>0</sub></span>. Then, when congestion loss occurs at <span style="border-bottom:1px dotted currentColor" data-gap="364-21"><em>t</em><sub>1</sub></span>, <span style="border-bottom:1px dotted currentColor" data-gap="364-22"><em>t</em><sub>2</sub></span>, and <span style="border-bottom:1px dotted currentColor" data-gap="364-23"><em>t</em><sub>3</sub></span>, CUBIC more quickly ramps up close to <span style="border-bottom:1px dotted currentColor" data-gap="364-24"><em>W</em><sub>max</sub></span> (thereby enjoying more overall throughput than TCP Reno). We can see graphically how TCP CUBIC attempts to maintain the flow for as long as possible just below the (unknown to the sender) congestion threshold. Note that at <span style="border-bottom:1px dotted currentColor" data-gap="365-1"><em>t</em><sub>4</sub></span>, the congestion level has presumably decreased appreciably, allowing both TCP Reno and TCP CUBIC to achieve sending rates higher than $W_{\max}.$

<a id="b47"></a>

![Figure 3.52 · TCP congestion avoidance sending rates for Reno and CUBIC — Slow-start ends at t₀. After each loss, CUBIC approaches the previous maximum rate faster than Reno. At t₄, both rates can rise above that maximum.](../../assets/net/drawings/fig-3-52-en.svg)

<a id="b46"></a>

[Figure 3.52](net-3-7.md#b47): TCP congestion avoidance sending rates: TCP Reno and TCP CUBIC

<a id="b48"></a>

TCP CUBIC gained initial wide deployment. While measurements taken around <span style="border-bottom:1px dotted currentColor" data-gap="365-2">2000</span> on popular Web servers showed that nearly all were running classic TCP \[Padhye 2001\], by 2014, measurements of the <span style="border-bottom:1px dotted currentColor" data-gap="365-3">5000</span> most popular Web servers shows that nearly <span style="border-bottom:1px dotted currentColor" data-gap="365-4">50%</span> were running a version of TCP CUBIC \[Yang 2014\]. CUBIC was also the default version of TCP used in the Linux operating system. By 2024, however, BBR usage had significantly surpassed CUBIC usage, and indeed that of all other flavors of TCP congestion control—combined \[Ware 2024\]!

<a id="b49"></a>

### TCP Vegas: Delay-based Congestion Control

<a id="b50"></a>

Classic TCP, CUBIC, and many other flavors of TCP are based on using segment loss, as inferred from a TCP timeout event or a triple-duplicate-ACK event as an indication of congestion. TCP Vegas \[Brakmo 1995\] is an end-to-end congestion-control approach that uses measured RTT delay to proactively detect congestion onset, hopefully <em>before</em> packet loss occurs.

<a id="b51"></a>

In TCP Vegas the sender measures the RTT of the source-to-destination path for all acknowledged packets. Let $\mathrm{RTT}_{\min}$ be the minimum of these measurements at a sender; this occurs when the path is uncongested and packets experience minimal queueing delay. If TCP Vegas’ congestion window size is `cwnd`, then the uncongested throughput rate would be cwnd/$\mathrm{RTT}_{\min}$. The intuition behind TCP Vegas is that if the actual sender-measured throughput is close to this value, the TCP sending rate can be increased since (by definition and by measurement) the path is not yet congested. However, if the actual sender-measured throughput is significantly less than the uncongested throughput rate, the path is congested and the Vegas TCP sender will decrease its sending rate. Details can be found in \[Brakmo 1995\].

> 中文第 8 版第 200 页　旧版用 RTT\_min 表示已测得的最小往返时间。窗口为 cwnd 时，Vegas 用 cwnd/RTT\_min 估计无拥塞时的吞吐量。

<a id="b52"></a>

While TCP Vegas was among the first Internet congestion protocols to make use of measured RTT, many other protocols have also adopted a delay-based approach. See \[Al-Saadi 2019\] for a survey of these protocols and a broader discussion of using delay as a congestion signal.

<a id="b53"></a>

### BBR: Bottleneck Bandwidth and Round-trip propagation time

<a id="b54"></a>

TCP Vegas operates under the intuition that TCP senders should “Keep the pipe just full, but no fuller” \[Kleinrock 2018\]. “Keeping the pipe full” means that the pipe’s bottleneck link that limits its throughput should be kept busy transmitting, doing useful work. “But no fuller” means that there is nothing to gain (except increased delay!) if large queues are allowed to build up while the pipe is kept full. The BBR (Bottleneck Bandwidth and RTT) congestion-control protocol \[Cardwell 2017\], developed initially by Google and now in its third version \[Cardwell 2024\], is also based on this insight. As of 2024, BBR has become the most widely deployed flavor of TCP congestion control \[Ware 2024\].

<a id="b55"></a>

To gain insight into BBR, let’s recall our discussion of a bottleneck link from [Section 3.6.1](net-3-6.md#b2) and [Figure 3.48](net-3-6.md#b47), and again consider <span style="border-bottom:1px dotted currentColor" data-gap="366-2"><em>N</em></span> connections passing through a bottleneck link. Now consider what happens as each of these connections allows progressively more and more unacknowledged packets to be in-flight from sender to receiver. The number of in-flight packets, <span style="border-bottom:1px dotted currentColor" data-gap="366-3"><em>n</em><sub>inflight</sub></span>, is subtly different from the $\lambda'_{\mathrm{in}}$ value plotted on the <span style="border-bottom:1px dotted currentColor" data-gap="366-5">x-axis</span> in [Figures 3.42](net-3-6.md#b11), [3.44](net-3-6.md#b19), and [3.46](net-3-6.md#b29):

> See also  [Figure 3.47](net-3-6.md#b34) Connections sharing a bottleneck link

<a id="b56"></a>

- First, $\lambda'_{\mathrm{in}}$ is strictly a measure of transmission rate, while the number of inflight packets is a count of the number of in-flight packets. Note that <span style="border-bottom:1px dotted currentColor" data-gap="367-2"><em>n</em><sub>inflight</sub></span>, is also implicitly a function of the amount of time packets are in-flight, i.e., the RTT. Intuitively, if our goal is to “keep the pipe just full” then it’s important to account for the fact that a longer RTT pipe is able to hold more packets than a shorter RTT pipe.

<a id="b57"></a>

- Second, if our goal is to “Keep the pipe just full, <em>but no fuller</em>,” then we’d like to keep the link queues relatively short. Buffering will be needed to absorb statistical fluctuations in the instantaneous arrival rate, but persistent queues should be avoided.

<a id="b58"></a>

- Third, we should consider the effect of link transmission capacities on the number of in-flight packets that a pipe can hold. Intuitively, we’d expect that as the path’s link capacities increase, it can hold more in-flight packets. Indeed, congestion control for “long, fat pipes”—connections with large-bandwidth links and a large RTT, or equivalently a large bandwidth-delay product— has been examined for decades \[RFC 1072\]. As discussed below, we’ll see that we can think of the <span style="border-bottom:1px dotted currentColor" data-gap="367-3">bandwidth-delay</span> <strong>product</strong> as an approximation for the average amount of in-flight data that connections (e.g., the <span style="border-bottom:1px dotted currentColor" data-gap="367-4"><em>N</em></span> connections in [Figure 3.47](net-3-6.md#b34)) can support without loss.

<a id="b59"></a>

[Figure 3.53](net-3-7.md#b61) illustrates the intuition behind BBR. Let’s consider what happens as the senders increase <span style="border-bottom:1px dotted currentColor" data-gap="367-5"><em>n</em><sub>inflight</sub></span>. Initially, the connections’ throughput also increases. Additionally, the RTT remains unchanged. We can think of in-flight data as being distributed evenly throughout the pipe and with no link queues, RTT consists only of propagation delay.

<a id="b61"></a>

![Figure 3.53 · RTT and throughput versus the amount of in-flight data — RTT is plotted above throughput. Vertical dashed guides mark the operating points sought by BBR and by loss-based congestion control.](../../assets/net/drawings/fig-3-53-en.svg)

<a id="b60"></a>

[Figure 3.53](net-3-7.md#b61): RTT and throughput versus the amount of in-flight data

<a id="b62"></a>

When the amount of in-flight data reaches the connections’ <span style="border-bottom:1px dotted currentColor" data-gap="368-1">bandwidth-delay</span> product, the pipe is “just full enough.” Increasing the amount of in-flight traffic further will result in a queue of in-flight data at the bottleneck link (with the remainder conceptually evenly distributed throughout the pipe). As shown in the bottom of [Figure 3.53](net-3-7.md#b61), increasing <span style="border-bottom:1px dotted currentColor" data-gap="368-2"><em>n</em><sub>inflight</sub></span> beyond the <span style="border-bottom:1px dotted currentColor" data-gap="368-3">bandwidth-delay</span> product won’t increase throughput, as there is already (in this approximate model) a persistent queue of in-flight data at the bottleneck link and that link is thus always busy. Increasing <span style="border-bottom:1px dotted currentColor" data-gap="368-4"><em>n</em><sub>inflight</sub></span> beyond the <span style="border-bottom:1px dotted currentColor" data-gap="368-5">bandwidth-delay</span> product also increases the RTT increases, due to the increased queueing delay at the bottleneck link.

<a id="b63"></a>

Given these considerations, the point at which <span style="border-bottom:1px dotted currentColor" data-gap="368-6"><em>n</em><sub>inflight</sub></span> equals the <span style="border-bottom:1px dotted currentColor" data-gap="368-7">bandwidth-delay</span> product can be considered an “ideal” operating point—the pipe is kept just full, but no fuller. The insights above are based on average rates only, and in practice there will be statistical variations in traffic arrival rates at the bottleneck queue. For a more formal queueing theoretic treatment of delay and throughout in a bottleneck-link model, which comes to essentially the same conclusion as our average case analysis above, see \[Kleinrock 2018\].

<a id="b64"></a>

BBR operates by directly measuring the RTT, estimating the <span style="border-bottom:1px dotted currentColor" data-gap="368-8">bandwidth-delay</span> product, and setting the value of <span style="border-bottom:1px dotted currentColor" data-gap="368-9"><em>n</em><sub>inflight</sub></span> accordingly. BBR operates at two time scales. At large time intervals, BBR reduces <span style="border-bottom:1px dotted currentColor" data-gap="368-10"><em>n</em><sub>inflight</sub></span> to drain the pipeline, and to see if there is a new lower RTT. At shorter time intervals, BRR cycle through three phases:

> 校注　原页在此写作 BRR。同段前文和下文所述的拥塞控制算法均为 BBR，译文采用 BBR。

<a id="b65"></a>

- <em>Acceleration</em>. BBR increases its sending rate, increasing <span style="border-bottom:1px dotted currentColor" data-gap="369-1"><em>n</em><sub>inflight</sub></span>, until it reaches a throughput plateau, as shown in [Figure 3.53](net-3-7.md#b61), and thus has saturated the available per-flow link capacity.

<a id="b66"></a>

- <em>Cruising</em>. BBR sends at the rate that network is delivering data, as evidenced through received ACKs.

<a id="b67"></a>

- <em>Deceleration</em>. BBR sends at a rate slower than the network is delivering data, reducing <span style="border-bottom:1px dotted currentColor" data-gap="369-2"><em>n</em><sub>inflight</sub>,</span> decreasing queue pressure, and looking for a lower <span style="border-bottom:1px dotted currentColor" data-gap="369-5">RTT.</span>

<a id="b68"></a>

BBR also has a transmission pacing mechanism to ensure that a large burst of segments are not sent back-to-back. The details of <span style="border-bottom:1px dotted currentColor" data-gap="369-3">BBRv3</span> operation are described in \[Cardwell 2024\]. A concern with earlier versions of BBR was its fairness (see [Section 7.3.4](net-7-3.md#b159)) with respect to competing TCP flows using a traditional loss-based approach toward congestion control (e.g., TCP CUBIC or Reno) at the bottleneck link \[Ware 2019\], a concern explicitly addressed in <span style="border-bottom:1px dotted currentColor" data-gap="369-4">BBRv3</span>.

> See also  [Section 3.7.4](net-3-7.md#b77) Fairness among competing TCP flows

<a id="b69"></a>

## 3.7.3 Network-Assisted Explicit Congestion Notification

<a id="b70"></a>

In the previous section, we discussed several end-to-end approaches towards congestion control in “classic” TCP, CUBIC TCP, TCP Vegas, and BBR. These approaches took an end-to-end approach towards congestion control in that they used observations at the TCP sender of packet loss, RTT, and achieved throughput to perform congestion control.

<a id="b71"></a>

Extensions to both IP and TCP \[RFC 3168\] have been proposed, implemented, and deployed, collectively known as Explicit Congestion Notification (ECN), that allow the network to explicitly signal congestion to a TCP sender and receiver. As shown in [Figure 3.54](net-3-7.md#b75), both TCP and IP are involved in ECN.

<a id="b72"></a>

At the network layer, two bits (with four possible values, overall) in the Type of Service field of the IP datagram header (which we’ll discuss in [Section 4.3](net-4-3.md)) are used for ECN. There are two possible settings of these bits. One setting of the ECN bits is used by a router to indicate that it (the router) is experiencing congestion. This congestion indication is then carried in the marked IP datagram to the destination host, which then informs the sending host, as shown in [Figure 3.54](net-3-7.md#b75). RFC 3168 does not provide a definition of when a router is congested; that decision is a configuration choice made possible by the router vendor, and decided by the network operator. However, the intuition is that the congestion indication bit can be set to signal the onset of congestion to the send before loss actually occurs. A second setting of the ECN bits is used by the sending host to inform routers that the sender and receiver are ECN-capable, and thus capable of taking action in response to ECN-indicated network congestion.

<a id="b73"></a>

As shown in [Figure 3.54](net-3-7.md#b75), when the TCP in the receiving host receives an ECN congestion indication via a received datagram, the TCP in the receiving host informs the TCP in the sending host of the congestion indication by setting the ECE (Explicit Congestion Notification Echo) bit (see [Figure 3.28](net-3-5.md#b27)) in a receiver-to-sender TCP ACK segment. The TCP sender, in turn, reacts to an ACK with a congestion indication by halving the congestion window, as it would react to a lost segment using fast retransmit, and sets the CWR (Congestion Window Reduced) bit in the header of the next transmitted TCP sender-to-receiver segment.

<a id="b75"></a>

![Figure 3.54 · Explicit congestion notification and TCP feedback — A congested router sets ECN to 11 in the IP datagram header. Receiver B sets ECN Echo to 1 in the TCP acknowledgment sent back to A.](../../assets/net/drawings/fig-3-54-en.svg)

<a id="b74"></a>

[Figure 3.54](net-3-7.md#b75): Explicit congestion notification: network-assisted congestion control

<a id="b76"></a>

Other transport-layer protocols besides TCP may also make use of network-layer-signaled ECN. The Datagram Congestion Control Protocol (DCCP) \[RFC 4340\] provides a low-overhead, congestion-controlled UDP-like unreliable service that utilizes ECN. DCTCP (Data Center TCP) \[Alizadeh 2010; RFC 8257\] and DCQCN (Data Center Quantized Congestion Notification) \[Zhu 2015\] designed specifically for data center networks, also makes use of ECN. Recent Internet measurements show that more than <span data-gap="371-1">[…]</span> of popular Web servers and paths from these Web servers to their clients support ECN capabilities \[Lim 2022\].

<a id="b77"></a>

## 3.7.4 Fairness

<a id="b78"></a>

Consider $K$ TCP connections, each with a different end-to-end path, each taking a loss-based AIMD approach toward congestion control. Each of these connection pass through a bottlneck link (see [Section 7.6.2](net-7-6.md#b17)) with transmission rate $R\,\mathrm{bps}$. (By <em>bottleneck link</em>, we mean that for each connection, all the other links along the connection’s path are not congested and have abundant transmission capacity as compared with the transmission capacity of the bottleneck link.) Suppose each connection is transferring a large file and there is no UDP traffic passing through the bottleneck link. A congestion-control mechanism is said to be <em>fair</em> if the average transmission rate of each connection is approximately $R/K$<em>;</em> that is, each connection gets an equal share of the link capacity.

> 中文第 8 版第 201 页　旧版把连接数记为 K，瓶颈链路速率记为 R。若每条连接的平均速率都接近 R/K，就达到了例中所说的公平。

> See also  [Section 3.6.1](net-3-6.md#b2) How a bottleneck link limits throughput · [Figure 3.47](net-3-6.md#b34) Connections sharing a bottleneck link

<a id="b79"></a>

Is TCP’s AIMD algorithm fair, particularly given that different TCP connections may start at different times and thus may have different window sizes at a given point in time? \[Chiu 1989\] provides an elegant and intuitive explanation of why TCP congestion control converges to provide an equal share of a bottleneck link’s capacity among competing TCP connections.

<a id="b80"></a>

Let’s consider the simple case of two TCP connections sharing a single link with transmission rate <em>R</em>, as shown in [Figure 3.55](net-3-7.md#b82). Assume that the two connections have the same MSS and RTT (so that if they have the same congestion window size, then they have the same throughput), that they have a large amount of data to send, and that no other TCP connections or UDP datagrams traverse this shared link. Also, ignore the slow-start phase of TCP and assume the TCP connections are operating in CA mode (AIMD) at all times.

<a id="b82"></a>

![Figure 3.55 · Two TCP connections sharing a bottleneck link — TCP connection 1 in green and connection 2 in purple share the outgoing link of the bottleneck router, which has capacity R.](../../assets/net/drawings/fig-3-55-en.svg)

<a id="b81"></a>

[Figure 3.55](net-3-7.md#b82): Two TCP connections sharing a single bottleneck link

<a id="b83"></a>

[Figure 3.56](net-3-7.md#b85) plots the throughput realized by the two TCP connections. If TCP is to share the link capacity equally between the two connections, then the realized throughput should fall along the <span style="border-bottom:1px dotted currentColor" data-gap="372-1">45-degree</span> arrow (equal shares of the link’s capacity.) emanating from the origin. Ideally, the sum of the two throughputs should equal <span style="border-bottom:1px dotted currentColor" data-gap="372-2"><em>R</em></span>. (Certainly, each connection receiving an equal, but zero, share of the link capacity is not a desirable situation!) So the goal should be to have the achieved throughputs fall somewhere near the intersection of the equal capacity share line and the full utilization line in [Figure 3.56](net-3-7.md#b85).

<a id="b85"></a>

![Figure 3.56 · Throughput of TCP connections 1 and 2 — Both connections increase throughput by the same amount. At B and D both throughputs halve, moving the operating point closer to equal sharing.](../../assets/net/drawings/fig-3-56-en.svg)

<a id="b84"></a>

[Figure 3.56](net-3-7.md#b85): Throughput realized by TCP connections 1 and 2

<a id="b86"></a>

Suppose that the TCP window sizes are such that at a given point in time, connections <span style="border-bottom:1px dotted currentColor" data-gap="373-1">1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="373-2">2</span> realize throughputs indicated by point <em>A</em> in [Figure 3.56](net-3-7.md#b85). Because the amount of link capacity jointly consumed by the two connections is less than <span style="border-bottom:1px dotted currentColor" data-gap="373-3"><em>R</em></span>, no loss will occur, and both connections will increase their window by $1\,\mathrm{MSS}$ per RTT as a result of TCP’s congestion-avoidance algorithm. Thus, the joint throughput of the two connections proceeds along a <span style="border-bottom:1px dotted currentColor" data-gap="373-5">45-degree</span> line (equal increase for both connections) starting from point <em>A</em>. Eventually, the link capacity jointly consumed by the two connections will be greater than <span style="border-bottom:1px dotted currentColor" data-gap="373-6"><em>R</em></span>, and eventually packet loss will occur. Suppose that connections <span style="border-bottom:1px dotted currentColor" data-gap="373-7">1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="373-8">2</span> experience packet loss when they realize throughputs indicated by point <em>B</em>. Connections <span style="border-bottom:1px dotted currentColor" data-gap="373-9">1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="373-10">2</span> then decrease their windows by a factor of two. The resulting throughputs realized are thus at point <em>C</em>, halfway along a vector starting at <em>B</em> and ending at the origin. Because the joint capacity use is less than <span style="border-bottom:1px dotted currentColor" data-gap="373-11"><em>R</em></span> at point <em>C</em>, the two connections again increase their throughputs along a <span style="border-bottom:1px dotted currentColor" data-gap="373-12">45-degree</span> line starting from <em>C</em>. Eventually, loss will again occur, for example, at point <em>D</em>, and the two connections again decrease their window sizes by a factor of two, and so on. You should convince yourself that the capacity realized by the two connections eventually fluctuates along the equal capacity share line. You should also convince yourself that the two connections will converge to this behavior regardless of where they are in the two-dimensional space! Although a number of idealized assumptions lie behind this scenario, it still provides an intuitive feel for why TCP results in an equal sharing of capacity among connections.

> 中文第 8 版第 202 页　旧版假设两条连接在每个 RTT 内各将窗口增大 1 MSS。在两条坐标轴采用相同比例的吞吐量图中，两个分量等量增长对应沿 45° 直线移动。

<a id="b87"></a>

In our idealized scenario, we assumed that only TCP connections traverse the bottleneck link, that the connections have the same RTT value, and that only a single TCP connection is associated with a host-destination pair. In practice, these conditions are typically not met, and client-server applications can thus obtain very unequal portions of link capacity. In particular, it has been shown that when multiple connections share a common bottleneck, those sessions with a smaller RTT are able to grab the available capacity at that link more quickly as it becomes free (that is, open their congestion windows faster) and thus will enjoy higher throughput than those connections with larger RTTs \[Lakshman 1997\].

<a id="b88"></a>

### Fairness and UDP

<a id="b89"></a>

We have just seen how TCP congestion control regulates an application’s transmission rate via the congestion window mechanism. Many multimedia applications, such as Internet phone and video conferencing, often do not run over TCP for this very reason—they do not want their transmission rate throttled, even if the network is very congested. Instead, these applications prefer to run over UDP, which does not have built-in congestion control. When running over UDP, applications can pump their audio and video into the network at a constant rate and occasionally lose packets, rather than reduce their rates to “fair” levels at times of congestion and not lose any packets. From the perspective of TCP, the multimedia applications running over UDP are not being fair—they do not cooperate with the other connections nor adjust their transmission rates appropriately. Because TCP congestion control will decrease its transmission rate in the face of increasing congestion (loss), while UDP sources need not, it is possible for UDP sources to crowd out TCP traffic. A number of congestion-control mechanisms have been proposed for the Internet that prevent UDP traffic from bringing the Internet’s throughput to a grinding halt \[Floyd 1999; Floyd 2000; Kohler 2006; RFC 4340\].

<a id="b90"></a>

### Fairness and Parallel TCP Connections

<a id="b91"></a>

But even if we could force UDP traffic to behave fairly, the fairness problem would still not be completely solved. This is because there is nothing to stop a TCP-based application from using multiple parallel connections. For example, Web browsers often use multiple parallel TCP connections to transfer the multiple objects within a Web page. (The exact number of multiple connections is configurable in most browsers.) When an application uses multiple parallel connections, it gets a larger fraction of the bandwidth in a congested link. As an example, consider a link of rate $R$ supporting nine ongoing client-server applications, with each of the applications using one TCP connection. If a new application comes along and also uses one TCP connection, then each application gets approximately the same transmission rate of $R/10$. But if this new application instead uses <span style="border-bottom:1px dotted currentColor" data-gap="375-3">11</span> parallel TCP connections, then the new application gets an unfair allocation of more than $R/2$. Because Web traffic is so pervasive in the Internet, multiple parallel connections are not uncommon.

> 中文第 8 版第 203 页　旧版设链路速率为 R，原有九个应用各占一条连接。新应用若开一条连接，约分得 R/10，若开 11 条并行连接，便能独占超过一半的带宽。

<a id="b92"></a>

This concludes our discussion of TCP congestion control. There is probably no other Internet protocol that has received so much research and attention in the research literature and in deployment. An excellent resource for learning more about TCP congestion control is \[Peterson 2025\].
