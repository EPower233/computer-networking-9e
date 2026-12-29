# 7.6 蓝牙、卫星与物联网无线网络

原版第 784–796 页 · [English](../en/net-7-6.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](../../../双语书架.html#read/net-7-6)

参校 · 中文第 8 版第 387 页 · 7.3.6 蓝牙

<a id="b0"></a>

在前 3 节中，我们主要讨论了 WiFi 和 <span style="border-bottom:1px dotted currentColor" data-gap="784-1">5G</span> 网络。不过，广泛部署的无线网络可不止这两种！因此，本节将简要介绍另外 3 种无线网络，即蓝牙、卫星和物联网无线网络。我们将看到，由于这些网络提供的服务比 WiFi 和 <span style="border-bottom:1px dotted currentColor" data-gap="784-2">5G</span> 网络更为专门，它们的体系结构和协议也颇有独特之处。

<a id="b1"></a>

## 7.6.1 蓝牙网络

<a id="b2"></a>

蓝牙网络迅速成为日常生活的一部分。你也许用过蓝牙网络来取代线缆，把计算机与无线键盘、鼠标或其他外设连接起来。也许你还用过蓝牙网络把无线耳机、音箱、手表或健康监测手环连接到智能手机，或者把智能手机连接到汽车音响系统。在所有这些场合，蓝牙的工作距离都很短（几十米或更短），功耗低，成本也低。因此，蓝牙网络有时称为无线个域网（WPAN），也因覆盖范围有限而称为微微网。

<a id="b3"></a>

蓝牙网络虽然在设计上规模小、相对简单，却汇集了许多我们前面学过的链路级联网技术，包括时分复用和频分复用（[第 6.3.1 节](net-6-3.md#b19)）、随机退避（[第 6.3.2 节](net-6-3.md#b26)）、轮询（[第 6.3.3 节](net-6-3.md#b83)）、差错检测与纠正（[第 6.2 节](net-6-2.md)），以及可靠数据传输和流量控制（[第 3 章](net-3.md)）。而这还只考虑了蓝牙的链路层！

<a id="b4"></a>

蓝牙网络与微波炉、车库门遥控器和无绳电话等其他家用设备一样，工作在免许可的 <span style="border-bottom:1px dotted currentColor" data-gap="785-1">2.4 GHz</span> 工业、科学和医疗（ISM）无线电频段。因此，蓝牙网络在设计时专门考虑了噪声和干扰问题。蓝牙无线信道结合使用了 TDM 和 FDM，共有 <span style="border-bottom:1px dotted currentColor" data-gap="785-2">79</span> 条频率信道，每条信道划分为长度为 <span style="border-bottom:1px dotted currentColor" data-gap="785-3">625</span> 微秒的时隙。在每个时隙中，发送方在 <span style="border-bottom:1px dotted currentColor" data-gap="785-4">79</span> 条信道中的一条上发送数据。随后，从一个时隙到下一个时隙，发送方按预定方式改变所用的信道（频率），如[图 7.46](net-7-6.md#b6)所示。

> 中文第 8 版第 387 页　（仅供参校）第 8 版第 7.3.6 节将蓝牙所用的免许可 ISM 频段写为 2.4 GHz，例中有 79 条信道，每个时隙为 625 μs。

<a id="b6"></a>

![图 7.46 · 蓝牙跳频 — 每个网络在每个时隙占用一个信道。单个时隙长 625 微秒。图中省略了中间的信道。](../../assets/net/drawings/fig-7-46-zh.svg)

> 校注　原图的时间单位误印为 μsed。此处按本节正文和第 8 版第 7.3.6 节标为 625 μs。

<a id="b5"></a>

[图 7.46](net-7-6.md#b6)： 蓝牙频率随时间的跳变

<a id="b7"></a>

这种信道跳变方式称为跳频扩频（FHSS）。采用这种方式，在 ISM 频段某一给定频率上工作的其他设备只会在少数时隙中干扰蓝牙通信。此外，还可以根据信噪比较低这一表现，自适应地从跳频模式中剔除干扰严重的时隙。只要采用不同的跳频模式，多个蓝牙网络就能在同一物理空间内共存。蓝牙数据速率最高可达 <span data-gap="785-5">[…]</span> 至 <span style="border-bottom:1px dotted currentColor" data-gap="785-6">3 Mbps</span>。

> 中文第 8 版第 387 页　（仅供参校）第 8 版此处仅给出最高 3 Mbps，本版列出两个速率值，不能据旧版单一数值确定本版范围。

<a id="b8"></a>

蓝牙网络无须网络基础设施（即基站），因此属于自组织网络。在大多数使用场景中，蓝牙通信只发生在两台设备之间，例如无线耳机与智能手机之间。但蓝牙标准也允许设备自行组网，因此需要多路访问协议。如[图 7.47](net-7-6.md#b10)所示，蓝牙设备自行组成一个最多包含 8 台活跃设备的微微网。其中一台设备被指定为集中式控制器，其余设备则作为客户，扮演“外围设备”的角色。集中式控制器结点真正主宰着整个微微网。它的时钟决定了微微网中的时间（例如确定 TDM 时隙的边界），它决定逐个时隙的跳频序列，控制客户设备加入微微网的过程，控制外围设备的发射功率（<span style="border-bottom:1px dotted currentColor" data-gap="786-1">100 mW、</span> <span style="border-bottom:1px dotted currentColor" data-gap="786-2">2.5 mW</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="786-3">1 mW</span>），还在外围设备获准入网后通过轮询授予它发送权。在蓝牙网络中，通信只发生在中心结点与外围结点之间，外围结点之间不能直接通信。

> 中文第 8 版第 388 页　（仅供参校）第 8 版在微微网示例中列出 100 mW、2.5 mW 和 1 mW 三种发射功率，原称「主控设备」的角色在本版称为集中式控制器。

<a id="b10"></a>

![Figure 7.47: A Bluetooth piconet](../../assets/net/pdf24682.jpg)

<a id="b9"></a>

[图 7.47](net-7-6.md#b10)： 一个蓝牙微微网

<a id="b11"></a>

由于蓝牙自组织网络必须自行组织起来，我们不妨看看它们如何从无到有地建立网络结构。当一个集中式控制器结点想要组建蓝牙网络时，它必须先确定通信范围内还有哪些蓝牙设备，这就是邻居发现问题。为此，集中式控制器依次广播 <span style="border-bottom:1px dotted currentColor" data-gap="786-4">32</span> 条查询报文，每条报文都使用不同的频率信道，并将这一发送序列最多重复 <span style="border-bottom:1px dotted currentColor" data-gap="786-5">128</span> 次。客户端设备在自己选定的频率上侦听，希望能在该频率上听到集中式控制器发出的一条查询报文。听到查询报文后，客户端设备会随机退避 <span style="border-bottom:1px dotted currentColor" data-gap="787-1">0</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="787-2">0.3</span> 秒（以避免与其他作出响应的结点发生碰撞，这让人想起 WiFi 和以太网的二进制退避），随后向集中式控制器发回一条包含自身设备 ID 的响应报文。

> 中文第 8 版第 388 页　（仅供参校）第 8 版的蓝牙邻居发现示例采用 32 条查询报文，发送序列最多重复 128 次，客户响应前随机退避 0 至 0.3 秒。

<a id="b12"></a>

蓝牙集中式控制器发现通信范围内的潜在客户端后，就可以邀请其中自己希望接纳的客户端加入微微网。第二个阶段称为蓝牙寻呼（不要与 <span style="border-bottom:1px dotted currentColor" data-gap="787-3">5G</span> 网络中的寻呼混淆），这让人想起 <span style="border-bottom:1px dotted currentColor" data-gap="787-4">802.11</span> 客户端与基站关联的过程。集中式控制器再次发送 <span style="border-bottom:1px dotted currentColor" data-gap="787-5">32</span> 条完全相同的寻呼邀请报文，以此启动寻呼过程。这一次，每条报文都发给某个特定客户端，但仍然使用不同的频率，因为客户端还不知道跳频模式。一旦客户端向寻呼邀请报文回复 ACK 报文，集中式控制器就向该客户端发送跳频信息、时钟同步信息和一个活跃成员地址。最后，它按照这个跳频模式轮询该客户端，以确保客户端已经连接到网络。

> 中文第 8 版第 388 页　（仅供参校）第 8 版所述的蓝牙寻呼阶段发送 32 条内容相同、频率不同的邀请报文，目标是特定客户设备。

<a id="b13"></a>

与因特网和 5G 网络不同，蓝牙是针对一组特定而有限的服务设计的，因此，简要考察一下 [图 7.48](net-7-6.md#b15) 所示的蓝牙协议栈很有启发意义。也许最引人注目的是，蓝牙协议栈既没有网络层，也没有传统的传输层！考虑到蓝牙网络通常是单跳网络，传输仅发生在控制器到外设或外设到控制器之间，无须考虑多跳转发和路由选择，因此没有网络层或许并不奇怪。蓝牙散射网规范以及较新的低功耗网状网规范确实对基本的蓝牙机制进行了多跳扩展，但这些扩展的部署极为有限 \[Todtenberg 2019\]。因特网的许多端到端传输层服务，包括可靠数据传输、流量控制、分段、面向连接和无连接服务，以及供上层应用使用的 API，在蓝牙中都由逻辑链路控制和适配协议（L2CAP）层提供。L2CAP 还提供一种为某条连接的传输周期性预留时隙的服务，这对于带宽需求已知、传输定时固定的多媒体应用很有用。

<a id="b15"></a>

![Figure 7.48: Bluetooth protocol stack](../../assets/net/pdf24723.jpg)

<a id="b14"></a>

[图 7.48](net-7-6.md#b15)： 蓝牙协议栈

<a id="b16"></a>

在上面的讨论中，我们仅仅初步接触了蓝牙无线联网技术。较新版本的蓝牙更加注重低功耗和安全性。有关蓝牙的更多信息，感兴趣的读者可查阅 \[Colbach 2017; Todtenberg 2019; Sauter 2021; Bluetooth 2025\]。

<a id="b17"></a>

## 7.6.2 卫星网络

<a id="b18"></a>

### 位置发现

<a id="b19"></a>

#### GPS 与 Wi-Fi 定位

<a id="b20"></a>

如今，许多最实用、最重要的智能手机应用都是基于位置的移动应用，包括 Foursquare、Yelp、Uber、Pokémon Go 和 Waze。这些应用软件都使用一种 API，可以直接从智能手机获取当前的地理位置。你是否想过，智能手机是如何获知其地理位置的呢？如今，它通过结合全球定位系统（GPS）和 WiFi 定位系统（WPS）来实现这一点。

<a id="b21"></a>

GPS 拥有一个由 <span style="border-bottom:1px dotted currentColor" data-gap="789-1">30 多</span> 颗卫星组成的星座，广播卫星位置和定时信息，各 GPS 接收机利用这些信息估计自己的地理位置。美国政府建立并维护这一系统，供任何拥有 GPS 接收机的人免费使用。卫星上装有非常稳定的原子钟，这些原子钟彼此同步，也与地面时钟同步。卫星还非常精确地知道自身所处的位置。每颗 GPS 卫星连续广播包含其当前时间和位置的无线电信号。如果 GPS 接收机从至少四颗卫星获得这些信息，就可以通过求解三边测量方程来估计自己的位置。

<a id="b22"></a>

然而，如果 GPS 接收机与至少四颗 GPS 卫星之间不能保持视距通路，或者受到其他高频通信系统的干扰，GPS 就未必能提供准确的地理位置。在高楼经常遮挡 GPS 信号的城市环境中，尤其如此。这时 WiFi 定位系统就派上用场了。WiFi 定位系统利用 WiFi 接入点数据库，谷歌、苹果和微软等多家因特网公司分别独立维护着这样的数据库。每个数据库都包含数百万个 WiFi 接入点的信息，包括各接入点的 SSID 和估计的地理位置。要了解 WiFi 定位系统如何使用这样的数据库，我们以一部 Android 智能手机和谷歌定位服务为例。智能手机接收附近各个接入点发来的信标信号（见 [第 7.3.4 节](net-7-3.md#b159)），并测量其信号强度。这些信标信号包含接入点的 SSID。因此，智能手机可以不断向云端的谷歌定位服务发送报文，其中包含附近各接入点的 SSID 和相应的信号强度。如果有可用的 GPS 位置信息（如上所述，通过卫星广播信号获得），它还会发送自己的 GPS 位置。 谷歌利用信号强度信息，估计智能手机与每个 WiFi 接入点之间的距离。利用这些估计距离，它就可以求解三边测量方程，估计智能手机的地理位置。最后，将基于 WiFi 的估计值与基于 GPS 卫星的估计值相结合，得出一个综合估计值，再将其发回智能手机，供基于位置的移动应用使用。

<a id="b23"></a>

然而，你可能还想知道，谷歌（以及苹果、微软等公司）如何建立和维护接入点数据库，特别是如何获得接入点的地理位置呢？回想一下，对于某个给定的接入点，附近的每部 Android 智能手机都会向谷歌定位服务发送从该接入点接收到的信号强度，以及手机自身位置的估计值。考虑到每天都可能有数千部智能手机经过这个接入点附近，谷歌定位服务有大量数据可供利用，同样可以通过求解三边测量方程来估计接入点的位置。就这样，接入点帮助智能手机确定位置，智能手机又反过来帮助接入点确定位置！

<a id="b24"></a>

过去 10 年间，卫星通信领域发生了巨大的变化。直到 10 年前，已部署的卫星应用主要使用地球静止轨道（GEO）上的卫星。地球静止卫星位于地球赤道上空约 <span style="border-bottom:1px dotted currentColor" data-gap="790-1">36,000 km</span> 处，与地球同步旋转，因此在地面观察者看来，它始终处于天空中的同一位置。地球静止卫星已使用了 60 多年，其应用包括电视广播、遥感（如气象、大气或地表遥感），以及为地面因特网未覆盖的地区提供因特网连接 \[Hughes 2025\]。

<a id="b25"></a>

然而，过去 10 年间，人们对另一类卫星网络，即低地球轨道（LEO）卫星网络的兴趣大增。虽然应用仍然相同（尤其是遥感和因特网连接），但与 GEO 卫星相比，LEO 卫星通常更小、成本更低，而且离地球近得多。LEO 卫星距地表的高度介于 <span data-gap="791-1">[…]</span> 和 <span data-gap="791-2">[…]</span> 之间，因此其往返时间 RTT <span data-gap="791-3">[…]</span> 比 GEO 卫星的 RTT <span data-gap="791-4">[…]</span> 短得多。截至 2022 年 11 月，历史上发射的在役卫星总共只有 <span data-gap="791-5">[…]</span> 颗。但在短短 5 年间（2019 至 2024 年），仅星链一家就发射了数量相当的 LEO 卫星 <span data-gap="791-6">[…]</span> \[space.com 2024\]。如今，在所有发射的卫星中，LEO 卫星所占的比例远超 <span data-gap="791-7">[…]</span>。显然，近来人们对 LEO 卫星网络的兴趣十分浓厚！

<a id="b26"></a>

### 低地球轨道卫星网络架构

<a id="b27"></a>

[图 7.49](net-7-6.md#b31) 展示了 LEO 卫星网络的主要组成部分：

<a id="b28"></a>

- LEO 卫星。在 [图 7.49](net-7-6.md#b31) 的顶部，我们看到由在轨运行的 LEO 卫星组成的网络，通常称为卫星“星座”。据星链报告，其星座有超过 <span data-gap="791-8">[…]</span> 颗卫星。2025 年初，OneWeb 星座中约有 <span data-gap="791-9">[…]</span> 颗卫星。由于高度相对较低，LEO 卫星无法相对于地球保持静止，而是一直相对下方的地球运动，对地速度为 <span data-gap="791-10">[…]</span> \[Bhattacherjee 2019\]。我们将在下文看到，这些高速移动的网络要素为“网络移动性”这一话题带来了全新的方向！

<a id="b29"></a>

- 卫星链路。卫星的无线发射机和接收机在下方地球表面的覆盖区域称为卫星的覆盖区。在下行方向上，卫星的传输具有广播性质，因为覆盖区内的所有站点都能收到信号。在上行方向上，卫星覆盖区内各个地面站的传输都是发往该卫星的单播，这正是典型的多路访问信道！一颗典型 LEO 卫星的覆盖区直径为 <span data-gap="792-1">[…]</span>。一个地面站只能在一条卫星链路的波束覆盖区内停留约 <span data-gap="792-2">[…]</span> 分钟，随后卫星就会移出该地面站的视野。你可以在 https://satellitemap.space/ 查看星链和 OneWeb 星座当前的覆盖区及其变化情况（包括你在地球上所在位置的详细情况）。卫星也可以直接连接到其他 <span style="border-bottom:1px dotted currentColor" data-gap="792-5">卫星，所用的链路称为星间链路（ISL）。</span>

<a id="b31"></a>

![Figure 7.49: Components of a LEO satellite network](../../assets/net/pdf24840.jpg)

<a id="b30"></a>

[图 7.49](net-7-6.md#b31)： LEO 卫星网络的组成部分

<a id="b32"></a>

### 移动性

<a id="b33"></a>

LEO 卫星以 <span data-gap="792-3">[…]</span> 的速度从空中飞驰而过，地面站本身也可能随卡车、船舶或飞机移动，因此 LEO 星座是移动性极强的无线网络！不过，与 WiFi 和 <span style="border-bottom:1px dotted currentColor" data-gap="792-4">5G</span> 网络不同的是，“移动性”主要来自 LEO 网络基础设施（卫星），而非用户设备。由于地面站与一颗卫星的连接只能维持约 <span data-gap="793-1">[…]</span> 分钟，当一颗卫星移出地面站的通信范围，而其他卫星仍在通信范围内时，地面站在各颗在轨卫星之间的切换就成了一件既常见又重要的事。近期测量表明，卫星切换技术的成熟程度远低于 <span style="border-bottom:1px dotted currentColor" data-gap="793-2">5G</span> 切换，切换期间可能会出现丢包 \[Kassem 2022\]。此外，与 <span style="border-bottom:1px dotted currentColor" data-gap="793-3">5G</span> 网络不同，LEO 卫星网络领域还没有一个类似于蜂窝网络领域中 <span style="border-bottom:1px dotted currentColor" data-gap="793-4">3GPP</span> 的标准化机构。因此，各种卫星网络实现仍采用专有技术。

<a id="b34"></a>

### 空中的链路，还是空中的网络？

<a id="b35"></a>

[图 7.50](net-7-6.md#b37)展示了构建卫星网络的两种可能方法。“弯管”体系结构（[图 7.50](net-7-6.md#b37)(a)）把每颗卫星看作一条链路，每条链路的两端都是地面站。因此，一条端到端路径由一系列单跳卫星链路组成，分组每经过一跳，就从空中返回地面。[图 7.50](net-7-6.md#b37)(b) 展示了空中组网的方法。卫星之间由星间链路（ISL）直接连接，分组在返回地面之前可以在卫星之间经过多跳。注意，由于卫星相对于地面以及彼此之间都在运动，空中网络的星间链路也在动态变化，这使得 LEOS 网络中的路由选择成为一项富有挑战性的任务。关于 LEOS 网络的近期入门介绍和综述，参见 \[Bhattacherjee 2019; Al Homssi 2022; Kassem 2022\]。

<a id="b37"></a>

![Figure 7.50: Links in the sky or a network in the sky?](../../assets/net/pdf24876.jpg)

<a id="b36"></a>

[图 7.50](net-7-6.md#b37)： 空中的链路，还是空中的网络？

<a id="b38"></a>

## 7.6.3 物联网（IoT）网络

<a id="b39"></a>

物联网（IoT）\[Manyika 2013\] 旨在将设备与计算能力连接起来，以感知、监测、报告和控制物理世界中的各种现象。这些设备往往体积小、能量有限。物联网在众多领域都有不计其数的应用，其中包括但不限于以下几类。（i）制造业，监测压力、振动、温度、湿度、开关设置和仪表读数等物理特性，并常常据此采取行动。（ii）物流和供应链，监测和跟踪资产及运输状况。（iii）农业和环境，监测降雨量、温度、风况、湿度、动物行踪和健康状况以及土壤状况，并据此调配资源。（iv）智慧城市，测量声音、空气、水、天气、照明、交通和人群等方面的情况，监测交通运输系统和服务，并据此启用或停用各项服务。（v）个人健康监测与护理。有人认为，物联网的影响如此广泛而深远，足以构成第四次工业革命，即“工业 <span style="border-bottom:1px dotted currentColor" data-gap="794-1">4.0</span>”\[Schwab 2016\]。 到本十年末，已部署的联网物联网设备数量将超过台式个人计算机、笔记本电脑、平板电脑和手机总数的 3 倍 \[Statista IoT 2025\]。照此发展下去，物联网很快就会成为一个规模达 <span data-gap="794-2">[…]</span> 的市场 \[Schwab 2016\]。

<a id="b40"></a>

各种应用如此之多，需求又千差万别，潜在市场如此庞大，难怪会有许多不同的技术竞相为物联网提供联网服务。我们在这里的目标很有限，只想概述这些物联网无线网络技术，并为进一步阅读提供一些线索。其中几种技术我们在本章前面已经学过了。

<a id="b41"></a>

[图 7.51](net-7-6.md#b43)改编自 \[Ahmad 2019\]，从 3 个方面刻画物联网组网技术，说明各项技术对覆盖范围、能耗和高数据速率各有多大程度的侧重。[图 7.51](net-7-6.md#b43)所示的每项技术都侧重于这 3 个特性中的两个，没有一项能兼顾全部 3 个特性。这表明，在物联网组网技术领域，实践中很可能会根据具体情境采用不同的解决方案，很难有一种技术独占天下。

<a id="b43"></a>

![Figure 7.51: IoT communication technologies and their emphases](../../assets/net/pdf24914.jpg)

<a id="b42"></a>

[图 7.51](net-7-6.md#b43)： 物联网通信技术及其侧重点

<a id="b44"></a>

- 侧重低能耗和低数据速率。<span style="border-bottom:1px dotted currentColor" data-gap="795-1">IEEE 802.11</span>ah、低功耗蓝牙（BLE）和 Zigbee 是 3 种为短距离覆盖而设计的无线物联网技术。<span style="border-bottom:1px dotted currentColor" data-gap="795-2">IEEE 802.11</span>ah 是 WiFi 的一种“变体”，继承了 WiFi 的大部分体系结构，包括 BSS 结构、信道的概念以及精简的 <span style="border-bottom:1px dotted currentColor" data-gap="795-3">802.11</span> 帧格式。<span style="border-bottom:1px dotted currentColor" data-gap="795-4">IEEE 802.11</span>ah 提供从 <span data-gap="795-5">[…]</span> 到 <span data-gap="795-6">[…]</span> 的数据速率。这些网络工作在 <span style="border-bottom:1px dotted currentColor" data-gap="795-7">900 MHz</span> 免许可频段，配合中继器使用时，实际覆盖距离可达 1 千米。低功耗蓝牙（BLE）\[Sauter 2021\] 为支持物联网设备而对原有蓝牙标准做了大幅扩展。我们先前在[第 7.6.1 节](net-7-6.md#b1)中学习过蓝牙网络，在[第 7.3.6 节](net-7-3.md#b210)中还了解到，BLE 与 LoRa A 类设备以及 <span style="border-bottom:1px dotted currentColor" data-gap="795-8">4G</span> LTE 窄带物联网一样，支持由物联网设备主动发起的醒来即发传输。Zigbee \[Gomez 2010\] 于 20 世纪 90 年代末推出，是最早的物联网组网技术之一。它建立在面向低速率无线个域网的 IEEE 802.15.4 标准的物理层和 MAC 层之上。

<a id="b45"></a>

- 侧重低能耗和较广的覆盖范围。LoRaWAN \[Jouhari 2023\]（远距离广域网）由国际电信联盟（ITU）制定标准。我们在[第 7.3.6 节](net-7-3.md#b210)中介绍了 LoRaWAN 针对 A 类设备的节能机制 \[Semtech 2019a\]，B 类设备的工作方式见 \[Semtech 2019b\]。LoRaWAN 是一项覆盖整个网络的标准，超出了链路层的范围。服务器、网关和物联网设备工作在 <span data-gap="796-3">[…]</span> 免许可频段，每条信道的数据速率从 <span data-gap="796-1">[…]</span> 到 <span data-gap="796-2">[…]</span> 不等。LoRaWAN 网络采用星形网络组成的星形拓扑来覆盖广阔区域，每个边缘星形网络中都有一个 LoRaWAN 网关作为负责协调的中心结点。4G 窄带物联网（NB-IoT）\[Vaezi 2022\] 是一项 <span style="border-bottom:1px dotted currentColor" data-gap="796-4">3GPP</span> <span style="border-bottom:1px dotted currentColor" data-gap="796-5">4G LTE</span> 标准，自然包含 <span style="border-bottom:1px dotted currentColor" data-gap="796-6">4G</span> RAN 的许多体系结构特征，包括基站、用户设备、下行 OFDM 和上行单载波 FDMA，这些我们在[第 7.3 节](net-7-3.md)中都已学过。NB-IoT 也支持我们在[第 7.6.1 节](net-7-6.md#b1)中见过的由物联网设备主动发起的醒来即发传输。由于信道带宽为 <span style="border-bottom:1px dotted currentColor" data-gap="796-7">180 kHz</span>，LTE NB-IoT 的数据速率最高约为 <span data-gap="796-8">[…]</span>。

> 另见　[第 7.3.6 节](net-7-3.md#b210) NB-IoT 设备的醒来即发机制

<a id="b46"></a>

- 侧重较广的覆盖范围和较高的数据速率。面向机器的长期演进技术（LTE-M）是针对物联网应用的第二项 <span style="border-bottom:1px dotted currentColor" data-gap="796-9">4G</span> LTE 标准，功能更加完备。它支持设备在基站间移动，信道带宽是 LTE NB-IoT 的 <span data-gap="796-10">[…]</span> 倍。国际电信联盟（ITU）与 <span style="border-bottom:1px dotted currentColor" data-gap="796-11">3GPP</span> 共同制定移动蜂窝网络标准的发展蓝图。谈到 <span style="border-bottom:1px dotted currentColor" data-gap="796-12">5G</span> 时，国际电信联盟指出，虽然“最初的标准和推出的服务大多聚焦于增强型移动宽带，但预计 <span style="border-bottom:1px dotted currentColor" data-gap="796-13">5G</span> 将日益推动新商业模式和无数新应用场景的实现，特别是海量机器类通信以及超可靠低时延通信”。后面这两大类通信应用都涵盖物联网。因此，尽管迄今为止 <span style="border-bottom:1px dotted currentColor" data-gap="796-14">5G</span> 的标准和部署主要聚焦于移动宽带，在 <span style="border-bottom:1px dotted currentColor" data-gap="796-15">5G</span> 标准中支持物联网的工作已经取得了长足进展 \[Vaezi 2022; 3GPP TS 38.300 2024\]。
