# 6.2 差错检测与纠正技术

原版第 582–590 页 · [English](../en/net-6-2.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-6-2.html)

参校 · 中文第 8 版第 316 页 · 6.2 差错检测和纠正技术

<a id="b0"></a>

上一节中，我们指出，比特级的差错检测和纠正是链路层经常提供的两项服务，即在一个结点向与其物理相连的相邻结点发送链路层帧时，检测并纠正帧中受损的比特。我们在 [第 3 章](net-3.md) 中看到，传输层也经常提供差错检测和纠正服务。本节将考察几种最简单的技术，用于检测这类比特差错，并在某些情况下将其纠正。关于这个主题的理论与实现，已有许多教材专门作了全面论述（如 \[Schwartz 1980\] 或 \[Bertsekas 1991\]），我们在这里的介绍只能从简。我们的目标是对差错检测和纠正技术所提供的能力形成直观认识，并了解几种简单技术的工作原理及其在链路层的实际应用。

<a id="b1"></a>

[图 6.3](net-6-2.md#b3) 展示了我们要研究的情形。在发送结点，为需要防范比特差错的数据 <span style="border-bottom:1px dotted currentColor" data-gap="582-1"><em>D</em></span> 添加检错和纠错比特 <span style="border-bottom:1px dotted currentColor" data-gap="582-2">（EDC）</span>。通常，要保护的数据不仅包括网络层向下传递、准备通过链路发送的数据报，还包括链路层地址信息、序号以及链路层帧首部中的其他字段。<span style="border-bottom:1px dotted currentColor" data-gap="582-3"><em>D</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="582-4">EDC</span> 一起装入一个链路层帧，发往接收结点。接收结点收到的是由 <span style="border-bottom:1px dotted currentColor" data-gap="582-5"><em>D</em>′</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="582-6">EDC′</span> 组成的比特序列。请注意，由于传输途中可能发生比特翻转，<span style="border-bottom:1px dotted currentColor" data-gap="582-7"><em>D</em>′</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="582-8">EDC′</span> 可能与原来的 <span style="border-bottom:1px dotted currentColor" data-gap="582-9"><em>D</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="582-10">EDC</span> 不同。

<a id="b3"></a>

![图 6.3 · 差错检测与纠正的应用场景 — 链路层首部和数据报组成数据 D，与 EDC 一起经过易出错的链路。接收方检查 D′ 和 EDC′，决定是否向上交付数据报。](../../assets/net/drawings/fig-6-3-zh.svg)

<a id="b2"></a>

[图 6.3](net-6-2.md#b3)： 差错检测与纠正的应用场景

<a id="b4"></a>

接收方面临的难题是，仅凭收到的 <span style="border-bottom:1px dotted currentColor" data-gap="583-3"><em>D</em>′</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="583-4">EDC′</span>，判断 <span style="border-bottom:1px dotted currentColor" data-gap="583-1"><em>D</em>′</span> 是否与原来的 <span style="border-bottom:1px dotted currentColor" data-gap="583-2"><em>D</em></span> 相同。[图 6.3](net-6-2.md#b3) 中接收方作判断时所用的确切措辞很重要（问的是是否检测到差错，而非是否发生了差错！）。利用检错和纠错技术，接收方有时能检测出发生的比特差错，但并非总能检测出来。即使使用了检错比特，也可能有比特差错未被检测出来，也就是说，接收方可能没有察觉收到的信息中含有比特差错。结果，接收方可能把受损的数据报交给网络层，或者没有察觉帧首部中某个字段的内容已受损。因此，我们希望选择一种能让此类情况发生的概率保持很低的检错方案。一般来说，越精密的检错和纠错技术（即漏检比特差错的概率越小的技术），开销就越大，需要进行更多计算，并生成和传送更多的检错和纠错比特。

<a id="b5"></a>

现在，我们来考察检测传输数据中差错的 3 种技术，即奇偶校验（用来说明检错和纠错的基本思想）、检验和方法（更常用于传输层）和循环冗余校验（更常用于适配器中的链路层）。

<a id="b6"></a>

## 6.2.1 奇偶校验

<a id="b7"></a>

也许最简单的检错方式就是使用单个奇偶校验位。假设待发送的信息（[图 6.4](net-6-2.md#b9) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="584-1"><em>D</em></span>）长 <span style="border-bottom:1px dotted currentColor" data-gap="584-2"><em>d</em> 位</span>。采用偶校验时，发送方只需增加一个比特，并选择它的值，使 <span style="border-bottom:1px dotted currentColor" data-gap="584-4"><em>d</em> + 1</span> 个比特（原始信息加一个奇偶校验位）中 <span style="border-bottom:1px dotted currentColor" data-gap="584-3">1</span> 的总数为偶数。采用奇校验时，则选择校验位的值，使 <span style="border-bottom:1px dotted currentColor" data-gap="584-5">1</span> 的总数为奇数。[图 6.4](net-6-2.md#b9) 展示了一种偶校验方案，其中唯一的奇偶校验位存放在一个单独的字段中。

<a id="b9"></a>

| $d$ 个数据比特 | 奇偶校验位 |
| --- | --- |
| `0111000110101011` | `1` |

<a id="b8"></a>

[图 6.4](net-6-2.md#b9)： 单比特偶校验

<a id="b10"></a>

使用单个奇偶校验位时，接收方的操作也很简单。接收方只需统计收到的 <span style="border-bottom:1px dotted currentColor" data-gap="584-7"><em>d</em> + 1</span> 个比特中 <span style="border-bottom:1px dotted currentColor" data-gap="584-6">1</span> 的个数。如果采用偶校验方案，而发现取值为 <span style="border-bottom:1px dotted currentColor" data-gap="584-8">1</span> 的比特有奇数个，接收方就知道至少有一个比特发生了差错。更确切地说，它知道发生比特差错的个数是奇数。

<a id="b11"></a>

但是，如果有偶数个比特出错，会发生什么呢？请你自己想一想，确信这样的差错会漏检。如果比特出错的概率很小，而且可以假设各个比特出错的事件相互独立，那么一个分组中出现多个比特差错的概率就会极小。在这种情况下，一个奇偶校验位也许就够了。然而，测量表明，差错往往成群地“突发”出现，彼此并不独立。在发生突发差错的情况下，采用单比特奇偶校验保护的帧，其差错漏检概率可能接近百分之 <span style="border-bottom:1px dotted currentColor" data-gap="584-9">50</span> \[Spragins 1991\]。显然，我们需要一种更健壮的差错检测方案（幸运的是，实践中确实使用了这样的方案！）。不过，在考察实际使用的差错检测方案之前，我们先来看单比特奇偶校验的一种简单推广，它将有助于我们理解差错纠正技术。

<a id="b12"></a>

[图 6.5](net-6-2.md#b14) 展示了将单比特奇偶校验方案推广到二维的情形。这里，把 <span style="border-bottom:1px dotted currentColor" data-gap="585-2"><em>D</em></span> 中的 <span style="border-bottom:1px dotted currentColor" data-gap="585-1"><em>d</em> 位</span> 排成 <span style="border-bottom:1px dotted currentColor" data-gap="585-3"><em>i</em></span> 行、<span style="border-bottom:1px dotted currentColor" data-gap="585-4"><em>j</em></span> 列。分别为每行和每列计算一个奇偶校验值。由此得到的 <span style="border-bottom:1px dotted currentColor" data-gap="585-5"><em>i</em> + <em>j</em> + 1</span> 个奇偶校验位构成了链路层帧的差错检测比特。

<a id="b13"></a>

[图 6.5](net-6-2.md#b14)： 二维偶校验

<a id="b14"></a>

$$
\begin{array}{c}\textcolor{#1674af}{\text{行奇偶校验}\;\longrightarrow}\qquad \textcolor{#1674af}{\text{列奇偶校验}\;\downarrow}\\[2pt]\begin{array}{ccc|c}d_{1,1}&\ldots&d_{1,j}&d_{1,j+1}\\d_{2,1}&\ldots&d_{2,j}&d_{2,j+1}\\\ldots&\ldots&\ldots&\ldots\\d_{i,1}&\ldots&d_{i,j}&d_{i,j+1}\\\hline d_{i+1,1}&\ldots&d_{i+1,j}&d_{i+1,j+1}\end{array}\\\vphantom{0}\\\text{无差错}\\\begin{array}{ccccc|c}1&0&1&0&1&1\\1&1&1&1&0&0\\0&1&1&1&0&1\\\hline 0&0&1&0&1&0\end{array}\\\vphantom{0}\\\text{可纠正的单比特差错}\\\begin{array}{ccccc|cl}1&\textcolor{#cb402b}{0}&1&0&1&1\\\textcolor{#cb402b}{1}&\textcolor{#cb402b}{0}&\textcolor{#cb402b}{1}&\textcolor{#cb402b}{1}&\textcolor{#cb402b}{0}&\textcolor{#cb402b}{0}&\textcolor{#cb402b}{\longrightarrow\,\text{奇偶校验差错}}\\0&\textcolor{#cb402b}{1}&1&1&0&1\\\hline 0&\textcolor{#cb402b}{\underset{\downarrow}{0}}&1&0&1&0\end{array}\\\textcolor{#cb402b}{\text{奇偶校验差错}}\end{array}
$$

<a id="b15"></a>

现在假设原始的 <span style="border-bottom:1px dotted currentColor" data-gap="585-6"><em>d</em> 位</span> 信息中有一个比特出错。采用这种二维奇偶校验方案时，发生翻转的比特所在的行和列的奇偶校验都会出错。因此，接收方不仅能检测出发生了单比特差错，还能利用奇偶校验出错的行号和列号，确定究竟是哪个比特受损，并纠正这个差错！[图 6.5](net-6-2.md#b14) 给出了一个例子，位置 <span style="border-bottom:1px dotted currentColor" data-gap="585-8">(2,2)</span> 上原本值为 <span style="border-bottom:1px dotted currentColor" data-gap="585-7">1</span> 的比特受损，翻转成了 <span style="border-bottom:1px dotted currentColor" data-gap="585-9">0</span>。接收方既能检测出这个差错，也能将其纠正。虽然上面的讨论集中于原始的 <span style="border-bottom:1px dotted currentColor" data-gap="585-10"><em>d</em> 位</span> 信息，但如果单个差错发生在奇偶校验位本身，同样可以检测并纠正。二维奇偶校验还可以检测出分组中任意两个差错的组合（但无法纠正！）。关于二维 <span style="border-bottom:1px dotted currentColor" data-gap="586-9">奇偶校验方案的其他特性，可参见本章末尾的习题。</span>

<a id="b16"></a>

接收方既能检测又能纠正差错的能力称为前向纠错（FEC）。这种技术常用于音频 CD 等音频存储和播放设备。在网络环境中，FEC 技术可以单独使用，也可以与类似于我们在 [第 3 章](net-3.md) 中考察过的链路层 ARQ 技术结合使用。FEC 技术很有价值，因为它可以减少发送方所需的重传次数。也许更重要的是，它让接收方能够立即纠正差错。这样就无须等待发送方收到 NAK 分组、再把重传分组传回接收方所需的往返传播时延。对于实时网络应用 \[Rubenstein 1998\] 或传播时延很长的链路（如深空链路）而言，这可能是一项重要的优点。研究如何在差错控制协议中使用 FEC 的文献包括 \[Biersack 1992; Nonnenmacher 1998; Byers 1998; Shacham 1990\]。

<a id="b17"></a>

## 6.2.2 校验和方法

<a id="b18"></a>

在检验和技术中，[图 6.4](net-6-2.md#b9) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="586-1"><em>d</em> 位</span> 数据被视为一串 <span style="border-bottom:1px dotted currentColor" data-gap="586-2">k 比特</span> 整数。一种简单的检验和方法就是把这些 <span style="border-bottom:1px dotted currentColor" data-gap="586-3">k 比特</span> 整数相加，并用所得的和作为差错检测比特。因特网检验和就基于这种方法，即把数据字节看成 <span style="border-bottom:1px dotted currentColor" data-gap="586-4">16 位</span> 整数并相加。随后取这个和的 <span style="border-bottom:1px dotted currentColor" data-gap="586-5">二进制</span> 反码，就得到报文段首部携带的因特网检验和。如 [第 3.3 节](net-3-3.md) 所述，接收方检验时，对收到的数据（包括检验和）求 <span style="border-bottom:1px dotted currentColor" data-gap="586-6">二进制</span> 反码和，再检查结果是否全为 <span style="border-bottom:1px dotted currentColor" data-gap="586-7">1</span>。如果有任何一位是 <span style="border-bottom:1px dotted currentColor" data-gap="586-8">0</span>，就说明出现了差错。RFC 1071 详细讨论了因特网检验和算法及其实现。在 TCP 和 UDP 协议中，因特网检验和的计算覆盖所有字段（包括首部和数据字段）。在 IP 中，只对 IP 首部计算检验和（因为 UDP 或 TCP 报文段有自己的检验和）。另一些协议，如 XTP \[Strayer 1992\]，对首部计算一个检验和，另对 <span style="border-bottom:1px dotted currentColor" data-gap="587-1">整个分组计算另一个检验和。</span>

> 中文第 8 版第 318 页　（仅供参校）第 8 版先把数据分为 k 比特的整数，因特网检验和的例子取 k = 16，和的反码作为检验和，接收端将检验和一起计入反码加法，检查结果是否全为 1。

<a id="b19"></a>

检验和方法给分组增加的开销相对较小。例如，TCP 和 UDP 中的检验和只占 <span style="border-bottom:1px dotted currentColor" data-gap="587-2">16 位</span>。不过，与下面要讨论的、链路层常用的循环冗余校验相比，检验和方法提供的差错防护能力相对较弱。这时自然会产生一个问题，为什么传输层使用检验和，而链路层使用循环冗余校验呢？回想一下，传输层通常作为主机操作系统的一部分，在主机中用软件实现。由于传输层的差错检测由软件实现，采用像检验和这样简单快捷的差错检测方案就很重要。另一方面，链路层的差错检测由适配器中的专用硬件实现，这些硬件可以快速执行较为复杂的 CRC 运算。Feldmeier \[Feldmeier 1995\] 介绍了用软件快速实现加权检验和码、CRC（见下文）及其他编码的技术。

<a id="b20"></a>

## 6.2.3 循环冗余校验（CRC）

<a id="b21"></a>

当今计算机网络中广泛使用的一种差错检测技术基于循环冗余校验（CRC）码。CRC 码也称为多项式码，因为可以把要发送的比特串看成一个多项式，其系数就是比特串中的 <span style="border-bottom:1px dotted currentColor" data-gap="587-3">0</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="587-4">1</span>，而对比特串进行的运算则可解释为多项式运算。

<a id="b22"></a>

CRC 码的工作原理如下。考虑发送结点想要发送给接收结点的一块长度为 <span style="border-bottom:1px dotted currentColor" data-gap="587-5"><em>d</em> 位</span> 的数据 <span style="border-bottom:1px dotted currentColor" data-gap="587-6"><em>D</em></span>。发送方和接收方必须事先约定一个 $r+1$ <span style="border-bottom:1px dotted currentColor" data-gap="587-8">比特</span> 的模式，称为生成多项式，记作 <span style="border-bottom:1px dotted currentColor" data-gap="587-9"><em>G</em></span>。我们要求 <span style="border-bottom:1px dotted currentColor" data-gap="587-10"><em>G</em></span> 的最高位（最左边的比特）为 <span style="border-bottom:1px dotted currentColor" data-gap="587-11">1</span>。[图 6.6](net-6-2.md#b24) 给出了 CRC 码的核心思想。对于给定的数据块 <span style="border-bottom:1px dotted currentColor" data-gap="587-12"><em>D</em></span>，发送方要选出 <span style="border-bottom:1px dotted currentColor" data-gap="587-13"><em>r</em></span> 个附加比特 <span style="border-bottom:1px dotted currentColor" data-gap="587-14"><em>R</em></span>，将它们附在 <span style="border-bottom:1px dotted currentColor" data-gap="587-15"><em>D</em></span> 的后面，使得到的 <span style="border-bottom:1px dotted currentColor" data-gap="587-16"><em>d</em> + <em>r</em></span> 比特模式（看作一个二进制数）在模 <span style="border-bottom:1px dotted currentColor" data-gap="588-1">2</span> 运算下恰好能被 <span style="border-bottom:1px dotted currentColor" data-gap="587-17"><em>G</em></span> 整除（即没有余数）。因此，利用 CRC 检测差错的过程很简单。接收方把收到的 <span style="border-bottom:1px dotted currentColor" data-gap="588-2"><em>d</em> + <em>r</em></span> 个比特除以 <span style="border-bottom:1px dotted currentColor" data-gap="588-3"><em>G</em></span>。如果余数不为零，接收方就知道出现了差错，否则就接受数据，认为它是正确的。

> 中文第 8 版第 319 页　（仅供参校）第 8 版的生成多项式 G 用 r + 1 比特表示，最高位为 1，要求拼接后的比特串在模 2 运算下能被 G 整除。

<a id="b24"></a>

<table><thead><tr><th></th><th><span>$d$</span> 比特</th><th><span>$r$</span> 比特</th></tr></thead><tbody><tr><td>比特模式</td><td><span>$D$</span>：要发送的数据比特</td><td><span>$R$</span>：CRC 比特</td></tr><tr><td>数学公式</td><td colspan="2"><span>$D\cdot 2^{r}\;\mathrm{XOR}\;R$</span></td></tr></tbody></table>

<a id="b23"></a>

[图 6.6](net-6-2.md#b24)： 循环冗余校验（CRC）

<a id="b25"></a>

所有 CRC 计算都采用模 <span style="border-bottom:1px dotted currentColor" data-gap="588-4">2</span> 运算，加法不进位，减法不借位。这意味着加法和减法完全相同，都等价于对操作数进行逐比特异或（XOR）。因此，例如有

<a id="b26"></a>

```
1011 XOR 0101 = 1110
1001 XOR 1101 = 0100
```

<a id="b27"></a>

同样还有

<a id="b28"></a>

```
1011 - 0101 = 1110
1001 - 1101 = 0100
```

<a id="b29"></a>

乘法和除法与普通 <span style="border-bottom:1px dotted currentColor" data-gap="588-5">2</span> 进制运算中的乘除法相同，只是其中所需的加减运算都不进位或借位。与常规二进制运算一样，乘以 $2^k$ 会使比特模式左移 $k$ 位。因此，给定 <span style="border-bottom:1px dotted currentColor" data-gap="588-8"><em>D</em></span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="588-9"><em>R</em></span>，表达式 <span style="border-bottom:1px dotted currentColor" data-gap="588-10"><em>D</em> · 2<sup><em>r</em></sup> XOR <em>R</em></span> 就给出了 [图 6.6](net-6-2.md#b24) 所示的 <span style="border-bottom:1px dotted currentColor" data-gap="588-11"><em>d</em> + <em>r</em></span> 比特模式。在下面的讨论中，我们将使用 [图 6.6](net-6-2.md#b24) 中这个 <span style="border-bottom:1px dotted currentColor" data-gap="588-12"><em>d</em> + <em>r</em></span> 比特模式的代数表示。

> 中文第 8 版第 319 页　（仅供参校）第 8 版用乘以 2ᵏ 表示将比特串左移 k 位。

<a id="b30"></a>

现在来讨论一个关键问题，发送方如何计算 <span style="border-bottom:1px dotted currentColor" data-gap="588-13"><em>R</em></span>？回想一下，我们要找出 <span style="border-bottom:1px dotted currentColor" data-gap="588-14"><em>R</em></span>，使得存在一个 $n$，满足

> 中文第 8 版第 319 页　（仅供参校）第 8 版先写 D × 2ʳ XOR R = nG，两边再与 R 异或得到 D × 2ʳ = nG XOR R，即 R 是 D × 2ʳ 除以 G 的模 2 除法余数。

<a id="b31"></a>

$$
D\cdot2^r\mathbin{\mathrm{XOR}}R=nG
$$

<a id="b32"></a>

也就是说，我们要选择 <span style="border-bottom:1px dotted currentColor" data-gap="589-1"><em>R</em></span>，使 <span style="border-bottom:1px dotted currentColor" data-gap="589-3"><em>D</em> · 2<sup><em>r</em></sup> XOR <em>R</em></span> 能被 <span style="border-bottom:1px dotted currentColor" data-gap="589-2"><em>G</em></span> 整除。如果在上式两边分别与 <span style="border-bottom:1px dotted currentColor" data-gap="589-5"><em>R</em></span> 进行异或（即不带进位的模 <span style="border-bottom:1px dotted currentColor" data-gap="589-4">2</span> 加法），就得到

<a id="b33"></a>

$$
D\cdot2^r=nG\mathbin{\mathrm{XOR}}R
$$

<a id="b34"></a>

这个等式告诉我们，用 <span style="border-bottom:1px dotted currentColor" data-gap="589-7"><em>D</em> · 2<sup><em>r</em></sup></span> 除以 <span style="border-bottom:1px dotted currentColor" data-gap="589-8"><em>G</em></span>，所得余数恰好就是 <span style="border-bottom:1px dotted currentColor" data-gap="589-9"><em>R</em></span>。换句话说，可以按下式计算 <span style="border-bottom:1px dotted currentColor" data-gap="589-10"><em>R</em></span>

<a id="b35"></a>

$$
R=\operatorname{remainder}\frac{D\cdot2^r}{G}
$$

<a id="b36"></a>

[图 6.7](net-6-2.md#b38) 展示了在 <span style="border-bottom:1px dotted currentColor" data-gap="589-12"><em>D</em> = 101110</span>、<span style="border-bottom:1px dotted currentColor" data-gap="589-13"><em>d</em> = 6</span>、<span style="border-bottom:1px dotted currentColor" data-gap="589-14"><em>G</em> = 1001</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="589-15"><em>r</em> = 3</span> 的情况下如何进行这一计算。此时，发送的 <span style="border-bottom:1px dotted currentColor" data-gap="589-16">9 位</span> 为 <span style="border-bottom:1px dotted currentColor" data-gap="589-17">101 110 011</span>。你应该亲自核对这些计算，并验证确实有 $D\cdot2^r=101011\cdot G\mathbin{\mathrm{XOR}}R$。

> 中文第 8 版第 320 页　（仅供参校）第 8 版图 6-7 中，商为 101011，余数为 011，正文所列等式为 D × 2ʳ = 101011 × G XOR R。

<a id="b37"></a>

[图 6.7](net-6-2.md#b38)： CRC 计算示例

<a id="b38"></a>

$$
\begin{array}{rl}&\phantom{000}101011\\\textcolor{#a06714}{\overbrace{1001}^{G}}\,)&\overline{\textcolor{#6864b6}{\underbrace{101110}_{D}}000}\\&\underline{1001}\\&\phantom{00}101\\&\phantom{00}\underline{000}\\&\phantom{00}1010\\&\phantom{00}\underline{1001}\\&\phantom{0000}110\\&\phantom{0000}\underline{000}\\&\phantom{0000}1100\\&\phantom{0000}\underline{1001}\\&\phantom{00000}1010\\&\phantom{00000}\underline{1001}\\&\phantom{000000}\textcolor{#a06714}{\underbrace{011}_{R}}\end{array}
$$

<a id="b39"></a>

人们已经为 <span style="border-bottom:1px dotted currentColor" data-gap="590-1">8</span>、<span style="border-bottom:1px dotted currentColor" data-gap="590-2">12</span>、<span style="border-bottom:1px dotted currentColor" data-gap="590-3">16</span> 和 <span style="border-bottom:1px dotted currentColor" data-gap="590-4">32 比特</span> 的生成多项式 <span style="border-bottom:1px dotted currentColor" data-gap="590-5"><em>G</em></span> 制定了国际标准。许多 IEEE 链路层协议采用的 <span style="border-bottom:1px dotted currentColor" data-gap="590-6">CRC-32</span> <span style="border-bottom:1px dotted currentColor" data-gap="590-7">32 比特</span> 标准所使用的生成多项式为

> 中文第 8 版第 320 页　（仅供参校）第 8 版依次举出 8、12、16、32 比特的 CRC 标准，给出的 CRC-32 生成多项式比特串为 100000100110000010001110110110111。

<a id="b40"></a>

$$
G_{\text{CRC-32}}=100000100110000010001110110110111
$$

<a id="b41"></a>

每种 CRC 标准都能检测出长度小于 $r+1$ 比特的突发差错。（这意味着，连续出错的比特数不超过 $r$ 时，所有这类差错都能被检测出来。）此外，在适当的假设下，长度超过 $r+1$ 比特的突发差错被检测出的概率为 $1-0.5^r$。每种 CRC 标准还都能检测出任意奇数个比特差错。关于如何实现 CRC 检测的讨论，参见 \[Williams 1993\]。CRC 码及其他能力更强的编码背后的理论超出了本书的范围。\[Schwartz 1980\] 是一本介绍该主题的优秀入门教材。

> 中文第 8 版第 320 页　（仅供参校）第 8 版把第一种情形写作突发差错长度小于 r + 1 比特，即不超过 r 比特，对长度大于 r + 1 比特的情形，在相应假设下给出的检出概率为 1 − 0.5ʳ。
