# 8.2 Principles of Cryptography

原版第 809–829 页 · [中文](../zh/net-8-2.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-8-2.html)

参校 · 中文第 8 版第 419 页 · 8.2 密码学原理

<a id="b0"></a>

Although cryptography has a long history dating back at least as far as Julius Caesar, modern cryptographic techniques, including many of those used in the Internet, are based on advances made in the past 30 years. Kahn’s book, <em>The Codebreakers</em> \[Kahn 1967\], and Singh’s book, <em>The Code Book: The Science of Secrecy from Ancient Egypt to Quantum Cryptography</em> \[Singh 1999\], provide a fascinating look at the long history of cryptography. A complete discussion of cryptography itself requires a complete book \[Kaufman 2002; Ferguson 2010; Bishop 2018\] and so we only touch on the essential aspects of cryptography, particularly as they are practiced on the Internet. We also note that while our focus in this section will be on the use of cryptography for confidentiality, we’ll see shortly that cryptographic techniques are inextricably woven into authentication, message integrity, nonrepudiation, and more.

<a id="b1"></a>

Cryptographic techniques allow a sender to disguise data so that an intruder can gain no information from the intercepted data. The receiver, of course, must be able to recover the original data from the disguised data. [Figure 8.2](net-8-2.md#b3) illustrates some of the important terminology.

<a id="b3"></a>

![Figure 8.2 · Cryptographic components — Plaintext, keys, encryption and decryption at Alice and Bob, ciphertext on the channel and Trudy.](../../assets/net/drawings/fig-8-2-en.svg)

<a id="b2"></a>

[Figure 8.2](net-8-2.md#b3): Cryptographic components

<a id="b4"></a>

Suppose now that Alice wants to send a message to Bob. Alice’s message in its original form (e.g., “`Bob, I love you. Alice`”) is known as <strong>plaintext</strong>, or <strong>cleartext</strong>. Alice encrypts her plaintext message using an <strong>encryption algorithm</strong> so that the encrypted message, known as <strong>ciphertext</strong>, looks unintelligible to any intruder. Interestingly, in many modern cryptographic systems, including those used in the Internet, the encryption technique itself is <em>known</em>—published, standardized, and available to everyone (e.g., \[RFC 1321; RFC 3447; RFC 2420; NIST 2001, 2025), even a potential intruder! Clearly, if everyone knows the method for encoding data, then there must be some secret information that prevents an intruder from decrypting the transmitted data. This is where keys come in.

<a id="b5"></a>

In [Figure 8.2](net-8-2.md#b3), Alice provides a <strong>key</strong>, $K_A$, a string of numbers or characters, as input to the encryption algorithm. The encryption algorithm takes the key and the plaintext message, $m$, as input and produces ciphertext as output. The notation $K_A(m)$ refers to the ciphertext form (encrypted using the key $K_A$) of the plaintext message, $m$. The actual encryption algorithm that uses key $K_A$ will be evident from the context. Similarly, Bob will provide a key, $K_B$, to the <strong>decryption algorithm</strong> that takes the ciphertext and Bob’s key as input and produces the original plaintext as output. That is, if Bob receives an encrypted message $K_A(m)$, he decrypts it by computing $K_B(K_A(m))=m$. In <strong>symmetric key systems</strong>, Alice’s and Bob’s keys are identical and are secret. In <strong>public key systems</strong>, a pair of keys is used. One of the keys is known to both Bob and Alice (indeed, it is known to the whole world). The other key is known only by either Bob or Alice (but not both). In the following two subsections, we consider symmetric key and public key systems in more detail.

<a id="b6"></a>

## 8.2.1 Symmetric Key Cryptography

<a id="b7"></a>

All cryptographic algorithms involve substituting one thing for another, for example, taking a piece of plaintext and then computing and substituting the appropriate ciphertext to create the encrypted message. Before studying a modern key-based cryptographic system, let us first get our feet wet by studying a very old, very simple symmetric key algorithm attributed to Julius Caesar, known as the <strong>Caesar cipher</strong> (a cipher is a method for encrypting data).

<a id="b8"></a>

For English text, the Caesar cipher would work by taking each letter in the plaintext message and substituting the letter that is <span data-gap="811-1">[…]</span> letters later (allowing wraparound; that is, having the letter <span data-gap="811-2">[…]</span> followed by the letter <span data-gap="811-3">[…]</span>) in the alphabet. For example, if <span data-gap="811-4">[…]</span>, then the letter <em>a</em> in plaintext becomes <em>d</em> in ciphertext; <span data-gap="811-5">[…]</span> in plaintext becomes <em>e</em> in ciphertext, and so on. Here, the value of <em>k</em> serves as the key. As an example, the plaintext message “`bob, i love you. Alice`” becomes “`ere, l oryh brx. dolfh`” in ciphertext. While the ciphertext does indeed look like gibberish, it wouldn’t take long to break the code if you knew that the Caesar cipher was being used, as there are only <span data-gap="811-6">[…]</span> possible key values.

<a id="b9"></a>

An improvement on the Caesar cipher is the <strong>monoalphabetic cipher</strong>, which also substitutes one letter of the alphabet with another letter of the alphabet. However, rather than substituting according to a regular pattern (e.g., substitution with an offset of $k$ for all letters), any letter can be substituted for any other letter, as long as each letter has a unique substitute letter, and vice versa. The substitution rule in [Figure 8.3](net-8-2.md#b11) shows one possible rule for encoding plaintext.

<a id="b11"></a>

| Plaintext letter: | `a` | `b` | `c` | `d` | `e` | `f` | `g` | `h` | `i` | `j` | `k` | `l` | `m` | `n` | `o` | `p` | `q` | `r` | `s` | `t` | `u` | `v` | `w` | `x` | `y` | `z` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ciphertext letter: | `m` | `n` | `b` | `v` | `c` | `x` | `z` | `a` | `s` | `d` | `f` | `g` | `h` | `j` | `k` | `l` | `p` | `o` | `i` | `u` | `y` | `t` | `r` | `e` | `w` | `q` |

<a id="b10"></a>

[Figure 8.3](net-8-2.md#b11): A monoalphabetic cipher

<a id="b12"></a>

The plaintext message “`bob, i love you. Alice`” becomes “`nkn, s gktc wky. Mgsbc`.” Thus, as in the case of the Caesar cipher, this looks like gibberish. A monoalphabetic cipher would also appear to be better than the Caesar cipher in that there are <span data-gap="811-8">[…]</span>! (on the order of <span data-gap="811-9">[…]</span>) possible pairings of letters rather than <span data-gap="811-10">[…]</span> possible pairings. A brute-force approach of trying all <span data-gap="811-11">[…]</span> possible pairings would require far too much work to be a feasible way of breaking the encryption algorithm and decoding the message. However, by statistical analysis of the plaintext language, for example, knowing that the letters <em>e</em> and <em>t</em> are the most frequently occurring letters in typical English text (accounting for <span data-gap="812-1">[…]</span> percent and <span data-gap="812-2">[…]</span> percent of letter occurrences), and knowing that particular two-and three-letter occurrences of letters appear quite often together (for example, “in,” “it,” “the,” “ion,” “ing,” and so forth) make it relatively easy to break this code. If the intruder has some knowledge about the possible contents of the message, then it is even easier to break the code. For example, if Trudy the intruder is Bob’s wife and suspects Bob of having an affair with Alice, then she might suspect that the names “bob” and “alice” appear in the text. If Trudy knew for certain that those two names appeared in the ciphertext and had a copy of the example ciphertext message above, then she could immediately determine seven of the <span data-gap="812-3">[…]</span> letter pairings, requiring <span data-gap="812-4">[…]</span> fewer possibilities to be checked by a brute-force method. Indeed, if Trudy suspected Bob of having an affair, she might well expect to find some other choice words in the message as well.

<a id="b13"></a>

When considering how easy it might be for Trudy to break Bob and Alice’s encryption scheme, one can distinguish three different scenarios, depending on what information the intruder has.

<a id="b14"></a>

- <em>Ciphertext-only attack</em>. In some cases, the intruder may have access only to the intercepted ciphertext, with no certain information about the contents of the plaintext message. We have seen how statistical analysis can help in a <strong>ciphertext-only attack</strong> on an encryption scheme.

<a id="b15"></a>

- <em>Known-plaintext attack</em>. We saw above that if Trudy somehow knew for sure that “bob” and “alice” appeared in the ciphertext message, then she could have determined the (plaintext, ciphertext) pairings for the letters <span data-gap="812-5">[…]</span><em>,</em> <span data-gap="812-6">[…]</span><em>,</em> <span data-gap="812-7">[…]</span><em>,</em> <span data-gap="812-8">[…]</span><em>,</em> <span data-gap="812-9">[…]</span><em>,</em> <span data-gap="812-10">[…]</span>, and <span data-gap="812-11">[…]</span>. Trudy might also have been fortunate enough to have recorded all of the ciphertext transmissions and then found Bob’s own decrypted version of one of the transmissions scribbled on a piece of paper. When an intruder knows some of the (plaintext, ciphertext) pairings, we refer to this as a <strong>known-plaintext attack</strong> on the encryption scheme.

<a id="b16"></a>

- <em>Chosen-plaintext attack</em>. In a <strong>chosen-plaintext attack</strong>, the intruder is able to choose the plaintext message and obtain its corresponding ciphertext form. For the simple encryption algorithms we’ve seen so far, if Trudy could get Alice to send the message, “`The quick brown fox jumps over the lazy dog`,” she could completely break the encryption scheme. We’ll see shortly that for more sophisticated encryption techniques, a chosen-plaintext attack does not necessarily mean that the encryption technique can be broken.

<a id="b17"></a>

Five hundred years ago, techniques improving on monoalphabetic encryption, known as <strong>polyalphabetic encryption</strong>, were invented. The idea behind polyalphabetic encryption is to use multiple monoalphabetic ciphers, with a specific monoalphabetic cipher to encode a letter in a specific position in the plaintext message. Thus, the same letter, appearing in different positions in the plaintext message, might be encoded differently. An example of a polyalphabetic encryption scheme is shown in [Figure 8.4](net-8-2.md#b19). It has two Caesar ciphers (with $k=5$ and $k=19$), shown as rows. We might choose to use these two Caesar ciphers, $C_1$ and $C_2$, in the repeating pattern $C_1$, $C_2$, $C_2$, $C_1,$ $C_2$. That is, the first letter of plaintext is to be encoded using $C_1$, the second and third using $C_2$, the fourth using $C_1$, and the fifth using $C_2$. The pattern then repeats, with the sixth letter being encoded using $C_1$, the seventh with $C_2$, and so on. The plaintext message “`bob, i love you`.” is thus encrypted “`ghu, n etox dhz`.” Note that the first <em>b</em> in the plaintext message is encrypted using $C_1$, while the second <em>b</em> is encrypted using $C_2$. In this example, the encryption and decryption “key” is the knowledge of the two Caesar keys $(k=5\ \text{and}\ k=19)$ and the pattern $C_1$, $C_2$, $C_2$, $C_1$, $C_2$.

<a id="b19"></a>

| Plaintext letter: | `a` | `b` | `c` | `d` | `e` | `f` | `g` | `h` | `i` | `j` | `k` | `l` | `m` | `n` | `o` | `p` | `q` | `r` | `s` | `t` | `u` | `v` | `w` | `x` | `y` | `z` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C<sub>1</sub>(<em>k</em> = 5): | `f` | `g` | `h` | `i` | `j` | `k` | `l` | `m` | `n` | `o` | `p` | `q` | `r` | `s` | `t` | `u` | `v` | `w` | `x` | `y` | `z` | `a` | `b` | `c` | `d` | `e` |
| C<sub>2</sub>(<em>k</em> = 19): | `t` | `u` | `v` | `w` | `x` | `y` | `z` | `a` | `b` | `c` | `d` | `e` | `f` | `g` | `h` | `i` | `j` | `k` | `l` | `m` | `n` | `o` | `p` | `q` | `r` | `s` |

<a id="b18"></a>

[Figure 8.4](net-8-2.md#b19): A polyalphabetic cipher using two Caesar ciphers

<a id="b20"></a>

### Block Ciphers

<a id="b21"></a>

Let us now move forward to modern times and examine how symmetric key encryption is done today. We focus on block ciphers, which are used in many secure Internet protocols, including PGP (for secure e-mail), TLS (for securing TCP connections), and IPsec (for securing the network-layer transport).

<a id="b22"></a>

In a block cipher, the message to be encrypted is processed in blocks of <span style="border-bottom:1px dotted currentColor" data-gap="814-1">k bits</span>. For example, if $k=64,$ then the message is broken into <span style="border-bottom:1px dotted currentColor" data-gap="814-3">64-bit</span> blocks, and each block is encrypted independently. To encode a block, the cipher uses a one-to-one mapping to map the <span style="border-bottom:1px dotted currentColor" data-gap="814-4">k-bit</span> block of cleartext to a <span style="border-bottom:1px dotted currentColor" data-gap="814-5">k-bit</span> block of ciphertext. Let’s look at an example. Suppose that $k=3$, so that the block cipher maps <span style="border-bottom:1px dotted currentColor" data-gap="814-7">3-bit</span> inputs (cleartext) to <span style="border-bottom:1px dotted currentColor" data-gap="814-8">3-bit</span> outputs (ciphertext). One possible mapping is given in [Table 8.1](net-8-2.md#b23). Notice that this is a one-to-one mapping; that is, there is a different output for each input. This block cipher breaks the message up into <span style="border-bottom:1px dotted currentColor" data-gap="814-9">3-bit</span> blocks and encrypts each block according to the above mapping. You should verify that the message <span style="border-bottom:1px dotted currentColor" data-gap="814-10">010110001111</span> gets encrypted into <span style="border-bottom:1px dotted currentColor" data-gap="814-11">101000111001</span>.

<a id="b23"></a>

Table 8.1: A specific 3-bit block cipher

<a id="b24"></a>

| input | output | input | output |
| --- | --- | --- | --- |
| <span style="border-bottom:1px dotted currentColor" data-gap="814-14">000</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-15">110</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-16">100</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-17">011</span> |
| <span style="border-bottom:1px dotted currentColor" data-gap="814-18">001</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-19">111</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-20">101</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-21">010</span> |
| <span style="border-bottom:1px dotted currentColor" data-gap="814-22">010</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-23">101</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-24">110</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-25">000</span> |
| <span style="border-bottom:1px dotted currentColor" data-gap="814-26">011</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-27">100</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-28">111</span> | <span style="border-bottom:1px dotted currentColor" data-gap="814-29">001</span> |

<a id="b25"></a>

Continuing with this 3-bit block example, note that the mapping in [Table 8.1](net-8-2.md#b23) is just one mapping of many possible mappings. How many possible mappings are there? To answer this question, observe that a mapping is nothing more than a permutation of all the possible inputs. There are <span data-gap="814-12">[…]</span> possible inputs (listed under the input columns). These eight inputs can be permuted in <span data-gap="814-13">[…]</span> different ways. Since each of these permutations specifies a mapping, there are 40,320 possible mappings. We can view each of these mappings as a key—if Alice and Bob both know the mapping (the key), they can encrypt and decrypt the messages sent between them.

<a id="b26"></a>

The brute-force attack for this cipher is to try to decrypt ciphtertext by using all mappings. With only <span data-gap="815-1">[…]</span> mappings (when <span data-gap="815-2">[…]</span>), this can quickly be accomplished on a desktop PC. To thwart brute-force attacks, block ciphers typically use much larger blocks, consisting of <span data-gap="815-3">[…]</span> bits or even larger. Note that the number of possible mappings for a general <span data-gap="815-4">[…]</span> cipher is <span data-gap="815-5">[…]</span>!, which is astronomical for even moderate values of <span data-gap="815-6">[…]</span> (such as <span data-gap="815-7">[…]</span>).

<a id="b27"></a>

Although full-table block ciphers, as just described, with moderate values of <span data-gap="815-8">[…]</span> can produce robust symmetric key encryption schemes, they are unfortunately difficult to implement. For <span data-gap="815-9">[…]</span> and for a given mapping, Alice and Bob would need to maintain a table with <span data-gap="815-10">[…]</span> input values, which is an infeasible task. Moreover, if Alice and Bob were to change keys, they would have to each regenerate the table. Thus, a full-table block cipher, providing predetermined mappings between all inputs and outputs (as in the example above), is simply out of the question.

<a id="b28"></a>

Instead, block ciphers typically use functions that simulate randomly permuted tables. An example (adapted from \[Kaufman 2002\]) of such a function for $k=64$ bits is shown in [Figure 8.5](net-8-2.md#b30). The function first breaks a <span style="border-bottom:1px dotted currentColor" data-gap="815-12">64-bit</span> block into <span style="border-bottom:1px dotted currentColor" data-gap="815-13">8</span> chunks, with each chunk consisting of <span style="border-bottom:1px dotted currentColor" data-gap="815-14">8 bits</span>. Each <span style="border-bottom:1px dotted currentColor" data-gap="815-15">8-bit</span> chunk is processed by an <span style="border-bottom:1px dotted currentColor" data-gap="815-16">8-bit</span> to <span style="border-bottom:1px dotted currentColor" data-gap="815-17">8-bit</span> table, which is of manageable size. For example, the first chunk is processed by the table denoted by $T_1$. Next, the <span style="border-bottom:1px dotted currentColor" data-gap="815-19">8</span> output chunks are reassembled into a <span style="border-bottom:1px dotted currentColor" data-gap="815-20">64-bit</span> block. The positions of the <span style="border-bottom:1px dotted currentColor" data-gap="815-21">64 bits</span> in the block are then scrambled (permuted) to produce a <span style="border-bottom:1px dotted currentColor" data-gap="815-22">64-bit</span> output. This output is fed back to the <span style="border-bottom:1px dotted currentColor" data-gap="815-23">64-bit</span> input, where another cycle begins. After $n$ such cycles, the function provides a <span style="border-bottom:1px dotted currentColor" data-gap="815-25">64-bit</span> block of ciphertext. The purpose of the rounds is to make each input bit affect most (if not all) of the final output bits. (If only one round were used, a given input bit would affect only <span data-gap="815-26">[…]</span> of the <span data-gap="815-27">[…]</span> output bits.) The key for this block cipher algorithm would be the eight permutation tables (assuming the scramble function is publicly known).

<a id="b30"></a>

![Figure 8.5 · An example of a block cipher — A 64-bit input, eight columns of 8-bit boxes with T1 through T8, a 64-bit scrambler and a 64-bit output. A return arrow is marked for n rounds.](../../assets/net/drawings/fig-8-5-en.svg)

<a id="b29"></a>

[Figure 8.5](net-8-2.md#b30): An example of a block cipher

<a id="b31"></a>

Today there are a number of popular block ciphers, including DES (standing for Data Encryption Standard), <span data-gap="816-1">[…]</span>, and AES (standing for Advanced Encryption Standard). Each of these standards uses functions, rather than predetermined tables, along the lines of [Figure 8.5](net-8-2.md#b30) (albeit more complicated and specific to each cipher). Each of these algorithms also uses a string of bits for a key. For example, DES uses <span data-gap="816-2">[…]</span> blocks with a <span data-gap="816-3">[…]</span> key. AES uses <span data-gap="816-4">[…]</span> blocks and can operate with keys that are <span data-gap="816-5">[…]</span>, <span data-gap="816-6">[…]</span>, and <span data-gap="816-7">[…]</span> long. An algorithm’s key determines the specific “mini-table” mappings and permutations within the algorithm’s internals. The brute-force attack for each of these ciphers is to cycle through all the keys, applying the decryption algorithm with each key. Observe that with a key length of <span data-gap="816-8">[…]</span>, there are <span data-gap="816-9">[…]</span> possible keys. NIST \[NIST 2001\] estimates that a machine that could crack <span data-gap="816-10">[…]</span> DES in one second (that is, try all <span data-gap="816-11">[…]</span> keys in one second) would take approximately <span data-gap="816-12">[…]</span> years to crack a <span data-gap="816-13">[…]</span> AES key.

<a id="b32"></a>

### Cipher-Block Chaining

<a id="b33"></a>

In computer networking applications, we typically need to encrypt long messages or long streams of data. If we apply a block cipher as described by simply chopping up the message into <span data-gap="816-14">[…]</span> blocks and independently encrypting each block, a subtle but important problem occurs. To see this, observe that two or more of the cleartext blocks can be identical. For example, the cleartext in two or more blocks could be “<span data-gap="817-1">[…]</span>”. For these identical blocks, a block cipher would, of course, produce the same ciphertext. An attacker could potentially guess the cleartext when it sees identical ciphertext blocks and may even be able to decrypt the entire message by identifying identical ciphtertext blocks and using knowledge about the underlying protocol structure \[Kaufman 2002\].

<a id="b34"></a>

To address this problem, we can mix some randomness into the ciphertext so that identical plaintext blocks produce different ciphertext blocks. To explain this idea, let <span data-gap="817-2">[…]</span> denote the <span data-gap="817-3">[…]</span> plaintext block, <span data-gap="817-4">[…]</span> denote the <span data-gap="817-5">[…]</span> ciphertext block, and <span data-gap="817-6">[…]</span> denote the exclusive-or (XOR) of two bit strings, <span data-gap="817-7">[…]</span> and <span data-gap="817-8">[…]</span>. (Recall that the <span data-gap="817-9">[…]</span> and <span data-gap="817-10">[…]</span>, and the XOR of two bit strings is done on a bit-by-bit basis. So, for example, <span data-gap="817-11">[…]</span>.) Also, denote the block-cipher encryption algorithm with key <span data-gap="817-12">[…]</span> as <span data-gap="817-13">[…]</span>. The basic idea is as follows. The sender creates a random <span data-gap="817-14">[…]</span> number <span data-gap="817-15">[…]</span> for the <span data-gap="817-16">[…]</span> block and calculates <span data-gap="817-17">[…]</span>. Note that a new <span data-gap="817-18">[…]</span> random number is chosen for each block. The sender then sends <span data-gap="817-19">[…]</span>, <span data-gap="817-20">[…]</span> <span data-gap="817-21">[…]</span>, <span data-gap="817-22">[…]</span>, <span data-gap="817-23">[…]</span>, <span data-gap="817-24">[…]</span>, and so on. Since the receiver receives <span data-gap="817-25">[…]</span> and <span data-gap="817-26">[…]</span>, it can recover each block of the plaintext by computing <span data-gap="817-27">[…]</span>. It is important to note that, although <span data-gap="817-28">[…]</span> is sent in the clear and thus can be sniffed by Trudy, she cannot obtain the plaintext <span data-gap="817-29">[…]</span>, since she does not know the key <span data-gap="817-30">[…]</span>. Also note that if two plaintext blocks <span data-gap="817-31">[…]</span> and <span data-gap="817-32">[…]</span> are the same, the corresponding ciphertext blocks <span data-gap="817-33">[…]</span> and <span data-gap="817-34">[…]</span> will be different (as long as the random numbers <span data-gap="817-35">[…]</span> and <span data-gap="817-36">[…]</span> are different, which occurs with very high probability).

<a id="b35"></a>

As an example, consider the <span data-gap="817-37">[…]</span> block cipher in [Table 8.1](net-8-2.md#b23). Suppose the plaintext is <span data-gap="817-38">[…]</span>. If Alice encrypts this directly, without including the randomness, the resulting ciphertext becomes <span data-gap="817-39">[…]</span>. If Trudy sniffs this ciphertext, because each of the three cipher blocks is the same, she can correctly surmise that each of the three plaintext blocks are the same. Now suppose instead Alice generates the random blocks <span data-gap="817-40">[…]</span>, <span data-gap="817-41">[…]</span>, and <span data-gap="817-42">[…]</span> and uses the above technique to generate the ciphertext <span data-gap="817-43">[…]</span>, <span data-gap="817-44">[…]</span>, and <span data-gap="817-45">[…]</span>. Note that the three ciphertext blocks are different even though the plaintext blocks are the same. Alice then sends <span data-gap="818-1">[…]</span>, <span data-gap="818-2">[…]</span>, <span data-gap="818-3">[…]</span> and <span data-gap="818-4">[…]</span>. You should verify that Bob <span data-gap="818-5">[…]</span>

<a id="b36"></a>

The astute reader will note that introducing randomness solves one problem but creates another: namely, Alice must transmit twice as many bits as before. Indeed, for each cipher bit, she must now also send a random bit, doubling the required bandwidth. In order to have our cake and eat it too, block ciphers typically use a technique called <strong>Cipher Block Chaining (CBC)</strong>. The basic idea is to send only <em>one random value along with the very first message, and then have the sender and receiver use the computed coded blocks in place of the subsequent random number</em>. Specifically, CBC operates as follows:

<a id="b37"></a>

<strong>1.</strong> Before encrypting the message (or the stream of data), the sender generates a random <span style="border-bottom:1px dotted currentColor" data-gap="818-6">k-bit</span> string, called the <strong>Initialization Vector (IV)</strong>. Denote this initialization vector by $c(0)$. The sender sends the IV to the receiver <em>in cleartext</em>.

<a id="b38"></a>

<strong>2.</strong> For the first block, the sender calculates $m(1)\oplus c(0)$, that is, calculates the exclusive-or of the first block of cleartext with the IV. It then runs the result through the block-cipher algorithm to get the corresponding ciphertext block; that is, $c(1)=K_S(m(1)\oplus c(0))$. The sender sends the encrypted block $c(1)$ to the receiver.

<a id="b39"></a>

<strong>3.</strong> For the $i\mathrm{th}$ block, the sender generates the <em>i</em>th ciphertext block from $c(i)=K_S(m(i)\oplus c(i-1))$.

<a id="b40"></a>

Let’s now examine some of the consequences of this approach. First, the receiver will still be able to recover the original message. Indeed, when the receiver receives <em>c</em>(<em>i</em>), it decrypts it with <span data-gap="818-13">[…]</span> to obtain <span data-gap="818-14">[…]</span>; since the receiver also knows <span data-gap="818-15">[…]</span>, it then obtains the cleartext block from <span data-gap="818-16">[…]</span>. Second, even if two cleartext blocks are identical, the corresponding ciphtertexts (almost always) will be different. Third, although the sender sends the IV in the clear, an intruder will still not be able to decrypt the ciphertext blocks, since the intruder does not know the secret key, <span data-gap="818-17">[…]</span>. Finally, the sender only sends one overhead block (the IV) thereby negligibly increasing the <span data-gap="819-1">[…]</span>

<a id="b41"></a>

As an example, let’s now determine the ciphertext for the <span style="border-bottom:1px dotted currentColor" data-gap="819-2">3-bit</span> block cipher in [Table 8.1](net-8-2.md#b23) with plaintext <span style="border-bottom:1px dotted currentColor" data-gap="819-3">010010010</span> and $\mathrm{IV}=c(0)=001$. The sender first uses the IV to calculate $c(1)=K_S(m(1)\oplus c(0))=100$. The sender then calculates $c(2)=K_S(m(2)\oplus c(1))=K_S(010\oplus 100)=000$, and $c(3)=K_S(m(3)\oplus c(2))=K_S(010\oplus 000)=101$. The reader should verify that the receiver, knowing the IV and $K_S$ can recover the original plaintext.

<a id="b42"></a>

CBC has an important consequence when designing secure network protocols: we’ll need to provide a mechanism within the protocol to distribute the IV from sender to receiver. We’ll see how this is done for several protocols later in this chapter.

<a id="b43"></a>

## 8.2.2 Public Key Cryptography

<a id="b44"></a>

For more than 2,000 years (since the time of the Caesar cipher and up to the 1970s), encrypted communication required that the two communicating parties share a common secret—the symmetric key used for encryption and decryption. One difficulty with this approach is that the two parties must somehow agree on the shared key; but to do so in itself requires secure communication. Perhaps the parties could first meet and agree on the key in person (for example, two of Caesar’s centurions might meet at the Roman baths) and thereafter communicate with encryption. In a networked world, however, communicating parties may never meet and may never converse except over the network.

<a id="b45"></a>

Is it possible for two parties to communicate with encryption without having a shared secret key that is known in advance? In 1976, Diffie and Hellman \[Diffie 1976\] demonstrated an algorithm (known now as Diffie-Hellman Key Exchange) to do just that—a radically different and marvelously elegant approach toward secure communication that has led to the development of today’s public key cryptography systems. We’ll see shortly that public key cryptography systems also have several wonderful properties that make them useful not only for encryption, but for authentication and digital signatures as well. Interestingly, it has come to light that ideas similar to those in \[Diffie 1976\] and \[RSA 1978\] had been independently developed in the early 1970s in a series of secret reports by researchers at the Communications-Electronics Security Group in the United Kingdom \[Ellis 1987\]. As is often the case, great ideas can spring up independently in many places; fortunately, public key advances took place not only in private, but also in the public view, as well.

<a id="b46"></a>

The use of public key cryptography is conceptually quite simple. Suppose Alice wants to communicate with Bob. As shown in [Figure 8.6](net-8-2.md#b48), rather than Bob and Alice sharing a single secret key (as in the case of symmetric key systems), Bob (the recipient of Alice’s messages) instead has two keys—a <strong>public key</strong> that is available to <em>everyone</em> in the world (including Trudy the intruder) and a <strong>private key</strong> that is known only to Bob. We will use the notation <span data-gap="820-1">[…]</span> and <span data-gap="820-2">[…]</span> to refer to Bob’s public and private keys, respectively. In order to communicate with Bob, Alice first fetches Bob’s public key. Alice then encrypts her message, <span data-gap="820-3">[…]</span>, to Bob using Bob’s public key and a known (for example, standardized) encryption algorithm; that is, Alice computes <span data-gap="820-4">[…]</span>. Bob receives Alice’s encrypted message and uses his private key and a known (for example, standardized) decryption algorithm to decrypt Alice’s encrypted message. That is, Bob computes <span data-gap="820-5">[…]</span>. We will see below that there are encryption/decryption algorithms and techniques for choosing public and private keys such that <span data-gap="820-6">[…]</span>; that is, applying Bob’s public key, <span data-gap="820-7">[…]</span>, to a message, <em>m</em> (to get <span data-gap="820-8">[…]</span>), and then applying Bob’s private key, <span data-gap="820-9">[…]</span>, to the encrypted version of <em>m</em> (that is, computing <span data-gap="820-10">[…]</span>) gives back <span data-gap="820-11">[…]</span>. This is a remarkable result! In this manner, Alice can use Bob’s publicly available key to send a secret message to Bob without either of them having to distribute any secret keys! We will see shortly that we can interchange the public key and private key encryption and get the same remarkable result—that is, <span data-gap="820-12">[…]</span>.

<a id="b48"></a>

![Figure 8.6 · Public key cryptography — Alice, Bob, plaintext, ciphertext and Bob’s public encryption and private decryption keys.](../../assets/net/drawings/fig-8-6-en.svg)

<a id="b47"></a>

[Figure 8.6](net-8-2.md#b48): Public key cryptography

<a id="b49"></a>

Although public-key cryptography is appealing, one concern immediately springs to mind. Since Bob’s encryption key is public, anyone can send an encrypted message to Bob, including Alice or someone <em>pretending</em> to be Alice. In the case of a single shared secret key, the fact that the sender knows the secret key implicitly identifies the sender to the receiver. In the case of public key cryptography, however, this is no longer the case since anyone can send an encrypted message to Bob using Bob’s publicly available key. A digital signature, a topic we will study in [Section 8.3](net-8-3.md), is needed to bind a sender to a message.

<a id="b50"></a>

### RSA

<a id="b51"></a>

While there may be many algorithms that address these concerns, the <strong>RSA algorithm</strong> (named after its founders, Ron Rivest, Adi Shamir, and Leonard Adleman) has become almost synonymous with public key cryptography. Let’s first see how RSA works and then examine why it works.

<a id="b52"></a>

RSA makes extensive use of arithmetic operations using modulo-<span data-gap="821-1">[…]</span> arithmetic. So let’s briefly review modular arithmetic. Recall that <span data-gap="821-2">[…]</span> mod <span data-gap="821-3">[…]</span> simply means the remainder of <span data-gap="821-4">[…]</span> when divided by <span data-gap="821-5">[…]</span>; so, for example, <span data-gap="821-6">[…]</span> mod <span data-gap="821-7">[…]</span>. In modular arithmetic, one performs the usual operations of addition, multiplication, and exponentiation. However, the result of each operation is replaced by the integer remainder that is left when the result is divided by <span data-gap="821-8">[…]</span>. Adding and multiplying with modular arithmetic is facilitated with the following handy facts:

<a id="b53"></a>

<span data-gap="822-22">[…]</span>

<a id="b54"></a>

It follows from the third fact that <span data-gap="822-1">[…]</span> mod <span data-gap="822-2">[…]</span> mod <span data-gap="822-3">[…]</span>, which is an identity that we will soon find very useful.

<a id="b55"></a>

Now suppose that Alice wants to send to Bob an RSA-encrypted message, as shown in [Figure 8.6](net-8-2.md#b48). In our discussion of RSA, let’s always keep in mind that a message is nothing but a bit pattern, and every bit pattern can be uniquely represented by an integer number (along with the length of the bit pattern). For example, suppose a mesasage is the bit pattern <span data-gap="822-4">[…]</span>; this message can be represented by the decimal integer <span data-gap="822-5">[…]</span>. Thus, when encrypting a message with RSA, it is equivalent to encrypting the unique integer number that represents the message.

<a id="b56"></a>

There are two interrelated components of RSA:

<a id="b57"></a>

- The choice of the public key and the private key

<a id="b58"></a>

- The encryption and decryption algorithm

<a id="b59"></a>

To generate the public and private RSA keys, Bob performs the following steps:

<a id="b60"></a>

<strong>1.</strong> Choose two large prime numbers, <span data-gap="822-6">[…]</span> and <span data-gap="822-7">[…]</span>. How large should <span data-gap="822-8">[…]</span> and <span data-gap="822-9">[…]</span> be? The larger the values, the more difficult it is to break RSA, but the longer it takes to perform the encoding and decoding. RSA Laboratories recommends that the product of <span data-gap="822-10">[…]</span> and <span data-gap="822-11">[…]</span> be on the order of <span data-gap="822-12">[…]</span>. For a discussion of how to find large prime numbers, see \[Prime 2025\].

<a id="b61"></a>

<strong>2.</strong> Compute <span data-gap="822-13">[…]</span> and <span data-gap="822-14">[…]</span>.

<a id="b62"></a>

<strong>3.</strong> Choose a number, <span data-gap="822-15">[…]</span>, less than <span data-gap="822-16">[…]</span>, that has no common factors (other than <span data-gap="822-17">[…]</span>) with <span data-gap="822-18">[…]</span>. (In this case, <span data-gap="822-19">[…]</span> and <span data-gap="822-20">[…]</span> are said to be relatively prime.) The letter <span data-gap="822-21">[…]</span> is used since this value will be used in encryption.

<a id="b63"></a>

<strong>4.</strong> Find a number, <span data-gap="823-1">[…]</span>, such that <span data-gap="823-2">[…]</span> is exactly divisible (that is, with no remainder) by <span data-gap="823-3">[…]</span>. The letter <span data-gap="823-4">[…]</span> is used because this value will be used in decryption. Put another way, given <span data-gap="823-5">[…]</span>, we choose <span data-gap="823-6">[…]</span> such that

<a id="b64"></a>

<span data-gap="823-25">[…]</span>

<a id="b65"></a>

<strong>5.</strong> The public key that Bob makes available to the world, <span data-gap="823-7">[…]</span>, is the pair of numbers (<span data-gap="823-8">[…]</span>, <span data-gap="823-9">[…]</span>); his private key, <span data-gap="823-10">[…]</span>, is the pair of numbers (<span data-gap="823-11">[…]</span>, <span data-gap="823-12">[…]</span>).

<a id="b66"></a>

The encryption by Alice and the decryption by Bob are done as follows:

<a id="b67"></a>

- Suppose Alice wants to send Bob a bit pattern represented by the integer number <span data-gap="823-13">[…]</span> (with <span data-gap="823-14">[…]</span>). To encode, Alice performs the exponentiation <span data-gap="823-15">[…]</span>, and then computes the integer remainder when <span data-gap="823-16">[…]</span> is divided by <span data-gap="823-17">[…]</span>. In other words, the encrypted value, <span data-gap="823-18">[…]</span>, of Alice’s plaintext message, <span data-gap="823-19">[…]</span>, is

<a id="b68"></a>

<span data-gap="823-20">[…]</span>

<a id="b69"></a>

The bit pattern corresponding to this ciphertext <span data-gap="823-21">[…]</span> is sent to Bob.

<a id="b70"></a>

- To decrypt the received ciphertext message, <span data-gap="823-22">[…]</span>, Bob computes

<a id="b71"></a>

<span data-gap="823-23">[…]</span>

<a id="b72"></a>

which requires the use of his private key <span data-gap="823-24">[…]</span>.

<a id="b73"></a>

As a simple example of RSA, suppose Bob chooses <span data-gap="824-1">[…]</span> and <span data-gap="824-2">[…]</span>. (Admittedly, these values are far too small to be secure.) Then <span data-gap="824-3">[…]</span> and <span data-gap="824-4">[…]</span>. Bob chooses <span data-gap="824-5">[…]</span>, since <span data-gap="824-6">[…]</span> and <span data-gap="824-7">[…]</span> have no common factors. Finally, Bob chooses <span data-gap="824-8">[…]</span>, since <span data-gap="824-9">[…]</span> (that is, <span data-gap="824-10">[…]</span>) is exactly divisible by <span data-gap="824-11">[…]</span>. Bob makes the two values, <span data-gap="824-12">[…]</span> and <span data-gap="824-13">[…]</span>, public and keeps the value <span data-gap="824-14">[…]</span> secret. Observing these two public values, suppose Alice now wants to send the letters <span data-gap="824-15">[…]</span>, <span data-gap="824-16">[…]</span>, <span data-gap="824-17">[…]</span>, and <span data-gap="824-18">[…]</span> to Bob. Interpreting each letter as a number between <span data-gap="824-19">[…]</span> and <span data-gap="824-20">[…]</span> (with <span data-gap="824-21">[…]</span> being <span data-gap="824-22">[…]</span>, and <span data-gap="824-23">[…]</span> being <span data-gap="824-24">[…]</span>), Alice and Bob perform the encryption and decryption shown in [Tables 8.2](net-8-2.md#b74) and [8.3](net-8-2.md#b76), respectively. Note that in this example, we consider each of the four letters as a distinct message. A more realistic example would be to convert the four letters into their <span data-gap="824-25">[…]</span> ASCII representations and then encrypt the integer corresponding to the resulting <span data-gap="824-26">[…]</span> bit pattern. (Such a realistic example generates numbers that are much too long to print in a textbook!)

<a id="b74"></a>

Table 8.2: Alice’s RSA encryption, e = 5, n = 35

<a id="b75"></a>

| Plaintext Letter | <em>m</em>: numeric representation | <span data-gap="824-27">[…]</span> | Ciphertext <span data-gap="824-28">[…]</span> mod <em>n</em> |
| --- | --- | --- | --- |
| <span data-gap="824-29">[…]</span> | <span data-gap="824-30">[…]</span> | <span data-gap="824-31">[…]</span> | <span data-gap="824-32">[…]</span> |
| <span data-gap="824-33">[…]</span> | <span data-gap="824-34">[…]</span> | <span data-gap="824-35">[…]</span> | <span data-gap="824-36">[…]</span> |
| <span data-gap="824-37">[…]</span> | <span data-gap="824-38">[…]</span> | <span data-gap="824-39">[…]</span> | <span data-gap="824-40">[…]</span> |
| <span data-gap="824-41">[…]</span> | <span data-gap="824-42">[…]</span> | <span data-gap="824-43">[…]</span> | <span data-gap="824-44">[…]</span> |

<a id="b76"></a>

Table 8.3: Bob’s RSA decryption, d = 29, n = 35

<a id="b77"></a>

| Ciphertext | <span data-gap="824-45">[…]</span> | <span data-gap="824-46">[…]</span> mod <span data-gap="824-47">[…]</span> | Plaintext Letter |
| --- | --- | --- | --- |
| <span data-gap="824-48">[…]</span> | <span data-gap="824-49">[…]</span> | <span data-gap="824-50">[…]</span> | <span data-gap="824-51">[…]</span> |
| <span data-gap="824-52">[…]</span> | <span data-gap="824-53">[…]</span> | <span data-gap="824-54">[…]</span> | <span data-gap="824-55">[…]</span> |
| <span data-gap="824-56">[…]</span> | <span data-gap="824-57">[…]</span> | <span data-gap="824-58">[…]</span> | <span data-gap="824-59">[…]</span> |

<a id="b78"></a>

Given that the “toy” example in [Tables 8.2](net-8-2.md#b74) and [8.3](net-8-2.md#b76) has already produced some extremely large numbers, and given that we saw earlier that <span data-gap="825-1">[…]</span> and <span data-gap="825-2">[…]</span> should each be several hundred bits long, several practical issues regarding RSA come to mind. How does one choose large prime numbers? How does one then choose <span data-gap="825-3">[…]</span> and <span data-gap="825-4">[…]</span>? How does one perform exponentiation with large numbers? A discussion of these important issues is beyond the scope of this book; see \[Kaufman 2002\] and the references therein for details.

<a id="b79"></a>

### Session Keys

<a id="b80"></a>

We note here that the exponentiation required by RSA is a rather time-consuming process. As a result, RSA is often used in practice in combination with symmetric key cryptography. For example, if Alice wants to send Bob a large amount of encrypted data, she could do the following. First Alice chooses a key that will be used to encode the data itself; this key is referred to as a <strong>session key</strong>, and is denoted by <span data-gap="825-5">[…]</span>. Alice must inform Bob of the session key, since this is the shared symmetric key they will use with a symmetric key cipher (e.g., with DES or AES). Alice encrypts the session key using Bob’s public key, that is, computes <span data-gap="825-6">[…]</span> mod <span data-gap="825-7">[…]</span>. Bob receives the RSA-encrypted session key, <span data-gap="825-8">[…]</span>, and decrypts it to obtain the session key, <span data-gap="825-9">[…]</span>. Bob now knows the session key that Alice will use for her encrypted data transfer.

<a id="b81"></a>

### Why Does RSA Work?

<a id="b82"></a>

RSA encryption/decryption appears rather magical. Why should it be that by applying the encryption algorithm and then the decryption algorithm, one recovers the original message? In order to understand why RSA works, again denote <span data-gap="825-10">[…]</span>, where <span data-gap="825-11">[…]</span> and <span data-gap="825-12">[…]</span> are the large prime numbers used in the RSA algorithm.

<a id="b83"></a>

Recall that, under RSA encryption, a message (uniquely represented by an integer), <span data-gap="826-1">[…]</span>, is exponentiated to the power <span data-gap="826-2">[…]</span> using modulo-<em>n</em> arithmetic, that is,

<a id="b84"></a>

<span data-gap="826-3">[…]</span>

<a id="b85"></a>

Decryption is performed by raising this value to the power <span data-gap="826-4">[…]</span>, again using modulo-<em>n</em> arithmetic. The result of an encryption step followed by a decryption step is thus <span data-gap="826-5">[…]</span> mod <span data-gap="826-6">[…]</span>. Let’s now see what we can say about this quantity. As mentioned earlier, one important property of modulo arithmetic is <span data-gap="826-7">[…]</span> mod <span data-gap="826-8">[…]</span> mod <em>n</em> for any values <span data-gap="826-9">[…]</span> and <span data-gap="826-10">[…]</span>. Thus, using <span data-gap="826-11">[…]</span> in this property, we have

<a id="b86"></a>

<span data-gap="826-12">[…]</span>

<a id="b87"></a>

It therefore remains to show that <span data-gap="826-13">[…]</span> mod <span data-gap="826-14">[…]</span>. Although we’re trying to remove some of the magic about why RSA works, to establish this, we’ll need to use a rather magical result from number theory here. Specifically, we’ll need the result that says if <span data-gap="826-15">[…]</span> and <span data-gap="826-16">[…]</span> are prime, <span data-gap="826-17">[…]</span>, and <span data-gap="826-18">[…]</span>, then <span data-gap="826-19">[…]</span> mod <span data-gap="826-20">[…]</span> is the same as <span data-gap="826-21">[…]</span> mod <span data-gap="826-22">[…]</span> \[Kaufman 2002\]. Applying this result with <span data-gap="826-23">[…]</span> and <span data-gap="826-24">[…]</span> we have

<a id="b88"></a>

<span data-gap="826-25">[…]</span>

<a id="b89"></a>

But remember that we have chosen <span data-gap="826-26">[…]</span> and <span data-gap="826-27">[…]</span> such that <span data-gap="826-28">[…]</span> mod <span data-gap="826-29">[…]</span>. This gives us

<a id="b90"></a>

<span data-gap="826-30">[…]</span>

<a id="b91"></a>

which is exactly the result we are looking for! By first exponentiating to the power of <em>e</em> (that is, encrypting) and then exponentiating to the power of <em>d</em> (that is, decrypting), we obtain the original value, <span data-gap="827-1">[…]</span>. Even <em>more</em> wonderful is the fact that if we first exponentiate to the power of <span data-gap="827-2">[…]</span> and then exponentiate to the power of <span data-gap="827-3">[…]</span>—that is, we reverse the order of encryption and decryption, performing the decryption operation first and then applying the encryption operation—we also obtain the original value, <span data-gap="827-4">[…]</span>. This wonderful result follows immediately from the modular arithmetic:

<a id="b92"></a>

<span data-gap="827-5">[…]</span>

<a id="b93"></a>

More recently, Elliptic Curve Cryptography (ECC) has emerged as an alternative to RSA for use in public key cryptography. The advantages of each of are discussed in \[Gupta 2002; VMware 2025\]. The security of RSA relies on the fact that there are no known algorithms for quickly factoring a number, in this case the public value <span data-gap="827-6">[…]</span>, into the primes <span data-gap="827-7">[…]</span> and <span data-gap="827-8">[…]</span>. If one knew <span data-gap="827-9">[…]</span> and <span data-gap="827-10">[…]</span>, then given the public value <span data-gap="827-11">[…]</span>, one could easily compute the secret key, <span data-gap="827-12">[…]</span>. On the other hand, it is not known whether or not there <em>exist</em> fast algorithms for factoring a number, and in this sense, the security of RSA is not guaranteed. The security of ECC relies on the difficulty of solving a similarly hard problem. With recent advances in quantum computing, and published fast factoring algorithms for quantum computers, there are concerns that RSA may not be secure forever \[MIT TR 2019; RSA 2024\]. Although the practical realization of these algorithms still appears to be far in the future, concerns about modern cryptography in a post-quantum world have been serious enough that the US National Institute of Standards and Technology has solicited, evaluated, and the proposed three draft standards for quantum-resistant public-key cryptographic algorithms \[NIST 2025\].

<a id="b94"></a>

### Using Public Key Cryptography to Agree on a Shared Key

<a id="b95"></a>

In the following sections, we’ll see how public key cryptography can be used not only to provide encryption services, but also to provide message integrity, digital signatures, and authentication. It can also be used to derive a symmetric cryptographic key—a shared secret—for two communicating entities that have never interacted before, and so have not been able to choose any shared secrets in advance. This is useful in client-server applications where the client and server want to encrypt their interactions with a shared symmetric key.

<a id="b96"></a>

The approach for doing this is known as the Diffie-Hellman (DH) key agreement protocol, named after its inventors: Whitfield Diffie and Martin Hellman. We’ll see in [Section 8.6](net-8-6.md) that DH is a central component in the Transport Layer Security (TLS) protocol that is used to secure Internet transport-layer communication.

<a id="b97"></a>

The DH protocol makes use of a large prime number <span data-gap="828-1">[…]</span> and another large number <span data-gap="828-2">[…]</span> less than <span data-gap="828-3">[…]</span>. Either Bob or Alice choose <span data-gap="828-4">[…]</span> and <span data-gap="828-5">[…]</span> and make the values of <span data-gap="828-6">[…]</span> and <span data-gap="828-7">[…]</span> public, so that they are known by each other (as well as by any attackers!). Alice and Bob then independently choose private values, <em>SA</em> and <em>SB</em> respectively. The recommended length of <span data-gap="828-8">[…]</span>, <em>SA</em>, and <em>SB</em>, is <span data-gap="828-9">[…]</span> or more. Alice computes her public key, <span data-gap="828-10">[…]</span>, by raising <span data-gap="828-11">[…]</span> to the power <em>SA</em> and then taking mod <span data-gap="828-12">[…]</span>

<a id="b98"></a>

<span data-gap="828-13">[…]</span>

<a id="b99"></a>

Bob similarly computes his own public key <span data-gap="828-14">[…]</span>:

<a id="b100"></a>

<span data-gap="828-15">[…]</span>

<a id="b101"></a>

The security of DH depends on the fact that given <span data-gap="828-16">[…]</span>, <span data-gap="828-17">[…]</span> and <span data-gap="828-18">[…]</span>, it is extremely hard to determine the value of <em>SA</em> in the equation above (similarly for determining <em>SB</em>). Indeed, it is just as hard to determine the values of <em>SA</em> and <em>SB</em> as it is to factor the public value <span data-gap="828-19">[…]</span> in RSA, into the RSA primes <span data-gap="828-20">[…]</span> and <span data-gap="828-21">[…]</span>.

<a id="b102"></a>

Now let’s see how Alice and Bob compute a common shared secret, without ever explicitly exchanging this shared secret. Alice computes the shared secret by taking Bob’s <em>public</em> key, <span data-gap="829-1">[…]</span>, which is known to everyone, and raising it to the power of her secret key, <em>SA</em> modulo <span data-gap="829-2">[…]</span>:

<a id="b103"></a>

<span data-gap="829-3">[…]</span>

<a id="b104"></a>

Similarly, Bob computes:

<a id="b105"></a>

<span data-gap="829-4">[…]</span>

<a id="b106"></a>

Let’s now verify that Bob and Alice do indeed compute the same shared secret. We’ll need just a bit of facility with modular arithmetic here. Alice’s computed shared key is <span data-gap="829-5">[…]</span> mod <span data-gap="829-6">[…]</span>, where we have used the definition of <span data-gap="829-7">[…]</span>. And by the rules of modular arithmetic, <span data-gap="829-8">[…]</span>. Similarly, Bob’s computed shared key is <span data-gap="829-9">[…]</span>. <em>which</em> is exactly the same as Alice’s computed shared key!
