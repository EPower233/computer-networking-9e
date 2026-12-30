# 8.6 用 TLS 保障 TCP 和 HTTP 连接的安全

原版第 857–867 页 · [English](../en/net-8-6.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-8-6.html)

参校 · 中文第 8 版第 442 页 · 8.6 使 TCP 连接安全的 TLS

<a id="b0"></a>

在上一节中，我们看到密码技术如何为电子邮件这一特定应用提供机密性、数据完整性和端点认证。本节将在协议栈中下移一层，考察如何利用密码技术为 TCP 和 HTTP 增加安全服务，包括机密性、数据完整性和端点认证。提供这些安全服务的协议称为传输层安全（TLS）协议。

<a id="b1"></a>

回想一下，我们在[第 2.2.6 节](net-2-2.md#b87)中学过，严格地说，TLS 是一个应用层协议，它在使用 TLS 的客户进程和服务器进程之间提供安全服务。以往，TLS 一直在 TCP 之上实现，为底层 TCP 提供的进程间服务提供安全保障。我们在[第 2.2.6 节](net-2-2.md#b87)中还学过，如今 TLS 也作为 QUIC 协议的一部分运行在 UDP 之上，QUIC 为 <span style="border-bottom:1px dotted currentColor" data-gap="857-1">HTTP/3</span> 提供传输服务。

> 另见　[第 2.2.7 节](net-2-2.md#b100) TLS 在协议栈中的位置及其与 QUIC 的集成

<a id="b2"></a>

TLS 起源于更早的安全套接字层（SSL）协议，该协议是为网景公司开发并发布的。事实上，规定了 <span data-gap="857-2">[…]</span> 的 RFC 2246 就指出，“本协议与 <span style="border-bottom:1px dotted currentColor" data-gap="857-3">SSL 3.0</span> 之间的差异并不大。”顺便提一下，保护 TCP 安全的基本思想早在网景公司开展这项工作之前就已出现（例如，参见 \[Woo1994\]）。

<a id="b3"></a>

TLS 的部署十分广泛。所有流行的 Web 浏览器和 Web 服务器都支持 TLS，<span data-gap="857-4">[…]</span> 默认使用 TLS，Gmail 和几乎所有电子商务网站（包括亚马逊、eBay 和淘宝）也都使用 TLS。每年通过 TLS 完成的消费金额达数千亿美元。事实上，如果你曾在因特网上用信用卡购买过东西，那么几乎可以肯定，你的浏览器与服务器为这次购物进行的通信使用了 TLS。（当 URL 以“https:”而非“http:”开头时，就可以看出浏览器正在使用 TLS。）TLS 的当前版本是 <span style="border-bottom:1px dotted currentColor" data-gap="858-1">TLS 1.3</span>，由 RFC 8446 规定。与早期版本相比，<span style="border-bottom:1px dotted currentColor" data-gap="858-2">TLS 1.3</span> 采用了更快的初始握手（见[第 2.2.6 节](net-2-2.md#b87)），并移除了较旧、安全性较低的密码算法和过程。

> 另见　[第 2.2.7 节](net-2-2.md#b100) QUIC 集成 TLS 1.3 后的握手时延

<a id="b4"></a>

为了理解为什么需要 TLS，我们来看看一个典型的电子商务场景。Bob 上网浏览时来到销售香水的 Alice 公司网站。网站显示一张表单，要求 Bob 输入想买的香水种类和数量、自己的地址以及支付卡号。Bob 输入这些信息，单击“提交”，然后期待收到（通过普通邮政寄来的）所购香水。他还预计下一期支付卡账单上会有这笔订单的扣款记录。这一切听起来都很美好，但如果不采取任何安全措施，恐怕会有几件意想不到的事在等着 Bob。

<a id="b5"></a>

- 如果没有机密性保护（加密），入侵者就可能截获 Bob 的订单，获取他的支付卡信息。随后，入侵者就可以购物，让 Bob 买单。

<a id="b6"></a>

- 如果没有数据完整性保护，入侵者就可能修改 Bob 的订单，让他买下的香水瓶数变成原本想买的 10 倍。

<a id="b7"></a>

- 最后，如果不进行服务器认证，某台服务器尽管显示着 Alice 公司著名的标志，实际上网站却可能由冒充 Alice 公司的 Trudy 维护。收到 Bob 的订单后，Trudy 就可能拿了 Bob 的钱一走了之。Trudy 也可能收集 Bob 的姓名、地址和信用卡号，盗用他的身份。

<a id="b8"></a>

TLS 通过为运行在其上层的应用提供机密性、数据完整性、服务器认证和客户认证，来解决这些问题。

<a id="b9"></a>

## 8.6.1 总体思路

<a id="b10"></a>

我们先介绍一个简化版的 TLS，以便从全局上理解为什么需要 TLS 以及它如何工作。我们把这个简化版 TLS 称为“准 TLS”。介绍完准 TLS 后，下一小节将介绍真正的 TLS，补齐各项细节。准 TLS（以及 TLS）有 3 个阶段，即握手、密钥导出和数据传输。现在以客户（Bob）与服务器（Alice）之间的一次通信会话为例，介绍这 3 个阶段。其中，Alice 拥有一对私钥和公钥，以及一份将她的身份与公钥绑定的证书。我们将结合保护 TCP 连接这一场景来介绍 TLS，不过别忘了，QUIC 也使用 TLS 来保护基于 UDP 的进程间通信。

<a id="b11"></a>

### 握手

<a id="b12"></a>

在握手阶段，Bob 需要（a）与 Alice 建立一条 TCP 连接，（b）验证 Alice 确实是 Alice，以及（c）给 Alice 发送一个主密钥，Alice 和 Bob 将用它生成这次 TLS 会话所需的全部对称密钥。这 3 个步骤如[图 8.24](net-8-6.md#b14)所示。注意，TCP 连接一旦建立，Bob 就给 Alice 发送一条问候报文。Alice 随后用包含她的公钥的证书作出响应。如[第 8.3 节](net-8-3.md)所述，由于证书经过 CA 认证，Bob 可以确信证书中的公钥属于 Alice。接着，Bob 生成一个主秘密（MS）（仅用于这次 TLS 会话），用 Alice 的公钥加密 MS，得到加密的主秘密（EMS），然后将 EMS 发送给 Alice。Alice 用自己的私钥解密 EMS，得到 MS。这一阶段结束后，Bob 和 Alice 都知道这次 TLS 会话的主秘密，其他人则一概不知。

<a id="b14"></a>

![图 8.24 · 以建立 TCP 连接开始的准 TLS 握手 — TCP 连接、TLS 问候与证书、主秘密的生成和传送。](../../assets/net/drawings/fig-8-24-zh.svg)

<a id="b13"></a>

[图 8.24](net-8-6.md#b14)： 以建立 TCP 连接开始的准 TLS 握手

<a id="b15"></a>

### 密钥派生

<a id="b16"></a>

原则上，Bob 和 Alice 现在共享的 MS 可以用作对称会话密钥，用于随后所有的加密和数据完整性检验。不过，人们普遍认为，让 Alice 和 Bob 各自使用不同的密钥，并且为加密和完整性检验使用不同的密钥，会更安全。因此，Alice 和 Bob 都用 MS 生成以下 4 个密钥。

<a id="b17"></a>

- $E_B$ 用于加密 Bob 发往 Alice 的数据的密钥

<a id="b18"></a>

- $M_B$ 用于 Bob 发往 Alice 的数据的 HMAC 密钥，其中 HMAC \[RFC 2104\] 是我们在[第 8.3.2 节](net-8-3.md#b19)中见过的一种标准化的基于散列的报文认证码（MAC）

<a id="b19"></a>

- $E_A$ 用于加密 Alice 发往 Bob 的数据的密钥

<a id="b20"></a>

- $M_A$ 用于 Alice 发往 Bob 的数据的 HMAC 密钥

<a id="b21"></a>

Alice 和 Bob 各自从 MS 生成这 4 个密钥。最简单的做法是直接把 MS 分割成 4 个密钥。（不过我们将看到，真正的 TLS 要稍微复杂一些。）密钥导出阶段结束时，Alice 和 Bob 都拥有全部 4 个密钥。两个加密密钥用于加密数据，两个 HMAC 密钥用于验证数据的完整性。

<a id="b22"></a>

### 数据传输

<a id="b23"></a>

现在，Alice 和 Bob 共享相同的 4 个会话密钥（$E_B$、$M_B$、$E_A$ 和 $M_A$），可以开始通过 TCP 连接相互发送受保护的数据了。由于 TCP 是字节流协议，一种自然的做法是让 TLS 边接收应用数据边加密，再把加密后的数据随即交给 TCP。但这样一来，用于完整性检验的 HMAC 该放在哪里呢？我们当然不希望等到 TCP 会话结束时，才验证 Bob 在整个会话期间发送的全部数据的完整性！为了解决这个问题，TLS 将数据流拆分成一条条记录，在每条记录后附加一个用于完整性检验的 HMAC，然后对 $\text{记录}+\text{HMAC}$ 加密。为了生成 HMAC，Bob 按照[第 8.3 节](net-8-3.md)所述，将记录数据连同密钥 $M_B$ 一起输入一个散列函数。为了加密打包后的 $\text{记录}+\text{HMAC}$，Bob 使用自己的会话加密密钥 $E_B$。随后，将这个加密的包交给 TCP，通过因特网传输。

<a id="b24"></a>

Although this approach goes a long way, it still isn’t bullet-proof when it comes to providing data integrity for the entire message stream. In particular, suppose Trudy is a woman-in-the-middle and has the ability to insert, delete, and replace segments in the stream of TCP segments sent between Alice and Bob. Trudy, for example, could capture two segments sent by Bob, reverse the order of the segments, adjust the TCP sequence numbers (which are not encrypted), and then send the two reverse-ordered segments to Alice. Assuming that each TCP segment encapsulates exactly one record, let’s now take a look at how Alice would process these segments.

<a id="b25"></a>

<strong>1.</strong> TCP running in Alice would think everything is fine and pass the two records to the TLS sublayer.

<a id="b26"></a>

<strong>2.</strong> TLS in Alice would decrypt the two records.

<a id="b27"></a>

<strong>3.</strong> TLS in Alice would use the HMAC in each record to verify the data integrity of the two records.

<a id="b28"></a>

<strong>4.</strong> TLS would then pass the decrypted byte streams of the two records to the application layer; but the complete byte stream received by Alice would not be in the correct order due to reversal of the records!

<a id="b29"></a>

You are encouraged to walk through similar scenarios for when Trudy removes segments or when Trudy replays segments.

<a id="b30"></a>

你大概已经猜到，解决这一问题的办法就是使用序号。TLS 的做法如下。Bob 维护一个序号计数器，初值为零，每发送一条 TLS 记录就递增一次。Bob 并不把序号实际放在记录中，但在计算 HMAC 时会将序号纳入计算。因此，现在的 HMAC 是将数据、HMAC 密钥 <span data-gap="862-1">[…]</span> 和当前序号合在一起计算得到的散列值。Alice 跟踪 Bob 的序号，这样她就可以在计算 HMAC 时计入相应的序号，从而验证记录的数据完整性。以这种方式使用 TLS 序号，可以防止 Trudy 发起中间人攻击，例如打乱报文段的顺序或重放报文段。（为什么？）

<a id="b31"></a>

### TLS 记录

<a id="b32"></a>

[图 8.25](net-8-6.md#b34) 展示了简化版 TLS 的记录。该记录由类型字段、版本字段、长度字段、数据字段和 HMAC 字段组成。注意，前三个字段不加密。类型字段指明该记录是握手报文还是包含应用数据的报文。如下文所述，该字段还用于关闭 TLS 连接。接收端的 TLS 利用长度字段从收到的 TCP 字节流中提取 TLS 记录。版本字段的含义不言自明。

<a id="b34"></a>

<table><thead><tr><th>类型</th><th>版本</th><th>长度</th><th>数据</th><th>HMAC</th></tr></thead><tbody><tr><td colspan="3"></td><td colspan="2">用 <i>E</i><sub>B</sub> 加密</td></tr></tbody></table>

<a id="b33"></a>

[图 8.25](net-8-6.md#b34)： 简化版 TLS 的记录格式

<a id="b35"></a>

## 8.6.2 深入了解 TLS 1.3

<a id="b36"></a>

上一小节介绍了简化版 TLS 协议，让我们对为什么需要 TLS 以及 TLS 如何工作有了基本的了解。有了这些基础，我们现在可以再深入一点，考察实际 TLS 协议的要点。建议你在阅读这部分 TLS 协议介绍的同时，完成本教材网站上提供的 Wireshark TLS 实验。

<a id="b37"></a>

TLS 协议从 <span data-gap="863-1">[…]</span> 演进到 <span data-gap="863-2">[…]</span>，再到 <span data-gap="863-3">[…]</span>，直到如今的 <span style="border-bottom:1px dotted currentColor" data-gap="863-4">TLS 1.3</span> \[RFC 8446\]，其间经历了一系列变化。有些变化是为了修复早期版本中发现的安全缺陷，或采纳新出现的安全最佳实践。另一些变化则是为了提高 TLS 的性能，特别是尽可能减少建立 TLS 连接所需的 RTT 数。这是我们先前在 [第 2 章](net-2.md) 研究 HTTP 协议的演进时就遇到过的一个主题。尽管有这些变化，TLS 的目标始终如一，即为通过 TLS 通信的客户机和服务器进程提供机密性、数据完整性和身份鉴别。我们将看到，TLS 利用本章前面学过的基本密码安全技术来实现这一目标。

<a id="b38"></a>

### TLS 1.3 握手

<a id="b39"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="863-5">TLS 1.3</span> 握手的目标是让客户机与服务器安全地商定用于提供机密性、数据完整性和身份鉴别的密码套件，执行身份鉴别，并商定一个新的共享主秘密，称为临时密钥。随后，这个临时密钥将用于派生其他共享密钥，供受 TLS 保护的会话在后续阶段使用。通常情况下，<span style="border-bottom:1px dotted currentColor" data-gap="863-6">TLS 1.3</span> 握手包含以下几个步骤：

<a id="b40"></a>

- 客户机问候（Client Hello）。在 Client Hello 报文中，客户机指明 TLS 版本号 <span data-gap="864-1">[…]</span>、从三种密码套件中选出的一种及其参数，以及一个用于防止重放攻击的一次性随机数。密码套件有以下组成部分：（i）用于生成主秘密的密钥交换技术，以及握手后用于从主秘密派生更多密钥的 SHA 散列算法；（ii）数据传输过程中使用的带关联数据的认证加密（AEAD）算法。只需一个 AEAD 算法，就能同时为传输的数据提供机密性和完整性，无须分别使用加密算法和报文完整性算法，其中加密采用 AES 或 ChaCha20。无论哪种情况，生成主秘密时都使用我们在 [第 8.2.2 节](net-8-2.md#b43) 中研究过的 Diffie-Hellman（DH）密钥协商的一种变体。

<a id="b41"></a>

- 服务器问候与完成（Server Hello、Finished）。<span style="border-bottom:1px dotted currentColor" data-gap="864-2">TLS 1.3</span> 服务器刚说完“你好”，紧接着就说“再见”。Server Hello 报文包含服务器的证书、选定的密码套件和服务器生成的一次性随机数。由于 Client Hello 报文包含 DH 密钥协商所需的客户机端公开值，服务器会生成自己的 DH 公开值和私有值，再利用客户机的公开值和服务器自己的 DH 私有值生成共享主秘密。服务器将自己的 DH 公开值放在发往客户机的 Server Hello 报文中。

<a id="b42"></a>

- 客户机完成（Client Finished）。客户机验证签名和证书，并根据自己在 DH 密钥协商中的私有值和收到的服务器 DH 公开值，生成自己的一份主秘密。Finished 报文包含对 Client Hello 和 Server Hello 报文计算得到并已签名的散列值，用来验证这些报文已经收到且未经篡改。Finished 报文本身使用从主秘密派生出的密钥加密并签名。

<a id="b43"></a>

一旦发出 Client Finished 报文，客户机就可以立即向服务器发送应用报文（例如 HTTP GET 报文），此时这些报文及其响应都受到 TLS 保护。如 [图 8.26](net-8-6.md#b45) 所示，<span style="border-bottom:1px dotted currentColor" data-gap="865-1">TLS 1.3</span> 只需要一个 RTT，比早期 TLS 版本所需的两个或更多 RTT 有所减少。

<a id="b45"></a>

![图 8.26 · TLS 1.3 握手 — 客户机和服务器之间的 TLS 1.3 握手报文。](../../assets/net/drawings/fig-8-26-zh.svg)

<a id="b44"></a>

[图 8.26](net-8-6.md#b45)： TLS 1.3 握手

<a id="b46"></a>

当 <span style="border-bottom:1px dotted currentColor" data-gap="865-2">TLS 1.3</span> 运行在 TCP 之上时，必须先建立 TCP 连接，才能进行 TLS 握手。因此，在 TCP 之上运行 <span style="border-bottom:1px dotted currentColor" data-gap="865-3">TLS 1.3</span> 时，客户机需要经过两个 RTT 才能开始发送数据（例如最初的 HTTP 请求报文）。相比之下，使用 QUIC 时，<span style="border-bottom:1px dotted currentColor" data-gap="865-4">TLS 1.3</span> 直接集成在 QUIC 中，并不运行在 QUIC 之上。在 QUIC 中，<span style="border-bottom:1px dotted currentColor" data-gap="865-5">TLS 1.3</span> 的 Client Hello 报文是 QUIC 连接建立报文的一部分，通过 UDP 发送。因此，使用 QUIC 时，客户机只需等待一个 RTT，就能开始向服务器发送数据。如果客户机和服务器先前已经通信过，并在当时商定了今后建立 TLS 连接时使用的 TLS 参数，那么使用 QUIC 时所需的 RTT 数甚至可以为零（即客户机可以立即开始向服务器发送受 TLS 保护的数据）。

<a id="b47"></a>

You may be wondering why there are nonces In the TLS handshake. Don’t sequence numbers suffice for preventing the segment replay attack? The answer is yes, but they don’t alone prevent the “connection replay attack.” Consider the following connection replay attack. Suppose Trudy sniffs all messages between Alice and Bob. The next day, Trudy masquerades as Bob and sends to Alice exactly the same sequence of messages that Bob sent to Alice on the previous day. If Alice doesn’t use nonces, she will respond with exactly the same sequence of messages she sent the previous day. Alice will not suspect any funny business, as each message she receives will pass the integrity check. If Alice is an e-commerce server, she will think that Bob is placing a second order (for exactly the same thing). On the other hand, by including a nonce in the protocol, Alice will send different nonces for each TCP session, causing the encryption keys to be different on the two days. Therefore, when Alice receives played-back TLS records from Trudy, the records will fail the integrity checks, and the bogus e-commerce transaction will not succeed. In summary, in TLS, nonces are used to defend against the “connection replay attack” and sequence numbers are used to defend against replaying individual packets during an ongoing session.

<a id="b48"></a>

包含 TLS 握手报文和后续应用层数据的 <span style="border-bottom:1px dotted currentColor" data-gap="866-1">TLS 1.3</span> 记录，其格式与 [图 8.25](net-8-6.md#b34) 所示的简化版 TLS 记录格式相同，唯一的区别是无须显式的 HMAC，因为 AEAD 算法同时为传输的数据提供机密性和完整性。

<a id="b49"></a>

### 关闭连接

<a id="b50"></a>

At some point, either Bob or Alice will want to end the TLS session. One approach would be to let Bob end the TLS session by simply terminating the underlying TCP connection—that is, by having Bob send a TCP FIN segment to Alice. But such a naive design sets the stage for the <em>truncation attack</em> whereby Trudy once again gets in the middle of an ongoing TLS session and ends the session early with a TCP FIN. If Trudy were to do this, Alice would think she received all of Bob’s data when actuality she only received a portion of it. The solution to this problem is to indicate in the type field whether the record serves to terminate the TLS session. By including such a field, if Alice were to receive a TCP FIN before receiving a closure TLS record, she would know that something funny was going on.

<a id="b51"></a>

至此，我们对 TLS 的介绍就结束了。我们已经看到，TLS 运用了[第 8.2 节](net-8-2.md)和[第 8.3 节](net-8-3.md)讨论过的许多密码学原理。希望更深入探索 TLS 的读者，可以阅读 Rescorla 关于 SSL/TLS 的奠基性著作 \[Rescorla 2001\]，以及有关 <span style="border-bottom:1px dotted currentColor" data-gap="867-1">TLS 1.3</span> 的较新资料 <span style="border-bottom:1px dotted currentColor" data-gap="867-2">\[Cloudflare TLS 2018, Cloudflare TLS 2025\]。</span>
