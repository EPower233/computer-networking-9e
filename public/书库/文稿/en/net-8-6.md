# 8.6 Securing TCP and HTTP Connections: TLS

原版第 857–867 页 · [中文](../zh/net-8-6.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-8-6.html)

参校 · 中文第 8 版第 442 页 · 8.6 使 TCP 连接安全的 TLS

<a id="b0"></a>

In the previous section, we saw how cryptographic techniques can provide confidentiality, data integrity, and end-point authentication to a specific application, namely, e-mail. In this section, we’ll drop down a layer in the protocol stack and examine how cryptography can enhance TCP and HTTP with security services, including confidentiality, data integrity, and end-point authentication. The protocol that provides these security services is known as the <strong>Transport Layer Security (TLS)</strong> protocol.

<a id="b1"></a>

Recall that we learned in [Section 2.2.6](net-2-2.md#b87) that, strictly speaking, TLS is an application-layer protocol that provides security services between the client and server processes using TLS. Historically, TLS has been implemented on top of TCP, securing the underlying process-to-process services provided by TCP. We learned in [Section 2.2.6](net-2-2.md#b87) that TLS is now also run on top of UDP as part of the QUIC protocol, which provides transport services for <span style="border-bottom:1px dotted currentColor" data-gap="857-1">HTTP/3</span>.

> See also  [Section 2.2.7](net-2-2.md#b100) Where TLS fits in the stack and how QUIC integrates it

<a id="b2"></a>

TLS has its roots in the earlier Secure Socket Layer (SSL) protocol that was published and developed for Netscape. Indeed, RFC 2246, which specified <span data-gap="857-2">[…]</span> noted “The differences between this protocol and <span style="border-bottom:1px dotted currentColor" data-gap="857-3">SSL 3.0</span> are not dramatic.” We briefly note that the basic ideas behind securing TCP had predated Netscape’s work (e.g., see \[Woo1994\]).

<a id="b3"></a>

TLS enjoys broad deployment. TLS is supported by all popular Web browsers and Web servers, is used by default in <span data-gap="857-4">[…]</span>, and is used by Gmail and essentially all Internet commerce sites (including Amazon, eBay, and TaoBao). Hundreds of billions of dollars are spent over TLS every year. In fact, if you have ever purchased anything over the Internet with your credit card, the communication between your browser and the server for this purchase almost certainly went over TLS. (You can identify that TLS is being used by your browser when the URL begins with “https:” rather than “http:”.) The current version of TLS is <span style="border-bottom:1px dotted currentColor" data-gap="858-1">TLS 1.3</span>, specified in RFC 8446. <span style="border-bottom:1px dotted currentColor" data-gap="858-2">TLS 1.3</span> improves over earlier versions by introducing faster initial handshakes (as discussed in [Section 2.2.6](net-2-2.md#b87)) and by removing older and less secure cryptographic algorithms and procedures.

> See also  [Section 2.2.7](net-2-2.md#b100) Handshake latency when QUIC integrates TLS 1.3

<a id="b4"></a>

To understand the need for TLS, let’s walk through a typical Internet commerce scenario. Bob is surfing the Web and arrives at the Alice Incorporated site, which is selling perfume. The Alice Incorporated site displays a form in which Bob is supposed to enter the type of perfume and quantity desired, his address, and his payment card number. Bob enters this information, clicks on Submit, and expects to receive (via ordinary postal mail) the purchased perfumes; he also expects to receive a charge for his order in his next payment card statement. This all sounds good, but if no security measures are taken, Bob could be in for a few surprises.

<a id="b5"></a>

- If no confidentiality (encryption) is used, an intruder could intercept Bob’s order and obtain his payment card information. The intruder could then make purchases at Bob’s expense.

<a id="b6"></a>

- If no data integrity is used, an intruder could modify Bob’s order, having him purchase ten times more bottles of perfume than desired.

<a id="b7"></a>

- Finally, if no server authentication is used, a server could display Alice Incorporated’s famous logo when in actuality the site maintained by Trudy, who is masquerading as Alice Incorporated. After receiving Bob’s order, Trudy could take Bob’s money and run. Or Trudy could carry out an identity theft by collecting Bob’s name, address, and credit card number.

<a id="b8"></a>

TLS addresses these issues by providing confidentiality, data integrity, server authentication, and client authentication to applications running above it.

<a id="b9"></a>

## 8.6.1 The Big Picture

<a id="b10"></a>

We begin by describing a simplified version of TLS, one that will allow us to get a big-picture understanding of the <em>why</em> and <em>how</em> of TLS. We will refer to this simplified version of TLS as “almost-TLS.” After describing almost-TLS, in the next subsection we’ll then describe the real TLS, filling in the details. Almost-TLS (and TLS) has three phases: <em>handshake</em>, <em>key derivation</em>, and <em>data transfer</em>. We now describe these three phases for a communication session between a client (Bob) and a server (Alice), with Alice having a private/public key pair and a certificate that binds her identity to her public key. We’ll describe TLS in the context of securing TCP connections, but recall that TLS is also used in QUIC to secure process-to-process communication over UDP as well.

<a id="b11"></a>

### Handshake

<a id="b12"></a>

During the handshake phase, Bob needs to (a) establish a TCP connection with Alice, (b) verify that Alice is <em>really</em> Alice, and (c) send Alice a master secret key, which will be used by both Alice and Bob to generate all the symmetric keys they need for the TLS session. These three steps are shown in [Figure 8.24](net-8-6.md#b14). Note that once the TCP connection is established, Bob sends Alice a hello message. Alice then responds with her certificate, which contains her public key. As discussed in [Section 8.3](net-8-3.md), because the certificate has been certified by a CA, Bob knows for sure that the public key in the certificate belongs to Alice. Bob then generates a Master Secret (MS) (which will only be used for this TLS session), encrypts the MS with Alice’s public key to create the Encrypted Master Secret (EMS), and sends the EMS to Alice. Alice decrypts the EMS with her private key to get the MS. After this phase, both Bob and Alice (and no one else) know the master secret for this TLS session.

<a id="b14"></a>

![Figure 8.24 · The almost-TLS handshake, beginning with a TCP connection — TCP connection, TLS hello and certificate, generation and transmission of the master secret.](../../assets/net/drawings/fig-8-24-en.svg)

<a id="b13"></a>

[Figure 8.24](net-8-6.md#b14): The almost-TLS handshake, beginning with a TCP connection

<a id="b15"></a>

### Key Derivation

<a id="b16"></a>

In principle, the MS, now shared by Bob and Alice, could be used as the symmetric session key for all subsequent encryption and data integrity checking. It is, however, generally considered safer for Alice and Bob to each use different cryptographic keys, and also to use different keys for encryption and integrity checking. Thus, both Alice and Bob use the MS to generate four keys:

<a id="b17"></a>

- $E_B\colon\ \text{session}$ encryption key for data sent from Bob to Alice

<a id="b18"></a>

- $M_B\colon\ \text{session}$ HMAC key for data sent from Bob to Alice, where HMAC \[RFC 2104\] is a standardized hashed message authentication code (MAC) that we encountered in [Section 8.3.2](net-8-3.md#b19)

<a id="b19"></a>

- $E_A\colon\ \text{session}$ encryption key for data sent from Alice to Bob

<a id="b20"></a>

- $M_A\colon\ \text{session}$ HMAC key for data sent from Alice to Bob

<a id="b21"></a>

Alice and Bob each generate the four keys from the MS. This could be done by simply slicing the MS into four keys. (But in <em>reality</em> TLS it is a little more complicated, as we’ll see.) At the end of the key derivation phase, both Alice and Bob have all four keys. The two encryption keys will be used to encrypt data; the two HMAC keys will be used to verify the integrity of the data.

<a id="b22"></a>

### Data Transfer

<a id="b23"></a>

Now that Alice and Bob share the same four session keys ($E_B$, $M_B$, $E_A$, and $M_A$), they can start to send secured data to each other over the TCP connection. Since TCP is a byte-stream protocol, a natural approach would be for TLS to encrypt application data on the fly and then pass the encrypted data on the fly to TCP. But if we were to do this, where would we put the HMAC for the integrity check? We certainly do not want to wait until the end of the TCP session to verify the integrity of all of Bob’s data that was sent over the entire session! To address this issue, TLS breaks the data stream into records, appends an HMAC to each record for integrity checking, and then encrypts the $\text{record}+\text{HMAC}$. To create the HMAC, Bob inputs the record data along with the key $M_B$ into a hash function, as discussed in [Section 8.3](net-8-3.md). To encrypt the package $\text{record}+\text{HMAC}$, Bob uses his session encryption key $E_B$. This encrypted package is then passed to TCP for transport over the Internet.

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

The solution to this problem, as you probably guessed, is to use sequence numbers. TLS does this as follows. Bob maintains a sequence number counter, which begins at zero and is incremented for each TLS record he sends. Bob doesn’t actually include a sequence number in the record itself, but when he calculates the HMAC, he includes the sequence number in the HMAC calculation. Thus, the HMAC is now a hash of the data plus the HMAC key <span data-gap="862-1">[…]</span> <em>plus the current sequence number</em>. Alice tracks Bob’s sequence numbers, allowing her to verify the data integrity of a record by including the appropriate sequence number in the HMAC calculation. This use of TLS sequence numbers prevents Trudy from carrying out a woman-in-the-middle attack, such as reordering or replaying segments. (Why?)

<a id="b31"></a>

### TLS Record

<a id="b32"></a>

The almost-TLS record is shown in [Figure 8.25](net-8-6.md#b34). The record consists of a type field, version field, length field, data field, and HMAC field. Note that the first three fields are not encrypted. The type field indicates whether the record is a handshake message or a message that contains application data. It is also used to close the TLS connection, as discussed below. TLS at the receiving end uses the length field to extract the TLS records out of the incoming TCP byte stream. The version field is self-explanatory.

<a id="b34"></a>

<table><thead><tr><th>Type</th><th>Version</th><th>Length</th><th>Data</th><th>HMAC</th></tr></thead><tbody><tr><td colspan="3"></td><td colspan="2">Encrypted with <i>E</i><sub>B</sub></td></tr></tbody></table>

<a id="b33"></a>

[Figure 8.25](net-8-6.md#b34): Record format for almost-TLS

<a id="b35"></a>

## 8.6.2 A More Complete Picture: TLS 1.3

<a id="b36"></a>

The previous subsection covered the almost-TLS protocol and provided a basic understanding of the why and how of TLS. With this basic understanding, we can now dig a little deeper and examine the essentials of the actual TLS protocol. In parallel to reading this description of the TLS protocol, you are encouraged to complete the Wireshark TLS lab, available at the textbook’ s Web site.

<a id="b37"></a>

The TLS protocol has undergone a number of changes as it has evolved from <span data-gap="863-1">[…]</span> to <span data-gap="863-2">[…]</span> to <span data-gap="863-3">[…]</span> and now to <span style="border-bottom:1px dotted currentColor" data-gap="863-4">TLS 1.3</span> \[RFC 8446\]. Some of these changes have been introduced as a result of security flaws found in earlier versions or to implement emerging best practices in security. Other changes have been introduced to improve TLS performance, in particular to minimize the number of RTTs needed to establish a TLS connection—a theme that we encountered earlier when we studied the evolution of the HTTP protocol in [Chapter 2](net-2.md). Despite these changes, the goal of TLS has remained the same—to provide confidentiality, data integrity, and authentication to the client and server processes communicating via TLS. And as we’ll see, TLS does so using the foundational cryptographic security techniques that we studied earlier in this chapter.

<a id="b38"></a>

### TLS 1.3 Handshake

<a id="b39"></a>

The goal of the <span style="border-bottom:1px dotted currentColor" data-gap="863-5">TLS 1.3</span> handshake is for the client and server to securely agree on the cipher suite that will be used to provide confidentiality, data integrity, and authentication; to perform authentication; and to agree on a new shared Master Secret known as an ephemeral key. This ephemeral key is then used to derive other shared keys that are used later in the TLS-protected session. The common case <span style="border-bottom:1px dotted currentColor" data-gap="863-6">TLS 1.3</span> handshake has the following steps:

<a id="b40"></a>

- <strong><em>Client Hello.</em></strong> In the Client Hello message, the client indicates the TLS version number <span data-gap="864-1">[…]</span>, the choice of one of three cipher suites and parameters, and a nonce to avoid replay attacks. The pieces of a cipher suite are: (i) a key exchange technique that is used to generate a Master Secret, and a SHA hashing algorithm to be used following the handshake to derive additional keys from the Master Secret; (ii) an Authenticated Encryption with Associated Data (AEAD) algorithm to be used during data transfer. Rather than using separate encryption and message integrity algorithms, the single AEAD provides both confidentiality and integrity for transmitted data, using (AES or ChaCha20) for encryption. For generating the Master Secret, in all cases a variation of the Diffie-Hellman (DH) key agreement, studied in [Section 8.2.2](net-8-2.md#b43), is used.

<a id="b41"></a>

- <strong><em>Server Hello, Finished.</em></strong> The <span style="border-bottom:1px dotted currentColor" data-gap="864-2">TLS 1.3</span> server says “hello” followed by an immediate “goodbye.” The server Hello message includes the server’s certificate, chosen cipher suite, and a server-generated nonce. Since the client Hello message contains the client’s (public) values needed for DH key agreement, the server generates its own public and private DH values and then generates the shared Master Secret from the client’s public value and its own private DH value. It includes its public DH values in the Server Hello message to the client.

<a id="b42"></a>

- <strong><em>Client Finished.</em></strong> The client verifies the signature and certificate and generates its own copy of the Master Secret from its private DH key-agreement values and the received server public DH value. The Finished message contains a signed hash of the Client and Server Hello messages to verify that these messages have been received and have not been tampered with. The Finish message itself is encrypted and signed using a key derived from the Master Secret.

<a id="b43"></a>

Once the Client Finished message has been sent, the client can immediately send application messages (e.g., an HTTP GET message) to the server, with these messages and replies now being protected by TLS. As shown in [Figure 8.26](net-8-6.md#b45), only a single RTT is required by <span style="border-bottom:1px dotted currentColor" data-gap="865-1">TLS 1.3</span>—a decrease from the two or more RTTs needed by earlier TLS versions.

<a id="b45"></a>

![Figure 8.26 · TLS 1.3 Handshake — TLS 1.3 handshake messages between client and server.](../../assets/net/drawings/fig-8-26-en.svg)

<a id="b44"></a>

[Figure 8.26](net-8-6.md#b45): TLS 1.3 Handshake

<a id="b46"></a>

When <span style="border-bottom:1px dotted currentColor" data-gap="865-2">TLS 1.3</span> is run on top of TCP, a TCP connection must first be established before the TCP handshake can proceed. Thus, when running <span style="border-bottom:1px dotted currentColor" data-gap="865-3">TLS 1.3</span> over TCP, two RTTs are needed before the client can begin to send data (such as the initial HTTP request message). In contrast, when using QUIC, <span style="border-bottom:1px dotted currentColor" data-gap="865-4">TLS 1.3</span> does not run on top of QUIC but is instead <em>integrated</em> into it. Within QUIC, the <span style="border-bottom:1px dotted currentColor" data-gap="865-5">TLS 1.3</span> Client Hello message is part of the QUIC connection establishment message, which is sent over UDP. Thus, when using QUIC, the client needs to wait only one RTT before it can start to send data to the server. With QUIC, it is also possible for <em>zero</em> RTTs to be needed (i.e., a client can immediately begin sending TLS-protected data to a client) in the case that the client and server have previously communicated and had agreed then on TLS parameters to be used in a future TLS connection.

<a id="b47"></a>

You may be wondering why there are nonces In the TLS handshake. Don’t sequence numbers suffice for preventing the segment replay attack? The answer is yes, but they don’t alone prevent the “connection replay attack.” Consider the following connection replay attack. Suppose Trudy sniffs all messages between Alice and Bob. The next day, Trudy masquerades as Bob and sends to Alice exactly the same sequence of messages that Bob sent to Alice on the previous day. If Alice doesn’t use nonces, she will respond with exactly the same sequence of messages she sent the previous day. Alice will not suspect any funny business, as each message she receives will pass the integrity check. If Alice is an e-commerce server, she will think that Bob is placing a second order (for exactly the same thing). On the other hand, by including a nonce in the protocol, Alice will send different nonces for each TCP session, causing the encryption keys to be different on the two days. Therefore, when Alice receives played-back TLS records from Trudy, the records will fail the integrity checks, and the bogus e-commerce transaction will not succeed. In summary, in TLS, nonces are used to defend against the “connection replay attack” and sequence numbers are used to defend against replaying individual packets during an ongoing session.

<a id="b48"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="866-1">TLS 1.3</span> records containing TLS handshake messages and subsequent application-layer data have the format shown for the almost-TLS record in [Figure 8.25](net-8-6.md#b34), except that an explicit HMAC is not needed, due to the AEAD algorithm that provides both confidentiality and integrity for transmitted data.

<a id="b49"></a>

### Connection Closure

<a id="b50"></a>

At some point, either Bob or Alice will want to end the TLS session. One approach would be to let Bob end the TLS session by simply terminating the underlying TCP connection—that is, by having Bob send a TCP FIN segment to Alice. But such a naive design sets the stage for the <em>truncation attack</em> whereby Trudy once again gets in the middle of an ongoing TLS session and ends the session early with a TCP FIN. If Trudy were to do this, Alice would think she received all of Bob’s data when actuality she only received a portion of it. The solution to this problem is to indicate in the type field whether the record serves to terminate the TLS session. By including such a field, if Alice were to receive a TCP FIN before receiving a closure TLS record, she would know that something funny was going on.

<a id="b51"></a>

This completes our introduction to TLS. We’ve seen that it uses many of the cryptography principles discussed in [Sections 8.2](net-8-2.md) and [8.3](net-8-3.md). Readers who want to explore TLS on yet a deeper level can read Rescorla’s foundational book on SSL/TLS \[Rescorla 2001\] as well as more recent updates regarding <span style="border-bottom:1px dotted currentColor" data-gap="867-1">TLS 1.3</span> <span style="border-bottom:1px dotted currentColor" data-gap="867-2">specifically \[Cloudflare TLS 2018, Cloudflare TLS 2025\].</span>
