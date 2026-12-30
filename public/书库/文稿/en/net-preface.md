# Preface

原版第 2–12 页 · [中文](../zh/net-preface.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-preface.html)

<a id="b0"></a>

Welcome to the ninth edition of <em>Computer Networking: A Top-Down Approach</em>. Since the publication of the first edition <span data-gap="2-1">[…]</span> years ago, our book has been adopted for use at thousands of colleges and universities, translated into <span data-gap="2-2">[…]</span> languages, and used by many hundreds of thousands of students and practitioners worldwide. We’ve heard from many of these readers and have been overwhelmed by the positive response.

<a id="b1"></a>

## What’s New in the Ninth Edition?

<a id="b2"></a>

We think one important reason for this success has been that our book continues to offer a fresh and timely approach to computer networking instruction. We’ve made changes in this ninth edition, but we’ve also kept unchanged what we believe (and the instructors and students who have used our book have confirmed) to be the most important aspects of this book: its top-down approach, its focus on the Internet, its modern treatment of computer networking, its attention to both principles and practice, and its accessible style and approach. Nevertheless, the ninth edition has been revised and updated substantially.

<a id="b3"></a>

Readers of earlier editions of our book may recall that in moving from the sixth to the seventh edition, we deepened our coverage of the network layer, expanding material which had been previously covered in a single chapter into a new chapter focused on the so-called “data plane” component of the network layer ([Chapter 4](net-4.md)) and a new chapter focused on the network layer’s “control plane” ([Chapter 5](net-5.md)). That change turned out to be prescient, as software-defined networking (SDN), one of the most important and exciting advances in networking in decades, has been rapidly adopted in practice—so much so that it’s hard to imagine an introduction to modern computer networking that doesn’t cover SDN. In moving from the seventh to the eighth edition, we significantly updated the application layer ([Chapter 2](net-2.md)), introduced a modern treatment of the transport layer in [Chapter 3](net-3.md) by covering the (then new) QUIC protocol, and significantly expanded our coverage of <span style="border-bottom:1px dotted currentColor" data-gap="3-1">4G</span> cellular networks in [Chapter 7](net-7.md). These changes have also proved prescient as the past five years since the eighth edition have seen important advances in both application-layer infrastructure and transport-layer protocols. Additionally, with the introduction of <span data-gap="3-2">[…]</span>, <span style="border-bottom:1px dotted currentColor" data-gap="3-3">5G</span> cellular networks, and the software-i-zation of cellular networks, the pace of change in wireless and mobile networking has only accelerated since the eighth edition

<a id="b4"></a>

The most important changes in this ninth edition are the following:

<a id="b5"></a>

- <strong>[Chapter 1](net-1.md)</strong> has been updated to reflect the ever-expanding reach and use of the Internet and its applications. A recent trend now reflected in both [Chapters 1](net-1.md) and [2](net-2.md) is the continuing evolution of the Internet’s structure in which user applications communicate with numerous small-scale servers over a multi-tiered Internet topology to a flatter structure in which applications increasingly communicate with servers located close to end users in datacenters operated by “hyperscalars” or in large content distribution networks.

<a id="b6"></a>

- <strong>[Chapter 2](net-2.md)</strong> has been updated to cover the new <span style="border-bottom:1px dotted currentColor" data-gap="3-4">HTTP/3</span> protocol and QUIC, while leaving the principles of end-end reliability and congestion control in <span style="border-bottom:1px dotted currentColor" data-gap="3-5">HTTP/3</span> to [Chapter 3](net-3.md). [Chapter 2](net-2.md) also contains new material on content distribution networks and updated coverage of “over-the-top” streaming services, both reflecting the ever-increasing prevalence of application services provided by scalable, distributed application-level infrastructure.

<a id="b7"></a>

- <strong>In [Chapter 3](net-3.md),</strong> our foundational treatment of reliable data transfer remains unchanged but our treatment of congestion control principles has been updated to balance coverage of traditional loss-based congestion control techniques with coverage of newer congestion control protocols (BBR in particular) that perform congestion control using measured connection delay and throughput. We also complete our treatment of QUIC (begun in [Chapter 2](net-2.md)), having studied the principles of reliable data transfer, connection management, and congestion control in this chapter.

<a id="b8"></a>

- <strong>[Chapter 4](net-4.md)</strong> covers the network-layer data plane. In addition to updates throughout, [Section 4.5](net-4-5.md) has been restructured to highlight the architectural principles of the Internet, while still covering middleboxes.

<a id="b9"></a>

- <strong>[Chapter 5](net-5.md),</strong> which covers the network-layer control plane, is updated throughout and provides new material on SDN, including Google’s Orion network control plane as a case study and adding new material on the “software-ization” of network control. Our separate treatment of network management, and SNMP in particular, has been streamlined.

<a id="b10"></a>

- <strong>[Chapter 6](net-6.md)</strong> has minor updates throughout but remains relatively unchanged. The chapter contains a new section on virtual extended LANs and an updated treatment of datacenter networks, reflecting changes over the past five years.

<a id="b11"></a>

In addition to these changes, we’ve also updated many sections throughout the book to reflect changes across the breadth of networking. In some cases, we have also retired material from the previous edition. As always, material that has been retired from the printed text can always be found on our book’s Companion Website and our authors’ Web site.

<a id="b12"></a>

### Audience

<a id="b13"></a>

This textbook is for a first course on computer networking. It can be used in both computer science and electrical engineering departments. In terms of programming languages, the book assumes only that the student has experience with C, <span style="border-bottom:1px dotted currentColor" data-gap="5-1">C++</span>, Java, or Python (and even then only in a few places). Although this book is more precise and analytical than many other introductory computer networking texts, it rarely uses any mathematical concepts that are not taught in high school. We have made a deliberate effort to avoid using any advanced calculus, probability, or stochastic process concepts (although we’ve included some homework problems for students with this advanced background). The book is therefore appropriate for undergraduate courses and for first-year graduate courses. It should also be useful to practitioners in the networking industry.

<a id="b14"></a>

## What Is Unique About This Textbook?

<a id="b15"></a>

The subject of computer networking is enormously complex, involving many concepts, protocols, and technologies that are woven together in an intricate manner. To cope with this scope and complexity, many computer networking texts are often organized around the “layers” of a network architecture. With a layered organization, students can see through the complexity of computer networking—they learn about the distinct concepts and protocols in one part of the architecture while seeing the big picture of how all parts fit together. From a pedagogical perspective, our personal experience has been that such a layered approach indeed works well. Nevertheless, we have found that the traditional approach of teaching—bottom up; that is, from the physical layer toward the application layer—is not the best approach for a modern course on computer networking.

<a id="b16"></a>

### A Top-Down Approach

<a id="b17"></a>

Our book broke new ground <span data-gap="6-1">[…]</span> years ago by treating networking in a top-down manner—that is, by beginning at the application layer and working its way down toward the physical layer. The feedback we received from teachers and students alike have confirmed that this top-down approach has many advantages and does indeed work well pedagogically. First, it places emphasis on the application layer (a “high growth area” in networking). Indeed, many of the recent revolutions in computer networking—including the Web, and media streaming—have taken place at the application layer. An early emphasis on application-layer issues differs from the approaches taken in most other texts, which have only a small amount of material on network applications, their requirements, application-layer paradigms (e.g., client-server and peer-to-peer), and application programming interfaces.

<a id="b18"></a>

Second, our experience as instructors (and that of many instructors who have used this text) has been that teaching networking applications near the beginning of the course is a powerful motivational tool. Students are thrilled to learn about how networking applications work—applications such as e-mail, streaming video, and the Web, which most students use on a daily basis. Once a student understands the applications, the student can then understand the network services needed to support these applications. The student can then, in turn, examine the various ways in which such services might be provided and implemented in the lower layers. Covering applications early thus provides motivation for the remainder of the text.

<a id="b19"></a>

Third, a top-down approach enables instructors to introduce network application development at an early stage. Students not only see how popular applications and protocols work, but also learn how easy it is to create their own network applications and application-layer protocols. With the top-down approach, students get early exposure to the notions of socket programming, service models, and protocols—important concepts that resurface in all subsequent layers. By providing socket programming examples in Python, we highlight the central ideas without confusing students with complex code. Undergraduates in electrical engineering and computer science will have no difficulty following the Python code.

<a id="b20"></a>

### An Internet Focus

<a id="b21"></a>

Although we dropped the phrase “Featuring the Internet” from the title of this book with the fourth edition, this doesn’t mean that we dropped our focus on the Internet. Indeed, nothing could be further from the case! Instead, since the Internet has become so pervasive, we felt that any networking textbook must have a significant focus on the Internet, and thus this phrase was somewhat unnecessary. We continue to use the Internet’s architecture and protocols as primary vehicles for studying fundamental computer networking concepts. Of course, we also include concepts and protocols from other network architectures. But the spotlight is clearly on the Internet, a fact reflected in our organizing the book around the Internet’s five-layer architecture: the application, transport, network, link, and physical layers.

<a id="b22"></a>

Another benefit of spotlighting the Internet is that most computer science and electrical engineering students are eager to learn about the Internet and its protocols. They know that the Internet has been a revolutionary and disruptive technology and can see that it is profoundly changing our world. Given the enormous relevance of the Internet, students are naturally curious about what is “under the hood.” Thus, it is easy for an instructor to get students excited about basic principles when using the Internet as the guiding focus.

<a id="b23"></a>

### Teaching Networking Principles

<a id="b24"></a>

Two of the unique features of the book—its top-down approach and its focus on the Internet—have appeared in the titles of our book. If we could have squeezed a <em>third</em> phrase into the subtitle, it would have contained the word <em>principles</em>. The field of networking is now mature enough that a number of fundamentally important issues can be identified. For example, in the transport layer, the fundamental issues include reliable communication over an unreliable network layer, connection establishment/ teardown and handshaking, congestion and flow control, and multiplexing. Three fundamentally important network-layer issues are determining “good” paths between two routers, interconnecting a large number of heterogeneous networks, and managing the complexity of a modern network. In the link layer, a fundamental problem is sharing a multiple access channel. In network security, techniques for providing confidentiality, authentication, and message integrity are all based on cryptographic fundamentals. This text identifies fundamental networking issues and studies approaches toward addressing these issues. The student learning these principles will gain knowledge with a long “shelf life”—long after many of today’s network standards and protocols have become obsolete, the principles they embody will remain important and relevant. We believe that the combination of using the Internet to get the student’s foot in the door and then emphasizing fundamental issues and solution approaches will allow the student to quickly understand just about any networking technology.

<a id="b25"></a>

### Student Resources

<a id="b26"></a>

Student resources are available on the Companion Website (CW) at http://pearson.com/cs-resources, as well as on our authors’ website, http://gaia.cs.umass.edu/kurose\_ross. Resources include:

<a id="b27"></a>

- <em>Additional technical material</em>. As we have added new material in each edition of our book, we’ve had to remove coverage of some existing topics to keep the book at manageable length. Material that appeared in earlier editions of the text is still of interest, and thus can be found on the book’s Website.

<a id="b28"></a>

- <em>Programming assignments</em>. The Website also provides a number of detailed programming assignments, which include building a multithreaded Web server, building an e-mail client with a GUI interface, programming the sender and receiver sides of a reliable data transport protocol, programming a distributed routing algorithm, and more.

<a id="b29"></a>

- <em>Wireshark labs</em>. One’s understanding of network protocols can be greatly deepened by seeing them in action. The Website provides numerous Wireshark assignments that enable students to actually observe the sequence of messages exchanged between two protocol entities. The Website includes separate Wireshark labs on HTTP, DNS, TCP, UDP, IP, ICMP, Ethernet, ARP, WiFi, TLS and on tracing all protocols involved in satisfying a request to fetch a Web page. We’ll continue to add new labs over time.

<a id="b30"></a>

- <em>Publisher’s Web site</em>. The Companion Website contains VideoNotes— video presentations of important topics throughout the book done by the authors, as well as walkthroughs of solutions to problems similar to those at the end of the chapter. We’ve seeded the Website with VideoNotes and online problems for [Chapters 1](net-1.md) through [5](net-5.md). As in earlier editions, the Website contains the interactive animations that illustrate many key networking concepts. Professors can integrate these interactive features into their lectures or use them as mini labs.

<a id="b31"></a>

- <em>Authors’ Website</em>. In addition to the Companion Website, the authors maintain a public Website, http://gaia.cs.umass.edu/kurose\_ross, which contains open resources including video lectures corresponding to sections in this book, additional interactive material for students, and mirrors of publicly available material from the Publisher’s Website, such as PowerPoint slides and Wireshark lab materials. Students have told us that the short videos covering the majority of book’s sections, knowledge checks and interactive exercises that create (and present solutions for) problems similar to selected end-of-chapter problems have been particularly valuable.

<a id="b32"></a>

## Pedagogical Features

<a id="b33"></a>

We have each been teaching computer networking for more than <span data-gap="9-1">[…]</span> years. Together, we bring more than <span data-gap="9-2">[…]</span> years of teaching experience to this text, during which time we have taught many thousands of students. We have also been active researchers in computer networking during this time. (In fact, Jim and Keith first met each other as master’s students in a computer networking course taught by Mischa Schwartz in 1979 at Columbia University.) We think all this gives us a good perspective on where networking has been and where it is likely to go in the future. Nevertheless, we have resisted temptations to bias the material in this book toward our own pet research projects. We figure you can visit our personal Web sites if you are interested in our research. Thus, this book is about modern computer networking—it is about contemporary protocols and technologies as well as the underlying principles behind these protocols and technologies. We also believe that learning (and teaching!) about networking can be fun. A sense of humor, use of analogies, and real-world examples in this book will hopefully make this material more fun

<a id="b34"></a>

## Supplements for Instructors

<a id="b35"></a>

We provide a complete supplements package to aid instructors in teaching this course. This material can be accessed from Pearson’s Instructor Resource Center (http://www.pearsonhighered.com/irc). There is also additional instructional material, including Wireshark labs, programming assignments, LMS packages (compatible with Canvas, Moodle, Blackboard and D2L), video lectures, and a mirror of Powerpoint slides, on the authors' web site.

<a id="b36"></a>

- <strong><em>PowerPoint</em></strong><sup>®</sup> <strong><em>slides</em></strong>. We provide PowerPoint slides for all eight chapters. The slides have been updated with this ninth edition. The slides cover each chapter in detail. They use graphics and animations (rather than relying only on monotonous text bullets) to make the slides interesting and visually appealing. We provide the original PowerPoint slides so you can customize them to best suit your own teaching needs. Some of these slides have been contributed by other instructors who have taught from our book.

<a id="b37"></a>

- <strong><em>Solutions</em></strong>. We provide a solutions manual for the homework problems in the text, programming assignments, and Wireshark labs. We have also developed LMS modules with questions that are similar to (but different than) the review questions and end-of chapter problems, as well as for the Wireshark Labs. These modules have been designed to work with most major LMSs, including Canvas, Moodle, Blackboard and D2L. See the authors’ Web site at http://gaia.cs.umass.edu/kurose\_ross/interactive for more information.

<a id="b38"></a>

## Chapter Dependencies

<a id="b39"></a>

The [first chapter](net-1.md) of this text presents a self-contained overview of computer networking. Introducing many key concepts and terminology, this chapter sets the stage for the rest of the book. All of the other chapters directly depend on this [first chapter](net-1.md). After completing [Chapter 1](net-1.md), we recommend instructors cover [Chapters 2](net-2.md) through [6](net-6.md) in sequence, following our top-down philosophy. Each of these five chapters leverages material from the preceding chapters. After completing the first six chapters, the instructor has quite a bit of flexibility. There are no interdependencies among the last two chapters, so they can be taught in any order. However, the last two chapters depends on the material in the first six chapters. Many instructors first teach the first six chapters and then teach one of the last two chapters for “dessert.”

<a id="b40"></a>

## One Final Note: We’d Love to Hear from You

<a id="b41"></a>

We encourage students and instructors to e-mail us with any comments they might have about our book. It’s been absolutely <em>wonderful</em> for us to hear from so many instructors and students from around the world about our first seven editions. We’ve incorporated many of these suggestions into later editions of the book. We also encourage instructors to send us new homework problems (and solutions) that would complement the current homework problems. We’ll post these on the instructor-only portion of the Web site. We also encourage instructors and students to create new interactive animations that illustrate the concepts and protocols in this book. If you have an animation that you think would be appropriate for this text, please submit it to us. If the animation (including notation and terminology) is appropriate, we’ll be happy to include it on the text’s Web site, with an appropriate reference to the animation’s authors.

<a id="b42"></a>

So, as the saying goes, “Keep those cards and letters coming!” Seriously, please <em>do</em> continue to send us interesting URLs, point out typos, disagree with any of our claims, and tell us what works and what doesn’t work. Tell us what you think should or shouldn’t be included in the next edition. Send your e-mail to kurose@cs.umass.edu and keithwross@nyu.edu.
