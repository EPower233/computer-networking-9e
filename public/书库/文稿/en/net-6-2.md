# 6.2 Error-Detection and -Correction Techniques

原版第 582–590 页 · [中文](../zh/net-6-2.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-6-2.html)

参校 · 中文第 8 版第 316 页 · 6.2 差错检测和纠正技术

<a id="b0"></a>

In the previous section, we noted that <strong>bit-level error detection and correction</strong>—detecting and correcting the corruption of bits in a link-layer frame sent from one node to another physically connected neighboring node—are two services often provided by the link layer. We saw in [Chapter 3](net-3.md) that error-detection and -correction services are also often offered at the transport layer as well. In this section, we’ll examine a few of the simplest techniques that can be used to detect and, in some cases, correct such bit errors. A full treatment of the theory and implementation of this topic is itself the topic of many textbooks (e.g., \[Schwartz 1980\] or \[Bertsekas 1991\]), and our treatment here is necessarily brief. Our goal here is to develop an intuitive feel for the capabilities that error-detection and -correction techniques provide and to see how a few simple techniques work and are used in practice in the link layer.

<a id="b1"></a>

[Figure 6.3](net-6-2.md#b3) illustrates the setting for our study. At the sending node, data, <span style="border-bottom:1px dotted currentColor" data-gap="582-1"><em>D</em></span>, to be protected against bit errors is augmented with error-detection and -correction bits <span style="border-bottom:1px dotted currentColor" data-gap="582-2">(EDC)</span>. Typically, the data to be protected includes not only the datagram passed down from the network layer for transmission across the link, but also link-level addressing information, sequence numbers, and other fields in the link frame header. Both <span style="border-bottom:1px dotted currentColor" data-gap="582-3"><em>D</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="582-4">EDC</span> are sent to the receiving node in a link-level frame. At the receiving node, a sequence of bits, <span style="border-bottom:1px dotted currentColor" data-gap="582-5"><em>D</em>′</span> and <span style="border-bottom:1px dotted currentColor" data-gap="582-6">EDC′</span> is received. Note that <span style="border-bottom:1px dotted currentColor" data-gap="582-7"><em>D</em>′</span> and <span style="border-bottom:1px dotted currentColor" data-gap="582-8">EDC′</span> may differ from the original <span style="border-bottom:1px dotted currentColor" data-gap="582-9"><em>D</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="582-10">EDC</span> as a result of in-transit bit flips.

<a id="b3"></a>

![Figure 6.3 · Error detection and correction — The frame carries the link header and datagram as D, plus EDC. The receiver checks D′ and EDC′ before passing the datagram up.](../../assets/net/drawings/fig-6-3-en.svg)

<a id="b2"></a>

[Figure 6.3](net-6-2.md#b3): Error-detection and -correction scenario

<a id="b4"></a>

The receiver’s challenge is to determine whether or not <span style="border-bottom:1px dotted currentColor" data-gap="583-1"><em>D</em>′</span> is the same as the original <span style="border-bottom:1px dotted currentColor" data-gap="583-2"><em>D</em></span>, given that it has only received <span style="border-bottom:1px dotted currentColor" data-gap="583-3"><em>D</em>′</span> and <span style="border-bottom:1px dotted currentColor" data-gap="583-4">EDC′</span>. The exact wording of the receiver’s decision in [Figure 6.3](net-6-2.md#b3) (we ask whether an error is detected, not whether an error has occurred!) is important. Error-detection and -correction techniques allow the receiver to sometimes, <em>but not always</em>, detect that bit errors have occurred. Even with the use of error-detection bits there still may be <strong>undetected bit errors</strong>; that is, the receiver may be unaware that the received information contains bit errors. As a consequence, the receiver might deliver a corrupted datagram to the network layer, or be unaware that the contents of a field in the frame’s header has been corrupted. We thus want to choose an error-detection scheme that keeps the probability of such occurrences small. Generally, more sophisticated error-detection and -correction techniques (that is, those that have a smaller probability of allowing undetected bit errors) incur a larger overhead—more computation is needed to compute and transmit a larger number of error-detection and -correction bits.

<a id="b5"></a>

Let’s now examine three techniques for detecting errors in the transmitted data—parity checks (to illustrate the basic ideas behind error detection and correction), checksumming methods (which are more typically used in the transport layer), and cyclic redundancy checks (which are more typically used in the link layer in an adapter).

<a id="b6"></a>

## 6.2.1 Parity Checks

<a id="b7"></a>

Perhaps the simplest form of error detection is the use of a single <strong>parity bit</strong>. Suppose that the information to be sent, <span style="border-bottom:1px dotted currentColor" data-gap="584-1"><em>D</em></span> in [Figure 6.4](net-6-2.md#b9), has <span style="border-bottom:1px dotted currentColor" data-gap="584-2"><em>d</em> bits</span>. In an even parity scheme, the sender simply includes one additional bit and chooses its value such that the total number of <span style="border-bottom:1px dotted currentColor" data-gap="584-3">1s</span> in the <span style="border-bottom:1px dotted currentColor" data-gap="584-4"><em>d</em> + 1</span> bits (the original information plus a parity bit) is even. For odd parity schemes, the parity bit value is chosen such that there is an odd number of <span style="border-bottom:1px dotted currentColor" data-gap="584-5">1s</span>. [Figure 6.4](net-6-2.md#b9) illustrates an even parity scheme, with the single parity bit being stored in a separate field.

<a id="b9"></a>

| $d$ data bits | Parity bit |
| --- | --- |
| `0111000110101011` | `1` |

<a id="b8"></a>

[Figure 6.4](net-6-2.md#b9): One-bit even parity

<a id="b10"></a>

Receiver operation is also simple with a single parity bit. The receiver need only count the number of <span style="border-bottom:1px dotted currentColor" data-gap="584-6">1s</span> in the received <span style="border-bottom:1px dotted currentColor" data-gap="584-7"><em>d</em> + 1</span> bits. If an odd number of <span style="border-bottom:1px dotted currentColor" data-gap="584-8">1</span>-valued bits are found with an even parity scheme, the receiver knows that at least one bit error has occurred. More precisely, it knows that some <em>odd</em> number of bit errors have occurred.

<a id="b11"></a>

But what happens if an even number of bit errors occur? You should convince yourself that this would result in an undetected error. If the probability of bit errors is small and errors can be assumed to occur independently from one bit to the next, the probability of multiple bit errors in a packet would be extremely small. In this case, a single parity bit might suffice. However, measurements have shown that, rather than occurring independently, errors are often clustered together in “bursts.” Under burst error conditions, the probability of undetected errors in a frame protected by single-bit parity can approach <span style="border-bottom:1px dotted currentColor" data-gap="584-9">50</span> percent \[Spragins 1991\]. Clearly, a more robust error-detection scheme is needed (and, fortunately, is used in practice!). But before examining error-detection schemes that are used in practice, let’s consider a simple generalization of one-bit parity that will provide us with insight into error-correction techniques.

<a id="b12"></a>

[Figure 6.5](net-6-2.md#b14) shows a two-dimensional generalization of the single-bit parity scheme. Here, the <span style="border-bottom:1px dotted currentColor" data-gap="585-1"><em>d</em> bits</span> in <span style="border-bottom:1px dotted currentColor" data-gap="585-2"><em>D</em></span> are divided into <span style="border-bottom:1px dotted currentColor" data-gap="585-3"><em>i</em></span> rows and <span style="border-bottom:1px dotted currentColor" data-gap="585-4"><em>j</em></span> columns. A parity value is computed for each row and for each column. The resulting <span style="border-bottom:1px dotted currentColor" data-gap="585-5"><em>i</em> + <em>j</em> + 1</span> parity bits comprise the link-layer frame’s error-detection bits.

<a id="b13"></a>

[Figure 6.5](net-6-2.md#b14): Two-dimensional even parity

<a id="b14"></a>

$$
\begin{array}{c}\textcolor{#1674af}{\text{Row parity}\;\longrightarrow}\qquad \textcolor{#1674af}{\text{Column parity}\;\downarrow}\\[2pt]\begin{array}{ccc|c}d_{1,1}&\ldots&d_{1,j}&d_{1,j+1}\\d_{2,1}&\ldots&d_{2,j}&d_{2,j+1}\\\ldots&\ldots&\ldots&\ldots\\d_{i,1}&\ldots&d_{i,j}&d_{i,j+1}\\\hline d_{i+1,1}&\ldots&d_{i+1,j}&d_{i+1,j+1}\end{array}\\\vphantom{0}\\\text{No errors}\\\begin{array}{ccccc|c}1&0&1&0&1&1\\1&1&1&1&0&0\\0&1&1&1&0&1\\\hline 0&0&1&0&1&0\end{array}\\\vphantom{0}\\\text{Correctable single-bit error}\\\begin{array}{ccccc|cl}1&\textcolor{#cb402b}{0}&1&0&1&1\\\textcolor{#cb402b}{1}&\textcolor{#cb402b}{0}&\textcolor{#cb402b}{1}&\textcolor{#cb402b}{1}&\textcolor{#cb402b}{0}&\textcolor{#cb402b}{0}&\textcolor{#cb402b}{\longrightarrow\,\text{Parity error}}\\0&\textcolor{#cb402b}{1}&1&1&0&1\\\hline 0&\textcolor{#cb402b}{\underset{\downarrow}{0}}&1&0&1&0\end{array}\\\textcolor{#cb402b}{\text{Parity error}}\end{array}
$$

<a id="b15"></a>

Suppose now that a single bit error occurs in the original <span style="border-bottom:1px dotted currentColor" data-gap="585-6"><em>d</em> bits</span> of information. With this <strong>two-dimensional parity</strong> scheme, the parity of both the column and the row containing the flipped bit will be in error. The receiver can thus not only <em>detect</em> the fact that a single bit error has occurred, but can use the column and row indices of the column and row with parity errors to actually identify the bit that was corrupted and <em>correct</em> that error! [Figure 6.5](net-6-2.md#b14) shows an example in which the <span style="border-bottom:1px dotted currentColor" data-gap="585-7">1</span>-valued bit in position <span style="border-bottom:1px dotted currentColor" data-gap="585-8">(2,2)</span> is corrupted and switched to a <span style="border-bottom:1px dotted currentColor" data-gap="585-9">0</span>—an error that is both detectable and correctable at the receiver. Although our discussion has focused on the original <span style="border-bottom:1px dotted currentColor" data-gap="585-10"><em>d</em> bits</span> of information, a single error in the parity bits themselves is also detectable and correctable. Two-dimensional parity can also detect (but not correct!) any combination of two errors in a packet. Other properties of the two-<span style="border-bottom:1px dotted currentColor" data-gap="586-9">dimensional parity scheme are explored in the problems at the end of this chapter.</span>

<a id="b16"></a>

The ability of the receiver to both detect and correct errors is known as <strong>forward error correction (FEC)</strong>. These techniques are commonly used in audio storage and playback devices such as audio CDs. In a network setting, FEC techniques can be used by themselves, or in conjunction with link-layer ARQ techniques similar to those we examined in [Chapter 3](net-3.md). FEC techniques are valuable because they can decrease the number of sender retransmissions required. Perhaps more important, they allow for immediate correction of errors at the receiver. This avoids having to wait for the round-trip propagation delay needed for the sender to receive a NAK packet and for the retransmitted packet to propagate back to the receiver—a potentially important advantage for real-time network applications \[Rubenstein 1998\] or links (such as deep-space links) with long propagation delays. Research examining the use of FEC in error-control protocols includes \[Biersack 1992; Nonnenmacher 1998; Byers 1998; Shacham 1990\].

<a id="b17"></a>

## 6.2.2 Checksumming Methods

<a id="b18"></a>

In checksumming techniques, the <span style="border-bottom:1px dotted currentColor" data-gap="586-1"><em>d</em> bits</span> of data in [Figure 6.4](net-6-2.md#b9) are treated as a sequence of <span style="border-bottom:1px dotted currentColor" data-gap="586-2">k-bit</span> integers. One simple checksumming method is to simply sum these <span style="border-bottom:1px dotted currentColor" data-gap="586-3">k-bit</span> integers and use the resulting sum as the error-detection bits. The <strong>Internet checksum</strong> is based on this approach—bytes of data are treated as <span style="border-bottom:1px dotted currentColor" data-gap="586-4">16-bit</span> integers and summed. The <span style="border-bottom:1px dotted currentColor" data-gap="586-5">1s</span> complement of this sum then forms the Internet checksum that is carried in the segment header. As discussed in [Section 3.3](net-3-3.md), the receiver checks the checksum by taking the <span style="border-bottom:1px dotted currentColor" data-gap="586-6">1s</span> complement sum of the received data (including the checksum) and checking whether the result is all <span style="border-bottom:1px dotted currentColor" data-gap="586-7">1 bits</span>. If any of the bits are <span style="border-bottom:1px dotted currentColor" data-gap="586-8">0</span>, an error is indicated. RFC 1071 discusses the Internet checksum algorithm and its implementation in detail. In the TCP and UDP protocols, the Internet checksum is computed over all fields (header and data fields included). In IP, the checksum is computed over the IP header (since the UDP or TCP segment has its own checksum). In other protocols, for example, XTP \[Strayer 1992\], one checksum is computed over the header and another checksum is computed over the <span style="border-bottom:1px dotted currentColor" data-gap="587-1">entire packet.</span>

> 中文第 8 版第 318 页　（仅供参校）第 8 版先把数据分为 k 比特的整数，因特网检验和的例子取 k = 16，和的反码作为检验和，接收端将检验和一起计入反码加法，检查结果是否全为 1。

<a id="b19"></a>

Checksumming methods require relatively little packet overhead. For example, the checksums in TCP and UDP use only <span style="border-bottom:1px dotted currentColor" data-gap="587-2">16 bits</span>. However, they provide relatively weak protection against errors as compared with cyclic redundancy check, which is discussed below and which is often used in the link layer. A natural question at this point is, Why is checksumming used at the transport layer and cyclic redundancy check used at the link layer? Recall that the transport layer is typically implemented in software in a host as part of the host’s operating system. Because transport-layer error detection is implemented in software, it is important to have a simple and fast error-detection scheme such as checksumming. On the other hand, error detection at the link layer is implemented in dedicated hardware in adapters, which can rapidly perform the more complex CRC operations. Feldmeier \[Feldmeier 1995\] presents fast software implementation techniques for not only weighted checksum codes, but CRC (see below) and other codes as well.

<a id="b20"></a>

## 6.2.3 Cyclic Redundancy Check (CRC)

<a id="b21"></a>

An error-detection technique used widely in today’s computer networks is based on <strong>cyclic redundancy check (CRC) codes</strong>. CRC codes are also known as <strong>polynomial codes</strong>, since it is possible to view the bit string to be sent as a polynomial whose coefficients are the <span style="border-bottom:1px dotted currentColor" data-gap="587-3">0</span> and <span style="border-bottom:1px dotted currentColor" data-gap="587-4">1</span> values in the bit string, with operations on the bit string interpreted as polynomial arithmetic.

<a id="b22"></a>

CRC codes operate as follows. Consider the <span style="border-bottom:1px dotted currentColor" data-gap="587-5"><em>d</em>-bit</span> piece of data, <span style="border-bottom:1px dotted currentColor" data-gap="587-6"><em>D</em></span>, that the sending node wants to send to the receiving node. The sender and receiver must first agree on an $r+1$ <span style="border-bottom:1px dotted currentColor" data-gap="587-8">bit</span> pattern, known as a <strong>generator</strong>, which we will denote as <span style="border-bottom:1px dotted currentColor" data-gap="587-9"><em>G</em></span>. We will require that the most significant (leftmost) bit of <span style="border-bottom:1px dotted currentColor" data-gap="587-10"><em>G</em></span> be a <span style="border-bottom:1px dotted currentColor" data-gap="587-11">1</span>. The key idea behind CRC codes is shown in [Figure 6.6](net-6-2.md#b24). For a given piece of data, <span style="border-bottom:1px dotted currentColor" data-gap="587-12"><em>D</em></span>, the sender will choose <span style="border-bottom:1px dotted currentColor" data-gap="587-13"><em>r</em></span> additional bits, <span style="border-bottom:1px dotted currentColor" data-gap="587-14"><em>R</em></span>, and append them to <span style="border-bottom:1px dotted currentColor" data-gap="587-15"><em>D</em></span> such that the resulting <span style="border-bottom:1px dotted currentColor" data-gap="587-16"><em>d</em> + <em>r</em></span> bit pattern (interpreted as a binary number) is exactly divisible by <span style="border-bottom:1px dotted currentColor" data-gap="587-17"><em>G</em></span> (i.e., has no remainder) using modulo-<span style="border-bottom:1px dotted currentColor" data-gap="588-1">2</span> arithmetic. The process of error checking with CRCs is thus simple: The receiver divides the <span style="border-bottom:1px dotted currentColor" data-gap="588-2"><em>d</em> + <em>r</em></span> received bits by <span style="border-bottom:1px dotted currentColor" data-gap="588-3"><em>G</em></span>. If the remainder is nonzero, the receiver knows that an error has occurred; otherwise the data is accepted as being correct.

> 中文第 8 版第 319 页　（仅供参校）第 8 版的生成多项式 G 用 r + 1 比特表示，最高位为 1，要求拼接后的比特串在模 2 运算下能被 G 整除。

<a id="b24"></a>

<table><thead><tr><th></th><th><span>$d$</span> bits</th><th><span>$r$</span> bits</th></tr></thead><tbody><tr><td>Bit pattern</td><td><span>$D$</span>: Data bits to be sent</td><td><span>$R$</span>: CRC bits</td></tr><tr><td>Mathematical formula</td><td colspan="2"><span>$D\cdot 2^{r}\;\mathrm{XOR}\;R$</span></td></tr></tbody></table>

<a id="b23"></a>

[Figure 6.6](net-6-2.md#b24): CRC

<a id="b25"></a>

All CRC calculations are done in modulo-<span style="border-bottom:1px dotted currentColor" data-gap="588-4">2</span> arithmetic without carries in addition or borrows in subtraction. This means that addition and subtraction are identical, and both are equivalent to the bitwise exclusive-or (XOR) of the operands. Thus, for example,

<a id="b26"></a>

```
1011 XOR 0101 = 1110
1001 XOR 1101 = 0100
```

<a id="b27"></a>

Also, we similarly have

<a id="b28"></a>

```
1011 - 0101 = 1110
1001 - 1101 = 0100
```

<a id="b29"></a>

Multiplication and division are the same as in base-<span style="border-bottom:1px dotted currentColor" data-gap="588-5">2</span> arithmetic, except that any required addition or subtraction is done without carries or borrows. As in regular binary arithmetic, multiplication by $2^k$ left shifts a bit pattern by $k$ places. Thus, given <span style="border-bottom:1px dotted currentColor" data-gap="588-8"><em>D</em></span> and <span style="border-bottom:1px dotted currentColor" data-gap="588-9"><em>R</em></span>, the quantity <span style="border-bottom:1px dotted currentColor" data-gap="588-10"><em>D</em> · 2<sup><em>r</em></sup> XOR <em>R</em></span> yields the <span style="border-bottom:1px dotted currentColor" data-gap="588-11"><em>d</em> + <em>r</em></span> bit pattern shown in [Figure 6.6](net-6-2.md#b24). We’ll use this algebraic characterization of the <span style="border-bottom:1px dotted currentColor" data-gap="588-12"><em>d</em> + <em>r</em></span> bit pattern from [Figure 6.6](net-6-2.md#b24) in our discussion below.

> 中文第 8 版第 319 页　（仅供参校）第 8 版用乘以 2ᵏ 表示将比特串左移 k 位。

<a id="b30"></a>

Let us now turn to the crucial question of how the sender computes <span style="border-bottom:1px dotted currentColor" data-gap="588-13"><em>R</em></span>. Recall that we want to find <span style="border-bottom:1px dotted currentColor" data-gap="588-14"><em>R</em></span> such that there is an $n$ such that

> 中文第 8 版第 319 页　（仅供参校）第 8 版先写 D × 2ʳ XOR R = nG，两边再与 R 异或得到 D × 2ʳ = nG XOR R，即 R 是 D × 2ʳ 除以 G 的模 2 除法余数。

<a id="b31"></a>

$$
D\cdot2^r\mathbin{\mathrm{XOR}}R=nG
$$

<a id="b32"></a>

That is, we want to choose <span style="border-bottom:1px dotted currentColor" data-gap="589-1"><em>R</em></span> such that <span style="border-bottom:1px dotted currentColor" data-gap="589-2"><em>G</em></span> divides into <span style="border-bottom:1px dotted currentColor" data-gap="589-3"><em>D</em> · 2<sup><em>r</em></sup> XOR <em>R</em></span> without remainder. If we XOR (that is, add modulo-<span style="border-bottom:1px dotted currentColor" data-gap="589-4">2</span>, without carry) <span style="border-bottom:1px dotted currentColor" data-gap="589-5"><em>R</em></span> to both sides of the above equation, we get

<a id="b33"></a>

$$
D\cdot2^r=nG\mathbin{\mathrm{XOR}}R
$$

<a id="b34"></a>

This equation tells us that if we divide <span style="border-bottom:1px dotted currentColor" data-gap="589-7"><em>D</em> · 2<sup><em>r</em></sup></span> by <span style="border-bottom:1px dotted currentColor" data-gap="589-8"><em>G</em></span>, the value of the remainder is precisely <span style="border-bottom:1px dotted currentColor" data-gap="589-9"><em>R</em></span>. In other words, we can calculate <span style="border-bottom:1px dotted currentColor" data-gap="589-10"><em>R</em></span> as

<a id="b35"></a>

$$
R=\operatorname{remainder}\frac{D\cdot2^r}{G}
$$

<a id="b36"></a>

[Figure 6.7](net-6-2.md#b38) illustrates this calculation for the case of <span style="border-bottom:1px dotted currentColor" data-gap="589-12"><em>D</em> = 101110</span>, <span style="border-bottom:1px dotted currentColor" data-gap="589-13"><em>d</em> = 6</span>, <span style="border-bottom:1px dotted currentColor" data-gap="589-14"><em>G</em> = 1001</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="589-15"><em>r</em> = 3</span>. The <span style="border-bottom:1px dotted currentColor" data-gap="589-16">9 bits</span> transmitted in this case are <span style="border-bottom:1px dotted currentColor" data-gap="589-17">101 110 011</span>. You should check these calculations for yourself and also check that indeed $D\cdot2^r=101011\cdot G\mathbin{\mathrm{XOR}}R$.

> 中文第 8 版第 320 页　（仅供参校）第 8 版图 6-7 中，商为 101011，余数为 011，正文所列等式为 D × 2ʳ = 101011 × G XOR R。

<a id="b37"></a>

[Figure 6.7](net-6-2.md#b38): A sample CRC calculation

<a id="b38"></a>

$$
\begin{array}{rl}&\phantom{000}101011\\\textcolor{#a06714}{\overbrace{1001}^{G}}\,)&\overline{\textcolor{#6864b6}{\underbrace{101110}_{D}}000}\\&\underline{1001}\\&\phantom{00}101\\&\phantom{00}\underline{000}\\&\phantom{00}1010\\&\phantom{00}\underline{1001}\\&\phantom{0000}110\\&\phantom{0000}\underline{000}\\&\phantom{0000}1100\\&\phantom{0000}\underline{1001}\\&\phantom{00000}1010\\&\phantom{00000}\underline{1001}\\&\phantom{000000}\textcolor{#a06714}{\underbrace{011}_{R}}\end{array}
$$

<a id="b39"></a>

International standards have been defined for <span style="border-bottom:1px dotted currentColor" data-gap="590-1">8-</span>, <span style="border-bottom:1px dotted currentColor" data-gap="590-2">12-</span>, <span style="border-bottom:1px dotted currentColor" data-gap="590-3">16-</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="590-4">32-bit</span> generators, <span style="border-bottom:1px dotted currentColor" data-gap="590-5"><em>G</em></span>. The <span style="border-bottom:1px dotted currentColor" data-gap="590-6">CRC-32</span> <span style="border-bottom:1px dotted currentColor" data-gap="590-7">32-bit</span> standard, which has been adopted in a number of link-level IEEE protocols, uses a generator of

> 中文第 8 版第 320 页　（仅供参校）第 8 版依次举出 8、12、16、32 比特的 CRC 标准，给出的 CRC-32 生成多项式比特串为 100000100110000010001110110110111。

<a id="b40"></a>

$$
G_{\text{CRC-32}}=100000100110000010001110110110111
$$

<a id="b41"></a>

Each of the CRC standards can detect burst errors of fewer than $r+1$ bits. (This means that all consecutive bit errors of <span style="border-bottom:1px dotted currentColor" data-gap="590-10">r bits</span> or fewer will be detected.) Furthermore, under appropriate assumptions, a burst of length greater than $r+1$ bits is detected with probability $1-0.5^r$. Also, each of the CRC standards can detect any odd number of bit errors. See \[Williams 1993\] for a discussion of implementing CRC checks. The theory behind CRC codes and even more powerful codes is beyond the scope of this text. The text \[Schwartz 1980\] provides an excellent introduction to this topic.

> 中文第 8 版第 320 页　（仅供参校）第 8 版把第一种情形写作突发差错长度小于 r + 1 比特，即不超过 r 比特，对长度大于 r + 1 比特的情形，在相应假设下给出的检出概率为 1 − 0.5ʳ。
