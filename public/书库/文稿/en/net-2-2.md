# 2.2 The Web and HTTP

原版第 153–180 页 · [中文](../zh/net-2-2.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-2-2.html)

参校 · 中文第 8 版第 82 页 · 2.2 Web 和 HTTP

<a id="b0"></a>

Until the early 1990s, the Internet was used primarily by researchers, academics, and university students to log in to remote hosts, to transfer files from local hosts to remote hosts and vice versa, to receive and send news, and to receive and send electronic mail. Although these applications were (and continue to be) extremely useful, the Internet was essentially unknown outside of the academic and research communities. Then, in the early 1990s, a major new application arrived on the scene—the World Wide Web \[Berners-Lee 1994\]. The Web was the first Internet application that caught the general public’s eye. It dramatically changed how people interact inside and outside their work environments. It elevated the Internet from just one of many data networks to essentially the one and only data network.

<a id="b1"></a>

Perhaps what appeals the most to users is that the Web operates <em>on demand</em>. Users receive what they want, when they want it. This is unlike traditional broadcast radio and television, which force users to tune in when the content provider makes the content available. In addition to being available on demand, the Web has many other compelling features that people love and cherish. It is enormously easy for any individual to make information available over the Web—everyone can become a publisher at extremely low cost. Hyperlinks and search engines help us navigate through an ocean of information. Photos and videos stimulate our senses. Forms, JavaScript, video, and many other devices enable us to interact with pages and sites. And the Web and its protocols serve as a platform for generative AI, YouTube, Web-based e-mail (such as Gmail), and most mobile Internet applications, including Instagram and Google Maps.

<a id="b2"></a>

## 2.2.1 Overview of HTTP

<a id="b3"></a>

The <strong>HyperText Transfer Protocol (HTTP)</strong> is defined in \[RFC 1945\], \[RFC 7230\], \[RFC 7540\] and \[RFC 9114\]. Today the vast majority of applications run over HTTP, including Web browsing, video streaming, social media, and email between clients and mail servers. Also, smartphone apps typically communicate with servers over HTTP.

<a id="b4"></a>

HTTP is implemented in two programs: a client program and a server program. The client program and server program, executing on different end systems, talk to each other by exchanging HTTP messages. HTTP defines the structure of these messages and how the client and server exchange the messages. Before explaining HTTP in detail, we should review some Web terminology.

<a id="b5"></a>

A <strong>Web page</strong> (also called a document) consists of objects. An <strong>object</strong> is simply a file—such as an HTML file, a JPEG image, a Javascrpt file, a CCS style sheet file, or a video clip—that is addressable by a single URL. Most Web pages consist of a <strong>base HTML file</strong> and several referenced objects. For example, if a Web page contains HTML text and five JPEG images, then the Web page has six objects: the base HTML file plus the five images. The base HTML file references the other objects in the page with the objects’ URLs. Each URL has two components: the hostname of the server that houses the object and the object’s path name. For example, the URL

> 校注　原页把脚本名和样式表名分别印成 Javascrpt 和 CCS。译文采用 JavaScript 和 CSS。

<a id="b6"></a>

```
http://www.someSchool.edu/someDepartment/picture.gif
```

<a id="b7"></a>

has `www.someSchool.edu` for a hostname and `/someDepartment/picture.gif` for a path name. Because <strong>Web browsers</strong> (such as Chrome and Edge) implement the client side of HTTP, in the context of the Web, we will use the words <em>browser</em> and <em>client</em> interchangeably. <strong>Web servers</strong>, which implement the server side of HTTP, house Web objects, each addressable by a URL. Popular Web servers include Apache, Nginx, and Microsoft Internet Information Server.

<a id="b8"></a>

HTTP defines how Web clients request Web pages from Web servers and how servers transfer Web pages to clients. We discuss the interaction between client and server in detail later, but the general idea is illustrated in [Figure 2.6](net-2-2.md#b10). When a user requests a Web page (for example, clicks on a hyperlink), the browser sends HTTP request messages for the objects in the page to the server. The server receives the requests and responds with HTTP response messages that contain the objects.

<a id="b10"></a>

![Figure 2.6 · HTTP request-response behavior — A PC running Microsoft Edge and an Android phone running Google Chrome each send an HTTP request to the Apache Web server and receive a response.](../../assets/net/drawings/fig-2-6-en.svg)

<a id="b9"></a>

[Figure 2.6](net-2-2.md#b10): HTTP request-response behavior

<a id="b11"></a>

Depending on the HTTP version, HTTP can use either TCP or UDP as its underlying transport protocol. Using UDP is a relatively new development. We’ll first discuss HTTP assuming TCP is the underyling transport protocol. We’ll then discuss HTTP over UDP in [Section 2.2.7](net-2-2.md#b100). The HTTP client first initiates a TCP connection with the server. Once the connection is established, the browser and the server processes access TCP through their socket interfaces. As described in [Section 2.1](net-2-1.md), on the client side the socket interface is the door between the client process and the TCP connection; on the server side it is the door between the server process and the TCP connection. The client sends HTTP request messages into its socket interface and receives HTTP response messages from its socket interface. Similarly, the HTTP server receives request messages from its socket interface and sends response messages into its socket interface. Once the client sends a message into its socket interface, the message is out of the client’s hands and is “in the hands” of TCP. Recall from [Section 2.1](net-2-1.md) that TCP provides a reliable data transfer service to HTTP. This implies that each HTTP request message sent by a client process eventually arrives intact at the server; similarly, each HTTP response message sent by the server process eventually arrives intact at the client. Here we see one of the great advantages of a layered architecture—HTTP need not worry about lost data or the details of how TCP recovers from loss or reordering of data within the network. That is the job of TCP and the protocols in the lower layers of the protocol stack.

<a id="b12"></a>

It is important to note that the server sends requested files to clients without storing any state information about the client. If a particular client asks for the same object twice in a period of a few seconds, the server does not respond by saying that it just served the object to the client; instead, the server resends the object, as it has completely forgotten what it did earlier. Because an HTTP server maintains no information about the clients, HTTP is said to be a <strong>stateless protocol</strong>. We also remark that the Web uses the client-server application architecture, as described in [Section 2.1](net-2-1.md). A Web server is always on, with a fixed IP address, and it services requests from potentially millions of different browsers.

<a id="b13"></a>

HTTP has gone through many versions. The original version of HTTP, <span style="border-bottom:1px dotted currentColor" data-gap="156-1">HTTP/1.0</span>, dates back to the early 1990s \[RFC 1945\]. Since then <span style="border-bottom:1px dotted currentColor" data-gap="156-2">HTTP/1.1</span> \[RFC 7320\] and <span style="border-bottom:1px dotted currentColor" data-gap="156-3">HTTP/2</span> \[RFC 7540\] have been widely deployed. <span style="border-bottom:1px dotted currentColor" data-gap="156-4">HTTP/1.0</span>, <span style="border-bottom:1px dotted currentColor" data-gap="156-5">HTTP/1.1</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="156-6">HTTP/2</span> all run on top of TCP. More recently, <span style="border-bottom:1px dotted currentColor" data-gap="156-7">HTTP/3</span> has been standardized \[RFC 9114\] and is gaining traction. <span style="border-bottom:1px dotted currentColor" data-gap="156-8">HTTP/3</span>, discussed in [Section 2.2.7](net-2-2.md#b100), runs over UDP.

<a id="b14"></a>

## 2.2.2 Non-Persistent and Persistent Connections

<a id="b15"></a>

In many Internet applications, the client and server communicate for an extended period of time, with the client making a series of requests and the server responding to each of the requests. Depending on the application and on how the application is being used, the series of requests may be made back-to-back, periodically at regular intervals, or intermittently. When this client-server interaction is taking place over TCP, the application developer needs to make an important decision—should each request/response pair be sent over a <em>separate</em> TCP connection, or should all of the requests and their corresponding responses be sent over the <em>same</em> TCP connection? In the former approach, the application is said to use <strong>non-persistent connections</strong>; and in the latter approach, <strong>persistent connections</strong>. To gain a deep understanding of this design issue, let’s examine the advantages and disadvantages of persistent connections in the context of a specific application, namely, HTTP, which can use both non-persistent connections and persistent connections.

<a id="b16"></a>

### HTTP with Non-Persistent Connections

<a id="b17"></a>

Let’s walk through the steps of transferring a Web page from server to client for the case of non-persistent connections. Let’s suppose the page consists of a base HTML file and <span style="border-bottom:1px dotted currentColor" data-gap="157-1">10</span> JPEG images, and that all <span style="border-bottom:1px dotted currentColor" data-gap="157-2">11</span> of these objects reside on the same server. Further suppose the URL for the base HTML file is

> 中文第 8 版第 84 页　旧版例中的页面含 1 个基本 HTML 文件和 10 幅 JPEG 图像。非持续连接每次只传送一个对象，取回整页共需 11 条 TCP 连接。

<a id="b18"></a>

```
http://www.someSchool.edu/someDepartment/home.index
```

<a id="b19"></a>

Here is what happens:

<a id="b20"></a>

<strong>1.</strong> The HTTP client process initiates a TCP connection to the server `www.someSchool.edu` on port number <span style="border-bottom:1px dotted currentColor" data-gap="157-3">80</span>, which is the default port number for HTTP. Associated with the TCP connection, there will be a socket at the client and a socket at the server.

<a id="b21"></a>

<strong>2.</strong> The HTTP client sends an HTTP request message to the server via its socket. The request message includes the path name `/someDepartment/home.index`. (We will discuss HTTP messages in some detail below.)

<a id="b22"></a>

<strong>3.</strong> The HTTP server process receives the request message via its socket, retrieves the object `/someDepartment/home.index` from its storage (RAM or disk), encapsulates the object in an HTTP response message, and sends the response message to the client via its socket.

<a id="b23"></a>

<strong>4.</strong> The HTTP server process tells TCP to close the TCP connection. (But TCP doesn’t actually terminate the connection until it knows for sure that the client has received the response message intact.)

<a id="b24"></a>

<strong>5.</strong> The HTTP client receives the response message. The TCP connection terminates. The message indicates that the encapsulated object is an HTML file. The client extracts the file from the response message, examines the HTML file, and finds references to the <span style="border-bottom:1px dotted currentColor" data-gap="158-1">10</span> JPEG objects.

<a id="b25"></a>

<strong>6.</strong> The first four steps are then repeated for each of the referenced JPEG objects.

<a id="b26"></a>

As the browser receives the Web page, it displays the page to the user. Two different browsers may interpret (that is, display to the user) a Web page in somewhat different ways. HTTP has nothing to do with how a Web page is interpreted by a client. The HTTP specifications (\[RFC 1945\] and \[RFC 7540\]) define only the communication protocol between the client HTTP program and the server HTTP program.

<a id="b27"></a>

The steps above illustrate the use of non-persistent connections, where each TCP connection is closed after the server sends the object—the connection does not persist for other objects. Note that each non-persistent TCP connection transports exactly one request message and one response message. Thus, in this example, when a user requests the Web page, <span style="border-bottom:1px dotted currentColor" data-gap="158-2">11</span> TCP connections are generated.

<a id="b28"></a>

Before continuing, let’s do a back-of-the-envelope calculation to estimate the amount of time that elapses from when a client requests the base HTML file until the entire file is received by the client. To this end, we define the <strong>round-trip time (RTT)</strong>, which is the time it takes for a small packet to travel from client to server and then back to the client. The RTT includes packet-propagation delays, packet-queuing delays in intermediate routers and switches, and packet-processing delays. (These delays were discussed in [Section 1.4](net-1-4.md).) Now consider what happens when a user clicks on a hyperlink. As shown in [Figure 2.7](net-2-2.md#b30), this causes the browser to initiate a TCP connection between the browser and the Web server; this involves a “three-way handshake”—the client sends a small TCP segment to the server, the server acknowledges and responds with a small TCP segment, and, finally, the client acknowledges back to the server. The first two parts of the three-way handshake take one RTT. After completing the first two parts of the handshake, the client sends the HTTP request message combined with the third part of the three-way handshake (the acknowledgment) into the TCP connection. Once the request message arrives at the server, the server sends the HTML file into the TCP connection. This HTTP request/response eats up another RTT. Thus, roughly, the total response time is two RTTs plus the transmission time at the server of the HTML file.

<a id="b30"></a>

![Figure 2.7 · Time to request and receive an HTML file — One RTT initiates the TCP connection and one RTT elapses between the file request and the arrival of its first bit. Receiving the entire file takes the additional file transmission time.](../../assets/net/drawings/fig-2-7-en.svg)

<a id="b29"></a>

[Figure 2.7](net-2-2.md#b30): Back-of-the-envelope calculation for the time needed to request and receive an HTML file

<a id="b31"></a>

### HTTP with Persistent Connections

<a id="b32"></a>

Non-persistent connections have some shortcomings. First, a brand-new connection must be established and maintained for <em>each requested object</em>. For each of these connections, TCP buffers must be allocated and TCP variables must be kept in both the client and server. This can place a significant burden on the Web server, which may be serving requests from hundreds of different clients simultaneously. Second, as we just described, each object suffers a delivery delay of two RTTs—one RTT to establish the TCP connection and one RTT to request and receive an object.

<a id="b33"></a>

With persistent connections, as employed in <span style="border-bottom:1px dotted currentColor" data-gap="160-1">HTTP/1.1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="160-2">HTTP/2</span>, the server leaves the TCP connection open after sending a response. Subsequent requests and responses between the same client and server can be sent over the same connection. In particular, an entire Web page (in the example above, the base HTML file and the <span style="border-bottom:1px dotted currentColor" data-gap="160-3">10</span> images) can be sent over a single persistent TCP connection. Moreover, multiple Web pages residing on the same server can be sent from the server to the same client over a single persistent TCP connection. These requests for objects can be made using “pipelining,” that is, back-to-back, without waiting for replies to pending requests. Typically, the HTTP server closes a connection when it isn’t used for a certain time (a configurable timeout interval). When the server receives the back-to-back requests, it sends the objects back-to-back.

<a id="b34"></a>

## 2.2.3 HTTP Message Format

<a id="b35"></a>

The HTTP specifications \[RFC 1945; RFC 7230; RFC 7540; RFC 9114\] include the definitions of the HTTP message formats. There are two types of HTTP messages, request messages and response messages, both of which are discussed below.

<a id="b36"></a>

### HTTP Request Message

<a id="b37"></a>

Below we provide a typical HTTP request message:

<a id="b38"></a>

```
GET /somedir/page.html HTTP/1.1
Host: www.someschool.edu
Connection: close
User-agent: Mozilla/5.0
Accept-language: fr
```

<a id="b39"></a>

We can learn a lot by taking a close look at this simple request message. First of all, we see that the message is written in ordinary ASCII text, so that your ordinary computer-literate human being can read it. Second, we see that the message consists of five lines, each followed by a carriage return and a line feed. The last line is followed by an additional carriage return and line feed. Although this particular request message has five lines, a request message can have many more lines or as few as one line. The first line of an HTTP request message is called the <strong>request line</strong>; the subsequent lines are called the <strong>header lines</strong>. The request line has three fields: the method field, the URL field, and the HTTP version field. The method field can take on several different values, including `GET`, `POST`, `HEAD`, `PUT`, and `DELETE`. The great majority of HTTP request messages use the `GET` method. The `GET` method is used when the browser requests an object, with the requested object identified in the URL field. In this example, the browser is requesting the object `/somedir/page.html`. The version is self-explanatory; in this example, the browser implements version <span style="border-bottom:1px dotted currentColor" data-gap="161-1">HTTP/1.1</span>.

<a id="b40"></a>

Now let’s look at the header lines in the example. The header line `Host: www.someschool.edu` specifies the host on which the object resides. You might think that this header line is unnecessary, as there is already a TCP connection in place to the host. But, as we’ll see in [Section 2.2.5](net-2-2.md#b76), the information provided by the host header line is required by Web proxy caches. By including the `Connection: close` header line, the browser is telling the server that it doesn’t want to bother with persistent connections; it wants the server to close the connection after sending the requested object. The `User-agent`: header line specifies the user agent, that is, the browser type that is making the request to the server. Here the user agent is Mozilla/<span style="border-bottom:1px dotted currentColor" data-gap="161-2">5.0</span>, a Firefox browser. This header line is useful because the server can actually send different versions of the same object to different types of user agents. (Each of the versions is addressed by the same URL.) Finally, the `Accept-language`: header indicates that the user prefers to receive a French version of the object, if such an object exists on the server; otherwise, the server should send its default version. The `Accept-language`: header is just one of many content negotiation headers available in HTTP

<a id="b41"></a>

Having looked at an example, let’s now look at the general format of a request message, as shown in [Figure 2.8](net-2-2.md#b43). We see that the general format closely follows our earlier example. You may have noticed, however, that after the header lines (and the additional carriage return and line feed) there is an “entity body.” The entity body is empty with the `GET` method, but is used with the `POST` method. An HTTP client often uses the `POST` method when the user fills out a form—for example, when a user provides search words to a search engine. With a `POST` message, the user is still requesting a Web page from the server, but the specific contents of the Web page depend on what the user entered into the form fields. If the value of the method field is `POST`, then the entity body contains what the user entered into the form fields.

<a id="b43"></a>

| Message part | Field order |
| --- | --- |
| Request line | method `sp` URL `sp` Version `cr` `lf` |
| Header lines | header field name: `sp` value `cr` `lf`<br>…<br>header field name: `sp` value `cr` `lf` |
| Blank line | `cr` `lf` |
| Entity body | … |

<a id="b42"></a>

[Figure 2.8](net-2-2.md#b43): General format of an HTTP request message

<a id="b44"></a>

We would be remiss if we didn’t mention that a request generated with a form does not necessarily have to use the `POST` method. Instead, HTML forms often use the `GET` method and include the inputted data (in the form fields) in the requested URL. For example, if a form uses the `GET` method, has two fields, and the inputs to the two fields are `monkeys` and `bananas`, then the URL will have the structure `www.somesite.com/animalsearch?monkeys&bananas`. In your day-to-day Web surfing, you have probably noticed extended URLs of this sort.

<a id="b45"></a>

The `HEAD` method is similar to the `GET` method. When a server receives a request with the `HEAD` method, it responds with an HTTP message but it leaves out the requested object. Application developers often use the `HEAD` method for debugging. The `PUT` method is often used in conjunction with Web publishing tools. It allows a user to upload an object to a specific path (directory) on a specific Web server. The `PUT` method is also used by applications that need to upload objects to Web servers. The `DELETE` method allows a user, or an application, to delete an object on a Web server.

<a id="b46"></a>

### HTTP Response Message

<a id="b47"></a>

Below we provide a typical HTTP response message. This response message could be the response to the example request message just discussed.

<a id="b48"></a>

```
HTTP/1.1 200 OK
Connection: close
Date: Mon, 21 Oct 2024 18:58:21 GMT
Server: Apache/2.2.3 (CentOS)
Last-Modified: Sun, 20 Oct 2024 13:20:46 GMT
Content-Length: 6821
Content-Type: text/html
 (data data data data data ...)
```

<a id="b49"></a>

Let’s take a careful look at this response message. It has three sections: an initial <strong>status line</strong>, six <strong>header lines</strong>, and then the <strong>entity body</strong>. The entity body is the meat of the message—it contains the requested object itself (represented by `data data data data data ...`). The status line has three fields: the protocol version field, a status code, and a corresponding status message. In this example, the status line indicates that the server is using <span style="border-bottom:1px dotted currentColor" data-gap="163-1">HTTP/1.1</span> and that everything is OK (that is, the server has found, and is sending, the requested object).

<a id="b50"></a>

Now let’s look at the header lines. The server uses the `Connection: close` header line to tell the client that it is going to close the TCP connection after sending the message. The `Date`: header line indicates the time and date when the HTTP response was created and sent by the server. Note that this is not the time when the object was created or last modified; it is the time when the server retrieves the object from its file system, inserts the object into the response message, and sends the response message. The `Server`: header line indicates that the message was generated by an Apache Web server; it is analogous to the `User-agent`: header line in the HTTP request message. The `Last-Modified`: header line indicates the time and date when the object was created or last modified. The `Last-Modified`: header, which we will soon cover in more detail, is critical for object caching, both in the local client and in network cache servers (also known as proxy servers). The `Content-Length`: header line indicates the number of bytes in the object being sent. The `Content-Type`: header line indicates that the object in the entity body is HTML text. (The object type is officially indicated by the `Content-Type`: header and not by the file extension.)

<a id="b51"></a>

Having looked at an example, let’s now examine the general format of a response message, which is shown in [Figure 2.9](net-2-2.md#b58). This general format of the response message matches the previous example of a response message. Let’s say a few additional words about status codes and their phrases. The status code and associated phrase indicate the result of the request. Some common status codes and associated phrases include:

<a id="b52"></a>

- `200 OK`: Request succeeded and the information is returned in the response.

<a id="b53"></a>

- `301 Moved Permanently`: Requested object has been permanently moved; the new URL is specified in `Location`: header of the response message. The client software will automatically retrieve the new URL.

<a id="b54"></a>

- `400 Bad Request`: This is a generic error code indicating that the request could not be understood by the server.

<a id="b55"></a>

- `404 Not Found`: The requested document does not exist on this server.

<a id="b56"></a>

- `505 HTTP Version Not Supported`: The requested HTTP protocol version is not supported by the server.

<a id="b58"></a>

| Message part | Field order |
| --- | --- |
| Status line | version `sp` status code `sp` phrase `cr` `lf` |
| Header lines | header field name: `sp` value `cr` `lf`<br>…<br>header field name: `sp` value `cr` `lf` |
| Blank line | `cr` `lf` |
| Entity body | … |

<a id="b57"></a>

[Figure 2.9](net-2-2.md#b58): General format of an HTTP response message

<a id="b59"></a>

How would you like to see a real HTTP request message from your computer and the HTTP response sent in return by the Web server? It’s easy to do, and we recommend you give it a try! From a command line prompt on your computer, enter:

<a id="b60"></a>

```
curl -v http://gaia.cs.umass.edu/kurose_ross/index.php
```

<a id="b61"></a>

The `curl command` above will send an HTTP GET request to the gaia.cs.umass.edu Web server to retrieve the HTML content /`kurose_ross/index.php,` which is the authors’ homepage for this textbook. The verbose option `(-v)` will cause the text content of the HTTP GET request message and the response received to be displayed as text. Of course, if you want to see what the received response looks like when it’s formatted and displayed, just enter the URL above into your favorite Web browser.

<a id="b62"></a>

In this section, we discussed a number of header lines that can be used within HTTP request and response messages. The HTTP specification defines many, many more header lines that can be inserted by browsers, Web servers, and network cache servers. We have covered only a small number of the totality of header lines. We’ll cover a few more below and another small number when we discuss network Web caching in [Section 2.2.5](net-2-2.md#b76).

<a id="b63"></a>

How does a browser decide which header lines to include in a request message? How does a Web server decide which header lines to include in a response message? A browser will generate header lines as a function of the browser type and version, the user configuration of the browser and whether the browser currently has a cached, but possibly out-of-date, version of the object. Web servers behave similarly: There are different products, versions, and configurations, all of which influence which header lines are included in response messages.

<a id="b64"></a>

## 2.2.4 User-Server Interaction: Cookies

<a id="b65"></a>

We mentioned above that an HTTP server is stateless. This simplifies server design and has permitted engineers to develop high-performance Web servers that can handle thousands of simultaneous TCP connections. However, it is often desirable for a Web site to identify users, either because the server wishes to restrict user access or because it wants to serve content as a function of the user identity. For these purposes, HTTP uses cookies. Cookies, defined in \[RFC 6265\], allow sites to keep track of users. Most major commercial Web sites use cookies today.

<a id="b66"></a>

As shown in [Figure 2.10](net-2-2.md#b69), cookie technology has four components: (1) a cookie header line in the HTTP response message; (2) a cookie header line in the HTTP request message; (3) a cookie file kept on the user’s end system and managed by the user’s browser; and (4) a back-end database at the Web site. Using [Figure 2.10](net-2-2.md#b69), let’s walk through an example of how cookies work. Suppose Susan, who always accesses the Web using Google Chrome from her home PC, contacts Amazon.com for the first time. Let us suppose that in the past she has already visited the eBay site. When the request comes into the Amazon Web server, the server creates a unique identification number and creates an entry in its back-end database that is indexed by the identification number. The Amazon Web server then responds to Susan’s browser, including in the HTTP response a `Set-cookie`: header, which contains the identification number. For example, the header line might be:

<a id="b67"></a>

```
Set-cookie: 1678
```

<a id="b69"></a>

![Figure 2.10 · Keeping user state with cookies — The browser already has ebay ID 8734. The server creates the amazon record with ID 1678, sends the ID to the browser and accesses the record on subsequent requests, including a request one week later.](../../assets/net/drawings/fig-2-10-en.svg)

<a id="b68"></a>

[Figure 2.10](net-2-2.md#b69): Keeping user state with cookies

<a id="b70"></a>

When Susan’s browser receives the HTTP response message, it sees the `Set-cookie`: header. The browser then appends a line to the special cookie file that it manages. This line includes the hostname of the server and the identification number in the `Set-cookie`: header. Note that the cookie file already has an entry for eBay, since Susan has visited that site in the past. As Susan continues to browse the Amazon site, each time she requests a Web page, her browser consults her cookie file, extracts her identification number for this site, and puts a cookie header line that includes the identification number in the HTTP request. Specifically, each of her HTTP requests to the Amazon server includes the header line:

<a id="b71"></a>

```
Cookie: 1678
```

<a id="b72"></a>

In this manner, the Amazon server is able to track Susan’s activity at the Amazon site. Although the Amazon Web site does not necessarily know Susan’s name, it knows exactly which pages user 1678 visited, in which order, and at what times! Amazon uses cookies to provide its shopping cart service—Amazon can maintain a list of all of Susan’s intended purchases, so that she can pay for them collectively at the end of the session.

<a id="b73"></a>

If Susan returns to Amazon’s site, say, one week later, her browser will continue to put the header line `Cookie: 1678` in the request messages. Amazon also recommends products to Susan based on Web pages she has visited at Amazon in the past. If Susan also registers herself with Amazon—providing full name, e-mail address, postal address, and credit card information—Amazon can then include this information in its database, thereby associating Susan’s name with her identification number (and all of the pages she has visited at the site in the past!). This is how Amazon and other e-commerce sites provide “one-click shopping”—when Susan chooses to purchase an item during a subsequent visit, she doesn’t need to re-enter her name, credit card number, or address.

<a id="b74"></a>

From this discussion, we see that cookies can be used to identify a user. The first time a user visits a site, the user can provide a user identification (possibly his or her name). During the subsequent sessions, the browser passes a cookie header to the server, thereby identifying the user to the server. Cookies can thus be used to create a user session layer on top of stateless HTTP. For example, when a user logs in to a Web-based e-mail application, the browser sends cookie information to the server, permitting the server to identify the user throughout the user’s session with the application.

<a id="b75"></a>

Although cookies often simplify the Internet shopping experience for the user, they are controversial because they can also be considered as an invasion of privacy. As we just saw, using a combination of cookies and user-supplied account information, a Web site can learn a lot about a user and potentially sell this information to a third party.

<a id="b76"></a>

## 2.2.5 Browser Caching

<a id="b77"></a>

We learned earlier in [Figure 2.7](net-2-2.md#b30) that the minimum delay from when your browser first requests an object from a Web server and when your browser receives that object is $2\,\mathrm{RTT}$— one RTT to establish a TCP connection between your browser and the server, and another RTT to send the HTTP request and receive the HTTP response. We’ll learn shortly that the most recent version of HTTP <span style="border-bottom:1px dotted currentColor" data-gap="169-2">(HTTP/3)</span> has been optimized to require just one RTT to request a web page in many cases. But can we cut that this delay to something even <em>less</em> that one RTT? Wouldn’t a delay of <em>zero</em> be great? Although this might seem to defy the law of physics, this can indeed happen with <strong>browser caching,</strong> a technique implemented in all modern Web browsers, and used extensively in the Web. One estimate is that <span data-gap="169-3">[…]</span> of Web requests receive HTTP responses with the types of explicit browser caching instructions that we’ll study below <strong>\[Web almanac 2021\]</strong>.

> 中文第 8 版第 85 页　旧版用两个 RTT 估算新建 TCP 连接并取得响应所需的往返时间。传输对象本身的时间另计。

<a id="b78"></a>

With browser caching, a Web browser <em>locally</em> stores the content of recently received Web objects in its <strong>browser cache</strong>. When a user requests a Web object, the browser first checks to see if that object is stored in its local browser cache. If so, it may immediately display that Web object, without making a new request to the Web server (and incurring the subsequent request/response delay), since the browser has already requested and received that object earlier from the Web server.

<a id="b79"></a>

Although browser caching can reduce user-perceived response times and decrease the amount of HTTP traffic carried over the Internet (advantages we’ll explore in the end-of-chapter problems), it introduces an important new challenge—how does the browser know whether the object currently housed in the Web server has been modified since the copy was cached at the client? Certain types of Web objects such as images, JavaScript files, and CSS files change infrequently; other objects such as text may change frequently. How is the browser to know whether the contents in its cache are up-to-date or stale? Fortunately, the HTTP protocol provides fields in both the HTTP GET and response messages to help the server and a browser manage browser caching \[RFC 7232\]:

<a id="b80"></a>

- <em>Cache-Control</em>. The `Cache-Control` field in an HTTP response message lets the server specify how the content in the HTTP reply message should be cached. The `Cache Control:no-store` directive instructs the browser to not cache/store the content locally. In this case, the browser will always have to re-request the content from the server. Alternatively, a server can explicitly instruct the browser about the amount of time that an object can remain in the cache. For example, the `Cache-Control: max-age=3600` directive tells the browser that the content can be cached for <span style="border-bottom:1px dotted currentColor" data-gap="170-1">3600</span> seconds, but after that must be re-requested from the server. Many other `Cache-Control` directives are defined in \[RFC 7232\].

<a id="b81"></a>

- <em>If-Modified-Since</em>. HTTP also provides a mechanism in the client-to-server HTTP message, known as a <strong>conditional GET message</strong>, to facilitate caching. The conditional GET message is the usual HTTP GET message that also include an `If-Modified-Since:` header line. With a conditional GET, the client explicitly requests an object, but lets the server know that it has that object in its browser cache and when that object was added to its cache. The HTTP server in turn will reply with the full object if that object has changed in the intervening time; otherwise, it will simply let the browser know that its (browser cache) copy is still current and does not send the object again.

<a id="b82"></a>

To illustrate how the conditional GET operates, let’s walk through an example. Suppose that a browser has previously requested an object, `say kiwi.jpg`, has that object in its cache and has recorded the time when `kiwi.jpg` was added to its cache. When a user later requests this object again, however, the browser is uncertain as to whether or not this cached copy is still current. This can happen because the server never provided cache-control information, the server earlier provided a cache-control directive with a `max-age` that has expired, or the server directed the browser to cache the object but also directed the browser to always explicitly check with the server on the object’s freshness. In this case, the browser sends a conditional GET to the server:

<a id="b83"></a>

```
GET /fruit/kiwi.jpg HTTP/1.1
Host: www.exotiquecuisine.com
If-modified-since: Fri, 13 Sep 2024 09:23:24
```

<a id="b84"></a>

The value of the `If-modified-since`: header line indicates that the object in the browser’s cache was received on 13 Sep 2024 at 9:23:24. This conditional GET is telling the server to send the object <em>only</em> if the object has been modified since the specified date. Suppose the object has not been modified since 13 Sep 2024 09:23:24. In this case, the Web server sends an HTTP response message:

<a id="b85"></a>

```
HTTP/1.1 304 Not Modified
Date: Fri, 8 Nov 2024 12:07:29
Server: Apache/2.4.62 (Unix)
(empty entity body)
```

<a id="b86"></a>

We see in this case, that the Web server still sends a response message but does <em>not</em> include the requested object in the response message. The `304 Not Modified` in the status line tells the browser that copy of the object in the browsers cache in current and therefore the cached copy of the object can be used. Including the requested object would only waste bandwidth and increase user-perceived response time, particularly if the object is large.

<a id="b87"></a>

## 2.2.6 HTTP/2

<a id="b88"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="171-1">HTTP/2</span> \[RFC 7540\], standardized in 2015, was the first new version of HTTP since <span style="border-bottom:1px dotted currentColor" data-gap="171-2">HTTP/1.1,</span> which was standardized in 1997. Since standardization, <span style="border-bottom:1px dotted currentColor" data-gap="171-3">HTTP/2</span> has taken off, with about <span data-gap="171-4">[…]</span> of the top <span style="border-bottom:1px dotted currentColor" data-gap="171-5">10 million</span> websites supporting <span style="border-bottom:1px dotted currentColor" data-gap="171-6">HTTP/2</span> in 2024 \[W3Techs\]. Most browsers—including Google Chrome, Microsoft Edge, Safari, Opera, and Firefox—also support <span style="border-bottom:1px dotted currentColor" data-gap="172-1">HTTP/2</span>. Usage in recent years has declined some due to the emergence of <span style="border-bottom:1px dotted currentColor" data-gap="172-2">HTTP/3</span>, discussed in [Section 2.2.7](net-2-2.md#b100).

<a id="b89"></a>

The primary goals for <span style="border-bottom:1px dotted currentColor" data-gap="172-3">HTTP/2</span> are to reduce perceived latency by enabling request and response multiplexing over a <em>single</em> TCP connection, provide request prioritization and server push, and provide efficient compression of HTTP header fields. <span style="border-bottom:1px dotted currentColor" data-gap="172-4">HTTP/2</span> does not change HTTP methods, status codes, URLs, or header fields. Instead, <span style="border-bottom:1px dotted currentColor" data-gap="172-5">HTTP/2</span> changes how the data is formatted and transported between the client and server.

<a id="b90"></a>

To motivate the need for <span style="border-bottom:1px dotted currentColor" data-gap="172-6">HTTP/2</span>, recall that <span style="border-bottom:1px dotted currentColor" data-gap="172-7">HTTP/1.1</span> uses persistent TCP connections, allowing a Web page to be sent from server to client over a single TCP connection. By having only one TCP connection per Web page, the number of sockets at the server is reduced and each transported Web page gets a fair share of the network bandwidth (as discussed below). But developers of Web browsers quickly discovered that sending all the objects in a Web page over a single TCP connection has a <strong>Head of Line (HOL) blocking</strong> problem. To understand HOL blocking, consider a Web page that includes an HTML base page, a large video clip near the top of Web page, and many small objects below the video. Further suppose there is a low-to-medium speed bottleneck link (for example, a low-speed wireless link) on the path between server and client. Using a single TCP connection, the video clip will take a long time to pass through the bottleneck link, while the small objects are delayed as they wait behind the video clip; that is, the video clip at the head of the line blocks the small objects behind it. <span style="border-bottom:1px dotted currentColor" data-gap="172-8">HTTP/1.1</span> browsers typically work around this problem by opening multiple parallel TCP connections, thereby having objects in the same web page sent in parallel to the browser. This way, the small objects can arrive at and be rendered in the browser much faster, thereby reducing user-perceived delay.

<a id="b91"></a>

TCP congestion control, discussed in detail in [Chapter 3](net-3.md), also provides browsers an unintended incentive to use multiple parallel TCP connections rather than a single persistent connection. Very roughly speaking, TCP congestion control aims to give each TCP connection sharing a bottleneck link an equal share of the available bandwidth of that link; so if there are $n$ TCP connections operating over a bottleneck link, then each connection approximately gets $1/n$ of the bandwidth. By opening multiple parallel TCP connections to transport a single Web page, the browser can “cheat” and grab a larger portion of the link bandwidth. Many <span style="border-bottom:1px dotted currentColor" data-gap="173-3">HTTP/1.1</span> browsers open up to six parallel TCP connections not only to circumvent HOL blocking but also to obtain more bandwidth.

> 中文第 8 版第 94 页　旧版用 n 表示共享瓶颈链路的 TCP 连接数，按近似均分计算，每条连接分得可用带宽的 1/n。

<a id="b92"></a>

One of the primary goals of <span style="border-bottom:1px dotted currentColor" data-gap="173-4">HTTP/2</span> is to get rid of (or at least reduce the number of) parallel TCP connections for transporting a single Web page. This not only reduces the number of sockets that need to be open and maintained at servers, but also allows TCP congestion control to operate as intended. But with only one TCP connection to transport a Web page, <span style="border-bottom:1px dotted currentColor" data-gap="173-5">HTTP/2</span> requires carefully designed mechanisms to avoid HOL blocking.

<a id="b93"></a>

### HTTP/2 Framing

<a id="b94"></a>

The <span style="border-bottom:1px dotted currentColor" data-gap="173-6">HTTP/2</span> solution for HOL blocking is to break each message into small frames, and interleave the request and response messages on the same TCP connection. To understand this, more thoroughly consider again the example of a Web page consisting of one large video clip and, say, <span style="border-bottom:1px dotted currentColor" data-gap="173-7">8</span> smaller objects. Thus the server will receive <span style="border-bottom:1px dotted currentColor" data-gap="173-8">9</span> concurrent requests from any browser wanting to see this Web page. For each of these requests, the server needs to send <span style="border-bottom:1px dotted currentColor" data-gap="173-9">9</span> competing HTTP response messages to the browser over the same TCP connection. For simplicity, suppose all frames are of fixed length, the video clip consists of <span style="border-bottom:1px dotted currentColor" data-gap="173-10">1000</span> frames, and each of the smaller objects consists of two frames. With frame interleaving, after sending one frame from the video clip, the first frame of each of the small objects are sent. Then after sending the second frame of the video clip, the last frame of each of the small objects are sent. Thus, all of the smaller objects are sent after sending a total of <span style="border-bottom:1px dotted currentColor" data-gap="173-11">18</span> frames. If interleaving were not used, the smaller objects would be sent only after sending <span style="border-bottom:1px dotted currentColor" data-gap="173-12">1016</span> frames. Thus the <span style="border-bottom:1px dotted currentColor" data-gap="173-13">HTTP/2</span> framing mechanism can significantly decrease user-perceived delay.

> 中文第 8 版第 94 页　旧版例中，视频有 1,000 帧，另有 8 个小对象，各占 2 帧。交错发送时共发出 18 帧便能发完全部小对象，先传完整段视频再传小对象时则要发出 1,016 帧。

<a id="b95"></a>

The ability to break down an HTTP message into independent frames, interleave them, and then reassemble them on the other end is the single most important enhancement of <span style="border-bottom:1px dotted currentColor" data-gap="174-1">HTTP/2</span>. The framing is done by the framing sub-layer of the <span style="border-bottom:1px dotted currentColor" data-gap="174-2">HTTP/2</span> protocol. When a server wants to send an HTTP response, the response is processed by the framing sub-layer, where it is broken down into frames. The header field of the response becomes one frame, and the body of the message is broken down into one or more additional frames. The frames of the response are then interleaved by the framing sub-layer in the server with the frames of other responses and sent over the single persistent TCP connection. As the frames arrive at the client, they are first reassembled into the original response messages at the framing sub-layer and then processed by the browser as usual. Similarly, a client’s HTTP requests are broken into frames and interleaved.

<a id="b96"></a>

In addition to breaking down each HTTP message into independent frames, the framing sublayer also binary encodes the frames. Binary protocols are more efficient to parse, lead to slightly smaller frames, and are less error-prone.

<a id="b97"></a>

### Response Message Prioritization and Server Pushing

<a id="b98"></a>

Message prioritization allows developers to customize the relative priority of requests to better optimize application performance. As we just learned, the framing sub-layer organizes messages into parallel streams of data destined to the same requestor. When a client sends concurrent requests to a server, it can prioritize the responses it is requesting by assigning a weight between <span style="border-bottom:1px dotted currentColor" data-gap="174-3">1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="174-4">256</span> to each message. The higher number indicates higher priority. Using these weights, the server can send first the frames for the responses with the highest priority. In addition to this, the client also states each message’s dependency on other messages by specifying the ID of the message on which it depends.

> 中文第 8 版第 94 页　旧版介绍的 HTTP/2 优先级方案使用 1 至 256 的权重，数值越大表示优先级越高。

<a id="b99"></a>

Another feature of <span style="border-bottom:1px dotted currentColor" data-gap="174-5">HTTP/2</span> is the ability for a server to send multiple responses for a single client request. That is, in addition to the response to the original request, the server can <em>push</em> additional objects to the client, without the client having to request each one. This is possible since the HTML base page indicates the objects that will be needed to fully render the Web page. So instead of waiting for the HTTP requests for these objects, the server can analyze the HTML page, identify the objects that are needed, and send them to the client <em>before receiving explicit requests for these objects</em>. Server push eliminates the extra latency due to waiting for the requests.

<a id="b100"></a>

## 2.2.7 HTTP/3 and QUIC

<a id="b101"></a>

We just learned about the evolution of the HTTP protocol, from <span style="border-bottom:1px dotted currentColor" data-gap="175-1">HTTP/1.0</span> to <span style="border-bottom:1px dotted currentColor" data-gap="175-2">HTTP/1.1</span> to <span style="border-bottom:1px dotted currentColor" data-gap="175-3">HTTP/2</span>. Although those three protocols have significant differences, one important common characteristic they share is that they all run over TCP. But that doesn’t mean HTTP will always run over TCP! <span style="border-bottom:1px dotted currentColor" data-gap="175-4">HTTP/3</span>, standardized in 2022 in RFC 9114, has hit the Internet community by storm. It is rapidly gaining market share in the Web, including for email, video/audio streaming, and social media, and has become the default version of HTTP for many popular Web browsers and smartphone applications. And remarkably, <span style="border-bottom:1px dotted currentColor" data-gap="175-5">HTTP/3</span> does not run over TCP but instead over UTP! How can this be, you may ask, since UDP is a bare-bones transport protocol without reliable data transfer, and thus without guarantees for HTTP message delivery? We will soon get to the bottom of this most intriguing mystery.

> 校注　原页此句末作 UTP，下一句随即讨论 UDP 的传输服务。译文依上下文作 UDP。

<a id="b102"></a>

### The QUIC Transport Protocol

<a id="b103"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="175-6">HTTP/3</span> runs over the Quick UDP Internet Connections (QUIC) transport protocol. So before describing <span style="border-bottom:1px dotted currentColor" data-gap="175-7">HTTP/3</span>, we need to discuss the QUIC transport protocol, which was standardized in 2021 in RFC 9000. You may now be thinking, “Well hold on! Haven’t the authors been telling us over and over again that the Internet has exactly two transport protocols—UDP and TCP? And now they’re telling us there is a third transport protocol called QUIC? So, does the Internet have two or three transport protocols?”

<a id="b104"></a>

Let’s try to clear this up. Strictly speaking, the Internet continues to have only two transport protocols, TCP and UDP. And in truth, QUIC is not actually a transport layer protocol, but is instead a sub-layer in the application layer that uses UDP to send and receive packets over the Internet, as shown in [Figure 2.11](net-2-2.md#b106). Hence the “UDP” in the name, Quick UDP Internet Connections (QUIC).

<a id="b106"></a>

| Layer | a. | b. |
| --- | --- | --- |
| Application | HTTP/2<br>TLS | HTTP/3 (HTTP/2 (slimmed) + QUIC) |
| Transport | TCP | UDP |
| Network | IP | IP |

<a id="b105"></a>

[Figure 2.11](net-2-2.md#b106): a. traditional secure HTTP protocol stack; b. secure QUIC-based HTTP/3 protocol stack

<a id="b107"></a>

However, even though QUIC is not, strictly speaking, a transport-layer protocol, from the application developer’s perspective it is. Indeed, network application developers can write applications by creating QUIC sockets similar to how they create TCP and UDP sockets (discussed in [Section 2.6](net-2-6.md)). When the application establishes a QUIC socket, the QUIC sublayer will then create a UDP socket, as described in [Section 2.6](net-2-6.md). The application can then send messages into and receive messages from the QUIC socket without concerning itself with the inner workings of QUIC. In summary, although in actuality QUIC is a sublayer of the application layer, from the application developer’s perspective QUIC is a new transport layer protocol.

<a id="b108"></a>

### Why a New “Transport Protocol”?

<a id="b109"></a>

Although QUIC is a generic protocol that can be employed by many applications, it was primarily designed with the goal of improving the performance of the Web. Let’s take a look at where there is room for performance improvement.

<a id="b110"></a>

In the distant past (about up to 2005), most Web transactions ran directly over TCP without any encryption. But over the years, encryption and authentication became default requirements in most Web transactions, including Web surfing, Web search, and Web-based email. Such security services were typically provided to Web applications via TLS as described in the “Security in Focus” sidebar in [Section 2.3](net-2-3.md) and in greater detail in [Chapter 8](net-8.md). Thus, most <span style="border-bottom:1px dotted currentColor" data-gap="177-1">HTTP/1.1</span> and <span style="border-bottom:1px dotted currentColor" data-gap="177-2">HTTP/2</span> Web transactions today employ TLS running on top of TCP (with TLS running in a sub-layer of the application layer, as described in the sidebar). But this “TLS on top of TCP” design (commonly known as https) requires two handshake phases: one phase for setting up the TCP connection and a subsequent phase for sharing encryption keys between client and server. This can introduce undesirable delays for interactive HTTP applications, including Web browsing. One of the most important features of QUIC is that it gets rid of this double-handshake by absorbing the TLS handshake phase into the initial connection setup handshake—and hence the word “Quick” in “Quick Internet UDP Connections”

> See also  [Section 2.1.4](net-2-1.md#b41) The “Securing TCP” sidebar

<a id="b111"></a>

More specifically, QUIC integrates a recent version of TLS, called <span style="border-bottom:1px dotted currentColor" data-gap="177-3">TLS 1.3</span>, directly into the QUIC protocol, eliminating the need for a separate TLS handshake. In this manner, QUIC performs both the connection setup and encryption setup in one round trip, reducing latency. Furthermore, on reconnecting, QUIC can use the previously stored session and encryption parameters, allowing <span style="border-bottom:1px dotted currentColor" data-gap="177-4">0-RTT</span> data transmission without waiting for a full handshake, further reducing connection setup time.

<a id="b112"></a>

In addition to reducing connection set-up time, QUIC also re-examines the HOL blocking problem, introduced in [Section 2.2.6](net-2-2.md#b87). Recall that <span style="border-bottom:1px dotted currentColor" data-gap="177-5">HTTP/2</span> addresses the HOL blocking problem for the situation of when one big Web object gets in front of other smaller objects, all of which are being sent over a single TCP connection. <span style="border-bottom:1px dotted currentColor" data-gap="177-6">HTTP/2</span> solves this problem by breaking up HTTP messages into small frames, and multiplexes the frames from different HTTP messages over the single TCP connection. But, as it turns out, <span style="border-bottom:1px dotted currentColor" data-gap="177-7">HTTP/2</span> doesn’t fully resolve the HOL blocking problem. In <span style="border-bottom:1px dotted currentColor" data-gap="177-8">HTTP/2</span>, multiple messages are multiplexed over a single TCP connection. If a packet is lost in this connection, TCP requires that the lost packet be retransmitted and processed before other packets can be delivered. This delays all the other messages, even if they don’t depend on the lost packet. This phenomenon results in another form of HOL blocking, where one lost packet for one HTTP message blocks the transmission of the other HTTP messages. This problem is particularly severe in wireless environments, where packet loss rates can be high.

<a id="b113"></a>

QUIC solves this by using UDP instead of TCP, and then applying reliable data-transfer to each message separately within the same QUIC connection. QUIC uses the terminology “streams” for the different data streams (different HTTP messages in an HTTP context) sharing the same QUIC connection. Specifically, QUIC not only breaks up streams into small frames and multiplexes the frames, but also manages each stream independently within a single QUIC connection, which means if a packet from one stream is lost, only that stream is affected. The other streams can continue to send and receive data without waiting for the lost packet to be retransmitted, eliminating the HOL blocking problem that plagues single-connection TCP. The inner workings of QUIC are discussed in greater detail in [Section 3.7](net-3-7.md).

<a id="b114"></a>

### QUIC Services

<a id="b115"></a>

Suppose you want to develop a new networking application. Should you run your application over UDP, TCP or QUIC? To make this decision, you will want to know what services each of these protocols would provide to your application. We have already discussed the services that UDP and TCP provide in [Section 2.1.4](net-2-1.md#b41). Let’s now summarize QUIC’s services so that you will have all the facts at your disposal before making this crucial decision.

<a id="b116"></a>

From the application developer’s perspective, QUIC services are more similar to those of TCP than to those of UDP.

<a id="b117"></a>

- Like TCP, QUIC is connection-oriented. Before sending data, a QUIC connection is created between client and server. This connection is established on top of the bare-bones connectionless protocol UDP.

<a id="b118"></a>

- Like TCP, QUIC provides reliable data transfer, so that the application knows that every message one side sends will eventually arrive at the other side.

<a id="b119"></a>

- Like TCP, QUIC provides congestion and flow control services.

<a id="b120"></a>

But QUIC offers additional services that go well beyond the services provided by TCP, services which are highly desirable for applications in the modern Internet:

<a id="b121"></a>

- <strong>Built-in Encryption:</strong> QUIC integrates <span style="border-bottom:1px dotted currentColor" data-gap="179-1">TLS 1.3</span> (which we will learn about in [Chapter 8](net-8.md)) directly into its protocol, providing encrypted communication by default. This eliminates the need for separate handshakes for TLS over TCP, making secure connections faster and more efficient.

<a id="b122"></a>

- <strong>Independent Data Streams:</strong> QUIC allows multiple streams (for example, multiple HTTP messages) to be sent simultaneously over a single QUIC connection. These streams are independent, so packet loss in one stream doesn’t affect others, unlike in TCP, where losses in one stream can delay all streams. Further, each stream can be managed individually, allowing applications to prioritize different types of data, such as video, text, or control messages, ensuring a smoother user experience.

<a id="b123"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="179-2">0-RTT</span> <strong>Handshakes:</strong> For returning clients, QUIC supports <span style="border-bottom:1px dotted currentColor" data-gap="179-3">0-RTT</span> handshakes, allowing data to be sent immediately without waiting for a full connection handshake. This speeds up reconnecting to services, benefiting latency-sensitive applications like Web surfing and gaming.

<a id="b124"></a>

- <strong>Connection Migration:</strong> QUIC supports connection migration, allowing connections to remain active if the client’s IP address changes (e.g., switching from Wi-Fi to cellular). This improves reliability for mobile users where network conditions change frequently.

<a id="b125"></a>

### HTTP/3: Running the Web over QUIC

<a id="b126"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="179-4">HTTP/3</span>, the latest version of HTTP, is designed to address several limitations in previous versions, particularly in terms of performance, security, and reliability over modern networks. Unlike previous versions, <span style="border-bottom:1px dotted currentColor" data-gap="179-5">HTTP/3</span> operates over the QUIC protocol, which provides all the QUIC services just described. Since its release, <span style="border-bottom:1px dotted currentColor" data-gap="179-6">HTTP/3</span> has seen growing adoption. Major browsers like Chrome, Firefox, Edge, and Safari now support <span style="border-bottom:1px dotted currentColor" data-gap="179-7">HTTP/3</span> and have adopted it as their default HTTP protocol when connecting to <span style="border-bottom:1px dotted currentColor" data-gap="180-1">HTTP/3</span>-compatible servers. Leading Internet companies such as Google have also implemented <span style="border-bottom:1px dotted currentColor" data-gap="180-2">HTTP/3</span> to improve user experience across many of their services including search, video distribution, and video conferencing

<a id="b127"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="180-3">HTTP/3</span> does not change the message formats of early HTTP protocols. It’s only major change as compared with <span style="border-bottom:1px dotted currentColor" data-gap="180-4">HTTP/2</span> is that instead of using a persistent TCP connection between client and server to send the HTTP messages, it uses a persistent QUIC connection. We will describe in greater detail how HTTP messages are sent and received over QUIC connections in [Section 2.6.3](net-2-6.md#b99).

<a id="b128"></a>

In summary, <span style="border-bottom:1px dotted currentColor" data-gap="180-5">HTTP/3</span> clients and servers use QUIC’s features—such as fast connection establishment, encryption, multiplexing independent streams, prioritization, and connection migration—to efficiently and securely deliver multiple objects of a Web page in parallel while reducing latency and ensuring smooth, uninterrupted transmission.
