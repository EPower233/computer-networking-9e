# 8.4 端点身份鉴别

原版第 844–849 页 · [English](../en/net-8-4.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-8-4.html)

参校 · 中文第 8 版第 436 页 · 8.4 端点鉴别

<a id="b0"></a>

端点认证是一个实体通过计算机网络向另一个实体证明自己身份的过程。例如，用户向电子邮件服务器证明自己的身份。人与人之间有多种相互认证的方法。见面时，我们认得彼此的面孔，打电话时，我们听得出彼此的声音，过海关时，海关官员把我们与护照上的照片进行比对，核验我们的身份。

<a id="b1"></a>

本节考察双方通过网络通信时，一方如何认证另一方的身份。这里，我们着重讨论如何在通信实际发生的那一刻，认证一个“在线”的通信方。用户向电子邮件服务器证明自己的身份就是一个具体的例子。这个问题与[第 8.3 节](net-8-3.md)中研究的问题略有不同，那里要证明的是过去某个时刻收到的一条报文确实来自其声称的发送方。

<a id="b2"></a>

通过网络进行认证时，通信双方不能依赖容貌或声纹等生物特征信息。事实上，我们将在后面的案例研究中看到，需要相互认证的往往是路由器、客户进程和服务器进程等网络构件。在这里，认证必须完全依据认证协议执行过程中交换的报文和数据来完成。通常，在通信双方运行某个其他协议（例如可靠数据传输协议、路由信息交换协议或电子邮件协议）之前，先要运行认证协议。认证协议首先使双方都确信对方的身份，只有认证完成后，双方才开始处理手头的工作。

<a id="b3"></a>

我们在[第 3 章](net-3.md)中曾逐步设计可靠数据传输（rdt）协议。类似地，在这里逐步设计一个认证协议的多个版本，并在设计过程中逐一找出各版本的漏洞，也会让我们很受启发。我们将这个协议称为 ap（认证协议）。（如果你喜欢这样一步步改进设计，或许也会喜欢 \[Bryant 1988\]。该文以虚构的故事讲述一个开放网络认证系统的设计者之间的交流，以及他们如何发现其中许多微妙的问题。）

<a id="b4"></a>

假设 Alice 需要向 Bob 证明自己的身份。

<a id="b5"></a>

我们能想到的最简单的认证协议，也许就是 Alice 只向 Bob 发送一条报文，说自己是 Alice。这个协议如[图 8.15](net-8-4.md#b7)所示。这里的缺陷显而易见，Bob 根本无从得知发送“我是 Alice”这条报文的人确实是 Alice。例如，Trudy（入侵者）同样可以发送这样的报文。

<a id="b7"></a>

![图 8.15 · 协议 ap1.0 及其失效的一种情形 — 两幅图中的“我是 Alice”报文。](../../assets/net/drawings/fig-8-15-zh.svg)

<a id="b6"></a>

[图 8.15](net-8-4.md#b7)： 协议 ap1.0 及其失效的一种情形

<a id="b8"></a>

### 身份鉴别协议 ap2.0

<a id="b9"></a>

如果 Alice 有一个众所周知的网络地址（如 IP 地址），并且总是从该地址发起通信，Bob 就可以尝试通过检查承载认证报文的 IP 数据报中的源地址是否与 Alice 的已知地址相符，来认证 Alice 的身份。地址相符，Alice 就通过了认证。这也许能阻止一个对网络知之甚少的入侵者冒充 Alice，但可挡不住一位认真研读本书的学生，也挡不住许多其他人！

<a id="b10"></a>

通过学习网络层和数据链路层，我们知道，构造一个 IP 数据报，给它填上任意想用的 IP 源地址（例如 Alice 众所周知的 IP 地址），再通过链路层协议将数据报发给第一跳路由器，并不算难（例如，在能够获得操作系统代码、能自行构建操作系统内核的情况下，Linux 和其他几种免费提供的操作系统就具备这样的条件）。此后，这个源地址有误的数据报就会被一路照常转发给 Bob。[图 8.16](net-8-4.md#b12)所示的这种做法是 IP 欺骗的一种形式。如果把 Trudy 的第一跳路由器配置为只转发源 IP 地址为 Trudy 的 IP 地址的数据报，就能避免这种 IP 欺骗 \[RFC 2827\]。然而，这项功能并未得到普遍部署或强制执行。因此，Bob 如果想当然地认为 Trudy 的网络管理员（也许就是 Trudy 本人）已将她的第一跳路由器配置为只转发地址正确的数据报，那就太傻了。

<a id="b12"></a>

![图 8.16 · 协议 ap2.0 及其失效的一种情形 — 两幅图中的“我是 Alice”报文和 Alice 的 IP 地址。](../../assets/net/drawings/fig-8-16-zh.svg)

<a id="b11"></a>

[图 8.16](net-8-4.md#b12)： 协议 ap2.0 及其失效的一种情形

<a id="b13"></a>

### 身份鉴别协议 ap3.0

<a id="b14"></a>

一种经典的认证方法是使用保密的口令。口令是认证方与被认证者之间的共享秘密。Gmail、Facebook、Telnet、FTP 和许多其他服务都采用口令认证。因此，在协议 <span style="border-bottom:1px dotted currentColor" data-gap="846-1">ap3.0</span> 中，Alice 将自己的秘密口令发送给 Bob，如[图 8.17](net-8-4.md#b16)所示。

<a id="b16"></a>

![图 8.17 · 协议 ap3.0 及其失效的一种情形 — 两幅图中的身份与口令报文、OK 应答和录音机图符。](../../assets/net/drawings/fig-8-17-zh.svg)

<a id="b15"></a>

[图 8.17](net-8-4.md#b16)： 协议 ap3.0 及其失效的一种情形

<a id="b17"></a>

Since passwords are so widely used, we might suspect that protocol <span data-gap="847-1">[…]</span> is fairly secure. If so, we’d be wrong! The security flaw here is clear. If Trudy eavesdrops on Alice’s communication, then she can learn Alice’s password. Lest you think this is unlikely, consider the fact that when you Telnet to another machine and log in, the login password is sent unencrypted to the Telnet server. Someone connected to the Telnet client or server’s LAN can possibly sniff (read and store) all packets transmitted on the LAN and thus steal the login password. In fact, this is a well-known approach for stealing passwords (see, for example, \[Jimenez 1997\]). Such a threat is obviously very real, so <span data-gap="847-2">[…]</span> clearly won’t do.

<a id="b18"></a>

### 身份鉴别协议 ap3.1

<a id="b19"></a>

要改进 <span data-gap="847-3">[…]</span>，接下来我们自然会想到对口令加密。这样可以防止 Trudy 获知 Alice 的口令。假设 Alice 和 Bob 共享一个对称秘密密钥 <span data-gap="847-4">[…]</span>，那么 Alice 可以对口令加密，并将表明自己身份的报文“`I am Alice`”连同加密后的口令一起发送给 Bob。随后，Bob 将口令解密，如果口令正确，就确认 Alice 的身份。Bob 之所以放心地确认 Alice 的身份，是因为 Alice 不仅知道口令，还知道加密该口令所需的共享秘密密钥的值。我们称这个协议为 <span data-gap="847-5">[…]</span>。

<a id="b20"></a>

While it is true that <span data-gap="848-1">[…]</span> prevents Trudy from learning Alice’s password, the use of cryptography here does not solve the authentication problem. Bob is subject to a <strong>playback attack</strong>: Trudy need only eavesdrop on Alice’s communication, record the encrypted version of the password, and play back the encrypted version of the password to Bob to pretend that she is Alice. The use of an encrypted password in <span data-gap="848-2">[…]</span> doesn’t make the situation manifestly different from that of protocol <em>ap3.0</em> in [Figure 8.17](net-8-4.md#b16).

<a id="b21"></a>

### 身份鉴别协议 ap4.0

<a id="b22"></a>

[图 8.17](net-8-4.md#b16) 中之所以会出现鉴别失败的情形，是因为 Bob 无法区分 Alice 最初的身份鉴别过程和后来对该过程的重放。也就是说，Bob 无法判断 Alice 是否在线（即此刻她是否真的在连接的另一端），也无法判断自己收到的报文是否是先前某次 Alice 身份鉴别过程的录制重放。非常（非常）细心的读者会想起，TCP 三次握手协议也需要解决同样的问题：如果收到的 SYN 报文段是早先某条连接中 SYN 报文段的旧副本（重传报文段），TCP 连接的服务器端就不希望接受这条连接。TCP 服务器端是如何判断客户机是否真的在线的呢？它选择一个很久没有用过的初始序号，将其发送给客户机，然后等待客户机返回一个包含该序号的 ACK 报文段。这里我们可以采用同样的思路进行身份鉴别。

<a id="b23"></a>

一次性随机数（nonce）是协议在其整个生命周期中只会使用一次的数。也就是说，协议一旦使用了某个一次性随机数，就再也不会使用这个数。我们的 <span style="border-bottom:1px dotted currentColor" data-gap="848-3">ap4.0</span> 协议按以下方式使用一次性随机数：

<a id="b24"></a>

<strong>1.</strong> Alice 向 Bob 发送报文“`I am Alice`”。

<a id="b25"></a>

<strong>2.</strong> Bob 选择一个一次性随机数 R，并将其发送给 Alice。

<a id="b26"></a>

<strong>3.</strong> Alice 用她与 Bob 共享的对称秘密密钥 $K_{A-B}$ 加密该一次性随机数，并将加密后的一次性随机数 $K_{A-B}$ (R) 发回给 Bob。与协议 <span style="border-bottom:1px dotted currentColor" data-gap="849-3">ap3.1</span> 一样，正是因为 Alice 知道 $K_{A-B}$ 并用它对一个值加密，Bob 才知道自己收到的报文是由 Alice 生成的。一次性随机数用于确保 Alice 此刻在线。

<a id="b27"></a>

<strong>4.</strong> Bob 解密收到的报文。如果解密得到的一次性随机数等于他发给 Alice 的一次性随机数，Alice 就通过了身份鉴别。

<a id="b28"></a>

[图 8.18](net-8-4.md#b30) 展示了协议 <span style="border-bottom:1px dotted currentColor" data-gap="849-5">ap4.0</span>。通过使用整个生命周期内只用一次的值 $R$，再检查返回值 $K_{A-B}$（<em>R</em>），Bob 就能确信 Alice 既确实是她所声称的那个人（因为她知道加密 $R$ 所需的秘密密钥的值），又确实在线（因为她加密了 Bob 刚刚生成的一次性随机数 $R$）。

<a id="b30"></a>

![图 8.18 · 协议 ap4.0 及一种鉴别失败的情形 — Alice 与 Bob 的三条报文和时间线。](../../assets/net/drawings/fig-8-18-zh.svg)

<a id="b29"></a>

[图 8.18](net-8-4.md#b30)： 协议 ap4.0 及一种鉴别失败的情形

<a id="b31"></a>

一次性随机数和对称密钥密码技术的使用构成了 <span style="border-bottom:1px dotted currentColor" data-gap="849-10">ap4.0</span> 的基础。一个自然的问题是，能否将一次性随机数与公开密钥密码技术（代替对称密钥密码技术）结合起来解决身份鉴别问题？章末习题将探讨这个问题。
