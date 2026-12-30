# 1.1 What Is the Internet?

原版第 38–47 页 · [中文](../zh/net-1-1.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-1-1.html)

参校 · 中文第 8 版第 20 页 · 1.1 什么是因特网

<a id="b0"></a>

In this book, we’ll use the public Internet, a specific computer network, as our principal vehicle for discussing computer networks and their protocols. But what <em>is</em> the Internet? There are a couple of ways to answer this question. One way is to describe the nuts and bolts of the Internet, that is, the basic hardware and software components that make up the Internet. The other way is to describe the Internet in terms of a networking infrastructure that provides services to distributed applications. Let’s begin with the nuts-and-bolts description, using [Figure 1.1](net-1-1.md#b2) to illustrate our discussion.

<a id="b2"></a>

![Figure 1.1 · Some pieces of the Internet — Mobile, home and enterprise networks connect to service providers and datacenters. The key identifies the hosts, network equipment and other connected devices.](../../assets/net/drawings/fig-1-1-en.svg)

<a id="b1"></a>

[Figure 1.1](net-1-1.md#b2): Some pieces of the Internet

<a id="b3"></a>

## 1.1.1 A Nuts-and-Bolts Description

<a id="b4"></a>

The Internet is a computer network that interconnects billions of computing devices throughout the world. Not too long ago, these computing devices were primarily traditional desktop computers, Linux workstations, and so-called servers that store and transmit information such as Web pages and e-mail messages. Increasingly, however, users connect to the Internet with smartphones and tablets—today, approximately two-thirds of world’s population are active mobile Internet users \[Statista Users 2024\]. Furthermore, nontraditional Internet “things” such as TVs, gaming consoles, thermostats, home security systems, home appliances, watches, eye glasses, cars, traffic control systems, and more are being connected to the Internet. Indeed, the term <em>computer network</em> is beginning to sound a bit dated, given the many nontraditional devices that are being hooked up to the Internet. In Internet jargon, all of these devices are called <strong>hosts</strong> or <strong>end systems</strong>. By some estimates, there were about <span data-gap="39-1">[…]</span> devices connected to the Internet in 2025, and the number will reach <span data-gap="39-2">[…]</span> by 2030 \[Statista Connections 2025\].

<a id="b5"></a>

End systems are connected together by a network of <strong>communication links</strong> and <strong>packet switches</strong>. We’ll see in [Section 1.2](net-1-2.md) that there are many types of communication links, which are made up of different types of physical media, including coaxial cable, copper wire, optical fiber, and radio spectrum. Different links can transmit data at different rates, with the <strong>transmission rate</strong> of a link measured in bits/second. When one end system has data to send to another end system, the sending end system segments the data and adds header bytes to each segment. The resulting packages of information, known as <strong>packets</strong> in the jargon of computer networks, are then sent through the network to the destination end system, where they are reassembled into the original data.

<a id="b6"></a>

A packet switch takes a packet arriving on one of its incoming communication links and forwards that packet on one of its outgoing communication links. Packet switches come in many shapes and flavors, but the two most prominent types in today’s Internet are <strong>routers</strong> and <strong>link-layer switches</strong>. Both types of switches forward packets toward their ultimate destinations. Link-layer switches are typically used in access networks, while routers are typically used in the network core. The sequence of communication links and packet switches traversed by a packet from the sending end system to the receiving end system is known as a <strong>route</strong> or <strong>path</strong> through the network.

<a id="b7"></a>

Packet-switched networks (which transport packets) are in many ways similar to transportation networks transporting vehicles over highways, roads and, intersections. Consider, for example, a factory that needs to move a large amount of cargo to some destination warehouse located thousands of kilometers away. At the factory, the cargo is segmented and loaded into a fleet of trucks. Each of the trucks then independently travels through the network of highways, roads, and intersections to the destination warehouse. At the destination warehouse, the cargo is unloaded and grouped with the rest of the cargo arriving from the same shipment. Thus, in many ways, packets are analogous to trucks, communication links are analogous to highways and roads, packet switches are analogous to intersections, and end systems are analogous to buildings. Just as a truck takes a path through the transportation network, a packet takes a path through a computer network.

<a id="b8"></a>

End systems access the Internet through <strong>Internet Service Providers (ISPs)</strong>, including residential ISPs such as local cable or telephone companies; corporate ISPs; university ISPs; ISPs that provide WiFi access in airports, hotels, coffee shops, and other public places; and cellular data ISPs, providing mobile access to our smartphones and other devices. Each ISP is in itself a network of packet switches and communication links. ISPs provide a variety of types of network access to the end systems, including residential broadband access such as cable modem or DSL, high-speed local area network access, and mobile wireless access. ISPs also provide Internet access to content providers, connecting servers directly to the Internet. The Internet is all about connecting end systems to each other, so the ISPs that provide access to end systems must also be interconnected. These lower-tier ISPs are thus interconnected through national and international upper-tier ISPs and these upper-tier ISPs are connected directly to each other. An upper-tier ISP consists of high-speed routers interconnected with high-speed fiber-optic links. Each ISP network, whether upper-tier or lower-tier, is managed independently, runs the IP protocol (see below), and conforms to certain naming and address conventions. We’ll examine ISPs and their interconnection more closely in [Section 1.3](net-1-3.md).

<a id="b9"></a>

End systems, packet switches, and other pieces of the Internet run <strong>protocols</strong> that control the sending and receiving of information within the Internet. The <strong>Transmission Control Protocol (TCP)</strong> and the <strong>Internet Protocol (IP)</strong> are two of the most important protocols in the Internet. The IP protocol specifies the format of the packets that are sent and received among routers and end systems. The Internet’s principal protocols are collectively known as <strong>TCP/IP</strong>. We’ll begin looking into protocols in this introductory chapter. But that’s just a start—much of this book is concerned with networking protocols!

<a id="b10"></a>

Given the importance of protocols to the Internet, it’s important that everyone agree on what each and every protocol does, so that people can create systems and products that interoperate. This is where standards come into play. <strong>Internet standards</strong> are developed by the Internet Engineering Task Force (IETF) \[IETF 2025\]. The IETF standards documents are called <strong>requests for comments (RFCs)</strong>. RFCs started out as general requests for comments (hence the name) to resolve network and protocol design problems that faced the precursor to the Internet \[Allman 2011\]. RFCs tend to be quite technical and detailed. They define protocols such as TCP, IP, HTTP (for the Web), and SMTP (for e-mail). There are currently nearly <span data-gap="41-1">[…]</span> RFCs. Other bodies also specify standards for network components, most notably for network links. The IEEE 802 LAN Standards Committee \[IEEE <span data-gap="42-1">[…]</span>

> 中文第 8 版第 23 页　旧版以以太网与 WiFi 说明 IEEE 802 委员会制定的链路标准。旧版的 RFC 数量和引文年份不适用于第 9 版。

<a id="b11"></a>

## 1.1.2 A Services Description

<a id="b12"></a>

Our discussion above has identified many of the pieces that make up the Internet. But we can also describe the Internet from an entirely different angle—namely, as <em>an infrastructure that provides services to applications</em>. In addition to traditional applications such as e-mail and Web surfing, Internet applications include mobile smartphone and tablet applications, including Internet messaging, mapping with real-time road-traffic information, music streaming, movie and television streaming, online social media, video conferencing, multi-person games, and location-based recommendation systems. The applications are said to be <strong>distributed applications</strong>, since they involve multiple end systems that exchange data with each other. Importantly, Internet applications run on end systems—they do not run in the packet switches in the network core. Although packet switches facilitate the exchange of data among end systems, they are not concerned with the application that is the source or sink of data.

<a id="b13"></a>

Let’s explore a little more what we mean by an infrastructure that provides services to applications. To this end, suppose you have an exciting new idea for a distributed Internet application, one that may greatly benefit humanity or one that may simply make you rich and famous. How might you go about transforming this idea into an actual Internet application? Because applications run on end systems, you are going to need to write programs that run on the end systems. You might, for example, write your programs in Java, C, or Python. Now, because you are developing a distributed Internet application, the programs running on the different end systems will need to send data to each other. And here we get to a central issue—one that leads to the alternative way of describing the Internet as a platform for applications. How does one program running on one end system instruct the Internet to deliver data to another program running on another end system?

<a id="b14"></a>

End systems attached to the Internet provide a <strong>socket interface</strong> that specifies how a program running on one end system asks the Internet infrastructure to deliver data to a specific destination program running on another end system. This Internet socket interface is a set of rules that the sending program must follow so that the Internet can deliver the data to the destination program. We’ll discuss the Internet socket interface in detail in [Chapter 2](net-2.md). For now, let’s draw upon a simple analogy, one that we will frequently use in this book. Suppose Alice wants to send a letter to Bob using the postal service. Alice, of course, can’t just write the letter (the data) and drop the letter out her window. Instead, the postal service requires that Alice put the letter in an envelope; write Bob’s full name, address, and zip code in the center of the envelope; seal the envelope; put a stamp in the upper-right-hand corner of the envelope; and finally, drop the envelope into an official postal service mailbox. Thus, the postal service has its own “postal service interface,” or set of rules, that Alice must follow to have the postal service deliver her letter to Bob. In a similar manner, the Internet has a socket interface that the program sending data must follow to have the Internet deliver the data to the program that will receive the data.

<a id="b15"></a>

The postal service, of course, provides more than one service to its customers. It provides express delivery, reception confirmation, ordinary use, and many more services. In a similar manner, the Internet provides multiple services to its applications. When you develop an Internet application, you too must choose one of the Internet’s services for your application. We’ll describe the Internet’s services in [Chapter 2](net-2.md).

<a id="b16"></a>

We have just given two descriptions of the Internet; one in terms of its hardware and software components, the other in terms of an infrastructure for providing services to distributed applications. But perhaps you are still confused as to what the Internet is. What are packet switching and TCP/IP? What are routers? What kinds of communication links are present in the Internet? What is a distributed application? How can a thermostat or weighing scale be attached to the Internet? If you feel a bit overwhelmed by all of this now, don’t worry—the purpose of this book is to introduce you to both the nuts and bolts of the Internet and the principles that govern how and why it works. We’ll explain these important terms and questions in the following sections and chapters.

<a id="b17"></a>

## 1.1.3 What Is a Protocol?

<a id="b18"></a>

Now that we’ve got a bit of a feel for what the Internet is, let’s consider another important buzzword in computer networking: <em>protocol</em>. What is a protocol? What does a protocol do<em>?</em>

<a id="b19"></a>

### A Human Analogy

<a id="b20"></a>

It is probably easiest to understand the notion of a computer network protocol by first considering some human analogies, since we humans execute protocols all of the time. Consider what you do when you want to ask someone for the time of day. A typical exchange is shown in [Figure 1.2](net-1-1.md#b22). Human protocol (or good manners, at least) dictates that one first offer a greeting (the first “Hi” in [Figure 1.2](net-1-1.md#b22)) to initiate communication with someone else. The typical response to a “Hi” is a returned “Hi” message. Implicitly, one then takes a cordial “Hi” response as an indication that one can proceed and ask for the time of day. A different response to the initial “Hi” (such as “Don’t bother me!” or “I don’t speak English,” or some unprintable reply) might indicate an unwillingness or inability to communicate. In this case, the human protocol would be not to ask for the time of day. Sometimes one gets no response at all to a question, in which case one typically gives up asking that person for the time. Note that in our human protocol, <em>there are specific messages we send, and specific actions we take in response to the received reply messages or other events</em> (such as no reply within some given amount of time). Clearly, transmitted and received messages, and actions taken when these messages are sent or received or other events occur, play a central role in a human protocol. If people run different protocols (for example, if one person has manners but the other does not, or if one understands the concept of time and the other does not) the protocols do not interoperate and no useful work can be accomplished. The same is true in networking—it takes two (or more) communicating entities running the same protocol in order to accomplish a task.

<a id="b22"></a>

![Figure 1.2 · A human protocol and a computer network protocol — Two people greet each other before asking and giving the time. In parallel, a client and a server exchange a TCP connection request and reply, then a GET request and a file.](../../assets/net/drawings/fig-1-2-en.svg)

<a id="b21"></a>

[Figure 1.2](net-1-1.md#b22): A human protocol and a computer network protocol

<a id="b23"></a>

Let’s consider a second human analogy. Suppose you’re in a college class (a computer networking class, for example!). The teacher is droning on about protocols and you’re confused. The teacher stops to ask, “Are there any questions?” (a message that is transmitted to, and received by, all students who are not sleeping). You raise your hand (transmitting an implicit message to the teacher). Your teacher acknowledges you with a smile, saying “Yes . . .” (a transmitted message encouraging you to ask your question—teachers <em>love</em> to be asked questions), and you then ask your question (that is, transmit your message to your teacher). Your teacher hears your question (receives your question message) and answers (transmits a reply to you). Once again, we see that the transmission and receipt of messages, and a set of conventional actions taken when these messages are sent and received, are at the heart of this question-and-answer protocol.

<a id="b24"></a>

### Network Protocols

<a id="b25"></a>

A network protocol is similar to a human protocol, except that the entities exchanging messages and taking actions are hardware or software components of some device (for example, computer, smartphone, tablet, router, or other network-capable device). All activity in the Internet that involves two or more communicating remote entities is governed by a protocol. For example, hardware-implemented protocols in two physically connected computers control the flow of bits on the “wire” between the two network interface cards; congestion-control protocols in end systems control the rate at which packets are transmitted between sender and receiver; protocols in routers determine a packet’s path from source to destination. Protocols are running everywhere in the Internet, and consequently much of this book is about computer network protocols.

<a id="b26"></a>

As an example of a computer network protocol with which you are probably familiar, consider what happens when you make a request to a Web server, that is, when you type the URL of a Web page into your Web browser. The scenario is illustrated in the right half of [Figure 1.2](net-1-1.md#b22). First, your computer will send a connection request message to the Web server and wait for a reply. The Web server will eventually receive your connection request message and return a connection reply message. Knowing that it is now OK to request the Web document, your computer then sends the name of the Web page it wants to fetch from that Web server in a GET message. Finally, the Web server returns the Web page (file) to your computer.

<a id="b27"></a>

Given the human and networking examples above, the exchange of messages and the actions taken when these messages are sent and received are the key defining elements of a protocol:

<a id="b28"></a>

> <em>A protocol defines the format and the order of messages exchanged between two or more communicating entities, as well as the actions taken on the transmission and/or receipt of a message or other event.</em>

<a id="b29"></a>

The Internet, and computer networks in general, make extensive use of protocols. Different protocols are used to accomplish different communication tasks. As you read through this book, you will learn that some protocols are simple and straightforward, while others are complex and intellectually deep. Mastering the field of computer networking is equivalent to understanding the what, why, and how of networking protocols.
