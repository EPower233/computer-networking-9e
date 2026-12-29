# 3.2 多路复用与多路分解

原版第 256–265 页 · [English](../en/net-3-2.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](../../../双语书架.html#read/net-3-2)

参校 · 中文第 8 版第 141 页 · 3.2 多路复用与多路分解

<a id="b0"></a>

本节讨论传输层的多路复用和多路分解，即如何把网络层提供的主机间交付服务，扩展为支持主机上运行的应用的进程间交付服务。为了让讨论更加具体，我们将结合因特网来介绍这项基本的传输层服务。不过，需要强调的是，所有计算机网络都需要多路复用和多路分解服务。

<a id="b1"></a>

在目的主机上，传输层从紧邻的下层即网络层接收报文段。传输层负责把这些报文段中的数据交付给主机上运行的相应应用进程。我们来看一个例子。假设你正坐在计算机前，一边下载 Web 页面，一边进行一个 Zoom 会话和两个 ssh 会话。这样，一共有四个网络应用进程在运行，分别是两个 ssh 进程、一个 Zoom 进程和一个 HTTP 进程。当计算机中的传输层从下面的网络层收到数据时，需要把收到的数据送往这四个进程中的一个。现在我们来看看这是怎样做到的。

<a id="b2"></a>

首先回顾一下 [第 2.6 节](net-2-6.md) 的内容。一个进程（作为网络应用的一部分）可以有一个或多个套接字。这些套接字就像一扇扇门，数据通过它们从网络进入进程，也通过它们从进程进入网络。因此，如 [图 3.2](net-3-2.md#b4) 所示，接收主机中的传输层实际上先把数据交付给充当中介的套接字，并不直接交付给进程。由于接收主机在任一时刻都可能有不止一个套接字，每个套接字都有一个唯一的标识符。标识符的格式取决于套接字是 UDP 套接字还是 TCP 套接字，稍后我们将讨论这一点。

<a id="b4"></a>

![Figure 3.2: Transport-layer multiplexing and demultiplexing](../../assets/net/pdf7160.jpg)

<a id="b3"></a>

[图 3.2](net-3-2.md#b4)： 传输层的多路复用和多路分解

<a id="b5"></a>

现在我们考虑接收主机如何把到达的传输层报文段送往适当的套接字。每个传输层报文段中都有一组专用于此的字段。在接收端，传输层检查这些字段，确定接收套接字，再把报文段送往该套接字。把传输层报文段中的数据交付给正确套接字的工作，称为多路分解。在源主机上，从不同套接字收集数据块，给每个数据块加上首部信息（以后用于多路分解）并封装成报文段，再把报文段交给网络层的工作，称为多路复用。注意，[图 3.2](net-3-2.md#b4) 中间那台主机的传输层必须把下面网络层送来的报文段多路分解到上面的进程 <span style="border-bottom:1px dotted currentColor" data-gap="257-1"><em>P</em><sub>1</sub></span> 或 <span style="border-bottom:1px dotted currentColor" data-gap="257-2"><em>P</em><sub>2</sub></span>。具体做法是把到达的报文段中的数据送往相应进程的套接字。中间那台主机的传输层还必须从这些套接字收集待发数据，组成传输层报文段，再把这些报文段向下交给网络层。 尽管我们是结合因特网传输协议来介绍多路复用和多路分解的，但有一点很重要。只要某一层（无论是传输层还是其他层）的同一个协议被紧邻上层的多个协议使用，就需要考虑多路复用和多路分解问题。

<a id="b6"></a>

为了说明多路分解的工作，我们再来看看上一节中家庭的比喻。每个孩子都用自己的名字来标识。Bill 从邮递员那里收到一批信件后，先看每封信是寄给谁的，再亲手把信交给自己的兄弟姐妹，这就完成了多路分解操作。Ann 从兄弟姐妹那里收集信件，再把收齐的信交给邮递员时，完成的就是多路复用操作。

<a id="b7"></a>

了解了传输层多路复用和多路分解各自的作用后，我们来看看主机实际上如何完成这些工作。从上面的讨论可知，传输层多路复用有两个要求。（1）套接字要有唯一的标识符。（2）每个报文段都要有专门的字段，指明该报文段应交付给哪个套接字。[图 3.3](net-3-2.md#b9) 所示的这两个专用字段就是源端口号字段和目的端口号字段。（UDP 和 TCP 报文段还包含其他字段，本章后面几节将讨论这些字段。）每个端口号都是一个 <span style="border-bottom:1px dotted currentColor" data-gap="258-1">16 位</span> 的数，取值范围为 <span style="border-bottom:1px dotted currentColor" data-gap="258-2">0</span> 至 <span style="border-bottom:1px dotted currentColor" data-gap="258-3">65535</span>。从 <span style="border-bottom:1px dotted currentColor" data-gap="258-4">0</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="258-5">1023</span> 的端口号称为熟知端口号，其使用受到限制，即保留给 HTTP（使用端口号 <span style="border-bottom:1px dotted currentColor" data-gap="258-6">80</span>）和 FTP（使用端口号 <span style="border-bottom:1px dotted currentColor" data-gap="258-7">21</span>）等众所周知的应用层协议使用。RFC <span style="border-bottom:1px dotted currentColor" data-gap="258-8">1700</span> 列出了熟知端口号的清单，更新后的清单可在 http://www.iana.org 查到 \[RFC 3232\]。开发新应用时（例如 [第 2.6 节](net-2-6.md) 中开发的简单应用），我们必须为应用分配一个端口号。

> 中文第 8 版第 142 页　旧版把端口号写作 16 比特整数，范围为 0 至 65535。其中 0 至 1023 为周知端口号，举例包括 HTTP 的 80 和 FTP 的 21。

<a id="b9"></a>

<table><caption>32 比特</caption><tbody><tr><td>源端口号</td><td>目的端口号</td></tr><tr><td colspan="2">其他首部字段</td></tr><tr><td colspan="2">应用数据（报文）</td></tr></tbody></table>

<a id="b8"></a>

[图 3.3](net-3-2.md#b9)： 传输层报文段中的源端口号字段和目的端口号字段

<a id="b10"></a>

现在，传输层可以怎样实现多路分解服务应该已经很清楚了。可以给主机中的每个套接字分配一个端口号，当报文段到达主机时，传输层检查报文段中的目的端口号，把报文段送往相应的套接字。报文段中的数据随后通过套接字进入与之关联的进程。我们将看到，UDP 基本上就是这样做的。不过，正如我们也将看到的，TCP 中的多路复用和多路分解要稍微复杂一些。

<a id="b11"></a>

### UDP 的无连接多路复用与多路分解

<a id="b12"></a>

回顾 [第 2.6.1 节](net-2-6.md#b6) 可知，运行在主机上的 Python 程序可以用下面这行代码创建一个 UDP 套接字

<a id="b13"></a>

```
clientSocket = socket(AF_INET, SOCK_DGRAM)
```

<a id="b14"></a>

以这种方式创建 UDP 套接字时，传输层会自动给该套接字分配一个端口号。具体来说，传输层会从 <span style="border-bottom:1px dotted currentColor" data-gap="259-1">1024</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="259-2">65535</span> 的范围内选取一个主机中其他 UDP 端口当前都没有使用的端口号。另一种做法是，在 Python 程序中创建套接字之后再加一行代码，通过套接字的 bind() 方法把一个指定的端口号（比如 <span style="border-bottom:1px dotted currentColor" data-gap="259-3">19157</span>）与这个 UDP 套接字关联起来。

> 中文第 8 版第 142 页　旧版示例从 1024 至 65535 中选取本机尚未使用的 UDP 端口号。这个示例不表示所有系统都采用相同的自动分配范围。

<a id="b15"></a>

```
clientSocket.bind((’’, 19157))
```

<a id="b16"></a>

如果编写代码的应用开发者实现的是某个“熟知协议”的服务器端，就必须分配相应的熟知端口号。应用的客户端通常让传输层自动分配端口号（这一过程对应用透明），服务器端则指定一个特定的端口号。

<a id="b17"></a>

给 UDP 套接字分配了端口号之后，我们现在就可以准确地描述 UDP 的多路复用和多路分解了。假设主机 A 中使用 UDP 端口 <span style="border-bottom:1px dotted currentColor" data-gap="259-4">19157</span> 的一个进程想把一块应用数据发送给主机 B 中使用 UDP 端口 <span style="border-bottom:1px dotted currentColor" data-gap="259-5">46428</span> 的一个进程。主机 A 的传输层创建一个传输层报文段，其中包含应用数据、源端口号 <span style="border-bottom:1px dotted currentColor" data-gap="260-1">（19157）</span>、目的端口号 <span style="border-bottom:1px dotted currentColor" data-gap="260-2">（46428）</span> 以及另外两个值（稍后会讨论，这里暂时用不着）。传输层随后把生成的报文段交给网络层。网络层将报文段封装在 IP 数据报中，并尽最大努力将其交付给接收主机。如果报文段到达接收主机 B，接收主机的传输层就会检查报文段中的目的端口号 <span style="border-bottom:1px dotted currentColor" data-gap="260-3">（46428）</span>，并把报文段交给端口号 <span style="border-bottom:1px dotted currentColor" data-gap="260-4">46428</span> 所标识的套接字。请注意，主机 B 可能同时运行着多个进程，每个进程都有自己的 UDP 套接字和关联的端口号。当 UDP 报文段从网络到达时，主机 B 通过检查每个报文段的目的端口号，把它交给相应的套接字（即进行多路分解）。

<a id="b18"></a>

特别要注意的是，一个 UDP 套接字由目的 IP 地址和目的端口号组成的二元组唯一确定。因此，如果两个 UDP 报文段的源 IP 地址和源端口号有一项或两项不同，但目的 IP 地址和目的端口号都相同，那么这两个报文段就会通过同一个目的套接字交给同一个目的进程。

<a id="b19"></a>

现在你可能在想，源端口号有什么用呢？如 [图 3.4](net-3-2.md#b21) 所示，在 A 发往 B 的报文段中，源端口号是“回信地址”的一部分。当 B 要向 A 回送报文段时，B 发往 A 的报文段的目的端口号，就取自 A 发往 B 的报文段的源端口号。（完整的回信地址由 A 的 IP 地址和源端口号组成。）例如，回想一下 [第 2.7 节](net-2-7.md) 中学习过的 UDP 服务器程序。在 `UDPServer.py` 中，服务器使用 `recvfrom()` 方法，从客户端发来的报文段中提取客户端的端口号（即源端口号），然后向客户端发送一个新报文段，在这个新报文段中使用提取出的源端口号作为目的端口号。

> 另见　[第 2.6.1 节](net-2-6.md#b6) UDPServer.py 中的 recvfrom() 调用

<a id="b21"></a>

![Figure 3.4: The inversion of source and destination port numbers](../../assets/net/pdf7291.jpg)

**图中表格**

端口号

| 方向 | 源端口 | 目的端口 |
| --- | --- | --- |
| A → B | 19157 | 46428 |
| B → A | 46428 | 19157 |

<a id="b20"></a>

[图 3.4](net-3-2.md#b21)： 源端口号和目的端口号的对调

<a id="b22"></a>

### TCP 的面向连接多路复用与多路分解

<a id="b23"></a>

要理解 TCP 的多路分解，我们得仔细考察 TCP 套接字和 TCP 连接的建立过程。TCP 套接字与 UDP 套接字的一个细微区别是，TCP 套接字由一个四元组标识，即（源 IP 地址，源端口号，目的 IP 地址，目的端口号）。因此，当 TCP 报文段从网络到达一台主机时，主机会利用全部 4 个值将报文段交给相应的套接字（即进行多路分解）。特别是，与 UDP 不同，如果到达的两个 TCP 报文段的源 IP 地址或源端口号不同，那么即使它们的目的 IP 地址和目的端口号都相同，也会被交给两个不同的套接字（携带初始连接建立请求的 TCP 报文段除外）。为了进一步理解这一点，我们再来看看 [第 2.6.2 节](net-2-6.md#b56) 中 TCP 客户机–服务器编程的例子。

<a id="b24"></a>

- TCP 服务器应用有一个“欢迎套接字”，在 <span style="border-bottom:1px dotted currentColor" data-gap="261-1">12000</span> 号端口上等待 TCP 客户端发来的连接建立请求（见 [图 2.24](net-2-6.md#b66)）。

<a id="b25"></a>

- TCP 客户端用下面几行代码创建一个套接字，并发送请求建立连接的报文段。

<a id="b26"></a>

```
clientSocket = socket(AF_INET, SOCK_STREAM)
clientSocket.connect((serverName,12000))
```

<a id="b27"></a>

- 连接建立请求其实就是一个 TCP 报文段，其目的端口号为 <span style="border-bottom:1px dotted currentColor" data-gap="262-1">12000</span>，TCP 首部中一个专用于建立连接的比特被置为 1（见 [第 3.5 节](net-3-5.md)）。该报文段还包含客户端选择的源端口号。

<a id="b28"></a>

- 运行服务器进程的主机操作系统收到目的端口为 <span style="border-bottom:1px dotted currentColor" data-gap="262-2">12000</span> 的连接请求报文段时，会找到正在 <span style="border-bottom:1px dotted currentColor" data-gap="262-3">12000</span> 号端口上等待接受连接的服务器进程。随后，服务器进程创建一个新的套接字。

<a id="b29"></a>

```
connectionSocket, addr = serverSocket.accept()
```

<a id="b30"></a>

- 同时，服务器的传输层会记下与该连接请求报文段有关的 4 个值，即（1）报文段中的源端口号，（2）源主机的 IP 地址，（3）报文段中的目的端口号，以及（4）服务器自己的 IP 地址。新创建的连接套接字就由这 4 个值标识。此后到达的所有报文段，只要其源端口、源 IP 地址、目的端口和目的 IP 地址与这 4 个值匹配，就会被分解到这个套接字。现在 TCP 连接已经建立，客户端和服务器可以相互发送数据了。

<a id="b31"></a>

服务器主机可以同时支持许多 TCP 连接套接字，每个套接字都关联着一个进程，并由各自的四元组标识。当 TCP 报文段到达主机时，主机利用全部 4 个字段（源 IP 地址、源端口、目的 IP 地址、目的端口）将报文段交给相应的套接字（即进行多路分解）。

<a id="b32"></a>

### 安全专题

<a id="b33"></a>

#### 端口扫描

<a id="b34"></a>

我们已经看到，服务器进程会在开放的端口上耐心等待远程客户端与它联系。有些端口专为熟知的应用保留（如 Web、FTP、DNS 和 SMTP 服务器），另一些端口则按惯例由某些流行应用使用（例如，Microsoft Windows SQL 服务器在 UDP 端口 <span data-gap="263-1">[…]</span> 上监听请求）。因此，如果确定某台主机上的一个端口是开放的，就有可能把该端口与主机上运行的某个特定应用对应起来。这对系统管理员很有用，因为他们常常想知道自己网络中的主机正在运行哪些网络应用。不过，攻击者为了“踩点”，也想知道目标主机上开放了哪些端口。如果发现一台主机上运行着存在已知安全缺陷的应用，那么这台主机就容易遭受攻击。例如，曾经有一种在 <span data-gap="263-2">[…]</span> 号端口监听的 SQL 服务器存在缓冲区溢出漏洞，使远程用户能够在有漏洞的主机上执行任意代码，Slammer 蠕虫利用的正是这一缺陷 \[Kristoff 2023\]。

<a id="b35"></a>

确定哪些应用在哪些端口上监听是一项相对容易的工作。事实上，有许多称为端口扫描器的公有领域程序专门做这件事。其中使用最广泛的可能是 nmap，可以从 http://nmap.org 免费获得，大多数 Linux 发行版也都包含这个程序。对于 TCP，nmap 依次扫描各端口，查找接受 TCP 连接的端口。对于 UDP，nmap 同样依次扫描各端口，查找对发出的 UDP 报文段作出响应的 UDP 端口。在这两种情况下，nmap 都会返回一个端口列表，列明端口是开放、关闭还是不可达。运行 nmap 的主机可以尝试扫描因特网上任何地方的任意目标主机。

<a id="b36"></a>

[图 3.5](net-3-2.md#b38) 展示了这种情况。主机 C 向服务器 B 发起两个 HTTP 会话，主机 A 向 B 发起一个 HTTP 会话。主机 A、主机 C 和服务器 B 各有自己唯一的 IP 地址，分别记作 A、C 和 B。主机 C 为它的两条 HTTP 连接分配了不同的源端口号（<span style="border-bottom:1px dotted currentColor" data-gap="264-1">26145</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="264-2">7532</span>）。由于主机 A 和主机 C 彼此独立地选择源端口号，因此 A 也可能为自己的 HTTP 连接分配源端口号 <span style="border-bottom:1px dotted currentColor" data-gap="264-3">26145</span>。但这不会造成问题，因为这两条连接的源 IP 地址不同，所以即使它们的源端口号相同，服务器 B 仍能正确地进行多路分解。

<a id="b38"></a>

![Figure 3.5: Two clients, using the same destination port number (80) to communicate with the same Web server application](../../assets/net/pdf7368.jpg)

**图中表格**

报文段首部

| 源端口 | 目的端口 | 源 IP | 目的 IP |
| --- | --- | --- | --- |
| 7532 | 80 | C | B |
| 26145 | 80 | C | B |
| 26145 | 80 | A | B |

<a id="b37"></a>

[图 3.5](net-3-2.md#b38)： 两个客户端使用相同的目的端口号（80）与同一个 Web 服务器应用通信

<a id="b39"></a>

### Web 服务器与 TCP

<a id="b40"></a>

结束这部分讨论之前，不妨再谈谈 Web 服务器以及它们如何使用端口号。假设一台主机在 <span style="border-bottom:1px dotted currentColor" data-gap="264-4">80</span> 号端口上运行着一台 Web 服务器，例如 Apache Web 服务器。当客户端（如浏览器）向该服务器发送报文段时，所有报文段的目的端口都为 <span style="border-bottom:1px dotted currentColor" data-gap="265-1">80</span>。具体来说，无论是最初用于建立连接的报文段，还是携带 HTTP 请求报文的报文段，其目的端口都是 <span style="border-bottom:1px dotted currentColor" data-gap="265-2">80</span>。正如刚才所述，服务器借助源 IP 地址和源端口号区分来自不同客户端的报文段。

<a id="b41"></a>

[图 3.5](net-3-2.md#b38) 展示了一台为每条连接创建一个新进程的 Web 服务器。如 [图 3.5](net-3-2.md#b38) 所示，每个进程都有自己的连接套接字，HTTP 请求通过它到达，HTTP 响应也通过它发出。不过，连接套接字与进程之间并不总是一一对应的。事实上，当今的高性能 Web 服务器往往只使用一个进程，每当有新的客户端连接时，便创建一个带有新连接套接字的新线程。（线程可以看作轻量级的子进程。）如果你完成过 [第 2 章](net-2.md) 的第一道编程作业，就已经构建过这样一台 Web 服务器了。对于这样的服务器，在任一时刻，都可能有许多连接套接字（各有不同的标识符）关联到同一个进程。

<a id="b42"></a>

如果客户端和服务器使用持久连接的 HTTP，那么在持久连接的整个存续期间，客户端和服务器都通过同一个服务器套接字交换 HTTP 报文。不过，如果使用非持久连接的 HTTP，那么每次请求与响应都要新建再关闭一条 TCP 连接，因此也要为每次请求与响应新建再关闭一个套接字。如此频繁地创建和关闭套接字，可能严重影响繁忙的 Web 服务器的性能（尽管可以借助多种操作系统技巧缓解这个问题）。对持久连接和非持久连接的 HTTP 所涉及的操作系统问题感兴趣的读者，可以参阅 \[Nielsen 1997; Nahum 2002\]。

<a id="b43"></a>

讨论过传输层的多路复用和多路分解后，接下来我们将讨论因特网的传输协议之一 UDP。下一节将会看到，UDP 在网络层协议的基础上增加的功能，除了多路复用和多路分解服务之外就很少了。
