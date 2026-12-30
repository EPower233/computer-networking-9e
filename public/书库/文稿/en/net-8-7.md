# 8.7 Network-Layer Security: IPsec and Virtual Private Networks

原版第 868–879 页 · [中文](../zh/net-8-7.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-8-7.html)

参校 · 中文第 8 版第 446 页 · 8.7 IPsec 和虚拟专用网

<a id="b0"></a>

The IP security protocol, more commonly known as <strong>IPsec</strong>, provides security at the network layer. IPsec secures IP datagrams between any two network-layer entities, including hosts and routers. As we will soon describe, many institutions (corporations, government branches, non-profit organizations, and so on) use IPsec to create <strong>virtual private networks (VPNs)</strong> that run over the public Internet.

<a id="b1"></a>

Before getting into the specifics of IPsec, let’s step back and consider what it means to provide confidentiality at the network layer. With network-layer confidentiality between a pair of network entities (for example, between two routers, between two hosts, or between a router and a host), the sending entity encrypts the payloads of all the datagrams it sends to the receiving entity. The encrypted payload could be a TCP segment, a UDP segment, an ICMP message, and so on. If such a network-layer service were in place, all data sent from one entity to the other—including e-mail, Web pages, TCP handshake messages, and management messages (such as ICMP and SNMP)—would be hidden from any third party that might be sniffing the network. For this reason, network-layer security is said to provide “blanket coverage.”

<a id="b2"></a>

In addition to confidentiality, a network-layer security protocol could potentially provide other security services. For example, it could provide source authentication, so that the receiving entity can verify the source of the secured datagram. A network-layer security protocol could provide data integrity, so that the receiving entity can check for any tampering of the datagram that may have occurred while the datagram was in transit. A network-layer security service could also provide replay-attack prevention, meaning that Bob could detect any duplicate datagrams that an attacker might insert. We will soon see that IPsec indeed provides mechanisms for all these security services, that is, for confidentiality, source authentication, data integrity, and replay-attack prevention.

<a id="b3"></a>

## 8.7.1 IPsec and Virtual Private Networks (VPNs)

<a id="b4"></a>

An institution that extends over multiple geographical regions often desires its own IP network, so that its hosts and servers can send data to each other in a secure and confidential manner. To achieve this goal, the institution could actually deploy a stand-alone physical network—including routers, links, and a DNS infrastructure—that is completely separate from the public Internet. Such a disjoint network, dedicated to a particular institution, is called a <strong>private network</strong>. Not surprisingly, a private network can be very costly, as the institution needs to purchase, install, and maintain its own physical network infrastructure.

<a id="b5"></a>

Instead of deploying and maintaining a private network, many institutions today create VPNs over the existing public Internet. With a VPN, the institution’s inter-office traffic is sent over the public Internet rather than over a physically independent network. But to provide confidentiality, the inter-office traffic is encrypted before it enters the public Internet. A simple example of a VPN is shown in [Figure 8.27](net-8-7.md#b7). Here the institution consists of a headquarters, a branch office, and traveling salespersons that typically access the Internet from their hotel rooms. (There is only one salesperson shown in the figure.) In this VPN, whenever two hosts within headquarters send IP datagrams to each other or whenever two hosts within the branch office want to communicate, they use good-old vanilla <span style="border-bottom:1px dotted currentColor" data-gap="869-1">IPv4</span> (that is, without IPsec services). However, when two of the institution’s hosts communicate over a path that traverses the public Internet, the traffic is encrypted before it enters the Internet.

<a id="b7"></a>

![Figure 8.27 · Virtual private network (VPN) — Packets at headquarters, at a branch office and on the way to a salesperson in a hotel.](../../assets/net/drawings/fig-8-27-en.svg)

<a id="b6"></a>

[Figure 8.27](net-8-7.md#b7): Virtual private network (VPN)

<a id="b8"></a>

To get a feel for how a VPN works, let’s walk through a simple example in the context of [Figure 8.27](net-8-7.md#b7). When a host in headquarters sends an IP datagram to a salesperson in a hotel, the gateway router in headquarters converts the vanilla <span style="border-bottom:1px dotted currentColor" data-gap="870-1">IPv4</span> datagram into an IPsec datagram and then forwards this IPsec datagram into the Internet. This IPsec datagram actually has a traditional <span style="border-bottom:1px dotted currentColor" data-gap="870-2">IPv4</span> header, so that the routers in the public Internet process the datagram as if it were an ordinary <span style="border-bottom:1px dotted currentColor" data-gap="870-3">IPv4</span> datagram—to them, the datagram is a perfectly ordinary datagram. But, as shown [Figure 8.27](net-8-7.md#b7), the payload of the IPsec datagram includes an IPsec header, which is used for IPsec processing; furthermore, the payload of the IPsec datagram is encrypted. When the IPsec datagram arrives at the salesperson’s laptop, the OS in the laptop decrypts the payload (and provides other security services, such as verifying data integrity) and passes the unencrypted payload to the upper-layer protocol (for example, to TCP or UDP).

<a id="b9"></a>

We have just given a high-level overview of how an institution can employ IPsec to create a VPN. To see the forest through the trees, we have brushed aside many important details. Let’s now take a closer look.

<a id="b10"></a>

## 8.7.2 The AH and ESP Protocols

<a id="b11"></a>

IPsec is a rather complex animal—it is defined in more than a dozen RFCs. Two important RFCs are RFC 4301, which describes the overall IP security architecture, and RFC 6071, which provides an overview of the IPsec protocol suite. Our goal in this textbook, as usual, is not simply to re-hash the dry and arcane RFCs, but instead take a more operational and pedagogic approach to describing the protocols.

<a id="b12"></a>

In the IPsec protocol suite, there are two principal protocols: the <strong>Authentication Header (AH)</strong> protocol and the <strong>Encapsulation Security Payload (ESP)</strong> protocol. When a source IPsec entity (typically a host or a router) sends secure datagrams to a destination entity (also a host or a router), it does so with either the AH protocol or the ESP protocol. The AH protocol provides source authentication and data integrity but <em>does not</em> provide confidentiality. The ESP protocol provides source authentication, data integrity, <em>and</em> confidentiality. Because confidentiality is often critical for VPNs and other IPsec applications, the ESP protocol is much more widely used than the AH protocol. In order to de-mystify IPsec and avoid much of its complication, we will henceforth focus exclusively on the ESP protocol. Readers wanting to learn also about the AH protocol are encouraged to explore the RFCs and other online resources.

<a id="b13"></a>

## 8.7.3 Security Associations

<a id="b14"></a>

IPsec datagrams are sent between pairs of network entities, such as between two hosts, between two routers, or between a host and router. Before sending IPsec datagrams from source entity to destination entity, the source and destination entities create a network-layer logical connection. This logical connection is called a <strong>security association (SA)</strong>. An SA is a simplex logical connection; that is, it is unidirectional from source to destination. If both entities want to send secure datagrams to each other, then two SAs (that is, two logical connections) need to be established, one in each direction.

<a id="b15"></a>

For example, consider once again the institutional VPN in [Figure 8.27](net-8-7.md#b7). This institution consists of a headquarters office, a branch office and, say, $n$ traveling salespersons. For the sake of example, let’s suppose that there is bi-directional IPsec traffic between headquarters and the branch office and bi-directional IPsec traffic between headquarters and the salespersons. In this VPN, how many SAs are there? To answer this question, note that there are two SAs between the headquarters gateway router and the branch-office gateway router (one in each direction); for each salesperson’s laptop, there are two SAs between the headquarters gateway router and the laptop (again, one in each direction). So, in total, there are $(2+2n)$ SAs. <em>Keep in mind, however, that not all traffic sent into the Internet by the gateway routers or by the laptops will be IPsec secured</em>. For example, a host in headquarters may want to access a Web server (such as Amazon or Google) in the public Internet. Thus, the gateway router (and the laptops) will emit into the Internet both vanilla <span style="border-bottom:1px dotted currentColor" data-gap="872-3">IPv4</span> datagrams and secured IPsec datagrams.

<a id="b16"></a>

Let’s now take a look “inside” an SA. To make the discussion tangible and concrete, let’s do this in the context of an SA from router <span style="border-bottom:1px dotted currentColor" data-gap="872-4">R1</span> to router <span style="border-bottom:1px dotted currentColor" data-gap="872-5">R2</span> in [Figure 8.28](net-8-7.md#b24). (You can think of Router <span style="border-bottom:1px dotted currentColor" data-gap="872-6">R1</span> as the headquarters gateway router and Router <span style="border-bottom:1px dotted currentColor" data-gap="872-7">R2</span> as the branch office gateway router from [Figure 8.27](net-8-7.md#b7).) Router <span style="border-bottom:1px dotted currentColor" data-gap="872-8">R1</span> will maintain state information about this SA, which will include:

<a id="b17"></a>

- A <span style="border-bottom:1px dotted currentColor" data-gap="872-9">32-bit</span> identifier for the SA, called the <strong>Security Parameter Index (SPI)</strong>

<a id="b18"></a>

- The origin interface of the SA (in this case <span style="border-bottom:1px dotted currentColor" data-gap="872-10">200.168.1.100</span>) and the destination interface of the SA (in this case <span style="border-bottom:1px dotted currentColor" data-gap="872-11">193.68.2.23</span>)

<a id="b19"></a>

- The type of encryption to be used (for example, <span style="border-bottom:1px dotted currentColor" data-gap="872-12">3DES</span> with CBC)

<a id="b20"></a>

- The encryption key

<a id="b21"></a>

- The type of integrity check (for example, HMAC with <span style="border-bottom:1px dotted currentColor" data-gap="872-13">MD5</span>)

<a id="b22"></a>

- The authentication key

<a id="b24"></a>

![Figure 8.28 · Security association (SA) from R1 to R2 — R1 at headquarters and R2 at the branch office are connected through the Internet.](../../assets/net/drawings/fig-8-28-en.svg)

<a id="b23"></a>

[Figure 8.28](net-8-7.md#b24): Security association (SA) from R1 to R2

<a id="b25"></a>

Whenever router <span style="border-bottom:1px dotted currentColor" data-gap="873-1">R1</span> needs to construct an IPsec datagram for forwarding over this SA, it accesses this state information to determine how it should authenticate and encrypt the datagram. Similarly, router <span style="border-bottom:1px dotted currentColor" data-gap="873-2">R2</span> will maintain the same state information for this SA and will use this information to authenticate and decrypt any IPsec datagram that arrives from the SA.

<a id="b26"></a>

An IPsec entity (router or host) often maintains state information for many SAs. For example, in the VPN example in [Figure 8.27](net-8-7.md#b7) with $n$ salespersons, the headquarters gateway router maintains state information for $(2+2n)$ SAs. An IPsec entity stores the state information for all of its SAs in its <strong>Security Association Database</strong> (<strong>SAD</strong>), which is a data structure in the entity’s OS kernel.

<a id="b27"></a>

## 8.7.4 The IPsec Datagram

<a id="b28"></a>

Having now described SAs, we can now describe the actual IPsec datagram. IPsec has two different packet forms, one for the so-called <strong>tunnel mode</strong> and the other for the so-called <strong>transport mode</strong>. The tunnel mode, being more appropriate for VPNs, is more widely deployed than the transport mode. In order to further de-mystify IPsec and avoid much of its complication, we henceforth focus exclusively on the tunnel mode. Once you have a solid grip on the tunnel mode, you should be able to easily learn about the transport mode on your own.

<a id="b29"></a>

The packet format of the IPsec datagram is shown in [Figure 8.29](net-8-7.md#b37). You might think that packet formats are boring and insipid, but we will soon see that the IPsec datagram actually looks and tastes like a popular Tex-Mex delicacy! Let’s examine the IPsec fields in the context of [Figure 8.28](net-8-7.md#b24). Suppose router <span style="border-bottom:1px dotted currentColor" data-gap="874-1">R1</span> receives an ordinary <span style="border-bottom:1px dotted currentColor" data-gap="874-2">IPv4</span> datagram from host <span style="border-bottom:1px dotted currentColor" data-gap="874-3">172.16.1.17</span> (in the headquarters network) which is destined to host <span style="border-bottom:1px dotted currentColor" data-gap="874-4">172.16.2.48</span> (in the branch-office network). Router <span style="border-bottom:1px dotted currentColor" data-gap="874-5">R1</span> uses the following recipe to convert this “original <span style="border-bottom:1px dotted currentColor" data-gap="874-6">IPv4</span> datagram” into an IPsec datagram:

<a id="b30"></a>

- Appends to the back of the original <span style="border-bottom:1px dotted currentColor" data-gap="874-7">IPv4</span> datagram (which includes the original header fields!) an “ESP trailer” field

<a id="b31"></a>

- Encrypts the result using the algorithm and key specified by the SA

<a id="b32"></a>

- Appends to the front of this encrypted quantity a field called “ESP header”; the resulting package is called the “enchilada”

<a id="b33"></a>

- Creates an authentication MAC over the <em>whole enchilada</em> using the algorithm and key specified in the SA

<a id="b34"></a>

- Appends the MAC to the back of the enchilada forming the <em>payload</em>

<a id="b35"></a>

- Finally, creates a brand new IP header with all the classic <span style="border-bottom:1px dotted currentColor" data-gap="874-8">IPv4</span> header fields (together normally <span style="border-bottom:1px dotted currentColor" data-gap="874-9">20 bytes</span> long), which it appends before the payload

<a id="b37"></a>

![Figure 8.29 · IPsec datagram format — The ESP header and trailer are expanded below the datagram. Brackets indicate the authenticated and encrypted ranges.](../../assets/net/drawings/fig-8-29-en.svg)

<a id="b36"></a>

[Figure 8.29](net-8-7.md#b37): IPsec datagram format

<a id="b38"></a>

Note that the resulting IPsec datagram is a bona fide <span style="border-bottom:1px dotted currentColor" data-gap="875-1">IPv4</span> datagram, with the traditional IPv4 header fields followed by a payload. But in this case, the payload contains an ESP header, the original IP datagram, an ESP trailer, and an ESP authentication field (with the original datagram and ESP trailer encrypted). The original IP datagram has <span style="border-bottom:1px dotted currentColor" data-gap="875-2">172.16.1.17</span> for the source IP address and <span style="border-bottom:1px dotted currentColor" data-gap="875-3">172.16.2.48</span> for the destination IP address. Because the IPsec datagram includes the original IP datagram, these addresses are included (and encrypted) as part of the payload of the IPsec packet. But what about the source and destination IP addresses that are in the new IP header, that is, in the left-most header of the IPsec datagram? As you might expect, they are set to the source and destination router interfaces at the two ends of the tunnels, namely, <span style="border-bottom:1px dotted currentColor" data-gap="875-4">200.168.1.100</span> and <span style="border-bottom:1px dotted currentColor" data-gap="875-5">193.68.2.23</span>. Also, the protocol number in this new <span style="border-bottom:1px dotted currentColor" data-gap="875-6">IPv4</span> header field is not set to that of TCP, UDP, or SMTP, but instead to <span style="border-bottom:1px dotted currentColor" data-gap="875-7">50</span>, designating that this is an IPsec datagram using the ESP protocol.

<a id="b39"></a>

After <span style="border-bottom:1px dotted currentColor" data-gap="875-8">R1</span> sends the IPsec datagram into the public Internet, it will pass through many routers before reaching <span style="border-bottom:1px dotted currentColor" data-gap="875-9">R2</span>. Each of these routers will process the datagram as if it were an ordinary datagram—they are completely oblivious to the fact that the datagram is carrying IPsec-encrypted data. For these public Internet routers, because the destination IP address in the outer header is <span style="border-bottom:1px dotted currentColor" data-gap="875-10">R2</span>, the ultimate destination of the datagram is <span style="border-bottom:1px dotted currentColor" data-gap="875-11">R2</span>.

<a id="b40"></a>

Having walked through an example of how an IPsec datagram is constructed, let’s now take a closer look at the ingredients in the enchilada. We see in [Figure 8.29](net-8-7.md#b37) that the ESP trailer consists of three fields: padding; pad length; and next header. Recall that block ciphers require the message to be encrypted to be an integer multiple of the block length. Padding (consisting of meaningless bytes) is used so that when added to the original datagram (along with the pad length and next header fields), the resulting “message” is an integer number of blocks. The pad-length field indicates to the receiving entity how much padding was inserted (and thus needs to be removed). The next header identifies the type (e.g., UDP) of data contained in the payload-data field. The payload data (typically the original IP datagram) and the ESP trailer are concatenated and then encrypted.

<a id="b41"></a>

Appended to the front of this encrypted unit is the ESP header, which is sent in the clear and consists of two fields: the SPI and the sequence number field. The SPI indicates to the receiving entity the SA to which the datagram belongs; the receiving entity can then index its SAD with the SPI to determine the appropriate authentication/decryption algorithms and keys. The sequence number field is used to defend against replay attacks.

<a id="b42"></a>

The sending entity also appends an authentication MAC. As stated earlier, the sending entity calculates a MAC over the whole enchilada (consisting of the ESP header, the original IP datagram, and the ESP trailer—with the datagram and trailer being encrypted). Recall that to calculate a MAC, the sender appends a secret MAC key to the enchilada and then calculates a fixed-length hash of the result.

<a id="b43"></a>

When <span style="border-bottom:1px dotted currentColor" data-gap="876-1">R2</span> receives the IPsec datagram, <span style="border-bottom:1px dotted currentColor" data-gap="876-2">R2</span> observes that the destination IP address of the datagram is <span style="border-bottom:1px dotted currentColor" data-gap="876-3">R2</span> itself. <span style="border-bottom:1px dotted currentColor" data-gap="876-4">R2</span> therefore processes the datagram. Because the protocol field (in the left-most IP header) is <span style="border-bottom:1px dotted currentColor" data-gap="876-5">50</span>, <span style="border-bottom:1px dotted currentColor" data-gap="876-6">R2</span> sees that it should apply IPsec ESP processing to the datagram. First, peering into the enchilada, <span style="border-bottom:1px dotted currentColor" data-gap="876-7">R2</span> uses the SPI to determine to which SA the datagram belongs. Second, it calculates the MAC of the enchilada and verifies that the MAC is consistent with the value in the ESP MAC field. If it is, it knows that the enchilada comes from <span style="border-bottom:1px dotted currentColor" data-gap="876-8">R1</span> and has not been tampered with. Third, it checks the sequence-number field to verify that the datagram is fresh (and not a replayed datagram). Fourth, it decrypts the encrypted unit using the decryption algorithm and key associated with the SA. Fifth, it removes padding and extracts the original, vanilla IP datagram. And finally, sixth, it forwards the original datagram into the branch office network toward its ultimate destination. Whew, what a complicated recipe, huh? Well no one ever said that preparing and unraveling an enchilada was easy!

<a id="b44"></a>

There is actually another important subtlety that needs to be addressed. It centers on the following question: When <span style="border-bottom:1px dotted currentColor" data-gap="876-9">R1</span> receives an (unsecured) datagram from a host in the headquarters network, and that datagram is destined to some destination IP address outside of headquarters, how does <span style="border-bottom:1px dotted currentColor" data-gap="876-10">R1</span> know whether it should be converted to an IPsec datagram? And if it is to be processed by IPsec, how does <span style="border-bottom:1px dotted currentColor" data-gap="876-11">R1</span> know which SA (of many SAs in its SAD) should be used to construct the IPsec datagram? The problem is solved as follows. Along with a SAD, the IPsec entity also maintains another data structure called the <strong>Security Policy Database (SPD)</strong>. The SPD indicates what types of datagrams (as a function of source IP address, destination IP address, and protocol type) are to be IPsec processed; and for those that are to be IPsec processed, which SA should be used. In a sense, the information in a SPD indicates “what” to do with an arriving datagram; the information in the SAD indicates “how” to do it.

<a id="b45"></a>

### Summary of IPsec Services

<a id="b46"></a>

So what services does IPsec provide, exactly? Let us examine these services from the perspective of an attacker, say Trudy, who is a woman-in-the-middle, sitting somewhere on the path between <span data-gap="877-1">[…]</span> and <span data-gap="877-2">[…]</span> in [Figure 8.28](net-8-7.md#b24). Assume throughout this discussion that Trudy does not know the authentication and encryption keys used by the SA. What can and cannot Trudy do? First, Trudy cannot see the original datagram. If fact, not only is the data in the original datagram hidden from Trudy, but so is the protocol number, the source IP address, and the destination IP address. For datagrams sent over the SA, Trudy only knows that the datagram originated from <span data-gap="877-3">[…]</span> and is destined to <span data-gap="877-4">[…]</span>. She does not know if it is carrying TCP, UDP, or ICMP data; she does not know if it is carrying HTTP, SMTP, or some other type of application data. This confidentiality thus goes a lot farther than TLS. Second, suppose Trudy tries to tamper with a datagram in the SA by flipping some of its bits. When this tampered datagram arrives at <span data-gap="877-5">[…]</span>, it will fail the integrity check (using the MAC), thwarting Trudy’s vicious attempts once again. Third, suppose Trudy tries to masquerade as <span data-gap="877-6">[…]</span>, creating a IPsec datagram with source <span data-gap="877-7">[…]</span> and destination <span data-gap="877-8">[…]</span>. Trudy’s attack will be futile, as this datagram will again fail the integrity check at <span data-gap="877-9">[…]</span>. Finally, because IPsec includes sequence numbers, Trudy will not be able create a successful replay attack. In summary, as claimed at the beginning of this section, IPsec provides—between any pair of devices that process packets through the network layer—confidentiality, source authentication, data integrity, and replay-attack prevention.

<a id="b47"></a>

## 8.7.5 IKE: Key Management in IPsec

<a id="b48"></a>

When a VPN has a small number of end points (for example, just two routers as in [Figure 8.28](net-8-7.md#b24)), the network administrator can manually enter the SA information (encryption/authentication algorithms and keys, and the SPIs) into the SADs of the endpoints. Such “manual keying” is clearly impractical for a large VPN, which may consist of hundreds or even thousands of IPsec routers and hosts. Large, geographically distributed deployments require an automated mechanism for creating the SAs. IPsec does this with the Internet Key Exchange (IKE) protocol, specified in RFC 5996.

<a id="b49"></a>

IKE has some similarities with the handshake in TLS (see [Section 8.6](net-8-6.md)). Each IPsec entity has a certificate, which includes the entity’s public key. As with TLS, the IKE protocol has the two entities exchange certificates, negotiate authentication and encryption algorithms, and securely exchange key material for creating session keys in the IPsec SAs. Unlike TLS, IKE employs two phases to carry out these tasks.

<a id="b50"></a>

Let’s investigate these two phases in the context of two routers, <span style="border-bottom:1px dotted currentColor" data-gap="878-1">R1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="878-2">R2</span>, in [Figure 8.28](net-8-7.md#b24). The first phase consists of two exchanges of message pairs between <span style="border-bottom:1px dotted currentColor" data-gap="878-3">R1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="878-4">R2</span>:

<a id="b51"></a>

- During the first exchange of messages, the two sides use Diffie-Hellman (see Homework Problems) to create a bi-directional <strong>IKE SA</strong> between the routers. To keep us all confused, this bi-directional IKE SA is entirely different from the IPsec SAs discussed in [Sections 8.7.3](net-8-7.md#b13) and [8.7.4](net-8-7.md#b27). The IKE SA provides an authenticated and encrypted channel between the two routers. During this first message-pair exchange, keys are established for encryption and authentication for the IKE SA. Also established is a master secret that will be used to compute IPSec SA keys later in phase <span style="border-bottom:1px dotted currentColor" data-gap="879-1">2</span>. Observe that during this first step, RSA public and private keys are not used. In particular, neither <span style="border-bottom:1px dotted currentColor" data-gap="879-2">R1</span> nor <span style="border-bottom:1px dotted currentColor" data-gap="879-3">R2</span> reveals its identity by signing a message with its private key.

<a id="b52"></a>

- During the second exchange of messages, both sides reveal their identity to each other by signing their messages. However, the identities are not revealed to a passive sniffer, since the messages are sent over the secured IKE SA channel. Also during this phase, the two sides negotiate the IPsec encryption and authentication algorithms to be employed by the IPsec SAs.

<a id="b53"></a>

In phase <span style="border-bottom:1px dotted currentColor" data-gap="879-4">2</span> of IKE, the two sides create an SA in each direction. At the end of phase <span style="border-bottom:1px dotted currentColor" data-gap="879-5">2</span>, the encryption and authentication session keys are established on both sides for the two SAs. The two sides can then use the SAs to send secured datagrams, as described in [Sections 8.7.3](net-8-7.md#b13) and [8.7.4](net-8-7.md#b27). The primary motivation for having two phases in IKE is computational cost—since the second phase doesn’t involve any public-key cryptography, IKE can generate a large number of SAs between the two IPsec entities with relatively little computational cost.
