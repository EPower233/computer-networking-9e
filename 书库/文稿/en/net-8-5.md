# 8.5 Securing E-Mail

原版第 850–856 页 · [中文](../zh/net-8-5.md) · [目录](../目录.md)

> […] marks a gap in the source file. Dotted text is an editorial reading based on another passage. [Check in the reader](../../../双语书架.html#read/net-8-5)

[参校 · 中文第 8 版 · 8.5 安全电子邮件](../../references/net.pdf#page=438)

<a id="b0"></a>

In previous sections, we examined fundamental issues in network security, including symmetric key and public key cryptography, end-point authentication, key distribution, message integrity, and digital signatures. We are now going to examine how these tools are being used to provide security in the Internet.

<a id="b1"></a>

Interestingly, it is possible to provide security services in any of the top four layers of the Internet protocol stack. When security is provided for a specific application-layer protocol, the application using the protocol will enjoy one or more security services, such as confidentiality, authentication, or integrity. When security is provided for a transport-layer protocol, all applications that use that protocol enjoy the security services of the transport protocol. When security is provided at the network layer on a host-to-host basis, all transport-layer segments (and hence all application-layer data) enjoy the security services of the network layer. When security is provided on a link basis, then the data in all frames traveling over the link receive the security services of the link.

<a id="b2"></a>

In [Sections 8.5](net-8-5.md) through 8.8, we examine how security tools are being used in the application, transport, network, and link layers. Being consistent with the general structure of this book, we begin at the top of the protocol stack and discuss security at the application layer. Our approach is to use a specific application, e-mail, as a case study for application-layer security. We then move down the protocol stack. We’ll examine the TLS protocol (which provides security at the transport layer), IPsec (which provides security at the network layer), and the security of the IEEE 802.11 wireless LAN protocol.

<a id="b3"></a>

You might be wondering why security functionality is being provided at more than one layer in the Internet. Wouldn’t it suffice simply to provide the security functionality at the network layer and be done with it? There are two answers to this question. First, although security at the network layer can offer “blanket coverage” by encrypting all the data in the datagrams (that is, all the transport-layer segments) and by authenticating all the source IP addresses, it can’t provide user-level security. For example, a commerce site cannot rely on IP-layer security to authenticate a customer who is purchasing goods at the commerce site. Thus, there is a need for security functionality at higher layers as well as blanket coverage at lower layers. Second, it is generally easier to deploy new Internet services, including security services, at the higher layers of the protocol stack. A classic example is Pretty Good Privacy (PGP), which provides secure e-mail (discussed later in this section). Requiring only client and server application code, PGP was one of the first security technologies to be broadly used in the Internet.

<a id="b4"></a>

## 8.5.1 Secure E-Mail

<a id="b5"></a>

We now use the cryptographic principles of [Sections 8.2](net-8-2.md) through 8.3 to create a secure e-mail system. We create this high-level design in an incremental manner, at each step introducing new security services. When designing a secure e-mail system, let us keep in mind the racy example introduced in [Section 8.1](net-8-1.md)—the love affair between Alice and Bob. Imagine that Alice wants to send an e-mail message to Bob, and Trudy wants to intrude.

<a id="b6"></a>

Before plowing ahead and designing a secure e-mail system for Alice and Bob, we should consider which security features would be most desirable for them. First and foremost is <em>confidentiality</em>. As discussed in [Section 8.1](net-8-1.md), neither Alice nor Bob wants Trudy to read Alice’s e-mail message. The second feature that Alice and Bob would most likely want to see in the secure e-mail system is <em>sender authentication</em>. In particular, when Bob receives the message “`I don’t love you anymore. I never want to see you again. Formerly yours, Alice`,” he would naturally want to be sure that the message came from Alice and not from Trudy. Another feature that the two lovers would appreciate is <em>message integrity</em>, that is, assurance that the message Alice sends is not modified while en route to Bob. Finally, the e-mail system should provide <em>receiver authentication</em>; that is, Alice wants to make sure that she is indeed sending the letter to Bob and not to someone else (for example, Trudy) who is impersonating Bob.

<a id="b7"></a>

So let’s begin by addressing the foremost concern, confidentiality. The most straightforward way to provide confidentiality is for Alice to encrypt the message with symmetric key technology (such as DES or AES) and for Bob to decrypt the message on receipt. As discussed in [Section 8.2](net-8-2.md), if the symmetric key is long enough, and if only Alice and Bob have the key, then it is extremely difficult for anyone else (including Trudy) to read the message. Although this approach is straightforward, it has the fundamental difficulty that we discussed in [Section 8.2](net-8-2.md)—distributing a symmetric key so that only Alice and Bob have copies of it. So we naturally consider an alternative approach—public key cryptography (using, for example, RSA). In the public key approach, Bob makes his public key publicly available (e.g., in a public key server or on his personal Web page), Alice encrypts her message with Bob’s public key, and she sends the encrypted message to Bob’s e-mail address. When Bob receives the message, he simply decrypts it with his private key. Assuming that Alice knows for sure that the public key is Bob’s public key, this approach is an excellent means to provide the desired confidentiality. One problem, however, is that public key encryption is relatively inefficient, particularly for long messages.

<a id="b8"></a>

To overcome the efficiency problem, let’s make use of a session key (discussed in [Section 8.2.2](net-8-2.md#b43)). In particular, Alice (1) selects a random symmetric session key, <span data-gap="852-1">[…]</span>, (2) encrypts her message, <span data-gap="852-2">[…]</span>, with the symmetric key, (3) encrypts the symmetric key with Bob’s public key, <span data-gap="852-3">[…]</span>, (4) concatenates the encrypted message and the encrypted symmetric key to form a “package,” and (5) sends the package to Bob’s e-mail address. The steps are illustrated in [Figure 8.19](net-8-5.md#b10). (In this and the subsequent figures, the circled “<span data-gap="852-4">[…]</span>” represents concatenation and the circled “<span data-gap="852-5">[…]</span>” represents deconcatenation.) When Bob receives the package, he (1) uses his private key, <span data-gap="852-6">[…]</span>, to obtain the symmetric key, <span data-gap="852-7">[…]</span>, and (2) uses the symmetric key <span data-gap="852-8">[…]</span> to decrypt the message <span data-gap="852-9">[…]</span>.

<a id="b10"></a>

![Figure 8.19: Alice used a symmetric session key, Ks, to send a secret e-mail to Bob](../../assets/net/pdf26992.jpg)

<a id="b9"></a>

[Figure 8.19](net-8-5.md#b10): Alice used a symmetric session key, K<sub>s</sub>, to send a secret e-mail to Bob

<a id="b11"></a>

Having designed a secure e-mail system that provides confidentiality, let’s now design another system that provides both sender authentication and message integrity. We’ll suppose, for the moment, that Alice and Bob are no longer concerned with confidentiality (they want to share their feelings with everyone!), and are concerned only about sender authentication and message integrity. To accomplish this task, we use digital signatures and message digests, as described in [Section 8.3](net-8-3.md). Specifically, Alice (1) applies a hash function, <span data-gap="853-1">[…]</span> (e.g., MD5), to her message, <span data-gap="853-2">[…]</span>, to obtain a message digest, (2) signs the result of the hash function with her private key, <span data-gap="853-3">[…]</span>, to create a digital signature, (3) concatenates the original (unencrypted) message with the signature to create a package, and (4) sends the package to Bob’s e-mail address. When Bob receives the package, he (1) applies Alice’s public key, <span data-gap="853-4">[…]</span>, to the signed message digest and (2) compares the result of this operation with his own hash, <span data-gap="853-5">[…]</span>, of the message. The steps are illustrated in [Figure 8.20](net-8-5.md#b13). As discussed in [Section 8.3](net-8-3.md), if the two results are the same, Bob can be pretty confident that the message came from Alice and is unaltered.

<a id="b13"></a>

![Figure 8.20: Using hash functions and digital signatures to provide sender authentication and message integrity](../../assets/net/pdf27011.jpg)

<a id="b12"></a>

[Figure 8.20](net-8-5.md#b13): Using hash functions and digital signatures to provide sender authentication and message integrity

<a id="b14"></a>

Now let’s consider designing an e-mail system that provides confidentiality, sender authentication, <em>and</em> message integrity. This can be done by combining the procedures in [Figures 8.19](net-8-5.md#b10) and 8.20. Alice first creates a preliminary package, exactly as in [Figure 8.20](net-8-5.md#b13), that consists of her original message along with a digitally signed hash of the message. She then treats this preliminary package as a message in itself and sends this new message through the sender steps in [Figure 8.19](net-8-5.md#b10), creating a new package that is sent to Bob. The steps applied by Alice are shown in [Figure 8.21](net-8-5.md#b16). When Bob receives the package, he first applies his side of [Figure 8.19](net-8-5.md#b10) and then his side of [Figure 8.20](net-8-5.md#b13). It should be clear that this design achieves the goal of providing confidentiality, sender authentication, and message integrity. Note that, in this scheme, Alice uses public key cryptography twice: once with her own private key and once with Bob’s public key. Similarly, Bob also uses public key cryptography twice—once with his private key and once with Alice’s public key.

<a id="b16"></a>

![Figure 8.21: Alice uses symmetric key cyptography, public key cryptography, a hash function, and a digital signature to provide secrecy, sender authentication, and message integrity](../../assets/net/pdf27043.jpg)

<a id="b15"></a>

[Figure 8.21](net-8-5.md#b16): Alice uses symmetric key cyptography, public key cryptography, a hash function, and a digital signature to provide secrecy, sender authentication, and message integrity

<a id="b17"></a>

The secure e-mail design outlined in [Figure 8.21](net-8-5.md#b16) probably provides satisfactory security for most e-mail users for most occasions. However, there is still one important issue that remains to be addressed. The design in [Figure 8.21](net-8-5.md#b16) requires Alice to obtain Bob’s public key, and requires Bob to obtain Alice’s public key. The distribution of these public keys is a nontrivial problem. For example, Trudy might masquerade as Bob and give Alice her own public key while saying that it is Bob’s public key, enabling her to receive the message meant for Bob. As we learned in [Section 8.3](net-8-3.md), a popular approach for securely distributing public keys is to <em>certify</em> the public keys using a CA.

<a id="b18"></a>

## 8.5.2 PGP

<a id="b19"></a>

Written by Phil Zimmermann in 1991, <strong>Pretty Good Privacy (PGP)</strong> is a nice example of an e-mail encryption scheme. The PGP design is, in essence, the same as the design shown in [Figure 8.21](net-8-5.md#b16). Depending on the version, the PGP software uses MD5 or SHA for calculating the message digest; CAST, triple-DES, or IDEA for symmetric key encryption; and RSA for the public key encryption.

<a id="b20"></a>

When PGP is installed, the software creates a public key pair for the user. The public key can be posted on the user’s Web site or placed in a public key server. The private key is protected by the use of a password. The password has to be entered every time the user accesses the private key. PGP gives the user the option of digitally signing the message, encrypting the message, or both digitally signing and encrypting. [Figure 8.22](net-8-5.md#b22) shows a PGP signed message. This message appears after the MIME header. The encoded data in the message is <span data-gap="855-1">[…]</span>, that is, the digitally signed message digest. As we discussed above, in order for Bob to verify the integrity of the message, he needs to have access to Alice’s public key.

<a id="b21"></a>

[Figure 8.22](net-8-5.md#b22): A PGP signed message

<a id="b22"></a>

```
-----BEGIN PGP SIGNED MESSAGE-----
Hash:  SHA1
Bob:
Can I see you tonight?
Passionately yours, Alice
-----BEGIN PGP SIGNATURE-----
Version: PGP for Personal Privacy 5.0
Charset:  noconv
yhHJRHhGJGhgg/12EpJ+lo8gE4vB3mqJhFEvZP9t6n7G6m5Gw2
-----END PGP SIGNATURE-----
```

<a id="b23"></a>

[Figure 8.23](net-8-5.md#b25) shows a secret PGP message. This message also appears after the MIME header. Of course, the plaintext message is not included within the secret e-mail message. When a sender (such as Alice) wants both confidentiality and integrity, PGP contains a message like that of [Figure 8.23](net-8-5.md#b25) within the message of [Figure 8.22](net-8-5.md#b22).

<a id="b24"></a>

[Figure 8.23](net-8-5.md#b25): A secret PGP message

<a id="b25"></a>

```
-----BEGIN PGP MESSAGE-----
Version: PGP for Personal Privacy 5.0
u2R4d+/jKmn8Bc5+hgDsqAewsDfrGdszX68liKm5F6Gc4sDfcXyt
RfdS10juHgbcfDssWe7/K=lKhnMikLo0+1/BvcX4t==Ujk9PbcD4
Thdf2awQfgHbnmKlok8iy6gThlp
-----END PGP MESSAGE
```

<a id="b26"></a>

PGP also provides a mechanism for public key certification, but the mechanism is quite different from the more conventional CA. PGP public keys are certified by a <em>web of trust</em>. Alice herself can certify any key/username pair when she believes the pair really belong together. In addition, PGP permits Alice to say that she trusts another user to vouch for the authenticity of more keys. Some PGP users sign each other’s keys by holding key-signing parties. Users physically gather, exchange public keys, and certify each other’s keys by signing them with their private keys.

<a id="b27"></a>

OpenPGP \[OpenPGP 2025\] is an open descendent of Zimmerman’s original PHP, providing data confidentiality, digital signatures, and message integrity for email and data files using public key and/or symmetric encryption techniques. OpenPGP is specified in \[RFC 9580\].
