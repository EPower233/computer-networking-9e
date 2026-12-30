# 7.4 无线核心网

原版第 760–771 页 · [English](../en/net-7-4.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-7-4.html)

参校 · 中文第 8 版第 388 页 · 7.4 蜂窝网络

<a id="b0"></a>

我们在[第 7.3 节](net-7-3.md)中学习了无线接入网，现在将从无线网络边缘进入无线核心网。<span style="border-bottom:1px dotted currentColor" data-gap="760-1">5G</span> 核心网提供较高层次的控制平面和管理平面服务（例如，管理用户设备身份、接入安全性、移动性等），也提供数据平面服务，在 <span style="border-bottom:1px dotted currentColor" data-gap="760-2">5G</span> RAN 中的设备与更广阔的因特网之间转发数据报。

<a id="b1"></a>

本节将专门讨论 <span style="border-bottom:1px dotted currentColor" data-gap="760-3">5G</span> 网络，不再同时介绍 <span style="border-bottom:1px dotted currentColor" data-gap="760-4">5G</span> 和 WiFi 网络。确实，我们在这里没有必要讨论 WiFi 网络的核心控制与管理，因为传统 IP 网络对有线以太网和 WiFi 使用相同的管理和控制平面机制。从企业的角度看，WiFi 或任何无线边缘网络都只是其网络中的又一种链路层技术。

<a id="b2"></a>

你也许会问，为什么核心网在移动蜂窝网络的体系结构中占据如此重要的地位，在传统 IP 网络中却并非如此？答案无疑要到 <span style="border-bottom:1px dotted currentColor" data-gap="760-5">5G</span> 的起源，也就是移动蜂窝电话系统中去寻找。<span style="border-bottom:1px dotted currentColor" data-gap="760-6">1G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="760-7">2G</span> 蜂窝网络基本上只提供电话服务。<span style="border-bottom:1px dotted currentColor" data-gap="760-8">3G</span> 网络仍以电话业务为主，分组数据作为一项附加服务嫁接其上。这些早期的蜂窝网络支持用户身份管理（如通过 SIM 卡）、设备在一家运营商网络内的移动、设备在不同运营商网络之间的漫游，以及服务的计量、计费、支付和结算。当时已经部署的因特网并不支持这些服务。如今，<span style="border-bottom:1px dotted currentColor" data-gap="760-9">4G</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="760-10">5G</span> 网络都已成为“全 IP”网络，采用了许多由传统 IP 网络率先推出的服务。尽管如此，传统因特网 ISP 仍未提供对身份管理、移动性、漫游和服务计费等服务的原生支持。这些服务主要在 <span style="border-bottom:1px dotted currentColor" data-gap="760-11">5G</span> 核心网中实现，至今仍是 <span style="border-bottom:1px dotted currentColor" data-gap="760-12">4G/5G</span> 网络与传统 IP 网络之间的一项重要区别。

<a id="b3"></a>

在本节中，我们将先在 [第 7.4.1 节](net-7-4.md#b4) 中概述 <span style="border-bottom:1px dotted currentColor" data-gap="761-1">5G</span> 核心网及其服务，再在 [第 7.4.2 节](net-7-4.md#b18) 中着重讨论用户平面网络功能和隧道技术的广泛应用，随后在 [第 7.4.3 节](net-7-4.md#b26) 中介绍用户身份及其在注册和会话建立过程中的作用。移动性这个话题非常重要，因此我们将在 [第 7.5 节](net-7-5.md) 中单独讨论。

<a id="b4"></a>

## 7.4.1 5G 核心网及其网络功能

<a id="b5"></a>

[图 7.40](net-7-4.md#b7) 改编自 \[3GPP 23.501 2024\]，展示了 <span style="border-bottom:1px dotted currentColor" data-gap="761-2">5G</span> 核心网的若干关键组成部分。<span style="border-bottom:1px dotted currentColor" data-gap="761-3">5G</span> 核心网采用基于服务的体系结构（SBA），用网络功能（NF）及其提供的服务来定义核心网的体系结构要素。虽然 <span style="border-bottom:1px dotted currentColor" data-gap="761-4">5G</span> 规范并未规定如何实现这些功能，但正如本章多幅图所示，基于服务的描述很自然地就可以对应到在逻辑上集中的数据中心内实现的微服务。这种做法与 <span style="border-bottom:1px dotted currentColor" data-gap="761-5">4G</span> 及更早的蜂窝网络体系结构有显著差异。那些体系结构定义了传统的网络“实体”，各实体通过协议交互，通常由独立的单功能设备（“盒子”）实现。或许是为了体现与 <span style="border-bottom:1px dotted currentColor" data-gap="761-6">4G</span> 的这种差异，<span style="border-bottom:1px dotted currentColor" data-gap="761-7">5G</span> 服务要素的名称和缩写与 <span style="border-bottom:1px dotted currentColor" data-gap="761-8">4G</span> 中的对应要素完全不同。这有时会让学习蜂窝网络的同学感到头疼，蜂窝网络领域的各种名称和缩略词实在让人应接不暇。

> 中文第 8 版第 399 页　（仅供参校）第 8 版以 4G 核心网对照 5G 的网络功能划分，举例说明 4G 的移动性管理实体 MME 在 5G 中由 AMF 和 SMF 分担相关职责。

<a id="b7"></a>

![图 7.40 · 5G 核心网的关键网络功能 — N1 连接设备和 AMF，N2 连接基站和 AMF，N3 连接基站和 UPF。控制平面服务总线也连接两项数据存储功能。](../../assets/net/drawings/fig-7-40-zh.svg)

**图中表格**

5G 核心网功能

| 分组 | 缩写 | 功能 |
| --- | --- | --- |
| 数据存储 | UDR | 统一数据存储库 |
| 数据存储 | UDSF | 非结构化数据存储 |
| 控制平面 | AUSF | 鉴权服务器 |
| 控制平面 | PCF | 策略控制 |
| 控制平面 | UDM | 统一数据管理 |
| 控制平面 | NEF | 网络开放 |
| 控制平面 | AMF | 接入和移动性管理 |
| 控制平面 | SMF | 会话管理 |
| 控制平面 | NRF | 网络存储库 |
| 控制平面 | AF | 应用功能 |
| 控制平面 | SEPP | 安全边缘代理 |
| 用户平面 | UPF | 用户平面 |

<a id="b6"></a>

[图 7.40](net-7-4.md#b7)： 5G 核心网的关键网络功能

<a id="b8"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="762-1">5G</span> 核心网的许多创新，特别是从“盒子”到“服务”的演进、采用 SDN 实现服务的可能性，以及控制平面与用户平面的明确分离，都与我们在 [第 5 章](net-5.md) 中学过的因特网控制平面早期的演进过程相呼应。

<a id="b9"></a>

### 5G 网络功能

<a id="b10"></a>

如果要评选出 <span style="border-bottom:1px dotted currentColor" data-gap="762-2">5G</span> 核心网中最重要的“三大”网络功能，以下三项将是最有力的候选者：

<a id="b11"></a>

- 用户平面功能（UPF）负责在数据平面上转发 RAN 与外部因特网之间的流量。作为数据平面上唯一的 <span style="border-bottom:1px dotted currentColor" data-gap="762-3">5G</span> 网络功能，它显然处于核心地位。我们将在 [第 7.4.2 节](net-7-4.md#b18) 中看到，用户平面功能在结构上是一个采用隧道技术的中继，在基站与外部因特网之间转发用户的 IP 数据报。设备发往外部因特网的每个数据报，以及反向传输的每个数据报，都要经过该设备的用户平面功能。

<a id="b12"></a>

- 接入和移动性管理功能（AMF）在授权设备接入 <span style="border-bottom:1px dotted currentColor" data-gap="763-1">5G</span> 网络的服务、建立这种接入以及管理设备移动性（见 [第 7.5 节](net-7-5.md)）方面起着关键作用。可以说，AMF 是 <span style="border-bottom:1px dotted currentColor" data-gap="763-2">5G</span> 控制平面的核心网络功能。我们将看到，AMF 与许多其他网络功能协作以实现自身的服务。例如，AMF 与鉴权服务器功能（AUSF）交互，以鉴别希望加入 <span style="border-bottom:1px dotted currentColor" data-gap="763-3">5G</span> 网络的设备的身份。AMF 还是唯一交换控制 <span style="border-bottom:1px dotted currentColor" data-gap="763-4">报文（与用户设备和基站交换）</span> 的控制平面网络功能

<a id="b13"></a>

网络、用户和应用的数据及状态信息在这组网络功能中也占有重要地位。设备的配置文件、服务信息和鉴权信息由统一数据管理（UDM）网络功能管理。UDM 既可以将数据存储在自身的功能实现内部，也可以将数据存储在外部的统一数据存储库（UDR）中。当网络功能选择将数据存储在外部的统一数据存储库中，并远程访问和更新这些信息时，就可以实现无状态事务（其基本思想类似于 HTTP 中客户机与服务器之间的无状态交互），从而很自然地在云环境中实现可扩展且具备故障恢复能力的网络功能。其他网络功能和第三方应用也能在统一数据存储库和非结构化数据存储功能（UDSF）中存取数据。

<a id="b14"></a>

我们在 [第 7.3.3 节](net-7-3.md#b98) 中了解到，用户应用程序的代码可以在 <span style="border-bottom:1px dotted currentColor" data-gap="763-5">5G</span> 核心网或基站的服务器上运行，通过与设备通信来实现应用服务，这种能力称为本地分流。网络开放功能（NEF）和应用功能（AF）向这些采用本地分流的应用开放特定的网络数据和网络功能服务，反过来也同样如此。

<a id="b15"></a>

有时，运行在一家运营商的 <span style="border-bottom:1px dotted currentColor" data-gap="763-6">5G</span> 网络中的网络功能需要与另一家运营商的 <span style="border-bottom:1px dotted currentColor" data-gap="763-7">5G</span> 网络中的对应功能交互。例如，你与某家网络提供商签订了付费服务合约，该提供商运营的网络称为你的“归属”网络。当你的智能手机想要加入其他提供商运营的网络时，目标网络中的鉴权服务器功能（AUSF）将与你的归属网络中的对等 AUSF 交互，以进行身份鉴别并确定你可以使用哪些服务。这两个网络中的鉴权功能将分别经由本地的安全边缘保护代理（SEPP）网络功能，彼此进行安全通信。

<a id="b16"></a>

最后，网络功能还需要具备注册自身服务和发现其他网络功能的能力，而其他网络功能的数量可能很大。网络存储库功能（NRF）提供这些自动注册和发现服务，省去了复杂的手工配置。策略控制功能（PCF）为移动性管理、逐设备服务质量和漫游所用的控制策略规则提供控制、管理和集中存储服务。<span style="border-bottom:1px dotted currentColor" data-gap="764-1">5G</span> 引入的一个重要新概念是网络切片，它涉及将 RAN 和核心网的资源虚拟化，并允许定义多个共享底层物理网络资源的逻辑网络。这与我们在 [第 6.5 节](net-6-5.md) 中学过的传统 IP 网络中多个虚拟专用网（VPN）可以运行在同一组物理网络资源之上的情形很相似。网络切片选择功能（NSSF）是在网络切片中起核心作用的网络功能。网络切片这个话题超出了本书的范围。

<a id="b17"></a>

我们将看到，一个网络功能通常需要与其他网络功能交互，才能实现自己的服务。网络功能之间可以采用几种不同的交互方式进行通信，标准既未强制要求也未优先推荐其中的任何一种。访问 NF 服务时，可以使用我们在 [第 2 章](net-2.md) 中研究过的传统请求／响应式客户机–服务器模型。这一模型又可以通过 HTTP 等协议来实现，在数据中心环境中也可以通过远程过程调用来实现。另一种客户机与服务器的交互方式是订阅／通知模型（在分布式系统文献中也称为发布／订阅模型）。在这个模型中，客户机登记自己感兴趣的服务，当该服务有结果可用时，服务器就通知客户机（即向已订阅的客户机“推送”结果）。回想一下，我们在 [第 5 章](net-5.md) 中学过，发布／订阅模型是谷歌 Orion SDN 平台的核心组织原则。

<a id="b18"></a>

## 7.4.2 用户面功能

<a id="b19"></a>

上面我们了解到，用户平面功能负责控制 RAN 与外部因特网之间流量在数据平面上的转发。由于 <span style="border-bottom:1px dotted currentColor" data-gap="765-1">5G</span> 数据平面是一个全 IP 网络，它在许多方面的工作方式与我们已在[第 4 章](net-4.md)和[第 5 章](net-5.md)中见过的完全相同。然而，<span style="border-bottom:1px dotted currentColor" data-gap="765-2">5G</span> 控制平面会对数据平面进行配置，使之支持传统 IP 网络未必具备的两项关键服务，即服务质量（QoS）支持和隧道传输。<span style="border-bottom:1px dotted currentColor" data-gap="765-3">5G</span> 的 QoS 支持是一个超出本书范围的高级话题，相关讨论见 \[Sauter 2021\]。本小节将讨论隧道传输以及 <span style="border-bottom:1px dotted currentColor" data-gap="765-4">5G</span> 数据平面中实现隧道传输的协议栈。

<a id="b20"></a>

回想[第 4 章](net-4.md)和[第 6 章](net-6.md)，隧道技术在两台 IP 设备之间提供了一条虚拟链路的抽象。如 [图 7.41](net-7-4.md#b22) 所示，在 <span style="border-bottom:1px dotted currentColor" data-gap="765-5">5G</span> 环境中，网络为每台设备在其基站和对应的用户平面功能实例之间建立一条隧道。有了隧道技术，基站与用户平面功能之间的回传网中众多的路由器和链路，就被抽象成了该设备的一条虚拟链路。

<a id="b22"></a>

![图 7.41 · 采用隧道技术的 5G 协议栈 — 来自因特网的分组由 w 发往 z。UPF x 将分组封装后发往基站 y，基站解封装再将原分组交给用户设备 z。](../../assets/net/drawings/fig-7-41-zh.svg)

<a id="b21"></a>

[图 7.41](net-7-4.md#b22)： 采用隧道技术的 5G 协议栈

<a id="b23"></a>

在 [第 7.3 节](net-7-3.md) 中详细研究了 RAN 协议栈之后，现在我们把注意力转向基站以及 <span style="border-bottom:1px dotted currentColor" data-gap="766-1">5G</span> 核心网中用户平面功能的数据平面协议栈。如 [第 7.4.3 节](net-7-4.md#b26) 所述，设备加入网络时，会话管理功能将在基站与该设备的用户平面功能之间建立一条隧道。当用户平面功能从外部因特网收到发往其数据平面中某台设备的数据报时，它会使用 GPRS 隧道协议（GTP）\[3GPP TS 29.281 2022\]，将该数据报封装进一个 UDP 报文段中。这个 UDP 数据报随后成为一个新 IP 数据报的有效载荷。与其他任何以该基站为目的地的 IP 数据报一样，这个新 IP 数据报也从用户平面功能经回传网转发到基站。在接收端，基站对用户平面功能通过隧道发来的 UDP 数据报进行解封装，取出其中封装的发往该设备的 IP 数据报，再经 RAN 将该 IP 数据报转发给设备。与研究混合 <span style="border-bottom:1px dotted currentColor" data-gap="766-2">IPv4/IPv6</span> 网络中的隧道技术时（[第 4.3 节](net-4-3.md)）一样，请仔细查看 [图 7.41](net-7-4.md#b22) 中“数据报套数据报”的内外各层地址。

<a id="b24"></a>

隧道协议的细节相当简单，参见 \[3GPP TS 29.281 2022\]。这里我们略过这些细节，考虑一个更基本的问题：究竟为什么要使用隧道技术？我们在 [第 4 章](net-4.md) 中了解到，隧道技术能让 <span style="border-bottom:1px dotted currentColor" data-gap="766-3">IPv4</span> 网络和 <span style="border-bottom:1px dotted currentColor" data-gap="766-4">IPv6</span> 网络互操作。但在纯 <span style="border-bottom:1px dotted currentColor" data-gap="766-5">5G</span> 网络中运行时，把一个数据报封装在另一个数据报里有什么好处呢？答案就在于设备的移动性，即设备在蜂窝网络提供商的网络中移动时，会改变自己所连接的基站（[第 7.4 节](net-7-4.md)）。

> 校注　此处引用第 7.4 节。5G 设备更换基站时的切换过程见第 7.5.3 节及图 7.45。

> 另见　[第 7.5.3 节](net-7-5.md#b24) 5G 设备如何在基站之间切换 · [图 7.45](net-7-5.md#b30) 切换时无线接入网与核心网的操作

<a id="b25"></a>

再来看看 [图 7.41](net-7-4.md#b22) 中的例子。如果没有隧道技术，回传网中的所有路由器都需要维护设备位置（即设备当前所连接的基站）的最新信息，才能将数据报转发给该设备。事实上，这些路由器需要为提供商网络中的所有设备维护这类信息！有了隧道技术，只有隧道端点（即用户平面功能）需要知道设备所连接的基站的标识，回传网中的路由器只需知道如何为往返于各基站的数据报选路并转发即可。因此，在设备接入 <span style="border-bottom:1px dotted currentColor" data-gap="767-1">5G</span> 网络的整个期间，无论某一时刻设备恰好连接到哪个基站，UPF 都充当在该设备与外部因特网之间双向转发数据报的锚点。

<a id="b26"></a>

## 7.4.3 用户身份、注册与会话建立

<a id="b27"></a>

我们在 [第 7.3.4 节](net-7-3.md#b159) 中了解到，设备如何发现 <span style="border-bottom:1px dotted currentColor" data-gap="767-2">5G</span> 网络的存在，以及如何初次连接到基站。回想一下，初次连接之后，尽管设备与基站已经可以交换控制报文，但设备还没有真正加入 <span style="border-bottom:1px dotted currentColor" data-gap="767-3">5G</span> 网络。它尚未与 <span style="border-bottom:1px dotted currentColor" data-gap="767-4">5G</span> 核心网交换控制报文，因而还不能执行某些操作，例如通过用户平面功能收发数据平面上的数据报。下面我们从设备如何向网络表明自己的身份谈起，看看设备如何完成加入 5G 网络的全过程。

<a id="b28"></a>

### 用 SIM 卡识别用户身份

<a id="b29"></a>

大多数手机用户都知道，<span style="border-bottom:1px dotted currentColor" data-gap="767-5">4G/5G</span> 设备需要一张实体 SIM（用户识别模块）卡，或者近些年出现的纯软件 eSIM，才能接入 <span style="border-bottom:1px dotted currentColor" data-gap="767-6">4G/5G</span> 网络。你的 SIM 向全球所有蜂窝网络提供商唯一地标识你和你的“归属”网络。在蜂窝网络世界里，你的 SIM 就是你的全球网络身份！

<a id="b30"></a>

不同提供商的 SIM 所包含的信息可能有所不同，但通常都包括以下信息：

<a id="b31"></a>

- IMSI：国际移动用户标识。IMSI 由三部分组成：<span style="border-bottom:1px dotted currentColor" data-gap="768-1">3</span> 位（以 <span style="border-bottom:1px dotted currentColor" data-gap="768-2">10</span> 为基数）的移动国家码（MCC）、<span style="border-bottom:1px dotted currentColor" data-gap="768-3">2</span> 位或 <span style="border-bottom:1px dotted currentColor" data-gap="768-4">3</span> 位的移动网络码（MNC）和移动用户识别号（MSIN）。MCC 和 MNC 共同确定 SIM 的归属网络，即向你提供 SIM 卡并与你签订服务合约的蜂窝网络提供商。MSIN 在归属网络中唯一地标识该 SIM。SIM 还保存着你的手机号码以及与之关联的一组蜂窝服务，你在接入归属网络时可以使用这些服务。当你所在的地区不在归属网络的服务范围内时，你可以接入其他提供商的网络，这称为在受访网络上漫游。根据你与归属网络签订的服务合约，以及归属网络与受访网络之间的计费和结算机制，你在受访网络上可用的服务可能有所不同。也有一些网络你根本就无法加入，这会让人十分沮丧。

> 中文第 8 版第 390 页　（仅供参校）第 8 版在介绍 SIM 卡时只概述了 IMSI 的作用，本版转而分述 MCC、MNC、MSIN 三部分，不能据旧版的总长度说明推定各字段位数。

<a id="b32"></a>

- SIM 上还存储着密钥和个人识别码（PIN）。在设备加入 <span style="border-bottom:1px dotted currentColor" data-gap="768-5">5G</span> 网络时，密钥用于鉴别设备的身份，详见下文和 [第 8 章](net-8.md)。

<a id="b33"></a>

- 本地区域标识信息列出当前所在的网络和最近访问过的网络。本地标识用于确定设备在 <span style="border-bottom:1px dotted currentColor" data-gap="768-8">寻找可加入的网络</span> 时可以优先尝试接入哪些网络

<a id="b34"></a>

### 加入 5G 网络——注册与会话建立

<a id="b35"></a>

设备要加入 <span style="border-bottom:1px dotted currentColor" data-gap="768-6">5G</span> 网络时，需要执行两组重要操作。第一组是注册，设备先向网络表明身份，再接受网络的身份鉴别，网络对设备也要这样做。第二组是建立 PDU 会话，为设备分配 IP 地址，并在设备与用户平面功能之间创建一条数据平面路径。“PDU”是“协议数据单元”（Protocol Data Unit）的缩写，在 <span style="border-bottom:1px dotted currentColor" data-gap="768-7">3GPP</span> 术语中就是“分组”。完成这些步骤后，设备就完全接入了网络，可以出发了（边移动边通信）！

<a id="b36"></a>

注册和会话建立都由 <span style="border-bottom:1px dotted currentColor" data-gap="769-1">5G</span> 核心网中的网络功能执行，接入和移动性管理功能（AMF）在这一过程中起着核心作用。AMF 是唯一直接与基站和设备通信的网络功能。它在 <span style="border-bottom:1px dotted currentColor" data-gap="769-2">5G</span> 核心网中协调身份鉴别（与 AUSF 协作）和会话建立（与 SMF 协作）的过程。

<a id="b37"></a>

现在我们简要看一下注册和会话建立所涉及的各个步骤，如 [图 7.42](net-7-4.md#b39) 所示。

<a id="b39"></a>

![图 7.42 · 设备注册和会话建立：设备、基站与核心网功能之间的交互 — 设备建立 RRC 连接后进行注册和鉴权。建立 PDU 会话并配置 UPF 隧道及无线接入网数据平面后，设备发送首个上行数据报。](../../assets/net/drawings/fig-7-42-zh.svg)

<a id="b38"></a>

[图 7.42](net-7-4.md#b39)： 设备注册和会话建立：设备、基站与核心网功能之间的交互

<a id="b40"></a>

- 注册。前面我们在 [第 7.3.4 节](net-7-3.md#b159) 中了解到，设备与基站通过交换连接建立请求和响应报文，在彼此之间建立一条 RAN 信令信道。交换完这些报文后，基站为设备选择一个 AMF 实例，并向该 AMF 发送该设备的注册请求。然后，AMF 联系设备，请求并接收设备身份信息。如 [图 7.42](net-7-4.md#b39) 所示，这些信息随后被传给鉴权功能，后者与设备进行双向身份鉴别。我们将把 <span style="border-bottom:1px dotted currentColor" data-gap="770-1">5G</span> 身份鉴别留到 [第 8 章](net-8.md) 再作详细讨论。注意，如果设备要加入的网络并非其归属网络，受访网络本地的鉴权功能将充当设备归属网络中鉴权功能的代理，实际的身份鉴别由归属网络中的鉴权功能执行。身份鉴别成功后，AMF 在本地 UDM 中登记设备的身份和订购的服务信息，并向设备返回注册接受报文。

<a id="b41"></a>

- 会话建立。设备向 AMF 发送 PDU 会话建立请求，从而启动建立其数据平面的过程。AMF 随后选择一个 SMF，由它负责在设备接入网络期间建立和管理该设备的数据平面。SMF 通过用户数据管理功能核实设备请求的会话参数符合规定后，选择一个用户平面功能实例，并在设备的基站与该用户平面功能之间为设备建立隧道。然后，SMF 经由 AMF 和基站向设备返回隧道信息、<span style="border-bottom:1px dotted currentColor" data-gap="770-2">IPv4</span> 地址信息和其他会话信息。最后一步是基站与设备交互，配置该设备的 RAN 数据平面。这一步完成后，设备就可以向因特网发送数据报了！

<a id="b42"></a>

上面我们只描述了注册和会话建立过程中设备、基站和各种网络功能之间最重要的交互。需要指出的是，策略控制功能和计费功能也会参与会话建立，如需配置 <span style="border-bottom:1px dotted currentColor" data-gap="771-1">IPv6</span>，还要执行额外的步骤。有关这一过程的完整讨论，参见 \[3GPP TS 23.502 2024\] 中围绕图 4.2.2.2.2-1 和图 4.3.2.2.1 的说明（足足有 <span data-gap="771-2">[…]</span> 页，内容相当密集！）。
