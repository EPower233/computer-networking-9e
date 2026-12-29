# 4.4 通用转发与软件定义网络（SDN）

原版第 459–470 页 · [English](../en/net-4-4.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](../../../双语书架.html#read/net-4-4)

参校 · 中文第 8 版第 251 页 · 4.4 泛化转发和 SDN

<a id="b0"></a>

回想一下，[第 4.2.1 节](net-4-2.md#b16) 将基于目的地址的转发概括为两个步骤，先查找目的 IP 地址（“匹配”），再把分组送入交换结构，转到指定的输出端口（“动作”）。现在来考虑一种适用范围广得多的“匹配加动作”模式，其中的“匹配”可以针对协议栈不同层次上不同协议的多个首部字段进行。“动作”可以包括将分组转发到一个或多个输出端口（如基于目的地址的转发），在通往某项服务的多个出接口之间均衡分配分组（如负载均衡），改写首部字段的值（如 NAT），有意阻止或丢弃分组（如防火墙），将分组送到专门的服务器作进一步处理并采取相应行动（如 DPI），等等。

<a id="b1"></a>

在通用转发中，匹配加动作表推广了我们在 [第 4.2.1 节](net-4-2.md#b16) 中见过的基于目的地址的转发表的概念。由于可以根据网络层和（或）链路层的源地址与目的地址做出转发决策，因此，把 [图 4.28](net-4-4.md#b3) 中的转发设备称为“分组交换机”，比称为第 3 层“路由器”或第 2 层“交换机”更加准确。所以在本节余下的内容及 [第 5.5 节](net-5-5.md) 中，我们将采用 SDN 文献中日益流行的术语，称这些设备为分组交换机。

<a id="b3"></a>

![Figure 4.28: Generalized forwarding: Each packet switch contains a match-plus-action table that is computed and distributed by a remote controller](../../assets/net/pdf13610.jpg)

<a id="b2"></a>

[图 4.28](net-4-4.md#b3)： 通用转发中，每台分组交换机都有一张由远程控制器计算并分发的匹配加动作表

<a id="b4"></a>

[图 4.28](net-4-4.md#b3) 中的每台分组交换机都有一张匹配加动作表，由远程控制器计算、安装和更新。我们要指出，尽管各台分组交换机上的控制组件可以相互交互（例如，采用与 [图 4.2](net-4-1.md#b10) 中类似的方式），但实践中，通用的匹配加动作功能是通过远程控制器来实现的，由它负责计算、安装和更新这些表。你不妨花点时间比较一下[图 4.2](net-4-1.md#b10)、[图 4.3](net-4-1.md#b18) 和[图 4.28](net-4-4.md#b3)。[图 4.2](net-4-1.md#b10) 和[图 4.3](net-4-1.md#b18) 所示的基于目的地址的转发，与 [图 4.28](net-4-4.md#b3) 所示的通用转发有哪些相同和不同之处？

<a id="b5"></a>

下面关于通用转发的讨论将以 OpenFlow \[McKeown 2008, ONF 2025, Casado 2014, Tourrilhes 2014\] 为基础。这个备受关注的标准在提出匹配加动作的转发抽象和控制器概念方面，以及从更广的意义上说，在推动 SDN 革命方面，都起到了开创性的作用 \[Feamster 2013\]。我们将主要考察 OpenFlow <span style="border-bottom:1px dotted currentColor" data-gap="460-1">1.0</span>，它以特别清晰简练的方式引入了 SDN 的关键抽象和功能。后续版本的 OpenFlow 根据实现和使用过程中积累的经验，又增加了其他功能。OpenFlow 标准的当前版本和早期版本均可在 \[ONF 2025\] 查到。

<a id="b6"></a>

匹配加动作转发表在 OpenFlow 中称为流表。表中的每个表项都包含以下内容。

<a id="b7"></a>

- 一组用于匹配到达分组的首部字段值。和基于目的地址的转发一样，基于硬件的匹配在 TCAM 存储器中执行得最快，能支持超过一百万个目的地址表项 \[Bosshart 2013\]。如果一个分组与任何流表项都不匹配，可以丢弃它，也可以把它发送给远程控制器做进一步处理。在实践中，出于性能或成本方面的考虑，一张流表可能用多张流表来实现 \[Bosshart 2013\]，不过这里我们只关注单张流表这一抽象。

<a id="b8"></a>

- 一组计数器，每当分组与流表项匹配时就更新。这些计数器可以记录已与该表项匹配的分组数、距该表项上次更新所经过的时间等。

<a id="b9"></a>

- 一组在分组与流表项匹配时要执行的动作。这些动作可以是将分组转发到给定的输出端口、丢弃分组、复制分组并将副本发送到多个输出端口，和（或）改写选定的首部字段。

<a id="b10"></a>

我们将在[第 4.4.1 节](net-4-4.md#b11)和[第 4.4.2 节](net-4-4.md#b20)中分别更详细地探讨匹配与动作。随后，在 [第 4.4.3 节](net-4-4.md#b26) 中，我们将学习如何利用整个网络中各台分组交换机的匹配规则来实现路由选择、第 2 层交换、防火墙、负载均衡、虚拟网络等多种功能。最后还要指出，流表本质上是一种 API，通过这层抽象，可以对单台分组交换机的行为进行编程。我们将在 [第 4.4.3 节](net-4-4.md#b26) 中看到，通过适当地编程或配置网络中一组分组交换机的流表，同样可以对整个网络的行为进行编程 \[Casado 2014\]。

<a id="b11"></a>

## 4.4.1 匹配

<a id="b12"></a>

[图 4.29](net-4-4.md#b14) 给出了 OpenFlow <span style="border-bottom:1px dotted currentColor" data-gap="462-2">1.0</span> 的一条匹配加动作规则可以匹配的 <span style="border-bottom:1px dotted currentColor" data-gap="462-1">11</span> 个分组首部字段和入端口 ID。回顾 [第 1.5.2 节](net-1-5.md#b30) 可知，到达分组交换机的链路层（第 <span style="border-bottom:1px dotted currentColor" data-gap="462-3">2</span> 层）帧的有效载荷是一个网络层（第 <span style="border-bottom:1px dotted currentColor" data-gap="462-4">3</span> 层）数据报，而数据报中通常又包含一个传输层（第 <span style="border-bottom:1px dotted currentColor" data-gap="462-5">4</span> 层）报文段。首先可以看到，OpenFlow 的匹配抽象允许从三层协议首部中选取字段进行匹配（这可真是公然违背了我们在 [第 1.5 节](net-1-5.md) 中学过的分层原则）。由于我们还没有学习链路层，这里只需知道，[图 4.29](net-4-4.md#b14) 中的源 MAC 地址和目的 MAC 地址分别是与帧的发送接口和接收接口关联的链路层地址。由于转发时也可以用以太网地址代替 IP 地址，可见支持 OpenFlow 的设备既能像路由器（第 <span style="border-bottom:1px dotted currentColor" data-gap="462-6">3</span> 层设备）那样转发数据报，也能像交换机（第 <span style="border-bottom:1px dotted currentColor" data-gap="462-7">2</span> 层设备）那样转发帧。以太网类型字段指明，帧的有效载荷经多路分解后将交给哪个上层协议（例如 IP），而 VLAN 字段则与我们将在 [第 6 章](net-6.md) 中学习的虚拟局域网有关。 OpenFlow <span style="border-bottom:1px dotted currentColor" data-gap="462-9">1.0</span> 规范中可供匹配的值共有 <span style="border-bottom:1px dotted currentColor" data-gap="462-8">12</span> 个，在较新的 OpenFlow 规范中已增加到 <span style="border-bottom:1px dotted currentColor" data-gap="462-10">41</span> 个 \[Bosshart 2014\]。

> 中文第 8 版第 253 页　（仅供参校）第 8 版图 4-29 及正文将 OpenFlow 1.0 的 11 个首部字段和入端口合计为 12 项，文中引用的后续规范增加到 41 项。

<a id="b14"></a>

| 层 | 字段 |
| --- | --- |
|   | 入端口 |
| 链路层 | 源 MAC · 目的 MAC · 以太网类型 · VLAN ID · VLAN 优先级 |
| 网络层 | 源 IP · 目的 IP · IP 协议 · IP 服务类型 |
| 传输层 | TCP/UDP 源端口 · TCP/UDP 目的端口 |

<a id="b13"></a>

[图 4.29](net-4-4.md#b14)： OpenFlow 1.0 流表中用于分组匹配的字段

<a id="b15"></a>

入端口是指分组交换机上接收到分组的那个输入端口。分组的 IP 源地址、IP 目的地址、IP 协议字段和 IP 服务类型字段，我们先前已在 [第 4.3.1 节](net-4-3.md#b2) 中讨论过。传输层的源端口号字段和目的端口号字段也可以用于匹配。

<a id="b16"></a>

流表项还可以使用通配符。例如，流表中的 IP 地址 `128.119.*.*` 可以匹配任何数据报中前 <span style="border-bottom:1px dotted currentColor" data-gap="463-2">16</span> 个比特为 <span style="border-bottom:1px dotted currentColor" data-gap="463-1">128.119</span> 的相应地址字段。每个流表项还有一个与之关联的优先级。如果分组与多个流表项匹配，就选取所有匹配项中优先级最高的那一项，并执行其对应的动作。

> 中文第 8 版第 253 页　（仅供参校）第 8 版用 128.119.\*.\* 匹配前 16 比特对应 128.119 的地址。

<a id="b17"></a>

最后我们注意到，IP 首部中并非所有字段都能用于匹配。例如，OpenFlow 不允许根据 TTL 字段或数据报长度字段进行匹配。为什么有些字段可以用于匹配，而有些却不行呢？毫无疑问，答案与功能和复杂性之间的权衡有关。选择抽象的“艺术”在于，既要提供足以完成任务的功能（在这里，就是实现、配置和管理过去由多种网络层设备分别实现的众多网络层功能），又要避免把过多细节和过强的通用性强加给这个抽象，使它变得臃肿不堪、无法使用。Butler Lampson 有一句名言 \[Lampson 1983\]

<a id="b18"></a>

> 一次只做一件事，并把它做好。接口应当抓住一种抽象中最基本、不可或缺的部分。不要泛化，泛化通常都会出错。

<a id="b19"></a>

从 OpenFlow 的成功可以推断，设计者对抽象的选择的确很恰当。关于 OpenFlow 匹配的更多细节，参见 \[ONF 2025\]。

<a id="b20"></a>

## 4.4.2 动作

<a id="b21"></a>

每个流表项还有一个包含零个或多个动作的列表，这些动作决定了如何处理与该流表项匹配的分组。如果有多个动作，就按列表指定的顺序执行。

<a id="b22"></a>

其中最重要的几种可选动作如下。

<a id="b23"></a>

- 转发。到达的分组可以转发到某个指定的物理输出端口，也可以通过所有端口广播（接收该分组的端口除外），或通过选定的一组端口多播。分组还可以被封装起来，发送给该设备的远程控制器。控制器随后可以对该分组采取某些动作（也可以不采取动作），其中包括安装新的流表项。它还可以把分组送回该设备，让设备按照更新后的一组流表规则转发分组。

<a id="b24"></a>

- 丢弃。流表项如果没有任何动作，就表示应当丢弃与该项匹配的分组。

<a id="b25"></a>

- 修改字段。在把分组转发到选定的输出端口之前，可以改写 <span style="border-bottom:1px dotted currentColor" data-gap="464-1">10</span> 个分组首部字段的值（即 [图 4.29](net-4-4.md#b14) 所示的第 <span style="border-bottom:1px dotted currentColor" data-gap="464-2">2、3</span> 层和第 <span style="border-bottom:1px dotted currentColor" data-gap="464-3">4</span> 层的所有字段，IP 协议字段除外）。

<a id="b26"></a>

## 4.4.3 OpenFlow 中“匹配与动作”的应用实例

<a id="b27"></a>

现在我们已经分别考察了通用转发中的匹配和动作两个组成部分，下面结合 [图 4.30](net-4-4.md#b29) 所示的示例网络，把这些想法用起来。这个网络中有 <span style="border-bottom:1px dotted currentColor" data-gap="464-4">6</span> 台主机（<span style="border-bottom:1px dotted currentColor" data-gap="464-5">h1</span>、<span style="border-bottom:1px dotted currentColor" data-gap="464-6">h2</span>、<span style="border-bottom:1px dotted currentColor" data-gap="464-7">h3</span>、<span style="border-bottom:1px dotted currentColor" data-gap="464-8">h4</span>、<span style="border-bottom:1px dotted currentColor" data-gap="464-9">h5</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="464-10">h6</span>）和三台分组交换机（<span style="border-bottom:1px dotted currentColor" data-gap="464-11">s1</span>、<span style="border-bottom:1px dotted currentColor" data-gap="464-12">s2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="464-13">s3</span>），每台交换机有四个本地接口（编号从 <span style="border-bottom:1px dotted currentColor" data-gap="464-14">1</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="464-15">4</span>）。我们将考虑希望在全网实现的几种行为，以及为实现这些行为而需要在 <span style="border-bottom:1px dotted currentColor" data-gap="464-16">s1</span>、<span style="border-bottom:1px dotted currentColor" data-gap="464-17">s2</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="464-18">s3</span> 中设置的流表项。

<a id="b29"></a>

![Figure 4.30: OpenFlow match-plus-action network with three packet switches, 6 hosts, and an OpenFlow controller](../../assets/net/pdf13852.jpg)

<a id="b28"></a>

[图 4.30](net-4-4.md#b29)： 采用 OpenFlow 匹配加动作机制的网络，其中有三台分组交换机、6 台主机和一个 OpenFlow 控制器

<a id="b30"></a>

### 示例一——简单转发

<a id="b31"></a>

先看一个非常简单的例子。假设希望实现的转发行为是，把从 <span style="border-bottom:1px dotted currentColor" data-gap="465-1">h5</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="465-2">h6</span> 发往 <span style="border-bottom:1px dotted currentColor" data-gap="465-3">h3</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="465-4">h4</span> 的分组先从 <span style="border-bottom:1px dotted currentColor" data-gap="465-5">s3</span> 转发到 <span style="border-bottom:1px dotted currentColor" data-gap="465-6">s1</span>，再从 <span style="border-bottom:1px dotted currentColor" data-gap="465-7">s1</span> 转发到 <span style="border-bottom:1px dotted currentColor" data-gap="465-8">s2</span>（从而完全不使用 <span style="border-bottom:1px dotted currentColor" data-gap="465-9">s3</span> 与 <span style="border-bottom:1px dotted currentColor" data-gap="465-10">s2</span> 之间的链路）。那么 <span style="border-bottom:1px dotted currentColor" data-gap="465-11">s1</span> 中的流表项应为

> 中文第 8 版第 254 页　（仅供参校）第 8 版例 1 的源主机是 h5 或 h6，目的主机是 h3 或 h4，路径为 s3 → s1 → s2，绕开 s3 与 s2 的直连链路。

<a id="b32"></a>

`s1 流表（示例 1）`

| `匹配` | `动作` |
| --- | --- |
| `Ingress Port = 1 ; IP Src = 10.3.*.* ; IP Dst = 10.2.*.*` | `Forward(4)` |
| … | … |

<a id="b33"></a>

当然，我们还需要在 <span style="border-bottom:1px dotted currentColor" data-gap="465-12">s3</span> 中设置一个流表项，使从 <span style="border-bottom:1px dotted currentColor" data-gap="465-13">h5</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="465-14">h6</span> 发来的数据报经由输出接口 <span style="border-bottom:1px dotted currentColor" data-gap="465-16">3</span> 转发到 <span style="border-bottom:1px dotted currentColor" data-gap="465-15">s1</span>。

<a id="b34"></a>

`s3 流表（示例 1）`

| `匹配` | `动作` |
| --- | --- |
| `IP Src = 10.3.*.* ; IP Dst = 10.2.*.*` | `Forward(3)` |
| … | … |

<a id="b35"></a>

最后，要完成第一个例子，还需要在 <span style="border-bottom:1px dotted currentColor" data-gap="466-1">s2</span> 中设置一个流表项，使从 <span style="border-bottom:1px dotted currentColor" data-gap="466-2">s1</span> 到达的数据报转发到它们的目的地，即主机 <span style="border-bottom:1px dotted currentColor" data-gap="466-3">h3</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="466-4">h4</span>。

<a id="b36"></a>

`s2 流表（示例 1）`

| `匹配` | `动作` |
| --- | --- |
| `Ingress port = 2 ; IP Dst = 10.2.0.3` | `Forward(3)` |
| `Ingress port = 2 ; IP Dst = 10.2.0.4` | `Forward(4)` |
| … | … |

<a id="b37"></a>

### 示例二——负载均衡

<a id="b38"></a>

第二个例子考虑负载均衡的情形。从 <span style="border-bottom:1px dotted currentColor" data-gap="466-5">h3</span> 发往 `10.1.*.*` 的数据报要通过 <span style="border-bottom:1px dotted currentColor" data-gap="466-6">s2</span> 与 <span style="border-bottom:1px dotted currentColor" data-gap="466-7">s1</span> 之间的直连链路转发，而从 <span style="border-bottom:1px dotted currentColor" data-gap="466-8">h4</span> 发往 `10.1.*.*` 的数据报要通过 <span style="border-bottom:1px dotted currentColor" data-gap="466-9">s2</span> 与 <span style="border-bottom:1px dotted currentColor" data-gap="466-10">s3</span> 之间的链路转发（然后再从 <span style="border-bottom:1px dotted currentColor" data-gap="466-11">s3</span> 转发到 <span style="border-bottom:1px dotted currentColor" data-gap="466-12">s1</span>）。注意，IP 基于目的地址的转发方式无法实现这种行为。这时，<span style="border-bottom:1px dotted currentColor" data-gap="466-13">s2</span> 中的流表应为

<a id="b39"></a>

`s2 流表（示例 2）`

| `匹配` | `动作` |
| --- | --- |
| `Ingress port = 3; IP Dst = 10.1.*.*` | `Forward(2)` |
| `Ingress port = 4; IP Dst = 10.1.*.*` | `Forward(1)` |
| … | … |

<a id="b40"></a>

还需要在 <span style="border-bottom:1px dotted currentColor" data-gap="467-1">s1</span> 上设置流表项，把从 <span style="border-bottom:1px dotted currentColor" data-gap="467-2">s2</span> 收到的数据报转发到 <span style="border-bottom:1px dotted currentColor" data-gap="467-3">h1</span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="467-4">h2</span>。此外，还要在 <span style="border-bottom:1px dotted currentColor" data-gap="467-5">s3</span> 上设置流表项，把接口 <span style="border-bottom:1px dotted currentColor" data-gap="467-6">4</span> 从 <span style="border-bottom:1px dotted currentColor" data-gap="467-7">s2</span> 收到的数据报经接口 <span style="border-bottom:1px dotted currentColor" data-gap="467-8">3</span> 转发到 <span style="border-bottom:1px dotted currentColor" data-gap="467-9">s1</span>。看看你能否推想出 <span style="border-bottom:1px dotted currentColor" data-gap="467-10">s1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="467-11">s3</span> 上的这些流表项。

> 中文第 8 版第 255 页　（仅供参校）第 8 版例 2 中，s1 将来自 s2 的数据报送往 h1 或 h2，s3 将从接口 4 收到的 s2 数据报经接口 3 发给 s1。

<a id="b41"></a>

### 示例三——防火墙过滤

<a id="b42"></a>

第三个例子考虑防火墙的情形。假设 <span style="border-bottom:1px dotted currentColor" data-gap="467-12">s2</span> 希望自己的所有接口都只接收由连接在 <span style="border-bottom:1px dotted currentColor" data-gap="467-13">s3</span> 上的主机发来的流量。

<a id="b43"></a>

`s2 流表（示例 3）`

| `匹配` | `动作` |
| --- | --- |
| `IP Src = 10.3.*.* IP Dst = 10.2.0.3` | `Forward(3)` |
| `IP Src = 10.3.*.* IP Dst = 10.2.0.4` | `Forward(4)` |
| … | … |

<a id="b44"></a>

如果 <span style="border-bottom:1px dotted currentColor" data-gap="467-14">s2</span> 的流表中没有其他表项，那么只有来自 `10.3.*.*` 的流量会被转发给连接在 <span style="border-bottom:1px dotted currentColor" data-gap="467-15">s2</span> 上的主机。

<a id="b45"></a>

尽管这里只考虑了几个基本情形，希望你已经能看出通用转发的灵活性和优点。课后习题将探讨如何利用流表实现多种不同的逻辑行为，包括虚拟网络，即让两个或多个逻辑上彼此独立的网络（各自具有独立且不同的转发行为）共用同一组物理分组交换机和链路。在 [第 5.5 节](net-5-5.md) 中，学习负责计算和分发流表的 SDN 控制器以及分组交换机与控制器之间的通信协议时，我们还会回到流表这一话题。

<a id="b46"></a>

本节介绍的“匹配加动作”流表实际上提供了一种有限的可编程能力。它根据数据报首部各字段的值与匹配条件之间的匹配情况，规定路由器应如何转发和处理数据报（如修改某个首部字段）。我们可以设想一种更丰富的可编程方式，即使用一种编程语言，其中既有变量、通用算术运算和布尔运算、函数及条件语句等高级结构，也有专为按线路速率处理数据报而设计的结构。P4（协议无关分组处理器编程）\[P4 2020\] 就是这样一种语言，自 5 年前问世以来 \[Bosshart 2014\]，已引起广泛关注并得到相当多的应用。

<a id="b47"></a>

## 4.4.4 中间盒

<a id="b48"></a>

路由器是网络层的主力军。本章中，我们学习了路由器如何完成它的“本职工作”，即将 IP 数据报向目的地转发。不过，在本章和前面几章中，我们还见过网络中位于数据路径上、执行转发以外功能的其他网络设备（“盒子”）。我们在 [第 2.2.5 节](net-2-2.md#b76) 中见过 Web 缓存，在[第 3.7 节](net-3-7.md)中见过 TCP 连接拆分器，在 [第 4.3.4 节](net-4-3.md#b83) 中见过网络地址转换（NAT）、防火墙和入侵检测系统。我们在 [第 4.4 节](net-4-4.md) 中了解到，借助通用转发，现代路由器可以通过通用的“匹配加动作”操作，轻松而自然地实现防火墙和负载均衡功能。

> 另见　[第 4.3.3 节](net-4-3.md#b66) NAT 与防火墙、入侵检测专题

<a id="b49"></a>

过去 20 年间，这类中间盒的数量大幅增长。RFC 3234 将中间盒定义如下。

<a id="b50"></a>

> “在源主机与目的主机之间的数据路径上，执行 IP 路由器正常的标准功能之外的其他功能的任何中间设备。”

<a id="b51"></a>

中间盒提供的服务大致可分为以下 3 类。

<a id="b52"></a>

- 网络地址转换（NAT）。如 [第 4.3.4 节](net-4-3.md#b83) 所述，NAT 设备通过改写数据报首部中的 IP 地址和端口号，实现专用网络编址。

> 另见　[第 4.3.3 节](net-4-3.md#b66) NAT 如何改写地址和端口号

<a id="b53"></a>

- 安全服务。防火墙根据首部字段的值阻止流量通过，或将分组重定向以作进一步处理，例如进行深度分组检测（DPI）。入侵检测系统（IDS）可以检测预先设定的模式，并据此过滤分组。应用层电子邮件过滤器会拦截被认定为垃圾邮件、网络钓鱼邮件或以其他方式构成安全威胁的邮件。

<a id="b54"></a>

- 性能增强。这类中间盒提供压缩、内容缓存、服务请求负载均衡等服务。进行负载均衡时，中间盒从一组能够提供所需服务的服务器中选出一台，把服务请求（如 HTTP 请求或搜索引擎查询）分配给它。

<a id="b55"></a>

在有线网络和无线蜂窝网络 \[Wang 2011\] 中，还有许多其他中间盒 \[RFC 3234\] 提供属于上述 3 类服务的功能。

<a id="b56"></a>

随着中间盒日益普及，运行、管理和升级这些设备的需求也随之而来。各自独立的专用硬件设备、软件栈以及各不相同的管理和操作技能，意味着高昂的运营成本和资本开支。因此，研究人员正在探索如何利用通用硬件（网络、计算和存储设备），配合构建在公共软件栈之上的专用软件来实现这些服务，这也就不足为奇了。这恰好是 10 年前 SDN 采用的做法。如今，这种方法称为网络功能虚拟化（NFV）\[Mijumbi 2016\]。人们还探索了另一种方法，即把中间盒的功能外包给云端 \[Sherry 2012\]。

<a id="b57"></a>

多年来，因特网体系结构中的网络层与传输层、应用层之间有着清晰的分界。在那些“美好的旧时光”里，网络层由运行在网络核心的路由器组成，它们只使用 IP 数据报首部中的字段将数据报向目的地转发。传输层和应用层则在网络边缘的主机上实现。主机之间以传输层报文段和应用层报文的形式交换分组。今天的中间盒显然打破了这种分界。位于路由器与主机之间的 NAT 设备改写网络层的 IP 地址和传输层的端口号。网络内部的防火墙利用应用层（如 HTTP）、传输层和网络层的首部字段拦截可疑数据报。电子邮件安全网关被置于发件人（无论其是否怀有恶意）与预定收件人之间，依据 IP 地址白名单或黑名单以及邮件内容，过滤应用层的电子邮件报文。 有些人认为，这样的中间盒在体系结构上多少有些离经叛道 \[Garfinkel 2003\]。另一些人则认为，中间盒的“存在有着重要而长久的理由”，因为它们满足了一项重要需求，今后的中间盒只会越来越多 \[Walfish 2004\]。
