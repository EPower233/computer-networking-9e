# 2.2 万维网与 HTTP

原版第 153–180 页 · [English](../en/net-2-2.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-2-2.html)

参校 · 中文第 8 版第 82 页 · 2.2 Web 和 HTTP

<a id="b0"></a>

直到 20 世纪 90 年代初，因特网的使用者主要还是研究人员、学者和大学生。他们用因特网登录远程主机，在本地主机与远程主机之间双向传送文件，收发新闻和电子邮件。尽管这些应用当时极其实用（如今依然如此），但在学术界和研究界之外，因特网几乎无人知晓。随后，在 20 世纪 90 年代初，一个重要的新应用登场了，这就是万维网 \[Berners-Lee 1994\]。万维网是第一个引起公众关注的因特网应用。它极大地改变了人们在工作场所内外的交往方式。它使因特网从众多数据网络中的一个，一跃成为事实上独一无二的数据网络。

<a id="b1"></a>

万维网最吸引用户的地方，或许在于它能按需提供服务。用户想要什么，什么时候想要，就能在那时得到所需的内容。这一点与传统广播和电视不同，后者要求用户在内容提供商播出内容时收听或收看。除了按需提供服务之外，万维网还有许多深受人们喜爱的特点。任何人都可以轻而易举地在万维网上发布信息，人人都能以极低的成本成为出版者。超链接和搜索引擎帮助我们在信息的海洋中找到方向。照片和视频给我们带来感官上的刺激。表单、JavaScript、视频以及许多其他手段让我们能与网页和网站交互。此外，万维网及其协议还为生成式人工智能、YouTube、基于 Web 的电子邮件（如 Gmail）以及包括 Instagram 和 Google Maps 在内的大多数移动因特网应用提供了平台。

<a id="b2"></a>

## 2.2.1 HTTP 概述

<a id="b3"></a>

超文本传输协议（HTTP）由 \[RFC 1945\]、\[RFC 7230\]、\[RFC 7540\] 和 \[RFC 9114\] 定义。如今，绝大多数应用都运行在 HTTP 之上，包括网页浏览、流式视频、社交媒体以及客户端与邮件服务器之间的电子邮件收发。智能手机应用通常也通过 HTTP 与服务器通信。

<a id="b4"></a>

HTTP 由两个程序共同实现，即客户端程序和服务器程序。这两个程序运行在不同的端系统上，通过交换 HTTP 报文进行对话。HTTP 规定了这些报文的结构以及客户端和服务器交换报文的方式。在详细讲解 HTTP 之前，我们先回顾几个与万维网有关的术语。

<a id="b5"></a>

网页（也称为文档）由对象组成。对象就是一个能用单个 URL 寻址的文件，例如 HTML 文件、JPEG 图像、JavaScript 文件、CSS 样式表文件或视频片段。大多数网页由一个基本 HTML 文件和若干被引用的对象组成。例如，如果一个网页包含 HTML 文本和 5 幅 JPEG 图像，那么这个网页就有 6 个对象，即基本 HTML 文件加上这 5 幅图像。基本 HTML 文件通过其他对象各自的 URL 引用页面中的这些对象。每个 URL 都有两个组成部分，即存放该对象的服务器的主机名和该对象的路径名。例如，下面这个 URL

> 校注　原页把脚本名和样式表名分别印成 Javascrpt 和 CCS。译文采用 JavaScript 和 CSS。

<a id="b6"></a>

```
http://www.someSchool.edu/someDepartment/picture.gif
```

<a id="b7"></a>

的主机名是 `www.someSchool.edu`，路径名是 `/someDepartment/picture.gif`。由于 Web 浏览器（如 Chrome 和 Edge）实现了 HTTP 的客户端功能，因此在讨论万维网时，我们会交替使用“浏览器”和“客户端”这两个词。Web 服务器实现了 HTTP 的服务器端功能，存放着 Web 对象，其中每个对象都可以用一个 URL 寻址。常用的 Web 服务器有 Apache、Nginx 和 Microsoft Internet Information Server。

<a id="b8"></a>

HTTP 规定了 Web 客户端如何向 Web 服务器请求网页，以及服务器如何将网页传送给客户端。稍后我们将详细讨论客户端与服务器之间的交互，[图 2.6](net-2-2.md#b10) 展示了其基本思路。当用户请求某个网页时（例如单击一个超链接），浏览器就会向服务器发送 HTTP 请求报文，请求该页面中的对象。服务器收到请求后，以包含这些对象的 HTTP 响应报文作答。

<a id="b10"></a>

![图 2.6 · HTTP 的请求与响应过程 — 运行 Edge 的个人计算机和运行 Chrome 的安卓手机分别向 Apache Web 服务器发出 HTTP 请求，服务器向各自的客户返回响应。](../../assets/net/drawings/fig-2-6-zh.svg)

<a id="b9"></a>

[图 2.6](net-2-2.md#b10)： HTTP 的请求与响应过程

<a id="b11"></a>

根据版本的不同，HTTP 可以使用 TCP 或 UDP 作为底层传输协议。使用 UDP 是近些年才出现的做法。我们先假定底层传输协议是 TCP，在此基础上讨论 HTTP。随后在 [第 2.2.7 节](net-2-2.md#b100) 中，我们将讨论运行在 UDP 之上的 HTTP。HTTP 客户端首先发起与服务器的 TCP 连接。连接建立后，浏览器进程和服务器进程通过各自的套接字接口访问 TCP。如 [第 2.1 节](net-2-1.md) 所述，在客户端，套接字接口是客户进程与 TCP 连接之间的门。在服务器端，它是服务器进程与 TCP 连接之间的门。客户端向自己的套接字接口发送 HTTP 请求报文，并从该接口接收 HTTP 响应报文。同样，HTTP 服务器从自己的套接字接口接收请求报文，并将响应报文发送到该接口。客户端一旦将报文送入套接字接口，报文就脱离了客户端的掌控，交到了 TCP“手中”。回想 [第 2.1 节](net-2-1.md) 的内容，TCP 为 HTTP 提供可靠数据传输服务。 这意味着，客户进程发送的每一份 HTTP 请求报文最终都会完好无损地到达服务器。同样，服务器进程发送的每一份 HTTP 响应报文最终也都会完好无损地到达客户。这里我们看到了分层体系结构的一大优点。HTTP 无须担心数据丢失，也无须关心 TCP 如何从网络中的数据丢失或乱序中恢复过来。这些都由 TCP 和协议栈中更低层的协议负责。

<a id="b12"></a>

有一点值得特别注意，服务器向客户发送所请求的文件，却不保存有关该客户的任何状态信息。如果某个客户在几秒钟内两次请求同一个对象，服务器不会回答说刚刚才给它发过这个对象，而是会把该对象再发送一遍，因为它已经完全忘记了自己先前做过什么。由于 HTTP 服务器不保留有关客户的任何信息，我们称 HTTP 为无状态协议。还要指出的是，Web 采用了 [第 2.1 节](net-2-1.md) 所述的客户—服务器应用体系结构。Web 服务器始终处于开机状态，有固定的 IP 地址，所服务的请求可能来自数百万个不同的浏览器。

<a id="b13"></a>

HTTP 经历过许多版本。最初的 HTTP 版本 <span style="border-bottom:1px dotted currentColor" data-gap="156-1">HTTP/1.0</span> 可以追溯到 20 世纪 90 年代初 \[RFC 1945\]。此后，<span style="border-bottom:1px dotted currentColor" data-gap="156-2">HTTP/1.1</span> \[RFC 7320\] 和 <span style="border-bottom:1px dotted currentColor" data-gap="156-3">HTTP/2</span> \[RFC 7540\] 得到了广泛部署。<span style="border-bottom:1px dotted currentColor" data-gap="156-4">HTTP/1.0</span>、<span style="border-bottom:1px dotted currentColor" data-gap="156-5">HTTP/1.1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="156-6">HTTP/2</span> 都运行在 TCP 之上。近来，<span style="border-bottom:1px dotted currentColor" data-gap="156-7">HTTP/3</span> 已实现标准化 \[RFC 9114\]，并正逐渐普及。我们将在 [第 2.2.7 节](net-2-2.md#b100) 中讨论的 <span style="border-bottom:1px dotted currentColor" data-gap="156-8">HTTP/3</span> 运行在 UDP 之上。

<a id="b14"></a>

## 2.2.2 非持久连接与持久连接

<a id="b15"></a>

在许多因特网应用中，客户和服务器要持续通信相当长一段时间，其间客户发出一系列请求，服务器逐一做出响应。视应用及其使用方式而定，这些请求可能接连发出，也可能按固定时间间隔周期性地发出，或是断断续续地发出。当这种客户与服务器之间的交互通过 TCP 进行时，应用开发者需要做出一个重要决定。是为每对请求和响应分别使用一条 TCP 连接，还是让所有请求及其相应的响应都通过同一条 TCP 连接传送？采用前一种方式时，我们说应用使用非持续连接，采用后一种方式时，则说应用使用持续连接。为了深入理解这个设计问题，我们来结合一个具体的应用考察持续连接的优缺点。这个应用就是 HTTP，它既可以使用非持续连接，也可以使用持续连接。

<a id="b16"></a>

### 使用非持久连接的 HTTP

<a id="b17"></a>

我们先来逐步了解一下，使用非持续连接时，如何把一个 Web 页面从服务器传送到客户。假设这个页面由一个基本 HTML 文件和 <span style="border-bottom:1px dotted currentColor" data-gap="157-1">10</span> 幅 JPEG 图像组成，这 <span style="border-bottom:1px dotted currentColor" data-gap="157-2">11</span> 个对象都存放在同一台服务器上。再假设基本 HTML 文件的 URL 为

> 中文第 8 版第 84 页　旧版例中的页面含 1 个基本 HTML 文件和 10 幅 JPEG 图像。非持续连接每次只传送一个对象，取回整页共需 11 条 TCP 连接。

<a id="b18"></a>

```
http://www.someSchool.edu/someDepartment/home.index
```

<a id="b19"></a>

接下来会发生以下这些事。

<a id="b20"></a>

<strong>1.</strong> HTTP 客户进程向服务器 `www.someSchool.edu` 的 <span style="border-bottom:1px dotted currentColor" data-gap="157-3">80</span> 号端口发起一条 TCP 连接。该端口号是 HTTP 的默认端口号。客户和服务器两端各有一个与这条 TCP 连接关联的套接字。

<a id="b21"></a>

<strong>2.</strong> HTTP 客户通过自己的套接字向服务器发送一份 HTTP 请求报文。请求报文中含有路径名 `/someDepartment/home.index`。（下面我们会较为详细地讨论 HTTP 报文。）

<a id="b22"></a>

<strong>3.</strong> HTTP 服务器进程通过自己的套接字收到请求报文，从其存储器（RAM 或磁盘）中取出对象 `/someDepartment/home.index`，将该对象封装到一份 HTTP 响应报文中，再通过自己的套接字把响应报文发送给客户。

<a id="b23"></a>

<strong>4.</strong> HTTP 服务器进程通知 TCP 关闭这条 TCP 连接。（不过，直到 TCP 确信客户已经完整无误地收到了响应报文，它才会真正终止这条连接。）

<a id="b24"></a>

<strong>5.</strong> HTTP 客户收到响应报文。TCP 连接终止。报文表明，封装在其中的对象是一个 HTML 文件。客户从响应报文中取出文件，检查这个 HTML 文件，发现其中有对 <span style="border-bottom:1px dotted currentColor" data-gap="158-1">10</span> 个 JPEG 对象的引用。

<a id="b25"></a>

<strong>6.</strong> 接着，对每个被引用的 JPEG 对象重复前四步。

<a id="b26"></a>

浏览器一边接收 Web 页面，一边将页面显示给用户。两个不同的浏览器对同一个 Web 页面的解释方式（即向用户显示的方式）可能略有不同。客户怎样解释 Web 页面与 HTTP 无关。HTTP 规范（\[RFC 1945\] 和 \[RFC 7540\]）只定义了客户 HTTP 程序与服务器 HTTP 程序之间的通信协议。

<a id="b27"></a>

上述步骤说明了非持续连接的用法。每条 TCP 连接都在服务器发完对象后关闭，连接不会保留下来供其他对象使用。注意，每条非持续 TCP 连接恰好传送一份请求报文和一份响应报文。因此，在这个例子中，用户请求该 Web 页面时，会建立 <span style="border-bottom:1px dotted currentColor" data-gap="158-2">11</span> 条 TCP 连接。

<a id="b28"></a>

在继续讨论之前，让我们先粗略估算一下，从客户请求基本 HTML 文件到客户收完整个文件，需要经过多长时间。为此，我们定义往返时间（RTT），即一个小分组从客户到服务器再返回客户所用的时间。RTT 包括分组传播时延、分组在中间路由器和交换机中的排队时延，以及分组处理时延。（我们在 [第 1.4 节](net-1-4.md) 中讨论过这些时延。）现在考虑用户单击超链接时会发生什么。如 [图 2.7](net-2-2.md#b30) 所示，这个动作会使浏览器发起一条它与 Web 服务器之间的 TCP 连接，其中涉及一次“三次握手”。客户先向服务器发送一个小的 TCP 报文段，服务器用一个小的 TCP 报文段做出确认和应答，最后客户再向服务器发回确认。三次握手的前两步需要一个 RTT。完成前两步之后，客户把 HTTP 请求报文与三次握手的第三步（确认）合在一起，送入 TCP 连接。请求报文一到达服务器，服务器就把 HTML 文件送入 TCP 连接。 这次 HTTP 请求和响应又用去一个 RTT。因此，总响应时间大约为两个 RTT 加上服务器传输 HTML 文件所需的时间。

<a id="b30"></a>

![图 2.7 · 请求并接收 HTML 文件所需的时间 — 建立 TCP 连接用一个 RTT，请求文件到收到第一个比特又用一个 RTT，之后还要加上文件传输时间。](../../assets/net/drawings/fig-2-7-zh.svg)

<a id="b29"></a>

[图 2.7](net-2-2.md#b30)： 粗略估算请求并接收一个 HTML 文件所需的时间

<a id="b31"></a>

### 使用持久连接的 HTTP

<a id="b32"></a>

非持续连接有一些不足之处。首先，每请求一个对象，都必须建立并维护一条全新的连接。对于每条这样的连接，客户和服务器两端都必须分配 TCP 缓冲区并维护 TCP 变量。这可能给 Web 服务器带来沉重的负担，因为它可能正在同时处理来自数百个不同客户的请求。其次，正如刚才所述，每个对象的交付都有两个 RTT 的时延，一个 RTT 用于建立 TCP 连接，另一个 RTT 用于请求和接收对象。

<a id="b33"></a>

采用 <span style="border-bottom:1px dotted currentColor" data-gap="160-1">HTTP/1.1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="160-2">HTTP/2</span> 所用的持续连接时，服务器在发送响应后会保持 TCP 连接打开。同一客户与服务器之间后续的请求和响应可以通过这条连接传送。特别是，整个 Web 页面（在上例中为基本 HTML 文件和 <span style="border-bottom:1px dotted currentColor" data-gap="160-3">10</span> 幅图像）可以通过一条持续的 TCP 连接传送。此外，服务器还可以通过一条持续的 TCP 连接，把存放在该服务器上的多个 Web 页面传送给同一个客户。对这些对象的请求可以采用“流水线”方式发出，即接连发出请求，无须等待先前请求的应答。通常，如果连接有一段时间未被使用（这个超时间隔可以配置），HTTP 服务器就会关闭它。当服务器接连收到请求时，也会接连发回各个对象。

<a id="b34"></a>

## 2.2.3 HTTP 报文格式

<a id="b35"></a>

HTTP 规范 \[RFC 1945; RFC 7230; RFC 7540; RFC 9114\] 定义了 HTTP 报文的格式。HTTP 报文有两类，即请求报文和响应报文，下面分别讨论。

<a id="b36"></a>

### HTTP 请求报文

<a id="b37"></a>

下面给出一份典型的 HTTP 请求报文。

<a id="b38"></a>

```
GET /somedir/page.html HTTP/1.1
Host: www.someschool.edu
Connection: close
User-agent: Mozilla/5.0
Accept-language: fr
```

<a id="b39"></a>

仔细观察这份简单的请求报文，我们能从中了解不少东西。首先，这份报文是用普通的 ASCII 文本写的，所以具备一般计算机知识的人就能读懂。其次，报文共有五行，每行后面都跟着一个回车符和一个换行符。最后一行之后还额外跟着一个回车符和一个换行符。尽管这里的请求报文有五行，但请求报文也可以有多得多的行，或者少到仅有一行。HTTP 请求报文的第一行称为请求行，后续各行称为首部行。请求行有三个字段，即方法字段、URL 字段和 HTTP 版本字段。方法字段可以取若干不同的值，包括 `GET`、`POST`、`HEAD`、`PUT` 和 `DELETE`。绝大多数 HTTP 请求报文使用 `GET` 方法。浏览器请求对象时使用 `GET` 方法，所请求的对象由 URL 字段标识。在本例中，浏览器请求的是对象 `/somedir/page.html`。版本字段的含义不言自明，本例中浏览器实现的是 <span style="border-bottom:1px dotted currentColor" data-gap="161-1">HTTP/1.1</span> 版本。

<a id="b40"></a>

现在看看例子中的首部行。首部行 `Host: www.someschool.edu` 指明了对象所在的主机。你可能觉得，既然已经与该主机建立了 TCP 连接，这个首部行就是多余的。不过，我们将在 [第 2.2.5 节](net-2-2.md#b76) 中看到，Web 代理缓存需要主机首部行提供的信息。浏览器加入 `Connection: close` 首部行，是在告诉服务器，它不想使用持续连接，希望服务器在发完所请求的对象后就关闭连接。`User-agent`: 首部行指明了用户代理，也就是向服务器发出请求的浏览器类型。这里的用户代理是 Mozilla/<span style="border-bottom:1px dotted currentColor" data-gap="161-2">5.0</span>，即 Firefox 浏览器。这个首部行很有用，因为服务器实际上可以向不同类型的用户代理发送同一对象的不同版本。（各个版本使用相同的 URL 寻址。）最后，`Accept-language`: 首部表明，如果服务器上有该对象的法语版本，用户希望优先接收这个版本，否则服务器应发送其默认版本。`Accept-language`: 首部只是 HTTP 提供的众多内容协商首部之一。

<a id="b41"></a>

看过一个例子后，我们再来看看 [图 2.8](net-2-2.md#b43) 所示的请求报文的一般格式。可以看到，一般格式与前面的例子十分接近。不过，你可能已经注意到，首部行（以及额外的回车符和换行符）后面还有一个“实体主体”。使用 `GET` 方法时，实体主体为空，使用 `POST` 方法时，则会用到实体主体。当用户填写表单时，例如向搜索引擎提供搜索词时，HTTP 客户往往使用 `POST` 方法。通过 `POST` 报文，用户依然是在向服务器请求一个 Web 页面，不过该页面的具体内容取决于用户在表单各字段中输入的内容。如果方法字段的值是 `POST`，那么实体主体中就包含用户在表单各字段中输入的内容。

<a id="b43"></a>

| 报文组成 | 字段顺序 |
| --- | --- |
| 请求行 | 方法 `sp` URL `sp` 版本 `cr` `lf` |
| 首部行 | 首部字段名： `sp` 值 `cr` `lf`<br>…<br>首部字段名： `sp` 值 `cr` `lf` |
| 空行 | `cr` `lf` |
| 实体主体 | … |

<a id="b42"></a>

[图 2.8](net-2-2.md#b43)： HTTP 请求报文的一般格式

<a id="b44"></a>

有一点不能漏掉，由表单生成的请求并非一定要用 `POST` 方法。实际上，HTML 表单经常使用 `GET` 方法，并将输入的数据（即表单字段中的数据）包含在所请求的 URL 中。例如，如果表单使用 `GET` 方法，有两个字段，输入这两个字段的内容分别为 `monkeys` 和 `bananas`，那么 URL 的结构就是 `www.somesite.com/animalsearch?monkeys&bananas`。在日常浏览 Web 时，你大概见过这种加长的 URL。

<a id="b45"></a>

`HEAD` 方法与 `GET` 方法相似。服务器收到使用 `HEAD` 方法的请求时，会用 HTTP 报文作出响应，但报文中不包含所请求的对象。应用开发者常用 `HEAD` 方法进行调试。`PUT` 方法常与 Web 发布工具配合使用，允许用户将对象上传到特定 Web 服务器上的指定路径（目录）。需要向 Web 服务器上传对象的应用也使用 `PUT` 方法。`DELETE` 方法允许用户或应用删除 Web 服务器上的对象。

<a id="b46"></a>

### HTTP 响应报文

<a id="b47"></a>

下面给出一个典型的 HTTP 响应报文。这个报文可以是对刚才讨论的请求报文示例的响应。

<a id="b48"></a>

```
HTTP/1.1 200 OK
Connection: close
Date: Mon, 21 Oct 2024 18:58:21 GMT
Server: Apache/2.2.3 (CentOS)
Last-Modified: Sun, 20 Oct 2024 13:20:46 GMT
Content-Length: 6821
Content-Type: text/html
 (data data data data data ...)
```

<a id="b49"></a>

我们来仔细看看这个响应报文。它分为 3 个部分，开头是状态行，接着是 6 个首部行，最后是实体主体。实体主体是报文的核心，其中包含所请求的对象本身（用 `data data data data data ...` 表示）。状态行有 3 个字段，即协议版本字段、状态码和相应的状态信息。在这个例子中，状态行表明服务器使用的是 <span style="border-bottom:1px dotted currentColor" data-gap="163-1">HTTP/1.1</span>，并且一切正常（即服务器已找到所请求的对象，正在发送该对象）。

<a id="b50"></a>

现在来看看首部行。服务器用 `Connection: close` 首部行通知客户端，自己将在发送报文后关闭 TCP 连接。`Date`: 首部行指明服务器创建并发送 HTTP 响应的时间和日期。请注意，这个时间指的是服务器从其文件系统中取出对象、将其插入响应报文并发送响应报文的时间，与对象创建或最后修改的时间无关。`Server`: 首部行表明该报文由 Apache Web 服务器生成，它类似于 HTTP 请求报文中的 `User-agent`: 首部行。`Last-Modified`: 首部行指明对象创建或最后修改的时间和日期。无论在本地客户端还是在网络缓存服务器（也称为代理服务器）中，`Last-Modified`: 首部对于对象缓存都至关重要，稍后我们将详细介绍这一首部。`Content-Length`: 首部行指明所发送的对象包含多少字节。`Content-Type`: 首部行表明实体主体中的对象是 HTML 文本。（正式指定对象类型的是 `Content-Type`: 首部，文件扩展名并不起这个作用。）

<a id="b51"></a>

看过一个例子之后，现在来考察 [图 2.9](net-2-2.md#b58) 所示的响应报文的一般格式。这种一般格式与前面给出的响应报文示例一致。关于状态码及其对应的短语，我们再补充几句。状态码和相应的短语表明请求的处理结果。下面列出一些常见的状态码及相应的短语。

<a id="b52"></a>

- `200 OK`：请求成功，所需信息随响应返回。

<a id="b53"></a>

- `301 Moved Permanently`：所请求的对象已永久迁移，新 URL 在响应报文的 `Location`: 首部中给出。客户端软件将自动访问新 URL，获取该对象。

<a id="b54"></a>

- `400 Bad Request`：这是一个通用错误码，表示服务器无法理解该请求。

<a id="b55"></a>

- `404 Not Found`：该服务器上不存在所请求的文档。

<a id="b56"></a>

- `505 HTTP Version Not Supported`：服务器不支持所请求的 HTTP 协议版本。

<a id="b58"></a>

| 报文组成 | 字段顺序 |
| --- | --- |
| 状态行 | 版本 `sp` 状态码 `sp` 短语 `cr` `lf` |
| 首部行 | 首部字段名： `sp` 值 `cr` `lf`<br>…<br>首部字段名： `sp` 值 `cr` `lf` |
| 空行 | `cr` `lf` |
| 实体主体 | … |

<a id="b57"></a>

[图 2.9](net-2-2.md#b58)： HTTP 响应报文的一般格式

<a id="b59"></a>

想不想亲眼看看你的计算机发出的真实 HTTP 请求报文，以及 Web 服务器为此发回的 HTTP 响应？做起来很简单，建议你试一试！在计算机的命令行提示符后输入以下命令。

<a id="b60"></a>

```
curl -v http://gaia.cs.umass.edu/kurose_ross/index.php
```

<a id="b61"></a>

上面的 `curl` 命令会向 gaia.cs.umass.edu 这台 Web 服务器发送 HTTP GET 请求，获取 `/kurose_ross/index.php` 处的 HTML 内容，也就是作者为本教材建立的主页。详细输出选项 `(-v)` 会让 HTTP GET 请求报文和收到的响应的文本内容以纯文本形式显示出来。当然，如果想看看收到的响应经格式化后显示出来的样子，只需在你喜欢的 Web 浏览器中输入上面的 URL 即可。

<a id="b62"></a>

本节讨论了可在 HTTP 请求和响应报文中使用的若干首部行。HTTP 规范还定义了许许多多其他首部行，浏览器、Web 服务器和网络缓存服务器都可以把它们插入报文。我们介绍的只占全部首部行中的一小部分。下面还要介绍几个，在 [第 2.2.5 节](net-2-2.md#b76) 讨论网络中的 Web 缓存时还会介绍几个。

<a id="b63"></a>

浏览器如何决定在请求报文中包含哪些首部行？Web 服务器又如何决定在响应报文中包含哪些首部行？浏览器生成首部行时，会考虑浏览器的类型和版本、用户对浏览器的配置，以及浏览器当前是否缓存了该对象的某个可能已经过期的版本。Web 服务器的情况也类似，不同的产品、版本和配置都会影响响应报文中包含哪些首部行。

<a id="b64"></a>

## 2.2.4 用户与服务器的交互——Cookie

<a id="b65"></a>

前面提到过，HTTP 服务器是无状态的。这简化了服务器设计，使工程师能够开发出可同时处理数千条 TCP 连接的高性能 Web 服务器。不过，网站往往希望能识别用户，原因可能是服务器想限制用户访问，也可能是想根据用户身份提供内容。为此，HTTP 使用了 cookie。\[RFC 6265\] 定义了 cookie，它使网站能够跟踪用户。如今，大多数大型商业网站都使用 cookie。

<a id="b66"></a>

如 [图 2.10](net-2-2.md#b69) 所示，cookie 技术包含 4 个组成部分。（1）HTTP 响应报文中的一个 cookie 首部行。（2）HTTP 请求报文中的一个 cookie 首部行。（3）保存在用户端系统上、由用户的浏览器管理的 cookie 文件。（4）网站的后端数据库。我们结合 [图 2.10](net-2-2.md#b69)，借助一个例子逐步了解 cookie 的工作方式。假设苏珊总是用家中个人计算机上的 Google Chrome 上网，现在她第一次访问 Amazon.com。再假设她以前已经访问过 eBay 网站。当请求到达亚马逊的 Web 服务器时，服务器会生成一个唯一的标识号，并在其后端数据库中创建一条以该标识号为索引的记录。随后，亚马逊的 Web 服务器向苏珊的浏览器发回响应，在 HTTP 响应中加入一个包含该标识号的 `Set-cookie`: 首部。例如，这个首部行可能如下所示。

<a id="b67"></a>

```
Set-cookie: 1678
```

<a id="b69"></a>

![图 2.10 · 使用 cookie 维护用户状态 — 浏览器原有 ebay 的标识号 8734。首次访问 amazon 后，服务器新建记录并返回标识号 1678。浏览器将 1678 用于随后的请求以及一周后的请求，服务器据此访问数据库。](../../assets/net/drawings/fig-2-10-zh.svg)

<a id="b68"></a>

[图 2.10](net-2-2.md#b69)： 使用 cookie 维护用户状态

<a id="b70"></a>

苏珊的浏览器收到 HTTP 响应报文后，会看到 `Set-cookie`: 首部。随后，浏览器在自己管理的专用 cookie 文件末尾添加一行，其中包含服务器的主机名以及 `Set-cookie`: 首部中的标识号。注意，由于苏珊以前访问过 eBay 网站，cookie 文件中已经有一条 eBay 的记录。苏珊继续浏览亚马逊网站时，每当她请求一个网页，浏览器就会查阅她的 cookie 文件，取出她在该网站的标识号，并在 HTTP 请求中加入一个包含这个标识号的 cookie 首部行。具体来说，她向亚马逊服务器发出的每个 HTTP 请求都包含下面这个首部行。

<a id="b71"></a>

```
Cookie: 1678
```

<a id="b72"></a>

这样一来，亚马逊服务器就能跟踪苏珊在亚马逊网站上的活动。尽管亚马逊网站未必知道苏珊的名字，却清楚地知道用户 1678 访问过哪些页面、访问的先后顺序以及每次访问的时间！亚马逊利用 cookie 提供购物车服务，可以维护一份苏珊打算购买的全部商品的清单，让她在会话结束时一次结清。

<a id="b73"></a>

假如苏珊一周后再次访问亚马逊网站，她的浏览器仍会在请求报文中加入 `Cookie: 1678` 这个首部行。亚马逊还会根据苏珊过去在亚马逊访问过的网页向她推荐商品。如果苏珊还在亚马逊注册了账户，提供了全名、电子邮件地址、邮寄地址和信用卡信息，亚马逊就能把这些信息存入数据库，从而将苏珊的名字与她的标识号（以及她过去在该网站访问过的所有页面！）关联起来。亚马逊和其他电子商务网站就是这样提供“一键购物”服务的。以后苏珊再来购物时，选中一件商品后就无须重新输入姓名、信用卡号或地址了。

<a id="b74"></a>

从上面的讨论可以看出，cookie 可用于识别用户。用户第一次访问网站时，可以提供用户标识（可能就是自己的姓名）。在随后的会话中，浏览器把 cookie 首部传给服务器，让服务器据此识别用户。这样，利用 cookie 就能在无状态的 HTTP 之上建立一个用户会话层。例如，当用户登录基于 Web 的电子邮件应用时，浏览器会把 cookie 信息发送给服务器，使服务器在用户与该应用的整个会话期间都能识别该用户。

<a id="b75"></a>

虽然 cookie 往往能让用户在网上购物时更加省事，但人们也可能认为使用 cookie 侵犯了隐私，因此这项技术颇受争议。正如我们刚刚看到的，网站可以把 cookie 与用户提供的账户信息结合起来，了解用户的大量情况，甚至可能将这些信息出售给第三方。

<a id="b76"></a>

## 2.2.5 浏览器缓存

<a id="b77"></a>

前面我们通过 [图 2.7](net-2-2.md#b30) 了解到，从浏览器首次向 Web 服务器请求某个对象，到浏览器收到该对象，最小时延为 $2\,\mathrm{RTT}$。其中，浏览器与服务器建立 TCP 连接需要一个 RTT，发送 HTTP 请求并接收 HTTP 响应又需要一个 RTT。我们很快就会了解到，最新版本的 HTTP <span style="border-bottom:1px dotted currentColor" data-gap="169-2">（HTTP/3）</span> 经过优化，在许多情况下，请求一个网页只需一个 RTT。不过，能否将这一时延进一步缩短到不足一个 RTT 呢？如果时延为零，岂不更好？这听起来似乎有违物理定律，但利用浏览器缓存确实可以做到。所有现代 Web 浏览器都实现了这项技术，它在万维网上得到了广泛应用。据估计，<span data-gap="169-3">[…]</span> 的 Web 请求所收到的 HTTP 响应中，包含我们下面将要学习的这几类明确的浏览器缓存指令 \[Web almanac 2021\]。

> 中文第 8 版第 85 页　旧版用两个 RTT 估算新建 TCP 连接并取得响应所需的往返时间。传输对象本身的时间另计。

<a id="b78"></a>

采用浏览器缓存时，Web 浏览器会把最近收到的 Web 对象的内容存入本地的浏览器缓存。当用户请求一个 Web 对象时，浏览器首先检查本地的浏览器缓存中是否存有该对象。如果有，浏览器就可能立即显示这个 Web 对象，无须向 Web 服务器发出新请求（也就省去了随之而来的请求和响应时延），因为此前浏览器已经向 Web 服务器请求并收到了该对象。

<a id="b79"></a>

浏览器缓存可以缩短用户感受到的响应时间，减少因特网上承载的 HTTP 流量（我们将在章末习题中探讨这些优点），但它也带来了一个重要的新问题。自从客户缓存了某个对象的副本后，Web 服务器上存放的这个对象有没有被修改过，浏览器如何得知呢？有些类型的 Web 对象，如图像、JavaScript 文件和 CSS 文件，很少发生变化，另一些对象，如文本，则可能经常变化。浏览器怎么知道缓存中的内容是最新的还是已经过时了呢？幸运的是，HTTP 协议在 HTTP GET 报文和响应报文中都提供了相应的字段，帮助服务器和浏览器管理浏览器缓存 \[RFC 7232\]。

<a id="b80"></a>

- Cache-Control。HTTP 响应报文中的 `Cache-Control` 字段让服务器可以指定应当如何缓存 HTTP 应答报文中的内容。`Cache Control:no-store` 指令要求浏览器不要在本地缓存或存储这些内容。这种情况下，浏览器每次都得重新向服务器请求这些内容。服务器也可以明确告诉浏览器，一个对象能在缓存中保留多长时间。例如，`Cache-Control: max-age=3600` 指令告诉浏览器，内容可以缓存 <span style="border-bottom:1px dotted currentColor" data-gap="170-1">3600</span> 秒，之后就必须重新向服务器请求。\[RFC 7232\] 中还定义了许多其他的 `Cache-Control` 指令。

<a id="b81"></a>

- If-Modified-Since。为了便于缓存，HTTP 还在客户发往服务器的 HTTP 报文中提供了一种机制，称为条件 GET 报文。条件 GET 报文就是在普通的 HTTP GET 报文中增加一个 `If-Modified-Since:` 首部行。使用条件 GET 时，客户明确请求某个对象，同时告诉服务器，自己的浏览器缓存中已有这个对象，以及该对象是何时加入缓存的。如果在此期间对象发生了变化，HTTP 服务器就会发回完整的对象。否则，服务器只告诉浏览器其缓存中的副本仍是最新的，不再发送该对象。

<a id="b82"></a>

为了说明条件 GET 如何工作，我们来看一个例子。假设浏览器先前请求过某个对象，例如 `kiwi.jpg`，已将它存入缓存，并记录了 `kiwi.jpg` 加入缓存的时间。可是，当用户稍后再次请求这个对象时，浏览器不确定缓存中的副本是否仍是最新的。这可能是因为服务器从未提供过缓存控制信息，或是服务器先前提供的缓存控制指令中指定的 `max-age` 已到期，也可能是服务器要求浏览器缓存该对象，同时又要求浏览器每次都明确地向服务器核实该对象是否仍是最新的。这时，浏览器就会向服务器发送一份条件 GET 报文。

<a id="b83"></a>

```
GET /fruit/kiwi.jpg HTTP/1.1
Host: www.exotiquecuisine.com
If-modified-since: Fri, 13 Sep 2024 09:23:24
```

<a id="b84"></a>

`If-modified-since`: 首部行的值表明，浏览器缓存中的对象是在 2024 年 9 月 13 日 9:23:24 收到的。这份条件 GET 报文告诉服务器，只有在指定日期和时间之后修改过该对象，才发送它。假设自 2024 年 9 月 13 日 09:23:24 以来，该对象没有被修改过。这时，Web 服务器会发送如下 HTTP 响应报文。

<a id="b85"></a>

```
HTTP/1.1 304 Not Modified
Date: Fri, 8 Nov 2024 12:07:29
Server: Apache/2.4.62 (Unix)
(empty entity body)
```

<a id="b86"></a>

可以看到，这种情况下，Web 服务器仍会发送响应报文，但报文中不包含所请求的对象。状态行中的 `304 Not Modified` 告诉浏览器，其缓存中的对象副本仍是最新的，因此可以使用这个缓存副本。把所请求的对象包含在响应报文中只会浪费带宽，延长用户感受到的响应时间，对象很大时尤其如此。

<a id="b87"></a>

## 2.2.6 HTTP/2 协议

<a id="b88"></a>

2015 年实现标准化的 <span style="border-bottom:1px dotted currentColor" data-gap="171-1">HTTP/2</span> \[RFC 7540\] 是自 1997 年 <span style="border-bottom:1px dotted currentColor" data-gap="171-2">HTTP/1.1</span> 实现标准化以来 HTTP 的第一个新版本。自标准化以来，<span style="border-bottom:1px dotted currentColor" data-gap="171-3">HTTP/2</span> 迅速普及。到 2024 年，在排名前 <span style="border-bottom:1px dotted currentColor" data-gap="171-5">1000 万</span> 的网站中，约有 <span data-gap="171-4">[…]</span> 支持 <span style="border-bottom:1px dotted currentColor" data-gap="171-6">HTTP/2</span> \[W3Techs\]。包括 Google Chrome、Microsoft Edge、Safari、Opera 和 Firefox 在内的大多数浏览器也支持 <span style="border-bottom:1px dotted currentColor" data-gap="172-1">HTTP/2</span>。近年来，由于[第 2.2.7 节](net-2-2.md#b100)将要讨论的 <span style="border-bottom:1px dotted currentColor" data-gap="172-2">HTTP/3</span> 的出现，其使用率有所下降。

<a id="b89"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="172-3">HTTP/2</span> 的主要目标是通过在一条 TCP 连接上复用请求和响应来缩短用户感受到的时延，提供请求优先级机制和服务器推送功能，并高效压缩 HTTP 首部字段。<span style="border-bottom:1px dotted currentColor" data-gap="172-4">HTTP/2</span> 没有改变 HTTP 方法、状态码、URL 或首部字段。<span style="border-bottom:1px dotted currentColor" data-gap="172-5">HTTP/2</span> 改变的是客户和服务器之间的数据格式和传输方式。

<a id="b90"></a>

为了理解为什么需要 <span style="border-bottom:1px dotted currentColor" data-gap="172-6">HTTP/2</span>，我们先回顾一下，<span style="border-bottom:1px dotted currentColor" data-gap="172-7">HTTP/1.1</span> 使用持续 TCP 连接，允许服务器通过一条 TCP 连接把整个 Web 页面发送给客户。每个 Web 页面只用一条 TCP 连接，可以减少服务器上的套接字数量，并使传送的每个 Web 页面都能公平地分得一份网络带宽（下文将讨论）。不过，Web 浏览器的开发者很快就发现，通过一条 TCP 连接传送一个 Web 页面中的所有对象，会出现队首阻塞（HOL 阻塞）问题。要理解队首阻塞，不妨设想一个 Web 页面，其中有一个基本 HTML 页面，页面靠近顶部的位置有一个很大的视频片段，视频下面还有许多小对象。再假设服务器和客户之间的路径上有一条中低速的瓶颈链路（例如一条低速无线链路）。如果只用一条 TCP 连接，视频片段就得花很长时间才能通过瓶颈链路，排在视频片段后面等待的小对象也就被耽搁了。也就是说，排在队首的视频片段阻塞了后面的小对象。<span style="border-bottom:1px dotted currentColor" data-gap="172-8">HTTP/1.1</span> 浏览器通常通过打开多条并行的 TCP 连接来绕过这个问题，让同一 Web 页面中的各个对象并行地传送到浏览器。 这样，小对象就能更快地到达浏览器并在其中渲染出来，从而缩短用户感受到的时延。

<a id="b91"></a>

TCP 拥塞控制（将在 [第 3 章](net-3.md) 中详细讨论）还无意中促使浏览器采用多条并行 TCP 连接，放弃只用一条持续连接的做法。很粗略地说，TCP 拥塞控制的目标是让共享一条瓶颈链路的各条 TCP 连接均分该链路的可用带宽。因此，如果一条瓶颈链路上有 $n$ 条 TCP 连接在工作，每条连接就大约能得到带宽的 $1/n$。浏览器为传送一个 Web 页面而打开多条并行 TCP 连接，就可以借此“作弊”，抢到更多的链路带宽。许多 <span style="border-bottom:1px dotted currentColor" data-gap="173-3">HTTP/1.1</span> 浏览器会打开多达六条并行 TCP 连接，既为绕过队首阻塞，也为获得更多带宽。

> 中文第 8 版第 94 页　旧版用 n 表示共享瓶颈链路的 TCP 连接数，按近似均分计算，每条连接分得可用带宽的 1/n。

<a id="b92"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="173-4">HTTP/2</span> 的主要目标之一，是在传送单个 Web 页面时不再使用并行 TCP 连接（或至少减少这类连接的数量）。这既能减少服务器需要打开和维护的套接字数量，也能让 TCP 拥塞控制按原来的设计意图发挥作用。不过，只用一条 TCP 连接传送 Web 页面时，<span style="border-bottom:1px dotted currentColor" data-gap="173-5">HTTP/2</span> 就需要有精心设计的机制来避免队首阻塞。

<a id="b93"></a>

### HTTP/2 的分帧机制

<a id="b94"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="173-6">HTTP/2</span> 解决队首阻塞的办法是把每份报文分成小帧，在同一条 TCP 连接上交错传输各份请求报文和响应报文。为了更透彻地理解这一点，我们再来看看前面那个 Web 页面的例子。假设页面由一个很大的视频片段和 <span style="border-bottom:1px dotted currentColor" data-gap="173-7">8</span> 个较小的对象组成。这样，任何想显示这个 Web 页面的浏览器都会向服务器并发发出 <span style="border-bottom:1px dotted currentColor" data-gap="173-8">9</span> 个请求。为了逐一应答这些请求，服务器需要通过同一条 TCP 连接向浏览器发送 <span style="border-bottom:1px dotted currentColor" data-gap="173-9">9</span> 份相互竞争的 HTTP 响应报文。为简单起见，假设所有帧的长度都固定，视频片段由 <span style="border-bottom:1px dotted currentColor" data-gap="173-10">1000</span> 帧组成，每个小对象则由两帧组成。采用帧交错传输时，先发送视频片段的一帧，然后依次发送各个小对象的第一帧。接着发送视频片段的第二帧，再依次发送各个小对象的最后一帧。这样，总共发完 <span style="border-bottom:1px dotted currentColor" data-gap="173-11">18</span> 帧时，所有小对象就都发送完毕了。如果不采用交错传输，则总共要发送 <span style="border-bottom:1px dotted currentColor" data-gap="173-12">1016</span> 帧才能发完所有小对象。可见，<span style="border-bottom:1px dotted currentColor" data-gap="173-13">HTTP/2</span> 的成帧机制可以显著缩短用户感受到的时延。

> 中文第 8 版第 94 页　旧版例中，视频有 1,000 帧，另有 8 个小对象，各占 2 帧。交错发送时共发出 18 帧便能发完全部小对象，先传完整段视频再传小对象时则要发出 1,016 帧。

<a id="b95"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="174-1">HTTP/2</span> 最重要的一项改进，就是能够把一份 HTTP 报文拆成若干独立的帧，将这些帧交错传输，再在另一端重新组装起来。成帧工作由 <span style="border-bottom:1px dotted currentColor" data-gap="174-2">HTTP/2</span> 协议的成帧子层完成。当服务器要发送一份 HTTP 响应时，响应会交给成帧子层处理，在那里被拆分成帧。响应的首部字段构成一帧，报文主体则拆分为另外一帧或多帧。接着，服务器的成帧子层将这份响应的帧与其他响应的帧交错排列，通过同一条持续 TCP 连接发送出去。帧到达客户后，先由成帧子层重新组装成原来的响应报文，再由浏览器照常处理。同样，客户发出的 HTTP 请求也会被拆分成帧并交错传输。

<a id="b96"></a>

成帧子层除了把每份 HTTP 报文拆成独立的帧，还会对帧进行二进制编码。二进制协议解析起来效率更高，生成的帧略小，也更不易出错。

<a id="b97"></a>

### 响应报文优先级与服务器推送

<a id="b98"></a>

报文优先级机制允许开发者自定义各请求的相对优先级，以便更好地优化应用性能。刚才我们了解到，成帧子层把报文组织成发往同一请求方的多条并行数据流。客户向服务器并发发送请求时，可以给每份报文分配一个介于 <span style="border-bottom:1px dotted currentColor" data-gap="174-3">1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="174-4">256</span> 之间的权重，借此设定所请求的响应的优先级。数值越大，优先级越高。根据这些权重，服务器可以优先发送那些优先级最高的响应的帧。此外，客户还可以通过指定某份报文所依赖的报文的 ID，来说明各份报文之间的依赖关系。

> 中文第 8 版第 94 页　旧版介绍的 HTTP/2 优先级方案使用 1 至 256 的权重，数值越大表示优先级越高。

<a id="b99"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="174-5">HTTP/2</span> 的另一个特点是服务器可以针对客户的一个请求发送多份响应。也就是说，除了应答最初的请求之外，服务器还可以向客户推送额外的对象，客户无须逐个请求。这之所以可行，是因为基本 HTML 页面指明了完整渲染 Web 页面需要哪些对象。因此，服务器无须等到收到对这些对象的 HTTP 请求，便可以分析 HTML 页面，找出需要的对象，在收到对它们的明确请求之前就将它们发送给客户。服务器推送消除了等待请求所造成的额外时延。

<a id="b100"></a>

## 2.2.7 HTTP/3 与 QUIC

<a id="b101"></a>

我们刚刚了解了 HTTP 协议从 <span style="border-bottom:1px dotted currentColor" data-gap="175-1">HTTP/1.0</span> 到 <span style="border-bottom:1px dotted currentColor" data-gap="175-2">HTTP/1.1</span> 再到 <span style="border-bottom:1px dotted currentColor" data-gap="175-3">HTTP/2</span> 的演进过程。尽管这 3 个协议有显著差异，却有一个重要的共同点，即都运行在 TCP 之上。不过，这并不意味着 HTTP 将永远运行在 TCP 之上！2022 年由 RFC 9114 标准化的 <span style="border-bottom:1px dotted currentColor" data-gap="175-4">HTTP/3</span> 迅速在因特网界掀起热潮。它在万维网中的市场份额正迅速扩大，涉及电子邮件、音视频流传输和社交媒体等领域，并且已经成为许多流行的 Web 浏览器和智能手机应用默认使用的 HTTP 版本。引人注目的是，<span style="border-bottom:1px dotted currentColor" data-gap="175-5">HTTP/3</span> 竟然改在 UDP 之上运行了！你可能会问，UDP 是一种只提供最基本功能的传输协议，无法可靠地传输数据，因而也无法保证 HTTP 报文的交付，这怎么行呢？我们很快就会揭开这个耐人寻味的谜底。

> 校注　原页此句末作 UTP，下一句随即讨论 UDP 的传输服务。译文依上下文作 UDP。

<a id="b102"></a>

### QUIC 传输协议

<a id="b103"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="175-6">HTTP/3</span> 运行在快速 UDP 因特网连接（QUIC）传输协议之上。因此，在介绍 <span style="border-bottom:1px dotted currentColor" data-gap="175-7">HTTP/3</span> 之前，我们需要先讨论 QUIC 传输协议。该协议于 2021 年由 RFC 9000 标准化。你现在可能在想：“且慢！作者不是一再告诉我们因特网只有两种传输协议，也就是 UDP 和 TCP 吗？怎么现在又说还有第三种传输协议，叫作 QUIC？那么，因特网到底有两种还是三种传输协议呢？”

<a id="b104"></a>

我们来把这个问题弄清楚。严格来说，因特网仍然只有两种传输协议，即 TCP 和 UDP。实际上，QUIC 是应用层中的一个子层，并不属于传输层，它使用 UDP 在因特网上收发分组，如 [图 2.11](net-2-2.md#b106) 所示。这就是为什么快速 UDP 因特网连接（QUIC）这个名称中有“UDP”。

<a id="b106"></a>

| 层 | a. | b. |
| --- | --- | --- |
| 应用层 | HTTP/2<br>TLS | HTTP/3（精简的 HTTP/2 和 QUIC） |
| 传输层 | TCP | UDP |
| 网络层 | IP | IP |

<a id="b105"></a>

[图 2.11](net-2-2.md#b106)： a. 传统的安全 HTTP 协议栈；b. 基于 QUIC 的安全 HTTP/3 协议栈

<a id="b107"></a>

不过，尽管严格来说 QUIC 算不上传输层协议，但从应用开发者的角度来看，它就是一种传输层协议。事实上，网络应用开发者可以通过创建 QUIC 套接字来编写应用，做法类似于创建 TCP 和 UDP 套接字（见 [第 2.6 节](net-2-6.md)）。当应用建立 QUIC 套接字时，QUIC 子层随即会创建一个 UDP 套接字，如 [第 2.6 节](net-2-6.md) 所述。此后，应用就可以向 QUIC 套接字发送报文，也可以从中接收报文，而无须关心 QUIC 内部如何工作。总之，尽管 QUIC 实际上是应用层的一个子层，但在应用开发者看来，QUIC 就是一种新的传输层协议。

<a id="b108"></a>

### 为什么需要新的“传输协议”？

<a id="b109"></a>

QUIC 是一种可供许多应用使用的通用协议，不过它的首要设计目标是提高万维网的性能。我们来看看，哪些地方的性能还有改进的余地。

<a id="b110"></a>

很久以前（大约到 2005 年为止），大多数 Web 事务直接运行在 TCP 之上，不采用任何加密措施。但随着时间的推移，加密和身份鉴别逐渐成为大多数 Web 事务的默认要求，包括网页浏览、网络搜索和基于 Web 的电子邮件。Web 应用通常通过 TLS 获得这些安全服务，[第 2.3 节](net-2-3.md) 中的“聚焦安全”专栏对此有所介绍，[第 8 章](net-8.md) 中还将详细讨论。因此，如今大多数 <span style="border-bottom:1px dotted currentColor" data-gap="177-1">HTTP/1.1</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="177-2">HTTP/2</span> Web 事务都使用运行在 TCP 之上的 TLS（如该专栏所述，TLS 运行在应用层的一个子层中）。不过，这种“TLS 运行在 TCP 之上”的设计（通常称为 HTTPS）需要两个握手阶段，先建立 TCP 连接，随后让客户端和服务器共享加密密钥。这可能会给网页浏览等交互式 HTTP 应用带来不希望出现的时延。QUIC 最重要的特性之一，就是将 TLS 握手阶段并入最初建立连接的握手过程，省去了双重握手。“快速 UDP 因特网连接”中的“快速”一词便由此而来。

> 另见　[第 2.1.4 节](net-2-1.md#b41) “保障 TCP 的安全”专栏

<a id="b111"></a>

更具体地说，QUIC 把较新版本的 TLS，即 <span style="border-bottom:1px dotted currentColor" data-gap="177-3">TLS 1.3</span>，直接集成到 QUIC 协议中，从而无须单独进行 TLS 握手。这样，QUIC 只用一次往返就能同时完成连接建立和加密设置，缩短了时延。此外，重新连接时，QUIC 可以使用先前保存的会话和加密参数，无须等待完整的握手过程就能进行 <span style="border-bottom:1px dotted currentColor" data-gap="177-4">0-RTT</span> 数据传输，进一步缩短连接建立时间。

<a id="b112"></a>

除了缩短连接建立时间，QUIC 还重新审视了 [第 2.2.6 节](net-2-2.md#b87) 介绍过的队首（HOL）阻塞问题。回想一下，<span style="border-bottom:1px dotted currentColor" data-gap="177-5">HTTP/2</span> 处理的是这样一种队首阻塞情形：在同一条 TCP 连接上传送多个 Web 对象时，一个大对象排在了其他较小的对象前面。<span style="border-bottom:1px dotted currentColor" data-gap="177-6">HTTP/2</span> 通过把 HTTP 报文拆成小帧，并在同一条 TCP 连接上多路复用来自不同 HTTP 报文的帧，解决了这个问题。但事实表明，<span style="border-bottom:1px dotted currentColor" data-gap="177-7">HTTP/2</span> 并没有彻底解决队首阻塞问题。在 <span style="border-bottom:1px dotted currentColor" data-gap="177-8">HTTP/2</span> 中，多个报文在同一条 TCP 连接上多路复用。如果这条连接上有分组丢失，TCP 就要求先重传并处理丢失的分组，然后才能交付其他分组。这样一来，所有其他报文都会受到延误，即使它们并不依赖于丢失的分组。这就产生了另一种形式的队首阻塞，即某个 HTTP 报文丢失一个分组，就会阻塞其他 HTTP 报文的传输。在丢包率可能很高的无线环境中，这个问题尤其严重。

<a id="b113"></a>

QUIC 改用 UDP 取代 TCP，再对同一条 QUIC 连接中的每个报文分别实施可靠数据传输，从而解决了这个问题。QUIC 用“流”这个术语来指共享同一条 QUIC 连接的各个数据流（在 HTTP 环境中就是不同的 HTTP 报文）。具体来说，QUIC 不仅将各个流拆成小帧并对这些帧进行多路复用，还在同一条 QUIC 连接中独立管理每个流。这意味着，某个流的分组丢失时，只有这个流会受影响。其他流无须等待丢失的分组重传，就可以继续收发数据，从而消除了困扰单条 TCP 连接的队首阻塞问题。[第 3.7 节](net-3-7.md) 将更详细地讨论 QUIC 的内部工作原理。

<a id="b114"></a>

### QUIC 提供的服务

<a id="b115"></a>

假设你想开发一种新的网络应用。该让应用运行在 UDP、TCP 还是 QUIC 之上呢？要做出这个决定，你需要知道每种协议能为应用提供哪些服务。我们已经在 [第 2.1.4 节](net-2-1.md#b41) 中讨论过 UDP 和 TCP 提供的服务。现在来总结一下 QUIC 的服务，这样在做出这个关键决定之前，你就能掌握所有相关情况。

<a id="b116"></a>

从应用开发者的角度来看，与 UDP 相比，QUIC 提供的服务更接近 TCP 提供的服务。

<a id="b117"></a>

- 与 TCP 一样，QUIC 是面向连接的。发送数据之前，需要在客户端与服务器之间建立一条 QUIC 连接。这条连接建立在只提供最基本功能的无连接协议 UDP 之上。

<a id="b118"></a>

- 与 TCP 一样，QUIC 提供可靠数据传输，因此应用可以确信，一方发送的每个报文最终都会到达另一方。

<a id="b119"></a>

- 与 TCP 一样，QUIC 提供拥塞控制和流量控制服务。

<a id="b120"></a>

此外，QUIC 还提供了远超 TCP 服务范围的其他服务，而这些服务正是现代因特网应用所迫切需要的。

<a id="b121"></a>

- 内置加密。QUIC 将 <span style="border-bottom:1px dotted currentColor" data-gap="179-1">TLS 1.3</span>（我们将在 [第 8 章](net-8.md) 中学习）直接集成到协议中，默认提供加密通信。这样，运行在 TCP 之上的 TLS 所需的单独握手就可以省去，安全连接的建立也就更快、更高效。

<a id="b122"></a>

- 独立的数据流。QUIC 允许在一条 QUIC 连接上同时发送多个流（如多个 HTTP 报文）。这些流彼此独立，一个流发生丢包不会影响其他流。而在 TCP 中，一个流丢包可能延误所有流。此外，每个流都可以单独管理，应用因此能够为视频、文本或控制报文等不同类型的数据分配不同的优先级，确保用户获得更流畅的体验。

<a id="b123"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="179-2">0-RTT</span> 握手。对于再次连接的客户端，QUIC 支持 <span style="border-bottom:1px dotted currentColor" data-gap="179-3">0-RTT</span> 握手，允许客户端立即发送数据，无须等待完整的连接握手结束。这样就能更快地重新连接到相应服务，有利于上网浏览和游戏等对时延敏感的应用。

<a id="b124"></a>

- 连接迁移。QUIC 支持连接迁移，因此即使客户端的 IP 地址发生变化（例如从 Wi-Fi 切换到蜂窝网络），连接也能保持活跃。对于网络条件频繁变化的移动用户来说，这提高了连接的可靠性。

<a id="b125"></a>

### HTTP/3——在 QUIC 上运行 Web

<a id="b126"></a>

HTTP 的最新版本 <span style="border-bottom:1px dotted currentColor" data-gap="179-4">HTTP/3</span> 旨在克服先前各版本的一些局限，尤其是它们在现代网络中面临的性能、安全性和可靠性方面的局限。与先前各版本不同，<span style="border-bottom:1px dotted currentColor" data-gap="179-5">HTTP/3</span> 运行在 QUIC 协议之上，因而可以利用刚才介绍的所有 QUIC 服务。自发布以来，<span style="border-bottom:1px dotted currentColor" data-gap="179-6">HTTP/3</span> 的应用日益广泛。Chrome、Firefox、Edge 和 Safari 等主流浏览器如今均支持 <span style="border-bottom:1px dotted currentColor" data-gap="179-7">HTTP/3</span>，并在连接兼容 <span style="border-bottom:1px dotted currentColor" data-gap="180-1">HTTP/3</span> 的服务器时将其用作默认 HTTP 协议。Google 等领先的因特网公司也已实现 <span style="border-bottom:1px dotted currentColor" data-gap="180-2">HTTP/3</span>，以改善搜索、视频分发和视频会议等众多服务的用户体验。

<a id="b127"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="180-3">HTTP/3</span> 沿用了早期 HTTP 协议的报文格式。与 <span style="border-bottom:1px dotted currentColor" data-gap="180-4">HTTP/2</span> 相比，唯一的重大变化是客户端与服务器之间改用持久 QUIC 连接来发送 HTTP 报文，取代原先的持久 TCP 连接。我们将在 [第 2.6.3 节](net-2-6.md#b99) 中更详细地介绍如何通过 QUIC 连接收发 HTTP 报文。

<a id="b128"></a>

总之，<span style="border-bottom:1px dotted currentColor" data-gap="180-5">HTTP/3</span> 的客户端和服务器利用 QUIC 的快速连接建立、加密、独立流的多路复用、优先级调度以及连接迁移等特性，能够高效、安全地并行交付一个网页中的多个对象，同时缩短时延，确保传输流畅、不间断。
