# 7.2 The Physical Layer in Wireless Networks

原版第 684–711 页 · [中文](../zh/net-7-2.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-7-2.html)

参校 · 中文第 8 版第 370 页 · 7.2 无线链路和网络特征

<a id="b0"></a>

You may have noticed that our study of networking so far has mostly steered clear of the physical layer. There is only so much material one can cover in a single book and an understanding of a few simple physical-layer characteristics such as bit transmission rate, bit error rate, and propagation delay has been sufficient to understand the material we’ve covered in [Chapters 2](net-2.md) through [6](net-6.md). But this is not so in the case of wireless networks! Thus, in this section and the next, we’ll dive down into the details of the wireless network physical layer. We’ll adopt more of a computer-science perspective than a traditional EE perspective on the wireless channel, offering more of an intuitive description of the physical layer rather than a more precise mathematical description.

<a id="b1"></a>

## 7.2.1 Characteristics of wireless channels

<a id="b2"></a>

At the most basic level, a time-varying electric current in an antenna at one location (the transmitter), creates electromagnetic (radio) waves that propagate through space and create a current in receiving antenna(s) at other location(s). The transmitter will code information into the electromagnetic signal by changing (also known as “modulating”) characteristics of the electromagnetic wave. Given the coding of information in the electromagnetic signal, it’s important that we understand some of these basic characteristics of electromagnetic waves.

<a id="b3"></a>

### Radio Waves: Amplitude, Frequency, and Phase

<a id="b4"></a>

[Figure 7.2](net-7-2.md#b11) shows the electric field component of an electromagnetic wave—a figure you may perhaps recall from an introductory physics course. An electromagnetic wave is characterized by its

<a id="b5"></a>

- <em>amplitude</em>: the height of a wave at a particular point in space and time;

<a id="b6"></a>

- <em>wavelength</em> <span style="border-bottom:1px dotted currentColor" data-gap="685-1">(<em>λ</em>)</span>: the distance between two successive wave peaks in the wave;

<a id="b7"></a>

- <em>cycle time</em>: the time between two successive wave peaks;

<a id="b8"></a>

- <em>frequency</em>: <span style="border-bottom:1px dotted currentColor" data-gap="685-2">1/cycle</span> time, measured in Hertz (Hz). A one-megahertz (MHz) wave, for example, has <span style="border-bottom:1px dotted currentColor" data-gap="685-3">one million cycles per second</span>;

<a id="b9"></a>

- <em>phase</em>: the fraction of a cycle covered up until time $t$. As shown in [Figure 7.2](net-7-2.md#b11), phase is measured from a reference point in time, typically, when the wave’s amplitude is zero and increasing. Phase is also typically expressed in angular units, i.e., from <span style="border-bottom:1px dotted currentColor" data-gap="685-5">0</span> to <span style="border-bottom:1px dotted currentColor" data-gap="685-6">360</span> degrees. Thus, if the phase were equal to <span data-gap="685-7">[…]</span> percent of a cycle, this would correspond to a phase of <span data-gap="685-8">[…]</span> degrees.

<a id="b11"></a>

![Figure 7.2 · Electromagnetic wave: amplitude, wavelength, and phase — Two cycles. The interval between crests represents one wavelength in space or one period in time. Phase is measured from the rising zero crossing.](../../assets/net/drawings/fig-7-2-en.svg)

<a id="b10"></a>

[Figure 7.2](net-7-2.md#b11): Electromagnetic wave: amplitude, wavelength, and phase

<a id="b12"></a>

Electromagnetic waves have a direction and propagate at approximately the speed of light, $3\times 10^8\ \mathrm{m/s}$.

<a id="b13"></a>

### Radio Transmission: Power, Bandwidth

<a id="b14"></a>

Informally, we understand from our everyday experience, that radio signals may be strong or weak, and that they may be clear or filled with static (“noise”). Let’s next formalize these concepts.

<a id="b15"></a>

<strong>Power</strong> is the amount of energy per unit time that a transmitter puts into its emitted electromagnetic waves. We can think of power informally as the signal’s strength. Power is measured in units of watts, typically milliwatts (mW) in wireless networks. Electrical engineers sometimes like to measure power in decibel milliwatts (“dBm”), which is the logarithm of the ratio of the signal’s power (measured in mW) to one mW. But we’ll use the more common linear measure of mW here.

<a id="b16"></a>

The idealized electromagnetic wave in [Figure 7.2](net-7-2.md#b11) has just one frequency. That is, all of the radiated electromagnetic energy is concentrated at one specific frequency. In practice, a transmitter’s power will be spread across more than one frequency. The <strong>power spectral density</strong> function, shown in [Figure 7.3(a)](net-7-2.md#b18), characterizes the amount of power present in the transmitter’s signal as a function of frequency. A power spectral density function is typically centered around a so-called <strong>carrier frequency</strong>, as shown in [Figure 7.3(a)](net-7-2.md#b18). The carrier frequency in the example of [Figure 7.3(a)](net-7-2.md#b18) is <span style="border-bottom:1px dotted currentColor" data-gap="686-2">1 GHz</span>.

<a id="b18"></a>

![Figure 7.3 · (a) Signal power spectral density, (b) signal bandwidth (idealized) — The spectrum peaks at 1.00 GHz. The idealized 22 MHz band extends from 2.427 to 2.449 GHz, centered at 2.438 GHz.](../../assets/net/drawings/fig-7-3-en.svg)

<a id="b17"></a>

[Figure 7.3](net-7-2.md#b18): (a) Signal power spectral density, (b) signal bandwidth (idealized)

<a id="b19"></a>

Equipped with the concept of power spectral density, we can now carefully define the notion of a radio signal’s <strong>bandwidth</strong>— a key physical-layer concept in wireless networks. A radio signal’s bandwidth, as its name suggests, is the width (measured in Hz) of the range of frequencies occupied by the signal. The signal in [Figure 7.3(b)](net-7-2.md#b18), has a bandwidth of <span style="border-bottom:1px dotted currentColor" data-gap="687-1">22 </span>MHz, with its power spread evenly between <span style="border-bottom:1px dotted currentColor" data-gap="687-2">2.427</span> and <span style="border-bottom:1px dotted currentColor" data-gap="687-3">2.449</span> GHz. We’ll see in [Section 7.6](net-7-6.md) that this particular <span style="border-bottom:1px dotted currentColor" data-gap="687-4">22</span>-MHz-wide “channel”—i.e., a radio channel with a <span style="border-bottom:1px dotted currentColor" data-gap="687-5">22 </span>MHz bandwidth—corresponds to channel <span style="border-bottom:1px dotted currentColor" data-gap="687-6">6</span> in a WiFi network.

> 校注　本段指向第 7.6 节。WiFi 的信道划分见第 7.3.2 节图 7.23。图 7.3(b) 展示的是 22 MHz 宽的理想信号，图 7.23(a) 标注的是 20 MHz 信道。

> See also  [Section 7.3.2](net-7-3.md#b46) WiFi frequency bands and channel allocation · [Figure 7.23](net-7-3.md#b63) WiFi channels in the 2.4 GHz and 5 GHz bands

<a id="b20"></a>

It’s important to note that this precise notion of signal “bandwidth” in the wireless physical layer—the width of the frequency band occupied by a radio signal—is <em>very different</em> from the rather informal use of the term “bandwidth” elsewhere in networking to refer to a link’s bit transmission rate or capacity. Students are often understandably confused by this. For starters, note that radio signal bandwidth is measured in Hertz, while a link’s transmission rate is measured in bits per second (bps). As we’ll see, a radio channel’s bandwidth (in Hertz) <em>is</em> related to the rate at which bits can be transmitted across a radio link (in bits per second). In general, the larger the bandwidth, the higher the rate at which bits can be transmitted. For example, a <span style="border-bottom:1px dotted currentColor" data-gap="687-7">20</span>-MHz-wide <span style="border-bottom:1px dotted currentColor" data-gap="687-8">802.11n</span> WiFi channel ([Section 7.3.2](net-7-3.md#b46)) supports a maximum transmission rate of <span data-gap="687-9">[…]</span> Mbps, while a <span style="border-bottom:1px dotted currentColor" data-gap="687-10">40-MHz-wide</span> <span style="border-bottom:1px dotted currentColor" data-gap="687-11">802.11n</span> WiFi channel has a maximum transmission rate of <span data-gap="687-12">[…]</span> Mbps \[Intel 2024\]. But as we will see, the relationship between radio channel bandwidth (measured in Hertz) and link transmission bandwidth (measured in bits per second) is rather complex. We’ll be careful to use the term “bandwidth” in this chapter to mean the width of the frequency band occupied by a radio signal.

<a id="b21"></a>

We know from our everyday experience (e.g., from listening to AM, FM, or satellite radio) that radio signals can sometimes be clear but at other times be filled with noise. The top part of [Figure 7.4](net-7-2.md#b26) shows the original “clean” signal from [Figure 7.2](net-7-2.md#b11), with additional noise signal introduced between the transmitter and receiver (the middle section of [Figure 7.4](net-7-2.md#b26)), and the received signal (the bottom part of [Figure 7.4](net-7-2.md#b26)). Looking at the middle section of the noisy received signal, you can perhaps appreciate the challenge of extracting the original transmitted signal from the received noisy signal. There can be many sources of noise:

<a id="b22"></a>

- <em>Interfering transmitters</em>. Certain radio frequency bands are reserved for “unlicensed” use, meaning that <em>many</em> industrial and consumer devices can transmit radio waves in that band, subject to power restrictions. One of these bands is the <span style="border-bottom:1px dotted currentColor" data-gap="688-1">2.4 GHz</span> band, where baby monitors, garage door openers, and many other home devices can all transmit signals. Even more importantly, many networks—WiFi, Bluetooth and Zigbee (IEEE 802.15.4) networks, for example—use the unlicensed <span style="border-bottom:1px dotted currentColor" data-gap="688-2">2.4 GHz</span> band and do so in an uncoordinated manner. Of course, it’s fine when it’s <em>your</em> WiFi network using this band, but nearby networks owned by <em>others</em> look just like noise to your network! As the saying goes, “One person’s network transmission is another person’s noise.”

> 中文第 8 版第 370 页　（仅供参校）第 8 版以 2.4 GHz 频段为例，说明同频段运行的无绳电话与 802.11b 无线局域网可能相互干扰。

<a id="b23"></a>

- <em>EM radiators</em>. Electric motors and microwaves, particularly older models with less shielding, can emit radio waves.

<a id="b24"></a>

- <em>Thermal and electronic noise</em>. Natural thermal variations and imperfections in electronics at a transmitter or receiver can add noise to the signal.

<a id="b26"></a>

![Figure 7.4 · Original signal, noise, and noisy received signal — A twelve-cycle sinusoid and additive noise. A strong burst near the middle obscures the received signal.](../../assets/net/drawings/fig-7-4-en.svg)

<a id="b25"></a>

[Figure 7.4](net-7-2.md#b26): Original signal, noise, and noisy received signal

<a id="b27"></a>

### Radio Channel: Noise, Signal-to-Noise (SNR) Ratio, and Capacity

<a id="b28"></a>

The ratio of the signal power to noise power is known as the <strong>signal-to-noise ratio (SNR)</strong>. The SNR is typically measured in decibels (dB):

<a id="b29"></a>

$$
\mathrm{SNR}_{\mathrm{dB}}=10\log_{10}\!\left(\frac{P_{\mathrm{signal}}}{P_{\mathrm{noise}}}\right)
$$

<a id="b30"></a>

Note that an SNR value of <span style="border-bottom:1px dotted currentColor" data-gap="689-1">0</span> means that there is an equal amount of signal and noise. For WiFi networks, a minimum acceptable value of SNR in a received signal is around <span data-gap="689-2">[…]</span> \[Meraki 2023\]; the minimum acceptable value for LTE ranges from –<span data-gap="689-3">[…]</span> to <span data-gap="689-4">[…]</span>, depending on the modulation technique used; see [Section 7.2.2](net-7-2.md#b88) \[Rohde and Schwarz 2013\].

<a id="b31"></a>

With the concepts of power, bandwidth and noise in hand, we’re now ready to state one of the most important results in communication theory, Shannon’s capacity theorem. Shannon’s theorem relates <strong>communication channel capacity, C</strong>—the <em>maximum</em> possible rate at which data can be transmitted (measured in bits per second), error-free, over the channel—to the channel’s bandwidth (B), and received signal and noise powers (both measured linearly, e.g., in mW):

<a id="b32"></a>

$$
C=B\log_2\!\left(1+\frac{P_{\mathrm{signal}}}{P_{\mathrm{noise}}}\right)
$$

<a id="b33"></a>

It's important to note that Shannon’s capacity theorem gives an <em>upper</em> bound on channel capacity. It says that no matter how cleverly data is coded and modulated into the wireless signal, the amount of received data will be less than or equal to C, for a given channel bandwidth and SNR. There are also several important practical consequences of Shannon’s capacity theorem:

<a id="b34"></a>

- At a given SNR, maximum channel capacity scales linearly with channel bandwidth. A wider channel bandwidth means the potential to transmit more bits per second.

<a id="b35"></a>

- For the case of a high SNR, there is little additional benefit in expending more effort to increase the SNR, since the maximum capacity will only increase logarithmically, i.e., sublinearly with increasing SNR.

<a id="b36"></a>

### Radio channel properties: path loss, multipath, and hidden terminals

<a id="b37"></a>

A radio signal can change in important ways as it propagates from transmitter to receiver. Most fundamentally, a wave loses strength as it propagates. This weakening of a radio signal as it propagates is referred to as <strong>path loss</strong> or <strong>attenuation</strong>. In the case of an unobstructed line-of-sight path from transmitter to receiver, the ratio of the transmitted power to received power decreases according to an inverse-square law:

> 校注　本句将按距离平方反比减小的量写成了发射功率与接收功率之比。对照本页下文和图 7.5 的面积示意，固定发射功率时，随距离平方反比减小的是接收功率。

<a id="b38"></a>

$$
\frac{P_{\mathrm{received}}}{P_{\mathrm{transmitted}}}\propto\frac{1}{f^2 d^2}
$$

> 校注　英文底本上一句将发射功率写在比值的前面，但图 7.5 和下文说明，随距离增大而减小的是接收功率。译文据此调换顺序。原式缺失，这里只按上下文补出比例关系，无法确定原式的常数和具体写法。

<a id="b39"></a>

where $P_{\mathrm{transmitted}}$ and $P_{\mathrm{received}}$ are the transmitted and received powers, respectively, $f$ is a signal’s frequency, and <span style="border-bottom:1px dotted currentColor" data-gap="690-5"><em>d</em></span> is the distance between the transmitter and receiver.

<a id="b40"></a>

The intuition behind this quadratic path loss is illustrated in [Figure 7.5](net-7-2.md#b42). Since the surface area of a sphere increases as the square of the distance between the center and surface of the sphere, the energy passing through a unit of area at distance <span style="border-bottom:1px dotted currentColor" data-gap="690-6"><em>d</em></span> from the sender is the same amount of energy that passes through area four times larger at distance <span style="border-bottom:1px dotted currentColor" data-gap="690-7">2<em>d</em></span>, and an area nine times larger at distance <span style="border-bottom:1px dotted currentColor" data-gap="690-8">3<em>d</em></span>. The path loss exponent of <span style="border-bottom:1px dotted currentColor" data-gap="690-9">2</span> is for so-called <em>free-space</em> path loss in air. A path loss exponent of around <span data-gap="690-10">[…]</span> is common in an outdoor urban environment, and a path loss exponent of <span data-gap="691-1">[…]</span> or higher is common within buildings—making path loss an even more important concern.

<a id="b42"></a>

![Figure 7.5 · Free space path loss decreases according to the square of the distance between transmitter and receiver — At distances d, 2d, and 3d, the same bundle of rays crosses areas in the ratio 1 : 4 : 9.](../../assets/net/drawings/fig-7-5-en.svg)

<a id="b41"></a>

[Figure 7.5](net-7-2.md#b42): Free space path loss decreases according to the square of the distance between transmitter and receiver

<a id="b43"></a>

The quadratic path loss in both distance and frequency has important ramifications for radio communication: low frequency (e.g., kHz) radio tends to be used for long-distance, low-data-rate radio applications such as radio navigation, while high frequencies (e.g., GHz) tend to be used for relatively shorter distance terrestrial applications including cellular and WiFi networks.

<a id="b44"></a>

The exponential decrease in received power as a function of distance gives rise to the <strong>hidden terminal</strong> problem, a phenomenon that will drive the design of wireless link-layer multiple access protocols such as WiFi’s CSMA/CA protocol ([Section 7.3.1](net-7-3.md#b2)). [Figure 7.6(a)](net-7-2.md#b46) illustrates the case where nodes A and B can “hear” each other, i.e., the received power levels of their signals are above a detection threshold. Similarly, nodes B and C can hear each other. However, because of path loss, nodes A and C <em>cannot</em> hear each other because their received power levels have dropped below the detection threshold. Thus, nodes A and C are “hidden” from each other. One can already appreciate how hidden terminals will impact wireless CSMA protocols—if A and C want to transmit to B they may listen to the channel, not hear each other transmitting (due to path loss), and yet their transmissions to B will interfere with each other at B. [Figure 7.6(b)](net-7-2.md#b46) illustrates another hidden terminal scenario where A’s and B’s signals are physically blocked from each other. And yet in this case as well, their transmissions interfere with each other at B. Clearly, communicating over a wireless channel will be more complicated than communicating over a wired channel!

> 校注　正文写成了 A 与 B 之间受阻。图 7.6(b) 中山体隔开的是 A 与 C，二者都能与 B 通信。这也与图题一致。

<a id="b46"></a>

![Figure 7.6 · Hidden terminals: A and B can hear each other, B and C can hear each other, but A and C cannot hear each other — The received power of A at C and of C at A falls below the detection threshold. In the second example, mountains separate A and C. B can exchange signals with both.](../../assets/net/drawings/fig-7-6-en.svg)

<a id="b45"></a>

[Figure 7.6](net-7-2.md#b46): Hidden terminals: A and B can hear each other, B and C can hear each other, but A and C cannot hear each other

<a id="b47"></a>

The inverse square law also states that the received power decreases exponentially not just in distance, but in frequency as well. This exponential decrease with frequency also has very important consequences in wireless networks. It means, for example, that moving from a fixed-bandwidth channel at <span data-gap="692-1">[…]</span> to a similar channel at <span data-gap="692-2">[…]</span>, will result in <span data-gap="692-3">[…]</span> times less power received at <span data-gap="692-4">[…]</span>! <em>Thus, channels at higher frequencies tend to operate at shorter ranges, while lower frequency channels tend to be used to cover longer distances.</em>

<a id="b48"></a>

[Figure 7.7](net-7-2.md#b50) illustrates another important characteristic of wireless communication: <strong>multipath</strong> signals. In this figure, part of the radio signal transmitted by a sender follows a direct <strong>line-of-sight path</strong> to the receiver, shown conceptually as a received green pulse in [Figure 7.7(a)](net-7-2.md#b50). However, the transmitted signal also reflects off of objects (e.g., buildings) in the environment and arrives at the receiver at slightly later points in time, as the reflected pulses have travelled longer distances from the transmitter to the receiver. These multipath received signals are shown as the red and purple pulses in [Figure 7.7(b)](net-7-2.md#b50). Because of multipath, the reception of a signal that was transmitted at a given instant of time at the sender is spread out over time at the receiver. Clearly, multipath will complicate the receiver’s job of reconstructing the originally transmitted signal.

<a id="b50"></a>

![Figure 7.7 · (a) Line-of-sight (LoS) signal; (b) LoS and reflected signal reception — The direct path reaches the car first. In (b), reflections from a high-rise and a factory produce two later pulses, red then purple.](../../assets/net/drawings/fig-7-7-en.svg)

<a id="b49"></a>

[Figure 7.7](net-7-2.md#b50): (a) Line-of-sight (LoS) signal; (b) LoS and reflected signal reception

<a id="b51"></a>

Multipath also places constraints on the maximum rate at which a transmitter can change its transmitted signal, and consequently constrains the rate at which a transmitter can transmit bits. [Figure 7.8](net-7-2.md#b53) shows two transmitted pulses from the sender. The transmitter must space its signal/pulse transmissions far enough apart so that the LoS signal (the green pulse in [Figure 7.8](net-7-2.md#b53)) and all of its multipath reflections (the red and purple pulses) are received at the receiver <em>before</em> the next LoS signal/pulse is received. If this isn’t done, the two pulses and their reflections will be mixed in time at the receiver. This receiver-dictated minimum amount of time needed between changes in the sender’s signal is referred to as the receiver’s <strong>coherence time</strong>.

<a id="b53"></a>

![Figure 7.8 · Multipath reflections determine coherence time — Each transmitted pulse yields a direct pulse followed by two reflected pulses. The coherence interval spans the first group at the receiver.](../../assets/net/drawings/fig-7-8-en.svg)

<a id="b52"></a>

[Figure 7.8](net-7-2.md#b53): Multipath reflections determine coherence time

<a id="b54"></a>

### Antennas: MIMO

<a id="b55"></a>

The antennas deployed in most of today’s wireless cellular and WiFi base stations and devices aren’t <em>at all</em> like your grandparent’s (or even your parent’s) antennas! Beginning in the early 2000s wireless networks began moving from systems with a single antenna at the transmitter and a single antenna at the receiver, to <strong>multiple-input and multiple-output (MIMO)</strong> antennas that use multiple antennas at both the transmitter and receiver. As we’ll see, these innovative MIMO technologies have allowed radio networks to significantly increase link throughput (the number of bits per second successfully received) between transmitter and receiver. One immediate advantage of having multiple antennas at the receiver should be apparent –$N$ receiver antennas means (to a first approximation) that the total received signal has $N$ times more power. But MIMO systems are about much more than that!

<a id="b56"></a>

MIMO gains its advantages over single-antenna systems by exploiting the multiple paths between sending and receiving antennas in one of two fundamentally different ways:

<a id="b57"></a>

- <strong><em>MIMO spatial diversity.</em></strong> MIMO spatial diversity techniques send <em>redundant</em> streams of information from a transmitter to a receiver, exploiting the fact that radio signals travelling on different physical paths between the one or more transmitting antennas to the one or more receiving antennas will experience different degradations (e.g., multipath effects). This technique is essential in combating the adverse effects of multipath fading, where signal reflections from buildings, trees, and other obstacles cause variations in signal strength. By receiving multiple copies of the signal through different paths, MIMO systems can combine these signals in a way that maximizes signal strength and minimizes error rates. Even though antennas may be separated by only a few centimeters (e.g., on a cell phone), signals received on different paths may indeed experience quite different channel conditions.

<a id="b58"></a>

[Figure 7.9(a)](net-7-2.md#b60) shows the case of a single transmitting antenna and two receiving antennas. Spatial diversity can also be exploited with multiple transmitting antennas, but we’ll focus on the simplest case here; see \[Halperin 2010\] for a readable introduction to the more general case.

<a id="b60"></a>

![Figure 7.9 · Simple MIMO (a) spatial diversity, (b) spatial multiplexing — (a) One transmitting antenna sends x to two receiving antennas. (b) Each receiver observes a sum of the contributions from the two transmitting antennas. In Hᵢⱼ, i indexes the transmitter and j the receiver.](../../assets/net/drawings/fig-7-9-en.svg)

<a id="b59"></a>

[Figure 7.9](net-7-2.md#b60): Simple MIMO (a) spatial <em>diversity</em>, (b) spatial <em>multiplexing</em>

<a id="b61"></a>

Suppose that the transmitter sends an original signal, <span style="border-bottom:1px dotted currentColor" data-gap="695-1"><em>x</em></span>. The upper antenna receives a signal <span style="border-bottom:1px dotted currentColor" data-gap="695-2"><em>y</em><sub>1</sub> = <em>H</em><sub>1,1</sub>(<em>x</em>)</span>, where the <span style="border-bottom:1px dotted currentColor" data-gap="695-3"><em>H</em><sub>1,1</sub></span><em>()</em> function represents how the transmitted signal has been changed (e.g., in amplitude and phase) between the single transmitter antenna and the upper receiver antenna. Similarly, the lower antenna receives a different signal <span style="border-bottom:1px dotted currentColor" data-gap="695-4"><em>y</em><sub>2</sub> = <em>H</em><sub>1,2</sub>(<em>x</em>)</span>. But what should the receiver do with these two different received signals? This is where physical-layer signal-processing techniques come in. Simply “adding” the signals together would essentially just recreate the effects of single-antenna multipath. One might instead choose to select the $y_i$ signal with the largest SNR. Or one might first choose to align the phases of the received signals (which may have been shifted as a result of transmission) and <em>then</em> coherently add the signals together, perhaps weighting the contributions of the two signals by their SNRs. These are but two of the many techniques that can be used to recover the original signal from multiple received signals \[Goldsmith 2005; Tze 2005\].

<a id="b62"></a>

- <strong><em>MIMO spatial multiplexing</em></strong><em>.</em> In the case of MIMO <em>spatial</em> multiplexing, multiple <em>different</em> streams of information are sent in parallel along the different paths from transmitter antennas to receiver antennas. This is illustrated in [Figure 7.9(b)](net-7-2.md#b60), which shows an example where two different streams of information, <span style="border-bottom:1px dotted currentColor" data-gap="696-1"><em>x</em><sub>1</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="696-2"><em>x</em><sub>2</sub></span> are transmitted by two different transmitting antennas. At the receiver, each antenna receives a signal containing <em>both</em> streams of information, with each component stream having experienced different degradations. For example, the received signal at the upper receiver antenna is represented by <span style="border-bottom:1px dotted currentColor" data-gap="696-3"><em>y</em><sub>1</sub> = <em>H</em><sub>1,1</sub>(<em>x</em><sub>1</sub>) + <em>H</em><sub>2,1</sub>(<em>x</em><sub>2</sub>)</span>, where the sum indicates that the signals are combined in the air, that the original signal <span style="border-bottom:1px dotted currentColor" data-gap="696-4"><em>x</em><sub>1</sub></span> has been transformed according to <span style="border-bottom:1px dotted currentColor" data-gap="696-5"><em>H</em><sub>1,1</sub></span><em>()</em> on its way to the upper receiving antenna, and that <span style="border-bottom:1px dotted currentColor" data-gap="696-6"><em>x</em><sub>2</sub></span> has been transformed by <span style="border-bottom:1px dotted currentColor" data-gap="696-7"><em>H</em><sub>2,1</sub></span><em>()</em> on its way to this upper antenna. The signal received at the lower antenna, <span style="border-bottom:1px dotted currentColor" data-gap="696-8"><em>y</em><sub>2</sub>,</span> has an analogous interpretation.

<a id="b63"></a>

The receiver’s task is to determine the original signals <span style="border-bottom:1px dotted currentColor" data-gap="696-9"><em>x</em><sub>1</sub></span>, <span style="border-bottom:1px dotted currentColor" data-gap="696-10"><em>x</em><sub>2</sub></span>, given the received signals, <span style="border-bottom:1px dotted currentColor" data-gap="696-11"><em>y</em><sub>1</sub></span>, <span style="border-bottom:1px dotted currentColor" data-gap="696-12"><em>y</em><sub>2</sub></span>. Of course, $H_{1,1}$<em>()</em> and $H_{2,1}$<em>()</em> are unknown in practice, but they <em>can</em> be estimated if the sender and receiver work together. This, together with the observation that [Figure 7.9(b)](net-7-2.md#b60) has two equations (one for <span style="border-bottom:1px dotted currentColor" data-gap="696-15"><em>y</em><sub>1</sub></span>, one for <span style="border-bottom:1px dotted currentColor" data-gap="696-16"><em>y</em><sub>2</sub></span>) with two unknowns (<span style="border-bottom:1px dotted currentColor" data-gap="696-17"><em>x</em><sub>1</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="696-18"><em>x</em><sub>2</sub></span>), hints at the type of signal processing algorithms that might be used at the receiver to compute the original signals, <span style="border-bottom:1px dotted currentColor" data-gap="696-19"><em>x</em><sub>1</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="696-20"><em>x</em><sub>2</sub></span>. In practice, a sender can also perform coding and modulation that helps the receiver improve its estimates for <span style="border-bottom:1px dotted currentColor" data-gap="696-21"><em>x</em><sub>1</sub></span> and <span style="border-bottom:1px dotted currentColor" data-gap="696-22"><em>x</em><sub>2</sub></span>.

<a id="b64"></a>

The theory and practice of the MIMO signal-processing techniques are well beyond the scope of what we can cover here. Our modest goal here has been to introduce spatial diversity and spatial multiplexing and give a flavor of the types of signal processing that is at the foundation of MIMO systems. The reader is referred to \[Goldsmith 2005; Tze 2005; Halperin 2010\] for more in-depth treatments.

<a id="b65"></a>

### Beam Forming and Directional Antennas

<a id="b66"></a>

<strong>Beamforming</strong> involves directing the transmitted signal towards a specific user or area instead of radiating the signal in all directions. Beamforming with directional antennas enhances signal strength at the receiver, reduces interference, and improves overall wireless communication performance.

<a id="b67"></a>

Beamforming is typically implemented using an array of antennas. By adjusting the phase and amplitude of the signal at each transmitting antenna, the system can create constructive interference in the desired direction and destructive interference in others, forming a “beam” of radio waves. Beamforming can be dynamic, with the system continuously adjusting the beam direction based on the location of the user. This ensures optimal signal quality even as users move. Beamforming has the following benefits:

<a id="b68"></a>

<strong>1. Increased signal strength:</strong> By focusing the signal in a specific direction, beamforming increases the signal strength received by the intended user, leading to higher data rates and more reliable connections.

<a id="b69"></a>

<strong>2. Reduced interference:</strong> Beamforming reduces interference with other users by minimizing signal leakage into undesired directions. This leads to better performance in dense environments with many devices.

<a id="b70"></a>

<strong>3. Improved coverage:</strong> Directional beams can extend the coverage area of wireless networks, providing better connectivity at the edges of the coverage zone.

<a id="b71"></a>

<strong>4. Enhanced capacity:</strong> By enabling more efficient use of the available spectrum, beamforming can increase the overall capacity of the network, supporting more users simultaneously.

<a id="b72"></a>

Beamforming is used widely in WiFi, modern cellular networks, and satellite communications.

<a id="b73"></a>

### Multi-user MIMO (MU-MIMO)

<a id="b74"></a>

Our MIMO discussion above has implicitly focused so far on <strong>Single-user MIMO (SU-MIMO)</strong>—using multiple antennas at the transmitter and/or receiver to transmit to a <em>single</em> device, as shown in [Figure 7.10(a)](net-7-2.md#b76). In practice, the number of antennas in such systems is small, e.g., <span data-gap="698-1">[…]</span> to <span data-gap="698-2">[…]</span> antennas in a WiFi base station.

<a id="b76"></a>

![Figure 7.10 · Beamforming in MU-MIMO — On the left three transmissions reach one phone. On the right the same array steers separate beams toward a building, a moving car and a phone.](../../assets/net/drawings/fig-7-10-en.svg)

<a id="b75"></a>

[Figure 7.10](net-7-2.md#b76): Beamforming in MU-MIMO

<a id="b77"></a>

In cellular networks, MIMO techniques are also used to send from one sender to <em>many</em> receivers <em>simultaneously</em>. This is known as <strong>Multi-user MIMO (MU-MIMO)</strong>, or sometimes as Massive MIMO. MU-MIMO uses different subsets of its antennas to transmit to multiple different devices at the same time, as shown in [Figure 7.10(b)](net-7-2.md#b76). Each subset of antennas, in turn, uses MIMO spatial diversity to transmit multiple signals with the same information to a device. In addition, MU-MIMO often employs beamforming as just described and shown in [Figure 7.10(b)](net-7-2.md#b76). A modern MU-MIMO antenna for a <span style="border-bottom:1px dotted currentColor" data-gap="698-3">5G</span> base station can contain an array of up to <span data-gap="698-4">[…]</span> beamforming transmitter elements, and an equal or similar number of receiving antenna elements \[Ericsson 2024; Samsung 2021\].

<a id="b78"></a>

### Radio Spectrum

<a id="b79"></a>

The radio spectrum is the range of the electromagnetic spectrum from <span data-gap="698-5">[…]</span> Hz to <span data-gap="698-6">[…]</span> THz. The radio spectrum is considered a national asset and thus its use is regulated by individual countries, with some coordination (but no regulation) provided by a United Nations agency known as the International Telecommunication Union (ITU). Typically, a country assigns specific frequency ranges of the radio spectrum for specific uses. A popular poster graphic (“popular” at least among radio geeks!) \[NTIA 2016\] shows the allocation of the US radio spectrum for uses that include maritime and aeronautical radio navigation; terrestrial AM, FM, and television broadcasting; satellite broadcasting; radio location (e.g., GPS); amateur radio; radio astronomy; weather radar, consumer wireless devices, and of course, to the wireless networks covered in [Sections 7.3](net-7-3.md) through [7.6](net-7-6.md).

<a id="b80"></a>

There are two broad classes of spectrum-use types:

<a id="b81"></a>

- <em>Licensed spectrum.</em> As the name would suggest, a government-issued license must be obtained to operate a transmitter in a licensed spectrum band; this includes the spectrum bands used by commercial cellular network providers (see [Table 7.1](net-7-2.md#b84)).

<a id="b82"></a>

In many countries, spectrum is allocated to commercial cellular network providers through spectrum auctions, which have generated tens to hundreds of billions of dollars of licensing fees in India, the UK, and the US. One consequence of commercial purchase of expensive spectrum rights (as well as the costs of tower and land access needed to operate a cellular network) is that cellular commercial services (say unlike WiFi providers) must price their services so that they can cover all of these costs and make a profit. Because of the scarcity and cost of licensed spectrum, new spectrum-sharing methods are being developed to allow non-incumbent devices (i.e., devices not associated with the spectrum licensee) to use the incumbents’ licensed spectrum under specific rules and conditions. As an example, in the US, the 3.5GHz CBRS band (see [Table 7.1](net-7-2.md#b84)) allows cellular base stations (non-incumbents) to transmit if there are no naval radars (incumbents) in the spectrum. Many approaches are being explored, including cognitive radio schemes that dynamically sense and use spectrum not currently in use. See \[Parvini 2023\] for a recent survey.

<a id="b83"></a>

- <em>Unlicensed spectrum.</em> Portions of the spectrum are also available for unlicensed use. This means that institutions and people can purchase and use devices (e.g., garage door openers, baby monitors, microwave ovens, and much more) and wireless networks (notably WiFi networks) that operate in the unlicensed spectrum without obtaining a license. However, these devices must conform with use rules, e.g., limiting their transmission power level. Also, since many uncoordinated devices can transmit in unlicensed spectrum, they can interfere with each other. We’ll see throughout this chapter that wireless networks operating in the unlicensed spectrum take many different approaches to avoid, mitigate, and respond to this interference.

<a id="b84"></a>

Table 7.1: Most common US spectrum bands used by wireless networks (non-exhaustive; non-US frequencies differ slightly)

> 校注　表 7.1 跨第 700、701 页。5 GHz 一行缺少标准名称。按第 723 页表 7.2 的频率列，802.11n、802.11ac、802.11ax 和 802.11be 均可使用这一频段。两表的列举范围不同，未将这份清单抄入空格。续页开头的 at lower speeds 接上一页低频段的说明。末行关于高速率的说明在左括号后截断，原页未给出可读的数值。

<a id="b85"></a>

| Spectrum band (informal name) | Network Type | (L)icensed (U)nlicensed | Comments |
| --- | --- | --- | --- |
| <span style="border-bottom:1px dotted currentColor" data-gap="700-1">2.4 GHz</span> | WiFi, Bluetooth, Zigbee | U | WiFi: <span style="border-bottom:1px dotted currentColor" data-gap="700-2">802.11 b/g/n/ax</span>. See [Section 7.3.2](net-7-3.md#b46). Bluetooth: See [Section 7.6.1](net-7-6.md#b1). |
| <span style="border-bottom:1px dotted currentColor" data-gap="700-3">5 GHz</span> | WiFi | U | <span data-gap="700-4">[…]</span>. See [Section 7.3.2](net-7-3.md#b46). |
| <span style="border-bottom:1px dotted currentColor" data-gap="700-5">6 GHz</span> | WiFi | U | <span style="border-bottom:1px dotted currentColor" data-gap="700-6">802.11</span> ax/be. See [Section 7.3.2](net-7-3.md#b46). |
| <span data-gap="700-7">[…]</span> (various cellular “low-band” frequencies) | cellular | L | <span style="border-bottom:1px dotted currentColor" data-gap="700-8">2G/3G/4G/5G</span>. See [Section 7.2.2](net-7-2.md#b88). Low-band frequences cover longer distances (<span style="border-bottom:1px dotted currentColor" data-gap="700-9">10s</span> of miles), but at lower speeds. |
| (various cellular “mid-band” frequencies) | cellular | L | <span style="border-bottom:1px dotted currentColor" data-gap="701-1">2G/3G/4G/5G</span>. See [Section 7.3.3](net-7-3.md#b98). Midband frequencies are the “sweet spot,” balancing distances <span data-gap="701-2">[…]</span> and transmission rates <span data-gap="701-3">[…]</span>. |
| <span style="border-bottom:1px dotted currentColor" data-gap="701-4">3.5 GHz</span> Citizens Broadband Radio Service (CBRS) | cellular | L/U | CBRS also known as “Private <span style="border-bottom:1px dotted currentColor" data-gap="701-5">5G</span>”. |
| (various cellular “high-band” frequencies) | cellular | L | <span style="border-bottom:1px dotted currentColor" data-gap="701-6">5G</span>. See Section 7.3.2. High band frequencies, also known as “millimeter wave” frequencies, cover short distances (<span data-gap="701-7">[…]</span> mile), but at high speeds (<span data-gap="701-8">[…]</span> |

<a id="b86"></a>

[Table 7.1](net-7-2.md#b84) presents a non-exhaustive list of the most common spectrum bands used by wireless networks.

<a id="b87"></a>

In this section, we’ve already covered a <em>lot</em> of material about the characteristics of the wireless channel, <em>all</em> of which will serve us well in understanding the higher layers of wireless networks. But before we leave the physical layer, we need to cover one more foundational physical-layer concept—how bits from the link layer are transformed into symbols and how symbols are then transformed into transmitted waveforms.

<a id="b88"></a>

## 7.2.2 Coding and Modulation: from bits to symbols to waveforms

<a id="b89"></a>

In this subsection, we’ll move “up” the stack (while staying in the physical layer) and discuss how a wireless transmitter groups the bits that are to be transmitted into “symbols,” which are then encoded into waveforms that are then transmitted over the wireless channel. At the receiver, symbols are then extracted from the received waveform and translated back into bits.

<a id="b90"></a>

[Figure 7.11](net-7-2.md#b92) shows the major steps in physical-layer transmission and reception. Data bits are presented to the physical layer at the transmitter from the link layer above. These bits are then processed into electromagnetic waveforms that propagate over the channel to the receiver, where they are transformed back into bits that are then passed from the physical layer to the link layer. Ideally, these bits also pass through this processing and transmission pipeline as fast as possible.

<a id="b92"></a>

![Figure 7.11 · Major steps in physical-layer transmission and reception — Original data bits pass through coding, modulation and RF transmission. After the noisy channel, RF reception, demodulation and decoding recover the data bits. Dashed lines convey channel information back to the transmitter.](../../assets/net/drawings/fig-7-11-en.svg)

<a id="b91"></a>

[Figure 7.11](net-7-2.md#b92): Major steps in physical-layer transmission and reception

<a id="b93"></a>

### Physical-layer coding

<a id="b94"></a>

In the first step (“coding”) the original data bits from the link layer may be expanded, e.g., in the simplest case, redundant copies of the original bits can be added to the original set of bits to protect against the corruption of some of the transmitted bits by channel noise. It is important to note that bits added here in the physical layer are in addition to checksum or CRC bits that have been added at the link layer, and that we studied in [Chapter 6](net-6.md). If a link-layer frame contains checksum or CRC bits, these bits are treated in the physical layer exactly the same as any other bits in the link-layer frame, and so may themselves be protected by added physical-layer bits!

<a id="b95"></a>

The transmitted bits might also be reordered, e.g., spreading redundant bits among the transmitted bits, so that a burst of noise does not cause all copies of a bit to be affected. The receiver then reverses the encoding steps to recover the original bitstream. For example, eight original data bits

<a id="b96"></a>

$$
b_1\,b_2\,b_3\,b_4\,b_5\,b_6\,b_7\,b_8
$$

<a id="b97"></a>

might be expanded (where $b_i'$ denotes a copy of the $i\mathrm{th}$ bit) to <span style="border-bottom:1px dotted currentColor" data-gap="703-4">16 bits</span>:

<a id="b98"></a>

$$
b_1\,b_1'\;b_2\,b_2'\;b_3\,b_3'\;b_4\,b_4'\;b_5\,b_5'\;b_6\,b_6'\;b_7\,b_7'\;b_8\,b_8'
$$

<a id="b99"></a>

and then shuffled to produce:

<a id="b100"></a>

<span data-gap="703-6">[…]</span>

<a id="b101"></a>

If, for example, three bits in a row experience a burst of interference when transmitted (where <span data-gap="703-7">[…]</span> denotes a bit that the receiver is not able to extract from the received signal):

<a id="b102"></a>

<span data-gap="703-8">[…]</span>

<a id="b103"></a>

then after the receiver unshuffles the received bits to obtain:

<a id="b104"></a>

<span data-gap="704-1">[…]</span>

<a id="b105"></a>

there are still enough received bits for the receiver to recover the original eight data bits, even in the presence of a burst error. There are much more sophisticated coding techniques that offer more efficient techniques than the simple redundancy code illustrated above, and indeed entire courses are taught on this topic; see \[Goldsmith 2005\].

> 校注　第 703 至 704 页缺少打乱次序后的比特串、接收结果和复原次序后的比特串。要从这个例子中的突发差错恢复数据，每个原始比特及其副本中至少要有一个接收成功。满足这个条件的排列有多种，无法据此确定原例的排列及出错位置。

<a id="b106"></a>

Lastly, we note that the dashed arrows at the top of [Figure 7.11](net-7-2.md#b92) from the receiver to the transmitter represent receiver feedback that is used by the transmitter to choose a modulation technique that is best suited to the current (yet changing) wireless channel conditions—a topic we’ll consider shortly at the end of this section.

<a id="b107"></a>

### Modulation: amplitude, frequency, and phase

<a id="b108"></a>

<strong>Modulation</strong> lies at the heart of the wireless transmitter’s physical layer. Modulation takes coded bits from the coding module shown in [Figure 7.11](net-7-2.md#b92) and creates waveforms that encode these bits.

<a id="b109"></a>

As shown in [Figure 7.12](net-7-2.md#b111), there are three common approaches for encoding information into a radio signal, sometimes referred to as a carrier signal. Each approach encodes information by changing or “<strong>modulating</strong>” one of the three fundamental radio-wave characteristics discussed in [Section 7.2.1](net-7-2.md#b1): the signal’s amplitude, frequency, or phase.

<a id="b111"></a>

![Figure 7.12 · Amplitude, frequency and phase modulation — The same bits 0 0 1 0 1 1 modulate the amplitude, frequency and phase of the carrier. Red denotes 0 and blue denotes 1.](../../assets/net/drawings/fig-7-12-en.svg)

<a id="b110"></a>

[Figure 7.12](net-7-2.md#b111): Amplitude, frequency, and phase modulation

<a id="b112"></a>

- <strong><em>Amplitude Modulation</em></strong><em>.</em> In amplitude modulation, also known as amplitude shift keying <strong>(ASK)</strong>, bit values are encoded into the carrier signal by changing the signal’s <strong><em>amplitude</em></strong> among several discrete values. The “amplitude modulation” timeline in [Figure 7.12](net-7-2.md#b111) shows how the <span style="border-bottom:1px dotted currentColor" data-gap="705-1">0-</span> and <span style="border-bottom:1px dotted currentColor" data-gap="705-2">1-bit</span> values at the top of the figure that are to be transmitted during different intervals of time are encoded by setting the carrier signal’s amplitude to <span style="border-bottom:1px dotted currentColor" data-gap="705-3">0</span> or <span style="border-bottom:1px dotted currentColor" data-gap="705-4">1</span>, respectively.

<a id="b113"></a>

- <strong><em>Frequency Modulation</em></strong><em>.</em> In frequency modulation, also known as frequency shift keying <strong>(FSK)</strong>, bit values are encoded into the carrier signal by changing the carrier signal’s <em>frequency</em> during different time intervals. The “frequency modulation” timeline in [Figure 7.12](net-7-2.md#b111) shows how the signal’s frequency is set to one of two frequencies to encode a <span style="border-bottom:1px dotted currentColor" data-gap="705-5">0-</span> or a <span style="border-bottom:1px dotted currentColor" data-gap="705-6">1-bit</span> value.

<a id="b114"></a>

- <strong><em>Phase Modulation</em></strong><em>.</em> In phase modulation, also known as phase shift keying (<strong>PSK</strong>), bit values are encoded into the carrier signal by changing the phase of the carrier signal during different time intervals. In the “phase modulation” timeline in [Figure 7.12](net-7-2.md#b111), the red signal has a zero-and-increasing value at the start of a time interval; this phase encodes a <span style="border-bottom:1px dotted currentColor" data-gap="705-7">0-bit</span> value in this example. The blue curve is <span style="border-bottom:1px dotted currentColor" data-gap="705-8">180</span> degrees out of phase from the red curve; it has a zero-and-decreasing value at the start of a time interval and encodes a <span style="border-bottom:1px dotted currentColor" data-gap="705-9">1-bit</span> value.

<a id="b115"></a>

In these examples, we see that the receiver can determine whether a bit value of <span style="border-bottom:1px dotted currentColor" data-gap="705-10">0</span> or <span style="border-bottom:1px dotted currentColor" data-gap="705-11">1</span> is encoded into the transmitter’s analog radio signal simply by measuring the amplitude, frequency, or phase of the radio signal. Note the ability to detect <span data-gap="705-12">[…]</span>

<a id="b116"></a>

### Quadrature Phase Shift Keying (QPSK)

<a id="b117"></a>

Our example in [Figure 7.12](net-7-2.md#b111) shows two values of amplitude, frequency or phase being used to encode a single bit value. But why stop at two values? Why not use <em>more</em> than two values of amplitude, phase, or frequency to encode <em>more</em> than just two values? And why not modulate the amplitude, phase or frequency values at the <em>same</em> time to encode even <em>more</em> information? The answers to these questions lie at the heart of modern, physical-layer modulation techniques standardized for <span style="border-bottom:1px dotted currentColor" data-gap="706-1">4G/5G</span>, WiFi, Bluetooth, and other wireless networks.

<a id="b118"></a>

Thus, let’s next consider grouping the serial bits exiting the coding module in [Figure 7.11](net-7-2.md#b92) pairwise, <em>two</em> bits at a time: if the two serial bits values are a <span style="border-bottom:1px dotted currentColor" data-gap="706-2">0</span> followed by another <span style="border-bottom:1px dotted currentColor" data-gap="706-3">0,</span> they will be grouped together and become the single <strong>symbol</strong> <span style="border-bottom:1px dotted currentColor" data-gap="706-4">“00”</span>; if two serial bits values are a <span style="border-bottom:1px dotted currentColor" data-gap="706-5">0</span> followed by a <span style="border-bottom:1px dotted currentColor" data-gap="706-6">1</span>, they will be grouped together and become a different symbol, <span style="border-bottom:1px dotted currentColor" data-gap="706-7">“01”</span>; if two serial bits values are a <span style="border-bottom:1px dotted currentColor" data-gap="706-8">1</span> followed by a <span style="border-bottom:1px dotted currentColor" data-gap="706-9">0</span>, they will be grouped together and become the symbol, <span style="border-bottom:1px dotted currentColor" data-gap="706-10">“10”</span>; and two serial bits values of a <span style="border-bottom:1px dotted currentColor" data-gap="706-11">1</span> followed by a <span style="border-bottom:1px dotted currentColor" data-gap="706-12">1</span>, they will be grouped together and become the symbol, <span style="border-bottom:1px dotted currentColor" data-gap="706-13">“11”</span>. The transmitter’s job of transmitting a stream of bits is now transformed into the job of transmitting symbols. Since there are four symbol values <span style="border-bottom:1px dotted currentColor" data-gap="706-14">(“00”, “01”, “10”, and “11”)</span> that can be transmitted, four different values of phase shift will do nicely to represent these four symbol values. This approach of using four phase values to encode four different symbols (which represent four different pairs of two-bit values) is known as <strong>Quadrature Phase Shift Keying (QPSK)</strong>, illustrated in [Figure 7.13](net-7-2.md#b120).

<a id="b120"></a>

![Figure 7.13 · Quadrature phase shift keying (QPSK) — Four equal-amplitude waveforms encode 00, 01, 10 and 11. The transmitted sequence is 00, 01, 10, 01, 11, 11.](../../assets/net/drawings/fig-7-13-en.svg)

<a id="b119"></a>

[Figure 7.13](net-7-2.md#b120): Quadrature Phase Shift Keying (QPSK)

<a id="b121"></a>

Notice that in QPSK, all signals have the same amplitude but have phase values separated by <span style="border-bottom:1px dotted currentColor" data-gap="707-1">90</span> degrees: of <span style="border-bottom:1px dotted currentColor" data-gap="707-2">45°</span> (red), <span style="border-bottom:1px dotted currentColor" data-gap="707-3">135°</span> (green), <span style="border-bottom:1px dotted currentColor" data-gap="707-4">225°</span> (blue), and <span style="border-bottom:1px dotted currentColor" data-gap="707-5">315°</span> (purple). The receiver need only measure the signal’s phase to determine which of the four symbols is being transmitted. Note also that the rate at which symbols are processed is only half of the bit rate, leaving more time for symbol signal processing than bit-by-bit signal-processing. A fun interactive Web site where you can learn about and play with QPSK signals is https://www.geogebra.org/m/enkymjtg

<a id="b122"></a>

The four symbols in QPSK can be succinctly characterized in a diagram known as a <strong>constellation diagram</strong>. A point in a constellation diagram depicts the symbol’s phase (measured in degrees counterclockwise from the east, i.e., <span style="border-bottom:1px dotted currentColor" data-gap="707-6">3:00</span>, position) and amplitude (measured in distance from the origin). The four QPSK symbols are represented as red dots in [Figure 7.14](net-7-2.md#b124). For example, the symbol in the northeast quadrant has a phase of <span style="border-bottom:1px dotted currentColor" data-gap="707-7">45</span> degrees. As we’d expect, the four QPSK symbols shown in [Figure 7.14](net-7-2.md#b124) have the same phases of <span style="border-bottom:1px dotted currentColor" data-gap="707-8">45°</span>, <span style="border-bottom:1px dotted currentColor" data-gap="707-9">135°</span>, <span style="border-bottom:1px dotted currentColor" data-gap="707-10">225°</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="707-11">315°</span> and all have the same amplitude.

<a id="b124"></a>

![Figure 7.14 · QPSK constellation — The four equal-amplitude symbols have phases of 45°, 135°, 225° and 315°, measured counterclockwise from the positive horizontal axis.](../../assets/net/drawings/fig-7-14-en.svg)

<a id="b123"></a>

[Figure 7.14](net-7-2.md#b124): QPSK constellation diagram—four symbols represented by four signal waveforms that have four different phases and identical amplitudes

<a id="b125"></a>

### Quadrature Amplitude Modulation (QAM)

<a id="b126"></a>

In QPSK, only the signal’s phase is modulated. In <strong>quadrature amplitude modulation (QAM)</strong>, a signal’s phase <em>and</em> its amplitude are both modulated. QAM is nicely illustrated using constellation diagrams. [Figure 7.15](net-7-2.md#b128) shows the constellation diagrams for <span style="border-bottom:1px dotted currentColor" data-gap="708-1">4-QAM</span>, <span style="border-bottom:1px dotted currentColor" data-gap="708-2">16-QAM</span> and <span style="border-bottom:1px dotted currentColor" data-gap="708-3">64-QAM</span>. The number preceding “-QAM” refers to the number of symbols in this version of QAM. <span style="border-bottom:1px dotted currentColor" data-gap="708-4">4-QAM</span> is essentially the same as QPSK and has <span style="border-bottom:1px dotted currentColor" data-gap="708-5">4</span> symbols. [Figure 7.15](net-7-2.md#b128) also shows the bit values encoded by a symbol—<span style="border-bottom:1px dotted currentColor" data-gap="708-6">2 bits</span> for <span style="border-bottom:1px dotted currentColor" data-gap="708-7">4-QAM</span>, <span style="border-bottom:1px dotted currentColor" data-gap="708-8">4 bits</span> for <span style="border-bottom:1px dotted currentColor" data-gap="708-9">16-QAM</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="708-10">6 bits</span> for <span style="border-bottom:1px dotted currentColor" data-gap="708-11">64-QAM</span>. <span style="border-bottom:1px dotted currentColor" data-gap="708-12">16-QAM</span>, <span style="border-bottom:1px dotted currentColor" data-gap="708-13">64-QAM</span> and <span style="border-bottom:1px dotted currentColor" data-gap="708-14">256-QAM</span> are used in <span style="border-bottom:1px dotted currentColor" data-gap="708-15">4G/5G</span> and WiFi networks, with higher order QAMs <span style="border-bottom:1px dotted currentColor" data-gap="708-16">(1024-QAM)</span> appearing in the <span style="border-bottom:1px dotted currentColor" data-gap="708-17">WiFi 6</span> and <span style="border-bottom:1px dotted currentColor" data-gap="708-18">WiFi 7</span> standards.

<a id="b128"></a>

![Figure 7.15 · WiFi bit encodings for 4-QAM, 16-QAM and 64-QAM — Red points represent symbols. Bit labels appear above each point and the axes cross at the center of each constellation.](../../assets/net/drawings/fig-7-15-en.svg)

> 校注　图 7.15 的 64-QAM 星座图中，第五列八个标签在原图里都只有 5 位。按图中的格雷码顺序，前一组应为 110，图中保留原标注 10。

<a id="b127"></a>

[Figure 7.15](net-7-2.md#b128): Bit encodings for 4-QAM, 16-QAM, 64-QAM, constellations (for WiFi)

<a id="b129"></a>

A constellation diagram can also provide us with additional insight about how noise gives rise to bit (or more accurately, symbol) errors. Consider the <span style="border-bottom:1px dotted currentColor" data-gap="708-19">16-QAM</span> constellation in [Figure 7.16](net-7-2.md#b131) and suppose a sender transmits the <span style="border-bottom:1px dotted currentColor" data-gap="708-20">“1111”</span> symbol shown in solid red. As a result of changing electromagnetic and measurement noise at the receiver, a <span style="border-bottom:1px dotted currentColor" data-gap="709-1">“1111”</span> signal’s amplitude and phase will be received differently each time that signal is transmitted. The yellow-shaded dots in [Figure 7.16](net-7-2.md#b131) represent possible instances of measured amplitude and phase at the receiver. Most of the yellow-shaded dots, corresponding to measured amplitude and phase values, are closer to the amplitude and phase of the <span style="border-bottom:1px dotted currentColor" data-gap="709-2">“1111”</span> symbol than any other constellation symbol. In these cases, the receiver would correctly infer that the originally transmitted symbol was <span style="border-bottom:1px dotted currentColor" data-gap="709-3">“1111”</span>. However, note that there is one received signal that is closer to the <span style="border-bottom:1px dotted currentColor" data-gap="709-4">“1011”</span> symbol than the “1111” symbol; in this case, the receiver would incorrectly infer that the <span style="border-bottom:1px dotted currentColor" data-gap="709-5">“1011”</span> symbol had been sent, when in fact the <span style="border-bottom:1px dotted currentColor" data-gap="709-6">“1111”</span> symbol was transmitted, resulting in an incorrect symbol reception.

<a id="b131"></a>

![Figure 7.16 · Transmitted and received 16-QAM signals — The red point represents transmitted symbol 1111. The rightmost yellow received sample is closer to 1011.](../../assets/net/drawings/fig-7-16-en.svg)

<a id="b130"></a>

[Figure 7.16](net-7-2.md#b131): Transmitted versus received 16-QAM-modulated signals

<a id="b132"></a>

### Adaptive Modulation

<a id="b133"></a>

[Figures 7.15](net-7-2.md#b128) and [7.16](net-7-2.md#b131) also suggest that as the constellation diagram becomes more densely packed at higher order QAMs, the effects of noise and receiver measurement error will become more pronounced. This results in higher symbol-error rates, and hence bit-error rates. While higher transmission rates might seem to <em>always</em> be desirable and thus using a higher-order QAM might also always seem like a good idea, this won’t be true if the error rate is too high! This observation offers a valuable <em>insight for physical-layer wireless communication—that it will be important for the transmitter and receiver to choose a modulation technique that is matched to the channel conditions</em>.

<a id="b134"></a>

[Figure 7.17](net-7-2.md#b136) illustrates this insight. Suppose the goal is to keep the <strong>bit error rate</strong> (BER) below <span data-gap="710-1">[…]</span>. At the same time, of course, we’d like to achieve the highest bit rate possible subject to this constraint. [Figure 7.17](net-7-2.md#b136) indicates that if the signal-to-noise ratio (SNR, measured in dB) is less than <span data-gap="710-2">[…]</span>, then <span style="border-bottom:1px dotted currentColor" data-gap="710-3">4-QAM</span> should be used. On the other hand, if the SNR is between <span data-gap="710-4">[…]</span> and <span data-gap="710-5">[…]</span>, then <span style="border-bottom:1px dotted currentColor" data-gap="710-6">16-QAM</span> can be used, with a correspondingly higher bit rate. And if the SNR is higher than <span data-gap="710-7">[…]</span>, then <span style="border-bottom:1px dotted currentColor" data-gap="710-8">64-QAM</span> can be used. As the SNR varies over time, the modulation technique used by the transmitter and receiver can be changed dynamically to realize the highest throughput possible at a given time, given the BER constraint. Of course, this will require that the sender and receiver coordinate to measure and report BER and SNR, and to coordinate changes in modulation technique. We’ll see how this is done when we study the 4G/5G wireless networks.

> 校注　读图 7.17 时，可在目标 BER 处画一条水平线。它与 16-QAM、64-QAM 曲线交点的横坐标，分别给出可改用这两种调制方式的 SNR 门限。原页缺少目标 BER，图中也没有标出这条水平线，因此两个门限都无法唯一确定。

> 中文第 8 版第 371 页　（仅供参校）第 8 版图 7-3 比较 BPSK、QAM16 和 QAM256，本版图 7.17 比较 4-QAM、16-QAM 和 64-QAM，不能据旧图推定本版的信噪比阈值。

<a id="b136"></a>

![Figure 7.17 · SNR and bit error rate for 4-QAM, 16-QAM and 64-QAM — SNR in dB is shown horizontally, with bit error rate on a logarithmic vertical axis. Blue solid, red dotted and green dashed curves indicate 4-QAM, 16-QAM and 64-QAM.](../../assets/net/drawings/fig-7-17-en.svg)

<a id="b135"></a>

[Figure 7.17](net-7-2.md#b136): SNR versus BER for 4-QAM, 16-QAM, and 64-QAM

<a id="b137"></a>

This concludes our discussion of the wireless physical layer. We’ve covered a <em>lot</em> of ground! Indeed, as we noted at the outset of this section, wireless networking is an example where the functions of the lower layers cannot be easily abstracted away with a few easy-to-understand concepts. If you’re a computer scientist, the wireless physical layer may be quite new ground for you. Nonetheless, the physical-layer concepts we have learned in this section will provide a great foundation for a deeper and broader understanding of wireless networks.
