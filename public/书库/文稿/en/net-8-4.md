# 8.4 End-Point Authentication

原版第 844–849 页 · [中文](../zh/net-8-4.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-8-4.html)

参校 · 中文第 8 版第 436 页 · 8.4 端点鉴别

<a id="b0"></a>

<strong>End-point authentication</strong> is the process of one entity proving its identity to another entity over a computer network, for example, a user proving its identity to an e-mail server. As humans, we authenticate each other in many ways: We recognize each other’s faces when we meet, we recognize each other’s voices on the telephone, we are authenticated by the customs official who checks us against the picture on our passport.

<a id="b1"></a>

In this section, we consider how one party can authenticate another party when the two are communicating over a network. We focus here on authenticating a “live” party, at the point in time when communication is actually occurring. A concrete example is a user authenticating him or herself to an e-mail server. This is a subtly different problem from proving that a message received at some point in the past did indeed come from that claimed sender, as studied in [Section 8.3](net-8-3.md).

<a id="b2"></a>

When performing authentication over the network, the communicating parties cannot rely on biometric information, such as a visual appearance or a voiceprint. Indeed, we will see in our later case studies that it is often network elements such as routers and client/server processes that must authenticate each other. Here, authentication must be done solely on the basis of messages and data exchanged as part of an <strong>authentication protocol</strong>. Typically, an authentication protocol would run <em>before</em> the two communicating parties run some other protocol (for example, a reliable data transfer protocol, a routing information exchange protocol, or an e-mail protocol). The authentication protocol first establishes the identities of the parties to each other’s satisfaction; only after authentication do the parties get down to the work at hand.

<a id="b3"></a>

As in the case of our development of a reliable data transfer (rdt) protocol in [Chapter 3](net-3.md), we will find it instructive here to develop various versions of an authentication protocol, which we will call <strong>ap</strong> (authentication protocol), and poke holes in each version as we proceed. (If you enjoy this stepwise evolution of a design, you might also enjoy \[Bryant 1988\], which recounts a fictitious narrative between designers of an open-network authentication system, and their discovery of the many subtle issues involved.)

<a id="b4"></a>

Let’s assume that Alice needs to authenticate herself to Bob.

<a id="b5"></a>

Perhaps the simplest authentication protocol we can imagine is one where Alice simply sends a message to Bob saying she is Alice. This protocol is shown in [Figure 8.15](net-8-4.md#b7). The flaw here is obvious—there is no way for Bob actually to know that the person sending the message “I am Alice” is indeed Alice. For example, Trudy (the intruder) could just as well send such a message.

<a id="b7"></a>

![Figure 8.15 · Protocol ap1.0 and a failure scenario — The two panels show the message “I am Alice”.](../../assets/net/drawings/fig-8-15-en.svg)

<a id="b6"></a>

[Figure 8.15](net-8-4.md#b7): Protocol <em>ap1.0</em> and a failure scenario

<a id="b8"></a>

### Authentication Protocol ap2.0

<a id="b9"></a>

If Alice has a well-known network address (e.g., an IP address) from which she always communicates, Bob could attempt to authenticate Alice by verifying that the source address on the IP datagram carrying the authentication message matches Alice’s well-known address. In this case, Alice would be authenticated. This might stop a very network-naive intruder from impersonating Alice, but it wouldn’t stop the determined student studying this book, or many others!

<a id="b10"></a>

From our study of the network and data link layers, we know that it is not that hard (for example, if one had access to the operating system code and could build one’s own operating system kernel, as is the case with Linux and several other freely available operating systems) to create an IP datagram, put whatever IP source address we want (for example, Alice’s well-known IP address) into the IP datagram, and send the datagram over the link-layer protocol to the first-hop router. From then on, the incorrectly source-addressed datagram would be dutifully forwarded to Bob. This approach, shown in [Figure 8.16](net-8-4.md#b12), is a form of IP spoofing. IP spoofing can be avoided if Trudy’s first-hop router is configured to forward only datagrams containing Trudy’s IP source address \[RFC 2827\]. However, this capability is not universally deployed or enforced. Bob would thus be foolish to assume that Trudy’s network manager (who might be Trudy herself) had configured Trudy’s first-hop router to forward only appropriately addressed datagrams.

<a id="b12"></a>

![Figure 8.16 · Protocol ap2.0 and a failure scenario — The two panels show “I am Alice” and Alice’s IP address.](../../assets/net/drawings/fig-8-16-en.svg)

<a id="b11"></a>

[Figure 8.16](net-8-4.md#b12): Protocol <em>ap2.0</em> and a failure scenario

<a id="b13"></a>

### Authentication Protocol ap3.0

<a id="b14"></a>

One classic approach to authentication is to use a secret password. The password is a shared secret between the authenticator and the person being authenticated. Gmail, Facebook, telnet, FTP, and many other services use password authentication. In protocol <span style="border-bottom:1px dotted currentColor" data-gap="846-1">ap3.0</span>, Alice thus sends her secret password to Bob, as shown in [Figure 8.17](net-8-4.md#b16).

<a id="b16"></a>

![Figure 8.17 · Protocol ap3.0 and a failure scenario — The two panels show identity and password messages, OK replies and tape recorders.](../../assets/net/drawings/fig-8-17-en.svg)

<a id="b15"></a>

[Figure 8.17](net-8-4.md#b16): Protocol <em>ap3.0</em> and a failure scenario

<a id="b17"></a>

Since passwords are so widely used, we might suspect that protocol <span data-gap="847-1">[…]</span> is fairly secure. If so, we’d be wrong! The security flaw here is clear. If Trudy eavesdrops on Alice’s communication, then she can learn Alice’s password. Lest you think this is unlikely, consider the fact that when you Telnet to another machine and log in, the login password is sent unencrypted to the Telnet server. Someone connected to the Telnet client or server’s LAN can possibly sniff (read and store) all packets transmitted on the LAN and thus steal the login password. In fact, this is a well-known approach for stealing passwords (see, for example, \[Jimenez 1997\]). Such a threat is obviously very real, so <span data-gap="847-2">[…]</span> clearly won’t do.

<a id="b18"></a>

### Authentication Protocol ap3.1

<a id="b19"></a>

Our next idea for fixing <span data-gap="847-3">[…]</span> is naturally to encrypt the password. By encrypting the password, we can prevent Trudy from learning Alice’s password. If we assume that Alice and Bob share a symmetric secret key, <span data-gap="847-4">[…]</span>, then Alice can encrypt the password and send her identification message, “`I am Alice`,” and her encrypted password to Bob. Bob then decrypts the password and, assuming the password is correct, authenticates Alice. Bob feels comfortable in authenticating Alice since Alice not only knows the password, but also knows the shared secret key value needed to encrypt the password. Let’s call this protocol <span data-gap="847-5">[…]</span>.

<a id="b20"></a>

While it is true that <span data-gap="848-1">[…]</span> prevents Trudy from learning Alice’s password, the use of cryptography here does not solve the authentication problem. Bob is subject to a <strong>playback attack</strong>: Trudy need only eavesdrop on Alice’s communication, record the encrypted version of the password, and play back the encrypted version of the password to Bob to pretend that she is Alice. The use of an encrypted password in <span data-gap="848-2">[…]</span> doesn’t make the situation manifestly different from that of protocol <em>ap3.0</em> in [Figure 8.17](net-8-4.md#b16).

<a id="b21"></a>

### Authentication Protocol ap4.0

<a id="b22"></a>

The failure scenario in [Figure 8.17](net-8-4.md#b16) resulted from the fact that Bob could not distinguish between the original authentication of Alice and the later playback of Alice’s original authentication. That is, Bob could not tell if Alice was live (that is, was currently really on the other end of the connection) or whether the messages he was receiving were a recorded playback of a previous authentication of Alice. The very (<em>very</em>) observant reader will recall that the three-way TCP handshake protocol needed to address the same problem—the server side of a TCP connection did not want to accept a connection if the received SYN segment was an old copy (retransmission) of a SYN segment from an earlier connection. How did the TCP server side solve the problem of determining whether the client was really live? It chose an initial sequence number that had not been used in a very long time, sent that number to the client, and then waited for the client to respond with an ACK segment containing that number. We can adopt the same idea here for authentication purposes.

<a id="b23"></a>

A <strong>nonce</strong> is a number that a protocol will use only once in a lifetime. That is, once a protocol uses a nonce, it will never use that number again. Our <span style="border-bottom:1px dotted currentColor" data-gap="848-3">ap4.0</span> protocol uses a nonce as follows:

<a id="b24"></a>

<strong>1.</strong> Alice sends the message “`I am Alice`” to Bob.

<a id="b25"></a>

<strong>2.</strong> Bob chooses a nonce, R, and sends it to Alice.

<a id="b26"></a>

<strong>3.</strong> Alice encrypts the nonce using Alice and Bob’s symmetric secret key, $K_{A-B}$, and sends the encrypted nonce, $K_{A-B}$ (R), back to Bob. As in protocol <span style="border-bottom:1px dotted currentColor" data-gap="849-3">ap3.1</span>, it is the fact that Alice knows $K_{A-B}$ and uses it to encrypt a value that lets Bob know that the message he receives was generated by Alice. The nonce is used to ensure that Alice is live.

<a id="b27"></a>

<strong>4.</strong> Bob decrypts the received message. If the decrypted nonce equals the nonce he sent Alice then Alice is authenticated

<a id="b28"></a>

Protocol <span style="border-bottom:1px dotted currentColor" data-gap="849-5">ap4.0</span> is illustrated in [Figure 8.18](net-8-4.md#b30). By using the once-in-a-lifetime value, $R$, and then checking the returned value, $K_{A-B}$ (<em>R</em>), Bob can be sure that Alice is both who she says she is (since she knows the secret key value needed to encrypt $R$<em>)</em> and live (since she has encrypted the nonce, $R$, that Bob just created).

<a id="b30"></a>

![Figure 8.18 · Protocol ap4.0 and a failure scenario — The three messages and timelines of Alice and Bob.](../../assets/net/drawings/fig-8-18-en.svg)

<a id="b29"></a>

[Figure 8.18](net-8-4.md#b30): Protocol <em>ap4.0</em> and a failure scenario

<a id="b31"></a>

The use of a nonce and symmetric key cryptography forms the basis of <span style="border-bottom:1px dotted currentColor" data-gap="849-10">ap4.0</span>. A natural question is whether we can use a nonce and public key cryptography (rather than symmetric key cryptography) to solve the authentication problem. This issue is explored in the problems at the end of the chapter.
