# 1.2 The Network Edge

原版第 48–63 页 · [中文](../zh/net-1-2.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-1-2.html)

参校 · 中文第 8 版第 25 页 · 1.2 网络边缘

<a id="b0"></a>

In the previous section, we presented a high-level overview of the Internet and networking protocols. We are now going to delve a bit more deeply into the components of the Internet. We begin in this section at the edge of the network and look at the components with which we are most familiar—namely, the computers, smartphones and other devices that we use on a daily basis. In the next section, we’ll move from the network edge to the network core and examine switching and routing in computer networks.

<a id="b1"></a>

Recall from the previous section that in computer networking jargon, the computers and other devices connected to the Internet are often referred to as end systems. They are referred to as end systems because they sit at the edge of the Internet, as shown in [Figure 1.3](net-1-2.md#b3). The Internet’s end systems include desktop computers (e.g., desktop PCs, Macs, and Linux boxes), servers (e.g., Web and e-mail servers), and mobile devices (e.g., laptops, smartphones, and tablets). Furthermore, an increasing number of non-traditional “things” are being attached to the Internet as end systems (see the Case History feature).

<a id="b3"></a>

![Figure 1.3 · End-system interaction — A two-way arrow connects the highlighted mobile computer and a server in the enterprise network.](../../assets/net/drawings/fig-1-3-en.svg)

<a id="b2"></a>

[Figure 1.3](net-1-2.md#b3): End-system interaction

<a id="b4"></a>

End systems are also referred to as <em>hosts</em> because they host (that is, run) application programs such as a Web browser program, a Web server program, an e-mail client program, or an e-mail server program. Throughout this book we will use the terms hosts and end systems interchangeably; that is, $\text{host}=\text{end system}$. Hosts are sometimes further divided into two categories: <strong>clients</strong> and <strong>servers</strong>. Informally, clients tend to be desktops, laptops, smartphones, and so on, whereas servers tend to be more powerful machines that store and distribute Web pages, stream video, relay e-mail, and so on. Today, most of the servers from which we receive search results, e-mail, Web pages, videos and mobile app content reside in large <strong>data centers</strong>. For example, as of late 2024, Google has <span style="border-bottom:1px dotted currentColor" data-gap="49-2">23</span> data centers on four continents, \[Google data centers 2024\] collectively containing several million servers. [Figure 1.3](net-1-2.md#b3) includes two such data centers, and the Case History sidebar describes data centers in more detail.

> 中文第 8 版第 26 页　旧版在这里以“主机 = 端系统”概括两个术语在本书中的关系。

<a id="b5"></a>

### Case History

<a id="b6"></a>

#### Data Centers and Cloud Computing

<a id="b7"></a>

Internet companies such as Google, Microsoft, Amazon, and Alibaba have built massive data centers, each housing tens to hundreds of thousands of hosts. These data centers are not only connected to the Internet, as shown in [Figure 1.1](net-1-1.md#b2), but also internally include complex computer networks that interconnect the datacenter’s hosts. The data centers are the engines behind the Internet applications that we use on a daily basis.

<a id="b8"></a>

Broadly speaking, data centers serve three purposes, which we describe here in the context of Amazon for concreteness. First, they serve Amazon e-commerce pages to users, for example, pages describing products and purchase information. Second, they serve as massively parallel computing infrastructures for Amazon-specific data processing tasks. Third, they provide <strong>cloud computing</strong> to other companies. Indeed, today a major trend in computing is for companies to use a cloud provider such as Amazon to handle essentially <em>all</em> of their IT needs. For example, Airbnb and many other Internet-based companies do not own and manage their own data centers but instead run their entire Web-based services in the Amazon cloud, called Amazon Web Services (AWS).

<a id="b9"></a>

The worker bees in a data center are the hosts. They serve content (e.g., Web pages and videos), store e-mails and documents, and collectively perform massively distributed computations. The hosts in data centers, called blades and resembling pizza boxes, are generally commodity hosts that include CPU, memory, and disk storage. The hosts are stacked in racks, with each rack typically having <span style="border-bottom:1px dotted currentColor" data-gap="50-1">20</span> to <span style="border-bottom:1px dotted currentColor" data-gap="50-2">40</span> blades. The racks are then interconnected using sophisticated and evolving data center network designs. Data center networks are discussed in greater detail in [Chapter 6](net-6.md).

> 中文第 8 版第 27 页　旧版数据中心示例中，每个机架通常容纳 20 至 40 台刀片服务器。

<a id="b10"></a>

## 1.2.1 Access Networks

<a id="b11"></a>

Having considered the applications and end systems at the “edge of the network,” let’s next consider the access network—the network that physically connects an end system to the first router (also known as the “edge router”) on a path from the end system to any other distant end system. [Figure 1.4](net-1-2.md#b13) shows several types of access networks with thick, shaded lines and the settings (home, enterprise, and wide-area mobile wireless) in which they are used.

<a id="b13"></a>

![Figure 1.4 · Access networks — Thick blue lines highlight access in mobile, home and enterprise networks. The local or regional ISP connects to the national or global ISP and the content provider network.](../../assets/net/drawings/fig-1-4-en.svg)

<a id="b12"></a>

[Figure 1.4](net-1-2.md#b13): Access networks

<a id="b14"></a>

### Home Access: DSL, Cable, FTTH, Fixed Wireless, and LEO Satellites

<a id="b15"></a>

As of 2023, more than <span data-gap="51-1">[…]</span> of the households in Europe and the USA have Internet access \[OECD 2024\], although a “digital divide” in access exists around the world and among different demographics \[globaldigitalinclusion 2025\]. Given this widespread use of home access networks let’s begin our overview of access networks by considering how homes connect to the Internet.

<a id="b16"></a>

Today, the three most prevalent types of broadband residential access are <strong>digital subscriber line (DSL)</strong>, <strong>cable</strong>, and <strong>fiber to the home (FTTH)</strong>. A residence typically obtains DSL Internet access from the same local telephone company (telco) that provides its wired local phone access. Thus, when DSL is used, a customer’s telco is also its ISP. As shown in [Figure 1.5](net-1-2.md#b18), each customer’s DSL modem uses the existing telephone line exchange data with a digital subscriber line access multiplexer (DSLAM) located in the telco’s local central office (CO). The home’s DSL modem takes digital data and translates it to high-frequency tones for transmission over telephone wires to the CO; the analog signals from many such houses are translated back into digital format at the DSLAM.

<a id="b18"></a>

![Figure 1.5 · DSL Internet access — A splitter joins the home phone and DSL modem to the existing phone line. At the central office the DSLAM separates Internet traffic from telephone calls.](../../assets/net/drawings/fig-1-5-en.svg)

<a id="b17"></a>

[Figure 1.5](net-1-2.md#b18): DSL Internet access

<a id="b19"></a>

The residential telephone line carries both data and traditional telephone signals simultaneously, which are encoded at different frequencies:

> 中文第 8 版第 27 页　旧版的 DSL 例子将下行数据安排在 50 kHz 至 1 MHz，上行数据在 4 至 50 kHz，双向电话在 0 至 4 kHz。

<a id="b20"></a>

- A high-speed downstream channel, in the <span style="border-bottom:1px dotted currentColor" data-gap="52-1">50 kHz</span> to <span style="border-bottom:1px dotted currentColor" data-gap="52-2">1 MHz</span> band

<a id="b21"></a>

- A medium-speed upstream channel, in the <span style="border-bottom:1px dotted currentColor" data-gap="52-3">4 kHz</span> to <span style="border-bottom:1px dotted currentColor" data-gap="52-4">50 kHz</span> band

<a id="b22"></a>

- An ordinary two-way telephone channel, in the <span style="border-bottom:1px dotted currentColor" data-gap="52-5">0</span> to <span style="border-bottom:1px dotted currentColor" data-gap="52-6">4 kHz</span> band

<a id="b23"></a>

This approach makes the single DSL link appear as if there were three separate links, so that a telephone call and an Internet connection can share the DSL link at the same time. (We’ll describe this technique of frequency-division multiplexing in [Section 1.3.1](net-1-3.md#b3).) On the customer side, a splitter separates the data and telephone signals arriving to the home and forwards the data signal to the DSL modem. On the telco side, in the CO, the DSLAM separates the data and phone signals and sends the data into the Internet. Hundreds or even thousands of households connect to a single DSLAM.

> See also  [Section 1.3.2](net-1-3.md#b23) Frequency-division multiplexing in circuit-switched networks

<a id="b24"></a>

The most recent DSL standard \[ITU DSL 2019\] provide for up to <span data-gap="53-1">[…]</span> downstream over short distances and up to <span data-gap="53-2">[…]</span> upstream transmission rates. Because the downstream and upstream rates are different, the access is said to be asymmetric. The actual downstream and upstream transmission rates achieved may be less than the rates noted above, as the DSL provider may purposefully limit a residential rate when tiered service (different rates, available at different prices) are offered. The maximum rate is also limited by the distance between the home and the CO, the gauge of the twisted-pair line and the degree of electrical interference. Engineers have expressly designed DSL for short distances between the home and the CO; generally, if the residence is not located within <span style="border-bottom:1px dotted currentColor" data-gap="53-3">5</span> to <span style="border-bottom:1px dotted currentColor" data-gap="53-4">10 miles</span> of the CO, the residence must resort to an alternative form of Internet access.

<a id="b25"></a>

While DSL makes use of the telco’s existing local telephone infrastructure, <strong>cable Internet access</strong> makes use of the cable television company’s existing cable television infrastructure. A residence obtains cable Internet access from the same company that provides its cable television. As illustrated in [Figure 1.6](net-1-2.md#b27), fiber optics connect the cable head end to neighborhood-level junctions, from which traditional coaxial cable is then used to reach individual houses and apartments. Each neighborhood junction typically supports <span style="border-bottom:1px dotted currentColor" data-gap="53-5">500</span> to <span style="border-bottom:1px dotted currentColor" data-gap="53-6">5,000</span> homes. Because both fiber and coaxial cable are employed in this system, it is often referred to as hybrid fiber coax (HFC).

<a id="b27"></a>

![Figure 1.6 · A hybrid fiber-coaxial access network — Two fiber nodes each serve hundreds of homes over coaxial cable. Fiber links connect both nodes to the CMTS at the cable head end.](../../assets/net/drawings/fig-1-6-en.svg)

<a id="b26"></a>

[Figure 1.6](net-1-2.md#b27): A hybrid fiber-coaxial access network

<a id="b28"></a>

Cable internet access requires special modems, called cable modems. As with a DSL modem, the cable modem is typically an external device and connects to the home PC through an Ethernet port. (We will discuss Ethernet in great detail in [Chapter 6](net-6.md).) At the cable head end, the cable modem termination system (CMTS) serves a similar function as the DSL network’s DSLAM—turning the analog signal sent from the cable modems in many downstream homes back into digital format. Cable modems divide the HFC network into two channels, a downstream and an upstream channel. As with DSL, access is typically asymmetric, with the downstream channel typically allocated a higher transmission rate than the upstream channel. The DOCSIS <span style="border-bottom:1px dotted currentColor" data-gap="54-1">2.0</span> and <span style="border-bottom:1px dotted currentColor" data-gap="54-2">3.0</span> standards define downstream bitrates of <span style="border-bottom:1px dotted currentColor" data-gap="54-3">40 Mbps</span> and <span style="border-bottom:1px dotted currentColor" data-gap="54-4">1.2 Gbps</span>, and upstream rates of <span style="border-bottom:1px dotted currentColor" data-gap="54-5">30 Mbps</span> and <span style="border-bottom:1px dotted currentColor" data-gap="54-6">100 Mbps</span> respectively. As in the case of DSL networks, the maximum achievable rate may not be realized due to lower contracted data rates or media impairments.

<a id="b29"></a>

One important characteristic of cable Internet access is that it is a shared broadcast medium. In particular, every packet sent by the head end travels downstream on every link to every home and every packet sent by a home travels on the upstream channel to the head end. For this reason, if several users are simultaneously downloading a video file on the downstream channel, the actual rate at which each user receives its video file will be significantly lower than the aggregate cable downstream rate. On the other hand, if there are only a few active users and they are all Web surfing, then each of the users may actually receive Web pages at the full cable downstream rate, because the users will rarely request a Web page at exactly the same time. Because the upstream channel is also shared, a distributed multiple access protocol is needed to coordinate transmissions and avoid collisions. (We’ll discuss this collision issue in some detail in [Chapter 6](net-6.md).)

<a id="b30"></a>

Although DSL and cable networks currently represent the majority of residential broadband access in the United States, an up-and-coming technology that provides even higher speeds is <strong>fiber to the home (FTTH)</strong> \[Fiber Broadband 2025\]. As the name suggests, the FTTH concept is simple—provide an optical fiber path from the CO directly to the home. FTTH can potentially provide Internet access rates in the gigabits per second range.

<a id="b31"></a>

There are several competing technologies for optical distribution from the CO to the homes. The simplest optical distribution network is called direct fiber, with one fiber leaving the CO for each home. More commonly, each fiber leaving the central office is actually shared by many homes; it is not until the fiber gets relatively close to the homes that it is split into individual customer-specific fibers. There are two competing optical-distribution network architectures that perform this splitting: active optical networks (AONs) and passive optical networks (PONs). AON is essentially switched Ethernet, which is discussed in [Chapter 6](net-6.md).

<a id="b32"></a>

Here, we briefly discuss PON, which is used in Verizon’s FiOS service. [Figure 1.7](net-1-2.md#b34) shows FTTH using the PON distribution architecture. Each home has an optical network terminator (ONT), which is connected by dedicated optical fiber to a neighborhood splitter. The splitter combines a number of homes (typically less than <span style="border-bottom:1px dotted currentColor" data-gap="55-1">100</span>) onto a single, shared optical fiber, which connects to an optical line terminator (OLT) in the telco’s CO. The OLT, providing conversion between optical and electrical signals, connects to the Internet via a telco router. At home, users connect a home router (typically a wireless router) to the ONT and access the Internet via this home router. In the PON architecture, all packets sent from OLT to the splitter are replicated at the splitter (similar to a cable head end).

<a id="b34"></a>

![Figure 1.7 · FTTH Internet access — Three ONTs each have a dedicated fiber to an optical splitter. A shared fiber links the splitter to an OLT in the central office, which connects through a router to the Internet.](../../assets/net/drawings/fig-1-7-en.svg)

<a id="b33"></a>

[Figure 1.7](net-1-2.md#b34): FTTH Internet access

<a id="b35"></a>

Fixed wireless Internet (FWI) has also become a popular Internet access technology. FWI not only provides high-speed residential access, but does so without installing costly and failure-prone cabling from the telco’s CO to the home. With <span style="border-bottom:1px dotted currentColor" data-gap="56-1">5G</span> fixed wireless, using beam-forming technology, data is sent wirelessly from a provider’s base station to a modem in the home. A WiFi wireless router is connected to the modem (possibly bundled together), similar to how a WiFi wireless router is connected to a cable or DSL modem. In addition to DSL, cable, FTTH and FWI, low-earth orbit (LEO) satellites are increasingly being used for broadband Internet access, particularly in rural and remote areas. Companies such as SpaceX’s Starlink deploy large constellation of satellites, providing high-speed access with signal propagation delays much lower than with geostationary satellites.

<a id="b36"></a>

### Ethernet and WiFi

<a id="b37"></a>

On corporate and university campuses, and increasingly in home settings, a local area network (LAN) is used to connect an end system to the edge router. Although there are many types of LAN technologies, Ethernet is by far the most prevalent access technology in corporate, university, and home networks. As shown in [Figure 1.8](net-1-2.md#b39), Ethernet users use twisted-pair copper wire to connect to an Ethernet switch, a technology discussed in detail in [Chapter 6](net-6.md). The Ethernet switch, or a network of such interconnected switches, is then in turn connected into the larger Internet. With Ethernet access, users typically have <span style="border-bottom:1px dotted currentColor" data-gap="56-2">100 Mbps</span> to tens of Gbps access to the Ethernet switch, whereas servers may have <span style="border-bottom:1px dotted currentColor" data-gap="56-3">1 Gbps</span> <span style="border-bottom:1px dotted currentColor" data-gap="56-4">or even 10 Gbps</span> access.

<a id="b39"></a>

![Figure 1.8 · Ethernet Internet access — Three 1 Gbps desktop links and a server feed the Ethernet switch. The institutional router links this network to the institution’s ISP.](../../assets/net/drawings/fig-1-8-en.svg)

<a id="b38"></a>

[Figure 1.8](net-1-2.md#b39): Ethernet Internet access

<a id="b40"></a>

Increasingly, however, people are accessing the Internet wirelessly from laptops, smartphones, tablets, and other “things”. In a wireless LAN setting, wireless users transmit/receive packets to/from an access point that is connected into the enterprise’s network (most likely using wired Ethernet), which in turn is connected to the wired Internet. A wireless LAN user must typically be within a few tens of meters of the access point. Wireless LAN access based on IEEE <span style="border-bottom:1px dotted currentColor" data-gap="57-1">802.11</span> technology, more colloquially known as WiFi, is now just about everywhere—universities, business offices, cafes, airports, homes, and even in airplanes. As discussed in detail in [Chapter 7](net-7.md), <span style="border-bottom:1px dotted currentColor" data-gap="57-2">802.11</span> today provides a shared transmission rate of up to more than <span data-gap="57-3">[…]</span>

<a id="b41"></a>

Even though Ethernet and WiFi access networks were initially deployed in enterprise (corporate, university) settings, they are also common components of home networks. Many homes combine broadband residential access (that is, cable modems or DSL) with these inexpensive wireless LAN technologies to create powerful home networks [Figure 1.9](net-1-2.md#b43) shows a typical home network. This home network consists of a roaming laptop, multiple Internet-connected home appliances, as well as a wired PC; a base station (the wireless access point), which communicates with the wireless PC and other wireless devices in the home; and a home router that connects the wireless access point, and any other wired home devices, to the Internet. This network allows household members to have broadband access to the Internet with one member roaming from the kitchen to the backyard to the bedrooms.

<a id="b43"></a>

![Figure 1.9 · A typical home network — A wireless access point connects to the home router. The router reaches the Internet through a cable head end. Arrows show communication in both directions.](../../assets/net/drawings/fig-1-9-en.svg)

<a id="b42"></a>

[Figure 1.9](net-1-2.md#b43): A typical home network

<a id="b44"></a>

### Wide-Area Wireless Access: 4G and 5G

<a id="b45"></a>

Mobile devices such as iPhones and Android devices are being used to message, share photos and video in online social networks, make mobile payments, watch movies, stream music, video conference, and much more while on the run. These devices employ the same wireless infrastructure used for cellular telephony to send/receive packets through a base station that is operated by the cellular network provider. Unlike WiFi, a user need only be within a few tens of kilometers (as opposed to a few tens of meters) of the base station.

<a id="b46"></a>

Telecommunications companies have made enormous investments in so-called fourth-generation <span style="border-bottom:1px dotted currentColor" data-gap="58-1">(4G)</span> wireless, which provides real-world download speeds of up to <span style="border-bottom:1px dotted currentColor" data-gap="58-2">60 Mbps</span>. But even higher-speed wide-area access technologies—a fifth-generation <span style="border-bottom:1px dotted currentColor" data-gap="58-3">(5G)</span> of wide-area wireless networks—are already being deployed. We’ll cover the basic principles of wireless networks and mobility, as well as WiFi, <span style="border-bottom:1px dotted currentColor" data-gap="58-4">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="58-5">5G</span> technologies (and more!) in [Chapter 7](net-7.md).

<a id="b47"></a>

## 1.2.2 Physical Media

<a id="b48"></a>

In the previous subsection, we gave an overview of some of the most important network access technologies in the Internet. As we described these technologies, we also indicated the physical media used. For example, we said that HFC uses a combination of fiber cable and coaxial cable. We said that DSL and Ethernet use copper wire. And we said that mobile access networks use the radio spectrum. In this subsection, we provide a brief overview of these and other transmission media that are commonly used in the Internet.

<a id="b49"></a>

In order to define what is meant by a physical medium, let us reflect on the brief life of a bit. Consider a bit traveling from one end system, through a series of links and routers, to another end system. This poor bit gets kicked around and transmitted many, many times! The source end system first transmits the bit, and shortly thereafter the first router in the series receives the bit; the first router then transmits the bit, and shortly thereafter the second router receives the bit; and so on. Thus our bit, when traveling from source to destination, passes through a series of transmitter-receiver pairs. For each transmitter-receiver pair, the bit is sent by propagating electromagnetic waves or optical pulses across a <strong>physical medium</strong>. The physical medium can take many shapes and forms and does not have to be of the same type for each transmitter-receiver pair along the path. Examples of physical media include twisted-pair copper wire, coaxial cable, multimode fiber-optic cable, terrestrial radio spectrum, and satellite radio spectrum. Physical media fall into two categories: <strong>guided media</strong> and <strong>unguided media</strong>. With guided media, the waves are guided along a solid medium, such as a fiber-optic cable, a twisted-pair copper wire, or a coaxial cable. With unguided media, the waves propagate in the atmosphere and in outer space, such as in a wireless LAN or a digital satellite channel.

<a id="b50"></a>

But before we get into the characteristics of the various media types, let us say a few words about their costs. The actual cost of the physical link (copper wire, fiber-optic cable, and so on) is often relatively minor compared with other networking costs. In particular, the labor cost associated with the installation of the physical link can be orders of magnitude higher than the cost of the material. For this reason, many builders install twisted pair, optical fiber, and coaxial cable in every room in a building. Even if only one medium is initially used, there is a good chance that another medium could be used in the near future, and so money is saved by not having to lay additional wires in the future.

<a id="b51"></a>

### Twisted-Pair Copper Wire

<a id="b52"></a>

The least expensive and most commonly used guided transmission medium is twisted-pair copper wire. For over a hundred years it has been used by telephone networks. In fact, more than <span style="border-bottom:1px dotted currentColor" data-gap="60-1">99</span> percent of the wired connections from the telephone handset to the local telephone switch use twisted-pair copper wire. Most of us have seen twisted pair in our homes (or those of our parents or grandparents!) and work environments. Twisted pair consists of two insulated copper wires, each about <span style="border-bottom:1px dotted currentColor" data-gap="60-2">1 mm</span> thick, arranged in a regular spiral pattern. The wires are twisted together to reduce the electrical interference from similar pairs close by. Typically, a number of pairs are bundled together in a cable by wrapping the pairs in a protective shield. A wire pair constitutes a single communication link. <strong>Unshielded twisted pair (UTP)</strong> is commonly used for computer networks within a building, that is, for LANs. Data rates for LANs using twisted pair today range from <span style="border-bottom:1px dotted currentColor" data-gap="60-3">10 Mbps</span> to <span style="border-bottom:1px dotted currentColor" data-gap="60-4">10 Gbps</span>. The data rates that can be achieved depend on the thickness of the wire and the distance between transmitter and receiver.

<a id="b53"></a>

When fiber-optic technology emerged in the 1980s, many people disparaged twisted pair because of its relatively low bit rates. Some people even felt that fiber-optic technology would completely replace twisted pair. But twisted pair did not give up so easily. Modern twisted-pair technology, such as category <span style="border-bottom:1px dotted currentColor" data-gap="60-5">6a</span> cable, can achieve data rates of <span style="border-bottom:1px dotted currentColor" data-gap="60-6">10 Gbps</span> for distances up to a hundred meters. In the end, twisted pair has emerged as the dominant solution for high-speed LAN networking.

> 中文第 8 版第 33 页　旧版以 6a 类双绞线电缆为例，在长达 100 米的距离上可达到 10 Gbps。

<a id="b54"></a>

As discussed earlier, twisted pair is also commonly used for residential Internet access. We saw that dial-up modem technology enables access at rates of up to <span style="border-bottom:1px dotted currentColor" data-gap="60-7">56 kbps</span> over twisted pair. We also saw that DSL (digital subscriber line) technology has enabled residential users to access the Internet at tens of Mbps over twisted pair (when users live close to the ISP’s central office).

<a id="b55"></a>

### Coaxial Cable

<a id="b56"></a>

Like twisted pair, coaxial cable consists of two copper conductors, but the two conductors are concentric rather than parallel. With this construction and special insulation and shielding, coaxial cable can achieve high data transmission rates. Coaxial cable is quite common in cable television systems. As we saw earlier, cable television systems have recently been coupled with cable modems to provide residential users with Internet access at rates of hundreds of Mbps. In cable television and cable Internet access, the transmitter shifts the digital signal to a specific frequency band, and the resulting analog signal is sent from the transmitter to one or more receivers. Coaxial cable can be used as a guided <strong>shared medium</strong>. Specifically, a number of end systems can be connected directly to the cable, with each of the end systems receiving whatever is sent by the other end systems.

<a id="b57"></a>

### Fiber Optics

<a id="b58"></a>

An optical fiber is a thin, flexible medium that conducts pulses of light, with each pulse representing a bit. A single optical fiber can support tremendous bit rates, up to tens or even hundreds of gigabits per second. They are immune to electromagnetic interference, have very low signal attenuation up to <span style="border-bottom:1px dotted currentColor" data-gap="61-1">100</span> kilometers, and are very hard to tap. These characteristics have made fiber optics the preferred long-haul guided transmission media, particularly for overseas links. Many of the long-distance telephone networks in the United States and elsewhere now use fiber optics exclusively. Fiber optics is also prevalent in the backbone of the Internet. However, the high cost of optical devices—such as transmitters, receivers, and switches—has hindered their deployment for short-haul transport, such as in a LAN or into the home in a residential access network. The Optical Carrier (OC) standard link speeds range from <span style="border-bottom:1px dotted currentColor" data-gap="61-2">51.8 Mbps</span> to <span style="border-bottom:1px dotted currentColor" data-gap="61-3">39.8 Gbps, and</span> these specifications are often referred to as <span style="border-bottom:1px dotted currentColor" data-gap="61-4">OC-n</span>, where the link speed equals $n\times 51.8\,\mathrm{Mbps}$. Standards in use today include <span style="border-bottom:1px dotted currentColor" data-gap="61-5">OC-1</span>, <span style="border-bottom:1px dotted currentColor" data-gap="61-6">OC-3</span>, <span style="border-bottom:1px dotted currentColor" data-gap="61-7">OC-12</span>, <span style="border-bottom:1px dotted currentColor" data-gap="61-8">OC-24</span>, <span style="border-bottom:1px dotted currentColor" data-gap="61-9">OC-48</span>, <span style="border-bottom:1px dotted currentColor" data-gap="61-10">OC-96</span>, <span style="border-bottom:1px dotted currentColor" data-gap="61-11">OC-192</span>, <span style="border-bottom:1px dotted currentColor" data-gap="61-12">OC-768</span>.

> 中文第 8 版第 33 页　旧版以约 51.8 Mbps 为基准，把 OC-n 的链路速率近似写作 n × 51.8 Mbps。所列等级为 OC-1、OC-3、OC-12、OC-24、OC-48、OC-96、OC-192 和 OC-768。

<a id="b59"></a>

### Terrestrial Radio Channels

<a id="b60"></a>

Radio channels carry signals in the electromagnetic spectrum. They are an attractive medium because they require no physical wire to be installed, can penetrate walls, provide connectivity to a mobile user, and can potentially carry a signal for long distances. The characteristics of a radio channel depend significantly on the propagation environment and the distance over which a signal is to be carried. Environmental considerations determine path loss and shadow fading (which decrease the signal strength as the signal travels over a distance and around/through obstructing objects), multipath fading (due to signal reflection off of interfering objects), and interference (due to other transmissions and electromagnetic signals).

<a id="b61"></a>

Terrestrial radio channels can be broadly classified into three groups: those that operate over very short distance (e.g., with one or two meters); those that operate in local areas, typically spanning from ten to a few hundred meters; and those that operate in the wide area, spanning tens of kilometers. Personal devices such as wireless headsets, keyboards, and medical devices operate over short distances; the wireless LAN technologies described in [Section 1.2.1](net-1-2.md#b10) use local-area radio channels; the cellular access technologies use wide-area radio channels. We’ll discuss radio channels in detail in [Chapter 7](net-7.md).

<a id="b62"></a>

### Satellite Radio Channels

<a id="b63"></a>

A communication satellite links two or more Earth-based microwave transmitter/receivers, known as ground stations. The satellite receives transmissions on one frequency band, regenerates the signal using a repeater (discussed below), and transmits the signal on another frequency. Two types of satellites are used in communications: <strong>geostationary satellites</strong> and <strong>low-earth orbiting (LEO) satellites</strong>.

<a id="b64"></a>

Geostationary satellites permanently remain above the same spot on Earth. This stationary presence is achieved by placing the satellite in orbit at <span style="border-bottom:1px dotted currentColor" data-gap="62-1">36,000</span> kilometers above Earth’s surface. This huge distance from ground station through satellite back to ground station introduces a substantial signal propagation delay of <span style="border-bottom:1px dotted currentColor" data-gap="63-1">280 milliseconds</span>. Nevertheless, satellite links, which can operate at speeds of hundreds of Mbps, are often used in areas without access to DSL or cable-based Internet access. Geostationary satellites are also the central component of the global positioning system (GPS), on which many location-based Internet applications rely.

> 中文第 8 版第 34 页　旧版给出的地球静止卫星轨道高度约为 36,000 千米，信号从地面站经卫星再到地面站的传播时延举例为 280 毫秒。

<a id="b65"></a>

LEO satellites are placed much closer to Earth and do not remain permanently above one spot on Earth. They rotate around Earth (just as the Moon does) and may communicate with each other, as well as with ground stations. As compared to geostationary satellites, they have a much lower round-trip propagation delay of about <span data-gap="63-2">[…]</span>. To provide continuous coverage to an area, many satellites need to be placed in orbit. There are currently many low-altitude communication systems in development. LEO satellite technology is increasingly used for Internet access, particularly in remote areas that are not easily served with land-based communication infrastructure.
