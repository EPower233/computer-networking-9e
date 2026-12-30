# 8.8 保障无线局域网和 4G/5G 蜂窝网络的安全

原版第 880–892 页 · [English](../en/net-8-8.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-8-8.html)

参校 · 中文第 8 版第 452 页 · 8.8 无线局域网和蜂窝网络的安全

<a id="b0"></a>

在无线网络中，安全问题尤为重要，因为攻击者只需将接收设备放在发送方传输范围内的任何地方，就能嗅探帧。<span style="border-bottom:1px dotted currentColor" data-gap="880-1">802.11</span> 无线局域网和 <span style="border-bottom:1px dotted currentColor" data-gap="880-2">4G/5G</span> 蜂窝网络都是如此。我们将看到，这两种环境都广泛采用了本章前面研究过的基本安全技术，包括使用一次性随机数进行身份鉴别，使用密码散列保证报文完整性，派生共享的对称密钥来加密用户会话数据，以及广泛采用 AES 加密标准。我们还将看到，与有线因特网环境中的情况一样，随着研究人员和黑客不断发现现有安全协议中的弱点和缺陷，无线安全协议也在持续演进。

<a id="b1"></a>

本节将简要介绍 <span style="border-bottom:1px dotted currentColor" data-gap="880-3">802.11</span>（WiFi）和 <span style="border-bottom:1px dotted currentColor" data-gap="880-4">4G/5G</span> 环境中的无线安全。若想更深入地了解这一主题，可参阅可读性很强的 <span style="border-bottom:1px dotted currentColor" data-gap="880-5">802.11</span> 安全专著 \[Wright 2015\]、\[Sauter 2021\] 中有关 WiFi 和 <span data-gap="880-6">[…]</span> 安全的精彩论述，以及综述文章 \[Zou 2016\]。

<a id="b2"></a>

## 8.8.1 802.11 无线局域网中的身份鉴别与密钥协商

<a id="b3"></a>

在开始讨论 <span style="border-bottom:1px dotted currentColor" data-gap="880-7">802.11</span> 安全性时，我们先从希望 <span style="border-bottom:1px dotted currentColor" data-gap="880-8">802.11</span> 网络解决的众多安全问题 \[Zou 2016\] 中，挑出两个关键问题：

<a id="b4"></a>

- 双向鉴别。在允许移动设备完全接入某个接入点并向远程主机发送数据报之前，网络通常希望先鉴别该设备，即验证正在接入网络的移动设备的身份，并检查该设备的访问权限。同样，移动设备也希望鉴别自己正在接入的网络，确保即将加入的网络确实是自己想要接入的网络。这种双向的身份鉴别称为双向鉴别。

<a id="b5"></a>

- 加密。由于 <span style="border-bottom:1px dotted currentColor" data-gap="881-1">802.11</span> 帧将在无线信道上传输，而潜在的不法之徒可能嗅探和操纵该信道，因此，对移动设备与 AP 之间传送用户层数据的链路层帧进行加密十分重要。由于加密和解密都必须高速完成，实践中采用对称密钥加密。移动设备和 AP 需要派生出将要使用的对称加密和解密密钥。

<a id="b6"></a>

WiFi 认证的方式取决于网络的使用环境。在“个人”环境中（如家庭、咖啡馆或小型办公室），想要加入 WiFi 网络的客户设备直接向 AP 认证。在“企业”环境中，设备向一台集中式认证服务器认证，该服务器通常负责提供对企业局域网、无线局域网以及其他企业资源和服务的访问。在企业环境中，AP 只负责在客户设备与认证服务器之间透传信息。现在来看看这两种环境中的 WiFi 认证。

<a id="b7"></a>

### 个人 Wi-Fi 环境中的身份鉴别——WPA3-Personal

<a id="b8"></a>

[图 8.30](net-8-8.md#b10)展示了新到达的设备与将要认证该设备的 AP 之间的交互。为了完整呈现客户设备加入 WiFi 网络时所经历的各个步骤，[图 8.30](net-8-8.md#b10)中还画出了我们在[第 7.3.4 节](net-7-3.md#b159)介绍过的信标发送和 WLAN 关联过程。个人 WiFi 环境中的认证技术标准称为 Wi-Fi 保护接入 3 个人版（WPA3-Personal）。<span style="border-bottom:1px dotted currentColor" data-gap="882-1">WPA3</span> \[WiFi Alliance 2019, WiFi Alliance 2024\] 是 WiFi 联盟制定的一项安全认证计划。自 2018 年起，WiFi 设备要想获得 WiFi 联盟的“WiFi 认证”标志，就必须实现 <span style="border-bottom:1px dotted currentColor" data-gap="882-2">WPA3</span>。

<a id="b10"></a>

![图 8.30 · WPA3-Personal 安全机制 — 客户设备和 WiFi 接入点之间的发现、认证、关联及密钥派生。](../../assets/net/drawings/fig-8-30-zh.svg)

<a id="b9"></a>

[图 8.30](net-8-8.md#b10)： WPA3-Personal 安全机制

<a id="b11"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="882-3">WPA3</span>-Personal 在 AP 与想要加入 WiFi 网络的客户设备之间采用基于口令的认证。你大概有过这样的经历，接入同一个 WiFi 网络的所有设备都用同一个口令。你也许还见过咖啡馆把这样的口令贴在墙上，谁都能看到，这意味着这种网络只能防住不知道口令的坏家伙！<span style="border-bottom:1px dotted currentColor" data-gap="882-4">WPA3</span> 采用的具体认证协议称为对等实体同时认证（SAE）\[WiFi Alliance 2024; Kumar 2024\]。客户设备收到 AP 的信标报文后，<span style="border-bottom:1px dotted currentColor" data-gap="883-1">WPA3</span>-Personal 认证就开始了。信标报文中有一个字段，告知客户 AP 支持 <span style="border-bottom:1px dotted currentColor" data-gap="883-2">WPA3</span>-Personal。[图 8.30](net-8-8.md#b10)所示的 SAE 认证协议采用以下 4 步蜻蜓密钥交换协议 \[RFC 7664\]。

<a id="b12"></a>

<strong>1.</strong> 客户提交。客户使用口令（在 SAE 术语中称为“共享秘密”）生成一个新值 `element` <sub>1</sub>。这个值在密码学上是安全的，因为无法从 `element` <sub>1</sub> 的值推断出口令。客户还生成一个随机值，作为一次性随机数。客户通过一条 SAE 提交报文，将这些值和其他一些值发送给 AP。

<a id="b13"></a>

<strong>2.</strong> AP 提交。AP 收到客户的提交报文。由于知道共享秘密，AP 能够判定生成 `element` <sub>1</sub> 的客户也知道这个共享秘密。到目前为止，一切顺利！接着，AP 生成 `element` <sub>2</sub> 和一个用作一次性随机数的随机值，并通过一条 SAE 提交报文将这些值和其他一些值发送给客户。

<a id="b14"></a>

<strong>3.</strong> 客户确认。客户设备同样能够判定，发来 `element` <sub>2</sub> 的 AP 也知道共享秘密。为了避免重放攻击，客户将共享秘密和先前 SAE 步骤中交换的值（特别是一次性随机数）一起取散列值，并通过一条 SAE 确认报文将散列值发送给 AP。

<a id="b15"></a>

<strong>4.</strong> AP 确认。AP 检查收到的散列值，确认客户把正确的值放在一起做了散列运算。然后，AP 将自己对共享秘密和先前 SAE 步骤中交换的值求出的散列值发给客户。

<a id="b16"></a>

执行完这 4 步 SAE 协议后，客户设备和 AP 就完成了相互认证，也就是说，尽管共享秘密本身从未在网络上传输，双方都已确定对方知道这个共享秘密。随后，双方根据共享秘密和 SAE 协议执行过程中交换的随机值生成一个成对主密钥（PMK）。由于每台加入网络的客户设备在执行 SAE 协议时生成的随机值各不相同，因此各客户生成的 PMK 也各不相同。还要注意，客户设备每次加入网络时都会生成一个新的 PMK，因此，PMK 有时称为“动态”密钥。

<a id="b17"></a>

在关联请求和响应阶段（前面已在[第 7.3.4 节](net-7-3.md#b159)中讨论过）结束后，设备与 AP 将在第二次握手中使用 PMK 生成密钥，用于在链路层加密 WiFi 信道上交换的帧。\[IEEE 802.11 2020\] 描述了这一过程。

<a id="b18"></a>

### 企业 Wi-Fi 环境中的身份鉴别——802.1X 与 WPA3-Enterprise

<a id="b19"></a>

[图 8.31](net-8-8.md#b21)展示了新到达的客户设备与将要认证它的认证服务器之间的交互。IEEE 802.1X 标准 \[IEEE 802.1x 2010\] 定义了设备通过企业认证服务器进行认证时的认证过程。在 <span style="border-bottom:1px dotted currentColor" data-gap="884-1">802.1X</span> 框架内，使用可扩展认证协议（EAP）提供认证。Wi-Fi 保护接入 3 个人版（WPA3-Personal）认证直接采用了 IEEE <span data-gap="884-2">[…]</span> 标准。

<a id="b21"></a>

![图 8.31 · 使用 EAP-TTLS 的 WPA3-Enterprise / 802.1x 安全机制 — 客户设备、WiFi 接入点和认证服务器之间的 EAP-TTLS 认证。](../../assets/net/drawings/fig-8-31-zh.svg)

<a id="b20"></a>

[图 8.31](net-8-8.md#b21)： 使用 EAP-TTLS 的 WPA3-Enterprise / 802.1x 安全机制

<a id="b22"></a>

顾名思义，EAP 是“可扩展的”，可以容纳多种不同的认证“方法”，IEEE 802.1X 标准并未规定要使用哪一种 EAP 方法。标准化的 EAP 方法有 <span data-gap="885-1">[…]</span> 多种。其中，在学术环境中人们熟悉的一种方法称为 EAP 隧道传输层安全（EAP-TTLS）\[RFC 5281\]，如[图 8.31](net-8-8.md#b21)所示。

<a id="b23"></a>

在介绍 EAP-TTLS 涉及的各个步骤之前，我们先看看整个过程。新到达的客户设备与 AP 之间完成最初的信标发送和 WLAN 关联（见[第 7.3.4 节](net-7-3.md#b159)）后，实际的认证在客户与认证服务器之间进行，AP 只充当透传设备。EAP-TTLS 在很大程度上依赖于客户和认证服务器之间建立的一条 TLS 隧道（我们在[第 8.6 节](net-8-6.md)中学习过），用它保护最内层的 EAP-TTLS 步骤。这些步骤结束后，TLS 隧道被拆除。与 <span style="border-bottom:1px dotted currentColor" data-gap="885-2">WPA3</span>-Personal 一样，客户设备与 AP 在第二次握手中使用 PMK 生成密钥，用于在链路层加密 WiFi 信道上交换的帧。

<a id="b24"></a>

现在来更详细地考察[图 8.31](net-8-8.md#b21)中的 EAP-TTLS 步骤。

<a id="b25"></a>

- 在步骤 1～3 中，客户设备告知 AP，它希望使用 EAP 进行认证并加入网络。如果 AP 的配置允许这样做，AP 就向客户作出响应，并请求（随后收到）一个占位身份。客户只有在保护它与认证服务器之间 EAP-TTLS 报文通信的加密 TLS 隧道内才会透露自己的真实身份。

<a id="b26"></a>

- 在步骤 4 中，AP 使用下面将要介绍的 RADIUS 协议，将客户加入 WiFi 网络的请求转发给认证服务器。

<a id="b27"></a>

- 回想一下，建立 TLS 隧道后，客户已通过服务器的公钥证书认证了服务器，客户和服务器也已协商出一个共享秘密。不过，服务器还没有认证客户，这项认证在步骤 5～8 中完成。在这些步骤中，认证服务器请求并收到客户设备的真实身份以及客户的共享秘密。客户的身份和口令一经核实，服务器便拆除 TLS 隧道，通知 AP 客户已通过认证，并向 AP 提供一个 PMK，使 AP 和客户（也会导出相同的 PMK）能够为 WiFi 信道建立加密密钥。

<a id="b28"></a>

### 802.11 安全信令协议

<a id="b29"></a>

[图 8.32](net-8-8.md#b31)展示了实现上述 <span style="border-bottom:1px dotted currentColor" data-gap="886-1">802.11</span> 安全框架所用的协议。可扩展认证协议（EAP）\[RFC 3748\] 定义了移动设备与认证服务器以简单的请求和响应模式交互时使用的端到端报文格式。如[图 8.32](net-8-8.md#b31)所示，EAP 报文通过 EAPoL（局域网上的 EAP）封装，在 <span style="border-bottom:1px dotted currentColor" data-gap="886-2">802.11</span> 无线链路上传送。接入点随后对这些 EAP 报文进行解封装，再用 RADIUS 协议重新封装，通过 UDP/IP 传送到认证服务器。尽管没有强制要求使用 RADIUS 服务器和协议 \[RFC 2865\]，它们却是事实上的标准组件。预计新近完成标准化的 DIAMETER 协议 \[RFC 3588\] 将来终会取代 RADIUS。

<a id="b31"></a>

![图 8.32 · EAP 端到端协议 — 移动设备、接入点与认证服务器之间的 EAP 报文封装。](../../assets/net/drawings/fig-8-32-zh.svg)

<a id="b30"></a>

[图 8.32](net-8-8.md#b31)： EAP 是一个端到端协议。移动设备与接入点之间的无线链路使用 EAPoL 封装 EAP 报文，接入点与认证服务器之间则使用运行在 UDP/IP 之上的 RADIUS 封装 EAP 报文

<a id="b32"></a>

## 8.8.2 5G 蜂窝网络中的身份鉴别与密钥协商

<a id="b33"></a>

本节介绍 <span style="border-bottom:1px dotted currentColor" data-gap="887-1">5G</span> 网络中的相互认证和密钥生成机制。这里将遇到的许多方法与我们刚刚在 <span style="border-bottom:1px dotted currentColor" data-gap="887-2">802.11</span> 网络中学过的方法相似，但有一个显著的区别。在蜂窝网络中，移动设备既可以附着到归属网络（即用户订购服务的蜂窝运营商网络），也可能正在受访网络中漫游。在后一种情况下，受访网络和归属网络需要在认证移动设备和生成加密密钥时相互协作。在继续阅读之前，你不妨重读[第 7.3.3 节](net-7-3.md#b98)和[第 7.5 节](net-7-5.md)，重新熟悉一下 <span style="border-bottom:1px dotted currentColor" data-gap="887-3">5G</span> 网络体系结构。

<a id="b34"></a>

在 <span data-gap="887-4">[…]</span> 环境中，相互认证和密钥生成的目标与在 <span data-gap="887-5">[…]</span> 环境中相同。为了加密在无线信道上传输的帧的内容，移动设备与基站需要导出一个共享的对称加密密钥。此外，移动设备正在附着的网络需要认证设备的身份，并检查其访问权限。同样，移动设备也希望认证自己正在附着的网络。网络为什么需要认证移动设备也许显而易见，但为什么还需要反过来认证，可能就不那么清楚了。不过，已有文献记载，不法分子曾架设伪蜂窝基站，引诱毫无戒备的移动设备附着到伪造的网络，使设备面临多种攻击 \[Li 2017\]。所以，和接入 <span data-gap="888-1">[…]</span> 无线局域网一样，移动设备在附着到蜂窝网络时也应格外谨慎！

<a id="b35"></a>

[图 8.33](net-8-8.md#b37)（改编自 \[3GPP TS 33.501\] 中的图 6.1.2-1 和图 6.1.3.1-1）展示了 <span style="border-bottom:1px dotted currentColor" data-gap="888-2">5G</span> 认证的环境和流程。当新到达的用户设备想要加入 <span style="border-bottom:1px dotted currentColor" data-gap="888-3">5G</span> 网络时，就会发生这种认证。在继续阅读之前，你不妨重读[第 7.4.3 节](net-7-4.md#b26)中关于 <span style="border-bottom:1px dotted currentColor" data-gap="888-4">5G</span> 用户身份和注册的内容，特别是复习一下[图 7.42](net-7-4.md#b39)。既然已经学习了 <span style="border-bottom:1px dotted currentColor" data-gap="888-5">WPA3</span>-Enterprise 认证，我们立刻就能发现 <span style="border-bottom:1px dotted currentColor" data-gap="888-6">5G</span> 认证与 <span style="border-bottom:1px dotted currentColor" data-gap="888-7">WPA3</span>-Enterprise 认证在结构上有以下几处相似之处。

<a id="b37"></a>

![图 8.33 · 使用 EAP-AKA′ 的 5G 认证 — 受访网络与归属网络之间的 5G 认证报文。](../../assets/net/drawings/fig-8-33-zh.svg)

<a id="b36"></a>

[图 8.33](net-8-8.md#b37)： 使用 EAP-AKA’ 的 5G 认证

<a id="b38"></a>

- 认证在设备和认证服务器之间进行。受访网络中的 <span style="border-bottom:1px dotted currentColor" data-gap="889-1">5G</span> 基站和 <span style="border-bottom:1px dotted currentColor" data-gap="889-2">5G</span> 核心网主要起透传作用，就像设备与 Wi-Fi 认证服务器之间的 AP 和网络所起的作用一样。

<a id="b39"></a>

- 这两种环境都使用 EAP 协议在设备和鉴权服务器之间传送鉴别报文。<span style="border-bottom:1px dotted currentColor" data-gap="889-3">5G</span> 所采用的一种 EAP 协议是 EAP-AKA′（可扩展鉴别协议——鉴别与密钥协商增强版），[图 8.33](net-8-8.md#b37) 中使用的就是该协议。

<a id="b40"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="889-4">5G</span> 和 WiFi 的身份鉴别都使用设备与鉴权服务器预先共享的秘密。在 <span style="border-bottom:1px dotted currentColor" data-gap="889-5">5G</span> 中，这个共享秘密保存在设备的 SIM 卡上和设备归属网络（并非受访网络）的鉴权服务器中。

<a id="b41"></a>

- WPA3 企业版和 <span style="border-bottom:1px dotted currentColor" data-gap="889-6">5G</span> 的 EAP-AKA′ 都使用 TLS 安全地传输鉴别报文。

<a id="b42"></a>

WiFi 与 <span style="border-bottom:1px dotted currentColor" data-gap="889-7">5G</span> 的一个区别当然在于，WiFi 中没有归属网络的概念。这一区别至关重要。注意，<span style="border-bottom:1px dotted currentColor" data-gap="889-8">5G</span> 的鉴别决策由设备归属网络中的鉴权服务器（AUSF）作出，而不在受访网络中作出。这是因为设备的身份信息和密码信息只存放在两个地方，即设备的 SIM 卡和归属网络中。与受访网络发挥较大作用的 <span style="border-bottom:1px dotted currentColor" data-gap="889-9">4G</span> 身份鉴别相比，这是一个重大的变化。这一变化反映出一种看法，即对于设备的共享秘密密钥之类的敏感信息，只有归属网络才值得信任，可以直接使用、存储和管理这些信息。

<a id="b43"></a>

现在我们更详细地考察 <span style="border-bottom:1px dotted currentColor" data-gap="889-10">5G</span> 身份鉴别所涉及的各个步骤：

<a id="b44"></a>

<strong>1.</strong> 在步骤 1 中，设备向它希望加入的网络的 <span style="border-bottom:1px dotted currentColor" data-gap="890-1">5G</span> 核心网中的接入和移动性管理功能（AMF）发送注册请求报文。设备在报文中包含其国际移动用户标识（IMSI），用以标识设备的归属网络及其在该网络中的身份。这样，作为 <span style="border-bottom:1px dotted currentColor" data-gap="890-2">5G</span> 核心网 AMF 的一个逻辑组成部分，安全锚点功能（SEAF）就有足够的信息来定位设备归属网络的 <span style="border-bottom:1px dotted currentColor" data-gap="890-3">5G</span> 核心网中的鉴权服务器功能（AUSF）了。设备漫游时，归属网络与正要加入的网络不同。SEAF 先建立一条 TLS 隧道（见 [第 8.6 节](net-8-6.md)），使 SEAF 与鉴权服务器之间传送的所有报文本身都能得到鉴别和加密。

<a id="b45"></a>

<strong>2.</strong> 在步骤 2 中，AUSF 联系设备归属网络中的统一数据管理功能（UDM）。我们在 [第 7 章](net-7.md) 中了解到，UDM 存有归属网络用户的 IMSI、加密密钥和服务授权信息。UDM 生成四项重要信息，将它们存放在一个鉴权向量（AV）中，并将该向量返回给 AUSF：

<a id="b46"></a>

- 一个随机选取的一次性数值。

<a id="b47"></a>

- 一个鉴权令牌。该值由 UDM 计算得出，设备将用它来验证收到的鉴别信息确实来自设备的归属鉴权服务器，而且是当前的信息（即没有被重放）。令牌值包含一个序号和一个由设备秘密密钥派生出来的密钥（恰好只有设备及其鉴权服务器知道这个秘密密钥）。UDM 使用设备的秘密密钥对令牌签名。

<a id="b48"></a>

- XRES 是“预期响应”，即鉴权服务器预期设备收到一次性随机数后会计算出的响应值。UDM 利用该一次性随机数和设备的共享秘密密钥生成 XRES。由于设备及其鉴权服务器都知道共享秘密密钥和该一次性随机数（而且想必全世界只有这两个实体知道这些信息！），它们计算出的 XRES 值将会相同。下面的步骤 5 将用到这个 XRES 值。

<a id="b49"></a>

<strong>3.</strong> 在步骤 3 中，归属网络中的鉴权服务器将一次性随机数和鉴权令牌发送给受访网络中的 SEAF，后者再将这两项信息透明地转发给客户端设备。

<a id="b50"></a>

<strong>4.</strong> 设备收到一次性随机数和鉴权令牌。根据该一次性随机数以及 SIM 卡上保存的共享秘密，设备确认鉴权令牌确实由其归属网络中的鉴权服务器生成，且并非重放。然后，设备按照 UDM 在步骤 2 中采用的相同过程，自行计算预期响应值。如果一切顺利，客户端设备计算出的值 XRES<sub>C</sub> 将与 UDM 先前计算、现存储在鉴权服务器中的 XRES 值一致。设备通过一条 EAP 报文将 XRES<sub>C</sub> 发送给 SEAF，后者再将这一信息转发给鉴权服务器。现在，见分晓的时刻到了，该作出鉴别决策了！

<a id="b51"></a>

<strong>5.</strong> 鉴权服务器将收到的 XRES<sub>C</sub> 值与先前计算出的 XRES 值进行比较。如果两个值一致，鉴权服务器就确认客户端设备的身份，并通知受访网络和归属网络中的 UDM，该设备已通过身份鉴别。

<a id="b52"></a>

鉴权服务器还生成一个对称锚点密钥，并将其发送给受访网络。这个一次性密钥是利用设备与鉴权服务器之间的共享秘密计算出来的。因此，设备也能自行计算出相同的锚点密钥值。设备、基站和受访网络中的 <span style="border-bottom:1px dotted currentColor" data-gap="892-1">5G</span> 核心网功能将利用锚点密钥计算设备在会话期间所需的其他密钥（例如，用于加密的密钥）。因此，这个锚点密钥在许多方面类似于 WiFi 身份鉴别中的成对主密钥。

<a id="b53"></a>

上面我们着重讨论了 <span style="border-bottom:1px dotted currentColor" data-gap="892-2">5G</span> 设备身份鉴别所涉及的主要步骤。还有一些参数和有条件执行的协议步骤未在上面列出，详见 <span style="border-bottom:1px dotted currentColor" data-gap="892-3">3GPP</span> 规范 \[3GPP TS 33.501\] 和 \[RFC 5448\]。除了基本的身份鉴别之外，受访网络还需要知道来访设备可以使用哪些服务（例如语音通话、带宽或数据用量上限、服务质量策略）。参见 \[3GPP TS 29.512 2022\]。

<a id="b54"></a>

在本节中，我们只是简要概述了 <span style="border-bottom:1px dotted currentColor" data-gap="892-4">5G</span> 网络中的双向鉴别和密钥协商。正如我们所看到的，它们广泛使用了本章前面研究过的安全技术。上文引用的参考文献以及 \[Cable Labs 2019\] 更为深入地介绍了这些主题。
