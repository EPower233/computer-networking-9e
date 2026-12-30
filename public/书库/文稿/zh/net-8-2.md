# 8.2 密码学原理

原版第 809–829 页 · [English](../en/net-8-2.md) · [目录](../目录.md)

> 〔…〕表示原件缺口。校补处据同册图文或第 8 版中文译本核定，补述与校补出处见阅读版。 [在阅读版中核对依据](https://epower233.github.io/computer-networking-9e/read/net-8-2.html)

参校 · 中文第 8 版第 419 页 · 8.2 密码学原理

<a id="b0"></a>

尽管密码学历史悠久，至少可以追溯到尤利乌斯·恺撒时代，但现代密码技术，包括因特网所采用的许多密码技术，都建立在过去 30 年取得的进展之上。卡恩的《破译者》\[Kahn 1967\] 和辛格的《密码故事：从古埃及到量子密码学的保密科学》\[Singh 1999\]，都生动地展现了密码学的漫长历史。要全面讨论密码学本身，需要用整整一本书的篇幅 \[Kaufman 2002; Ferguson 2010; Bishop 2018\]，因此我们只介绍密码学的几个基本方面，特别是它们在因特网上的实际应用。还要指出的是，虽然本节着重讨论如何利用密码学保障机密性，但我们很快就会看到，密码技术还与身份鉴别、报文完整性、不可否认性等密不可分。

<a id="b1"></a>

密码技术使发送方能够将数据加以伪装，让入侵者无法从截获的数据中获得任何信息。当然，接收方必须能从伪装后的数据中恢复原始数据。[图 8.2](net-8-2.md#b3) 展示了一些重要术语。

<a id="b3"></a>

![图 8.2 · 密码系统的组成部分 — Alice 与 Bob 两端的明文、加密与解密算法、密钥，以及信道上的密文与 Trudy。](../../assets/net/drawings/fig-8-2-zh.svg)

<a id="b2"></a>

[图 8.2](net-8-2.md#b3)： 密码系统的组成部分

<a id="b4"></a>

现在假设 Alice 想向 Bob 发送一条报文。Alice 的报文原本的形式（例如“`Bob, I love you. Alice`”）称为明文（plaintext 或 cleartext）。Alice 使用加密算法对明文报文加密，使加密后的报文看起来令任何入侵者都无法理解，这种加密后的报文称为密文。有趣的是，在许多现代密码系统中，包括因特网上使用的那些系统，加密技术本身是公开的。它们已发表、已标准化，任何人都可以查阅（例如 \[RFC 1321; RFC 3447; RFC 2420; NIST 2001, 2025\]），甚至潜在的入侵者也不例外！显然，如果人人都知道数据的编码方法，那么一定还有某种秘密信息，使得入侵者无法解密所传输的数据。这就要用到密钥了。

<a id="b5"></a>

在 [图 8.2](net-8-2.md#b3) 中，Alice 提供一个密钥 $K_A$，即一串数字或字符，作为加密算法的输入。加密算法以密钥和明文报文 $m$ 为输入，以密文为输出。记号 $K_A(m)$ 表示明文报文 $m$ 的密文形式（使用密钥 $K_A$ 加密得到）。具体采用哪种使用密钥 $K_A$ 的加密算法，从上下文中即可看出。同样，Bob 将向解密算法提供一个密钥 $K_B$，解密算法以密文和 Bob 的密钥为输入，以原始明文为输出。也就是说，如果 Bob 收到一条加密报文 $K_A(m)$，就通过计算 $K_B(K_A(m))=m$ 对它进行解密。在对称密钥系统中，Alice 和 Bob 的密钥相同，而且必须保密。在公开密钥系统中，使用的是一对密钥。其中一个密钥是 Bob 和 Alice 都知道的（事实上，全世界都知道），另一个密钥则只有 Bob 或 Alice 中的一人知道（并非两人都知道）。在接下来的两个小节中，我们将更详细地研究对称密钥系统和公开密钥系统。

<a id="b6"></a>

## 8.2.1 对称密钥密码学

<a id="b7"></a>

所有密码算法都涉及用一种东西替换另一种东西，例如，取一段明文，计算出相应的密文并用它替换明文，从而得到加密报文。在研究现代基于密钥的密码系统之前，我们先从一个据说出自尤利乌斯·恺撒之手、非常古老而又非常简单的对称密钥算法入门。这个算法称为恺撒密码（密码是一种对数据加密的方法）。

<a id="b8"></a>

For English text, the Caesar cipher would work by taking each letter in the plaintext message and substituting the letter that is <span data-gap="811-1">[…]</span> letters later (allowing wraparound; that is, having the letter <span data-gap="811-2">[…]</span> followed by the letter <span data-gap="811-3">[…]</span>) in the alphabet. For example, if <span data-gap="811-4">[…]</span>, then the letter <em>a</em> in plaintext becomes <em>d</em> in ciphertext; <span data-gap="811-5">[…]</span> in plaintext becomes <em>e</em> in ciphertext, and so on. Here, the value of <em>k</em> serves as the key. As an example, the plaintext message “`bob, i love you. Alice`” becomes “`ere, l oryh brx. dolfh`” in ciphertext. While the ciphertext does indeed look like gibberish, it wouldn’t take long to break the code if you knew that the Caesar cipher was being used, as there are only <span data-gap="811-6">[…]</span> possible key values.

<a id="b9"></a>

单表密码是对凯撒密码的一种改进，它也用字母表中的一个字母替换另一个字母。不过，替换时不必遵循某个固定模式（如对所有字母都采用 $k$ 的偏移量），只要每个字母都有唯一的替代字母，反过来也一样，就可以用任意字母替换另一个字母。[图 8.3](net-8-2.md#b11)中的替换规则给出了对明文进行编码的一种可能方式。

<a id="b11"></a>

| 明文字母 | `a` | `b` | `c` | `d` | `e` | `f` | `g` | `h` | `i` | `j` | `k` | `l` | `m` | `n` | `o` | `p` | `q` | `r` | `s` | `t` | `u` | `v` | `w` | `x` | `y` | `z` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 密文字母 | `m` | `n` | `b` | `v` | `c` | `x` | `z` | `a` | `s` | `d` | `f` | `g` | `h` | `j` | `k` | `l` | `p` | `o` | `i` | `u` | `y` | `t` | `r` | `e` | `w` | `q` |

<a id="b10"></a>

[图 8.3](net-8-2.md#b11)： 一种单表密码

<a id="b12"></a>

The plaintext message “`bob, i love you. Alice`” becomes “`nkn, s gktc wky. Mgsbc`.” Thus, as in the case of the Caesar cipher, this looks like gibberish. A monoalphabetic cipher would also appear to be better than the Caesar cipher in that there are <span data-gap="811-8">[…]</span>! (on the order of <span data-gap="811-9">[…]</span>) possible pairings of letters rather than <span data-gap="811-10">[…]</span> possible pairings. A brute-force approach of trying all <span data-gap="811-11">[…]</span> possible pairings would require far too much work to be a feasible way of breaking the encryption algorithm and decoding the message. However, by statistical analysis of the plaintext language, for example, knowing that the letters <em>e</em> and <em>t</em> are the most frequently occurring letters in typical English text (accounting for <span data-gap="812-1">[…]</span> percent and <span data-gap="812-2">[…]</span> percent of letter occurrences), and knowing that particular two-and three-letter occurrences of letters appear quite often together (for example, “in,” “it,” “the,” “ion,” “ing,” and so forth) make it relatively easy to break this code. If the intruder has some knowledge about the possible contents of the message, then it is even easier to break the code. For example, if Trudy the intruder is Bob’s wife and suspects Bob of having an affair with Alice, then she might suspect that the names “bob” and “alice” appear in the text. If Trudy knew for certain that those two names appeared in the ciphertext and had a copy of the example ciphertext message above, then she could immediately determine seven of the <span data-gap="812-3">[…]</span> letter pairings, requiring <span data-gap="812-4">[…]</span> fewer possibilities to be checked by a brute-force method. Indeed, if Trudy suspected Bob of having an affair, she might well expect to find some other choice words in the message as well.

<a id="b13"></a>

在考虑 Trudy 破解 Bob 和 Alice 所用加密方案的难易程度时，可以根据入侵者掌握的信息区分以下 3 种情形。

<a id="b14"></a>

- 唯密文攻击。在某些情况下，入侵者可能只能得到截获的密文，对明文报文的内容则一无所知，得不到任何确切的信息。我们已经看到，统计分析如何有助于对加密方案进行唯密文攻击。

<a id="b15"></a>

- <em>Known-plaintext attack</em>. We saw above that if Trudy somehow knew for sure that “bob” and “alice” appeared in the ciphertext message, then she could have determined the (plaintext, ciphertext) pairings for the letters <span data-gap="812-5">[…]</span><em>,</em> <span data-gap="812-6">[…]</span><em>,</em> <span data-gap="812-7">[…]</span><em>,</em> <span data-gap="812-8">[…]</span><em>,</em> <span data-gap="812-9">[…]</span><em>,</em> <span data-gap="812-10">[…]</span>, and <span data-gap="812-11">[…]</span>. Trudy might also have been fortunate enough to have recorded all of the ciphertext transmissions and then found Bob’s own decrypted version of one of the transmissions scribbled on a piece of paper. When an intruder knows some of the (plaintext, ciphertext) pairings, we refer to this as a <strong>known-plaintext attack</strong> on the encryption scheme.

<a id="b16"></a>

- <em>Chosen-plaintext attack</em>. In a <strong>chosen-plaintext attack</strong>, the intruder is able to choose the plaintext message and obtain its corresponding ciphertext form. For the simple encryption algorithms we’ve seen so far, if Trudy could get Alice to send the message, “`The quick brown fox jumps over the lazy dog`,” she could completely break the encryption scheme. We’ll see shortly that for more sophisticated encryption techniques, a chosen-plaintext attack does not necessarily mean that the encryption technique can be broken.

<a id="b17"></a>

500 年前，人们发明了改进单表加密的技术，称为多表加密。多表加密的思想是使用多个单表密码，用特定的单表密码对明文报文中特定位置上的字母进行编码。这样，同一个字母出现在明文报文的不同位置时，编码结果就可能不同。[图 8.4](net-8-2.md#b19)给出了一个多表加密方案的例子。它有两个凯撒密码（分别取 $k=5$ 和 $k=19$），各占一行。我们可以选择按 $C_1$、$C_2$、$C_2$、$C_1$、$C_2$ 这一循环模式来使用 $C_1$ 和 $C_2$ 这两个凯撒密码。也就是说，明文的第 1 个字母用 $C_1$ 编码，第 2 和第 3 个字母用 $C_2$ 编码，第 4 个用 $C_1$ 编码，第 5 个用 $C_2$ 编码。随后重复这一模式，第 6 个字母用 $C_1$ 编码，第 7 个用 $C_2$ 编码，依此类推。这样，明文报文“`bob, i love you`.”就加密为“`ghu, n etox dhz`.”。注意，明文报文中的第一个 <em>b</em> 使用 $C_1$ 加密，而第二个 <em>b</em> 使用 $C_2$ 加密。在这个例子中，加密和解密的“密钥”就是两个凯撒密码的密钥 $(k=5\ \text{和}\ k=19)$ 和模式 $C_1$、$C_2$、$C_2$、$C_1$、$C_2$。

<a id="b19"></a>

| 明文字母 | `a` | `b` | `c` | `d` | `e` | `f` | `g` | `h` | `i` | `j` | `k` | `l` | `m` | `n` | `o` | `p` | `q` | `r` | `s` | `t` | `u` | `v` | `w` | `x` | `y` | `z` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C<sub>1</sub>(<em>k</em> = 5): | `f` | `g` | `h` | `i` | `j` | `k` | `l` | `m` | `n` | `o` | `p` | `q` | `r` | `s` | `t` | `u` | `v` | `w` | `x` | `y` | `z` | `a` | `b` | `c` | `d` | `e` |
| C<sub>2</sub>(<em>k</em> = 19): | `t` | `u` | `v` | `w` | `x` | `y` | `z` | `a` | `b` | `c` | `d` | `e` | `f` | `g` | `h` | `i` | `j` | `k` | `l` | `m` | `n` | `o` | `p` | `q` | `r` | `s` |

<a id="b18"></a>

[图 8.4](net-8-2.md#b19)： 使用两个凯撒密码的多表密码

<a id="b20"></a>

### 分组密码

<a id="b21"></a>

现在让我们把目光转向现代，考察如今如何进行对称密钥加密。我们将重点讨论分组密码。许多安全因特网协议都使用分组密码，其中包括 PGP（用于保护电子邮件）、TLS（用于保护 TCP 连接）和 IPsec（用于保护网络层传输）。

<a id="b22"></a>

分组密码把待加密的报文分成大小为 <span style="border-bottom:1px dotted currentColor" data-gap="814-1">k 比特</span> 的块来处理。例如，如果 $k=64$，就将报文拆分成大小为 <span style="border-bottom:1px dotted currentColor" data-gap="814-3">64 比特</span> 的块，并对每个块独立加密。为了对一个块进行编码，分组密码使用一一映射，将一个大小为 <span style="border-bottom:1px dotted currentColor" data-gap="814-4">k 比特</span> 的明文块映射为一个大小为 <span style="border-bottom:1px dotted currentColor" data-gap="814-5">k 比特</span> 的密文块。来看一个例子。假设 $k=3$，那么分组密码就将 <span style="border-bottom:1px dotted currentColor" data-gap="814-7">长度为 3 比特的 8</span> 种输入（明文）映射为 <span style="border-bottom:1px dotted currentColor" data-gap="814-8">长度为 3 比特的 8</span> 种输出（密文）。[表 8.1](net-8-2.md#b23)给出了一种可能的映射。注意，这是一一映射，即不同的输入对应不同的输出。这个分组密码将报文拆分成大小为 <span style="border-bottom:1px dotted currentColor" data-gap="814-9">3 比特</span> 的块，并根据上述映射对每个块加密。请验证报文 <span style="border-bottom:1px dotted currentColor" data-gap="814-10">010110001111</span> 会被加密成 <span style="border-bottom:1px dotted currentColor" data-gap="814-11">101000111001</span>。

<a id="b23"></a>

表 8.1： 一个具体的 3 比特分组密码

<a id="b24"></a>

| 输入 | 输出 | 输入 | 输出 |
| --- | --- | --- | --- |
| <span style="border-bottom:1px dotted currentColor" data-gap="814-14">000</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-15">110</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-16">100</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-17">011</span> |
| <span style="border-bottom:1px dotted currentColor" data-gap="814-18">001</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-19">111</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-20">101</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-21">010</span> |
| <span style="border-bottom:1px dotted currentColor" data-gap="814-22">010</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-23">101</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-24">110</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-25">000</span> |
| <span style="border-bottom:1px dotted currentColor" data-gap="814-26">011</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-27">100</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-28">111</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-29">001</span> |

<a id="b25"></a>

继续看这个 3 比特分组的例子。注意，[表 8.1](net-8-2.md#b23)中的映射只是许多可能的映射之一。究竟有多少种可能的映射呢？要回答这个问题，只要注意到映射无非是所有可能输入的一种排列。可能的输入有 <span data-gap="814-12">[…]</span> 种（列在输入栏下）。这 8 种输入有 <span data-gap="814-13">[…]</span> 种不同的排列方式。由于每种排列都确定了一个映射，因此共有 40,320 种可能的映射。我们可以把每种映射都看作一个密钥，只要 Alice 和 Bob 都知道这个映射（密钥），他们就能对彼此发送的报文进行加密和解密。

<a id="b26"></a>

The brute-force attack for this cipher is to try to decrypt ciphtertext by using all mappings. With only <span data-gap="815-1">[…]</span> mappings (when <span data-gap="815-2">[…]</span>), this can quickly be accomplished on a desktop PC. To thwart brute-force attacks, block ciphers typically use much larger blocks, consisting of <span data-gap="815-3">[…]</span> bits or even larger. Note that the number of possible mappings for a general <span data-gap="815-4">[…]</span> cipher is <span data-gap="815-5">[…]</span>!, which is astronomical for even moderate values of <span data-gap="815-6">[…]</span> (such as <span data-gap="815-7">[…]</span>).

<a id="b27"></a>

尽管在 <span data-gap="815-8">[…]</span> 取值适中时，刚才介绍的全表分组密码可以构成很强的对称密钥加密方案，但遗憾的是，它们很难实现。当 <span data-gap="815-9">[…]</span> 时，对于一个给定的映射，Alice 和 Bob 需要维护一张含有 <span data-gap="815-10">[…]</span> 个输入值的表，这是不可行的。此外，如果 Alice 和 Bob 更换密钥，两人还得各自重新生成这张表。因此，像上例那样预先给出全部输入与输出之间映射的全表分组密码，根本无法采用。

<a id="b28"></a>

分组密码通常改用函数来模拟随机置换表。[图 8.5](net-8-2.md#b30)给出了一个用于 $k=64$ 比特的此类函数的例子（改编自 \[Kaufman 2002\]）。该函数首先把一个大小为 <span style="border-bottom:1px dotted currentColor" data-gap="815-12">64 比特</span> 的分组拆成 <span style="border-bottom:1px dotted currentColor" data-gap="815-13">8</span> 个小块，每个小块包含 <span style="border-bottom:1px dotted currentColor" data-gap="815-14">8 比特</span>。每个大小为 <span style="border-bottom:1px dotted currentColor" data-gap="815-15">8 比特</span> 的小块都用一张从 <span style="border-bottom:1px dotted currentColor" data-gap="815-16">8 比特</span> 映射到 <span style="border-bottom:1px dotted currentColor" data-gap="815-17">8 比特</span> 的表来处理，这样的表规模适中。例如，第一个小块用标为 $T_1$ 的表来处理。接着，将 <span style="border-bottom:1px dotted currentColor" data-gap="815-19">8</span> 个输出小块重新组装成大小为 <span style="border-bottom:1px dotted currentColor" data-gap="815-20">64 比特</span> 的分组。然后打乱（置换）分组中 <span style="border-bottom:1px dotted currentColor" data-gap="815-21">64 比特</span> 的位置，产生大小为 <span style="border-bottom:1px dotted currentColor" data-gap="815-22">64 比特</span> 的输出。这个输出被反馈到 <span style="border-bottom:1px dotted currentColor" data-gap="815-23">64 比特</span> 输入端，开始下一轮处理。经过 $n$ 轮这样的处理，函数给出一个大小为 <span style="border-bottom:1px dotted currentColor" data-gap="815-25">64 比特</span> 的密文分组。采用多轮处理的目的是使每个输入比特都影响最终输出比特中的大多数，甚至全部。（如果只用一轮，一个给定的输入比特就只会影响 <span data-gap="815-27">[…]</span> 个输出比特中的 <span data-gap="815-26">[…]</span> 个。）假设打乱位置的函数是公开的，这种分组密码算法的密钥就是那 8 张置换表。

<a id="b30"></a>

![图 8.5 · 分组密码的一个例子 — 64 比特输入、八列 8 比特方框和 T₁ 至 T₈、64 比特扰乱器及 64 比特输出。左侧标有循环 n 轮的回路。](../../assets/net/drawings/fig-8-5-zh.svg)

<a id="b29"></a>

[图 8.5](net-8-2.md#b30)： 分组密码的一个例子

<a id="b31"></a>

Today there are a number of popular block ciphers, including DES (standing for Data Encryption Standard), <span data-gap="816-1">[…]</span>, and AES (standing for Advanced Encryption Standard). Each of these standards uses functions, rather than predetermined tables, along the lines of [Figure 8.5](net-8-2.md#b30) (albeit more complicated and specific to each cipher). Each of these algorithms also uses a string of bits for a key. For example, DES uses <span data-gap="816-2">[…]</span> blocks with a <span data-gap="816-3">[…]</span> key. AES uses <span data-gap="816-4">[…]</span> blocks and can operate with keys that are <span data-gap="816-5">[…]</span>, <span data-gap="816-6">[…]</span>, and <span data-gap="816-7">[…]</span> long. An algorithm’s key determines the specific “mini-table” mappings and permutations within the algorithm’s internals. The brute-force attack for each of these ciphers is to cycle through all the keys, applying the decryption algorithm with each key. Observe that with a key length of <span data-gap="816-8">[…]</span>, there are <span data-gap="816-9">[…]</span> possible keys. NIST \[NIST 2001\] estimates that a machine that could crack <span data-gap="816-10">[…]</span> DES in one second (that is, try all <span data-gap="816-11">[…]</span> keys in one second) would take approximately <span data-gap="816-12">[…]</span> years to crack a <span data-gap="816-13">[…]</span> AES key.

<a id="b32"></a>

### 密码分组链接

<a id="b33"></a>

In computer networking applications, we typically need to encrypt long messages or long streams of data. If we apply a block cipher as described by simply chopping up the message into <span data-gap="816-14">[…]</span> blocks and independently encrypting each block, a subtle but important problem occurs. To see this, observe that two or more of the cleartext blocks can be identical. For example, the cleartext in two or more blocks could be “<span data-gap="817-1">[…]</span>”. For these identical blocks, a block cipher would, of course, produce the same ciphertext. An attacker could potentially guess the cleartext when it sees identical ciphertext blocks and may even be able to decrypt the entire message by identifying identical ciphtertext blocks and using knowledge about the underlying protocol structure \[Kaufman 2002\].

<a id="b34"></a>

为了解决这个问题，可以在密文中引入一些随机性，使相同的明文块产生不同的密文块。为了说明这一思路，用 <span data-gap="817-2">[…]</span> 表示第 <span data-gap="817-3">[…]</span> 个明文块，<span data-gap="817-4">[…]</span> 表示第 <span data-gap="817-5">[…]</span> 个密文块，<span data-gap="817-6">[…]</span> 表示两个比特串 <span data-gap="817-7">[…]</span> 和 <span data-gap="817-8">[…]</span> 的异或（XOR）。（回想一下，<span data-gap="817-9">[…]</span> 和 <span data-gap="817-10">[…]</span>，两个比特串的异或是逐比特进行的。例如，<span data-gap="817-11">[…]</span>。）另外，用 <span data-gap="817-13">[…]</span> 表示使用密钥 <span data-gap="817-12">[…]</span> 的分组密码加密算法。基本思路如下。发送方为第 <span data-gap="817-16">[…]</span> 个块生成一个 <span data-gap="817-14">[…]</span> 的随机数 <span data-gap="817-15">[…]</span>，并计算 <span data-gap="817-17">[…]</span>。注意，每个块都要选取一个新的 <span data-gap="817-18">[…]</span> 随机数。接着，发送方依次发送 <span data-gap="817-19">[…]</span>、<span data-gap="817-20">[…]</span> <span data-gap="817-21">[…]</span>、<span data-gap="817-22">[…]</span>、<span data-gap="817-23">[…]</span>、<span data-gap="817-24">[…]</span> 等。由于接收方收到了 <span data-gap="817-25">[…]</span> 和 <span data-gap="817-26">[…]</span>，因此可以通过计算 <span data-gap="817-27">[…]</span> 来恢复每一个明文块。值得注意的是，尽管 <span data-gap="817-28">[…]</span> 以明文传送，因而可能被 Trudy 嗅探到，但由于她不知道密钥 <span data-gap="817-30">[…]</span>，仍无法得到明文 <span data-gap="817-29">[…]</span>。还要注意，即便两个明文块 <span data-gap="817-31">[…]</span> 和 <span data-gap="817-32">[…]</span> 相同，相应的密文块 <span data-gap="817-33">[…]</span> 和 <span data-gap="817-34">[…]</span> 也会不同（只要随机数 <span data-gap="817-35">[…]</span> 和 <span data-gap="817-36">[…]</span> 不同，而二者不同的概率非常高）。

<a id="b35"></a>

As an example, consider the <span data-gap="817-37">[…]</span> block cipher in [Table 8.1](net-8-2.md#b23). Suppose the plaintext is <span data-gap="817-38">[…]</span>. If Alice encrypts this directly, without including the randomness, the resulting ciphertext becomes <span data-gap="817-39">[…]</span>. If Trudy sniffs this ciphertext, because each of the three cipher blocks is the same, she can correctly surmise that each of the three plaintext blocks are the same. Now suppose instead Alice generates the random blocks <span data-gap="817-40">[…]</span>, <span data-gap="817-41">[…]</span>, and <span data-gap="817-42">[…]</span> and uses the above technique to generate the ciphertext <span data-gap="817-43">[…]</span>, <span data-gap="817-44">[…]</span>, and <span data-gap="817-45">[…]</span>. Note that the three ciphertext blocks are different even though the plaintext blocks are the same. Alice then sends <span data-gap="818-1">[…]</span>, <span data-gap="818-2">[…]</span>, <span data-gap="818-3">[…]</span> and <span data-gap="818-4">[…]</span>. You should verify that Bob <span data-gap="818-5">[…]</span>

<a id="b36"></a>

细心的读者会注意到，引入随机性解决了一个问题，却又带来另一个问题：Alice 必须传输的比特数是原来的两倍。事实上，现在每发送一个密文比特，她就必须再发送一个随机比特，使所需的带宽翻了一番。为了两全其美，分组密码通常采用一种称为密码块链接（CBC）的技术。其基本思想是，仅在发送最初的报文时随同发送一个随机值，随后让发送方和接收方用计算得到的密文块代替后续的随机数。具体来说，CBC 的工作过程如下：

<a id="b37"></a>

<strong>1.</strong> 在加密报文（或数据流）之前，发送方生成一个随机的 <span style="border-bottom:1px dotted currentColor" data-gap="818-6">k 比特</span> 串，称为初始化向量（IV）。用 $c(0)$ 表示这个初始化向量。发送方以明文形式将 IV 发送给接收方。

<a id="b38"></a>

<strong>2.</strong> 对于第一个块，发送方计算 $m(1)\oplus c(0)$，即计算第一个明文块与 IV 的异或。随后，发送方将结果输入分组密码算法，得到相应的密文块，即 $c(1)=K_S(m(1)\oplus c(0))$。发送方将加密后的块 $c(1)$ 发送给接收方。

<a id="b39"></a>

<strong>3.</strong> 对于第 $i$ 个块，发送方根据 $c(i)=K_S(m(i)\oplus c(i-1))$ 生成第 <em>i</em> 个密文块。

<a id="b40"></a>

现在来看看这种方法会产生哪些结果。首先，接收方仍能恢复原始报文。实际上，接收方收到 <em>c</em>（<em>i</em>）时，用 <span data-gap="818-13">[…]</span> 对它解密得到 <span data-gap="818-14">[…]</span>。由于接收方还知道 <span data-gap="818-15">[…]</span>，因而可以由 <span data-gap="818-16">[…]</span> 得到明文块。其次，即使两个明文块完全相同，相应的密文块也几乎总是不同的。第三，虽然发送方以明文形式发送 IV，但由于入侵者不知道秘密密钥 <span data-gap="818-17">[…]</span>，仍无法解密这些密文块。最后，发送方只需额外发送一个块（IV），因此 <span data-gap="819-1">[…]</span> 的增加量微乎其微

<a id="b41"></a>

举例来说，现在我们来确定 [表 8.1](net-8-2.md#b23) 中的 <span style="border-bottom:1px dotted currentColor" data-gap="819-2">3 比特</span> 分组密码在明文为 <span style="border-bottom:1px dotted currentColor" data-gap="819-3">010010010</span> 且 $\mathrm{IV}=c(0)=001$ 时所产生的密文。发送方先用 IV 计算 $c(1)=K_S(m(1)\oplus c(0))=100$，随后计算 $c(2)=K_S(m(2)\oplus c(1))=K_S(010\oplus 100)=000$ 和 $c(3)=K_S(m(3)\oplus c(2))=K_S(010\oplus 000)=101$。读者应当验证，接收方知道 IV 和 $K_S$ 后就能恢复原始明文。

<a id="b42"></a>

CBC 对安全网络协议的设计有一个重要影响：我们需要在协议中提供一种机制，将 IV 从发送方传递给接收方。本章稍后将介绍几种协议是如何做到这一点的。

<a id="b43"></a>

## 8.2.2 公钥密码学

<a id="b44"></a>

在两千多年的时间里（从恺撒密码时代直到 20 世纪 70 年代），加密通信一直要求通信双方共享一个秘密，即用于加密和解密的对称密钥。这种方法的一个困难在于，双方必须设法就共享密钥达成一致，而达成一致这一过程本身就需要安全通信。双方或许可以先见面，当面商定密钥（例如，恺撒手下的两名百夫长可以在罗马浴场会面），此后再进行加密通信。然而，在网络世界中，通信双方可能从未见过面，甚至可能从未通过网络之外的方式交谈过。

<a id="b45"></a>

双方能否在事先没有共享秘密密钥的情况下进行加密通信呢？1976 年，Diffie 和 Hellman \[Diffie 1976\] 展示了一种恰好能做到这一点的算法（如今称为 Diffie-Hellman 密钥交换）。这种全然不同而又精妙优雅的安全通信方法促成了当今公开密钥密码系统的发展。我们很快就会看到，公开密钥密码系统还具有若干绝妙的性质，使其不仅可用于加密，还可用于身份鉴别和数字签名。有趣的是，后来人们发现，早在 20 世纪 70 年代初，英国通信电子安全组的研究人员就已在一系列秘密报告中独立提出了与 \[Diffie 1976\] 和 \[RSA 1978\] 类似的思想 \[Ellis 1987\]。伟大的思想常常会在许多地方独立涌现。幸运的是，公开密钥技术不仅在秘密研究中取得了进展，在公众视野中也同样如此。

<a id="b46"></a>

公开密钥密码技术的使用在概念上相当简单。假设 Alice 想和 Bob 通信。如 [图 8.6](net-8-2.md#b48) 所示，在对称密钥系统中，Bob 和 Alice 共享一个秘密密钥，而这里，Bob（Alice 所发报文的接收方）拥有两个密钥：一个是全世界任何人（包括入侵者 Trudy）都能获得的公钥，另一个是只有 Bob 自己知道的私钥。我们将分别用 <span data-gap="820-1">[…]</span> 和 <span data-gap="820-2">[…]</span> 表示 Bob 的公钥和私钥。为了与 Bob 通信，Alice 先获取 Bob 的公钥。随后，Alice 用 Bob 的公钥和一种已知的（例如，标准化的）加密算法对她要发给 Bob 的报文 <span data-gap="820-3">[…]</span> 加密，即计算 <span data-gap="820-4">[…]</span>。Bob 收到 Alice 的加密报文后，用自己的私钥和一种已知的（例如，标准化的）解密算法解密该报文，即计算 <span data-gap="820-5">[…]</span>。我们将在下文看到，有些加密和解密算法以及选取公钥和私钥的方法能使 <span data-gap="820-6">[…]</span> 成立。也就是说，先将 Bob 的公钥 <span data-gap="820-7">[…]</span> 作用于报文 <em>m</em>（得到 <span data-gap="820-8">[…]</span>），随后将 Bob 的私钥 <span data-gap="820-9">[…]</span> 作用于 <em>m</em> 的加密形式（即计算 <span data-gap="820-10">[…]</span>），就能重新得到 <span data-gap="820-11">[…]</span>。这是一个了不起的结果！ 这样，Alice 就能利用 Bob 公开的密钥向他发送秘密报文，双方都不需要分发任何秘密密钥！我们很快将看到，交换公钥和私钥的使用顺序也能得到同样令人惊叹的结果，即 <span data-gap="820-12">[…]</span>。

<a id="b48"></a>

![图 8.6 · 公钥密码学 — Alice、Bob、明文报文、密文、Bob 的加密公钥和解密私钥。](../../assets/net/drawings/fig-8-6-zh.svg)

<a id="b47"></a>

[图 8.6](net-8-2.md#b48)： 公钥密码学

<a id="b49"></a>

尽管公开密钥密码技术很有吸引力，但人们立刻就会想到一个问题。由于 Bob 的加密密钥是公开的，任何人都可以给 Bob 发送加密报文，包括 Alice 或冒充 Alice 的人。在双方共享一个秘密密钥的情况下，发送方知道秘密密钥这一事实，就已向接收方隐含地表明了发送方的身份。然而，在公开密钥密码系统中，情况就不再如此，因为任何人都可以使用 Bob 公开的密钥给他发送加密报文。为了将发送方与报文绑定起来，需要使用数字签名。我们将在 [第 8.3 节](net-8-3.md) 中研究这一话题。

<a id="b50"></a>

### RSA 密码体制

<a id="b51"></a>

虽然能解决这些问题的算法可能有很多，但 RSA 算法（以其发明者 Ron Rivest、Adi Shamir 和 Leonard Adleman 的姓氏首字母命名）几乎已成为公开密钥密码技术的代名词。让我们先看看 RSA 如何工作，再考察它为什么能起作用。

<a id="b52"></a>

RSA 大量使用以 <span data-gap="821-1">[…]</span> 为模的算术运算。因此，我们先简要复习一下模运算。回想一下，<span data-gap="821-2">[…]</span> mod <span data-gap="821-3">[…]</span> 就是 <span data-gap="821-4">[…]</span> 除以 <span data-gap="821-5">[…]</span> 所得的余数。例如，<span data-gap="821-6">[…]</span> mod <span data-gap="821-7">[…]</span>。在模运算中，加法、乘法和乘方都照常进行，只是每次运算的结果都要替换为该结果除以 <span data-gap="821-8">[…]</span> 所得的整数余数。利用以下几个方便的性质，可以简化模加法和模乘法：

<a id="b53"></a>

<span data-gap="822-22">[…]</span>

<a id="b54"></a>

由第三个性质可得 <span data-gap="822-1">[…]</span> mod <span data-gap="822-2">[…]</span> mod <span data-gap="822-3">[…]</span>。我们很快就会发现这个恒等式非常有用。

<a id="b55"></a>

现在假设 Alice 想向 Bob 发送一条用 RSA 加密的报文，如 [图 8.6](net-8-2.md#b48) 所示。在讨论 RSA 时，要始终记住，报文无非是一串比特，而每个比特串都可以用一个整数（连同比特串的长度）唯一地表示。例如，假设一条报文是比特串 <span data-gap="822-4">[…]</span>，就可以用十进制整数 <span data-gap="822-5">[…]</span> 来表示这条报文。因此，使用 RSA 对报文加密，等价于对唯一表示该报文的整数加密。

<a id="b56"></a>

RSA 有两个相互关联的组成部分：

<a id="b57"></a>

- 公钥和私钥的选取

<a id="b58"></a>

- 加密和解密算法

<a id="b59"></a>

为了生成 RSA 公钥和私钥，Bob 执行以下步骤：

<a id="b60"></a>

<strong>1.</strong> Choose two large prime numbers, <span data-gap="822-6">[…]</span> and <span data-gap="822-7">[…]</span>. How large should <span data-gap="822-8">[…]</span> and <span data-gap="822-9">[…]</span> be? The larger the values, the more difficult it is to break RSA, but the longer it takes to perform the encoding and decoding. RSA Laboratories recommends that the product of <span data-gap="822-10">[…]</span> and <span data-gap="822-11">[…]</span> be on the order of <span data-gap="822-12">[…]</span>. For a discussion of how to find large prime numbers, see \[Prime 2025\].

<a id="b61"></a>

<strong>2.</strong> 计算 <span data-gap="822-13">[…]</span> 和 <span data-gap="822-14">[…]</span>。

<a id="b62"></a>

<strong>3.</strong> 选择一个小于 <span data-gap="822-16">[…]</span> 的数 <span data-gap="822-15">[…]</span>，使它与 <span data-gap="822-18">[…]</span> 除 <span data-gap="822-17">[…]</span> 以外没有其他公因数。（这时称 <span data-gap="822-19">[…]</span> 和 <span data-gap="822-20">[…]</span> 互素。）采用字母 <span data-gap="822-21">[…]</span> 是因为该值将用于加密（encryption）。

<a id="b63"></a>

<strong>4.</strong> 找出一个数 <span data-gap="823-1">[…]</span>，使得 <span data-gap="823-2">[…]</span> 恰好能被 <span data-gap="823-3">[…]</span> 整除（即没有余数）。采用字母 <span data-gap="823-4">[…]</span> 是因为该值将用于解密（decryption）。换句话说，给定 <span data-gap="823-5">[…]</span>，我们选择 <span data-gap="823-6">[…]</span> 使得

<a id="b64"></a>

<span data-gap="823-25">[…]</span>

<a id="b65"></a>

<strong>5.</strong> Bob 向全世界公布的公钥 <span data-gap="823-7">[…]</span> 是数对（<span data-gap="823-8">[…]</span>，<span data-gap="823-9">[…]</span>），他的私钥 <span data-gap="823-10">[…]</span> 是数对（<span data-gap="823-11">[…]</span>，<span data-gap="823-12">[…]</span>）。

<a id="b66"></a>

Alice 的加密过程和 Bob 的解密过程如下。

<a id="b67"></a>

- 假设 Alice 想向 Bob 发送一个用整数 <span data-gap="823-13">[…]</span> 表示的比特模式（其中 <span data-gap="823-14">[…]</span>）。为了进行编码，Alice 先做幂运算 <span data-gap="823-15">[…]</span>，再计算 <span data-gap="823-16">[…]</span> 除以 <span data-gap="823-17">[…]</span> 所得的整数余数。换句话说，Alice 的明文报文 <span data-gap="823-19">[…]</span> 加密后的值 <span data-gap="823-18">[…]</span> 为

<a id="b68"></a>

<span data-gap="823-20">[…]</span>

<a id="b69"></a>

将与该密文 <span data-gap="823-21">[…]</span> 对应的比特模式发送给 Bob。

<a id="b70"></a>

- 为了解密收到的密文报文 <span data-gap="823-22">[…]</span>，Bob 计算

<a id="b71"></a>

<span data-gap="823-23">[…]</span>

<a id="b72"></a>

这需要用到他的私钥 <span data-gap="823-24">[…]</span>。

<a id="b73"></a>

来看一个简单的 RSA 例子。假设 Bob 选择 <span data-gap="824-1">[…]</span> 和 <span data-gap="824-2">[…]</span>。（必须承认，这些值太小，远不能保证安全。）于是 <span data-gap="824-3">[…]</span> 且 <span data-gap="824-4">[…]</span>。Bob 选择 <span data-gap="824-5">[…]</span>，因为 <span data-gap="824-6">[…]</span> 和 <span data-gap="824-7">[…]</span> 互素。最后，Bob 选择 <span data-gap="824-8">[…]</span>，因为 <span data-gap="824-9">[…]</span>（即 <span data-gap="824-10">[…]</span>）能被 <span data-gap="824-11">[…]</span> 整除。Bob 公开 <span data-gap="824-12">[…]</span> 和 <span data-gap="824-13">[…]</span> 这两个值，并对 <span data-gap="824-14">[…]</span> 的值保密。假设 Alice 看到了这两个公开值，现在想把字母 <span data-gap="824-15">[…]</span>、<span data-gap="824-16">[…]</span>、<span data-gap="824-17">[…]</span> 和 <span data-gap="824-18">[…]</span> 发送给 Bob。Alice 和 Bob 把每个字母看作 <span data-gap="824-19">[…]</span> 和 <span data-gap="824-20">[…]</span> 之间的一个数（其中 <span data-gap="824-21">[…]</span> 为 <span data-gap="824-22">[…]</span>，<span data-gap="824-23">[…]</span> 为 <span data-gap="824-24">[…]</span>），分别执行[表 8.2](net-8-2.md#b74) 和[表 8.3](net-8-2.md#b76) 所示的加密和解密操作。注意，在这个例子中，我们把 4 个字母中的每一个都看作一条单独的报文。更贴近实际的做法是，把这 4 个字母转换为各自的 <span data-gap="824-25">[…]</span> ASCII 表示，再对所得 <span data-gap="824-26">[…]</span> 比特模式对应的整数进行加密。（这样一个贴近实际的例子会产生很长的数，长到没法印在教材里！）

<a id="b74"></a>

表 8.2： Alice 的 RSA 加密，e = 5，n = 35

<a id="b75"></a>

| 明文字母 | <em>m</em> 的数值表示 | <span data-gap="824-27">[…]</span> | 密文 <span data-gap="824-28">[…]</span> mod <em>n</em> |
| --- | --- | --- | --- |
| <span data-gap="824-29">[…]</span> | <span data-gap="824-30">[…]</span> | <span data-gap="824-31">[…]</span> | <span data-gap="824-32">[…]</span> |
| <span data-gap="824-33">[…]</span> | <span data-gap="824-34">[…]</span> | <span data-gap="824-35">[…]</span> | <span data-gap="824-36">[…]</span> |
| <span data-gap="824-37">[…]</span> | <span data-gap="824-38">[…]</span> | <span data-gap="824-39">[…]</span> | <span data-gap="824-40">[…]</span> |
| <span data-gap="824-41">[…]</span> | <span data-gap="824-42">[…]</span> | <span data-gap="824-43">[…]</span> | <span data-gap="824-44">[…]</span> |

<a id="b76"></a>

表 8.3： Bob 的 RSA 解密，d = 29，n = 35

<a id="b77"></a>

| 密文 | <span data-gap="824-45">[…]</span> | <span data-gap="824-46">[…]</span> mod <span data-gap="824-47">[…]</span> | 明文字母 |
| --- | --- | --- | --- |
| <span data-gap="824-48">[…]</span> | <span data-gap="824-49">[…]</span> | <span data-gap="824-50">[…]</span> | <span data-gap="824-51">[…]</span> |
| <span data-gap="824-52">[…]</span> | <span data-gap="824-53">[…]</span> | <span data-gap="824-54">[…]</span> | <span data-gap="824-55">[…]</span> |
| <span data-gap="824-56">[…]</span> | <span data-gap="824-57">[…]</span> | <span data-gap="824-58">[…]</span> | <span data-gap="824-59">[…]</span> |

<a id="b78"></a>

既然[表 8.2](net-8-2.md#b74) 和[表 8.3](net-8-2.md#b76) 的“玩具”例子就已经产生了一些极大的数，而且我们在前面看到，<span data-gap="825-1">[…]</span> 和 <span data-gap="825-2">[…]</span> 的长度都应该达到几百比特，那么，关于 RSA 的几个实际问题便浮现在脑海中。如何选取大素数？随后如何选取 <span data-gap="825-3">[…]</span> 和 <span data-gap="825-4">[…]</span>？如何对大数做幂运算？这些重要问题的讨论超出了本书的范围，详情参见 \[Kaufman 2002\] 及其所列的参考文献。

<a id="b79"></a>

### 会话密钥

<a id="b80"></a>

这里要指出，RSA 所需的幂运算相当耗时。因此，实践中常将 RSA 与对称密钥密码技术结合使用。例如，如果 Alice 想给 Bob 发送大量加密数据，她可以这样做。首先，Alice 选择一个用于对数据本身进行编码的密钥，这个密钥称为会话密钥，记为 <span data-gap="825-5">[…]</span>。Alice 必须将会话密钥告知 Bob，因为它是双方使用对称密钥密码（如 DES 或 AES）时所需的共享对称密钥。Alice 用 Bob 的公钥加密会话密钥，即计算 <span data-gap="825-6">[…]</span> mod <span data-gap="825-7">[…]</span>。Bob 收到经过 RSA 加密的会话密钥 <span data-gap="825-8">[…]</span>，对它解密，得到会话密钥 <span data-gap="825-9">[…]</span>。现在，Bob 就知道 Alice 在加密传输数据时将使用的会话密钥了。

<a id="b81"></a>

### RSA 为什么能正常工作？

<a id="b82"></a>

RSA 的加密和解密看起来颇为神奇。为什么先应用加密算法，再应用解密算法，就能恢复原来的报文呢？为了理解 RSA 的工作原理，我们再次记 <span data-gap="825-10">[…]</span>，其中 <span data-gap="825-11">[…]</span> 和 <span data-gap="825-12">[…]</span> 是 RSA 算法使用的两个大素数。

<a id="b83"></a>

回想一下，在 RSA 加密中，对报文 <span data-gap="826-1">[…]</span>（由一个整数唯一表示）进行模 <em>n</em> 的幂运算，指数为 <span data-gap="826-2">[…]</span>，即

<a id="b84"></a>

<span data-gap="826-3">[…]</span>

<a id="b85"></a>

解密时，仍然使用模 <em>n</em> 运算，求这个值的 <span data-gap="826-4">[…]</span> 次幂。因此，先加密再解密的结果为 <span data-gap="826-5">[…]</span> mod <span data-gap="826-6">[…]</span>。现在来看看关于这个量我们能得出什么结论。前面提到过，模运算有一个重要性质，即对任意的 <span data-gap="826-9">[…]</span> 和 <span data-gap="826-10">[…]</span>，都有 <span data-gap="826-7">[…]</span> mod <span data-gap="826-8">[…]</span> mod <em>n</em>。因此，在这一性质中代入 <span data-gap="826-11">[…]</span>，得到

<a id="b86"></a>

<span data-gap="826-12">[…]</span>

<a id="b87"></a>

因此，只需再证明 <span data-gap="826-13">[…]</span> mod <span data-gap="826-14">[…]</span>。尽管我们正试图揭开 RSA 工作原理的神秘面纱，但要证明这一点，还得借助数论中一个相当神奇的结论。具体来说，我们需要的结论是，如果 <span data-gap="826-15">[…]</span> 和 <span data-gap="826-16">[…]</span> 是素数，且 <span data-gap="826-17">[…]</span>、<span data-gap="826-18">[…]</span>，那么 <span data-gap="826-19">[…]</span> mod <span data-gap="826-20">[…]</span> 与 <span data-gap="826-21">[…]</span> mod <span data-gap="826-22">[…]</span> 相同 \[Kaufman 2002\]。取 <span data-gap="826-23">[…]</span> 和 <span data-gap="826-24">[…]</span>，应用这一结论可得

<a id="b88"></a>

<span data-gap="826-25">[…]</span>

<a id="b89"></a>

不过别忘了，我们选择的 <span data-gap="826-26">[…]</span> 和 <span data-gap="826-27">[…]</span> 满足 <span data-gap="826-28">[…]</span> mod <span data-gap="826-29">[…]</span>。由此得到

<a id="b90"></a>

<span data-gap="826-30">[…]</span>

<a id="b91"></a>

这正是我们想要的结果！先求 <em>e</em> 次幂（即加密），再求 <em>d</em> 次幂（即解密），就得到了原来的值 <span data-gap="827-1">[…]</span>。更妙的是，如果先求 <span data-gap="827-2">[…]</span> 次幂，再求 <span data-gap="827-3">[…]</span> 次幂，也就是把加密和解密的顺序颠倒过来，先做解密运算再做加密运算，同样能得到原来的值 <span data-gap="827-4">[…]</span>。这个奇妙的结果可以直接由模运算得出。

<a id="b92"></a>

<span data-gap="827-5">[…]</span>

<a id="b93"></a>

More recently, Elliptic Curve Cryptography (ECC) has emerged as an alternative to RSA for use in public key cryptography. The advantages of each of are discussed in \[Gupta 2002; VMware 2025\]. The security of RSA relies on the fact that there are no known algorithms for quickly factoring a number, in this case the public value <span data-gap="827-6">[…]</span>, into the primes <span data-gap="827-7">[…]</span> and <span data-gap="827-8">[…]</span>. If one knew <span data-gap="827-9">[…]</span> and <span data-gap="827-10">[…]</span>, then given the public value <span data-gap="827-11">[…]</span>, one could easily compute the secret key, <span data-gap="827-12">[…]</span>. On the other hand, it is not known whether or not there <em>exist</em> fast algorithms for factoring a number, and in this sense, the security of RSA is not guaranteed. The security of ECC relies on the difficulty of solving a similarly hard problem. With recent advances in quantum computing, and published fast factoring algorithms for quantum computers, there are concerns that RSA may not be secure forever \[MIT TR 2019; RSA 2024\]. Although the practical realization of these algorithms still appears to be far in the future, concerns about modern cryptography in a post-quantum world have been serious enough that the US National Institute of Standards and Technology has solicited, evaluated, and the proposed three draft standards for quantum-resistant public-key cryptographic algorithms \[NIST 2025\].

<a id="b94"></a>

### 用公钥密码协商共享密钥

<a id="b95"></a>

在接下来的几节中，我们将看到，公钥密码技术既可以提供加密服务，也可以提供报文完整性、数字签名和认证服务。对于两个从未交互过、因而无法事先选定任何共享秘密的通信实体，还可以使用公钥密码技术为它们导出一个对称密钥，即一个共享秘密。如果客户和服务器希望用共享对称密钥对双方的交互进行加密，这项功能在客户-服务器应用中就很有用。

<a id="b96"></a>

实现这一目标的方法称为迪菲–赫尔曼（DH）密钥协商协议，得名于它的发明者 Whitfield Diffie 和 Martin Hellman。我们将在[第 8.6 节](net-8-6.md)中看到，DH 是传输层安全（TLS）协议的核心组成部分，TLS 用于保护因特网传输层通信的安全。

<a id="b97"></a>

DH 协议使用一个大素数 <span data-gap="828-1">[…]</span> 和另一个小于 <span data-gap="828-3">[…]</span> 的大数 <span data-gap="828-2">[…]</span>。由 Bob 或 Alice 选择 <span data-gap="828-4">[…]</span> 和 <span data-gap="828-5">[…]</span>，并将 <span data-gap="828-6">[…]</span> 和 <span data-gap="828-7">[…]</span> 的值公开，使双方都知道这些值（当然，任何攻击者也都会知道！）。然后，Alice 和 Bob 各自独立地选择私有值，分别记为 SA 和 SB。建议 <span data-gap="828-8">[…]</span>、SA 和 SB 的长度至少为 <span data-gap="828-9">[…]</span>。Alice 先求 <span data-gap="828-11">[…]</span> 的 SA 次幂，再对 <span data-gap="828-12">[…]</span> 取模，算出她的公钥 <span data-gap="828-10">[…]</span>

<a id="b98"></a>

<span data-gap="828-13">[…]</span>

<a id="b99"></a>

Bob 以类似的方式计算他自己的公钥 <span data-gap="828-14">[…]</span>

<a id="b100"></a>

<span data-gap="828-15">[…]</span>

<a id="b101"></a>

The security of DH depends on the fact that given <span data-gap="828-16">[…]</span>, <span data-gap="828-17">[…]</span> and <span data-gap="828-18">[…]</span>, it is extremely hard to determine the value of <em>SA</em> in the equation above (similarly for determining <em>SB</em>). Indeed, it is just as hard to determine the values of <em>SA</em> and <em>SB</em> as it is to factor the public value <span data-gap="828-19">[…]</span> in RSA, into the RSA primes <span data-gap="828-20">[…]</span> and <span data-gap="828-21">[…]</span>.

<a id="b102"></a>

现在我们来看看，Alice 和 Bob 如何在从未显式交换共享秘密的情况下，算出同一个共享秘密。Alice 取 Bob 人人皆知的公钥 <span data-gap="829-1">[…]</span>，求出它以自己的秘密密钥 SA 为指数的幂，再对 <span data-gap="829-2">[…]</span> 取模，算出共享秘密

<a id="b103"></a>

<span data-gap="829-3">[…]</span>

<a id="b104"></a>

类似地，Bob 计算

<a id="b105"></a>

<span data-gap="829-4">[…]</span>

<a id="b106"></a>

现在来验证 Bob 和 Alice 算出的共享秘密确实相同。这里我们只需略懂模运算即可。Alice 算出的共享密钥为 <span data-gap="829-5">[…]</span> mod <span data-gap="829-6">[…]</span>，这里用到了 <span data-gap="829-7">[…]</span> 的定义。根据模运算规则，<span data-gap="829-8">[…]</span>。类似地，Bob 算出的共享密钥为 <span data-gap="829-9">[…]</span>，恰好与 Alice 算出的共享密钥相同！
