# 7.6 Bluetooth, satellite and IoT wireless networks

原版第 784–796 页 · [中文](../zh/net-7-6.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-7-6.html)

参校 · 中文第 8 版第 387 页 · 7.3.6 蓝牙

<a id="b0"></a>

In the past three sections, we’ve focused primarily on WiFi and <span style="border-bottom:1px dotted currentColor" data-gap="784-1">5G</span> networks. But these are not the only types of widely deployed wireless networks! In this section, we’ll thus briefly cover three additional types of wireless networks—Bluetooth, satellite, and IoT wireless networks. As we’ll see, because these networks provide more specialized services than WiFi and <span style="border-bottom:1px dotted currentColor" data-gap="784-2">5G</span> networks, they have interestingly different architectures and protocols.

<a id="b1"></a>

## 7.6.1 Bluetooth networks

<a id="b2"></a>

Bluetooth networks have quickly become part of everyday life. You may have used a Bluetooth network as a cable-replacement technology to interconnect a computer with a wireless keyboard, mouse, or other peripheral device. Or perhaps you’ve used a Bluetooth network to connect wireless earbuds, speaker, watch, or health monitoring band to a smartphone or to connect a smartphone to a car’s audio system. In all of these cases, Bluetooth operates over short ranges (tens of meters or less), at low power, and at low cost. For this reason, Bluetooth networks are sometimes referred to as <strong>wireless personal area networks (WPANs)</strong> or, because of their limited range, <strong>piconets</strong>.

<a id="b3"></a>

Although Bluetooth networks are small and relatively simple by design, they’re packed with many of the link-level networking techniques that we’ve studied earlier, including time division and frequency division multiplexing ([Section 6.3.1](net-6-3.md#b19)), randomized backoff ([Section 6.3.2](net-6-3.md#b26)), polling ([Section 6.3.3](net-6-3.md#b83)), error detection and correction ([Section 6.2](net-6-2.md)), and reliable data transfer and flow control ([Chapter 3](net-3.md)). And that’s just considering Bluetooth’s link layer!

<a id="b4"></a>

Bluetooth networks operate in the unlicensed <span style="border-bottom:1px dotted currentColor" data-gap="785-1">2.4 GHz</span> Industrial, Scientific, and Medical (ISM) radio band along with other home appliances such as microwaves, garage door openers, and cordless phones. As a result, Bluetooth networks are designed explicitly with noise and interference in mind. The Bluetooth wireless channel is operated in a combined TDM and FDM manner, with <span style="border-bottom:1px dotted currentColor" data-gap="785-2">79</span> frequency channels and <span style="border-bottom:1px dotted currentColor" data-gap="785-3">625</span> microsecond time slots on each channel. During each time slot, a sender transmits on one of the <span style="border-bottom:1px dotted currentColor" data-gap="785-4">79</span> channels. The sender then changes the channel (frequency) used in a pre-determined manner from one slot to the next, as shown in [Figure 7.46](net-7-6.md#b6).

> 中文第 8 版第 387 页　（仅供参校）第 8 版第 7.3.6 节将蓝牙所用的免许可 ISM 频段写为 2.4 GHz，例中有 79 条信道，每个时隙为 625 μs。

<a id="b6"></a>

![Figure 7.46 · Bluetooth frequency hopping — Two networks occupy one channel per slot. Each slot lasts 625 μs. The middle channels are omitted.](../../assets/net/drawings/fig-7-46-en.svg)

> 校注　原图的时间单位误印为 μsed。此处按本节正文和第 8 版第 7.3.6 节标为 625 μs。

<a id="b5"></a>

[Figure 7.46](net-7-6.md#b6): Bluetooth frequency hopping over time

<a id="b7"></a>

This form of channel hopping, known as <strong>frequency-hopping spread spectrum (FHSS)</strong>, is used so that interference from another device operating at a given frequency in the ISM band will only interfere with Bluetooth communications in a small number of slots. Additionally, slots with significant interference, as manifested in a low signal-to-noise ratio, can be adaptively removed from the hopping pattern. Multiple Bluetooth networks can co-exist in the same physical space as long as they use different frequency hopping patterns. Bluetooth data rates can reach up to <span data-gap="785-5">[…]</span> to <span style="border-bottom:1px dotted currentColor" data-gap="785-6">3 Mbps</span>.

> 中文第 8 版第 387 页　（仅供参校）第 8 版此处仅给出最高 3 Mbps，本版列出两个速率值，不能据旧版单一数值确定本版范围。

<a id="b8"></a>

Bluetooth networks are <strong>ad hoc networks</strong>, as no network infrastructure (i.e., base station) is needed. In most usage cases, Bluetooth communication is between only two devices, e.g., between wireless earphones and a smartphone. But the Bluetooth standard also allows for devices to organize themselves into networks, and so a multiple access protocol is required. Bluetooth devices organize themselves into a piconet of up to eight active devices, as shown in [Figure 7.47](net-7-6.md#b10). One of these devices is designated as the centralized controller, with the remaining devices acting as clients in a “peripheral” role. The centralized controller node truly rules the piconet—its clock determines time in the piconet (e.g., determines TDM slot boundaries), it determines the slot-to-slot frequency hopping sequence, it controls entry of client devices into the piconet, it controls the power (<span style="border-bottom:1px dotted currentColor" data-gap="786-1">100 mW,</span> <span style="border-bottom:1px dotted currentColor" data-gap="786-2">2.5 mW</span>, or <span style="border-bottom:1px dotted currentColor" data-gap="786-3">1 mW</span>) at which peripheral devices transmit, and (using polling) it grants transmission privileges to a peripheral device once it has been admitted to the network. In Bluetooth, communication occurs only between the central and peripheral nodes; there is no direct peripheral-to-peripheral communication.

> 中文第 8 版第 388 页　（仅供参校）第 8 版在微微网示例中列出 100 mW、2.5 mW 和 1 mW 三种发射功率，原称「主控设备」的角色在本版称为集中式控制器。

<a id="b10"></a>

![Figure 7.47 · A Bluetooth piconet — One device with a central role (C) and three with peripheral roles (P) are within coverage. A two-ended arrow marks the diameter.](../../assets/net/drawings/fig-7-47-en.svg)

<a id="b9"></a>

[Figure 7.47](net-7-6.md#b10): A Bluetooth piconet

<a id="b11"></a>

Because Bluetooth ad hoc networks must be self-organizing, it’s worth looking into how they bootstrap their network structure. When a centralized controller node wants to form a Bluetooth network, it must first determine which other Bluetooth devices are within range; this is the <strong>neighbor-discovery</strong> problem. The centralized controller does this by broadcasting a series of <span style="border-bottom:1px dotted currentColor" data-gap="786-4">32</span> inquiry messages, each on a different frequency channel, and repeats the transmission sequence up to <span style="border-bottom:1px dotted currentColor" data-gap="786-5">128</span> times. A client device listens on its chosen frequency, hoping to hear one of the centralized controller’s inquiry messages on this frequency. When it hears an inquiry message, it backs off a random amount of time between <span style="border-bottom:1px dotted currentColor" data-gap="787-1">0</span> and <span style="border-bottom:1px dotted currentColor" data-gap="787-2">0.3</span> seconds (to avoid collisions with other responding nodes, reminiscent of WiFi’s and Ethernet’s binary backoff) and then responds to the centralized controller with a message containing its device ID.

> 中文第 8 版第 388 页　（仅供参校）第 8 版的蓝牙邻居发现示例采用 32 条查询报文，发送序列最多重复 128 次，客户响应前随机退避 0 至 0.3 秒。

<a id="b12"></a>

As the Bluetooth centralized controller discovers potential clients within range, it can then invite those clients that it wishes to join its piconet. This second phase is known as Bluetooth paging (not to be confused with paging in <span style="border-bottom:1px dotted currentColor" data-gap="787-3">5G</span> networks) and is reminiscent of <span style="border-bottom:1px dotted currentColor" data-gap="787-4">802.11</span> clients associating with a base station. The centralized controller begins the paging process by again sending <span style="border-bottom:1px dotted currentColor" data-gap="787-5">32</span> identical paging invitation messages, each now addressed to a specific client, but again using different frequencies, since a client doesn’t yet know the frequency-hopping pattern. Once the client replies with an ACK message to the paging invitation message, the centralized controller sends frequency-hopping information, clock synchronization information, and an active member address to the client. It then finally polls the client, now using the frequency-hopping pattern, to ensure that the client is connected into the network.

> 中文第 8 版第 388 页　（仅供参校）第 8 版所述的蓝牙寻呼阶段发送 32 条内容相同、频率不同的邀请报文，目标是特定客户设备。

<a id="b13"></a>

Because Bluetooth was designed for a specific, limited set of services (unlike the Internet and 5G networks), it’s instructive to take a quick look at its protocol stack, shown in [Figure 7.48](net-7-6.md#b15). Perhaps most strikingly, the Bluetooth protocol stack lacks both a network layer and a traditional transport layer! The lack of a network layer is perhaps not surprising, given that Bluetooth networks are generally single-hop with only controller-to-peripheral, or peripheral-to-controller transmissions, and so multi-hop forwarding and routing are not of concern. Multi-hop extensions of the basic Bluetooth mechanisms do exist in the Bluetooth Scatternet and more recently, the Low Energy Mesh specifications, but these have seen extremely limited deployment \[Todtenberg 2019\]. Many of the Internet’s end-to-end transport-layer services—including reliable data transfer, flow control, segmentation, connection-oriented and connection-less services and an API for upper-layer applications—are provided in Bluetooth’s <strong>Logical Link Control and Adaptation Protocol (L2CAP)</strong> layer. L2CAP also provides a service that reserves periodic slots for a connection’s transmissions; this is useful for multimedia applications with known bandwidth requirements and fixed timings.

<a id="b15"></a>

![Figure 7.48 · Bluetooth protocol stack — The central device connects to earbuds and a keyboard through L2CAP, link and physical layers. Red channels carry music and service discovery. Blue channels carry remote keyboard traffic and service discovery.](../../assets/net/drawings/fig-7-48-en.svg)

<a id="b14"></a>

[Figure 7.48](net-7-6.md#b15): Bluetooth protocol stack

<a id="b16"></a>

In our discussion above, we have only touched on Bluetooth wireless networking. More recent versions of Bluetooth have emphasized low-energy and security considerations. For more information about Bluetooth, the interested reader should consult \[Colbach 2017; Todtenberg 2019; Sauter 2021; Bluetooth 2025\].

<a id="b17"></a>

## 7.6.2 Satellite Networks

<a id="b18"></a>

### Location Discovery

<a id="b19"></a>

#### GPS and Wifi Positioning

<a id="b20"></a>

Many of the most useful and important smartphone apps today are location-based mobile apps, including Foursquare, Yelp, Uber, Pokémon Go, and Waze. These software apps all make use of an API that allows them to extract their current geographical position directly from the smartphone. Have you ever wondered how your smartphone obtains its geographical position? Today, it is done by combining two systems: the <strong>Global Positioning System (GPS)</strong> and the <strong>WiFi Positioning System (WPS)</strong>.

<a id="b21"></a>

The GPS, with a constellation of <span style="border-bottom:1px dotted currentColor" data-gap="789-1">30+</span> satellites, broadcasts satellite location and timing information, which in turn is used by each GPS receiver to estimate its geolocation. The United States government created the system, maintains it, and makes it freely accessible to anyone with a GPS receiver. The satellites have very stable atomic clocks that are synchronized with one another and with ground clocks. The satellites also know their locations with great precision. Each GPS satellite continuously broadcasts a radio signal containing its current time and position. If a GPS receiver obtains this information from at least four satellites, it can solve trilateration equations to estimate its position.

<a id="b22"></a>

GPS, however, cannot always provide accurate geolocations if it does not have line-of-sight with at least four GPS satellites or when there is interference from other high-frequency communication systems. This is particularly true in urban environments, where tall buildings frequently block GPS signals. This is where WiFi positioning systems come to the rescue. WiFi positioning systems make use of databases of WiFi access points, which are independently maintained by various Internet companies, including Google, Apple, and Microsoft. Each database contains information about millions of WiFi access points, including each access point’s SSID and an estimate of its geographic location. To understand how a WiFi positioning system makes use of such a database, consider an Android smartphone along with the Google location service. From each nearby access point, the smartphone receives and measures the signal strength of beacon signals (see [Section 7.3.4](net-7-3.md#b159)), which contain the access point’s SSID. The smartphone can therefore continually send messages to the Google location service (in the cloud) that include the SSIDs of nearby access points and the corresponding signal strengths. It will also send its GPS position (obtained via the satellite broadcast signals, as described above) when available. Using the signal-strength information, Google will estimate the distance between the smartphone and each of the WiFi access points. Leveraging these estimated distances, it can then solve trilateration equations to estimate the smartphone’s geolocation. Finally, this WiFi-based estimate is combined with the GPS satellite-based estimate to form an aggregate estimate, which is then sent back to the smartphone and used by the location-based mobile apps.

<a id="b23"></a>

But you may still be wondering how Google (and Apple, Microsoft, and so on) obtain and maintain the database of access points, and in particular, the access point’s geographic location? Recall that for a given access point, every nearby Android smartphone will send to the Google location service the strength of the signal received from the access point as well as the smartphone’s estimated location. Given that thousands of smartphones may be passing by the access point during any single day, Google’s location service will have <em>lots</em> of data at its disposal to use in estimating the access point’s position, again by solving trilateration equations. Thus, the access points help the smartphones determine their locations, and in turn the smartphones help the access points determine their locations!

<a id="b24"></a>

The world of satellite communications has evolved dramatically in the last 10 years. Until 10 years ago, deployed satellite applications primarily used satellites in <strong>geostationary orbit (GEO)</strong>. A geostationary satellite is located roughly <span style="border-bottom:1px dotted currentColor" data-gap="790-1">36,000 km</span> above the earth’s equator and rotates with the Earth so that it remains in the same position in the sky relative to observers on Earth. Geostationary satellites have been in use for more than 60 years, for applications including broadcast TV, sensing (e.g., of the weather, atmospheric or surface sensing), and Internet connectivity in areas not served by the terrestrial Internet \[Hughes 2025\].

<a id="b25"></a>

The past 10 years, however, have seen a tremendous increase in interest in a different class of satellite networks, known as <strong>low earth orbit (LEO)</strong> satellites. While the applications remain the same (in particular sensing and Internet connectivity), <strong>LEO satellites (LEOs)</strong> are generally smaller, less expensive, and positioned much closer to the earth than their GEO counterparts. Located between <span data-gap="791-1">[…]</span> and <span data-gap="791-2">[…]</span> above the surface, LEO satellites thus have much shorter RTTs <span data-gap="791-3">[…]</span> than GEO satellites <span data-gap="791-4">[…]</span>. As of November 2022, only <span data-gap="791-5">[…]</span> active satellites had been launched in all of history. But in just five years (2019–2024) Starlink alone has launched an equivalent number <span data-gap="791-6">[…]</span> of LEO satellites \[space.com 2024\]. Today, well over <span data-gap="791-7">[…]</span> of all satellites launched are LEO satellites. Clearly, there is tremendous recent interest in LEO satellite networks!

<a id="b26"></a>

### LEO satellite network architecture

<a id="b27"></a>

[Figure 7.49](net-7-6.md#b31) shows the principal components of a LEO satellite network:

<a id="b28"></a>

- <em>LEO satellites</em>. At the top of [Figure 7.49](net-7-6.md#b31), we see the network of orbiting LEO satellites, often referred to as a “constellation” of satellites. Starlink reports more than <span data-gap="791-8">[…]</span> satellites in its constellation; in early 2025 there are approximately <span data-gap="791-9">[…]</span> satellites in the Oneweb constellation. Because of their relatively low altitude, LEO satellites are not geostationary but instead are in constant motion with respect to the earth below, travelling at <span data-gap="791-10">[…]</span> with respect to the ground \[Bhattacherjee 2019\]. As we’ll see below, these highly mobile network elements take the whole topic of “network mobility” in a whole new direction!

<a id="b29"></a>

- <em>Satellite links</em>. The coverage area of a satellite’s wireless transmitter/receiver on the earth below is known as its <strong>footprint</strong>. In the downlink direction, a satellite’s transmissions are broadcast in nature, as they are received by all stations within the footprint. In the uplink direction, transmissions from the various ground stations within the satellite’s footprint are unicast to the satellite—a classical multiple access channel! The footprint of a typical LEO satellite is <span data-gap="792-1">[…]</span> in diameter. A ground station will remain in the <strong>footprint</strong> of a satellite link’s beam for only <span data-gap="792-2">[…]</span> minutes or so, until the satellite’s motion takes it out of view of the ground station. You can view the current and changing Starlink and Oneweb constellation footprints (including details for where you are on earth) at https://satellitemap.space/. Satellites may also be directly connected to each <span style="border-bottom:1px dotted currentColor" data-gap="792-5">other via inter-satellite links (ISLs).</span>

<a id="b31"></a>

![Figure 7.49 · Components of a LEO satellite network — Four moving LEO satellites have inter-satellite links. They serve aircraft and ships, ground stations connected to the Internet, mobile user terminals and remote communities. Downlinks are broadcast and uplinks are unicast.](../../assets/net/drawings/fig-7-49-en.svg)

<a id="b30"></a>

[Figure 7.49](net-7-6.md#b31): Components of a LEO satellite network

<a id="b32"></a>

### Mobility

<a id="b33"></a>

With LEO satellites whizzing through the air at <span data-gap="792-3">[…]</span> and with ground stations that may themselves be mobile on trucks, boats or airplanes, LEOS constellations are wireless networks with <em>extreme</em> mobility! In contrast to WiFi and <span style="border-bottom:1px dotted currentColor" data-gap="792-4">5G</span> networks, however, it is the LEO network infrastructure (satellites), not the user device, that is the primary source of “mobility.” Since a ground station remains attached to a satellite for only <span data-gap="793-1">[…]</span> minutes or so, ground-station handover between orbiting satellites is a common and important occurrence, as one satellite moves out-of-range of the ground station, while other satellites remain in-range. Recent measurements suggest that satellite handover is much less well-developed than <span style="border-bottom:1px dotted currentColor" data-gap="793-2">5G</span> handover, with suspected packet loss occurring during handovers \[Kassem 2022\]. Also, unlike <span style="border-bottom:1px dotted currentColor" data-gap="793-3">5G</span> networks, there is no LEO satellite network standardization body that is similar in spirit to the <span style="border-bottom:1px dotted currentColor" data-gap="793-4">3GPP</span> in the cellular network world. As a result, satellite network implementations remain proprietary.

<a id="b34"></a>

### A link in the air or a network in the air?

<a id="b35"></a>

[Figure 7.50](net-7-6.md#b37) shows two possible approaches towards building satellite networks. The “bent pipe” architecture ([Figure 7.50(a)](net-7-6.md#b37)) treats each satellite as a link, with ground stations at each end of each link. An end-to-end path thus consists of a series of single-hop satellite links, with a packet returning to ground from the sky after each hop. [Figure 7.50(b)](net-7-6.md#b37) shows the network-in-the-sky approach, where inter-satellite links (ISLs) directly connect satellites, and a packet may cross multiple hops among satellites before returning to ground. Note that because satellites are non-stationary with respect to the ground and with respect to each other, the ISL links in the network-in-the-sky are dynamically changing, making routing in LEOS networks a challenging problem. For a recent introduction and overview of LEOS networks, see \[Bhattacherjee 2019; Al Homssi 2022; Kassem 2022\].

<a id="b37"></a>

![Figure 7.50 · Satellite links and a satellite network — In (a) every hop passes through a ground station. In (b) the selected route stays between satellites until the final downlink.](../../assets/net/drawings/fig-7-50-en.svg)

<a id="b36"></a>

[Figure 7.50](net-7-6.md#b37): Links in the sky or a network in the sky?

<a id="b38"></a>

## 7.6.3 Internet of Things (IoT) networks

<a id="b39"></a>

The Internet of Things (IoT) \[Manyika 2013\] is about connecting devices, which are often small and energy-constrained, with computation to sense, monitor, report, and control phenomena in the physical world. Myriad IoT applications in multiple areas abound, including but not limited to (i) manufacturing, where physical characteristics such as pressure, vibration, temperature, humidity, switch settings, and gauge levels are monitored, often with actions then taken; (ii) logistics and supply chains, where asset and transport conditions are monitored and tracked; (iii) agriculture and the environment, where rainfall, temperature, wind, humidity, animal tracking/health, and soil conditions are monitored and resources deployed as a result; (iv) smart cities, where the sound, air, water, weather, lighting, traffic, and crowds, are measured and transportation systems and services are monitored, with services activated and deactivated in response; and (v) personal health monitoring and care. Some have characterized IoT’s impact as being so pervasive and so profound as to constitute a fourth industrial revolution, or “Industry <span style="border-bottom:1px dotted currentColor" data-gap="794-1">4.0</span>” \[Schwab 2016\]. With more than three times as many connected IoT devices deployed than PCs, laptops, tablets, and cellphones <em>combined</em> by the end of this decade \[Statista IoT 2025\], IoT is on pace to soon become a <span data-gap="794-2">[…]</span> market \[Schwab 2016\].

<a id="b40"></a>

With so many different applications with so many different requirements, and such a large potential market, it’s not surprising that there are many different competing technologies angling to provide networked services for IoT. Our modest goal here is to provide an overview of these IoT wireless network technologies, several of which we have already learned about earlier in this chapter, and to provide pointers for additional reading.

<a id="b41"></a>

[Figure 7.51](net-7-6.md#b43), adapted from \[Ahmad 2019\], provides a three-faceted characterization of IoT networking technologies, illustrating the extent to which a particular technology emphasizes area coverage, energy consumption, and/or high data rates. Each of the technologies shown in [Figure 7.51](net-7-6.md#b43) emphasizes two of these three characteristics, but none emphasize all three. This suggests that rather than a winner-take-all outcome in IoT networking, we’re likely to see different solutions adopted in practice, depending on the context.

<a id="b43"></a>

![Figure 7.51 · IoT communication technologies and their emphases — The triangular diagram emphasizes lower energy consumption, higher data rate and wider area coverage. Its areas represent short-range, low-power wide-area and traditional cellular technologies.](../../assets/net/drawings/fig-7-51-en.svg)

> 校注　原图标为 LT-M/5G。下文把 Long Term Evolution for Machines 缩写为 LTE-M，图中保留原标注。

<a id="b42"></a>

[Figure 7.51](net-7-6.md#b43): IoT communication technologies and their emphases

<a id="b44"></a>

- <em>Emphasizing low energy and low data rate</em>. <span style="border-bottom:1px dotted currentColor" data-gap="795-1">IEEE 802.11</span>ah, Bluetooth Low Energy (BLE) and Zigbee are three wireless IoT technologies designed for short-range coverage. <span style="border-bottom:1px dotted currentColor" data-gap="795-2">IEEE 802.11</span>ah is a “flavor” of WiFi, inheriting much of WiFi’s architecture, including the BSS structure, the notion of channels, and a stripped-down <span style="border-bottom:1px dotted currentColor" data-gap="795-3">802.11</span> frame format. <span style="border-bottom:1px dotted currentColor" data-gap="795-4">IEEE 802.11</span>ah provides data rates of <span data-gap="795-5">[…]</span> to <span data-gap="795-6">[…]</span>. Operating in the <span style="border-bottom:1px dotted currentColor" data-gap="795-7">900 MHz</span> unlicensed band and with relays, these networks can span up to a kilometer in practice. Bluetooth Low Energy (BLE) \[Sauter 2021\] is a significant expansion of the original Bluetooth standard to support IoT devices. We learned about Bluetooth networks earlier in [Section 7.6.1](net-7-6.md#b1) and in [Section 7.3.6](net-7-3.md#b210) we learned that BLE (like LoRa Class A, and <span style="border-bottom:1px dotted currentColor" data-gap="795-8">4G</span> LTE Narrowband IoT) supports device-initiated wake-and-send transmission by the IoT device. Introduced in the late 1990s, Z<strong>igbee</strong> \[Gomez 2010\] is one of the earliest IoT networking technologies. It is built on the physical and MAC layers of the IEEE 802.15.4 standard for low-rate wireless personal area networks.

<a id="b45"></a>

- <em>Emphasizing low energy and wider area coverage</em>. <strong>LoRaWAN</strong> \[Jouhari 2023\] (Long Range Wide Area Network) is standardized by International Telecommunication Union (ITU). We covered LoRaWAN’s energy saving mechanisms for Class A devices \[Semtech 2019a\] in [Section 7.3.6](net-7-3.md#b210); Class B device operation is covered in \[Semtech 2019b\]. LoRaWAN is a network-wide (as opposed to a link-layer) standard, with servers, gateways, and IoT devices operating with data rate ranging from <span data-gap="796-1">[…]</span> to <span data-gap="796-2">[…]</span> per channel in the <span data-gap="796-3">[…]</span> unlicensed band. LoRaWAN networks span wide areas using a star-of-star network topology, with a LoRaWAN gateway serving as a coordinating central node in each edge-star network. 4G Narrowband Internet of Things (NB-IoT) \[Vaezi 2022\] is a <span style="border-bottom:1px dotted currentColor" data-gap="796-4">3GPP</span> <span style="border-bottom:1px dotted currentColor" data-gap="796-5">4G LTE</span> standard that naturally contains many of the architectural features of the <span style="border-bottom:1px dotted currentColor" data-gap="796-6">4G</span> RAN, including base stations, user devices, downlink OFDM and uplink single-carrier FDMA—all of which we studied earlier in [Section 7.3](net-7-3.md). NB-IoT also supports device-initiated wake-and-send transmission by the IoT device that we encountered in [Section 7.6.1](net-7-6.md#b1). With <span style="border-bottom:1px dotted currentColor" data-gap="796-7">180 kHz</span> channel bandwidths, LTE NB-IoT data rates are limited to approximately <span data-gap="796-8">[…]</span>.

> See also  [Section 7.3.6](net-7-3.md#b210) Device-initiated wake-and-send in NB-IoT

<a id="b46"></a>

- <em>Emphasizing wider area coverage and higher data rates</em>. Long Term Evolution for Machines (LTE-M) is a second, more fully functional <span style="border-bottom:1px dotted currentColor" data-gap="796-9">4G</span> LTE standard aimed at IoT applications. It supports device mobility among base stations and has channel bandwidths that are <span data-gap="796-10">[…]</span> times larger than LTE NB-IoT. The International Telecommunication Union (ITU), which works with the <span style="border-bottom:1px dotted currentColor" data-gap="796-11">3GPP</span> to set the vision for mobile cellular network standards, notes that for <span style="border-bottom:1px dotted currentColor" data-gap="796-12">5G</span>, while “initial standards and launches have mostly focused on enhanced Mobile Broadband, <span style="border-bottom:1px dotted currentColor" data-gap="796-13">5G</span> is expected to increasingly enable new business models and countless new use cases, in particular those of massive Machine Type Communications and Ultra-reliable and Low Latency Communications.” These two latter broad categories of communication applications include IoT. Thus, while <span style="border-bottom:1px dotted currentColor" data-gap="796-14">5G</span> standards and deployments have focused primarily on Mobile Broadband to date, work on supporting IoT within the <span style="border-bottom:1px dotted currentColor" data-gap="796-15">5G</span> standard is well underway \[Vaezi 2022; 3GPP TS 38.300 2024\].
