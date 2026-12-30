# 8.3 Message Integrity and Digital Signatures

原版第 830–843 页 · [中文](../zh/net-8-3.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-8-3.html)

参校 · 中文第 8 版第 428 页 · 8.3 报文完整性和数字签名

<a id="b0"></a>

In the previous section, we saw how encryption can be used to provide confidentiality to two communicating entities. In this section, we turn to the equally important cryptography topic of providing <strong>message integrity</strong> (also known as message authentication). Along with message integrity, we will discuss two related topics in this section: digital signatures and end-point authentication.

<a id="b1"></a>

We define the message integrity problem using, once again, Alice and Bob. Suppose Bob receives a message (which may be encrypted or may be in plaintext) and he believes this message was sent by Alice. To authenticate this message, Bob needs to verify:

<a id="b2"></a>

<strong>1.</strong> The message indeed originated from Alice.

<a id="b3"></a>

<strong>2.</strong> The message was not tampered with on its way to Bob.

<a id="b4"></a>

We’ll see in [Sections 8.4](net-8-4.md) through [8.7](net-8-7.md) that this problem of message integrity is a critical concern in just about all secure networking protocols.

<a id="b5"></a>

As a specific example, consider a computer network using a link-state routing algorithm (such as OSPF) for determining routes between each pair of routers in the network (see [Chapter 5](net-5.md)). In a link-state algorithm, each router needs to broadcast a link-state message to all other routers in the network. A router’s link-state message includes a list of its directly connected neighbors and the direct costs to these neighbors. Once a router receives link-state messages from all of the other routers, it can create a complete map of the network, run its least-cost routing algorithm, and configure its forwarding table. One relatively easy attack on the routing algorithm is for Trudy to distribute bogus link-state messages with incorrect link-state information. Thus, the need for message integrity—when router B receives a link-state message from router A, router B should verify that router A actually created the message and, further, that no one tampered with the message in transit.

<a id="b6"></a>

In this section, we describe a popular message integrity technique that is used by many secure networking protocols. But before doing so, we need to cover another important topic in cryptography—cryptographic hash functions.

<a id="b7"></a>

## 8.3.1 Cryptographic Hash Functions

<a id="b8"></a>

As shown in [Figure 8.7](net-8-3.md#b11), a hash function takes an input, $m$, and computes a fixed-size string $H(m)$ known as a hash. The Internet checksum ([Chapter 3](net-3.md)) and CRCs ([Chapter 6](net-6.md)) meet this definition. A <strong>cryptographic hash function</strong> is required to have the following additional property:

<a id="b9"></a>

- It is computationally infeasible to find any two different messages <span data-gap="831-3">[…]</span> and <span data-gap="831-4">[…]</span> such that <span data-gap="831-5">[…]</span>.

<a id="b11"></a>

![Figure 8.7 · Hash functions — A long message m from Bob to Alice, a many-to-one hash function and a fixed-length hash H(m).](../../assets/net/drawings/fig-8-7-en.svg)

<a id="b10"></a>

[Figure 8.7](net-8-3.md#b11): Hash functions

<a id="b12"></a>

Informally, this property means that it is computationally infeasible for an intruder to substitute one message for another message that is protected by the hash function. That is, if <span data-gap="832-1">[…]</span> are the message and the hash of the message created by the sender, then an intruder cannot forge the contents of another message, <span data-gap="832-2">[…]</span>, that has the same hash value as the original message. Let’s convince ourselves that a simple checksum, such as the Internet checksum, would make a poor cryptographic hash function. Rather than performing <span data-gap="832-3">[…]</span> complement arithmetic (as in the Internet checksum), let us compute a checksum by treating each character as a byte and adding the bytes together using <span data-gap="832-4">[…]</span> chunks at a time. Suppose Bob owes Alice <span data-gap="832-5">[…]</span> and sends an IOU to Alice consisting of the text string “`IOU100.99BOB`.” The ASCII representation (in hexadecimal notation) for these letters is `49,4F,55,31,30,30,2E,39,39,42,4F,42`.

<a id="b13"></a>

[Figure 8.8](net-8-3.md#b15) (top) shows that the <span data-gap="832-6">[…]</span> checksum for this message is <span data-gap="832-7">[…]</span> AC. A slightly different message (and a much more costly one for Bob) is shown in the bottom half of [Figure 8.8](net-8-3.md#b15). The messages “`IOU100.99BOB`” and “`IOU900.19BOB`” have the <em>same</em> checksum. Thus, this simple checksum algorithm violates the requirement above. Given the original data, it is simple to find another set of data with the same checksum. Clearly, for security purposes, we are going to need a more powerful hash function than a checksum.

<a id="b15"></a>

| Message | ASCII Representation |   |
| --- | --- | --- |
| `I O U 1` | `49 4F 55 31` |   |
| `0 0 . 9` | `30 30 2E 39` |   |
| `9 B O B` | `39 42 4F 42` |   |
|   | `B2 C1 D2 AC` | Checksum |

<a id="b16"></a>

| Message | ASCII Representation |   |
| --- | --- | --- |
| `I O U 9` | `49 4F 55 39` |   |
| `0 0 . 1` | `30 30 2E 31` |   |
| `9 B O B` | `39 42 4F 42` |   |
|   | `B2 C1 D2 AC` | Checksum |

<a id="b14"></a>

[Figure 8.8](net-8-3.md#b15): Initial message and fraudulent message have the same checksum!

<a id="b17"></a>

The <span style="border-bottom:1px dotted currentColor" data-gap="832-8">MD5</span> hash algorithm of Ron Rivest \[RFC 1321\] is in wide use today. It computes a <span style="border-bottom:1px dotted currentColor" data-gap="832-9">128-bit</span> hash in a four-step process consisting of a padding step (adding a one followed by enough zeros so that the length of the message satisfies certain conditions), an append step (appending a <span style="border-bottom:1px dotted currentColor" data-gap="833-1">64-bit</span> representation of the message length before padding), an initialization of an accumulator, and a final looping step in which the message’s <span style="border-bottom:1px dotted currentColor" data-gap="833-2">16</span>-word blocks are processed (mangled) in four rounds. For a description of <span style="border-bottom:1px dotted currentColor" data-gap="833-3">MD5</span> (including a C source code implementation) see \[RFC 1321\].

<a id="b18"></a>

The second major hash algorithm in use today is the Secure Hash Algorithm (<span style="border-bottom:1px dotted currentColor" data-gap="833-21">SHA-1</span>) \[FIPS 1995\]. This algorithm is based on principles similar to those used in the design of <span style="border-bottom:1px dotted currentColor" data-gap="833-4">MD4</span> \[RFC 1320\], the predecessor to <span style="border-bottom:1px dotted currentColor" data-gap="833-5">MD5</span>. <span style="border-bottom:1px dotted currentColor" data-gap="833-6">SHA-1</span>, a US federal standard, is required for use whenever a cryptographic hash algorithm is needed for federal applications. It produces a <span style="border-bottom:1px dotted currentColor" data-gap="833-7">160-bit</span> message digest. The longer output length makes <span style="border-bottom:1px dotted currentColor" data-gap="833-8">SHA-1</span> more secure.

<a id="b19"></a>

## 8.3.2 Message Authentication Code

<a id="b20"></a>

Let’s now return to the problem of message integrity. Now that we understand hash functions, let’s take a first stab at how we might perform message integrity:

<a id="b21"></a>

<strong>1.</strong> Alice creates message $m$ and calculates the hash $H(m)$ (for example, with <span style="border-bottom:1px dotted currentColor" data-gap="833-11">SHA-1</span>).

<a id="b22"></a>

<strong>2.</strong> Alice then appends $H(m)$ to the message $m$, creating an extended message $(m,H(m))$, and sends the extended message to Bob.

<a id="b23"></a>

<strong>3.</strong> Bob receives an extended message $(m,h)$ and calculates $H(m)$. If $H(m)=h$, Bob concludes that everything is fine.

<a id="b24"></a>

This approach is obviously flawed. Trudy can create a bogus message <span data-gap="833-18">[…]</span> in which she says she is Alice, calculate <span data-gap="833-19">[…]</span>, and send Bob <span data-gap="833-20">[…]</span>. When Bob <span data-gap="833-22">[…]</span>

<a id="b25"></a>

To perform message integrity, in addition to using cryptographic hash functions, Alice and Bob will need a shared secret $s$. This shared secret, which is nothing more than a string of bits, is called the <strong>authentication key</strong>. Using this shared secret, message integrity can be performed as follows:

<a id="b26"></a>

<strong>1.</strong> Alice creates message $m$, concatenates $s$ with $m$ to create $m+s$, and calculates the hash $H(m+s)$ (for example, with <span style="border-bottom:1px dotted currentColor" data-gap="834-7">SHA-1</span>). $H(m+s)$ is called the <strong>message authentication code (MAC)</strong>.

<a id="b27"></a>

<strong>2.</strong> Alice then appends the MAC to the message $m$, creating an extended message $(m,H(m+s))$, and sends the extended message to Bob.

<a id="b28"></a>

<strong>3.</strong> Bob receives an extended message $(m,h)$ and knowing $s$, calculates the MAC $H(m+s)$. If $H(m+s)=h$, Bob concludes that everything is fine.

<a id="b29"></a>

A summary of the procedure is shown in [Figure 8.9](net-8-3.md#b31). Readers should note that the MAC here (standing for “message authentication code”) is not the same MAC used in link-layer protocols (standing for “medium access control”)!

<a id="b31"></a>

![Figure 8.9 · Message authentication code (MAC) — The diagram shows message m, shared secret s, two H(·) boxes, the Internet and a comparison diamond.](../../assets/net/drawings/fig-8-9-en.svg)

<a id="b30"></a>

[Figure 8.9](net-8-3.md#b31): Message authentication code (MAC)

<a id="b32"></a>

One nice feature of a MAC is that it does not require an encryption algorithm. Indeed, in many applications, including the link-state routing algorithm described earlier, communicating entities are only concerned with message integrity and are not concerned with message confidentiality. Using a MAC, the entities can authenticate the messages they send to each other without having to integrate complex encryption algorithms into the integrity process.

<a id="b33"></a>

As you might expect, a number of different standards for MACs have been proposed over the years. The most popular standard today is <strong>HMAC</strong>, which can be used either with MD5 or SHA-1. HMAC actually runs data and the authentication key through the hash function twice \[Kaufman 2002; RFC 2104\].

<a id="b34"></a>

There still remains an important issue. How do we distribute the shared authentication key to the communicating entities? For example, in the link-state routing algorithm, we would somehow need to distribute the secret authentication key to each of the routers in the autonomous system. (Note that the routers can all use the same authentication key.) A network administrator could actually accomplish this by physically visiting each of the routers. Or, if the network administrator is a lazy guy, and if each router has its own public key, the network administrator could distribute the authentication key to any one of the routers by encrypting it with the router’s public key and then sending the encrypted key over the network to the router.

<a id="b35"></a>

## 8.3.3 Digital Signatures

<a id="b36"></a>

Think of the number of the times you’ve signed your name to a piece of paper during the last week. You sign checks, credit card receipts, legal documents, and letters. Your signature attests to the fact that you (as opposed to someone else) have acknowledged and/or agreed with the document’s contents. In a digital world, one often wants to indicate the owner or creator of a document, or to signify one’s agreement with a document’s content. A <strong>digital signature</strong> is a cryptographic technique for achieving these goals in a digital world.

<a id="b37"></a>

Just as with handwritten signatures, digital signing should be done in a way that is verifiable and nonforgeable. That is, it must be possible to prove that a document signed by an individual was indeed signed by that individual (the signature must be verifiable) and that <em>only</em> that individual could have signed the document (the signature cannot be forged).

<a id="b38"></a>

Let’s now consider how we might design a digital signature scheme. Observe that when Bob signs a message, Bob must put something on the message that is unique to him. Bob could consider attaching a MAC for the signature, where the MAC is created by appending his key (unique to him) to the message, and then taking the hash. But for Alice to verify the signature, she must also have a copy of the key, in which case the key would not be unique to Bob. Thus, MACs are not going to get the job done here.

<a id="b39"></a>

Recall that with public-key cryptography, Bob has both a public and private key, with both of these keys being unique to Bob. Thus, public-key cryptography is an excellent candidate for providing digital signatures. Let us now examine how it is done.

<a id="b40"></a>

Suppose that Bob wants to digitally sign a document, <em>m</em>. We can think of the document as a file or a message that Bob is going to sign and send. As shown in [Figure 8.10](net-8-3.md#b42), to sign this document, Bob simply uses his private key, $K_B^-$, to compute $K_B^-(m)$. At first, it might seem odd that Bob is using his private key (which, as we saw in [Section 8.2](net-8-2.md), was used to decrypt a message that had been encrypted with his public key) to sign a document. But recall that encryption and decryption are nothing more than mathematical operations (exponentiation to the power of $e$ or $d$ in RSA; see [Section 8.2](net-8-2.md)) and recall that Bob’s goal is not to scramble or obscure the contents of the document, but rather to sign the document in a manner that is verifiable and nonforgeable. Bob’s digital signature of the document is $K_B^-(m)$.

<a id="b42"></a>

![Figure 8.10 · Creating a digital signature for a document — Bob’s message m to Alice, an encryption algorithm, Bob’s private key and a signed message.](../../assets/net/drawings/fig-8-10-en.svg)

<a id="b41"></a>

[Figure 8.10](net-8-3.md#b42): Creating a digital signature for a document

<a id="b43"></a>

Does the digital signature $K_B^-(m)$ meet our requirements of being verifiable and nonforgeable? Suppose Alice has $m$ and $K_B^-(m)$. She wants to prove in court (being litigious) that Bob had indeed signed the document and was the only person who could have possibly signed the document. Alice takes Bob’s public key, $K_B^+$, and applies it to the digital signature, $K_B^-(m)$, associated with the document, $m$. That is, she computes $K_B^+(K_B^-(m))$, and voilà, with a dramatic flurry, she produces $m$, which exactly matches the original document! Alice then argues that only Bob could have signed the document, for the following reasons:

<a id="b44"></a>

- Whoever signed the message must have used the private key, $K_B^-$, in computing the signature $K_B^-(m)$, such that $K_B^+(K_B^-(m))=m$.

<a id="b45"></a>

- The only person who could have known the private key, $K_B^-$, is Bob. Recall from our discussion of RSA in [Section 8.2](net-8-2.md) that knowing the public key, $K_B^+$, is of no help in learning the private key, $K_B^-$. Therefore, the only person who could know $K_B^-$ is the person who generated the pair of keys, $(K_B^+,K_B^-)$, in the first place, Bob. (Note that this assumes, though, that Bob has not given $K_B^-$ to anyone, nor has anyone stolen $K_B^-$ from Bob.)

<a id="b46"></a>

It is also important to note that if the original document, <span data-gap="837-19">[…]</span>, is ever modified to some alternate form, <span data-gap="837-20">[…]</span>, the signature that Bob created for <span data-gap="837-21">[…]</span> will not be valid for <span data-gap="837-22">[…]</span>, since <span data-gap="837-23">[…]</span> does not equal <span data-gap="837-24">[…]</span>. Thus, we see that digital signatures also provide message integrity, allowing the receiver to verify that the message was unaltered as well as the source of the message.

<a id="b47"></a>

One concern with signing data by encryption is that encryption and decryption are computationally expensive. Given the overheads of encryption and decryption, signing data via complete encryption/decryption can be overkill. A more efficient approach is to introduce hash functions into the digital signature. Recall from [Section 8.3.2](net-8-3.md#b19) that a hash algorithm takes a message, $m$, of arbitrary length and computes a fixed-length “fingerprint” of the message, denoted by $H(m)$. Using a hash function, Bob signs the hash of a message rather than the message itself, that is, Bob calculates $K_B^-(H(m))$. Since $H(m)$ is generally much smaller than the original message $m$, the computational effort required to create the digital signature is substantially reduced.

<a id="b48"></a>

In the context of Bob sending a message to Alice, [Figure 8.11](net-8-3.md#b50) provides a summary of the operational procedure of creating a digital signature. Bob puts his original long message through a hash function. He then digitally signs the resulting hash with his private key. The original message (in cleartext) along with the digitally signed message digest (henceforth referred to as the digital signature) is then sent to Alice. [Figure 8.12](net-8-3.md#b52) provides a summary of the operational procedure of the signature. Alice applies the sender’s public key to the message to obtain a hash result. Alice also applies the hash function to the cleartext message to obtain a second hash result. If the two hashes match, then Alice can be sure about the integrity and author of the message.

<a id="b50"></a>

![Figure 8.11 · Sending a digitally signed message — Bob’s long message to Alice, a fixed-length hash and a signed hash. The message and signature point to the package for Alice.](../../assets/net/drawings/fig-8-11-en.svg)

<a id="b49"></a>

[Figure 8.11](net-8-3.md#b50): Sending a digitally signed message

<a id="b52"></a>

![Figure 8.12 · Verifying a signed message — Alice receives the long message and signed hash. The diamond in the lower right compares the two fixed-length hashes.](../../assets/net/drawings/fig-8-12-en.svg)

<a id="b51"></a>

[Figure 8.12](net-8-3.md#b52): Verifying a signed message

<a id="b53"></a>

Before moving on, let’s briefly compare digital signatures with MACs, since they have parallels, but also have important subtle differences. Both digital signatures and MACs start with a message (or a document). To create a MAC out of the message, we append an authentication key to the message, and then take the hash of the result. Note that neither public key nor symmetric key encryption is involved in creating the MAC. To create a digital signature, we first take the hash of the message and then encrypt the message with our private key (using public key cryptography). Thus, a digital signature is a “heavier” technique, since it requires an underlying Public Key Infrastructure (PKI) with certification authorities as described below. We’ll see in [Section 8.4](net-8-4.md) that PGP—a popular secure e-mail system—uses digital signatures for message integrity. We’ve seen already that OSPF uses MACs for message integrity. We’ll see in [Sections 8.5](net-8-5.md) and [8.6](net-8-6.md) that MACs are also used for popular transport-layer and network-layer security protocols.

> See also  [Section 8.5.2](net-8-5.md#b18) An example of a signed PGP message · [Section 8.6](net-8-6.md) Message authentication at the transport layer · [Section 8.7](net-8-7.md) Message authentication at the network layer

<a id="b54"></a>

### Public Key Certification

<a id="b55"></a>

An important application of digital signatures is <strong>public key certification</strong>, that is, certifying that a public key belongs to a specific entity. Public key certification is used in many popular secure networking protocols, including IPsec and TLS.

<a id="b56"></a>

To gain insight into this problem, let’s consider an Internet-commerce version of the classic “pizza prank.” Alice is in the pizza delivery business and accepts orders over the Internet. Bob, a pizza lover, sends Alice a plaintext message that includes his home address and the type of pizza he wants. In this message, Bob also includes a digital signature (that is, a signed hash of the original plaintext message) to prove to Alice that he is the true source of the message. To verify the signature, Alice obtains Bob’s public key (perhaps from a public key server or from the e-mail message) and checks the digital signature. In this manner she makes sure that Bob, rather than some adolescent prankster, placed the order.

<a id="b57"></a>

This all sounds fine until clever Trudy comes along. As shown in [Figure 8.13](net-8-3.md#b59), Trudy is indulging in a prank. She sends a message to Alice in which she says she is Bob, gives Bob’s home address, and orders a pizza. In this message she also includes her (Trudy’s) public key, although Alice naturally assumes it is Bob’s public key. Trudy also attaches a digital signature, which was created with her own (Trudy’s) private key. After receiving the message, Alice applies Trudy’s public key (thinking that it is Bob’s) to the digital signature and concludes that the plaintext message was indeed created by Bob. Bob will be very surprised when the delivery person brings a pizza with pepperoni and anchovies to his home!

<a id="b59"></a>

![Figure 8.13 · Trudy masquerades as Bob using public key cryptography — Trudy’s letter bears Bob’s name. The illustration shows Alice, the mailbox, a signed message digest and a puzzled Bob with a pizza.](../../assets/net/drawings/fig-8-13-en.svg)

<a id="b58"></a>

[Figure 8.13](net-8-3.md#b59): Trudy masquerades as Bob using public key cryptography

<a id="b60"></a>

We see from this example that for public key cryptography to be useful, you need to be able to verify that you have the actual public key of the entity (person, router, browser, and so on) with whom you want to communicate. For example, when Alice wants to communicate with Bob using public key cryptography, she needs to verify that the public key that is supposed to be Bob’s is indeed Bob’s.

<a id="b61"></a>

Binding a public key to a particular entity is typically done by a <strong>Certification Authority (CA)</strong>, whose job is to validate identities and issue certificates. A CA has the following roles:

<a id="b62"></a>

<strong>1.</strong> A CA verifies that an entity (a person, a router, and so on) is who it says it is. There are no mandated procedures for how certification is done. When dealing with a CA, one must trust the CA to have performed a suitably rigorous identity verification. For example, if Trudy were able to walk into the Fly-by-Night CA and simply announce “I am Alice” and receive certificates associated with the identity of Alice, then one shouldn’t put much faith in public keys certified by the Fly-by-Night CA. On the other hand, one might (or might not!) be more willing to trust a CA that is part of a federal or state program. You can trust the identity associated with a public key only to the extent to which you can trust a CA and its identity verification techniques. What a tangled web of trust we spin!

<a id="b63"></a>

<strong>2.</strong> Once the CA verifies the identity of the entity, the CA creates a <strong>certificate</strong> that binds the public key of the entity to the identity. The certificate contains the public key and globally unique identifying information about the owner of the public key (for example, a human name or an IP address). The certificate is digitally signed by the CA. These steps are shown in [Figure 8.14](net-8-3.md#b65).

<a id="b65"></a>

![Figure 8.14 · Bob has his public key certified by the CA — Bob, the Certification Authority (CA), the CA’s private key and Bob’s signed certificate containing his public key.](../../assets/net/drawings/fig-8-14-en.svg)

<a id="b64"></a>

[Figure 8.14](net-8-3.md#b65): Bob has his public key certified by the CA

<a id="b66"></a>

Let us now see how certificates can be used to combat pizza-ordering pranksters, like Trudy, and other undesirables. When Bob places his order he also sends his CA-signed certificate. Alice uses the CA’s public key to check the validity of Bob’s certificate and extract Bob’s public key.

<a id="b67"></a>

Both the International Telecommunication Union (ITU) and the IETF have developed standards for CAs. ITU <span style="border-bottom:1px dotted currentColor" data-gap="842-1">X.509</span> \[ITU 2005a\] specifies an authentication service as well as a specific syntax for certificates. \[RFC 1422\] describes CA-based key management for use with secure Internet e-mail. It is compatible with <span style="border-bottom:1px dotted currentColor" data-gap="842-2">X.509</span> but goes beyond <span style="border-bottom:1px dotted currentColor" data-gap="842-3">X.509</span> by establishing procedures and conventions for a key management architecture. [Table 8.4](net-8-3.md#b68) describes some of the important fields in a certificate.

<a id="b68"></a>

Table 8.4: Selected fields in an X.509 and RFC 1422 public key

<a id="b69"></a>

| Field Name | Description |
| --- | --- |
| Version | Version number of specification |
| Serial number | CA-issued unique identifier for a certificate |
| Signature | Specifies the algorithm used by CA to sign this certificate |
| Issuer name | Identity of CA issuing this certificate, in distinguished name (DN) \[RFC 4514\] format |
| Validity period | Start and end of period of validity for certificate |
| Subject name | Identity of entity whose public key is associated with this certificate, in DN format |
| Subject public key | The subject’s public key as well indication of the public key algorithm (and algorithm parameters) to be used with this key |
