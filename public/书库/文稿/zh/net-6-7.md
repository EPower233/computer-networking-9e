# 6.7 回顾——一次网页请求的全过程

原版第 664–672 页 · [English](../en/net-6-7.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-6-7.html)

参校 · 中文第 8 版第 355 页 · 6.7 Web 页面请求的历程

<a id="b0"></a>

本章介绍了链路层，再加上前几章学习的网络层、传输层和应用层，我们沿协议栈自顶向下的旅程就完成了！在本书最开头（[第 1.1 节](net-1-1.md)），我们写道，“本书的许多内容都与计算机网络协议有关。”读过前五章，我们已经真切地体会到，的确如此！在进入本书第二部分的专题章节之前，我们想从整体上综合考察一下迄今为止学过的各种协议，以此为我们的协议栈之旅收尾。要想把握这个“全貌”，有一个办法，就是找出为了满足哪怕最简单的请求——下载一个 Web 页面——所涉及的众多（真是众多！）协议。[图 6.34](net-6-7.md#b4) 展示了我们要考察的场景。一名叫 Bob 的学生把笔记本电脑连接到学校的以太网交换机上，然后下载一个 Web 页面（比如 www.google.com 的主页）。现在我们知道了，为满足这个看似简单的请求，背后其实发生了许许多多的事情。本章末尾有一项 Wireshark 实验，将更详细地考察跟踪文件，其中记录了类似场景中涉及的若干分组。

<a id="b1"></a>

## 6.7.1 准备工作——DHCP、UDP、IP 与以太网

<a id="b2"></a>

假设 Bob 启动笔记本电脑，然后给它接上一根连着学校以太网交换机的以太网电缆，交换机又连接到学校的路由器，如 [图 6.34](net-6-7.md#b4) 所示。学校的路由器连接到一家 ISP，本例中为 comcast.net。在这个例子中，由 comcast.net 为学校提供 DNS 服务，因此 DNS 服务器位于 Comcast 的网络中，校内网络中没有这台服务器。我们假设 DHCP 服务器运行在路由器内部，这也是常见的做法。

<a id="b4"></a>

![图 6.34 · 一次 Web 页面请求的历程 — 学校网络中的笔记本经交换机和网关访问 Comcast 的 DNS 服务器以及 Google 的 Web 服务器。箭头旁的编号对应正文中的操作步骤。原图学校网段标作 68.80.2.0/24，正文第 5 和第 7 步写作 68.85.2.0/24。](../../assets/net/drawings/fig-6-34-zh.svg)

> 校注　图 6.34 把学校网段标为 68.80.2.0/24，第 5、7 步写的是 68.85.2.0/24。后者与笔记本的地址 68.85.2.101 一致。图中保留原标注。

<a id="b3"></a>

[图 6.34](net-6-7.md#b4)： 一次 Web 页面请求的历程——网络环境与各项操作

> 校注　图中校园网标为 68.80.2.0/24，笔记本和网关分别标为 68.85.2.101 和 68.85.2.1。按图示的 /24 前缀长度，这两个地址都不在图示校园网段内。

<a id="b5"></a>

Bob 刚把笔记本电脑接入网络时，如果没有 IP 地址，他就什么也做不了（例如，不能下载 Web 页面）。因此，Bob 的笔记本电脑执行的第一个与网络有关的操作就是运行 DHCP 协议，从本地 DHCP 服务器获得 IP 地址及其他信息。

<a id="b6"></a>

<strong>1.</strong> Bob 笔记本电脑上的操作系统创建一份 DHCP 请求报文（[第 4.3.3 节](net-4-3.md#b66)），把它放入一个 UDP 报文段（[第 3.3 节](net-3-3.md)），目的端口为 <span style="border-bottom:1px dotted currentColor" data-gap="665-1">67</span>（DHCP 服务器），源端口为 <span style="border-bottom:1px dotted currentColor" data-gap="665-2">68</span>（DHCP 客户）。随后，将 UDP 报文段放入一个 IP 数据报（[第 4.3.1 节](net-4-3.md#b2)），目的 IP 地址为广播地址 <span style="border-bottom:1px dotted currentColor" data-gap="665-3">（255.255.255.255）</span>，源 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="665-4">0.0.0.0</span>，因为 Bob 的笔记本电脑还没有 IP 地址。

> 另见　[第 4.3.2 节](net-4-3.md#b17) 主机通过 DHCP 请求地址的过程

<a id="b7"></a>

<strong>2.</strong> 接着，把包含 DHCP 请求报文的 IP 数据报放入一个以太网帧（[第 6.4.2 节](net-6-4.md#b40)）。该以太网帧的目的 MAC 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="666-1">FF:FF:FF:FF:FF:FF</span>，以便将帧广播到连接在交换机上的所有设备（希望其中就有一台 DHCP 服务器）。帧的源 MAC 地址为 Bob 的笔记本电脑的 MAC 地址 <span style="border-bottom:1px dotted currentColor" data-gap="666-2">00:16:D3:23:68:8A</span>。

> 中文第 8 版第 356 页　（仅供参校）第 8 版此处封装 DHCP 请求的以太网帧采用广播目的地址 FF:FF:FF:FF:FF:FF。

<a id="b8"></a>

<strong>3.</strong> 这个包含 DHCP 请求的广播以太网帧，是 Bob 的笔记本电脑向以太网交换机发送的第一帧。交换机通过所有输出端口广播收到的帧，包括连接路由器的端口。

<a id="b9"></a>

<strong>4.</strong> 路由器从 MAC 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="666-3">00:22:6B:45:1F:1B</span> 的接口接收到包含 DHCP 请求的广播以太网帧，从帧中取出 IP 数据报。数据报的广播目的 IP 地址表明，这个 IP 数据报应交由本结点的上层协议处理。于是，数据报的有效载荷（一个 UDP 报文段）经多路分解（[第 3.2 节](net-3-2.md)）向上交给 UDP，再从 UDP 报文段中取出 DHCP 请求报文。现在，DHCP 服务器得到了 DHCP 请求报文。

<a id="b10"></a>

<strong>5.</strong> 假设运行在路由器中的 DHCP 服务器可以从 CIDR（[第 4.3.3 节](net-4-3.md#b66)）地址块 <span style="border-bottom:1px dotted currentColor" data-gap="666-4">68.85.2.0/24</span> 中分配 IP 地址。在这个例子中，学校内部使用的所有 IP 地址因而都位于 Comcast 的地址块内。假设 DHCP 服务器给 Bob 的笔记本电脑分配地址 <span style="border-bottom:1px dotted currentColor" data-gap="666-5">68.85.2.101</span>。DHCP 服务器创建一份 DHCP ACK 报文（[第 4.3.3 节](net-4-3.md#b66)），其中包含这个 IP 地址，以及 DNS 服务器的 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="666-6">（68.87.71.226）</span>、默认网关路由器的 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="666-7">（68.85.2.1）</span> 和子网地址块 <span style="border-bottom:1px dotted currentColor" data-gap="666-8">68.85.2.0/24</span>（等价于“网络掩码”）。DHCP 报文被放入一个 UDP 报文段，UDP 报文段被放入一个 IP 数据报，IP 数据报又被放入一个以太网帧。该以太网帧的源 MAC 地址是路由器连接家庭网络的接口的 MAC 地址 <span style="border-bottom:1px dotted currentColor" data-gap="666-9">（00:22:6B:45:1F:1B）</span>，目的 MAC 地址是 Bob 的笔记本电脑的 MAC 地址 <span style="border-bottom:1px dotted currentColor" data-gap="666-10">（00:16:D3:23:68:8A）</span>。

> 中文第 8 版第 356 页　（仅供参校）第 8 版中 DHCP 服务器的地址池和 DHCP ACK 给出的子网地址块均为 68.85.2.0/24，分给 Bob 的地址为 68.85.2.101。

> 另见　[第 4.3.2 节](net-4-3.md#b17) CIDR 地址块与 DHCP 确认报文

<a id="b11"></a>

<strong>6.</strong> 路由器把包含 DHCP ACK 的以太网帧以单播方式发送给交换机。由于交换机具有自学习功能（[第 6.4.3 节](net-6-4.md#b73)），先前又从 Bob 的笔记本电脑收到过一个以太网帧（其中包含 DHCP 请求），所以它知道，发往 <span style="border-bottom:1px dotted currentColor" data-gap="667-1">00:16:D3:23:68:8A</span> 的帧只应转发到连接 Bob 的笔记本电脑的那个输出端口。

<a id="b12"></a>

<strong>7.</strong> Bob 的笔记本电脑收到包含 DHCP ACK 的以太网帧，从帧中取出 IP 数据报，从 IP 数据报中取出 UDP 报文段，再从 UDP 报文段中取出 DHCP ACK 报文。随后，Bob 的 DHCP 客户记录下自己的 IP 地址以及 DNS 服务器的 IP 地址。它还把默认网关的地址写入自己的 IP 转发表（[第 4.1 节](net-4-1.md)）。凡是目的地址不在本机所属子网 <span style="border-bottom:1px dotted currentColor" data-gap="667-2">68.85.2.0/24</span> 内的数据报，Bob 的笔记本电脑都会发给默认网关。至此，Bob 的笔记本电脑已经初始化了它的网络 <span style="border-bottom:1px dotted currentColor" data-gap="667-3">组件，可以开始获取网页了。（这个例子只用到了第 4 章所述 DHCP 四个步骤中的最后两步。）</span>

> 另见　[第 4 章](net-4.md) 第 4.3.2 节中的 DHCP 四步交互

<a id="b13"></a>

## 6.7.2 继续准备——DNS 与 ARP

<a id="b14"></a>

当 Bob 在 Web 浏览器中键入 www.google.com 的 URL 时，就启动了一长串事件，最终 Google 的主页将显示在他的 Web 浏览器中。Bob 的 Web 浏览器首先着手创建一个 TCP 套接字（[第 2.7 节](net-2-7.md)），用它向 www.google.com 发送 HTTP 请求（[第 2.2 节](net-2-2.md)）。为了创建这个套接字，Bob 的笔记本电脑需要知道 www.google.com 的 IP 地址。我们在 [第 2.5 节](net-2-5.md) 中学过，这种将名称转换为 IP 地址的服务由 DNS 协议提供。

> 另见　[第 2.6.2 节](net-2-6.md#b56) TCP 客户如何创建套接字 · [第 2.4 节](net-2-4.md) DNS 如何将主机名解析为 IP 地址

<a id="b15"></a>

<strong>8.</strong> 于是，Bob 笔记本电脑上的操作系统创建一份 DNS 查询报文（[第 2.5.3 节](net-2-5.md#b11)），把字符串“www.google.com” 放入 DNS 报文的问题部分。接着，这份 DNS 报文被放入一个目的端口为 <span style="border-bottom:1px dotted currentColor" data-gap="668-1">53</span>（DNS 服务器）的 UDP 报文段。然后，UDP 报文段被放入一个 IP 数据报，其目的 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="668-2">68.87.71.226</span>（第 5 步中通过 DHCP ACK 返回的 DNS 服务器地址），源 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="668-3">68.85.2.101</span>。

> 中文第 8 版第 357 页　（仅供参校）第 8 版中，承载 DNS 查询的 UDP 报文段的目的端口为 53。

> 另见　[第 2.4.3 节](net-2-4.md#b49) DNS 查询报文中的问题区

<a id="b16"></a>

<strong>9.</strong> 随后，Bob 的笔记本电脑把包含 DNS 查询报文的数据报放入一个以太网帧。这一帧将在链路层寻址，发送到 Bob 所在学校网络中的网关路由器。然而，虽然 Bob 的笔记本电脑已经通过上面第 5 步中的 DHCP ACK 报文知道了学校网关路由器的 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="668-4">（68.85.2.1）</span>，却还不知道它的 MAC 地址。为了获得网关路由器的 MAC 地址，Bob 的笔记本电脑需要使用 ARP 协议（[第 6.4.1 节](net-6-4.md#b3)）。

<a id="b17"></a>

<strong>10.</strong> Bob 的笔记本电脑创建一份目标 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="668-5">68.85.2.1</span>（默认网关）的 ARP 查询报文，将它放入一个目的地址为广播地址 <span style="border-bottom:1px dotted currentColor" data-gap="668-6">FF:FF:FF:FF:FF:FF</span> 的以太网帧，再把该帧发送给交换机。交换机将该帧交付给所有与它相连的设备，包括网关路由器。

> 中文第 8 版第 357 页　（仅供参校）第 8 版对默认网关 68.85.2.1 发出 ARP 查询时，目的 MAC 地址为 FF:FF:FF:FF:FF:FF，应答中的网关 MAC 地址为 00:22:6B:45:1F:1B。

<a id="b18"></a>

<strong>11.</strong> 网关路由器从连接校园网的接口收到包含 ARP 查询报文的帧，发现 ARP 报文中的目标 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="668-7">68.85.2.1</span> 与自己这个接口的 IP 地址相匹配。于是，网关路由器准备一份 ARP 应答，指出自己的 MAC 地址 <span style="border-bottom:1px dotted currentColor" data-gap="668-8">00:22:6B:45:1F:1B</span> 对应于 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="668-9">68.85.2.1</span>。它把 ARP 应答报文放入一个目的地址为 <span style="border-bottom:1px dotted currentColor" data-gap="668-10">00:16:D3:23:68:8A</span>（Bob 的笔记本电脑）的以太网帧，将帧发送给交换机，交换机再把帧交付给 Bob 的笔记本电脑。

<a id="b19"></a>

<strong>12.</strong> Bob 的笔记本电脑收到包含 ARP 应答报文的帧，从 ARP 应答报文中取出网关路由器的 MAC 地址 <span style="border-bottom:1px dotted currentColor" data-gap="669-1">（00:22:6B:45:1F:1B）</span>。

<a id="b20"></a>

<strong>13.</strong> 现在，Bob 的笔记本电脑（终于！）可以把网关路由器的 MAC 地址填入包含 DNS 查询的以太网帧的目的地址字段了。注意，这个帧中的 IP 数据报的目的 IP 地址是 <span style="border-bottom:1px dotted currentColor" data-gap="669-2">68.87.71.226</span>（DNS 服务器），而帧的目的地址是 <span style="border-bottom:1px dotted currentColor" data-gap="669-3">00:22:6B:45:1F:1B（网关路由器）。Bob 的笔记本电脑把这个帧发送给交换机，交换机再把它交付给网关路由器</span>。

<a id="b21"></a>

## 6.7.3 继续准备——到 DNS 服务器的域内路由选择

<a id="b22"></a>

<strong>14.</strong> 网关路由器收到帧，取出包含 DNS 查询的 IP 数据报。路由器根据该数据报的目的地址 <span style="border-bottom:1px dotted currentColor" data-gap="669-4">（68.87.71.226）</span> 查找转发表，确定应将数据报发送到 [图 6.34](net-6-7.md#b4) 中 Comcast 网络最左边的路由器。于是，把 IP 数据报放入一个链路层帧中，帧的格式适用于连接学校路由器和 Comcast 最左边路由器的链路，再通过这条链路发送该帧。

<a id="b23"></a>

<strong>15.</strong> Comcast 网络最左边的路由器收到帧，取出 IP 数据报，检查数据报的目的地址 <span style="border-bottom:1px dotted currentColor" data-gap="669-5">（68.87.71.226）</span>，再根据自己的转发表确定应从哪个输出接口把数据报转发到 DNS 服务器方向。这张转发表由 Comcast 的域内路由选择协议（如 RIP、OSPF 或 IS-IS，见 [第 5.3 节](net-5-3.md)）以及因特网的域间路由选择协议 BGP（[第 5.4 节](net-5-4.md)）共同填充。

<a id="b24"></a>

<strong>16.</strong> 包含 DNS 查询的 IP 数据报最终到达 DNS 服务器。DNS 服务器取出 DNS 查询报文，在自己的 DNS 数据库（[第 2.5 节](net-2-5.md)）中查找名称 www.google.com，找到包含 www.google.com 的 IP 地址 <span style="border-bottom:1px dotted currentColor" data-gap="670-1">（64.233.169.105）</span> 的 DNS 资源记录（假设 DNS 服务器当前缓存了这条记录）。回想一下，这条缓存数据最初来自 google.com 的权威 DNS 服务器（[第 2.5.2 节](net-2-5.md#b6)）。DNS 服务器构造一份包含该主机名到 IP 地址映射的 DNS 应答报文，将其放入一个 UDP 报文段，再把报文段放入一个发往 Bob 的笔记本电脑 <span style="border-bottom:1px dotted currentColor" data-gap="670-2">（68.85.2.101）</span> 的 IP 数据报。这个数据报将经 Comcast 网络转发回学校的路由器，再从那里经以太网交换机到达 Bob 的笔记本电脑。

> 另见　[第 2.4 节](net-2-4.md) DNS 数据库中的资源记录 · [第 2.4.2 节](net-2-4.md#b20) 权威 DNS 服务器与 DNS 缓存

<a id="b25"></a>

<strong>17.</strong> Bob 的笔记本电脑从 DNS 报文中取出服务器 www.google.com 的 IP 地址。经过这么多步骤，Bob 的笔记本电脑终于准备好联系 www.google.com 服务器了！

<a id="b26"></a>

## 6.7.4 Web 客户端与服务器的交互——TCP 与 HTTP

<a id="b27"></a>

<strong>18.</strong> 现在，Bob 的笔记本电脑已经有了 www.google.com 的 IP 地址，可以创建 TCP 套接字（[第 2.7 节](net-2-7.md)），用它向 www.google.com 发送 HTTP GET 报文（[第 2.2.3 节](net-2-2.md#b34)）。Bob 创建 TCP 套接字时，他的笔记本电脑中的 TCP 必须先与 www.google.com 中的 TCP 进行三次握手（[第 3.5.6 节](net-3-5.md#b114)）。因此，Bob 的笔记本电脑首先创建一个目的端口为 <span style="border-bottom:1px dotted currentColor" data-gap="670-3">80</span>（用于 HTTP）的 TCP SYN 报文段，把这个 TCP 报文段放入一个目的 IP 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="670-4">64.233.169.105</span>（www.google.com）的 IP 数据报，再把数据报放入一个目的 MAC 地址为 <span style="border-bottom:1px dotted currentColor" data-gap="670-5">00:22:6B:45:1F:1B</span>（网关路由器）的帧中，并把帧发送给交换机。

> 另见　[第 2.6.2 节](net-2-6.md#b56) TCP 客户如何创建套接字

<a id="b28"></a>

<strong>19.</strong> 与上面的第 14 至 16 步一样，学校网络、Comcast 网络和 Google 网络中的路由器分别利用各自的转发表，把包含 TCP SYN 的数据报向 www.google.com 转发。回想一下，决定如何通过 Comcast 网络和 Google 网络之间的域间链路转发分组的那些路由器转发表项，是由 BGP 协议（[第 5 章](net-5.md)）确定的。

<a id="b29"></a>

<strong>20.</strong> 包含 TCP SYN 的数据报最终到达 www.google.com。从数据报中取出 TCP SYN 报文，经多路分解将其交给与端口 <span style="border-bottom:1px dotted currentColor" data-gap="671-1">80</span> 关联的迎接套接字。随后，为 Google HTTP 服务器与 Bob 的笔记本电脑之间的 TCP 连接创建一个连接套接字（[第 2.6 节](net-2-6.md)）。接着生成一个 TCP SYNACK（[第 3.5.6 节](net-3-5.md#b114)）报文段，把它放入一个发往 Bob 的笔记本电脑的数据报中，最后将数据报放入一个链路层帧，帧的格式适用于连接 www.google.com 和它的第一跳路由器的链路。

<a id="b30"></a>

<strong>21.</strong> 包含 TCP SYNACK 报文段的数据报依次经过 Google、康卡斯特和学校的网络转发，最终到达鲍勃笔记本电脑中的以太网控制器。在操作系统内部，数据报被分解到步骤 18 中创建的 TCP 套接字，该套接字随即进入已连接状态。

<a id="b31"></a>

<strong>22.</strong> 现在，鲍勃笔记本电脑上的套接字（终于！）可以向 www.google.com 发送字节了。鲍勃的浏览器创建一条 HTTP GET 报文（见 [第 2.2.3 节](net-2-2.md#b34)），其中包含要获取的 URL。接着，HTTP GET 报文被写入套接字，成为一个 TCP 报文段的有效载荷。与上面的步骤 18 至 20 一样，这个 TCP 报文段被装入数据报，发送并交付给 www.google.com。

<a id="b32"></a>

<strong>23.</strong> www.google.com 上的 HTTP 服务器从 TCP 套接字读取 HTTP GET 报文，创建一条 HTTP 响应报文（见 [第 2.2 节](net-2-2.md)），把所请求的网页内容放入 HTTP 响应报文的主体中，然后将报文送入 TCP 套接字。

<a id="b33"></a>

<strong>24.</strong> 包含 HTTP 回答报文的数据报经过 Google、康卡斯特和学校的网络转发，到达鲍勃的笔记本电脑。鲍勃的 Web 浏览器程序从套接字读取 HTTP 响应，从响应主体中提取网页的 HTML 内容，终于（可算是终于！）显示出了网页！

<a id="b34"></a>

上面这个场景涵盖了相当多的网络知识！如果你已经理解了上例的大部分或全部内容，那么和第一次读到 [第 1.1 节](net-1-1.md) 时相比，你已经走了很远。那时我们写道，“本书的大部分内容都与计算机网络协议有关”，你可能还在琢磨协议究竟是什么呢！上面的例子看似十分详细，但我们仍然略去了在公共因特网上可能遇到的一些其他协议（如学校网关路由器上运行的 NAT、以无线方式接入校园网的协议、用于访问校园网或加密报文段及数据报的安全协议、网络管理协议），以及其他一些需要考虑的因素（如 Web 缓存和 DNS 层次结构）。本书第二部分将介绍其中一些主题以及更多内容。

<a id="b35"></a>

最后要指出的是，上面的例子既从整体上综合考察了本书第一部分学过的许多协议，又非常具体地展现了它们的工作细节。这个例子更侧重于“怎样做”，对“为什么这样做”涉及得少一些。如果想更广泛、更深入地思考网络协议设计的一般问题，不妨重读 [第 4.5 节](net-4-5.md) 中的“因特网的体系结构原则”以及其中引用的文献。
