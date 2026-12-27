# 8.3 报文完整性与数字签名

原版第 830–843 页 · [English](../en/net-8-3.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。点线内容是按同册文字或图表校补的读法。 [在阅读版中核对依据](../../../双语书架.html#read/net-8-3)

[参校 · 中文第 8 版 · 8.3 报文完整性和数字签名](../../references/net.pdf#page=428)

<a id="b0"></a>

在上一节中，我们看到如何利用加密为两个通信实体提供机密性。本节将转向密码学中同样重要的一个主题，即如何提供报文完整性（也称为报文认证）。除了报文完整性，本节还将讨论两个相关主题，即数字签名和端点认证。

<a id="b1"></a>

我们再次借助 Alice 和 Bob 来定义报文完整性问题。假设 Bob 收到一条报文（可能是加密的，也可能是明文），他相信这条报文是 Alice 发来的。为了认证这条报文，Bob 需要验证以下两点。

<a id="b2"></a>

<strong>1.</strong> 报文确实来自 Alice。

<a id="b3"></a>

<strong>2.</strong> 报文在发往 Bob 的途中没有被篡改。

<a id="b4"></a>

我们将在[第 8.4 节](net-8-4.md)至[第 8.7 节](net-8-7.md)中看到，几乎所有的安全网络协议都极为重视报文完整性问题。

<a id="b5"></a>

举个具体的例子，考虑一个使用链路状态路由选择算法（如 OSPF）来确定网络中每对路由器之间路由的计算机网络（见[第 5 章](net-5.md)）。在链路状态算法中，每台路由器都需要向网络中的所有其他路由器广播一条链路状态报文。一台路由器的链路状态报文中包含与它直接相连的邻居列表以及到达这些邻居的直接开销。路由器一旦收到所有其他路由器的链路状态报文，就能绘制出完整的网络拓扑图，运行最低开销路由选择算法，并配置转发表。对这种路由选择算法，一种相对容易实施的攻击是由 Trudy 散布包含错误链路状态信息的伪造链路状态报文。因此，必须保证报文完整性。当路由器 B 收到来自路由器 A 的链路状态报文时，路由器 B 应当验证该报文确实是由路由器 A 生成的，还要验证报文在传输途中没有被人篡改。

<a id="b6"></a>

在本节中，我们将介绍一种许多安全网络协议都在使用的流行报文完整性技术。不过，在此之前，还要介绍密码学中的另一个重要主题，即密码散列函数。

<a id="b7"></a>

## 8.3.1 密码散列函数

<a id="b8"></a>

如 [图 8.7](net-8-3.md#b11) 所示，散列函数接受输入 <span data-gap="831-1">[…]</span>，计算出一个固定长度的串 <span data-gap="831-2">[…]</span>，称为散列值。因特网检验和（[第 3 章](net-3.md)）和 CRC（[第 6 章](net-6.md)）都符合这一定义。密码散列函数还必须具备以下性质：

<a id="b9"></a>

- 要找到任意两个不同的报文 <span data-gap="831-3">[…]</span> 和 <span data-gap="831-4">[…]</span>，使得 <span data-gap="831-5">[…]</span>，在计算上是不可行的。

<a id="b11"></a>

![Figure 8.7: Hash functions](../../assets/net/pdf26247.jpg)

<a id="b10"></a>

[图 8.7](net-8-3.md#b11)： 散列函数

<a id="b12"></a>

Informally, this property means that it is computationally infeasible for an intruder to substitute one message for another message that is protected by the hash function. That is, if <span data-gap="832-1">[…]</span> are the message and the hash of the message created by the sender, then an intruder cannot forge the contents of another message, <span data-gap="832-2">[…]</span>, that has the same hash value as the original message. Let’s convince ourselves that a simple checksum, such as the Internet checksum, would make a poor cryptographic hash function. Rather than performing <span data-gap="832-3">[…]</span> complement arithmetic (as in the Internet checksum), let us compute a checksum by treating each character as a byte and adding the bytes together using <span data-gap="832-4">[…]</span> chunks at a time. Suppose Bob owes Alice <span data-gap="832-5">[…]</span> and sends an IOU to Alice consisting of the text string “`IOU100.99BOB`.” The ASCII representation (in hexadecimal notation) for these letters is `49,4F,55,31,30,30,2E,39,39,42,4F,42`.

<a id="b13"></a>

[Figure 8.8](net-8-3.md#b15) (top) shows that the <span data-gap="832-6">[…]</span> checksum for this message is <span data-gap="832-7">[…]</span> AC. A slightly different message (and a much more costly one for Bob) is shown in the bottom half of [Figure 8.8](net-8-3.md#b15). The messages “`IOU100.99BOB`” and “`IOU900.19BOB`” have the <em>same</em> checksum. Thus, this simple checksum algorithm violates the requirement above. Given the original data, it is simple to find another set of data with the same checksum. Clearly, for security purposes, we are going to need a more powerful hash function than a checksum.

<a id="b14"></a>

[图 8.8](net-8-3.md#b15)： 原始报文和伪造报文具有相同的检验和！

<a id="b15"></a>

| 报文 | ASCII 表示 |   |
| --- | --- | --- |
| `I O U 1` | `49 4F 55 31` |   |
| `0 0 . 9` | `30 30 2E 39` |   |
| `9 B O B` | `39 42 4F 42` |   |
|   | `B2 C1 D2 AC` | 校验和 |

<a id="b16"></a>

| 报文 | ASCII 表示 |   |
| --- | --- | --- |
| `I O U 9` | `49 4F 55 39` |   |
| `0 0 . 1` | `30 30 2E 31` |   |
| `9 B O B` | `39 42 4F 42` |   |
|   | `B2 C1 D2 AC` | 校验和 |

<a id="b17"></a>

Ron Rivest 的 <span data-gap="832-8">[…]</span> 散列算法 \[RFC 1321\] 如今应用很广。它通过四个步骤计算出一个 <span data-gap="832-9">[…]</span> 的散列值。第一步是填充（添加一个 1，后面跟上足够多的 0，使报文长度满足某些条件），第二步是追加（将填充前的报文长度用 <span data-gap="833-1">[…]</span> 表示，追加到报文末尾），第三步是初始化一个累加器，最后一步是循环处理，对报文中每个由 <span data-gap="833-2">[…]</span> 个字组成的块进行四轮处理（搅乱）。有关 <span data-gap="833-3">[…]</span> 的说明（包括用 C 源代码实现的版本），见 \[RFC 1321\]。

<a id="b18"></a>

当今使用的另一种主要散列算法是安全散列算法（<span data-gap="833-21">[…]</span>）\[FIPS 1995\]。该算法所依据的原理与 <span data-gap="833-5">[…]</span> 的前身 <span data-gap="833-4">[…]</span> \[RFC 1320\] 在设计中采用的原理相似。<span data-gap="833-6">[…]</span> 是美国联邦标准，凡是联邦政府的应用需要使用密码散列算法时，都必须采用这一标准。它产生一个 <span data-gap="833-7">[…]</span> 的报文摘要。较长的输出使 <span data-gap="833-8">[…]</span> 更为安全。

<a id="b19"></a>

## 8.3.2 报文鉴别码

<a id="b20"></a>

现在让我们回到报文完整性问题。既然已经了解了散列函数，我们就来初步尝试一下如何保证报文完整性：

<a id="b21"></a>

<strong>1.</strong> Alice 创建报文 <span data-gap="833-9">[…]</span>，并计算散列值 <span data-gap="833-10">[…]</span>（例如，使用 <span data-gap="833-11">[…]</span>）。

<a id="b22"></a>

<strong>2.</strong> 接着，Alice 将 <span data-gap="833-12">[…]</span> 追加到报文 <span data-gap="833-13">[…]</span> 之后，生成扩展报文 <span data-gap="833-14">[…]</span>，并将扩展报文发送给 Bob。

<a id="b23"></a>

<strong>3.</strong> Bob 收到扩展报文 <span data-gap="833-15">[…]</span>，计算 <span data-gap="833-16">[…]</span>。如果 <span data-gap="833-17">[…]</span>，Bob 就认定一切正常。

<a id="b24"></a>

This approach is obviously flawed. Trudy can create a bogus message <span data-gap="833-18">[…]</span> in which she says she is Alice, calculate <span data-gap="833-19">[…]</span>, and send Bob <span data-gap="833-20">[…]</span>. When Bob <span data-gap="833-22">[…]</span>

<a id="b25"></a>

为了保证报文完整性，除了使用密码散列函数，Alice 和 Bob 还需要一个共享秘密 <span data-gap="834-1">[…]</span>。这个共享秘密只是一串比特，称为鉴别密钥。利用这个共享秘密，可以按如下方式保证报文完整性：

<a id="b26"></a>

<strong>1.</strong> Alice 创建报文 <span data-gap="834-2">[…]</span>，将 <span data-gap="834-3">[…]</span> 与 <span data-gap="834-4">[…]</span> 拼接起来得到 <span data-gap="834-5">[…]</span>，并计算散列值 <span data-gap="834-6">[…]</span>（例如，使用 <span data-gap="834-7">[…]</span>）。<span data-gap="834-8">[…]</span> 称为报文鉴别码（MAC）。

<a id="b27"></a>

<strong>2.</strong> 随后，Alice 将 MAC 追加到报文 <span data-gap="834-9">[…]</span> 之后，生成扩展报文 <span data-gap="834-10">[…]</span>，并将扩展报文发送给 Bob。

<a id="b28"></a>

<strong>3.</strong> Bob 收到扩展报文 <span data-gap="834-11">[…]</span>，由于知道 <span data-gap="834-12">[…]</span>，便可计算出 MAC <span data-gap="834-13">[…]</span>。如果 <span data-gap="834-14">[…]</span>，Bob 就认定一切正常。

<a id="b29"></a>

[图 8.9](net-8-3.md#b31) 概括了这一过程。读者请注意，这里的 MAC（“报文鉴别码”的缩写）与链路层协议中使用的 MAC（“介质访问控制”的缩写）并不是一回事！

<a id="b31"></a>

![Figure 8.9: Message authentication code (MAC)](../../assets/net/pdf26376.jpg)

<a id="b30"></a>

[图 8.9](net-8-3.md#b31)： 报文鉴别码（MAC）

<a id="b32"></a>

MAC 的一个优点是不需要加密算法。事实上，在许多应用中，包括前面介绍的链路状态路由选择算法，通信实体只关心报文完整性，并不关心报文的机密性。利用 MAC，通信实体可以鉴别彼此发送的报文，无须在完整性验证过程中引入复杂的加密算法。

<a id="b33"></a>

正如你可能预料到的，多年来人们提出了许多不同的 MAC 标准。如今最流行的标准是 HMAC，它既可以与 MD5 配合使用，也可以与 SHA-1 配合使用。实际上，HMAC 让数据和鉴别密钥经过两次散列函数处理 \[Kaufman 2002; RFC 2104\]。

<a id="b34"></a>

还有一个重要问题有待解决。如何将共享鉴别密钥分发给各个通信实体？例如，在链路状态路由选择算法中，我们需要设法将秘密的鉴别密钥分发给自治系统中的每台路由器。（注意，所有路由器都可以使用同一个鉴别密钥。）网络管理员其实可以亲自到每台路由器处完成这项工作。又或者，如果网络管理员比较懒，而且每台路由器都有自己的公钥，那么要将鉴别密钥分发给任何一台路由器，管理员都可以先用该路由器的公钥将其加密，再通过网络将加密后的密钥发送给该路由器。

<a id="b35"></a>

## 8.3.3 数字签名

<a id="b36"></a>

想一想，过去一周你在纸上签过多少次名。你会在支票、信用卡签购单、法律文件和信件上签名。你的签名证明，是你本人而非他人确认和／或同意了文件的内容。在数字世界中，人们也常常希望表明文件的所有者或创建者是谁，或者表示自己同意文件的内容。数字签名就是一种能在数字世界中实现这些目标的密码技术。

<a id="b37"></a>

与手写签名一样，数字签名也应当具有可验证性和不可伪造性。也就是说，必须能够证明，一份署有某人签名的文件确实是由该人签署的（签名必须可验证），而且只有该人才可能签署这份文件（签名不可伪造）。

<a id="b38"></a>

现在我们考虑如何设计一种数字签名方案。注意，Bob 为一条报文签名时，必须在报文上加上某种他独有的东西。Bob 或许会考虑附上一个 MAC 作为签名，其生成方法是把自己的密钥（只有他拥有）追加到报文之后，再计算散列值。但要让 Alice 验证签名，她也必须持有一份该密钥的副本。这样一来，这个密钥就不再是 Bob 独有的了。因此，MAC 无法完成这里的任务。

<a id="b39"></a>

回想一下，在公开密钥密码系统中，Bob 同时拥有公钥和私钥，这两个密钥都是 Bob 特有的。因此，公开密钥密码技术非常适合用来实现数字签名。现在来看看具体如何实现。

<a id="b40"></a>

假设 Bob 想给文件 <em>m</em> 加上数字签名。我们可以把这份文件看成 Bob 准备签名并发送的一个文件或一条报文。如 [图 8.10](net-8-3.md#b42) 所示，要在这份文件上签名，Bob 只需使用他的私钥 <span data-gap="836-1">[…]</span> 计算 <span data-gap="836-2">[…]</span>。乍看之下，Bob 用自己的私钥在文件上签名，似乎有点奇怪（我们在 [第 8.2 节](net-8-2.md) 中看到，这个私钥用于解密以他公钥加密的报文）。但请记住，加密和解密无非是数学运算（在 RSA 中就是取 <span data-gap="836-3">[…]</span> 次幂或 <span data-gap="836-4">[…]</span> 次幂，见 [第 8.2 节](net-8-2.md)），而且 Bob 的目标并非打乱或隐藏文件的内容，而是以可验证、不可伪造的方式在文件上签名。Bob 为该文件生成的数字签名就是 <span data-gap="836-5">[…]</span>。

<a id="b42"></a>

![Figure 8.10: Creating a digital signature for a document](../../assets/net/pdf26430.jpg)

<a id="b41"></a>

[图 8.10](net-8-3.md#b42)： 为文件创建数字签名

<a id="b43"></a>

数字签名 <span data-gap="837-1">[…]</span> 满足我们对可验证性和不可伪造性的要求吗？假设 Alice 拥有 <span data-gap="837-2">[…]</span> 和 <span data-gap="837-3">[…]</span>。她想在法庭上证明（她爱打官司），这份文件确实是 Bob 签署的，而且只有他才可能签署这份文件。Alice 取出 Bob 的公钥 <span data-gap="837-4">[…]</span>，将它作用于与文件 <span data-gap="837-6">[…]</span> 关联的数字签名 <span data-gap="837-5">[…]</span>。也就是说，她计算 <span data-gap="837-7">[…]</span>。瞧，她戏剧性地亮出了 <span data-gap="837-8">[…]</span>，与原始文件完全一致！随后，Alice 提出以下理由，说明只有 Bob 才可能签署这份文件：

<a id="b44"></a>

- 无论是谁签署了这条报文，都必定使用了私钥 <span data-gap="837-9">[…]</span> 来计算签名 <span data-gap="837-10">[…]</span>，使得 <span data-gap="837-11">[…]</span>。

<a id="b45"></a>

- 唯一可能知道私钥 <span data-gap="837-12">[…]</span> 的人是 Bob。回想我们在 [第 8.2 节](net-8-2.md) 中对 RSA 的讨论，知道公钥 <span data-gap="837-13">[…]</span> 对于获知私钥 <span data-gap="837-14">[…]</span> 并无帮助。因此，唯一可能知道 <span data-gap="837-15">[…]</span> 的人，就是当初生成密钥对 <span data-gap="837-16">[…]</span> 的 Bob。（不过请注意，这里假定 Bob 没有把 <span data-gap="837-17">[…]</span> 交给任何人，也没有人从 Bob 那里窃取 <span data-gap="837-18">[…]</span>。）

<a id="b46"></a>

还要特别注意，如果原始文件 <span data-gap="837-19">[…]</span> 被修改为其他形式 <span data-gap="837-20">[…]</span>，Bob 为 <span data-gap="837-21">[…]</span> 创建的签名对 <span data-gap="837-22">[…]</span> 就不再有效，因为 <span data-gap="837-23">[…]</span> 不等于 <span data-gap="837-24">[…]</span>。由此可见，数字签名也能提供报文完整性，使接收方既能验证报文的来源，也能验证报文未经改动。

<a id="b47"></a>

通过加密给数据签名有一个问题，即加密和解密的计算成本很高。考虑到加密和解密的开销，为了给数据签名而对全部数据进行加密和解密，未免有些大动干戈。更高效的方法是将散列函数引入数字签名。回想 [第 8.3.2 节](net-8-3.md#b19)，散列算法接受任意长度的报文 <span data-gap="838-1">[…]</span>，计算出该报文的一个固定长度的“指纹”，记为 <span data-gap="838-2">[…]</span>。使用散列函数时，Bob 对报文的散列值签名，而不直接对报文本身签名，即 Bob 计算 <span data-gap="838-3">[…]</span>。由于 <span data-gap="838-4">[…]</span> 通常比原始报文 <span data-gap="838-5">[…]</span> 短得多，创建数字签名所需的计算量也就大大减少。

<a id="b48"></a>

以 Bob 向 Alice 发送报文为例，[图 8.11](net-8-3.md#b50) 概括了创建数字签名的操作过程。Bob 将原始长报文输入散列函数，再用自己的私钥对所得的散列值进行数字签名。接着，将原始报文（明文形式）连同经过数字签名的报文摘要（下文称为数字签名）一起发送给 Alice。[图 8.12](net-8-3.md#b52) 概括了签名验证的操作过程。Alice 将发送方的公钥作用于收到的报文，得到一个散列值。Alice 还将明文报文输入散列函数，得到第二个散列值。如果两个散列值一致，Alice 就可以确认报文的完整性以及报文的作者。

<a id="b50"></a>

![Figure 8.11: Sending a digitally signed message](../../assets/net/pdf26498.jpg)

<a id="b49"></a>

[图 8.11](net-8-3.md#b50)： 发送带数字签名的报文

<a id="b52"></a>

![Figure 8.12: Verifying a signed message](../../assets/net/pdf26509.jpg)

<a id="b51"></a>

[图 8.12](net-8-3.md#b52)： 验证带签名的报文

<a id="b53"></a>

在继续讨论之前，我们来简要比较一下数字签名和 MAC。两者既有相似之处，也有一些细微却很重要的差别。数字签名和 MAC 都从一条报文（或一份文档）开始。为了从报文生成 MAC，我们把一个认证密钥附加在报文后面，再对所得结果取散列值。注意，生成 MAC 既不涉及公钥加密，也不涉及对称密钥加密。为了生成数字签名，我们先对报文取散列值，再用自己的私钥加密报文（使用公钥密码技术）。因此，数字签名是一种更“重”的技术，因为它需要底层有公钥基础设施（PKI）的支持，其中包括下面要介绍的认证机构。我们将在[第 8.4 节](net-8-4.md)中看到，流行的安全电子邮件系统 PGP 使用数字签名来保证报文完整性。我们已经看到，OSPF 使用 MAC 来保证报文完整性。我们还将在[第 8.5 节](net-8-5.md)和[第 8.6 节](net-8-6.md)中看到，一些流行的传输层和网络层安全协议也使用 MAC。

<a id="b54"></a>

### 公钥认证

<a id="b55"></a>

数字签名的一项重要应用是公钥认证，即证明某个公钥属于某个特定实体。许多流行的安全网络协议都使用公钥认证，包括 IPsec 和 TLS。

<a id="b56"></a>

为了深入理解这个问题，我们来看看经典的“比萨饼恶作剧”在网络商务中的版本。Alice 经营比萨饼外送业务，在因特网上接受订单。酷爱比萨饼的 Bob 给 Alice 发送一条明文报文，其中包括他的家庭住址和想要的比萨饼种类。Bob 还在报文中附上一个数字签名（即经过签名的原始明文报文的散列值），向 Alice 证明这条报文确实是他发出的。为了验证签名，Alice 获取 Bob 的公钥（也许来自公钥服务器或电子邮件报文），并检查数字签名。这样一来，她就能确认下订单的确实是 Bob，而非某个爱搞恶作剧的少年。

<a id="b57"></a>

这一切听起来都很好，直到聪明的 Trudy 登场。如[图 8.13](net-8-3.md#b59)所示，Trudy 正在搞恶作剧。她给 Alice 发了一条报文，自称是 Bob，给出了 Bob 的家庭住址，并订了一份比萨饼。她还在报文中附上了自己（Trudy）的公钥，Alice 自然会以为这是 Bob 的公钥。Trudy 还附上了一个用自己（Trudy）的私钥生成的数字签名。Alice 收到报文后，用 Trudy 的公钥（她以为是 Bob 的公钥）验证数字签名，得出结论，认为这条明文报文确实是 Bob 创建的。等外送员把一份意大利辣香肠加鳀鱼的比萨饼送到 Bob 家时，Bob 一定会大吃一惊！

<a id="b59"></a>

![Figure 8.13: Trudy masquerades as Bob using public key cryptography](../../assets/net/pdf26546.jpg)

<a id="b58"></a>

[图 8.13](net-8-3.md#b59)： Trudy 利用公钥密码技术冒充 Bob

<a id="b60"></a>

从这个例子可以看出，要让公钥密码技术发挥作用，你必须能够验证，自己拿到的确实是想要与之通信的实体（人、路由器、浏览器等）的公钥。例如，当 Alice 想用公钥密码技术与 Bob 通信时，她需要验证那个据称属于 Bob 的公钥确实是 Bob 的。

<a id="b61"></a>

将公钥与特定实体绑定的工作通常由认证机构（CA）完成，它的任务是验证身份和签发证书。CA 承担以下职责。

<a id="b62"></a>

<strong>1.</strong> CA 验证一个实体（人、路由器等）的身份是否与其声称的一致。具体如何认证，并没有强制规定的程序。与 CA 打交道时，必须相信 CA 进行了足够严格的身份核验。例如，如果 Trudy 可以走进一家名叫“草台班子”的 CA，只要声称“我是 Alice”，就能拿到与 Alice 的身份相关联的证书，那么人们就不该太信任这家 CA 认证的公钥。另一方面，人们或许更愿意信任隶属于联邦或州政府项目的 CA（也可能未必！）。你对公钥所关联身份的信任程度，完全取决于你在多大程度上信任 CA 及其身份核验技术。我们织出的这张信任之网可真是错综复杂！

<a id="b63"></a>

<strong>2.</strong> CA 一旦核实了实体的身份，就会创建一份将该实体的公钥与其身份绑定的证书。证书包含公钥以及用于在全球范围内唯一标识公钥所有者的信息（如人名或 IP 地址）。CA 对证书进行数字签名。这些步骤如[图 8.14](net-8-3.md#b65)所示。

<a id="b65"></a>

![Figure 8.14: Bob has his public key certified by the CA](../../assets/net/pdf26587.jpg)

<a id="b64"></a>

[图 8.14](net-8-3.md#b65)： Bob 请 CA 认证他的公钥

<a id="b66"></a>

现在来看看如何利用证书对付像 Trudy 这样冒名订购比萨饼的恶作剧者以及其他不怀好意的人。Bob 在下订单时还会发去经 CA 签名的证书。Alice 用 CA 的公钥检查 Bob 的证书是否有效，并从中提取 Bob 的公钥。

<a id="b67"></a>

国际电信联盟（ITU）和 IETF 都制定了有关 CA 的标准。ITU <span data-gap="842-1">[…]</span> \[ITU 2005a\] 规定了一种认证服务以及具体的证书语法。\[RFC 1422\] 描述了用于安全因特网电子邮件的、基于 CA 的密钥管理方法。它与 <span data-gap="842-2">[…]</span> 兼容，又在 <span data-gap="842-3">[…]</span> 的基础上为密钥管理体系结构制定了流程和约定。[表 8.4](net-8-3.md#b68)描述了证书中的一些重要字段。

<a id="b68"></a>

表 8.4： X.509 和 RFC 1422 公钥证书中的部分字段

<a id="b69"></a>

| 字段名 | 说明 |
| --- | --- |
| 版本 | 规范的版本号 |
| 序列号 | CA 为证书签发的唯一标识符 |
| 签名 | 指明 CA 签署该证书时使用的算法 |
| 颁发者名称 | 签发该证书的 CA 的身份，采用可分辨名称（DN）\[RFC 4514\] 格式 |
| 有效期 | 证书有效期的起止时间 |
| 主体名称 | 公钥与该证书相关联的实体的身份，采用 DN 格式 |
| 主体公钥 | 主体的公钥，以及与该密钥配合使用的公钥算法（及算法参数）的说明 |
