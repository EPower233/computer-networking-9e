# 2.6 Socket Programming: Creating Network Applications

原版第 226–242 页 · [中文](../zh/net-2-6.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-2-6.html)

参校 · 中文第 8 版第 121 页 · 2.7 套接字编程

<a id="b0"></a>

Now that we’ve looked at a number of important network applications, let’s explore how network application programs are actually created. Recall from [Section 2.1](net-2-1.md) that a typical network application consists of a pair of programs—a client program and a server program—residing in two different end systems. When these two programs are executed, a client process and a server process are created, and these processes communicate with each other by reading from, and writing to, sockets. When creating a network application, the developer’s main task is therefore to write the code for both the client and server programs.

<a id="b1"></a>

There are two types of network applications. One type is an implementation whose operation is specified in a protocol standard, such as an RFC or some other standards document; such an application is sometimes referred to as “open,” since the rules specifying its operation are known to all. For such an implementation, the client and server programs must conform to the rules dictated by the RFC. For example, the client program could be an implementation of the client side of the HTTP protocol, described in [Section 2.2](net-2-2.md) and precisely defined in RFC 2616; similarly, the server program could be an implementation of the HTTP server protocol, also precisely defined in RFC 2616. If one developer writes code for the client program and another developer writes code for the server program, and both developers carefully follow the rules of the RFC, then the two programs will be able to interoperate. Indeed, many of today’s network applications involve communication between client and server programs that have been created by independent developers—for example, a Google Chrome browser communicating with an Apache Web server, or a BitTorrent client communicating with BitTorrent tracker.

<a id="b2"></a>

The other type of network application is a proprietary network application. In this case, the client and server programs employ an application-layer protocol that has <em>not</em> been openly published in an RFC or elsewhere. A single developer (or development team) creates both the client and server programs, and the developer has complete control over what goes in the code. But because the code does not implement an open protocol, other independent developers will not be able to develop code that interoperates with the application.

<a id="b3"></a>

In this section, we’ll examine the key issues in developing a client-server application, and we’ll “get our hands dirty” by looking at code that implements a very simple client-server application. During the development phase, one of the first decisions the developer must make is whether the application is to run over TCP or over UDP. Recall that TCP is connection oriented and provides a reliable byte-stream channel through which data flows between two end systems. UDP is connectionless and sends independent packets of data from one end system to the other, without any guarantees about delivery. Recall also that when a client or server program implements a protocol defined by an RFC, it should use the well-known port number associated with the protocol; conversely, when developing a proprietary application, the developer must be careful to avoid using such well-known port numbers. (Port numbers were briefly discussed in [Section 2.1](net-2-1.md). They are covered in more detail in [Chapter 3](net-3.md).)

<a id="b4"></a>

We introduce UDP and TCP socket programming by way of a simple UDP application and a simple TCP application. We present the simple UDP and TCP applications in Python <span style="border-bottom:1px dotted currentColor" data-gap="227-1">3</span>. We could have written the code in Java, C, or <span style="border-bottom:1px dotted currentColor" data-gap="227-2">C++</span>, but we chose Python mostly because Python clearly exposes the key socket concepts. With Python there are fewer lines of code, and each line can be explained to the novice programmer without difficulty. But there’s no need to be frightened if you are not familiar with Python. You should be able to easily follow the code if you have experience programming in Java, C, or <span style="border-bottom:1px dotted currentColor" data-gap="227-3">C++</span>.

<a id="b5"></a>

If you are interested in client-server programming with Java, you are encouraged to see the Companion Website for this textbook; in fact, you can find there all the examples in this section (and associated labs) in Java. For readers who are interested in client-server programming in C, there are several good references available \[Donahoo 2001; Stevens 1997; Frost 1994\]; our Python examples below have a similar look and feel to C.

<a id="b6"></a>

## 2.6.1 Socket Programming with UDP

<a id="b7"></a>

In this subsection, we’ll write simple client-server programs that use UDP; in the following section, we’ll write similar programs that use TCP.

<a id="b8"></a>

Recall from [Section 2.1](net-2-1.md) that processes running on different machines communicate with each other by sending messages into sockets. We said that each process is analogous to a house and the process’s socket is analogous to a door. The application resides on one side of the door in the house; the transport-layer protocol resides on the other side of the door in the outside world. The application developer has control of everything on the application-layer side of the socket; however, it has little control of the transport-layer side.

<a id="b9"></a>

Now let’s take a closer look at the interaction between two communicating processes that use UDP sockets. Before the sending process can push a packet of data out the socket door, when using UDP, it must first attach a destination address to the packet. After the packet passes through the sender’s socket, the Internet will use this destination address to route the packet through the Internet to the socket in the receiving process. When the packet arrives at the receiving socket, the receiving process will retrieve the packet through the socket, and then inspect the packet’s contents and take appropriate action.

<a id="b10"></a>

So you may be now wondering, what goes into the destination address that is attached to the packet? As you might expect, the destination host’s IP address is part of the destination address. By including the destination IP address in the packet, the routers in the Internet will be able to route the packet through the Internet to the destination host. But because a host may be running many network application processes, each with one or more sockets, it is also necessary to identify the particular socket in the destination host. When a socket is created, an identifier, called a <strong>port number</strong>, is assigned to it. So, as you might expect, the packet’s destination address also includes the socket’s port number. In summary, the sending process attaches to the packet a destination address, which consists of the destination host’s IP address and the destination socket’s port number. Moreover, as we shall soon see, the sender’s source address—consisting of the IP address of the source host and the port number of the source socket—are also attached to the packet. However, attaching the source address to the packet is typically <em>not</em> done by the UDP application code; instead it is automatically done by the underlying operating system.

<a id="b11"></a>

We’ll use the following simple client-server application to demonstrate socket programming for both UDP and TCP:

<a id="b12"></a>

<strong>1.</strong> The client reads a line of characters (data) from its keyboard and sends the data to the server.

<a id="b13"></a>

<strong>2.</strong> The server receives the data and converts the characters to uppercase.

<a id="b14"></a>

<strong>3.</strong> The server sends the modified data to the client.

<a id="b15"></a>

<strong>4.</strong> The client receives the modified data and displays the line on its screen.

<a id="b16"></a>

[Figure 2.22](net-2-6.md#b18) highlights the main socket-related activity of the client and server that communicate over the UDP transport service.

<a id="b18"></a>

![Figure 2.22 · The client-server application using UDP — The client sends a datagram to port x at serverIP. The server replies to the client address and port. The client reads the reply and closes its socket.](../../assets/net/drawings/fig-2-22-en.svg)

<a id="b17"></a>

[Figure 2.22](net-2-6.md#b18): The client-server application using UDP

<a id="b19"></a>

Now let’s get our hands dirty and take a look at the client-server program pair for a UDP implementation of this simple application. We also provide a detailed, line-by-line analysis after each program. We’ll begin with the UDP client, which will send a simple application-level message to the server. In order for the server to be able to receive and reply to the client’s message, it must be ready and running—that is, it must be running as a process before the client sends its message.

<a id="b20"></a>

The client program is called UDPClient.py, and the server program is called UDPServer.py. In order to emphasize the key issues, we intentionally provide code that is minimal. “Good code” would certainly have a few more auxiliary lines, in particular for handling error cases. For this application, we have arbitrarily chosen <span style="border-bottom:1px dotted currentColor" data-gap="230-1">12000</span> for the server port number.

<a id="b21"></a>

### UDPClient.py

<a id="b22"></a>

Here is the code for the client side of the application:

<a id="b23"></a>

```
from socket import *
serverName = 'hostname'
serverPort = 12000
clientSocket = socket(AF_INET, SOCK_DGRAM)
message = input('Input lowercase sentence:')
clientSocket.sendto(message.encode(),(serverName, serverPort))
modifiedMessage, serverAddress = clientSocket.recvfrom(2048)
print(modifiedMessage.decode())
clientSocket.close()
```

<a id="b24"></a>

Now let’s take a look at the various lines of code in UDPClient.py.

<a id="b25"></a>

```
from socket import *
```

<a id="b26"></a>

The `socket` module forms the basis of all network communications in Python. By including this line, we will be able to create sockets within our program.

<a id="b27"></a>

```
serverName = 'hostname'
serverPort = 12000
```

<a id="b28"></a>

The first line sets the variable `serverName` to the string ‘hostname’. Here, we provide a string containing either the IP address of the server (e.g., “<span style="border-bottom:1px dotted currentColor" data-gap="231-1">128.138.32.126</span>”) or the hostname of the server (e.g., “cis.poly.edu”). If we use the hostname, then a DNS lookup will automatically be performed to get the IP address.) The second line sets the integer variable `serverPort` to <span style="border-bottom:1px dotted currentColor" data-gap="231-2">12000</span>.

<a id="b29"></a>

```
clientSocket = socket(AF_INET, SOCK_DGRAM)
```

<a id="b30"></a>

This line creates the client’s socket, called `clientSocket`. The first parameter indicates the address family; in particular, `AF_INET` indicates that the underlying network is using <span style="border-bottom:1px dotted currentColor" data-gap="231-3">IPv4</span>. (Do not worry about this now—we will discuss <span style="border-bottom:1px dotted currentColor" data-gap="231-4">IPv4</span> in [Chapter 4](net-4.md).) The second parameter indicates that the socket is of type `SOCK_DGRAM`, which means it is a UDP socket (rather than a TCP socket). Note that we are not specifying the port number of the client socket when we create it; we are instead letting the operating system do this for us. Now that the client process’s door has been created, we will want to create a message to send through the door.

> 中文第 8 版第 124 页　旧版 UDP 示例把 AF\_INET 解释为使用 IPv4 地址族，用 SOCK\_DGRAM 指定数据报套接字。

<a id="b31"></a>

```
message = input('Input lowercase sentence:')
```

<a id="b32"></a>

`input()` is a built-in function in Python. When this command is executed, the user at the client is prompted with the words “Input lowercase sentence:” The user then uses her keyboard to input a line, which is put into the variable `message`. Now that we have a socket and a message, we will want to send the message through the socket to the destination host.

<a id="b33"></a>

```
clientSocket.sendto(message.encode(), (serverName, serverPort))
```

<a id="b34"></a>

In the above line, we first convert the message from string type to byte type, as we need to send bytes into a socket; this is done with the `encode()` method. The method `sendto()` attaches the destination address (`serverName`, `serverPort`) to the message and sends the resulting packet into the process’s socket, `clientSocket`. (As mentioned earlier, the source address is also attached to the packet, although this is done automatically rather than explicitly by the code.) Sending a client-to-server message via a UDP socket is that simple! After sending the packet, the client waits to receive data from the server.

<a id="b35"></a>

```
modifiedMessage, serverAddress = clientSocket.recvfrom(2048)
```

<a id="b36"></a>

With the above line, when a packet arrives from the Internet at the client’s socket, the packet’s data is put into the variable `modifiedMessage` and the packet’s source address is put into the variable `serverAddress`. The variable `serverAddress` contains both the server’s IP address and the server’s port number. The program UDPClient doesn’t actually need this server address information, since it already knows the server address from the outset; but this line of Python provides the server address nevertheless. The method `recvfrom` also takes the buffer size 2048 as input. (This buffer size works for most purposes.)

<a id="b37"></a>

```
print(modifiedMessage.decode())
```

<a id="b38"></a>

This line prints out modifiedMessage on the user’s display, after converting the message from bytes to string. It should be the original line that the user typed, but now capitalized.

<a id="b39"></a>

```
clientSocket.close()
```

<a id="b40"></a>

This line closes the socket. The process then terminates.

<a id="b41"></a>

### UDPServer.py

<a id="b42"></a>

Let’s now take a look at the server side of the application:

<a id="b43"></a>

> The PDF has an unmatched quote in a `bind` call on this page. The listing here uses the empty host string `''` printed in the full TCP server example on [page 240](net-2-6.md#b85).

<a id="b44"></a>

```
from socket import *
serverPort = 12000
serverSocket = socket(AF_INET, SOCK_DGRAM)
serverSocket.bind(('', serverPort))
print("The server is ready to receive")
while True:
    message, clientAddress = serverSocket.recvfrom(2048)
    modifiedMessage = message.decode().upper()
    serverSocket.sendto(modifiedMessage.encode(), clientAddress)
```

> 校注　本页两处 bind 语句的空字符串引号在底本中残缺。阅读版依据第 240 页的完整示例补齐空字符串。

<a id="b45"></a>

Note that the beginning of UDPServer is similar to UDPClient. It also imports the socket module, also sets the integer variable `serverPort` to <span style="border-bottom:1px dotted currentColor" data-gap="233-1">12000</span>, and also creates a socket of type `SOCK_DGRAM` (a UDP socket). The first line of code that is significantly different from UDPClient is:

<a id="b46"></a>

```
serverSocket.bind(('', serverPort))
```

<a id="b47"></a>

The above line binds (that is, assigns) the port number <span style="border-bottom:1px dotted currentColor" data-gap="233-2">12000</span> to the server’s socket. Thus, in UDPServer, the code (written by the application developer) is explicitly assigning a port number to the socket. In this manner, when anyone sends a packet to port <span style="border-bottom:1px dotted currentColor" data-gap="233-3">12000</span> at the IP address of the server, that packet will be directed to this socket. UDPServer then enters a while loop; the while loop will allow UDPServer to receive and process packets from clients indefinitely. In the while loop, UDPServer waits for a packet to arrive.

<a id="b48"></a>

```
message, clientAddress = serverSocket.recvfrom(2048)
```

<a id="b49"></a>

This line of code is similar to what we saw in UDPClient. When a packet arrives at the server’s socket, the packet’s data is put into the variable `message` and the packet’s source address is put into the variable `clientAddress`. The variable clientAddress contains both the client’s IP address and the client’s port number. Here, UDPServer <em>will</em> make use of this address information, as it provides a return address, similar to the return address with ordinary postal mail. With this source address information, the server now knows to where it should direct its reply.

<a id="b50"></a>

```
modifiedMessage = message.decode().upper()
```

<a id="b51"></a>

This line is the heart of our simple application. It takes the line sent by the client and, after converting the message to a string, uses the method `upper()` to capitalize it.

<a id="b52"></a>

```
serverSocket.sendto(modifiedMessage.encode(), clientAddress)
```

<a id="b53"></a>

This last line attaches the client’s address (IP address and port number) to the capitalized message (after converting the string to bytes), and sends the resulting packet into the server’s socket. (As mentioned earlier, the server address is also attached to the packet, although this is done automatically rather than explicitly by the code.) The Internet will then deliver the packet to this client address. After the server sends the packet, it remains in the while loop, waiting for another UDP packet to arrive (from any client running on any host).

<a id="b54"></a>

To test the pair of programs, you run UDPClient.py on one host and UDPServer.py on another host. Be sure to include the proper hostname or IP address of the server in UDPClient.py. Next, you execute UDPServer.py, the compiled server program, in the server host. This creates a process in the server that idles until it is contacted by some client. Then you execute UDPClient.py, the compiled client program, in the client. This creates a process in the client. Finally, to use the application at the client, you type a sentence followed by a carriage return.

<a id="b55"></a>

To develop your own UDP client-server application, you can begin by slightly modifying the client or server programs. For example, instead of converting all the letters to uppercase, the server could count the number of times the letter <em>s</em> appears and return this number. Or you can modify the client so that after receiving a capitalized sentence, the user can continue to send more sentences to the server.

<a id="b56"></a>

## 2.6.2 Socket Programming with TCP

<a id="b57"></a>

Unlike UDP, TCP is a connection-oriented protocol. This means that before the client and server can start to send data to each other, they first need to handshake and establish a TCP connection. One end of the TCP connection is attached to the client socket and the other end is attached to a server socket. When creating the TCP connection, we associate with it the client socket address (IP address and port number) and the server socket address (IP address and port number). With the TCP connection established, when one side wants to send data to the other side, it just drops the data into the TCP connection via its socket. This is different from UDP, for which the server must attach a destination address to the packet before dropping it into the socket.

<a id="b58"></a>

Now let’s take a closer look at the interaction of client and server programs in TCP. The client has the job of initiating contact with the server. In order for the server to be able to react to the client’s initial contact, the server has to be ready. This implies two things. First, as in the case of UDP, the TCP server must be running as a process before the client attempts to initiate contact. Second, the server program must have a special door—more precisely, a special socket—that welcomes some initial contact from a client process running on an arbitrary host. Using our house/door analogy for a process/socket, we will sometimes refer to the client’s initial contact as “knocking on the welcoming door.”

<a id="b59"></a>

With the server process running, the client process can initiate a TCP connection to the server. This is done in the client program by creating a TCP socket. When the client creates its TCP socket, it specifies the address of the welcoming socket in the server, namely, the IP address of the server host and the port number of the socket. After creating its socket, the client initiates a three-way handshake and establishes a TCP connection with the server. The three-way handshake, which takes place within the transport layer, is completely invisible to the client and server programs.

<a id="b60"></a>

During the three-way handshake, the client process knocks on the welcoming door of the server process. When the server “hears” the knocking, it creates a new door—more precisely, a <em>new</em> socket that is dedicated to that particular client. In our example below, the welcoming door is a TCP socket object that we call `serverSocket`; the newly created socket dedicated to the client making the connection is called `connectionSocket`. Students who are encountering TCP sockets for the first time sometimes confuse the welcoming socket (which is the initial point of contact for all clients wanting to communicate with the server), and each newly created server-side connection socket that is subsequently created for communicating with each client.

<a id="b61"></a>

From the application’s perspective, the client’s socket and the server’s connection socket are directly connected by a pipe. As shown in [Figure 2.23](net-2-6.md#b63), the client process can send arbitrary bytes into its socket, and TCP guarantees that the server process will receive (through the connection socket) each byte in the order sent. TCP thus provides a reliable service between the client and server processes. Furthermore, just as people can go in and out the same door, the client process not only sends bytes into but also receives bytes from its socket; similarly, the server process not only receives bytes from but also sends bytes into its connection socket.

<a id="b63"></a>

![Figure 2.23 · The TCPServer process has two sockets — The client socket performs a three-way handshake with the welcoming socket. Bytes flow in both directions between the client socket and the connection socket.](../../assets/net/drawings/fig-2-23-en.svg)

<a id="b62"></a>

[Figure 2.23](net-2-6.md#b63): The TCPServer process has two sockets

<a id="b64"></a>

We use the same simple client-server application to demonstrate socket programming with TCP: The client sends one line of data to the server, the server capitalizes the line and sends it back to the client. [Figure 2.24](net-2-6.md#b66) highlights the main socket-related activity of the client and server that communicate over the TCP transport service.

<a id="b66"></a>

![Figure 2.24 · The client-server application using TCP — The server waits for connections on port x. After TCP setup the client sends a request and reads a reply. The server closes the connection socket and waits again.](../../assets/net/drawings/fig-2-24-en.svg)

<a id="b65"></a>

[Figure 2.24](net-2-6.md#b66): The client-server application using TCP

<a id="b67"></a>

### TCPClient.py

<a id="b68"></a>

Here is the code for the client side of the application:

<a id="b69"></a>

```
from socket import *
serverName = 'servername'
serverPort = 12000
clientSocket = socket(AF_INET, SOCK_STREAM)
clientSocket.connect((serverName,serverPort))
sentence = input('Input lowercase sentence:')
clientSocket.send(sentence.encode())
modifiedSentence = clientSocket.recv(1024)
print('From Server: ', modifiedSentence.decode())
clientSocket.close()
```

<a id="b70"></a>

Let’s now take a look at the various lines in the code that differ significantly from the UDP implementation. The first such line is the creation of the client socket.

<a id="b71"></a>

```
clientSocket = socket(AF_INET, SOCK_STREAM)
```

<a id="b72"></a>

This line creates the client’s socket, called `clientSocket`. The first parameter again indicates that the underlying network is using <span style="border-bottom:1px dotted currentColor" data-gap="238-1">IPv4</span>. The second parameter indicates that the socket is of type `SOCK_STREAM`, which means it is a TCP socket (rather than a UDP socket). Note that we are again not specifying the port number of the client socket when we create it; we are instead letting the operating system do this for us. Now the next line of code is very different from what we saw in UDPClient:

> 中文第 8 版第 127 页　旧版 TCP 示例仍用 AF\_INET 指定 IPv4 地址族，第二个参数改用 SOCK\_STREAM 指定流式套接字。

<a id="b73"></a>

```
clientSocket.connect((serverName,serverPort))
```

<a id="b74"></a>

Recall that before the client can send data to the server (or vice versa) using a TCP socket, a TCP connection must first be established between the client and server. The above line initiates the TCP connection between the client and server. The parameter of the `connect()` method is the address of the server side of the connection. After this line of code is executed, the three-way handshake is performed and a TCP connection is established between the client and server.

<a id="b75"></a>

```
sentence = input('Input lowercase sentence:')
```

<a id="b76"></a>

As with UDPClient, the above obtains a sentence from the user. The string `sentence` continues to gather characters until the user ends the line by typing a carriage return. The next line of code is also very different from UDPClient:

<a id="b77"></a>

```
clientSocket.send(sentence.encode())
```

<a id="b78"></a>

The above line sends the `sentence` through the client’s socket and into the TCP connection. Note that the program does <em>not</em> explicitly create a packet and attach the destination address to the packet, as was the case with UDP sockets. Instead the client program simply drops the bytes in the string `sentence` into the TCP connection. The client then waits to receive bytes from the server.

<a id="b79"></a>

```
modifiedSentence = clientSocket.recv(2048)
```

<a id="b80"></a>

When characters arrive from the server, they get placed into the string `modifiedSentence`. Characters continue to accumulate in `modifiedSentence` until the line ends with a carriage return character. After printing the capitalized sentence, we close the client’s socket:

<a id="b81"></a>

```
clientSocket.close()
```

<a id="b82"></a>

This last line closes the socket and, hence, closes the TCP connection between the client and the server. It causes TCP in the client to send a TCP message to TCP in the server (see [Section 3.5](net-3-5.md)).

<a id="b83"></a>

### TCPServer.py

<a id="b84"></a>

Now let’s take a look at the server program.

<a id="b85"></a>

```
from socket import *
serverPort = 12000
serverSocket = socket(AF_INET,SOCK_STREAM)
serverSocket.bind(('',serverPort))
serverSocket.listen(1)
print('The server is ready to receive')
while True:
    connectionSocket, addr = serverSocket.accept()
    sentence = connectionSocket.recv(1024).decode()
    capitalizedSentence = sentence.upper()
    connectionSocket.send(capitalizedSentence.encode())
    connectionSocket.close()
```

<a id="b86"></a>

Let’s now take a look at the lines that differ significantly from UDPServer and TCPClient. As with TCPClient, the server creates a TCP socket with:

<a id="b87"></a>

```
serverSocket=socket(AF_INET,SOCK_STREAM)
```

<a id="b88"></a>

Similar to UDPServer, we associate the server port number, `serverPort`, with this socket:

<a id="b89"></a>

> The PDF has an unmatched quote in a `bind` call on this page. The listing here uses the empty host string `''` printed in the full TCP server example on [page 240](net-2-6.md#b85).

<a id="b90"></a>

```
serverSocket.bind(('',serverPort))
```

> 校注　原页分行讲解里的引号不完整。此行已根据同页完整程序补齐空字符串。

<a id="b91"></a>

But with TCP, `serverSocket` will be our welcoming socket. After establishing this welcoming door, we will wait and listen for some client to knock on the door:

<a id="b92"></a>

```
serverSocket.listen(1)
```

<a id="b93"></a>

This line has the server listen for TCP connection requests from the client. The parameter specifies the maximum number of queued connections (at least <span style="border-bottom:1px dotted currentColor" data-gap="240-1">1</span>).

<a id="b94"></a>

```
connectionSocket, addr = serverSocket.accept()
```

<a id="b95"></a>

When a client knocks on this door, the program invokes the `accept()` method for serverSocket, which creates a new socket in the server, called `connectionSocket`, dedicated to this particular client. The client and server then complete the handshaking, creating a TCP connection between the client’s `clientSocket` and the server’s `connectionSocket`. With the TCP connection established, the client and server can now send bytes to each other over the connection. With TCP, all bytes sent from one side are only guaranteed to arrive at the other side but also guaranteed to arrive in order.

<a id="b96"></a>

```
connectionSocket.close()
```

<a id="b97"></a>

In this program, after sending the modified sentence to the client, we close the connection socket. But since `serverSocket` remains open, another client can now knock on the door and send the server a sentence to modify.

<a id="b98"></a>

This completes our discussion of socket programming in TCP. You are encouraged to run the two programs in two separate hosts, and also to modify them to achieve slightly different goals. You should compare the UDP program pair with the TCP program pair and see how they differ. You should also do many of the socket programming assignments described at the end of [Chapters 2](net-2.md) and [3](net-3.md). Finally, we hope someday, after mastering these and more advanced socket programs, you will write your own popular network application, become very rich and famous, and remember the authors of this textbook!

<a id="b99"></a>

## 2.6.3 Socket Programming with QUIC

<a id="b100"></a>

We will close this section with a high-level discussion of how an application developer would use a QUIC API to send messages between a client and server. Consider what happens when a Web browser uses the <span style="border-bottom:1px dotted currentColor" data-gap="241-1">HTTP/3</span> protocol to request a Web page from a server also running <span style="border-bottom:1px dotted currentColor" data-gap="241-2">HTTP/3</span>. Instead of initiating a traditional TCP handshake, the client initiates a QUIC handshake on top of UDP. QUIC incorporates the <span style="border-bottom:1px dotted currentColor" data-gap="241-3">TLS 1.3</span> handshake into the QUIC handshake, meaning the connection and encryption setup are done in parallel, and not serially as when <span style="border-bottom:1px dotted currentColor" data-gap="242-1">HTTP/2</span>. Even though UDP is connectionless, QUIC is connection-oriented, allowing the client and server to retain connection information across different HTTP requests for the same or different Web pages.

<a id="b101"></a>

Let’s now turn our attention to the <span style="border-bottom:1px dotted currentColor" data-gap="242-2">HTTP/3</span> server with a connection already established between the client and the server. After receiving request(s) over the QUIC connection, the server will need to send HTTP messages, each encapsulating an object, to the client. The <span style="border-bottom:1px dotted currentColor" data-gap="242-3">HTTP/3</span> server will use the QUIC API to create a separate stream and a corresponding stream ID for each message it wants to send. For example, the server may create Stream <span data-gap="242-4">[…]</span> for the HTML base page, create Stream <span data-gap="242-5">[…]</span> for a CSS object, and Stream <span data-gap="242-6">[…]</span> for an image. It could then send all three of these messages back-to-back into the QUIC connection. When <span style="border-bottom:1px dotted currentColor" data-gap="242-7">HTTP/3</span> wants to send a message, it specifies, to the QUIC API, the QUIC connection ID and the stream ID. Tasks such as encryption, breaking the streams (i.e., messages) into smaller frames, and stream multiplexing are all handled by the QUIC sublayer internally. The <span style="border-bottom:1px dotted currentColor" data-gap="242-8">HTTP/3</span> server can also indicate to the QUIC API that it should prioritize streams based on the importance of the resource. For instance, the <span style="border-bottom:1px dotted currentColor" data-gap="242-9">HTTP/3</span> server can tell QUIC to prioritize the HTML content (as it forms the basic structure of the web page) and send it before other resources like images or JavaScript.

<a id="b102"></a>

Importantly, the <span style="border-bottom:1px dotted currentColor" data-gap="242-10">HTTP/3</span> code interacts with the QUIC API and not with the underlying UDP socket API. So from the perspective of the <span style="border-bottom:1px dotted currentColor" data-gap="242-11">HTTP/3</span> application developer, <span style="border-bottom:1px dotted currentColor" data-gap="242-12">HTTP/3</span> runs over the QUIC transport protocol.
