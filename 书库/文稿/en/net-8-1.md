# 8.1 What Is Network Security?

原版第 805–808 页 · [中文](../zh/net-8-1.md) · [目录](../目录.md)

参校 · 中文第 8 版第 417 页 · 8.1 什么是网络安全

<a id="b0"></a>

Let’s begin our study of network security by returning to our lovers, Alice and Bob, who want to communicate “securely.” What precisely does this mean? Certainly, Alice wants only Bob to be able to understand a message that she has sent, even though they <em>are</em> communicating over an insecure medium where an intruder (Trudy, the intruder) may intercept whatever is transmitted from Alice to Bob. Bob also wants to be sure that the message he receives from Alice was indeed sent by Alice, and Alice wants to make sure that the person with whom she is communicating is indeed Bob. Alice and Bob also want to make sure that the contents of their messages have not been altered in transit. They also want to be assured that they can communicate in the first place (i.e., that no one denies them access to the resources needed to communicate). Given these considerations, we can identify the following desirable properties of <strong>secure communication</strong>.

<a id="b1"></a>

- <em>Confidentiality</em>. Only the sender and intended receiver should be able to understand the contents of the transmitted message. Because eavesdroppers may intercept the message, this necessarily requires that the message be somehow <strong>encrypted</strong> so that an intercepted message cannot be understood by an interceptor. This aspect of confidentiality is probably the most commonly perceived meaning of the term <em>secure communication</em>. We’ll study cryptographic techniques for encrypting and decrypting data in [Section 8.2](net-8-2.md).

<a id="b2"></a>

- <em>Message integrity</em>. Alice and Bob want to ensure that the content of their communication is not altered, either maliciously or by accident, in transit. Extensions to the checksumming techniques that we encountered in reliable transport and data link protocols can be used to provide such message integrity. We will study message integrity in [Section 8.3](net-8-3.md).

<a id="b3"></a>

- <em>End-point authentication</em>. Both the sender and receiver should be able to confirm the identity of the other party involved in the communication—to confirm that the other party is indeed who or what they claim to be. Face-to-face human communication solves this problem easily by visual recognition. When communicating entities exchange messages over a medium where they cannot see the other party, authentication is not so simple. When a user wants to access an inbox, how does the mail server verify that the user is the person he or she claims to be? We study end-point authentication in [Section 8.4](net-8-4.md).

<a id="b4"></a>

- <em>Operational security</em>. Almost all organizations (companies, universities, and so on) today have networks that are attached to the public Internet. These networks therefore can potentially be compromised. Attackers can attempt to deposit worms into the hosts in the network, obtain corporate secrets, map the internal network configurations, and launch DoS attacks. We’ll see in [Section 8.9](net-8-9.md) that operational devices such as firewalls and intrusion detection systems are used to counter attacks against an organization’s network. A firewall sits between the organization’s network and the public network, controlling packet access to and from the network. An intrusion detection system performs “deep packet inspection,” alerting the network administrators about suspicious activity.

<a id="b5"></a>

Having established what we mean by network security, let’s next consider exactly what information an intruder may have access to, and what actions can be taken by the intruder. [Figure 8.1](net-8-1.md#b9) illustrates the scenario. Alice, the sender, wants to send data to Bob, the receiver. In order to exchange data securely, while meeting the requirements of confidentiality, end-point authentication, and message integrity, Alice and Bob will exchange control messages and data messages (in much the same way that TCP senders and receivers exchange control segments and data segments). All or some of these messages will typically be encrypted. As discussed in [Section 1.6](net-1-6.md), an intruder can potentially perform

<a id="b6"></a>

- <em>eavesdropping</em>—sniffing and recording control and data messages on the channel.

<a id="b7"></a>

- <em>modification, insertion</em>, or <em>deletion</em> of messages or message content.

<a id="b9"></a>

![Figure 8.1 · Sender, receiver, and intruder (Alice, Bob, and Trudy) — Control and data messages between Alice and Bob, the channel and the intruder Trudy.](../../assets/net/drawings/fig-8-1-en.svg)

<a id="b8"></a>

[Figure 8.1](net-8-1.md#b9): Sender, receiver, and intruder (Alice, Bob, and Trudy)

<a id="b10"></a>

As we’ll see, unless appropriate countermeasures are taken, these capabilities allow an intruder to mount a wide variety of security attacks: snooping on communication (possibly stealing passwords and data), impersonating another entity, hijacking an ongoing session, denying service to legitimate network users by overloading system resources, and so on. A summary of such vulnerabilities is maintained at the CERT Coordination Center \[CERT 2025\].

<a id="b11"></a>

Having established that there are indeed real threats loose in the Internet, what are the Internet equivalents of Alice and Bob, our friends who need to communicate securely? Certainly, Bob and Alice might be human users at two end systems, for example, a real Alice and a real Bob who really do want to exchange secure e-mail. They might also be participants in an electronic commerce transaction. For example, a real Bob might want to transfer his credit card number securely to a Web server to purchase an item online. Similarly, a real Alice might want to interact with her bank online. The parties needing secure communication might themselves also be part of the network infrastructure. Recall that the domain name system (DNS, see [Section 2.4](net-2-4.md)) or routing daemons that exchange routing information (see [Chapter 5](net-5.md)) require secure communication between two parties. The same is true for network management applications, a topic we examined in [Chapter 5](net-5.md)). An intruder that could actively interfere with DNS lookups (as discussed in [Section 2.4](net-2-4.md)), routing computations ([Sections 5.3](net-5-3.md) and [5.4](net-5-4.md)), or network management functions ([Sections 5.5](net-5-5.md) and [5.7](net-5-7.md)) could wreak havoc in the Internet.

<a id="b12"></a>

Having now established the framework, a few of the most important definitions, and the need for network security, let us next delve into cryptography. While the use of cryptography in providing confidentiality is self-evident, we’ll see shortly that it is also central to providing end-point authentication and message integrity—making cryptography a cornerstone of network security.
