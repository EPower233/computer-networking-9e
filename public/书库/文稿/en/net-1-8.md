# 1.8 Summary

原版第 124–126 页 · [中文](../zh/net-1-8.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-1-8.html)

参校 · 中文第 8 版第 62 页 · 1.8 小结

<a id="b0"></a>

In this chapter, we’ve covered a tremendous amount of material! We’ve looked at the various pieces of hardware and software that make up the Internet in particular and computer networks in general. We started at the edge of the network, looking at end systems and applications, and at the transport service provided to the applications running on the end systems. We also looked at the link-layer technologies and physical media typically found in the access network. We then dove deeper inside the network, into the network core, identifying packet switching and circuit switching as the two basic approaches for transporting data through a telecommunication network, and we examined the strengths and weaknesses of each approach. We also examined the structure of the global Internet, learning that the Internet is a network of networks. We saw that the Internet’s hierarchical structure, consisting of higher- and lower-tier ISPs, has allowed it to scale to include thousands of networks.

<a id="b1"></a>

In the second part of this introductory chapter, we examined several topics central to the field of computer networking. We first examined the causes of delay, throughput and packet loss in a packet-switched network. We developed simple quantitative models for transmission, propagation, and queuing delays as well as for throughput; we’ll make extensive use of these delay models in the homework problems throughout this book. Next we examined protocol layering and service models, key architectural principles in networking that we will also refer back to throughout this book. We also surveyed some of the more prevalent security attacks in the Internet day. We finished our introduction to networking with a brief history of computer networking. The [first chapter](net-1.md) in itself constitutes a mini-course in computer networking.

<a id="b2"></a>

So, we have indeed covered a tremendous amount of ground in this [first chapter](net-1.md)! If you’re a bit overwhelmed, don’t worry. In the following chapters, we’ll revisit all of these ideas, covering them in much more detail (that’s a promise, not a threat!). At this point, we hope you leave this chapter with a still-developing intuition for the pieces that make up a network, a still-developing command of the vocabulary of networking (don’t be shy about referring back to this chapter), and an ever-growing desire to learn more about networking. That’s the task ahead of us for the rest of this book.

<a id="b3"></a>

## Road-Mapping This Book

<a id="b4"></a>

Before starting any trip, you should always glance at a road map in order to become familiar with the major roads and junctures that lie ahead. For the trip we are about to embark on, the ultimate destination is a deep understanding of the how, what, and why of computer networks. Our road map is the sequence of chapters of this book:

<a id="b5"></a>

<strong>1.</strong> Computer Networks and the Internet

<a id="b6"></a>

<strong>2.</strong> Application Layer

<a id="b7"></a>

<strong>3.</strong> Transport Layer

<a id="b8"></a>

<strong>4.</strong> Network Layer: Data Plane

<a id="b9"></a>

<strong>5.</strong> Network Layer: Control Plane

<a id="b10"></a>

<strong>6.</strong> The Link Layer and LANs

<a id="b11"></a>

<strong>7.</strong> Wireless and Mobile Networks

<a id="b12"></a>

<strong>8.</strong> Security in Computer Networks

<a id="b13"></a>

[Chapters 2](net-2.md) through [6](net-6.md) are the five core chapters of this book. You should notice that these chapters are organized around the top four layers of the five-layer Internet protocol. Further note that our journey will begin at the top of the Internet protocol stack, namely, the application layer, and will work its way downward. The rationale behind this top-down journey is that once we understand the applications, we can understand the network services needed to support these applications. We can then, in turn, examine the various ways in which such services might be implemented by a network architecture. Covering applications early thus provides motivation for the remainder of the text.

<a id="b14"></a>

The second half of the book—[Chapters 7](net-7.md) and [8](net-8.md)—zooms in on two enormously important (and somewhat independent) topics in modern computer networking. In [Chapter 7](net-7.md), we examine wireless and mobile networks, including wireless LANs (including WiFi and Bluetooth), Cellular networks (including <span style="border-bottom:1px dotted currentColor" data-gap="126-1">4G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="126-2">5G</span>), and mobility. [Chapter 8](net-8.md), which addresses security in computer networks, first looks at the underpinnings of encryption and network security, and then we examine how the basic theory is being applied in a broad range of Internet contexts.
