# Chapter 2 · Application Layer

原版第 132–134 页 · [中文](../zh/net-2.md) · [目录](../目录.md)

[参校 · 中文第 8 版 · 第 2 章　应用层](../../references/net.pdf#page=72)

<a id="b0"></a>

![Aqueduct](../../assets/net/pdf859.jpg)

<a id="b1"></a>

Network applications are the <em>raisons d’être</em> of a computer network—if we couldn’t conceive of any useful applications, there wouldn’t be any need for networking infrastructure and protocols to support them. Since the Internet’s inception, many useful and entertaining applications have indeed been created. These applications have been the driving force behind the Internet’s success, used by people in homes, cars, schools, governments, and businesses to make the Internet an integral part of their daily activities.

<a id="b2"></a>

Internet applications include the classic text-based applications that became popular in the 1970s and 1980s: text e-mail, remote access to computers, file transfers, and newsgroups. They include <em>the</em> killer application of the mid-1990s, the World Wide Web, encompassing Web surfing, search, and electronic commerce. Since the beginning of new millennium, new and highly compelling applications continue to emerge, including video conferencing such as Zoom, Facetime, and Teams; user generated video such as YouTube; and movies on demand such as Netflix; and multiplayer online games such as Second Life and World of Warcraft. During this same period, we have seen the emergence of a new generation of social networking applications—such as TikTok, Facebook, Instagram, and X—which have created human networks on top of the Internet’s network or routers and communication links. And most recently, along with the arrival of the smartphone and the ubiquity of 4G/5G wireless Internet access, there has been a profusion of location based mobile apps, including popular check-in, dating, and road-traffic forecasting apps (such as Yelp, Tinder, and Waze), mobile payment apps (such as WeChat and Apple Pay) and messaging apps (such as WeChat and WhatsApp). Clearly, there has been no slowing down of new and exciting Internet applications. Perhaps some of the readers of this text will create the next generation of killer Internet applications!

<a id="b3"></a>

In this chapter, we study the conceptual and implementation aspects of network applications. We begin by defining key application-layer concepts, including network services required by applications, clients and servers, processes, and transport-layer interfaces. We examine several network applications in detail, including the Web, e-mail, DNS, and video streaming. We then cover network application development, over both TCP and UDP. In particular, we study the socket interface and walk through some simple client-server applications in Python. We also provide several fun and interesting socket programming assignments at the end of the chapter.

<a id="b4"></a>

The application layer is a particularly good place to start our study of protocols. It’s familiar ground. We’re acquainted with many of the applications that rely on the protocols we’ll study. It will give us a good feel for what protocols are all about and will introduce us to many of the same issues that we’ll see again when we study transport, network, and link layer protocols.
