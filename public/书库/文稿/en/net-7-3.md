# 7.3 The Wireless Access Network

原版第 712–758 页 · [中文](../zh/net-7-3.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-7-3.html)

参校 · 中文第 8 版第 375 页 · 7.3 802.11 无线局域网

<a id="b0"></a>

In this section, we’ll cover the principles and practice underlying wireless <em>access</em> networks, including the <span style="border-bottom:1px dotted currentColor" data-gap="712-1">802.11</span> WiFi WLAN and the <span style="border-bottom:1px dotted currentColor" data-gap="712-2">4/5G</span> RAN. The radio channel and modulation and coding topics we just studied are physical-layer topics; the access network principles and practices that we’ll study in this section are link-layer topics, building on top of this physical-layer foundation.

<a id="b1"></a>

We’ll begin in [Section 7.3.1](net-7-3.md#b2) by studying how the radio channel is shared among the many devices and the base station in an access network. Since we’ve already studied the multiple access problem in [Section 6.3](net-6-3.md), we’ll focus here on how the basic techniques we learned about there (FDM, TDM and random access) are specialized for a wireless channel. With this common foundation, along with the foundations from [Section 7.2](net-7-2.md), we’ll then study the two major wireless access networks: <span style="border-bottom:1px dotted currentColor" data-gap="712-3">802.11</span> WiFi WLAN and the <span style="border-bottom:1px dotted currentColor" data-gap="712-4">4/5G</span> RAN in [Sections 7.3.2](net-7-3.md#b46) and [7.3.3](net-7-3.md#b98), respectively. We’ll then turn to more specialized topics related to the wireless access network. In [Section 7.3.4](net-7-3.md#b159), we’ll learn how a wireless device discovers the existence of a wireless access network and the initial steps taken to join such a network. In [Section 7.3.5](net-7-3.md#b179), we’ll dive deeper into channel sharing, studying bandwidth allocation and the scheduling of frame transmissions onto upstream and downstream channels. [Section 7.3.6](net-7-3.md#b210) covers energy use in wireless network devices.

<a id="b2"></a>

## 7.3.1 Sharing the wireless channel

<a id="b3"></a>

In [Section 6.3](net-6-3.md), we learned about the various approaches used to share a multiple access channel:

<a id="b4"></a>

- <em>channel partitioning techniques</em>, including time-division multiplexing (TDM) and frequency-division multiplexing (FDM);

<a id="b5"></a>

- <em>random access protocols</em>, including Aloha and Carrier Sense Multiple Access (CSMA) protocols; and

<a id="b6"></a>

- <em>taking-turns protocols</em>, including polling.

<a id="b7"></a>

We’ll assume [Section 6.3](net-6-3.md) as background here, so you may want to refer back to that section to refresh your understanding. We’ll see that <em>all</em> of these techniques are used in the wireless network architectures we’ll study! In some cases, their use is quite straightforward. But in other cases, these basic approaches are combined or extended specifically for use in wireless networks. In this subsection, we’ll cover two specific approaches for sharing the wireless channel: (i) Orthogonal Frequency Division Multiple Access (OFDMA), used in <span style="border-bottom:1px dotted currentColor" data-gap="713-1">4G</span>, <span style="border-bottom:1px dotted currentColor" data-gap="713-2">5G</span> and WiFi-<span style="border-bottom:1px dotted currentColor" data-gap="713-3">6/7</span> networks; and (ii) carrier sense multiple access with collision avoidance (CSMA/CA), used in all generations of WiFi networks. We’ll also learn how the physical radio channel is partitioned into upstream and downstream channels for link-layer data frame transmission, channel measurement, network discovery and more.

<a id="b8"></a>

### FDM, OFDM: channels and subchannels

<a id="b9"></a>

[Figure 7.18](net-7-3.md#b11) shows the starting point of our OFDM discussion. [Figure 7.18(a)](net-7-3.md#b11) shows an idealized single wideband channel, where the power spectrum (see [Section 7.2](net-7-2.md)) is distributed evenly across the frequency spectrum used. Because a single wideband channel can be difficult to implement in practice (e.g., due to different impairments being present at different frequencies), and because devices will not need the full bandwidth of a wideband channel, a frequency band is thus often divided into multiple <strong>narrowband channels</strong>, each with smaller bandwidth, as shown in [Figure 7.18(b)](net-7-3.md#b11). Each narrowband channel in [Figure 7.18(b)](net-7-3.md#b11) is shown in a different color. This figure also shows <strong>guard bands</strong> between the narrowband channels—a small frequency range where no signal is transmitted in this frequency range, preventing one subchannel’s transmissions from interfering with a neighboring subchannel’s transmissions.

<a id="b11"></a>

![Figure 7.18 · Power spectra of one wideband channel, FDM and OFDM — All panels use the same frequency scale. Eleven guard bands separate twelve FDM subchannels. The spectra of the twelve OFDM subchannels overlap.](../../assets/net/drawings/fig-7-18-en.svg)

<a id="b10"></a>

[Figure 7.18](net-7-3.md#b11): Power spectrum of (a) an idealized single wideband channel; (b) frequency division multiplexing (FDM) with 12 subchannels; (c) orthogonal FDM (OFDM) with 12 subchannels

<a id="b12"></a>

<strong>Orthogonal frequency division multiplexing (OFDM)</strong> is a technique for modulating the FDM subchannel carrier signals so that overlapping signals on different channels cancel each other out, as shown in [Figure 7.18(c)](net-7-3.md#b11). OFDM doesn’t need guard bands, thus making fuller use of the available channel spectrum. Note that there is more area under the power spectral density curves in [Figure 7.18(c)](net-7-3.md#b11) than under the curves in [Figure 7.18(b)](net-7-3.md#b11). That is, OFDM has higher <strong>spectral efficiency</strong> than FDM with guard bands. With spectrum a scarce and costly commodity (see [Section 7.2.1](net-7-2.md#b1)), spectral efficiency is important!

<a id="b13"></a>

In [Section 7.4](net-7-4.md), we’ll see how <span style="border-bottom:1px dotted currentColor" data-gap="714-1">4G/5G</span> and WiFi networks specifically define the bandwidths of their various channels and subchannels.

> 校注　原页指向第 7.4 节。WiFi 的信道宽度见第 7.3.2 节图 7.23，蜂窝网的信道和子信道见第 7.3.3 节图 7.29。

> See also  [Section 7.3.2](net-7-3.md#b46) WiFi channel widths · [Section 7.3.3](net-7-3.md#b98) Channel and subchannel widths in 4G and 5G

<a id="b14"></a>

### Orthogonal Frequency Division Multiple Access (OFDMA)

<a id="b15"></a>

<strong>Orthogonal Frequency Division Multiplexing Access (OFDMA)</strong> combines both frequency-division multiplexing and time-division multiplexing. [Figure 7.19](net-7-3.md#b17) illustrates how each OFDM frequency subchannel is divided into time minislots. An OFDMA <strong>Resource Element (RE)</strong> is a single time minislot at a subchannel frequency. As in [Figure 7.18(c)](net-7-3.md#b11), each subchannel frequency in [Figure 7.19](net-7-3.md#b17) is shown in a different color, with the <span style="border-bottom:1px dotted currentColor" data-gap="715-1">12</span> subchannel colors in [Figures 7.19](net-7-3.md#b17) matching the <span style="border-bottom:1px dotted currentColor" data-gap="715-2">12</span> subchannel colors in [Figure 7.18](net-7-3.md#b11). The RE is the smallest unit of the OFDMA channel resource—a transmitter can send exactly one symbol (see [Section 7.2.2](net-7-2.md#b88)), shown as a black dot in [Figure 7.19](net-7-3.md#b17), in an RE. In <span style="border-bottom:1px dotted currentColor" data-gap="715-3">4G/5G</span> networks, an RE occupies a subchannel bandwidth of <span style="border-bottom:1px dotted currentColor" data-gap="715-4">15 kHz</span> and is <span style="border-bottom:1px dotted currentColor" data-gap="715-5">66.7 μs</span> in duration. In WiFi networks supporting OFDMA, an RE occupies a subchannel bandwidth of <span style="border-bottom:1px dotted currentColor" data-gap="715-6">78 kHz</span> and is <span style="border-bottom:1px dotted currentColor" data-gap="715-7">12.8 μs</span> in duration.

<a id="b17"></a>

![Figure 7.19 · Orthogonal frequency division multiple access (OFDMA) — Time runs to the right and frequencies span the vertical direction. The grid shows seven minislots and twelve colored subchannels.](../../assets/net/drawings/fig-7-19-en.svg)

<a id="b16"></a>

[Figure 7.19](net-7-3.md#b17): Orthogonal Frequency Division Multiple Access (OFDMA): combining frequency division and time division multiplexing

<a id="b18"></a>

Although the RE is the smallest unit of an OFDMA channel resource, REs themselves are not used individually. Instead, adjacent REs (in both frequency and time) are grouped together, with all symbols transmitted using the same modulation technique and at the same power. In <span style="border-bottom:1px dotted currentColor" data-gap="715-8">4G/5G</span> networks a group of REs is referred to as a <strong>resource block (RB)</strong>; in WiFi OFDM networks, a group of REs is referred to as a <strong>Resource Unit (RU).</strong> A base station or wireless device transmits its data as symbols in one or more RBs or RUs, as discussed in [Section 7.3.5](net-7-3.md#b179). In <span style="border-bottom:1px dotted currentColor" data-gap="715-9">4G</span> networks, an RB consists of <span style="border-bottom:1px dotted currentColor" data-gap="715-10">84</span> symbols, contained in <span style="border-bottom:1px dotted currentColor" data-gap="715-11">7</span> time minislots, each <span style="border-bottom:1px dotted currentColor" data-gap="715-12">66.7 μs</span> long, and <span style="border-bottom:1px dotted currentColor" data-gap="716-1">12</span> frequency subchannels each <span style="border-bottom:1px dotted currentColor" data-gap="716-2">15 kHz</span> wide as shown in [Figure 7.19](net-7-3.md#b17)

<a id="b19"></a>

### Random access: Aloha and CSMA/CA

<a id="b20"></a>

In [Section 6.3.2](net-6-3.md#b26), we learned that random access protocols are simple (e.g., there is no centralized assignment of frame transmission times to transmitting nodes) and ideal when the channel load is low. We learned that in Aloha, a node simply transmits whenever it has data to send, using the full channel bandwidth. If two or more transmitters send messages at the same time, the overlapping transmissions “collide,” and neither is received successfully at their destination(s). It is important to note that collisions are manifested in overlapping, interfering signals received at the <em>destination</em> (i.e., the receiver) rather than at the sender or intermediate locations. A higher-level retransmission mechanism is then used to recover from such collisions. Aloha protocols were first developed more than 50 years ago for wireless satellite networks \[Abramson 1972; Schwartz 2009\]. As we will see, they are still in use today in satellite and IoT networks, and are implemented in selected control-plane functions in <span style="border-bottom:1px dotted currentColor" data-gap="716-3">4G/5G</span> networks.

<a id="b21"></a>

### Carrier Sense Multiple Access with Collision Avoidance (CSMA/CA)

<a id="b22"></a>

Carrier Sense Multiple Access with Collision Avoidance (CSMA/CA) was the original (and for many years the <em>only</em>) channel access method used in WiFi networks. As discussed later in [Section 7.3.2](net-7-3.md#b46), the most recent WiFi standards (<span style="border-bottom:1px dotted currentColor" data-gap="716-4">WiFi 6</span> onwards) offer both CSMA/CA <em>and</em> OFDMA as channel access techniques.

<a id="b23"></a>

CSMA/ CA is a carrier sense multiple access (CSMA) protocol that has the same listen-before-transmit behavior that we learned about in [Section 6.3.2](net-6-3.md#b26). However, CSMA/CA has other features that address two challenges specific to a wireless setting:

<a id="b24"></a>

- <em>Hidden terminal problem</em>. Due to the hidden terminal problem, a first transmitter may not even hear a transmission from a “hidden” second transmitter that is also sending to the first transmitter’s intended destination.

<a id="b25"></a>

- <em>No collision detection</em>. The ability to detect collisions requires the ability to send (the transmitter’s own signal) and receive (to determine whether another station is also transmitting) at the same time. Because the strength of the received wireless signal is typically very small compared to the strength of the sender’s transmitted signal, it is difficult for a wireless transmitter to detect a collision with its own ongoing transmission (even at its own radio), obviating the use of CSMA/CD’s collision detection technique. Because CSMA/CA does not use collision detection, once a station begins transmitting a frame, it transmits the frame in its <em>entirety</em>; that is, once a station gets started, there is no turning back. As one might expect, transmitting entire frames (particularly long frames) when collisions are prevalent can significantly degrade a multiple access protocol’s performance.

<a id="b26"></a>

Because of these two challenges, collisions at a destination are typically more prevalent in wireless networks than in wired networks. Thus, CSMA/CA has an explicit <strong>link-layer acknowledgment</strong> mechanism. As shown in [Figure 7.20](net-7-3.md#b28), when the destination station correctly receives a frame (e.g., a received frame that has passed the CRC bit-error check) it waits a short period of time known as the <strong>Short Inter-frame Spacing (SIFS)</strong> and then sends back an acknowledgment frame. If the transmitting station does not receive an acknowledgment within a given amount of time, it assumes that an error has occurred and retransmits the frame, using the CSMA/CA protocol to access the channel. If an acknowledgment is not received after some fixed number of retransmissions, the transmitting station gives up and discards the frame.

<a id="b28"></a>

![Figure 7.20 · CSMA/CA uses link-layer acknowledgments — The source waits for DIFS and sends DATA. After receiving the complete frame, the destination waits for SIFS and returns ACK.](../../assets/net/drawings/fig-7-20-en.svg)

<a id="b27"></a>

[Figure 7.20](net-7-3.md#b28): CSMA/CA uses link-layer acknowledgments

<a id="b29"></a>

Having discussed how CSMA/CA uses link-layer acknowledgments, we’re now in a position to describe the CSMA/CA protocol more fully. Suppose that a station (wireless device or an AP) has a frame to transmit.

<a id="b30"></a>

<strong>1.</strong> If initially the station senses the channel idle, it transmits its frame after a short period of time known as the Distributed Inter-Frame Space (DIFS); see [Figure 7.20](net-7-3.md#b28).

<a id="b31"></a>

<strong>2.</strong> Otherwise, the station chooses a random backoff value using binary exponential backoff (as we encountered in [Section 6.3.2](net-6-3.md#b26)) and counts down this value after DIFS when the channel is sensed idle. While the channel is sensed busy, the counter value remains frozen.

<a id="b32"></a>

<strong>3.</strong> When the counter reaches zero (which can only occur while the channel is sensed idle), the station transmits the entire frame and then waits for an acknowledgment.

<a id="b33"></a>

<strong>4.</strong> If an acknowledgment is received, the transmitting station knows that its frame has been correctly received at the destination station. If the station has another frame to send, it begins the CSMA/CA protocol anew at step 2. If the acknowledgment isn’t received, the transmitting station re-enters the backoff phase in step 2, with the random value chosen from a larger interval.

<a id="b34"></a>

Recall that under Ethernet’s CSMA/CD multiple access protocol ([Section 6.3.2](net-6-3.md#b26)), a station begins transmitting as soon as the channel is sensed idle. With CSMA/CA, however, the station refrains from transmitting while counting down, even when it senses the channel is idle. Why do CSMA/CD and CSMA/CA take different approaches here?

<a id="b35"></a>

To answer this question, let’s consider a scenario in which two stations each have a data frame to transmit, but neither station transmits immediately because each senses that a third station is already transmitting. With Ethernet’s CSMA/CD, the two stations would each transmit as soon as they detect that the third station has finished transmitting. This would cause a collision, which isn’t a serious issue in CSMA/CD, since both stations would abort their transmissions and thus avoid the useless transmission of the remainders of their frames. In a WiFi network, however, the situation is quite different. Because WiFi transmitters do not detect and abort a collision, a frame suffering a collision is transmitted in its entirety. The goal in WiFi is thus to <em>avoid</em> collisions whenever possible. In WiFi, if the two stations sense the channel busy, they both immediately enter random backoff, hopefully choosing different backoff values. If these values are indeed different, one of the two stations will eventually begin transmitting before the other, and (if the two stations are not hidden from each other) the “losing station” will hear the “winning station’s” transmission, freeze its counter, and refrain from transmitting until the winning station has completed its transmission. In this manner, a costly collision is <em>avoided</em>. Of course, collisions can still occur with <span style="border-bottom:1px dotted currentColor" data-gap="719-1">802.11</span> in this scenario: the two stations could be hidden from each other, or the two stations could choose random backoff values that are close enough that the transmission from the station starting first has yet to reach the second station. Recall that we encountered this problem earlier in our discussion of random-access algorithms in the context of [Figure 6.12](net-6-3.md#b63).

<a id="b36"></a>

### Dealing with Hidden Terminals: RTS and CTS

<a id="b37"></a>

WiFi’s CSMA/CA protocol also has a nifty (but optional) reservation scheme that helps avoid collisions even in the presence of hidden terminals. Recall from [Figure 7.6](net-7-2.md#b46) that in the hidden terminal problem, stations A and B can hear each other, stations B and C can hear each other, but stations A and C cannot hear each other. Suppose A is transmitting a frame to B, and halfway through A’s transmission, C wants to send a frame to B. Station C, not hearing the transmission from A, will first wait a DIFS interval and then transmit the frame, resulting in a collision at B. The channel will therefore be wasted during the entire period of both A’s and C’s transmissions.

<a id="b38"></a>

In order to avoid this problem, the CSMA/CA protocol has an optional, short <strong>Request to Send (RTS)</strong> control frame and a short <strong>Clear to Send (CTS)</strong> control frame to (implicitly) reserve access to the channel. Let’s describe this in the common context of a station wanting to transmit a frame to an access point (AP). When a sender wants to send a DATA frame, it first sends an RTS frame to the AP, indicating the total time required to transmit the DATA frame and the acknowledgment (ACK) frame. When the destination receives the RTS frame, it responds by broadcasting a CTS frame. This CTS frame serves two purposes: it gives the sender explicit permission to send and also instructs the other stations within hearing range of the destination not to send for the reserved duration.

<a id="b39"></a>

[Figure 7.21](net-7-3.md#b41) shows that before transmitting a DATA frame, the source first broadcasts an RTS frame, which is heard by all stations within hearing range, including the AP. Note that the stations to the right of the AP are <em>not</em> within hearing distance of the sender and do <em>not</em> receive this RTS. However, the AP then responds with a CTS frame, which <em>is</em> heard by all stations within its range, including the sender and the other stations to the right of the AP. These other stations, having heard the CTS, refrain from transmitting for the time duration specified in the CTS frame. The RTS, CTS, DATA, and ACK frames are shown in [Figure 7.21](net-7-3.md#b41).

<a id="b41"></a>

![Figure 7.21 · Collision avoidance using RTS/CTS — RTS and DATA from the source reach the destination but not the other nodes on the right. CTS and ACK travel both ways from the destination. The other nodes defer access after hearing CTS.](../../assets/net/drawings/fig-7-21-en.svg)

<a id="b40"></a>

[Figure 7.21](net-7-3.md#b41): Collision avoidance using RTS/CTS

<a id="b42"></a>

The use of RTS/CTS improves performance in two important ways:

<a id="b43"></a>

- The hidden station problem is mitigated, since a long DATA frame is transmitted only after the channel has been reserved.

<a id="b44"></a>

- Because RTS and CTS frames are short, a collision involving an RTS or CTS frame will last only for the duration of the short RTS or CTS frame. Once the RTS and CTS frames are correctly transmitted, the following DATA and ACK frames are usually transmitted collision-free. You should convince yourself, however, that the RTS/CTS mechanism will not always successfully reserve the channel for a DATA message, since an RTS/CTS message may itself be lost due to channel fading or noise. You’re encouraged to check out the CSMA/CA animation in the textbook’s Web site. This interactive animation illustrates the CSMA/CA protocol, including the RTS/CTS exchange sequence.

<a id="b45"></a>

Although the RTS/CTS exchange can help reduce collisions, it also introduces delay and consumes channel resources. For this reason, the RTS/CTS exchange is only used (if at all) to reserve the channel for the transmission of a long DATA frame.

<a id="b46"></a>

## 7.3.2 WiFi: the 802.11 Wireless LAN

<a id="b47"></a>

Pervasive in the workplace, home, educational institutions, cafés, airports, stadiums, and street corners, wireless LANs are now one of the Internet’s most important access network technologies. Although many wireless LANs were developed in the 1990s, one particular network technology has clearly emerged as the winner: the IEEE 802.11 wireless LAN, aka WiFi. Just as Ethernet has come to rule the wired LAN, so too has WiFi come to rule the wireless LAN. The <span style="border-bottom:1px dotted currentColor" data-gap="722-1">IEEE 802.11</span> standards for wireless LANs are created by the IEEE 802.11 standards committee \[IEEE 802.11 Standards 2024\]. Since 2000, a number of the 802.11 standards (but not all) have also been branded as “WiFi” by the WiFi Alliance, with numbered generations of WiFi conceptually matching the similar notion of numbered “generations” of cellular network standards. Although there are a number of 802.11 standards that are not part of the WiFi “branding” (and for example operate at higher or lower frequency ranges than shown in Table 7.3), we’ll nonetheless use the terms “WiFi” and “802.11” interchangeably, as each of the major commercial 802.11 standards corresponds to a WiFi generation, as shown in [Table 7.2](net-7-3.md#b51).

> 校注　本段第一次引用表 7.3。本章只有表 7.1 和表 7.2，同一句后半和第 723 页均将各代 WiFi 标准及频段列在表 7.2。

> See also  [Table 7.2](net-7-3.md#b51) WiFi generations and their operating frequencies

<a id="b48"></a>

### Overview of 802.11\* Wireless LANs

<a id="b49"></a>

We’ve already covered many of the foundational aspects of WiFi in [Section 7.3.1](net-7-3.md#b2), including CSMA/CA, OFDM, and OFDMA. So we’ve already gotten a great start in understanding WiFi! In this section we’ll provide an overview of WiFi networks, and discuss its channel structure, frame formats, and internetworking with wired Ethernet LANs. Later in this chapter, we’ll also cover how a device discovers and attaches to a WiFi network ([Section 7.3.4](net-7-3.md#b159)), the scheduling of WiFi frame transmissions ([Section 7.3.5](net-7-3.md#b179)) and how a device conserves energy in a WiFi network through sleep/wake cycles in [Section 7.3.6](net-7-3.md#b210). We’ll also cover how a wireless network (including WiFi) supports device mobility in [Section 7.4.2](net-7-4.md#b18).

> 校注　此处指向第 7.4.2 节，该节讲用户面功能。WiFi 网络的移动性见第 7.5.2 节。

> See also  [Section 7.5.2](net-7-5.md#b18) Mobility in WiFi networks · [Section 7.5.3](net-7-5.md#b24) Mobility in 5G networks

<a id="b50"></a>

[Table 7.2](net-7-3.md#b51) shows the evolution of the <span style="border-bottom:1px dotted currentColor" data-gap="723-1">IEEE 802.11</span> standard. One takeaway from [Table 7.2](net-7-3.md#b51) is that WiFi has provided a relentless increase in the maximum throughput seen by a WiFi user—after all, more <em>is</em> always better! While this was true particularly in WiFi’s early days, WiFi networks are not always (or even often) deployed with the aim of providing maximum sustained throughput for a single user. Indeed, the most recent use case driving many WiFi developments is <strong>dense deployment</strong> of WiFi networks in large enterprises, airports, stadiums, and public spaces, where a large number of users want to send and receive data at the same time. In dense deployments, the focus is on efficiently supporting many simultaneous users, rather than delivering maximum throughput to a single user.

<a id="b51"></a>

Table 7.2: Evolution of major 802.11 standards

> 校注　原页右侧裁到表 7.2 的 PHY 列，2020 和 2024 两行各有两处可见的 OFDM。下一页只重复了部分表头，无法据此确定被裁掉的内容。

<a id="b52"></a>

| IEEE 802.11 standard | WiFi gen | Year | Max data rate (theoretical) | Frequency (GHz) | Bandwidth | PHY |
| --- | --- | --- | --- | --- | --- | --- |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-2">802.11b</span> |   | 1999 | <span style="border-bottom:1px dotted currentColor" data-gap="723-3">11 Mbps</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-4">2.4</span> | <span data-gap="723-5">[…]</span> | Direct sequen<span style="border-bottom:1px dotted currentColor" data-gap="723-6">ce</span> spread spectr<span style="border-bottom:1px dotted currentColor" data-gap="723-7">um</span> |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-8">802.11g</span> |   | 2003 | <span style="border-bottom:1px dotted currentColor" data-gap="723-9">54 Mbps</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-10">2.4</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-11">20 MHz</span> | OFDM |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-12">802.11n</span> | WiFi <span style="border-bottom:1px dotted currentColor" data-gap="723-13">4</span> | 2009 | <span style="border-bottom:1px dotted currentColor" data-gap="723-14">600 Mbps</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-15">2.4, 5</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-16">20, 40 MHz</span> | OFDM |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-17">802.11ac</span> | WiFi <span style="border-bottom:1px dotted currentColor" data-gap="723-18">5</span> | 2013 | <span data-gap="723-19">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-20">5</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-21">20, 40, 80, 160 MHz</span> | OFDM MIMO |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-22">802.11ax</span> | WiFi <span style="border-bottom:1px dotted currentColor" data-gap="723-23">6</span> | 2020 | <span data-gap="723-24">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-25">2.4, 5, 6</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-26">20, 40, 80, 160 MHz</span> | OFDM OFDM MIMO |
| <span style="border-bottom:1px dotted currentColor" data-gap="723-27">802.11be</span> | WiFi <span style="border-bottom:1px dotted currentColor" data-gap="723-28">7</span> | 2024 | <span data-gap="723-29">[…]</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-30">2.4, 5, 6</span> | <span style="border-bottom:1px dotted currentColor" data-gap="723-31">20, 40, 80, 160, 320 MHz</span> | OFDM OFDM |

> 中文第 8 版第 375 页　（仅供参校）第 8 版表 7-1 将 802.11ax 的年份标为预期值，本版增加了带宽、物理层和 2024 年条目，旧表数据不宜直接移用。

<a id="b53"></a>

So, let’s look beyond the gains in maximum throughput and make the following observations about WiFi evolution:

<a id="b54"></a>

- <em>Frequency</em>. Most WiFi networks operate in unlicensed frequency bands (One exception to this is the 802.11p for vehicle to vehicle communication that operates in a licensed spectrum band). The bands used by WiFi have expanded from just the <span style="border-bottom:1px dotted currentColor" data-gap="724-1">2.4 GHz</span> band (which we recall is crowded with many consumer-electronic devices that are potential sources of interference for WiFi networks) to the <span style="border-bottom:1px dotted currentColor" data-gap="724-2">5 GHz</span> band and now the <span style="border-bottom:1px dotted currentColor" data-gap="724-3">6 GHz</span> band as well. Some 802.11 standards (e.g., 802.11 ah) use sub-1GHz bands, while others (801.11ad, 802.11ay) use the so-called millimeter wave band at <span style="border-bottom:1px dotted currentColor" data-gap="724-4">60 GHz</span> and higher.

> 校注　原页本段讨论 802.11 系列标准，但列举毫米波频段的例子时将第一个编号写成 801.11ad。两栏按原页保留该编号。

<a id="b55"></a>

- <em>Bandwidth</em>. The bandwidth used by WiFi networks is divided into channels of different channel bandwidths, with each successive WiFi generation boasting of an increase in the maximum channel bandwidth. The minimum channel bandwidth is <span style="border-bottom:1px dotted currentColor" data-gap="724-5">20 MHz</span>, with higher channel bandwidths achieved by “bonding” multiple adjacent <span style="border-bottom:1px dotted currentColor" data-gap="724-6">20 MHz</span> channels together; see [Figure 7.43](net-7-5.md#b8). An individual WiFi network will operate on just one of these channels.

> 校注　本段末尾指向图 7.43。相邻信道的组合见图 7.23(b)，图 7.43 讨论设备的移动程度。

> See also  [Figure 7.23](net-7-3.md#b63) Channel bonding in panel (b)

<a id="b56"></a>

- <em>The Physical Layer</em>. The <span style="border-bottom:1px dotted currentColor" data-gap="724-7">802.11</span> physical layer has evolved from a spread-spectrum form of modulation related to that used in <span style="border-bottom:1px dotted currentColor" data-gap="724-8">3G</span> cellular networks to OFDM to OFDMA, the same modulation technique used in <span style="border-bottom:1px dotted currentColor" data-gap="724-9">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="724-10">5G</span> networks that support dense deployment scenarios. Given that an AP must support a range of legacy devices, e.g., from ancient <span data-gap="724-11">[…]</span> devices to modern <span style="border-bottom:1px dotted currentColor" data-gap="724-12">WiFi 6</span>-capable devices, an AP must support OFDM, OFDMA, and CSMA/CA <em>at the same time</em>. We’ll soon see how this technical challenge is solved.

<a id="b57"></a>

[Figure 7.22](net-7-3.md#b59) illustrates the principal components of the <span style="border-bottom:1px dotted currentColor" data-gap="725-1">802.11</span> wireless LAN architecture. The fundamental building block is known as the <strong>basic service set (BSS)</strong>. A BSS contains two or more wireless nodes, with one of those nodes typically being a central base station, known as an <strong>access point (AP)</strong> in <span style="border-bottom:1px dotted currentColor" data-gap="725-2">802.11</span> parlance. [Figure 7.22](net-7-3.md#b59) shows the AP in each of two BSSs connecting to an interconnection device (such as a switch or router), which in turn leads to the Internet. In a typical home network, there is one AP, one layer 2 switch and one layer 3 router (typically all integrated together in one physical “box”) that connects the BSS to the Internet. In our discussion below, we’ll occasionally play a little fast-and-loose with 802.11 parlance and refer to the combination of an AP together with a switch and possibly a router simply as an “AP”. But according to the 802.11 standard, the AP is a layer-2-only device. Network devices can only transmit/receive to/from the AP; direct device-to-device communication cannot happen.

<a id="b59"></a>

![Figure 7.22 · Elements of 802.11 Wireless LAN — Three stations in BSS 1 and four in BSS 2 use separate access points connected to the same switch or router, which leads to the Internet.](../../assets/net/drawings/fig-7-22-en.svg)

<a id="b58"></a>

[Figure 7.22](net-7-3.md#b59): Elements of 802.11 Wireless LAN

<a id="b60"></a>

### WiFi channel structures

<a id="b61"></a>

[Figure 7.23](net-7-3.md#b63) shows how WiFi divides its use of the <span style="border-bottom:1px dotted currentColor" data-gap="725-3">2.4</span> and <span style="border-bottom:1px dotted currentColor" data-gap="725-4">5 GHz</span> spectrum bands into channels, with each channel having a unique channel number. In the <span style="border-bottom:1px dotted currentColor" data-gap="725-5">2.4 GHz</span> band, 802.11 defines <span style="border-bottom:1px dotted currentColor" data-gap="725-6">11</span> partially <em>overlapping</em> channels, each with a bandwidth of <span style="border-bottom:1px dotted currentColor" data-gap="726-1">20 MHz</span>. Here, two channels are non-overlapping if and only if they are separated by four or more channels. In particular, the set of channels <span style="border-bottom:1px dotted currentColor" data-gap="726-2">1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="726-3">6</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="726-4">11</span> is the only set of three non-overlapping channels. This means that if three APs all operate in the same physical space using channels <span style="border-bottom:1px dotted currentColor" data-gap="726-5">1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="726-6">6</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="726-7">11</span>, then the transmissions on these three networks will not interfere with each other. However, if two of the networks operate in overlapping channels, then the devices on these two networks can interfere with each other. This can be particularly problematic, of course, when multiple WiFi networks in the physical space are operated independently, e.g., your home WiFi network, and all of the other home WiFi networks in all apartments within <span data-gap="726-8">[…]</span> meters of your apartment.

<a id="b63"></a>

![Figure 7.23 · WiFi channels in the 2.4 and 5 GHz bands — The upper plot shows 11 US channels in the 2.4 GHz band, highlighting 1, 6 and 11. Below, 5 GHz channel numbers are grouped by 20, 40, 80 and 160 MHz bandwidth.](../../assets/net/drawings/fig-7-23-en.svg)

<a id="b62"></a>

[Figure 7.23](net-7-3.md#b63): WiFi channels in the 2.4 and 5 GHz bands

<a id="b64"></a>

### Putting it all together: CSMA/CA, OFDM, and OFDMA in WiFi 6

<a id="b65"></a>

As noted in [Table 7.2](net-7-3.md#b51), all <span style="border-bottom:1px dotted currentColor" data-gap="726-9">802.11</span> standards from the past 20 years support orthogonal frequency division multiplexing (OFDM), which is used to create the multiple separate WiFi channels in [Figure 7.23](net-7-3.md#b63). A WiFi AP can be configured to operate using just one of these fixed-bandwidth channels, with all devices in the AP’s WLAN communicating with the AP over this single channel. Alternatively, an AP can be assigned a primary channel and then dynamically increase the available bandwidth by <strong>bonding</strong> one or more adjacent secondary channels with the primary channel. With OFDM, a device or AP uses the full channel bandwidth when transmitting. We’ve also learned that WiFi <span style="border-bottom:1px dotted currentColor" data-gap="727-1">6</span> (and onwards) also supports OFDMA, which is different from pure OFDM and particularly useful in dense deployment scenarios. We learned in [Section 7.3.1](net-7-3.md#b2) that OFDMA divides a channel into multiple subchannels and allows transmission to/from multiple devices simultaneously, with each device using a different set of subchannels and timeslots. And we learned in [Section 7.3.1](net-7-3.md#b2) that WiFi also uses CSMA/CA random access to share the WiFi channel. But how can all three of these channel-sharing approaches—OFDM, OFDMA, and CSMA/CA—be used in the same WiFi network? How is that even possible?

<a id="b66"></a>

The answer to this question lies in the clever extension of WiFi’s basic RTS/CTS mechanism—initially developed to help solve the hidden terminal problem—to also solve the problem OFDM, OFDMA, and CSMA/CA co-existence. WiFi <span style="border-bottom:1px dotted currentColor" data-gap="727-2">6</span> introduced a new type of RTS message, known as a <strong>multi-user RTS message</strong> (MU-RTS). In the downlink direction, the AP sends an MU-RTS when it wants to initiate OFDMA transmissions to multiple devices. The MU-RTS contains a list of OFDMA resource unit (RU) allocations, indicating which RUs the AP will use to send data to which devices simultaneously, and the length of time that the channel will be used. The MU-RTS is transmitted using OFDM to all devices, whether OFDMA capable or not, as part of the CSMA/CA protocol. Thus, all devices will receive the MU-RTS message. An OFDM-only device will respond to the RTS with a CTS as discussed earlier and as shown in [Figure 7.20](net-7-3.md#b28). An OFDMA-capable device responds to the RTS with a CTS that is transmitted in just the frequencies being assigned to that device. As with regular RTS/CTS messages, an RTS message may not be successful. However, if this MU-RTS/CTS exchange is successful, the AP has now reserved the channel and can then send RUs to the multiple devices using OFDMA. In the uplink direction, transmissions from the devices to the AP are also coordinated by the AP, again using MU-RTS messages; see \[Meraki WiFi6 2020\] for details.

<a id="b67"></a>

The interaction of CSMA/CA, OFDM, and OFDMA is illustrated in [Figure 7.24](net-7-3.md#b69). In this example, there are two legacy <span data-gap="727-3">[…]</span> (pre-WiFi <span style="border-bottom:1px dotted currentColor" data-gap="727-4">6</span>!) devices, <span style="border-bottom:1px dotted currentColor" data-gap="727-5"><em>a</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="727-6"><em>b</em></span>, and five <span style="border-bottom:1px dotted currentColor" data-gap="727-7">802.11ax</span> (WiFi 6) devices. In this example, devices <span style="border-bottom:1px dotted currentColor" data-gap="727-8"><em>a</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="727-9"><em>b</em></span> gain use of the full OFDM channel following <span style="border-bottom:1px dotted currentColor" data-gap="728-1"><em>t</em><sub>0</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="728-2"><em>t</em><sub>1</sub></span> respectively, using the CSMA/CA protocol. At <span style="border-bottom:1px dotted currentColor" data-gap="728-3"><em>t</em><sub>2</sub></span>, the AP uses CSMA/CA with the MU-RTS mechanism (during the time and at frequencies shown in the shaded gray box beginning at <span style="border-bottom:1px dotted currentColor" data-gap="728-4"><em>t</em><sub>2</sub></span>) to successfully reserve the channel for simultaneous OFDMA RU transmissions to devices <span style="border-bottom:1px dotted currentColor" data-gap="728-5">1, 2, 4</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="728-6">5</span> in the RUs shown. At <span style="border-bottom:1px dotted currentColor" data-gap="728-7"><em>t</em><sub>3</sub></span>, device <span style="border-bottom:1px dotted currentColor" data-gap="728-8"><em>b</em></span> again uses CSMA/CA to gain access to the channel and transmits another frame using OFDM. At <span style="border-bottom:1px dotted currentColor" data-gap="728-9"><em>t</em><sub>4</sub></span>, the AP uses the MU-RTS mechanism to successfully reserve the channel for OFDMA RU transmissions to devices <span style="border-bottom:1px dotted currentColor" data-gap="728-10">1, 2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="728-11">3</span> in the RUs shown.

> 校注　图 7.24 中，设备 a 和 b 轮流使用整条 OFDM 信道，设备 1 至 5 则可通过 OFDMA 分用信道。据此可以区分两类设备，但图中没有标明 a、b 所用的具体 802.11 标准。

<a id="b69"></a>

![Figure 7.24 · Intervals of CSMA/CA, OFDM, and OFDMA — Gray strips mark CSMA/CA access using OFDM. White intervals after t₀, t₁ and t₃ carry devices a, b and b. OFDMA serves devices 1, 4, 5, 2 from top to bottom after t₂ and 1, 3, 2 after t₄.](../../assets/net/drawings/fig-7-24-en.svg)

<a id="b68"></a>

[Figure 7.24](net-7-3.md#b69): Intervals of CSMA/CA, OFDM, and OFDMA

<a id="b70"></a>

### 7.3.2 802.11 MAC: the WiFi wireless link layer

> 校注　此处和第 722 页的 WiFi 概述都标为第 7.3.2 节。第 733 页的第 7.3.3 节从 5G 无线接入网开始。

<a id="b71"></a>

[Figure 7.25](net-7-3.md#b73) expands on [Figure 7.22](net-7-3.md#b59), showing the IEEE 802.11 medium access control (MAC) as the wireless link layer in a WiFi network. Note that the MACs in all devices in [Figure 7.25](net-7-3.md#b73) have data-plane and control-plane components. The job of the MAC data plane is to transport link-layer frames to and from end user applications. The job of the MAC control plane is to implement control functions such as RTS/CTS, ACKs and NAKs, beaconing ([Section 7.3.4](net-7-3.md#b159)) and power control ([Section 7.3.6](net-7-3.md#b210)). Since MAC control plane modules in the device and the AP exchange control messages in link-layer frames, a logical connection with dashed lines is shown between the control modules on both sides of the wireless link. MAC data and control frames are both scheduled for transmission across the wireless medium by the MAC scheduler ([Section 7.3.5](net-7-3.md#b179)).

<a id="b73"></a>

![Figure 7.25 · WiFi: the wireless link layer — The device implements five layers. The AP bridges 802.11 MAC and 802.3 MAC. The dashed line links the two wireless MAC control planes.](../../assets/net/drawings/fig-7-25-en.svg)

<a id="b72"></a>

[Figure 7.25](net-7-3.md#b73): WiFi: the wireless link layer

<a id="b74"></a>

Note that the wireless user device in [Figure 7.25](net-7-3.md#b73) implements all five layers of the Internet protocol stack. The AP, however, is a layer-2-only device. On one side of the AP, the AP’s link layer uses WiFi to communicate with the user device; on the other side, the AP’s link layer connects to an Ethernet link layer to communicate with the layer-3 router. In practice, the AP, Ethernet, and layer-3 router functions are often packaged together in the same “box” for small-scale (e.g., residential) deployments, technically making the box a layer-3 device.

<a id="b75"></a>

The <span style="border-bottom:1px dotted currentColor" data-gap="729-1">802.11</span> frame is shown in [Figure 7.26](net-7-3.md#b77). Although it shares many similarities with an Ethernet frame, it also contains a number of fields that are specific to its use in wireless LANs. The numbers above each of the fields in the frame show the lengths of the fields in bytes; the numbers above each of the subfields in the frame control field give the subfield lengths in bits. In [Figure 7.26](net-7-3.md#b77), not all fields shown are always used, and there are additional optional fields that are not shown. Let’s now examine the fields in the frame as well as some of the more important subfields in the frame control field.

<a id="b77"></a>

| Frame field | Bytes |
| --- | --- |
| Frame control | 2 |
| Duration/ID | 2 |
| Address 1 | 6 |
| Address 2 | 6 |
| Address 3 | 6 |
| Seq control | 2 |
| Address 4 | 6 |
| Payload | 0-2312 |
| CRC | 4 |



| Frame control subfield | Bits |
| --- | --- |
| Protocol version | 2 |
| Type | 2 |
| Subtype | 4 |
| To AP | 1 |
| From AP | 1 |
| More frag | 1 |
| Retry | 1 |
| Power mgt | 1 |
| More data | 1 |
| Protected | 1 |
| +HTC/order | 1 |

<a id="b76"></a>

[Figure 7.26](net-7-3.md#b77): 802.11 frame format (numbers indicate field length in bytes) and frame control field (numbers indicate subfield length in bits)

<a id="b78"></a>

### Payload and CRC Fields

<a id="b79"></a>

At the heart of the frame is the payload, which typically consists of an IP datagram, a MAC control frame, or an ARP packet. Although the field is permitted to be as long as <span style="border-bottom:1px dotted currentColor" data-gap="730-1">2,312 bytes</span>, it is typically less than <span style="border-bottom:1px dotted currentColor" data-gap="730-2">1,500 bytes</span>. As with an Ethernet frame, an <span style="border-bottom:1px dotted currentColor" data-gap="730-3">802.11</span> frame includes a <span style="border-bottom:1px dotted currentColor" data-gap="730-4">32-bit</span> cyclic redundancy check (CRC) so that the receiver can detect bit errors in the received frame. As we’ve seen, bit errors are much more common in wireless LANs than in wired LANs, so the CRC is even more useful here.

> 中文第 8 版第 382 页　（仅供参校）第 8 版所述 802.11 有效载荷字段最长为 2 312 字节，通常小于 1 500 字节。

<a id="b80"></a>

### Address Fields

<a id="b81"></a>

Perhaps the most striking difference between the <span style="border-bottom:1px dotted currentColor" data-gap="730-5">802.11</span> and Ethernet frames is that the <span style="border-bottom:1px dotted currentColor" data-gap="730-6">802.11</span> frame has <em>four</em> address fields, each of which can hold a <span style="border-bottom:1px dotted currentColor" data-gap="730-7">6-byte</span> MAC address. But why four address fields? Doesn’t a source MAC field and destination MAC field suffice, as they do for Ethernet? It turns out that three address fields are needed for internetworking purposes—specifically, for moving the network-layer datagram from a wireless station through an AP to a router interface. The fourth address field is used when devices forward frames to each other in ad hoc mode, without an AP. Since we are only considering infrastructure networks here, let’s focus our attention on the first three address fields. The <span style="border-bottom:1px dotted currentColor" data-gap="730-8">802.11</span> standard defines these fields as follows:

<a id="b82"></a>

- Address <span style="border-bottom:1px dotted currentColor" data-gap="730-9">2</span> is the MAC address of the device that transmits the <span style="border-bottom:1px dotted currentColor" data-gap="730-10">802.11</span> frame. Thus, if a (non-AP) wireless device transmits the frame, its MAC address is inserted in the Address <span style="border-bottom:1px dotted currentColor" data-gap="730-11">2</span> field. Similarly, if an AP transmits the frame, the AP’s MAC address is inserted in the Address <span style="border-bottom:1px dotted currentColor" data-gap="730-12">2</span> field.

> 中文第 8 版第 383 页　（仅供参校）第 8 版依次讲解地址 2、地址 1、地址 3，分别指无线帧发送方、无线帧接收方和本例中有线侧路由器接口的 MAC 地址。

<a id="b83"></a>

- Address <span style="border-bottom:1px dotted currentColor" data-gap="731-1">1</span> is the MAC address of the wireless device that is to receive the frame. Thus, if a (non-AP) wireless device transmits the frame, Address <span style="border-bottom:1px dotted currentColor" data-gap="731-2">1</span> contains the MAC address of the destination AP. Similarly, if an AP transmits the frame, Address <span style="border-bottom:1px dotted currentColor" data-gap="731-3">1</span> contains the MAC address of the destination wireless device.

<a id="b84"></a>

- To understand Address <span style="border-bottom:1px dotted currentColor" data-gap="731-4">3</span>, recall that the BSS (consisting of the AP and <span style="border-bottom:1px dotted currentColor" data-gap="731-25">its wireless devices) is part of a subnet. A router interface connects this subnet to other subnets. Address 3 contains the MAC address of that interface.</span>

<a id="b85"></a>

To gain further insight into the purpose of Address <span style="border-bottom:1px dotted currentColor" data-gap="731-5">3</span>, let’s walk through the example in [Figure 7.27](net-7-3.md#b89). In this figure, there are two APs, each of which is responsible for a number of wireless devices. Each of the APs has an Ethernet connection to a router, which in turn connects to the global Internet. We should keep in mind that an AP is a link-layer device, and thus neither “speaks” IP nor understands IP addresses. Consider now moving a datagram from the router interface <span style="border-bottom:1px dotted currentColor" data-gap="731-6">R1</span> to the wireless device <span style="border-bottom:1px dotted currentColor" data-gap="731-7">H1</span>. The router is not aware that there is an AP between it and <span style="border-bottom:1px dotted currentColor" data-gap="731-8">H1</span>; from the router’s perspective, <span style="border-bottom:1px dotted currentColor" data-gap="731-9">H1</span> is just a device in one of the subnets to which it (the router) is connected.

<a id="b86"></a>

- The router, which knows the IP address of <span style="border-bottom:1px dotted currentColor" data-gap="731-10">H1</span> (from the destination address of the datagram), uses ARP to determine the MAC address of <span style="border-bottom:1px dotted currentColor" data-gap="731-11">H1</span>, just as in an ordinary Ethernet LAN. After obtaining <span style="border-bottom:1px dotted currentColor" data-gap="731-12">H1’s</span> MAC address, the router interface <span style="border-bottom:1px dotted currentColor" data-gap="731-13">R1</span> encapsulates the datagram within an Ethernet frame. The source address field of this frame contains <span style="border-bottom:1px dotted currentColor" data-gap="731-14">R1’s</span> MAC address, and the destination address field contains <span style="border-bottom:1px dotted currentColor" data-gap="731-15">H1’s</span> MAC address.

<a id="b87"></a>

- When the Ethernet frame arrives at the AP, the AP converts the <span style="border-bottom:1px dotted currentColor" data-gap="731-16">802.3</span> Ethernet frame to an <span style="border-bottom:1px dotted currentColor" data-gap="731-17">802.11</span> frame before transmitting the frame into the wireless channel. The AP fills in Addresses <span style="border-bottom:1px dotted currentColor" data-gap="731-18">1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="731-19">2</span> with <span style="border-bottom:1px dotted currentColor" data-gap="731-20">H1’s</span> MAC address and its own MAC address, respectively, as described above. For Address <span style="border-bottom:1px dotted currentColor" data-gap="731-21">3</span>, the AP inserts the MAC address of <span style="border-bottom:1px dotted currentColor" data-gap="731-22">R1</span>. In this manner, <span style="border-bottom:1px dotted currentColor" data-gap="731-23">H1</span> can determine (from Address <span style="border-bottom:1px dotted currentColor" data-gap="731-24">3</span>) the MAC address of the router interface that sent the datagram into the subnet.

> 中文第 8 版第 384 页　（仅供参校）第 8 版在此例中将有线侧路由器 R1 的 MAC 地址放入地址 3，H1 从这个字段获知路由器接口地址。

<a id="b89"></a>

![Figure 7.27 · Use of address fields in 802.11 frames: sending frames between H1 and R1 — H1 exchanges frames with router R1 through the access point in BSS 1. The access point in BSS 2 also connects to R1.](../../assets/net/drawings/fig-7-27-en.svg)

<a id="b88"></a>

[Figure 7.27](net-7-3.md#b89): Use of address fields in 802.11 frames: sending frames between H1 and R1

<a id="b90"></a>

Now consider what happens when the wireless device <span style="border-bottom:1px dotted currentColor" data-gap="732-1">H1</span> responds by transmitting a datagram from <span style="border-bottom:1px dotted currentColor" data-gap="732-2">H1</span> to <span style="border-bottom:1px dotted currentColor" data-gap="732-3">R1</span>.

<a id="b91"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="732-4">H1</span> creates an <span style="border-bottom:1px dotted currentColor" data-gap="732-5">802.11</span> frame, filling the fields for Addresses <span style="border-bottom:1px dotted currentColor" data-gap="732-6">1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="732-7">2</span> with the AP’s MAC address and <span style="border-bottom:1px dotted currentColor" data-gap="732-8">H1’s</span> MAC address, respectively, as described above. For Address <span style="border-bottom:1px dotted currentColor" data-gap="732-9">3</span>, <span style="border-bottom:1px dotted currentColor" data-gap="732-10">H1</span> inserts <span style="border-bottom:1px dotted currentColor" data-gap="732-11">R1’s</span> MAC address.

> 中文第 8 版第 384 页　（仅供参校）第 8 版在反向发送的例子中，H1 将 AP、H1、R1 的 MAC 地址依次放入地址 1、地址 2、地址 3。

<a id="b92"></a>

- When the AP receives the <span style="border-bottom:1px dotted currentColor" data-gap="732-12">802.11</span> frame, it converts the frame to an Ethernet frame. The source address field for this frame is <span style="border-bottom:1px dotted currentColor" data-gap="732-13">H1’s</span> MAC address, and the destination address field is <span style="border-bottom:1px dotted currentColor" data-gap="732-14">R1’s</span> MAC address. Thus, Address <span style="border-bottom:1px dotted currentColor" data-gap="732-15">3</span> allows the AP to determine the appropriate destination MAC address when constructing the Ethernet frame.

<a id="b93"></a>

In summary, Address <span style="border-bottom:1px dotted currentColor" data-gap="732-16">3</span> plays a crucial role for internetworking the BSS with a wired LAN.

<a id="b94"></a>

### Sequence Number, Duration, and Frame Control Fields

<a id="b95"></a>

Recall that in <span style="border-bottom:1px dotted currentColor" data-gap="733-1">802.11</span>, whenever a station correctly receives a frame from another station, it sends back an acknowledgment. Because acknowledgments can get lost, the sending station may send multiple copies of a given frame. As we saw in our discussion of the <span style="border-bottom:1px dotted currentColor" data-gap="733-2">rdt2.1</span> protocol ([Section 3.4.1](net-3-4.md#b9)), sequence numbers allow the receiver to distinguish between a newly transmitted frame and the retransmission of a previous frame. The sequence number field in the <span style="border-bottom:1px dotted currentColor" data-gap="733-3">802.11</span> frame serves exactly the same purpose here at the link layer as it did in the transport layer in [Chapter 3](net-3.md).

<a id="b96"></a>

Recall that the <span style="border-bottom:1px dotted currentColor" data-gap="733-4">802.11</span> protocol allows a transmitting station to reserve the channel for a period of time that includes the time to transmit its data frame and the time to transmit an acknowledgment. This amount of time (in microseconds) is included in the frame’s duration field, both for data frames and for the RTS and CTS frames.

<a id="b97"></a>

As shown in [Figure 7.26](net-7-3.md#b77), the frame control field includes many subfields. We’ll say just a few words about some of the more important subfields; for a more complete discussion, see \[Wikipedia 802.11\_frame\_types 2024\]. The type and subtype fields are used to identify <span style="border-bottom:1px dotted currentColor" data-gap="733-5">802.11</span> control and data frames. Among the control messages are the RTS, CTS, and ACK messages that we encountered in [Figure 7.21](net-7-3.md#b41). Several types of control frames are used when a device joins a network, as discussed in [Section 7.3.4](net-7-3.md#b159). The power management bit is used (as the name would suggest) when a device sleeps to preserve battery power, as discussed in [Section 7.3.6](net-7-3.md#b210).

<a id="b98"></a>

## 7.3.3 The 5G Radio Access Network

<a id="b99"></a>

In this subsection, we’ll cover key aspects of the Radio Access Network (RAN) in <span style="border-bottom:1px dotted currentColor" data-gap="733-6">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="733-7">5G</span> cellular networks. We’ll rely heavily on the foundational material from the earlier sections of this chapter on wireless channels and OFDMA in particular. We’ll focus here primarily on <span style="border-bottom:1px dotted currentColor" data-gap="733-8">5G</span>, but will address <span style="border-bottom:1px dotted currentColor" data-gap="733-9">4G</span> LTE cellular networks where appropriate.

<a id="b100"></a>

### Architectural components of 5G networks: the big picture

<a id="b101"></a>

Before diving into the <span style="border-bottom:1px dotted currentColor" data-gap="734-1">5G</span> RAN itself, let’s situate the RAN in the context of the larger <span style="border-bottom:1px dotted currentColor" data-gap="734-2">5G</span> cellular network. As shown in [Figure 7.28](net-7-3.md#b106), a <span style="border-bottom:1px dotted currentColor" data-gap="734-3">5G</span> (and <span style="border-bottom:1px dotted currentColor" data-gap="734-4">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="734-5">3G</span>) cellular network has two principal components—the edge and the core.

<a id="b102"></a>

- <strong><em>Radio Access Network (RAN)</em></strong>. The RAN is at the edge of the <span style="border-bottom:1px dotted currentColor" data-gap="734-6">5G</span> network. A RAN consists of (i) the end-user wireless devices (referred to as <strong>user equipment (UE)</strong> in cellular parlance) that are attached over (ii) the local <span style="border-bottom:1px dotted currentColor" data-gap="734-7">5G</span> wireless radio channel known as <strong>New Radio (NR)</strong>, presumably to distinguish it from the “old” <span style="border-bottom:1px dotted currentColor" data-gap="734-8">4G</span> radio channel to (iii) a base station, known as a <strong>Next Generation Node (gNB)</strong>. As discussed in [Section 7.1](net-7-1.md), since the UE, NR, gNB nomenclature is opaque and non-intuitive, we’ll use the more intuitive and descriptive nomenclature here of “base station” rather than “gNB”, “user device” rather than “UE”, and “wireless channel” or “radio channel” rather than “NR.” The RAN is the cellular equivalent of a WiFi wireless LAN—it contains the first-hop wireless link between the user and the larger network, the wireless user devices, and a 5G base station that is similar to, but considerably more multi-functional, complex and sophisticated than, a WiFi access point (AP) in a wireless LAN.

<a id="b103"></a>

- <strong><em>The</em></strong> <span style="border-bottom:1px dotted currentColor" data-gap="735-1"><strong><em>5</em></strong></span><strong><em>G Core</em></strong>. The <span style="border-bottom:1px dotted currentColor" data-gap="735-2">5G</span> Core consists of the links, routers, servers, and Core Network Functions that lie between a RAN and a gateway from the cellular <span style="border-bottom:1px dotted currentColor" data-gap="735-3">provider’s network into the larger Internet.</span>

<a id="b104"></a>

What is unique in the <span style="border-bottom:1px dotted currentColor" data-gap="735-4">5G</span> Core is the set of control and management functions, known as <span style="border-bottom:1px dotted currentColor" data-gap="735-5">5G</span> <strong>Core Network Functions</strong>, that provide <span style="border-bottom:1px dotted currentColor" data-gap="735-6">5G</span> services such as RAN access and authorization, and support for user-device mobility. We’ll study these services, shown in blue boxes in [Figure 7.28](net-7-3.md#b106), in [Section 7.4](net-7-4.md). The locations where these Core services are implemented will differ from one <span style="border-bottom:1px dotted currentColor" data-gap="735-7">5G</span> network to another. For example, the servers implementing Core services might be co-located at the base station in the case of a small private <span style="border-bottom:1px dotted currentColor" data-gap="735-8">5G</span> network, or might be implemented in a physically separate small data center (often referred to as an edge-cloud) in the Core but near the RAN, or may be implemented in a large, physically-distant data center. The only absolute requirement is that these services be reachable via IP. User application code may also run on servers at the base station or in the <span style="border-bottom:1px dotted currentColor" data-gap="735-9">5G</span> Core, communicating with wireless devices in the RAN to implement an application’s service. This is referred to as <strong>local breakout</strong>, as the user’s application client-server traffic never leaves the cellular network.

<a id="b106"></a>

![Figure 7.28 · Major elements of a 5G network — User devices reach the 5G core through two base stations in the radio access network. The core connects to the Internet. The inset shows eleven core network functions, including AMF and UPF.](../../assets/net/drawings/fig-7-28-en.svg)

**Data from the figure**

Core Network Functions

| Abbreviation | Function |
| --- | --- |
| AMF | Access, Mobility Management |
| AUSF | Authentication server |
| SMF | Session Management |
| NSSF | Network slice selection |
| NRF | Network Repository |
| AF | Application Function |
| UPF | User Plane |
| PCF | Policy control |
| UDM | Unified Data Management |
| NSSAAF | NSS auth. authorization |
| NEF | Network Exposure |

<a id="b105"></a>

[Figure 7.28](net-7-3.md#b106): Major elements of a 5G network

<a id="b107"></a>

### 4G, 5G RAN: the physical radio channel

<a id="b108"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="736-1">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="736-2">5G</span> RANs implement OFDMA channel sharing, which we studied in [Section 7.3.1](net-7-3.md#b2). In 4G networks, the smallest subchannel bandwidth is <span style="border-bottom:1px dotted currentColor" data-gap="736-3">15 kHz</span>, where the transmission time for a single symbol in a single minislot is <span style="border-bottom:1px dotted currentColor" data-gap="736-4">66 μs</span>. In <span style="border-bottom:1px dotted currentColor" data-gap="736-5">5G</span> networks, larger subchannel bandwidths (<span style="border-bottom:1px dotted currentColor" data-gap="736-6">30 kHz, 60 kHz, 120 kHz,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="736-7">240 kHz</span>) with proportionally shorter minislot lengths are also defined.

<a id="b109"></a>

Recall from [Section 7.3.1](net-7-3.md#b2) that a <strong>resource element (RE)</strong> is a single time minislot on a single OFDMA subcarrier frequency. Both <span style="border-bottom:1px dotted currentColor" data-gap="736-8">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="736-9">5G</span> networks bundle neighboring REs (in frequency and time) into a <strong>Resource Block (RB)</strong>. A resource block is the smallest unit of channel resource that is used by a transmitting device or base station in <span style="border-bottom:1px dotted currentColor" data-gap="736-10">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="736-11">5G</span> networks. In <span style="border-bottom:1px dotted currentColor" data-gap="736-12">4G</span> networks, an RB bundles together <span style="border-bottom:1px dotted currentColor" data-gap="736-13">84</span> symbols (on <span style="border-bottom:1px dotted currentColor" data-gap="736-14">12</span> neighboring subcarriers, and in <span style="border-bottom:1px dotted currentColor" data-gap="736-15">7</span> consecutive time minislots), as shown in [Figure 7.29](net-7-3.md#b111). This is the only bundling of REs into an RB in <span style="border-bottom:1px dotted currentColor" data-gap="736-16">4G</span> networks. In <span style="border-bottom:1px dotted currentColor" data-gap="736-17">5G</span> networks, there are a number of different ways to bundle REs into an RB.

<a id="b111"></a>

![Figure 7.29 · 4G resource blocks — A 10 MHz channel contains 50 parallel resource blocks, each 180 kHz wide. The lower detail has twelve rows of seven resource elements.](../../assets/net/drawings/fig-7-29-en.svg)

> 校注　底图小字标为 13 个子载波，实际画了 12 行、7 列。图 7.19 和本节正文的 84 个符号也与 12 × 7 相符。重绘采用 12 行。

<a id="b110"></a>

[Figure 7.29](net-7-3.md#b111): 4G Resource Blocks

> 校注　图中放大区域有 7 列、12 行，共 84 个资源元素。旁边的英文说明也写了 84，但把子载波数写成了 13，两处不一致。

<a id="b112"></a>

[Figure 7.29](net-7-3.md#b111) also illustrates the relationship between a channel and an RB, showing a <span style="border-bottom:1px dotted currentColor" data-gap="737-1">10 MHz</span> wide channel that consists of <span style="border-bottom:1px dotted currentColor" data-gap="737-2">50</span> time-parallel RBs, each using one of the <span style="border-bottom:1px dotted currentColor" data-gap="737-3">50</span> different frequency subchannels. Standard channel bandwidths for <span style="border-bottom:1px dotted currentColor" data-gap="737-4">4G</span> networks are <span style="border-bottom:1px dotted currentColor" data-gap="737-5">1.4, 3, 5, 10, 15</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="737-6">20 MHz</span>. 5G incorporates all of the earlier <span style="border-bottom:1px dotted currentColor" data-gap="737-7">4G</span> channel definitions and additionally defines channels up to <span style="border-bottom:1px dotted currentColor" data-gap="737-8">400 MHz</span> wide.

<a id="b113"></a>

There is even one last higher level of bandwidth aggregation in <span style="border-bottom:1px dotted currentColor" data-gap="737-9">4G/5G</span> networks! A <strong>band</strong> is an aggregation of one or more channels, with each channel consisting of a number of different subcarriers(subchannels), as shown in [Figure 7.30](net-7-3.md#b115). Various <span style="border-bottom:1px dotted currentColor" data-gap="737-10">5G</span> bands are defined by the 3GPP \[3GPP TS 38.101-1 2024\]. Recall from [Section 7.2.1](net-7-2.md#b1), that the allocation of licensed spectrum within these bands to cellular network providers is made by national governments, typically via auctions. The amount of spectrum made available nationally to carriers in these bands varies from country to country. Once a network operator has been allocated a frequency band, it’s up to that operator to decide how to divide the band into channels, and the channels into subcarriers.

<a id="b115"></a>

![Figure 7.30 · Bands, channels, and subcarriers — One band contains multiple channels. Each channel contains multiple subcarriers.](../../assets/net/drawings/fig-7-30-en.svg)

<a id="b114"></a>

[Figure 7.30](net-7-3.md#b115): Bands, channels, and subcarriers

<a id="b116"></a>

### 4G, 5G RAN Radio: physical and logical control and data channels

<a id="b117"></a>

Our discussion above has focused on the physical radio channel resources—the radio frequencies, time minislots, and RB structure. Each RB also has a direction. The <strong>downlink</strong> direction is from the base station to the user device. The <strong>uplink</strong> direction is from the user device to the base station. As we saw in wired (e.g., cable) edge networks in [Chapter 6](net-6.md), there is typically significantly more downstream traffic than uplink traffic, with a ratio of approximately <span data-gap="737-11">[…]</span> \[Sauter 2021; Mitra 2024\] between downlink and uplink traffic in <span style="border-bottom:1px dotted currentColor" data-gap="738-1">4G/5G</span> networks. Each network operator can set the ratio of downlink to uplink channel resources by determining the fraction of OFDMA time slots assigned in each direction, a process known as <strong>Time Division Duplexing (TDD)</strong>. It is also possible to group resources by frequency, with a range of channel frequencies assigned exclusively for uplink or downlink transmission—a process known the <strong>Frequency Division Duplexing (FDD)</strong>.

<a id="b118"></a>

Given the frequency and time slot assignments for the uplink and downlink RBs in the RAN, RBs are then partitioned into three groups in the downlink direction and three groups in the uplink direction. These groups are known as <strong>downlink physical channels</strong> and <strong>uplink physical channels</strong>. The RBs in each physical channel are used for the same purpose. Three of these channels are in the downlink direction:

<a id="b119"></a>

- <strong>Physical Downlink Shared Channel (PDSCH)</strong>. This channel carries all downstream user-plane data, as well as control plane messages from the base station to the user device for all user devices.

<a id="b120"></a>

- <strong>Physical Downlink Control Channel (PDCCH)</strong>. This channel is used to inform user devices about the RBs in which they will be receiving data in the downlink direction and which they can use to transmit data in the uplink direction.

<a id="b121"></a>

- <strong>Physical Broadcast Channel (PBCH)</strong>. This channel carries information broadcast by the base station that is needed for a user device to discover and then join the cellular network, as discussed in [Section 7.3.4](net-7-3.md#b159).

<a id="b122"></a>

and three of these channels are in the uplink direction:

<a id="b123"></a>

- <strong>Physical Uplink Shared Channel (PUSCH)</strong>. This channel is the upstream equivalent of the PDSCH. It carries all upstream user-plane data, as well as control plane messages from user devices to the base station.

<a id="b124"></a>

- <strong>Physical Random-Access Channel (PRACH)</strong>. This channel is used by user devices to request a connection to the base station, when a device first joins the network. As the name would suggest, devices access this channel using a random-access scheme.

<a id="b125"></a>

- <strong>Physical Uplink Control Channel (PUCCH)</strong>. A device uses this channel to request that the base station allocate it RBs in the PUSCH that it can use in the future to transmit data to the base station. The PUCCH also carries measurement data, and link-layer ACK/NAKs used for reliable data transfer.

<a id="b126"></a>

There are also multiple <strong>logical channels</strong> defined in the uplink and downlink directions, which are then mapped onto the physical uplink and downlink channels. All information flowing on the same logical channel is semantically related. See \[Sauter 2021; electronicsnotes 2024\] for details. Given these definitions of <span style="border-bottom:1px dotted currentColor" data-gap="739-1">4G/5G</span> logical and physical uplink and downlink channels, the notion of frequency bands and channels in [Figure 7.30](net-7-3.md#b115), and our discussion of the characteristics of radio channels in [Section 7.2](net-7-2.md), it’s clear that the word “channel” takes on very different meanings in different contexts and is one of the most used (or perhaps overused) words in wireless networking!

<a id="b127"></a>

### 5G RAN: the wireless link layer

<a id="b128"></a>

Having earlier studied the WiFi link-layer protocol stack, let’s now take a look at the link-layer protocol stack in the <span style="border-bottom:1px dotted currentColor" data-gap="739-2">5G</span> RAN.

<a id="b129"></a>

[Figure 7.31](net-7-3.md#b131) shows the <span style="border-bottom:1px dotted currentColor" data-gap="739-3">5G</span> RAN protocol stack, with an expanded view of the various sublayers in the <span style="border-bottom:1px dotted currentColor" data-gap="739-4">5G</span> link layer. Note that as in the case of WiFi, the link layers in both the device and the base station have a user plane and a control plane. The job of the user plane is to move link-layer frames from the device’s applications to the base station and <em>vice versa</em>. The job of the control plane is to control and configure the RAN’s radio resources, provide control functions for user-plane frame transfer (e.g., ARQ and quality of service) and additional services such as device mobility ([Section 7.4.2](net-7-4.md#b18)), attachment to the network ([Section 7.3.4](net-7-3.md#b159)), and power control ([Section 7.3.6](net-7-3.md#b210)). Since link-layer control plane actions usually involve message exchange between control functions in the device and the base station, a logical connection with dashed lines is shown between control modules in the sublayers on both sides of the wireless link in [Figure 7.31](net-7-3.md#b131). Control messages sent between the base station and user device are carried in link-layer frames over one of the appropriate 5G physical control channels.

> 校注　本段把移动性指向第 7.4.2 节。该节讲用户面功能和隧道，5G 网络的切换过程见第 7.5.3 节。

> See also  [Section 7.5.3](net-7-5.md#b24) How 5G devices move between base stations

<a id="b131"></a>

![Figure 7.31 · 5G RAN protocol stacks at the user device and base station — SDAP serves the user plane and RRC the control plane. They share PDCP, RLC, MAC and the physical layer. Dashed lines join peers.](../../assets/net/drawings/fig-7-31-en.svg)

<a id="b130"></a>

[Figure 7.31](net-7-3.md#b131): 5G RAN protocol stacks at the user device and base station

<a id="b132"></a>

[Figure 7.31](net-7-3.md#b131) shows that the <span style="border-bottom:1px dotted currentColor" data-gap="740-1">5G</span> RAN link layer is divided into a number of sublayers:

<a id="b133"></a>

- The <strong>Radio Resource Control (RRC)</strong> is the control-plane function responsible for (i) establishing, maintaining and releasing link-layer logical channels, (ii) managing the per-device link-layer connection state ([Sections 7.3.4](net-7-3.md#b159) and [7.3.6](net-7-3.md#b210)), (iii) managing aspects of device mobility ([Section 7.4](net-7-4.md)), and (iv) performing channel quality measurement and reporting ([Section 7.3.5](net-7-3.md#b179)). The RRC accomplishes its work by configuring local link- and physical-layer state, using the <strong>RRC protocol</strong> \[3GPP RRC TS 38.331 2024\] to send control messages between the base station and a user device.

> 校注　第 7.4 节介绍核心网。这里提到的 5G 设备移动性管理可对照第 7.5.3 节及图 7.45。

> See also  [Section 7.5.3](net-7-5.md#b24) Mobility management in 5G networks · [Figure 7.45](net-7-5.md#b30) RAN and core network operations during handover

<a id="b134"></a>

- The <strong>Service Data Adaptation Protocol (SDAP)</strong> is the highest sublayer in the link-layer user plane. When Quality of Service guarantees are to be provided to packet flows, SDAP assigns QoS Flow IDs and maps the flows onto underlying radio resources.

<a id="b135"></a>

- The <strong>Packet Data Convergence Protocol (PDCP)</strong> is responsible for IP header compression and (optionally) encryption and cryptographic message integrity checks.

<a id="b136"></a>

- The <strong>Radio Link Control (RLC)</strong> is responsible for segmentation/reassembly and reliable frame transfer using a simple ARQ (Automatic Repeat Request) protocol with sequence numbers, cyclic redundancy checks, and ACK/NACK messages, as we studied in [Chapter 3](net-3.md).

<a id="b137"></a>

- The <strong>Medium Access Control (MAC)</strong> sublayer is responsible for scheduling the transmission of link-layer user- and control-plane frames between the base station and user devices. As we learned earlier in this section, the data in these frames is segmented into smaller chunks that are then mapped onto OFDMA Resource Blocks for transmission. We’ll cover MAC scheduling in [Section 7.3.5](net-7-3.md#b179).

<a id="b138"></a>

While the WiFi link-layer frame in [Figure 7.26](net-7-3.md#b77) is relatively simple, the <span style="border-bottom:1px dotted currentColor" data-gap="741-1">5G</span> RAN frame is considerably more complex, due in great part to the multiple link sublayers. A <span style="border-bottom:1px dotted currentColor" data-gap="741-2">5G</span> link-layer frame includes an IP datagram or an RRC control-plane message with added SDAP, PDCP, RLC, and MAC header fields. Each sublayer adds its own header fields, typically including a user/control message bit, a sequence number or identifier, a payload field, and other fields needed to accomplish the sublayers functions. Rather than laboriously detail these fields, we’ll instead simply refer the interested reader to Section <span data-gap="741-3">[…]</span> in each of the <span style="border-bottom:1px dotted currentColor" data-gap="741-4">3GPP</span> link—sublayer protocol documents \[3GPP RRC TS 38.331 2024; 3GPP SDAP TS 38.300 2024; 3GPP PDCP TS 38.323 2024; 3GPP RLC TS 38.322 2024; 3GPP MAC TS 38.321 2024\].

<a id="b139"></a>

[Figure 7.32](net-7-3.md#b141) shows a view of the <span style="border-bottom:1px dotted currentColor" data-gap="741-5">5G</span> base station’s link-layer control and packet-processing pipeline, once again emphasizing control- and user-plane separation. We also note the central, controlling role of the RRC.

<a id="b141"></a>

![Figure 7.32 · 5G base station RAN control and packet processing pipeline — RRC controls the processing stages. Control messages enter at PDCP and user datagrams at SDAP. The lower diagram locates the base station, device, and core functions.](../../assets/net/drawings/fig-7-32-en.svg)

<a id="b140"></a>

[Figure 7.32](net-7-3.md#b141): 5G base station RAN control and packet-processing pipeline

<a id="b142"></a>

In earlier <span style="border-bottom:1px dotted currentColor" data-gap="742-1">2G, 3G,</span> and <span style="border-bottom:1px dotted currentColor" data-gap="742-2">4G</span> networks, a RAN cellular base station was implemented as a monolithic unit—essentially a specialized, single vendor “box” implementing that generation’s standardized functions. Beginning with <span style="border-bottom:1px dotted currentColor" data-gap="742-3">5G</span>, there has been a move to “<strong>disaggregate</strong>” RAN functions into multiple functional units that interoperate with each other through standardized interfaces. This <strong>disaggregated architecture</strong> allows multiple vendors to offer competing implementations of pieces of the <span style="border-bottom:1px dotted currentColor" data-gap="742-4">5G</span> base station, lowering the barrier to entry, and increasing competition and innovation—similar to a key motivation we found behind the development of SDN in [Chapter 5](net-5.md).

<a id="b143"></a>

[Figure 7.33](net-7-3.md#b145) shows the functional split of a <span style="border-bottom:1px dotted currentColor" data-gap="742-5">5G</span> base station into a Radio Unit (RU), a Distributed Unit (DU), and a Central Unit (CU), as well as the RAN functions performed within each unit. <em>Where</em> such functional units are situated in the RAN—in the base station, in an edge cloud, or in a central cloud—is an implementation decision, often driven by communication delays and real-time communication requirements. While the RU, DU, and CU are part of the <span style="border-bottom:1px dotted currentColor" data-gap="742-6">3GPP 5G</span> specification \[3GPP TS 38.300; 3GPP TS 38.401\], the O-RAN Alliance takes this disaggregation one step further by specifying interfaces among these units \[O-RAN Architecture 2024; Polese 2023\].

<a id="b145"></a>

![Figure 7.33 · Functional split of a 5G base station — The CU contains RRC, SDAP and PDCP. The DU contains RLC, MAC and part of PHY. The RU contains the rest of PHY, D/A conversion and the RF front end. The loops show real-time and near-real-time requirements.](../../assets/net/drawings/fig-7-33-en.svg)

<a id="b144"></a>

[Figure 7.33](net-7-3.md#b145): Disaggregation: functional split of a 5G base station into three “units”

<a id="b146"></a>

### Implementing the 5G RAN control plane

<a id="b147"></a>

The disaggregation of the <span style="border-bottom:1px dotted currentColor" data-gap="743-1">5G</span> base station into RU, DU, and CU functional units is but one of two disaggregations in <span style="border-bottom:1px dotted currentColor" data-gap="743-2">5G</span>. A second form of disaggregation arises in the <span style="border-bottom:1px dotted currentColor" data-gap="743-3">5G</span> control plane. In particular, since the RRC control plane is separate from the user plane (in much the same way that the Internet control plane and data plane are separate), it’s possible to implement the standardized RRC functions in a modern SDN-like manner.

<a id="b148"></a>

[Figure 7.34](net-7-3.md#b150) shows an SDN-like implementation of the RAN control plane. It’s instructive to compare the monolithic RRC implementation suggested in [Figure 7.33](net-7-3.md#b145) with the SDN RRC implementation of [Figure 7.34](net-7-3.md#b150). In particular, as long as the re-factored implementation in [Figure 7.34](net-7-3.md#b150) implements all of the functional interfaces to the mobile core and to the user plane as in [Figure 7.33](net-7-3.md#b145), one implementation is indistinguishable from the other as far as the other components of the <span style="border-bottom:1px dotted currentColor" data-gap="743-4">5G</span> network are concerned.

<a id="b150"></a>

![Figure 7.34 · SD-RAN, a software-defined RAN control plane — The refactored RRC includes a control plane proxy, a RIC with an R-NIB, and xApps for load balancing, handover and QoS.](../../assets/net/drawings/fig-7-34-en.svg)

<a id="b149"></a>

[Figure 7.34](net-7-3.md#b150): SD-RAN: a software-defined RAN control plane

<a id="b151"></a>

An SD-RAN controller will typically have the following main components shown in [Figure 7.34](net-7-3.md#b150):

<a id="b152"></a>

- A <strong>control-plane proxy</strong> that implements a <span style="border-bottom:1px dotted currentColor" data-gap="744-1">3GPP</span>-compliant interface between the RAN and <span style="border-bottom:1px dotted currentColor" data-gap="744-2">5G</span> Core’s control plane. Specifically, the RAN’s control plane proxy must implement the well-defined service-based interface to each of the Core Network Functions shown in [Figure 7.28](net-7-3.md#b106) and discussed later in [Section 7.4](net-7-4.md).

<a id="b153"></a>

- A <strong>real-time intelligent controller (RIC)</strong> that serves a similar function here as the SDN controller in [Figure 5.14](net-5-5.md#b7). The RIC itself has three major components:

<a id="b154"></a>

- A lower layer communication layer that communicates commands to the data-plane RAN components.

<a id="b155"></a>

- A RAN-wide state-management layer. The RIC’s control decisions will require up-to-date information about channel state, connection state and identity information for each user device, for the QoS requirements, and for much more. This information is stored in the local RAN Node Information Base (R-NIB).

<a id="b156"></a>

- An interface to a set of application-layer control processes.

<a id="b157"></a>

- The <strong>RIC control processes</strong> that make RAN control decisions regarding load balancing, device handover, QoS provisioning, and more. These processes, known as <strong>xApps</strong> in the OpenRAN parlance, can access information in the R-NIB and are implemented as separate software <span style="border-bottom:1px dotted currentColor" data-gap="745-1">processes outside the RIC itself, as shown in Figure 7.34.</span>

> See also  [Figure 7.34](net-7-3.md#b150) The software-defined RAN control plane

<a id="b158"></a>

For a thoughtful discussion of the softwareization of the <span style="border-bottom:1px dotted currentColor" data-gap="745-2">5G</span> RAN, see \[Peterson 2024\].

<a id="b159"></a>

## 7.3.4 Discovery: attaching to a wireless network

<a id="b160"></a>

Having discussed both cellular RANs and WiFi LANs in detail, let’s now turn our attention to a capability needed in <em>any</em> edge network, regardless of whether it is a wired Ethernet LAN, a <span style="border-bottom:1px dotted currentColor" data-gap="745-3">5G</span> RAN, or WiFi WLAN—the ability for a device to detect the existence of network infrastructure and to “attach” to that network. This process is known as <strong>network association</strong>.

<a id="b161"></a>

### Beaconing

<a id="b162"></a>

A base station, whether in a <span style="border-bottom:1px dotted currentColor" data-gap="745-4">5G</span> network or a WiFi network, will periodically transmit <strong>beacon messages</strong>, that announce the existence of the access network and information about its characteristics such as its name, its transmission capabilities (e.g., transmission rates), and physical-layer parameters about its radio channels. A device wishing to attach to a network will passively scan the various possible wireless channels, looking for such beacon messages.

<a id="b163"></a>

Wireless network standards don’t specify the algorithm a device uses to select <em>which</em> of the advertised networks to associate with—that choice is left up to you (the device or user) or the designers of the firmware and software in your wireless device. Typically, a device may choose to associate with the network with which it was most recently associated, may choose from an ordered list, or may choose to join the network whose signal strength is best. In public <span style="border-bottom:1px dotted currentColor" data-gap="746-1">5G</span> networks, a device will almost always preferably associate with a <span style="border-bottom:1px dotted currentColor" data-gap="746-2">5G</span> network operated by the provider that issued the device’s SIM card, and with which the device has a paid service plan.

<a id="b164"></a>

### Attaching to a WiFi network

<a id="b165"></a>

After scanning for available networks and selecting the AP with which to associate, a WiFi device sends an <span style="border-bottom:1px dotted currentColor" data-gap="746-3">802.11</span> <strong>association request</strong> frame to the AP. The AP responds with an <strong>association response</strong> frame, as shown in [Figure 7.35](net-7-3.md#b167). As discussed in [Section 8.8](net-8-8.md), but not shown in [Figure 7.35](net-7-3.md#b167), a device will authenticate itself to the network using WPA (WiFi Protected Access) security after receiving a beacon, and either before or after association.

<a id="b167"></a>

![Figure 7.35 · Associating with a WiFi network — H1 receives beacons from both access points, sends an association request to AP 2, and receives a response from it.](../../assets/net/drawings/fig-7-35-en.svg)

**Data from the figure**

Associating with a WiFi network

| Step | Frame |
| --- | --- |
| 1 | Beacon frames sent from APs |
| 2 | Association Request frame sent from H1 to selected AP |
| 3 | Association Response frame sent from selected AP to H1 |

<a id="b166"></a>

[Figure 7.35](net-7-3.md#b167): Associating with a WiFi network

<a id="b168"></a>

Once associated with a WiFi AP, the device will want to join the subnet (in the IP addressing sense of [Section 4.3.3](net-4-3.md#b66)) to which the AP belongs. The device will thus typically send a DHCP discovery message (see [Figure 4.21](net-4-3.md#b43)) into the subnet via the AP in order to obtain an IP address on the subnet. Once the address is obtained, the rest of the world then views that device simply as another device with an IP address in that subnet.

> See also  [Section 4.3.2](net-4-3.md#b17) IPv4 subnets and DHCP address allocation · [Figure 4.24](net-4-3.md#b63) The DHCP discover message and the exchange that follows

<a id="b169"></a>

### Attaching to a 5G network

<a id="b170"></a>

The process by which a device attaches to a <span style="border-bottom:1px dotted currentColor" data-gap="747-1">5G</span> network to get its own collision-free control and data channels is a bit more complicated than attaching to a WiFi network. In particular, rather than looking for just a single beacon message that contains all of the information needed to join an access network, a <span style="border-bottom:1px dotted currentColor" data-gap="747-2">5G</span> device goes through a multistep process to obtain the needed information. [Figure 7.36](net-7-3.md#b177) illustrates the process:

<a id="b171"></a>

<strong>1.</strong> Each base station broadcasts multiple pieces of information needed by a device to decide whether or not to join a network. A network’s primary synchronization signal (PSS) is first located by a device and used to synchronize its clock with that of the base station. The secondary synchronization signal (SSS), which provides an initial network identifier, is then located. The PSS and SSS are broadcast every <span style="border-bottom:1px dotted currentColor" data-gap="747-3">5 ms</span> on the center <span style="border-bottom:1px dotted currentColor" data-gap="747-4">127</span> subcarriers of every <span style="border-bottom:1px dotted currentColor" data-gap="747-5">5G</span> channel by every <span style="border-bottom:1px dotted currentColor" data-gap="747-6">5G</span> base station. Next, the device obtains the Master Information Block (MIB) for that channel, which includes information about subcarrier spacing, and whether or not the cell is even open for association. The PSS, SSS, and MIB together form the System Signal Block (SSB). With this information, the device can then locate and receive up to <span data-gap="747-7">[…]</span> <strong>System Information Blocks (SIBs)</strong> that characterize the <span style="border-bottom:1px dotted currentColor" data-gap="747-8">5G</span> network and its operation. The most important of these is SIB1, which is transmitted every <span data-gap="747-9">[…]</span> and contains:

<a id="b172"></a>

- The mobile country code (MCC) and mobile network code (MNC) for the carrier operating this channel,

<a id="b173"></a>

- the base station identifier, and

<a id="b174"></a>

- the minimum reception level (channel quality) acceptable.

<a id="b175"></a>

<strong>2.</strong> Now suppose that the device decides that it wants to associate with this <span style="border-bottom:1px dotted currentColor" data-gap="748-1">5G</span> network. However, the base station is not yet even aware of the device’s existence, and the device has yet to be allocated any uplink RBs that can be used to communicate with the base station. Thus, the device uses the cell’s upstream random-access channel to send a <strong>Radio Resource Control (RRC) connection setup request</strong> (similar in spirit to the <span style="border-bottom:1px dotted currentColor" data-gap="748-2">802.11 association request in Figure 7.35). In step 3, the base station returns an RRC connection setup response, as shown in Figure 7.36.</span>

> See also  [Figure 7.35](net-7-3.md#b167) Association request and response in WiFi · [Figure 7.36](net-7-3.md#b177) RRC connection setup in 5G

<a id="b177"></a>

![Figure 7.36 · Associating with a 5G network — H1 receives SSBs and SIBs from two 5G networks, requests an RRC connection from base station 2, and receives the response.](../../assets/net/drawings/fig-7-36-en.svg)

<a id="b176"></a>

[Figure 7.36](net-7-3.md#b177): Associating with a 5G network

<a id="b178"></a>

At this point, the user device and base station are able to exchange control messages with each other in the RAN. But the device <em>still</em> has not yet joined the <span style="border-bottom:1px dotted currentColor" data-gap="748-3">5G</span> network (!) as it hasn’t yet identified or authenticated itself to the network, nor does it have an IP address. We’ll see how the device completes the process of joining a <span style="border-bottom:1px dotted currentColor" data-gap="748-4">5G</span> network when we cover the <span style="border-bottom:1px dotted currentColor" data-gap="748-5">5G</span> Core ([Section 7.4](net-7-4.md)) and authentication ([Section 8.8](net-8-8.md)).

<a id="b179"></a>

## 7.3.5 Scheduling transmissions over the RAN/WLAN

<a id="b180"></a>

One of the most important functions of the MAC layer is to schedule the <em>order</em> in which data is transmitted in the downlink direction from a base station to user devices, and on the uplink reverse direction. This is the role of the <strong>MAC scheduler</strong>, which is particularly important in dense deployment scenarios (i.e., in <span style="border-bottom:1px dotted currentColor" data-gap="749-1">4/5G</span> networks and WiFi <span style="border-bottom:1px dotted currentColor" data-gap="749-2">6/7</span> OFDMA deployments), where there may be tens or hundreds of users with data to transmit at a given time. Thus, we’ll focus here on the scenario in which there is a central MAC scheduler at the base station. Distributed scheduling of transmissions is also a topic of interest in pure random-access environments (see, e.g., \[Liang 2010\]), but will not be covered here.

<a id="b181"></a>

Recall that we previously studied link-layer scheduling in a wired setting in [Section 4.2.5](net-4-2.md#b64). We saw there that the overall performance at the <em>link</em> layer (e.g., measured in throughput and aggregated over all traffic flowing across the link) was essentially <em>independent</em> of the order in which frames were transmitted, since a fixed number of frames were transmitted per second regardless of the specific selection of frames to be transmitted. In a wireless setting, however, this is decidedly <em>not</em> the case! As we learned in [Section 7.2](net-7-2.md), a base station is able to transmit at higher rates (by using a higher-bitrate modulation scheme) to a device that is physically close and has clear line-of-sight, than to a device that is far away and suffers from multipath effects. Thus, WLAN and RAN throughput depends on <em>which</em> devices are scheduled as transmitters and receivers. MIMO spatial multiplexing and spatial diversity offer additional degrees of freedom to transmit single or multiple streams to a given receiver. Beamforming offers yet a different opportunity—to send to different sets of receivers simultaneously. And, of course, channel characteristics are constantly changing over time. <em>Consequently, overall aggregate wireless link-layer performance will very much depend on MAC scheduling choices!</em>

<a id="b182"></a>

Since neither the <span style="border-bottom:1px dotted currentColor" data-gap="749-3">3GPP</span> nor the WiFi standards mandate (or even describe) MAC scheduling algorithms, the choice of scheduling algorithms is completely in the hands of the network operator. Scheduling is thus part of the “secret sauce” that can distinguish one network provider from another. Indeed, many wireless <span data-gap="749-4">[…]</span>

<a id="b183"></a>

There are four key considerations in MAC scheduling:

<a id="b184"></a>

- <strong><em>Channel quality awareness</em></strong>. Does the scheduler consider estimates/measurements of the <em>quality</em> of the radio channel between the base station and device when making a scheduling decision? Since a device with high-quality radio channel between itself and a base station can send/receive data at higher rates, a network can achieve a higher aggregate throughput by preferentially sending to devices with high quality radio channels to/from the base station.

<a id="b185"></a>

- <strong><em>Fairness among devices</em></strong>. Does the scheduler provide a degree of fairness (e.g., approximately equal throughput) among devices? If so, what is meant by “fairness”? For example, a scheduling policy that transmits only to devices with the highest quality channel may achieve high throughput but does not provide throughput fairness among devices. If fairness is to be provided, the “price” to be paid may be some reduction in aggregate throughput (with respect to the maximum throughput achievable in the absence of fairness considerations).

<a id="b186"></a>

- <strong><em>Prioritization among classes of traffic</em></strong>. Does the scheduler distinguish between control-plane traffic versus user-plane traffic, e.g., by prioritizing the former over the latter, or by providing for a fixed minimum amount of channel resources for one or both of these classes? Does the scheduler distinguish between traffic with real-time constraints (such as control applications, and interactive voice and video) and non-real-time traffic (e.g., web browsing). Our earlier discussion of priority scheduling in [Section 4.2.5](net-4-2.md#b64) is applicable here.

<a id="b187"></a>

- <strong><em>Quality of Service (QoS) awareness</em></strong>. Does the scheduler make scheduling decisions so that quality-of-service (performance) guarantees are provided to devices in the network?

<a id="b188"></a>

Thousands of research papers have been written, and nearly as many MAC scheduling algorithms have been proposed, over the years. Here, we’ll describe just a few representative algorithms, adopting notation from \[Capozzi 2012\]. Surveys of MAC scheduling algorithms can be found in \[Capozzi 2012; Haque 2023\].

<a id="b189"></a>

[Figure 7.37](net-7-3.md#b191) illustrates four different MAC scheduling algorithms, showing the data (i.e., link-layer frames) queued at the base station for transmission to six downstream devices. We’ll focus here on scheduling the downstream transmissions from the base station to its associated devices. Our discussion, however, is applicable to the upstream channel as well, since the base station also schedules the upstream channel and informs devices of the upstream channel resources that the devices can use, and when. With an OFDMA downstream channel, the scheduler’s decision determines which device’s queued frames will be transmitted in which resource blocks (RBs) between the current scheduling instant and the next. In <span style="border-bottom:1px dotted currentColor" data-gap="751-1">4G/5G</span> systems, scheduling decisions are made every <span style="border-bottom:1px dotted currentColor" data-gap="751-2">1 ms</span>. In <span data-gap="751-3">[…]</span>, the time between scheduling decisions can be even shorter \[Qualcomm 2021\].

> 校注　关于较短的调度间隔，可参看第 736 页对 4G 和 5G 的比较。5G 还允许采用更宽的子信道和相应更短的微时隙。该段说明的是物理层的时间单位，无法据此确定本句所缺的技术名称。

<a id="b191"></a>

![Figure 7.37 · Four MAC scheduling algorithms — Each scheduler receives six user queues. The four variants use round robin, the channel quality estimate, average throughput, or both estimates.](../../assets/net/drawings/fig-7-37-en.svg)

<a id="b190"></a>

[Figure 7.37](net-7-3.md#b191): Four MAC scheduling algorithms, measurements used

<a id="b192"></a>

### Round Robin (RR) Scheduling

<a id="b193"></a>

Recall our discussion of RR scheduling in a wired setting in [Section 4.2.5](net-4-2.md#b64). In a wireless setting, RR allocates an equal number of RBs to each device for the next transmission round. RR is channel-unaware and QoS-unaware. RR is fair by turns, since each device is allocated an equal number of RBs, but not necessarily throughput-fair since different devices may experience different channel conditions, and thus realize different throughputs.

<a id="b194"></a>

### Maximum Throughput (MT) scheduling

<a id="b195"></a>

In MT scheduling, shown in [Figure 7.37(b)](net-7-3.md#b191), the base station assigns RBs to the user devices that have the highest measured channel quality for that RB and that have data to send. Channel quality can be determined in many different ways. In <span style="border-bottom:1px dotted currentColor" data-gap="752-1">5G</span> networks, a base station periodically broadcasts reference signal symbols in known positions in resource blocks. A device periodically sends a <span style="border-bottom:1px dotted currentColor" data-gap="752-2">4-bit</span> <strong>Channel Quality Indication (CQI)</strong> based on its measured reception of these reference signals.

<a id="b196"></a>

In MT scheduling, at each scheduling instant, $t$, the base station computes:

<a id="b197"></a>

$\widehat{T}_{i,k}(t)$<strong>:</strong> the expected throughput for device $i$ using $\text{the }k\text{th}$ RB at time $t$. $\widehat{T}_{i,k}(t)$ is computed using device-reported CQIs from each device, $i$, which in turn will determine the modulation technique to be used (see, e.g., Table 5.2.2.1 in \[3GPP 38.214 2024\]), which in turn will determine the number of bits per transmitted symbol in resource block $k$.

<a id="b198"></a>

The MT scheduler then finds the device, $i$, with highest reported quality channel over all RBs, $k$:

<a id="b199"></a>

$$
(i,k)\in\underset{j,r}{\operatorname{arg\,max}}\;\widehat{T}_{j,r}(t)
$$

<a id="b200"></a>

and assigns $\mathrm{RB}\ k$ to device $i$. The process repeats until all RBs have been assigned. Note that MT scheduling is channel-aware, but unfair. Indeed, in the most unfair case, the single device with the highest channel quality among all devices may be assigned all of the available RBs, if there is enough data to send to the device!

<a id="b201"></a>

### Blind Equal Throughput (BET)

<a id="b202"></a>

The BET scheduling algorithm, shown in [Figure 7.37(c)](net-7-3.md#b191), explicitly aims to be fair by providing equal average throughput to all user devices. In BET, the scheduler maintains an estimate of a device’s average throughput. Let $T_i(t)$ be the measured throughput achieved by device <span style="border-bottom:1px dotted currentColor" data-gap="753-2"><em>i</em></span> during time period $t$. An exponentially weighted moving average (EWMA) of device <em>i</em>’s throughput at time $t$, $\overline{T}_i(t)$, is then:

<a id="b203"></a>

$$
\overline{T}_i(t)=(1-b)\,\overline{T}_i(t-1)+b\,T_i(t)
$$

<a id="b204"></a>

where the parameter $b\;(0\lt b\lt 1)$ determines the relative importance of more recent values of $T_i$<em>()</em> in computing the average throughput; a higher value of b gives higher importance to recent values. You might recall that we encountered this EWMA formula when we learned about how TCP estimates round-trip times in [Section 3.5.3](net-3-5.md#b47). BET simply assigns an RB to the device with the smallest throughput that has queued data awaiting transmission in the base station. The process repeats until all RBs have been assigned. BET scheduling is explicitly throughput-fair, QoS-unaware, and arguably somewhat channel-aware, in that it uses the realized per-device throughput (which depends on the channel quality).

<a id="b205"></a>

### Proportional Fairness (PF) scheduling

<a id="b206"></a>

PF scheduling seeks to strike a balance between maximizing performance (throughput) and providing fairness among devices. Let $\widehat{T}_{i,k}(t)$ and $\overline{T}_i(t)$ be defined as above. At each scheduling time, $t$, the PF scheduler finds the device $i$ and resource block, $k$, that achieves

<a id="b207"></a>

$$
(i,k)\in\underset{j,r}{\operatorname{arg\,max}}\;\frac{\widehat{T}_{j,r}(t)}{\overline{T}_j(t-1)}
$$

<a id="b208"></a>

and then assigns RB $k$ to device $i$. The intuition behind PF is clear—since $\widehat{T}_{i,k}(t)$ is in the numerator in the expression to be maximized, higher values of throughput will raise the value of the expression being maximized. Similarly, since $\overline{T}_i(t-1)$ is in the denominator, a user device with a low average throughput will also raise the value of the expression being maximized, favoring devices that have experienced low throughput. The process repeats until all RBs have been assigned. Note that PF scheduling is channel-aware and aims to provide a measure of fairness.

<a id="b209"></a>

Our discussion above has just begun to scratch the surface of WLAN and RAN scheduling. Additional scheduling disciplines, the provision of quality-of-service guarantees through the hard or soft reservation of resources \[Prasad 2023\], priority scheduling, scheduling for real-time traffic, and virtualized scheduling \[Peterson 2024\] are all additionally important topics in this area.

<a id="b210"></a>

## 7.3.6 Energy considerations: wake/sleep

<a id="b211"></a>

Energy is a precious resource in wireless mobile devices, and thus many wireless networks provide explicit power-management capabilities that allow devices to minimize the amount of time that their sense, transmit, and receive functions and other circuitry need to be “on.” To accomplish this, a device will typically alternate between sleep and wake states (not unlike a sleepy student in a classroom!)—waking when there is work to do and sleeping when there is no work to be done. Measurements have shown that an LTE radio can consume between <span data-gap="754-5">[…]</span> and <span data-gap="754-6">[…]</span> of energy while transmitting or receiving (or waiting to receive), but less than <span data-gap="754-7">[…]</span> when powered off—approximately one percent of on-state energy use \[Huang 2012\]. Measurements have also shown that between <span data-gap="754-8">[…]</span> to more than <span data-gap="754-9">[…]</span> of energy use in <span data-gap="754-10">[…]</span> and <span data-gap="754-11">[…]</span> devices running popular applications is expended <span data-gap="754-12">[…]</span>

<a id="b212"></a>

We can identify two main approaches towards energy management via radio sleep/wake cycles:

<a id="b213"></a>

- In <strong>coordinated sleep/wake approaches</strong>, a protocol between the device and the base station serves to coordinate the device’s sleep/wake cycles, with both sides being aware of the device’s sleep/wake state, and the time at which the device is scheduled to awaken next. With this knowledge, the base station can queue arriving datagrams that are destined for the sleeping device, and then transmit these datagrams to the device when it awakens. Both WiFi and <span style="border-bottom:1px dotted currentColor" data-gap="755-1">5G</span> networks adopt a coordinated sleep/wake approach.

<a id="b214"></a>

- In <strong>uncoordinated, wake-and-send approaches</strong>, a device awakes only when it has data to send. This might happen for example in an IoT device, where an occasional sensor reading is to be transmitted to a logging server via a base station. After waking and transmitting, the device may then wait for messages transmitted to it by the base station in reply, and then return to sleep until the next sensor reading needs to be transmitted. Bluetooth ([Section 7.5.1](net-7-5.md#b1)), LoRaWAN (see [Section 7.5.3](net-7-5.md#b24)), and <span style="border-bottom:1px dotted currentColor" data-gap="755-2">4G</span> LTE Narrowband IoT (NB-IoT) networks adopt an uncoordinated, wake-and-send approach.

> 校注　原页把蓝牙和 LoRaWAN 分别指向第 7.5.1 节和第 7.5.3 节。本版的对应内容见第 7.6.1 节和第 7.6.3 节。

> See also  [Section 7.6.1](net-7-6.md#b1) Bluetooth networks · [Section 7.6.3](net-7-6.md#b38) LoRaWAN in IoT networks

<a id="b215"></a>

### Coordinated sleep/wake in IEEE 802.11 networks

<a id="b216"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="755-3">802.11</span> networks have featured power-management capabilities since their inception. A WiFi device indicates to the access point that it will be going to sleep by setting the power-management bit in the header of an <span style="border-bottom:1px dotted currentColor" data-gap="755-4">802.11</span> frame (see [Figure 7.26](net-7-3.md#b77)) to <span style="border-bottom:1px dotted currentColor" data-gap="755-5">1</span>. Since the AP knows from the set power-transmission bit that the device is going to sleep, the AP will buffer any arriving frames that are destined for the sleeping device until that device awakens. When the WiFi device wakes up, it will scan for a beacon frame from the AP that contains a Traffic Indication Map (TIM), indicating those devices that have frames that are buffered at the AP and awaiting transmission to that sleeping device. If there are no buffered frames for the device, it can go back to sleep. Otherwise, the device will send polling request messages to <span style="border-bottom:1px dotted currentColor" data-gap="756-1">the AP to request delivery of the buffered frames.</span>

> 中文第 8 版第 387 页　（仅供参校）第 8 版将帧首部的电源管理比特置为 1 表示即将休眠，并说明 AP 会为休眠的设备缓存帧。

<a id="b217"></a>

A number of more recent power-management capabilities have also been added to <span style="border-bottom:1px dotted currentColor" data-gap="756-2">802.11</span>. <span style="border-bottom:1px dotted currentColor" data-gap="756-3">WiFi 6</span> introduced a Target Wake Time (TWT) that allows a device to negotiate the length of its sleep period with the AP. This is valuable in IoT settings where devices may only occasionally report sensor values. The maximum TWT value is <span data-gap="756-4">[…]</span>, <span data-gap="756-5">[…]</span> months, <span data-gap="756-6">[…]</span> days, <span data-gap="756-7">[…]</span> hours, <span data-gap="756-8">[…]</span> minutes, and <span data-gap="756-9">[…]</span> seconds—a <em>very</em> long sleep! The <span style="border-bottom:1px dotted currentColor" data-gap="756-10">IEEE 802.11</span>ah standard, designed specifically for IoT applications (see [Section 7.5.3](net-7-5.md#b24)), inherited <span data-gap="756-11">[…]</span> power-saving capabilities and added other enhancements, such as reduced header sizes, to save additional energy. A thorough and readable overview of WiFi’s modern energy-saving mechanisms is \[Guerin 2023\].

> 校注　此处原引第 7.5.3 节。本版讨论物联网及 802.11ah 的位置是第 7.6.3 节。

> See also  [Section 7.6.3](net-7-6.md#b38) IEEE 802.11ah in IoT networks

<a id="b218"></a>

### Coordinated sleep/wake in 5G networks

<a id="b219"></a>

As in the case of WiFi, when a user device has nothing to send or receive, there is no reason for its radio to be continuously “on.” Thus, user devices in <span style="border-bottom:1px dotted currentColor" data-gap="756-12">5G</span> networks, like their WiFi counterparts, can also go through sleep/wake cycles. There are two different forms of <span style="border-bottom:1px dotted currentColor" data-gap="756-13">5G</span> device sleep/wake cycles, roughly corresponding to a light sleep (perhaps akin to a short “nap”), and a deeper sleep.

<a id="b220"></a>

[Figure 7.38](net-7-3.md#b222) shows the structure of the light sleep cycle, known as <strong>Discontinuous Reception (DRX)</strong> in the Connected State. Here, there are two phases of this light sleep: short DRX cycles and long DRX cycles. The two phases differ, as their names would suggest, only on the length of the sleep period, trading latency (delay until the device receives datagrams that have arrived at the base station destined for the device) with the energy expenditures associated with powering up the radio, checking for pending downlink transmissions, and powering down the radio.

<a id="b222"></a>

![Figure 7.38 · Short and long DRX cycles of a user device — The device enters short DRX cycles, then long cycles. The base station buffers the incoming packet until the device wakes and accepts a scheduling assignment.](../../assets/net/drawings/fig-7-38-en.svg)

<a id="b221"></a>

[Figure 7.38](net-7-3.md#b222): A user device’s light sleep cycle, with short and long DRX cycles

<a id="b223"></a>

In the example in [Figure 7.38](net-7-3.md#b222), a user device receives a transmission from the base station at <span style="border-bottom:1px dotted currentColor" data-gap="757-1"><em>t</em><sub>0</sub></span> and starts an activity timer. At <span style="border-bottom:1px dotted currentColor" data-gap="757-2"><em>t</em><sub>1</sub></span>, with the device having neither received any transmissions since <span style="border-bottom:1px dotted currentColor" data-gap="757-3"><em>t</em><sub>0</sub></span> nor having any transmissions to send, the activity timer expires, and the device enters a short DRX sleep cycle. At the end of each short DRX cycle, the device awakens and checks whether the base station is advertising pending transmissions to it, or whether it has transmissions of its own to send. In this example, since there is no activity for this device over several short sleep cycles, the device then enters a long DRX sleep cycle at <span style="border-bottom:1px dotted currentColor" data-gap="757-4"><em>t</em><sub>2</sub></span>. The device again wakes up at the end of each longer sleep cycle to check for incoming or outgoing transmissions. At <span style="border-bottom:1px dotted currentColor" data-gap="757-5"><em>t</em><sub>3</sub></span>, a packet arrives at the base station for transmission to this device and is buffered, since the device is sleeping. At the end of the long sleep cycle ending at <span style="border-bottom:1px dotted currentColor" data-gap="757-6"><em>t</em><sub>4</sub></span>, the device awakens, finds that the base station is advertising a transmission for the device, enters the active state, eventually receives a transmission from the base station at <span style="border-bottom:1px dotted currentColor" data-gap="757-7"><em>t</em><sub>5</sub></span>, and restarts its inactivity timer. In this example, the increase in latency experienced by the arriving packet due to device sleep is equal to $t_4$–$t_3$.

> 校注　本段开头使用 activity timer，末尾使用 inactivity timer。图 7.38 在启动和超时两处均标为 inactivity timer，指同一个计时器。

<a id="b224"></a>

There are additional user device sleep states that are even longer and deeper than the DRX cycles shown in [Figure 7.38](net-7-3.md#b222). After even longer periods of inactivity, a device can enter the Idle state or Inactive state, where it must take additional steps to re-establish its active presence in the RAN before it can send or receive user data. See \[Hailu 2019; Developedia 2021; Sauter 2021\] for more details.

<a id="b225"></a>

### Uncoordinated, wake-and-send in LoRaWAN

<a id="b226"></a>

LoRa (see [Section 7.5.3](net-7-5.md#b24)) \[Sematech 2019a, 2019b; Sinha 2017\] is a low-power, low-bitrate, wireless networking technology for relatively simple IoT devices whose typical task is to report sensor measurement data to a nearby gateway, typically within a few kilometers of the device. The simplest type of LoRa device, known as a Class A device, uses its radio in an uncoordinated, wake-and-send approach to do so. A device with data to send simply wakes up, transmits its data without any coordination with a gateway node (or even knowing that a gateway node is present), optionally waits for downlink data from the gateway node, and then goes back to sleep. Here, device-energy conservation is a first-class consideration, with the device’s usual sleep state only occasionally disturbed by device-initiated wake-up for data transmission.

> 校注　原页引用第 7.5.3 节。本版对 LoRa 的进一步介绍见第 7.6.3 节。

> See also  [Section 7.6.3](net-7-6.md#b38) LoRa and LoRaWAN in IoT networks

<a id="b227"></a>

[Figure 7.39](net-7-3.md#b229) shows LoRa’s wake-and-send behavior. At <span style="border-bottom:1px dotted currentColor" data-gap="758-1"><em>t</em><sub>0</sub></span>, the LoRa IoT device awakes and sends a LoRa frame (e.g., containing a sensor measurement) to the LoRa gateway. The device then looks for messages from the gateway, and receiving none, returns to sleep at <span style="border-bottom:1px dotted currentColor" data-gap="758-2"><em>t</em><sub>1</sub></span>. At <span style="border-bottom:1px dotted currentColor" data-gap="758-3"><em>t</em><sub>2</sub></span>, the gateway has a message to send to the IoT device but must wait until the next device contact (following <span style="border-bottom:1px dotted currentColor" data-gap="758-4"><em>t</em><sub>3</sub></span>) before sending the message. The gateway’s message is received at <span style="border-bottom:1px dotted currentColor" data-gap="758-5"><em>t</em><sub>4</sub></span> and the device returns to sleep at <span style="border-bottom:1px dotted currentColor" data-gap="758-6"><em>t</em><sub>5</sub></span>.

<a id="b229"></a>

![Figure 7.39 · LoRa wake-and-send — The device sends an uplink frame each time it wakes. The gateway sends the waiting downlink control message only after the second wakeup.](../../assets/net/drawings/fig-7-39-en.svg)

<a id="b228"></a>

[Figure 7.39](net-7-3.md#b229): LoRa wake-and-send

<a id="b230"></a>

Like LoRa Class A, Bluetooth Low Energy (BLE) and <span style="border-bottom:1px dotted currentColor" data-gap="758-7">4G</span> LTE Narrowband IoT (NB-IoT) networks also support device-initiated wake-and-send transmission by the IoT device. However, in these cases, the device must first contact the controller node or base station upon waking to first be allocated channel transmission slots in which to send its data. See \[Sauter 2021\] for details.
