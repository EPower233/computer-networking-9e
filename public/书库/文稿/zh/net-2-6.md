# 2.6 套接字编程——创建网络应用

原版第 226–242 页 · [English](../en/net-2-6.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-2-6.html)

参校 · 中文第 8 版第 121 页 · 2.7 套接字编程

<a id="b0"></a>

现在我们已经了解了多种重要的网络应用，下面来探讨网络应用程序究竟是怎样创建的。回顾 [第 2.1 节](net-2-1.md) 可知，一个典型的网络应用由分别位于两个不同端系统中的一对程序组成，即客户程序和服务器程序。运行这两个程序时，会创建一个客户进程和一个服务器进程，这两个进程通过读写套接字相互通信。因此，创建网络应用时，开发者的主要任务就是为客户程序和服务器程序编写代码。

<a id="b1"></a>

网络应用分为两类。第一类应用按照某种协议标准的规定运行，这种标准可以是 RFC 或其他标准文档。由于规定其运行方式的规则人人可知，有时人们称这类应用为“开放”应用。实现这类应用时，客户程序和服务器程序都必须遵守 RFC 规定的规则。例如，客户程序可以实现 HTTP 协议的客户端功能，我们在 [第 2.2 节](net-2-2.md) 中介绍过这种协议，RFC 2616 对它做了精确定义。同样，服务器程序可以实现 HTTP 服务器端协议，该协议也由 RFC 2616 精确定义。假如一位开发者编写客户程序的代码，另一位开发者编写服务器程序的代码，只要两人都严格遵守 RFC 的规则，这两个程序就能互操作。事实上，今天许多网络应用都涉及由不同开发者独立编写的客户程序与服务器程序之间的通信，例如 Google Chrome 浏览器与 Apache Web 服务器通信，或 BitTorrent 客户与 BitTorrent 跟踪器通信。

<a id="b2"></a>

另一类网络应用是专有网络应用。这类应用的客户程序和服务器程序使用的应用层协议并未在 RFC 或其他地方公开发表。客户程序与服务器程序都由同一位开发者（或同一个开发团队）编写，代码中包含什么完全由开发者决定。不过，由于这些代码实现的协议并不公开，其他独立开发者就无法编写能与该应用互操作的代码。

<a id="b3"></a>

本节将考察开发客户—服务器应用时的关键问题，还会通过阅读一个非常简单的客户—服务器应用的实现代码，来一番“动手实践”。在开发阶段，开发者首先要做的决定之一就是应用要运行在 TCP 之上还是 UDP 之上。回想一下，TCP 是面向连接的，它提供一条可靠的字节流通道，让数据在两个端系统之间流动。UDP 是无连接的，它把一个个相互独立的数据分组从一个端系统发往另一个端系统，不提供任何交付保证。还记得吗，当客户程序或服务器程序实现由某份 RFC 定义的协议时，它应当使用与该协议关联的熟知端口号。反过来，开发专有应用时，开发者必须注意避免使用这些熟知端口号。（我们在 [第 2.1 节](net-2-1.md) 中简要讨论过端口号，还将在 [第 3 章](net-3.md) 中做更详细的介绍。）

<a id="b4"></a>

我们将通过一个简单的 UDP 应用和一个简单的 TCP 应用，介绍 UDP 和 TCP 套接字编程。这两个简单应用都用 Python <span style="border-bottom:1px dotted currentColor" data-gap="227-1">3</span> 编写。我们本来也可以用 Java、C 或 <span style="border-bottom:1px dotted currentColor" data-gap="227-2">C++</span> 编写代码，之所以选择 Python，主要是因为它能清楚地展现套接字的关键概念。用 Python 编写的代码行数较少，每一行都很容易向编程初学者解释清楚。如果你不熟悉 Python，也完全不必担心。只要有用 Java、C 或 <span style="border-bottom:1px dotted currentColor" data-gap="227-3">C++</span> 编程的经验，你应该就能轻松读懂这些代码。

<a id="b5"></a>

如果你对用 Java 进行客户—服务器编程感兴趣，建议访问本教材的配套网站。实际上，本节所有示例及相关实验的 Java 版本都可以在那里找到。对于有兴趣用 C 语言进行客户—服务器编程的读者，有几本很好的参考书可供查阅 \[Donahoo 2001; Stevens 1997; Frost 1994\]。下面的 Python 示例读起来与 C 语言代码颇为相似。

<a id="b6"></a>

## 2.6.1 使用 UDP 进行套接字编程

<a id="b7"></a>

本小节将编写一对使用 UDP 的简单客户机–服务器程序。下一小节将编写类似的程序，改用 TCP。

<a id="b8"></a>

回想 [第 2.1 节](net-2-1.md) 的内容，运行在不同机器上的进程通过向套接字发送报文来相互通信。我们曾把每个进程比作一座房子，把进程的套接字比作一扇门。应用位于门的内侧，在房子里，传输层协议则位于门的另一侧，在外面的世界中。应用开发者能控制套接字应用层一侧的一切，却几乎无法控制传输层一侧。

<a id="b9"></a>

现在来仔细看看使用 UDP 套接字通信的两个进程如何交互。使用 UDP 时，发送进程在把数据分组推出套接字这扇门之前，必须先为分组附上目的地址。分组通过发送方的套接字后，因特网就会利用这个目的地址为分组选择路径，让它穿过因特网，到达接收进程的套接字。分组到达接收套接字时，接收进程会通过套接字取出分组，随后检查分组的内容并采取适当的行动。

<a id="b10"></a>

你现在可能在想，附在分组上的目的地址包含哪些信息呢？正如你可能想到的，目的主机的 IP 地址是目的地址的一部分。分组中有了目的 IP 地址，因特网上的路由器就能为分组选择路径，让它穿过因特网，到达目的主机。但由于一台主机可能运行着许多网络应用进程，每个进程又都有一个或多个套接字，因此还必须指明目的主机上的具体套接字。创建套接字时，系统会给它分配一个称为端口号的标识符。因此，你大概已经猜到了，分组的目的地址还包括套接字的端口号。总之，发送进程给分组附上一个目的地址，这个地址由目的主机的 IP 地址和目的套接字的端口号组成。此外，我们很快就会看到，分组上还附有发送方的源地址，由源主机的 IP 地址和源套接字的端口号组成。不过，给分组附上源地址的工作通常由底层操作系统自动完成，无须在 UDP 应用代码中显式处理。

<a id="b11"></a>

我们将用下面这个简单的客户机–服务器应用，演示如何分别使用 UDP 和 TCP 进行套接字编程。

<a id="b12"></a>

<strong>1.</strong> 客户端从键盘读入一行字符（数据），并将数据发送给服务器。

<a id="b13"></a>

<strong>2.</strong> 服务器接收数据，将字符转换为大写。

<a id="b14"></a>

<strong>3.</strong> 服务器将修改后的数据发送给客户端。

<a id="b15"></a>

<strong>4.</strong> 客户端接收修改后的数据，在屏幕上显示这一行字符。

<a id="b16"></a>

[图 2.22](net-2-6.md#b18) 突出展示了客户端和服务器通过 UDP 传输服务通信时与套接字有关的主要操作。

<a id="b18"></a>

![图 2.22 · 使用 UDP 的客户机–服务器应用 — 客户端向 serverIP 的端口 x 发送 UDP 数据报。服务器根据客户地址和端口号发回回答，客户端读取回答后关闭套接字。](../../assets/net/drawings/fig-2-22-zh.svg)

<a id="b17"></a>

[图 2.22](net-2-6.md#b18)： 使用 UDP 的客户机–服务器应用

<a id="b19"></a>

现在我们动手实践，看看如何用一对基于 UDP 的客户端和服务器程序实现这个简单的应用。每段程序之后，我们还会逐行详细分析代码。先来看 UDP 客户端，它将向服务器发送一条简单的应用层报文。服务器要能接收并回复客户端的报文，就必须已经运行并做好准备，也就是说，在客户端发出报文之前，服务器就必须已经作为一个进程在运行了。

<a id="b20"></a>

客户端程序名为 UDPClient.py，服务器程序名为 UDPServer.py。为了突出关键问题，我们有意把代码精简到最低限度。“好代码”当然还会多几行辅助代码，尤其是处理出错情况的代码。对于这个应用，我们随意选取了 <span style="border-bottom:1px dotted currentColor" data-gap="230-1">12000</span> 作为服务器端口号。

<a id="b21"></a>

### UDPClient.py

<a id="b22"></a>

下面是应用的客户端代码。

<a id="b23"></a>

```
from socket import *
serverName = 'hostname'
serverPort = 12000
clientSocket = socket(AF_INET, SOCK_DGRAM)
message = input('Input lowercase sentence:')
clientSocket.sendto(message.encode(),(serverName, serverPort))
modifiedMessage, serverAddress = clientSocket.recvfrom(2048)
print(modifiedMessage.decode())
clientSocket.close()
```

<a id="b24"></a>

现在我们逐行看看 UDPClient.py 中的代码。

<a id="b25"></a>

```
from socket import *
```

<a id="b26"></a>

`socket` 模块是 Python 中所有网络通信的基础。加上这一行，就可以在程序中创建套接字了。

<a id="b27"></a>

```
serverName = 'hostname'
serverPort = 12000
```

<a id="b28"></a>

第一行把变量 `serverName` 设为字符串 'hostname'。这里需要提供一个字符串，内容可以是服务器的 IP 地址（如“<span style="border-bottom:1px dotted currentColor" data-gap="231-1">128.138.32.126</span>”），也可以是服务器的主机名（如“cis.poly.edu”）。如果使用主机名，系统就会自动执行 DNS 查询以获取 IP 地址。第二行将整型变量 `serverPort` 设为 <span style="border-bottom:1px dotted currentColor" data-gap="231-2">12000</span>。

<a id="b29"></a>

```
clientSocket = socket(AF_INET, SOCK_DGRAM)
```

<a id="b30"></a>

这一行创建了客户端套接字，名为 `clientSocket`。第一个参数指明地址族，具体来说，`AF_INET` 表示底层网络使用 <span style="border-bottom:1px dotted currentColor" data-gap="231-3">IPv4</span>。（现在不必为此费心，我们将在 [第 4 章](net-4.md) 中讨论 <span style="border-bottom:1px dotted currentColor" data-gap="231-4">IPv4</span>。）第二个参数指明套接字的类型为 `SOCK_DGRAM`，表示这是一个 UDP 套接字（而非 TCP 套接字）。注意，创建客户端套接字时，我们没有指定它的端口号，而是让操作系统代劳。现在已经为客户进程开好了门，接下来就要创建一条通过这扇门发送的报文。

> 中文第 8 版第 124 页　旧版 UDP 示例把 AF\_INET 解释为使用 IPv4 地址族，用 SOCK\_DGRAM 指定数据报套接字。

<a id="b31"></a>

```
message = input('Input lowercase sentence:')
```

<a id="b32"></a>

`input()` 是 Python 的内置函数。执行这条命令时，客户端的用户会看到提示语“Input lowercase sentence:”，要求输入一个小写的句子。随后用户用键盘输入一行文字，输入的内容存入变量 `message`。现在套接字和报文都已就绪，接下来就要通过套接字将报文发送给目的主机。

<a id="b33"></a>

```
clientSocket.sendto(message.encode(), (serverName, serverPort))
```

<a id="b34"></a>

在上面这行代码中，我们先用 `encode()` 方法将报文从字符串类型转换为字节类型，因为送入套接字的必须是字节。`sendto()` 方法给报文附上目的地址 (`serverName`, `serverPort`)，并将由此得到的分组送入进程的套接字 `clientSocket`。（如前所述，分组上也会附上源地址，不过这一步是自动完成的，无须在代码中显式指定。）通过 UDP 套接字从客户端向服务器发送报文就是这么简单！发出分组后，客户端等待接收服务器发来的数据。

<a id="b35"></a>

```
modifiedMessage, serverAddress = clientSocket.recvfrom(2048)
```

<a id="b36"></a>

有了上面这行代码，当一个分组从因特网到达客户端的套接字时，分组中的数据就会存入变量 `modifiedMessage`，分组的源地址则存入变量 `serverAddress`。变量 `serverAddress` 既包含服务器的 IP 地址，也包含服务器的端口号。UDPClient 程序其实用不着这些服务器地址信息，因为它从一开始就知道服务器的地址，但这行 Python 代码还是会提供该地址。`recvfrom` 方法还接受缓冲区大小 2048 作为输入参数。（这个缓冲区大小适用于大多数情况。）

<a id="b37"></a>

```
print(modifiedMessage.decode())
```

<a id="b38"></a>

这一行将报文从字节转换为字符串，再把 modifiedMessage 的内容打印在用户的屏幕上。显示的应当是用户原先输入的那一行，只不过现在字母全都变成了大写。

<a id="b39"></a>

```
clientSocket.close()
```

<a id="b40"></a>

这一行关闭套接字。随后进程终止。

<a id="b41"></a>

### UDPServer.py

<a id="b42"></a>

现在来看看这个应用的服务器端代码。

<a id="b43"></a>

> 原 PDF 本页的一处 `bind` 调用中有一个未配对的引号。这里的代码采用了[第 240 页](net-2-6.md#b85)完整 TCP 服务器示例中给出的空主机名字符串 `''`。

<a id="b44"></a>

```
from socket import *
serverPort = 12000
serverSocket = socket(AF_INET, SOCK_DGRAM)
serverSocket.bind(('', serverPort))
print("The server is ready to receive")
while True:
    message, clientAddress = serverSocket.recvfrom(2048)
    modifiedMessage = message.decode().upper()
    serverSocket.sendto(modifiedMessage.encode(), clientAddress)
```

> 校注　本页两处 bind 语句的空字符串引号在底本中残缺。阅读版依据第 240 页的完整示例补齐空字符串。

<a id="b45"></a>

注意，UDPServer 开头的代码与 UDPClient 相似。它也导入了 socket 模块，将整型变量 `serverPort` 设为 <span style="border-bottom:1px dotted currentColor" data-gap="233-1">12000</span>，并创建了一个类型为 `SOCK_DGRAM` 的套接字（即 UDP 套接字）。下面这一行是第一处与 UDPClient 有显著差异的代码。

<a id="b46"></a>

```
serverSocket.bind(('', serverPort))
```

<a id="b47"></a>

上面这行代码将端口号 <span style="border-bottom:1px dotted currentColor" data-gap="233-2">12000</span> 绑定（即分配）给服务器的套接字。因此，在 UDPServer 中，是由应用开发者编写的代码显式地为套接字分配端口号。这样，无论谁向服务器 IP 地址上的 <span style="border-bottom:1px dotted currentColor" data-gap="233-3">12000</span> 号端口发送分组，分组都会被交给这个套接字。UDPServer 随后进入一个 while 循环，这个循环使 UDPServer 能够一直不停地接收并处理客户端发来的分组。在 while 循环中，UDPServer 等待分组到达。

<a id="b48"></a>

```
message, clientAddress = serverSocket.recvfrom(2048)
```

<a id="b49"></a>

这行代码与我们在 UDPClient 中看到的类似。当分组到达服务器的套接字时，分组中的数据存入变量 `message`，分组的源地址存入变量 `clientAddress`。变量 clientAddress 既包含客户端的 IP 地址，也包含客户端的端口号。这里，UDPServer 要用到这些地址信息，因为它们提供了回信地址，类似于普通信件上的回信地址。有了这些源地址信息，服务器就知道该把回复发往何处了。

<a id="b50"></a>

```
modifiedMessage = message.decode().upper()
```

<a id="b51"></a>

这一行是我们这个简单应用的核心。它取出客户端发来的那一行文字，将报文转换为字符串后，用 `upper()` 方法把字母转换为大写。

<a id="b52"></a>

```
serverSocket.sendto(modifiedMessage.encode(), clientAddress)
```

<a id="b53"></a>

最后一行先将转为大写的报文从字符串转换为字节，再附上客户端的地址（IP 地址和端口号），并将得到的分组送入服务器的套接字。（如前所述，分组上也会附上服务器地址，不过这一步是自动完成的，无须在代码中显式指定。）因特网随后会把分组交付到这个客户端地址。发出分组后，服务器仍停留在 while 循环中，等待下一个 UDP 分组到达（它可以来自任何主机上运行的任何客户端）。

<a id="b54"></a>

要测试这对程序，需要在一台主机上运行 UDPClient.py，在另一台主机上运行 UDPServer.py。务必在 UDPClient.py 中填入正确的服务器主机名或 IP 地址。接下来，在服务器主机上执行编译好的服务器程序 UDPServer.py。这样就在服务器上创建了一个进程，它一直空闲等待，直到某个客户端与它联系。然后在客户机上执行编译好的客户端程序 UDPClient.py。这样就在客户机上创建了一个进程。最后，要在客户端使用这个应用，只需输入一个句子，再按回车键。

<a id="b55"></a>

要开发自己的 UDP 客户机–服务器应用，可以先对客户端程序或服务器程序稍作修改。例如，可以让服务器统计字母 <em>s</em> 出现的次数并返回这个数目，取代原先将所有字母转换为大写的操作。也可以修改客户端，让用户在收到转换为大写的句子后，能够继续向服务器发送更多句子。

<a id="b56"></a>

## 2.6.2 使用 TCP 进行套接字编程

<a id="b57"></a>

与 UDP 不同，TCP 是一种面向连接的协议。这意味着客户端和服务器在开始相互发送数据之前，必须先握手并建立一条 TCP 连接。TCP 连接的一端连着客户端套接字，另一端连着服务器套接字。创建 TCP 连接时，我们把客户端套接字地址（IP 地址和端口号）以及服务器套接字地址（IP 地址和端口号）与之关联起来。TCP 连接建立后，一方要向另一方发送数据，只需通过自己的套接字将数据送入 TCP 连接即可。这与 UDP 有所不同，使用 UDP 时，服务器必须先给分组附上目的地址，才能把分组送入套接字。

<a id="b58"></a>

现在我们仔细看看 TCP 中客户程序和服务器程序之间的交互。主动联系服务器是客户的任务。为能对客户的初次联系做出反应，服务器必须事先准备就绪。这意味着两件事。第一，和 UDP 一样，在客户试图发起联系之前，TCP 服务器必须已经作为一个进程运行起来。第二，服务器程序必须有一扇特殊的门，更确切地说，一个特殊的套接字，用来迎接运行在任意主机上的客户进程发起的初次联系。沿用前面用房子和门比喻进程和套接字的说法，我们有时会把客户的初次联系称为“敲迎客门”。

<a id="b59"></a>

服务器进程运行起来之后，客户进程就可以向服务器发起一条 TCP 连接。客户程序通过创建 TCP 套接字来完成这件事。客户创建自己的 TCP 套接字时，会指明服务器中迎接套接字的地址，即服务器主机的 IP 地址和该套接字的端口号。创建套接字之后，客户发起三次握手，与服务器建立 TCP 连接。三次握手在传输层内部进行，客户程序和服务器程序完全看不到这个过程。

<a id="b60"></a>

在三次握手过程中，客户进程敲响服务器进程的迎客门。服务器“听到”敲门声，就会新开一扇门，更确切地说，创建一个专门为这个客户服务的新套接字。在下面的例子中，迎客门是一个 TCP 套接字对象，我们称它为 `serverSocket`。新创建的、专供发起连接的客户使用的套接字称为 `connectionSocket`。初次接触 TCP 套接字的同学有时会混淆两种套接字。一种是迎接套接字，所有想与服务器通信的客户最初都通过它联系服务器。另一种是此后服务器端为与每个客户通信而分别创建的连接套接字。

<a id="b61"></a>

从应用的角度看，客户的套接字与服务器的连接套接字由一条管道直接相连。如 [图 2.23](net-2-6.md#b63) 所示，客户进程可以把任意字节送入自己的套接字，TCP 保证服务器进程（通过连接套接字）按发送顺序收到每一个字节。这样，TCP 就在客户进程与服务器进程之间提供了可靠的服务。此外，就像人们可以从同一扇门进出一样，客户进程既向自己的套接字写入字节，也从中读取字节。同样，服务器进程既从自己的连接套接字读取字节，也向其中写入字节。

<a id="b63"></a>

![图 2.23 · TCPServer 进程有两个套接字 — 客户套接字与服务器的迎接套接字进行三次握手。随后，客户套接字和服务器的连接套接字双向传送字节。](../../assets/net/drawings/fig-2-23-zh.svg)

<a id="b62"></a>

[图 2.23](net-2-6.md#b63)： TCPServer 进程有两个套接字

<a id="b64"></a>

我们用前面那个简单的客户—服务器应用来演示 TCP 套接字编程。客户向服务器发送一行数据，服务器把这一行中的字母转换为大写，再发回给客户。[图 2.24](net-2-6.md#b66) 突出了客户和服务器通过 TCP 传输服务通信时，与套接字有关的主要操作。

<a id="b66"></a>

![图 2.24 · 使用 TCP 的客户—服务器应用 — 服务器在端口 x 等待连接。建立 TCP 连接后，客户端发送请求并读取回答。服务器关闭连接套接字，再次等待连接。](../../assets/net/drawings/fig-2-24-zh.svg)

<a id="b65"></a>

[图 2.24](net-2-6.md#b66)： 使用 TCP 的客户—服务器应用

<a id="b67"></a>

### TCPClient.py

<a id="b68"></a>

下面是应用的客户端代码。

<a id="b69"></a>

```
from socket import *
serverName = 'servername'
serverPort = 12000
clientSocket = socket(AF_INET, SOCK_STREAM)
clientSocket.connect((serverName,serverPort))
sentence = input('Input lowercase sentence:')
clientSocket.send(sentence.encode())
modifiedSentence = clientSocket.recv(1024)
print('From Server: ', modifiedSentence.decode())
clientSocket.close()
```

<a id="b70"></a>

现在我们来看一看代码中与 UDP 实现有显著差异的那些行。第一处是创建客户套接字的这一行。

<a id="b71"></a>

```
clientSocket = socket(AF_INET, SOCK_STREAM)
```

<a id="b72"></a>

这一行创建了客户的套接字，名为 `clientSocket`。第一个参数仍表示底层网络使用 <span style="border-bottom:1px dotted currentColor" data-gap="238-1">IPv4</span>。第二个参数表明套接字的类型为 `SOCK_STREAM`，这说明它是 TCP 套接字（而非 UDP 套接字）。注意，这里创建客户套接字时，我们仍然没有指定端口号，依旧让操作系统代为选择。接下来的这行代码与我们在 UDPClient 中看到的很不相同。

> 中文第 8 版第 127 页　旧版 TCP 示例仍用 AF\_INET 指定 IPv4 地址族，第二个参数改用 SOCK\_STREAM 指定流式套接字。

<a id="b73"></a>

```
clientSocket.connect((serverName,serverPort))
```

<a id="b74"></a>

回想一下，在客户能够使用 TCP 套接字向服务器发送数据（反过来也一样）之前，客户和服务器之间必须先建立一条 TCP 连接。上面这行代码就发起了客户与服务器之间的 TCP 连接。`connect()` 方法的参数是这条连接在服务器一端的地址。执行这行代码后，双方进行三次握手，在客户与服务器之间建立一条 TCP 连接。

<a id="b75"></a>

```
sentence = input('Input lowercase sentence:')
```

<a id="b76"></a>

与 UDPClient 一样，上面的代码从用户那里获取一个句子。字符串 `sentence` 不断接收字符，直到用户按回车键结束这一行。下一行代码也与 UDPClient 中的很不相同。

<a id="b77"></a>

```
clientSocket.send(sentence.encode())
```

<a id="b78"></a>

上面这行代码把 `sentence` 通过客户的套接字送入 TCP 连接。注意，程序并没有像使用 UDP 套接字时那样，显式地创建分组并给分组附上目的地址。客户程序只是把字符串 `sentence` 中的字节送入 TCP 连接。随后，客户就等待接收服务器发来的字节。

<a id="b79"></a>

```
modifiedSentence = clientSocket.recv(2048)
```

<a id="b80"></a>

从服务器发来的字符到达后，会被放入字符串 `modifiedSentence` 中。字符不断累积在 `modifiedSentence` 中，直到遇到标志一行结束的回车符。打印出转换成大写的句子后，我们关闭客户的套接字。

<a id="b81"></a>

```
clientSocket.close()
```

<a id="b82"></a>

最后一行代码关闭了套接字，从而也关闭了客户与服务器之间的 TCP 连接。它会使客户中的 TCP 向服务器中的 TCP 发送一份 TCP 报文（见 [第 3.5 节](net-3-5.md)）。

<a id="b83"></a>

### TCPServer.py

<a id="b84"></a>

现在我们来看看服务器程序。

<a id="b85"></a>

```
from socket import *
serverPort = 12000
serverSocket = socket(AF_INET,SOCK_STREAM)
serverSocket.bind(('',serverPort))
serverSocket.listen(1)
print('The server is ready to receive')
while True:
    connectionSocket, addr = serverSocket.accept()
    sentence = connectionSocket.recv(1024).decode()
    capitalizedSentence = sentence.upper()
    connectionSocket.send(capitalizedSentence.encode())
    connectionSocket.close()
```

<a id="b86"></a>

下面看看哪些代码行与 UDPServer 和 TCPClient 中的有显著差异。和 TCPClient 一样，服务器用下面这行代码创建一个 TCP 套接字。

<a id="b87"></a>

```
serverSocket=socket(AF_INET,SOCK_STREAM)
```

<a id="b88"></a>

与 UDPServer 类似，我们把服务器的端口号 `serverPort` 与这个套接字关联起来。

<a id="b89"></a>

> 原 PDF 本页的一处 `bind` 调用中有一个未配对的引号。这里的代码采用了[第 240 页](net-2-6.md#b85)完整 TCP 服务器示例中给出的空主机名字符串 `''`。

<a id="b90"></a>

```
serverSocket.bind(('',serverPort))
```

> 校注　原页分行讲解里的引号不完整。此行已根据同页完整程序补齐空字符串。

<a id="b91"></a>

不过，使用 TCP 时，`serverSocket` 将充当迎接套接字。设好这扇迎客门后，我们就等着听有没有客户来敲门。

<a id="b92"></a>

```
serverSocket.listen(1)
```

<a id="b93"></a>

这一行让服务器监听来自客户的 TCP 连接请求。参数指定了排队等候的连接数上限（至少为 <span style="border-bottom:1px dotted currentColor" data-gap="240-1">1</span>）。

<a id="b94"></a>

```
connectionSocket, addr = serverSocket.accept()
```

<a id="b95"></a>

当客户敲响这扇门时，程序调用 serverSocket 的 `accept()` 方法，在服务器中创建一个名为 `connectionSocket` 的新套接字，专门为这个客户服务。接着，客户和服务器完成握手，在客户的 `clientSocket` 与服务器的 `connectionSocket` 之间建立一条 TCP 连接。TCP 连接建立后，客户和服务器就可以通过它相互发送字节了。TCP 既保证从一端发出的所有字节都能到达另一端，又保证这些字节按序到达。

<a id="b96"></a>

```
connectionSocket.close()
```

<a id="b97"></a>

在这个程序中，把修改后的句子发给客户之后，我们就关闭连接套接字。不过，由于 `serverSocket` 仍然开着，现在另一个客户可以来敲门，给服务器发来一个句子让它修改。

<a id="b98"></a>

到这里，我们就讲完了 TCP 套接字编程。建议你在两台不同的主机上分别运行这两个程序，也试着修改它们，让它们完成略有不同的任务。你应该把这对 UDP 程序与这对 TCP 程序做个比较，看看它们有哪些差异。还应当多做几道[第 2 章](net-2.md)和[第 3 章](net-3.md)末尾介绍的套接字编程作业。最后，我们希望有朝一日，掌握了这些套接字程序以及更高级的套接字程序后，你能编写出自己广受欢迎的网络应用，名利双收，到时可别忘了本教材的作者！

<a id="b99"></a>

## 2.6.3 使用 QUIC 进行套接字编程

<a id="b100"></a>

本节最后，我们从总体上介绍应用开发者如何利用 QUIC API 在客户与服务器之间传送报文。考虑一个 Web 浏览器使用 <span style="border-bottom:1px dotted currentColor" data-gap="241-1">HTTP/3</span> 协议向同样运行 <span style="border-bottom:1px dotted currentColor" data-gap="241-2">HTTP/3</span> 的服务器请求 Web 页面时的情形。客户在 UDP 之上发起 QUIC 握手，取代传统的 TCP 握手。QUIC 把 <span style="border-bottom:1px dotted currentColor" data-gap="241-3">TLS 1.3</span> 握手融入 QUIC 握手中，这意味着建立连接和设置加密可以并行进行，无须像 <span style="border-bottom:1px dotted currentColor" data-gap="242-1">HTTP/2</span> 时那样串行进行。尽管 UDP 是无连接的，QUIC 却是面向连接的。因此，无论不同的 HTTP 请求针对同一个还是不同的 Web 页面，客户和服务器都可以在这些请求之间保留连接信息。

<a id="b101"></a>

现在我们把注意力转到 <span style="border-bottom:1px dotted currentColor" data-gap="242-2">HTTP/3</span> 服务器上，假设客户与服务器之间已经建立了连接。通过 QUIC 连接收到一个或多个请求后，服务器需要向客户发送 HTTP 报文，每份报文封装一个对象。<span style="border-bottom:1px dotted currentColor" data-gap="242-3">HTTP/3</span> 服务器会使用 QUIC API，为每份要发送的报文创建一条独立的流和相应的流 ID。例如，服务器可以为基本 HTML 页面创建流 <span data-gap="242-4">[…]</span>，为一个 CSS 对象创建流 <span data-gap="242-5">[…]</span>，再为一幅图像创建流 <span data-gap="242-6">[…]</span>。然后，它可以把这三份报文接连送入 QUIC 连接。当 <span style="border-bottom:1px dotted currentColor" data-gap="242-7">HTTP/3</span> 要发送报文时，它会向 QUIC API 指明 QUIC 连接 ID 和流 ID。加密、把流（即报文）拆分成较小的帧以及流的复用等工作，全部由 QUIC 子层在内部处理。<span style="border-bottom:1px dotted currentColor" data-gap="242-8">HTTP/3</span> 服务器还可以指示 QUIC API 根据资源的重要性为各条流安排优先级。例如，<span style="border-bottom:1px dotted currentColor" data-gap="242-9">HTTP/3</span> 服务器可以告诉 QUIC 优先处理 HTML 内容（因为它构成了网页的基本结构），先发送这些内容，再发送图像或 JavaScript 等其他资源。

<a id="b102"></a>

重要的是，<span style="border-bottom:1px dotted currentColor" data-gap="242-10">HTTP/3</span> 代码只与 QUIC API 交互，无须直接与底层的 UDP 套接字 API 交互。因此，从 <span style="border-bottom:1px dotted currentColor" data-gap="242-11">HTTP/3</span> 应用开发者的角度看，<span style="border-bottom:1px dotted currentColor" data-gap="242-12">HTTP/3</span> 运行在 QUIC 传输协议之上。
