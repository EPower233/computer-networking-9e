# 2.5 Video Streaming and Content Distribution Networks

原版第 210–225 页 · [中文](../zh/net-2-5.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-2-5.html)

参校 · 中文第 8 版第 114 页 · 2.6 视频流和内容分发网

<a id="b0"></a>

By many estimates, streaming video—including Netflix, YouTube, AppleTV, Amazon Prime, and so on—account for more than <span data-gap="210-1">[…]</span> of global Internet traffic \[Sandvine 2024\] and nearly <span data-gap="210-2">[…]</span> of mobile network traffic \[Ericsson 2024\]. This section we will provide an overview of how popular video streaming services are implemented in today’s Internet.

<a id="b1"></a>

## 2.5.1 Internet Video

<a id="b2"></a>

In streaming stored video applications, the underlying medium is prerecorded video, such as a movie, a television show, a prerecorded sporting event, or a prerecorded user-generated video (such as those commonly seen on YouTube). These prerecorded videos are placed on servers, and users send requests to the servers to view the videos <em>on demand</em>. Many Internet companies today provide streaming video, including, Netflix, YouTube (Google), Amazon, and TikTok.

<a id="b3"></a>

But before launching into a discussion of video streaming, we should first get a quick feel for the video medium itself. A video is a sequence of images, typically being displayed at a constant rate, for example, at <span style="border-bottom:1px dotted currentColor" data-gap="210-3">24</span> or <span style="border-bottom:1px dotted currentColor" data-gap="210-4">30</span> images per second. An uncompressed, digitally encoded image consists of an array of pixels, with each pixel encoded into a number of bits to represent luminance and color. An important characteristic of video is that it can be compressed, thereby trading off video quality with bit rate. Today’s off-the-shelf compression algorithms can compress a video to essentially any bit rate desired. Of course, the higher the bit rate, the better the image quality and the better the overall user viewing experience.

<a id="b4"></a>

From a networking perspective, perhaps the most salient characteristic of video is its high bit rate. Compressed Internet video typically ranges from <span style="border-bottom:1px dotted currentColor" data-gap="211-1">100 kbps</span> for low-quality video to <span data-gap="211-2">[…]</span> for ultra high definition video. This can translate to huge amount of traffic and storage, particularly for high-end video. For example, a single <span data-gap="211-3">[…]</span> video with a duration of one hour will consume <span data-gap="211-4">[…]</span> gigabytes of storage and traffic. By far, the most important performance measure for streaming video is average end-to-end throughput. In order to provide continuous playout, the network must provide an average throughput to the streaming application that is at least as large as the bit rate of the compressed video.

> 中文第 8 版第 114 页　旧版例子以 2 Mbps 的视频持续 67 分钟为条件，数据量约为 1 GB。第 9 版明确改为一小时，不能直接沿用旧版结果。

<a id="b5"></a>

We can also use compression to create multiple versions of the same video, each at a different quality level. For example, we can use compression to create, say, three versions of the same video, at rates of <span style="border-bottom:1px dotted currentColor" data-gap="211-5">300 kbps</span>, <span style="border-bottom:1px dotted currentColor" data-gap="211-6">1 Mbps</span>, and <span style="border-bottom:1px dotted currentColor" data-gap="211-7">3 Mbps</span>. Users can then decide which version they want to watch as a function of their current available bandwidth. Users with high-speed Internet connections might choose the <span style="border-bottom:1px dotted currentColor" data-gap="211-8">3 Mbps</span> version; users watching the video over <span style="border-bottom:1px dotted currentColor" data-gap="211-9">3G</span> with a smartphone might choose the <span style="border-bottom:1px dotted currentColor" data-gap="211-10">300 kbps</span> version.

> 中文第 8 版第 115 页　旧版用 300 kbps、1 Mbps 和 3 Mbps 三档说明同一视频如何适应不同带宽，举例时分别让高速接入和 3G 手机用户选择最高档和最低档。

<a id="b6"></a>

## 2.5.2 HTTP Streaming and DASH

<a id="b7"></a>

In HTTP streaming, the video is simply stored at an HTTP server as an ordinary file with a specific URL. When a user wants to see the video, the client establishes a TCP connection with the server and issues an HTTP `GET` request for that URL. The server then sends the video file, within an HTTP response message, as quickly as the underlying network protocols and traffic conditions will allow. On the client side, the bytes are collected in a client application buffer. Once the number of bytes in this buffer exceeds a predetermined threshold, the client application begins playback—specifically, the streaming video application periodically grabs video frames from the client application buffer, decompresses the frames, and displays them on the user’s screen. Thus, the video streaming application is displaying video as it is receiving and buffering frames corresponding to latter parts of the video.

<a id="b8"></a>

Although HTTP streaming, as described in the previous paragraph, has been extensively deployed in practice (for example, by YouTube since its inception), it has a major shortcoming: All clients receive the same encoding of the video, despite the large variations in the amount of bandwidth available to a client, both across different clients and also over time for the same client. This has led to the development of a new type of HTTP-based streaming, often referred to as <strong>Dynamic Adaptive Streaming over HTTP (DASH)</strong>. In DASH, the video is encoded into several different versions, with each version having a different bit rate and, correspondingly, a different quality level. The client dynamically requests chunks of video segments of a few seconds in length. When the amount of available bandwidth is high, the client naturally selects chunks from a high-rate version; and when the available bandwidth is low, it naturally selects from a low-rate version. The client selects different chunks one at a time with HTTP GET request messages \[Akhshabi 2011\].

<a id="b9"></a>

DASH allows clients with different Internet access rates to stream in video at different encoding rates. Clients with low-speed <span style="border-bottom:1px dotted currentColor" data-gap="212-1">3G</span> connections can receive a low bit-rate (and low-quality) version, and clients with fiber connections can receive a high-quality version. DASH also allows a client to adapt to the available bandwidth if the available end-to-end bandwidth changes during the session. This feature is particularly important for mobile users, who typically see their bandwidth availability fluctuate as they move with respect to the base stations.

<a id="b10"></a>

With DASH, each video version is stored in the HTTP server, each with a different URL. The HTTP server also has a <strong>manifest file</strong>, which provides a URL for each version along with its bit rate. The client first requests the manifest file and learns about the various versions. The client then selects one chunk at a time by specifying a URL and a byte range in an HTTP GET request message for each chunk. While downloading chunks, the client also measures the received bandwidth and runs a rate determination algorithm to select the chunk to request next. Naturally, if the client has a lot of video buffered and if the measured receive bandwidth is high, it will choose a chunk from a high-bitrate version. And naturally if the client has little video buffered and the measured received bandwidth is low, it will choose a chunk from a low-bitrate version. DASH therefore allows the client to freely switch among different quality levels.

<a id="b11"></a>

## 2.5.3 Content Distribution Networks

<a id="b12"></a>

Today, many Internet video companies are distributing on-demand multi-Mbps streams to millions of users on a daily basis. YouTube, for example, with a library of hundreds of millions of videos, distributes hundreds of millions of video streams to users around the world every day. Streaming all this traffic to locations all over the world while providing continuous playout and high interactivity is clearly a challenging task.

<a id="b13"></a>

For an Internet video company, perhaps the most straightforward approach to providing streaming video service is to build a single massive data center, store all of its videos in the data center, and stream the videos directly from the data center to clients worldwide. But there are three major problems with this approach. First, if the client is far from the data center, server-to-client packets will cross many communication links and likely pass through many ISPs, with some of the ISPs possibly located on different continents. If one of these links provides a throughput that is less than the video consumption rate, the end-to-end throughput will also be below the consumption rate, resulting in annoying freezing delays for the user. (Recall from [Chapter 1](net-1.md) that the end-to-end throughput of a stream is governed by the throughput at the bottleneck link.) The likelihood of this happening increases as the number of links in the end-to-end path increases. A second drawback is that a popular video will likely be sent many times over the same communication links. Not only does this waste network bandwidth, but the Internet video company itself will be paying its provider ISP (connected to the data center) for sending the <em>same</em> bytes into the Internet over and over again. A third problem with this solution is that a single data center represents a single point of failure—if the data center or its links to the Internet goes down, it would not be able to distribute <em>any</em> video streams.

<a id="b14"></a>

In order to meet the challenge of distributing massive amounts of video data to users distributed around the world, almost all major video-streaming companies make use of <strong>Content Distribution Networks (CDNs)</strong>. A CDN manages servers in multiple geographically distributed locations, stores copies of the videos (and other types of Web content, including documents, images, and audio) in its servers, and attempts to direct each user request to a CDN location that will provide the best user experience. The CDN may be a <strong>private CDN</strong>, that is, owned by the content provider itself; for example, Google’s CDN distributes YouTube videos and other types of content. The CDN may alternatively be a <strong>third-party CDN</strong> that distributes content on behalf of multiple content providers; Akamai, Cloudflare, and Amazon Cloudfront all operate third-party CDNs. A very readable overview of modern CDNs is \[Leighton 2009; Nygren 2010\].

<a id="b15"></a>

CDNs typically adopt one of two different server placement philosophies \[Huang 2008\]:

<a id="b16"></a>

- <strong>Enter Deep.</strong> One philosophy, pioneered by Akamai, is to <em>enter deep</em> into the access networks of Internet Service Providers, by deploying server clusters in access ISPs all over the world. (Access networks are described in [Section 1.3](net-1-3.md).) Akamai takes this approach with clusters in thousands of locations. The goal is to get close to end users, thereby improving user-perceived delay and throughput by decreasing the number of links and routers between the end user and the CDN server from which it receives content. Because of this highly distributed design, the task of maintaining and managing the clusters becomes challenging.

> See also  [Section 1.2.1](net-1-2.md#b10) What access networks are and how they differ

<a id="b17"></a>

- <strong>Bring Home.</strong> A second design philosophy, taken by Limelight and many other CDN companies, is to <em>bring the ISPs home</em> by building large clusters at a smaller number (for example, tens) of sites. Instead of getting inside the access ISPs, these CDNs typically place their clusters in Internet Exchange Points (IXPs) (see [Section 1.3](net-1-3.md)). Compared with the enter-deep design philosophy, the bring-home design typically results in lower maintenance and management overhead, possibly at the expense of higher delay and lower throughput to end users.

<a id="b18"></a>

Once its clusters are in place, the CDN replicates content across its clusters. The CDN may not want to place a copy of every video in each cluster, since some videos are rarely viewed or are only popular in some countries. In fact, many CDNs do not push videos to their clusters but instead use a simple pull strategy: If a client requests a video from a cluster that is not storing the video, then the cluster retrieves the video (from a central repository or from another cluster) and stores a copy locally while streaming the video to the client at the same time. When a cluster’s storage becomes full, it removes videos that are not frequently requested.

<a id="b19"></a>

### CDN Operation

<a id="b20"></a>

Having identified the two major approaches toward deploying a CDN, let’s now dive down into the nuts and bolts of how a CDN operates. When a browser in a user’s host is instructed to retrieve a specific video (identified by a URL), the CDN must intercept the request so that it can (1) determine a suitable CDN server cluster for that client at that time, and (2) redirect the client’s request to a server in that cluster. We’ll shortly discuss how a CDN can determine a suitable cluster. But first let’s examine the mechanics behind intercepting and redirecting a request.

<a id="b21"></a>

Most CDNs take advantage of DNS to intercept and redirect requests; an interesting discussion of such a use of the DNS is \[Vixie 2009\]. Let’s consider a simple example to illustrate how the DNS is typically involved. Suppose a content provider, NetCinema, employs the third-party CDN company, KingCDN, to distribute its videos to its customers. On the NetCinema Web pages, each of its videos is assigned a URL that includes the string “video” and a unique identifier for the video itself; for example, <em>Transformers</em> <span style="border-bottom:1px dotted currentColor" data-gap="216-1">7</span> might be assigned http://video.netcinema.com/6Y7B23V. Six steps then occur, as shown in [Figure 2.20](net-2-5.md#b29):

<a id="b22"></a>

<strong>1.</strong> The user visits the Web page at NetCinema.

<a id="b23"></a>

<strong>2.</strong> When the user clicks on the link http://video.netcinema.com/6Y7B23V, the user’s host sends a DNS query for video.netcinema.com.

<a id="b24"></a>

<strong>3.</strong> The user’s Local DNS Server (LDNS) relays the DNS query to an authoritative DNS server for NetCinema, which observes the string “video” in the hostname video.netcinema.com. To “hand over” the DNS query to KingCDN, instead of returning an IP address, the NetCinema authoritative DNS server returns to the LDNS a hostname in the KingCDN’s domain, for example, a1105.kingcdn.com.

<a id="b25"></a>

<strong>4.</strong> From this point on, the DNS query enters into KingCDN’s private DNS infrastructure. The user’s LDNS then sends a second query, now for a1105.kingcdn.com, and KingCDN’s DNS system eventually returns the IP addresses of a KingCDN content server to the LDNS. It is thus here, within the KingCDN’s DNS system, that the CDN server from which the client will receive its content is specified.

<a id="b26"></a>

<strong>5.</strong> The LDNS forwards the IP address of the content-serving CDN node to the user’s host.

<a id="b27"></a>

<strong>6.</strong> Once the client receives the IP address for a KingCDN content server, it establishes a direct TCP connection with the server at that IP address and issues an HTTP GET request for the video. If DASH is used, the server will first send to the client a manifest file with a list of URLs, one for each version of the video, and the client will dynamically select chunks from the different versions.

<a id="b29"></a>

![Figure 2.20 · DNS redirects a user’s request to a CDN server — The user visits NetCinema. The local DNS server consults NetCinema and KingCDN authoritative servers, then reports the selected address. The user receives content from the KingCDN distribution server.](../../assets/net/drawings/fig-2-20-en.svg)

<a id="b28"></a>

[Figure 2.20](net-2-5.md#b29): DNS redirects a user’s request to a CDN server

<a id="b30"></a>

### Cluster Selection Strategies

<a id="b31"></a>

At the core of any CDN deployment is a <strong>cluster selection strategy</strong>, that is, a mechanism for dynamically directing clients to a server cluster or a data center within the CDN. As we just saw, the CDN learns the IP address of the client’s LDNS server via the client’s DNS lookup. After learning this IP address, the CDN needs to select an appropriate cluster based on this IP address. CDNs generally employ proprietary cluster selection strategies. We now briefly survey a few approaches, each of which has its own advantages and disadvantages.

<a id="b32"></a>

One simple strategy is to assign the client to the cluster that is <strong>geographically closest</strong>. Using commercial geo-location databases (such as Quova \[Quova 2025\] and Max-Mind \[MaxMind 2025\]), each LDNS IP address is mapped to a geographic location. When a DNS request is received from a particular LDNS, the CDN chooses the geographically closest cluster, that is, the cluster that is the fewest kilometers from the LDNS “as the bird flies.” Such a solution can work reasonably well for a large fraction of the clients \[Agarwal 2009\]. However, for some clients, the solution may perform poorly, since the geographically closest cluster may not be the closest cluster in terms of the length or number of hops of the network path. Furthermore, a problem inherent with all DNS-based approaches is that some end-users are configured to use remotely located LDNSs \[Shaikh 2001; Mao 2002\], in which case the LDNS location may be far from the client’s location. Moreover, this simple strategy ignores the variation in delay and available bandwidth over time of Internet paths, always assigning the same cluster to a particular client.

<a id="b33"></a>

In order to determine the best cluster for a client based on the <em>current</em> traffic conditions, CDNs can instead perform periodic <strong>real-time measurements</strong> of delay and loss performance between their clusters and clients. For instance, a CDN can have each of its clusters periodically send probes (for example, ping messages or DNS queries) to all of the LDNSs around the world. One drawback of this approach is that many LDNSs are configured to not respond to such probes.

<a id="b34"></a>

### CDN Caching

<a id="b35"></a>

A CDN may have servers in hundreds or thousands of different geographical locations. Putting all of its content in all of these geographical locations may not only incur high network distribution costs, but may also demand excessive storage capacity in the various locations. For this reason, a CDN typically places different subsets of its content in different geographical locations. Since each location will typically remove, on a regular basis, some of its content to make room for fresher content or content that is in greater demand, the servers located at a particular location are collectively referred to as a <strong>cache</strong>.

<a id="b36"></a>

A CDN has at its disposal two fundamental strategies for placing video files (and other content) in its caches: <strong>push</strong> and <strong>pull</strong>. In the push strategy, the CDN forecasts which videos will be in greatest demand at each of its geographical locations. The CDN central servers will then send to each of its geographical locations the videos that it expects to be in highest demand for those locations. As described in [Section 2.5.4](net-2-5.md#b49), the video streaming company Netflix takes this push approach. In the pull strategy, when a user makes a request for a video, the user first gets redirected to a nearby cache in the CDN. If that cache has a copy of the video, then the cache streams the video to the user using, for example, the DASH protocol. However, if there is a cache miss—that is if the cache doesn’t have a copy of the requested video—the cache first retrieves the video from one the CDN’s central servers, stores the video in the local cache, and streams the video to the requesting user. In order to reduce latency, once the cache has received the beginning of the video from the central CDN server, it may start the streaming while in parallel receiving the remainder of the video. As described in [Section 2.5.4](net-2-5.md#b49), the video sharing service YouTube takes this pull approach. Akamai (see sidebar) combines both a push and a pull approach.

<a id="b37"></a>

### Case Study

<a id="b38"></a>

#### Akamai: Living On The Edge For A Quarter Century

<a id="b39"></a>

Akamai has been a pioneer of CDN delivery of content since the late 1990’s \[Spinrad 1999, Leighton 2000\] and has evolved to also provide general edge-based computing services for companies that want to provide content and computing “close” to the company’s customers, i.e., at the network’s edge. In late 2023, Akamai truly operated at “Internet scale,” with more than <span data-gap="219-1">[…]</span> servers in <span data-gap="219-2">[…]</span> edge locations in more than <span data-gap="219-3">[…]</span> networks, and delivering more than <span data-gap="219-4">[…]</span> Terabit per second of data to end users \[Sitaraman 2023\].

<a id="b40"></a>

At the heart of the Akamai CDN are (i) its content replication/placement algorithms that scale the number of replicated instances of content, e.g., in response to flash crowds, according to demand, and seeks to place that content “close” to requesting users, and (ii) a redirection service, \[Leighton 2000, Nygren 2010\] similar to that shown in [Figure 2.20](net-2-5.md#b29), to direct a user’s request for content to a nearby copy at an available server. More detailed descriptions of Akamai’s algorithms and services can be found at the reference above.

<a id="b41"></a>

### Case Study

<a id="b42"></a>

#### Google’s Data Center and Network Infrastructure

<a id="b43"></a>

To support its vast array of services—including search, Gmail, calendar, YouTube video, maps, documents, and social networks—Google has deployed an extensive private network and data center infrastructure. Google’s worldwide infrastructure has two tiers of data centers, interconnected by an internal private network and connected to the ISPs at hundreds of peering points:

<a id="b44"></a>

- <em>Large Scale data centers</em>. Google current has twenty three “mega data centers” in North and South America, Europe, and Asia \[Google data centers 2024\], with each data center having on the order of perhaps <span data-gap="220-1">[…]</span> servers. These large-scale data centers are responsible for serving dynamic (and often personalized) content, including search results and Gmail messages.

<a id="b45"></a>

- <em>Network Edge sites</em>. More than <span data-gap="220-2">[…]</span> Google Global Cache (GGC) sites and <span data-gap="220-3">[…]</span> network edge sites \[Diot 2022\] that allow ISPs to serve relatively static Google content (e.g., YouTube and Google Play) from within their own networks. Google traffic management systems directs user requests a nearby Google edge location for service. This near-to-the user (and often within-the-user’s-ISP) servicing of user requests helps ensure a high-quality user experiences and frees the ISP from having to carry traffic from outside its ISP, though the network to the end-user.

<a id="b46"></a>

- <em>Network connectivity</em>. Google runs its own private global wide-area network, known as <span style="border-bottom:1px dotted currentColor" data-gap="220-4">B4</span> \[Jain 2013\] to connect its data centers. We’ll discuss the control and management of Googles <span style="border-bottom:1px dotted currentColor" data-gap="220-5">B4</span> network in [Chapter 5](net-5.md). Google’s Edge Points of Presence (POPs) connect to ISP and private networks at more than <span data-gap="220-6">[…]</span> ([Figure 1.15](net-1-3.md#b57)) and at over <span data-gap="220-7">[…]</span> interconnection facilities around the world.

<a id="b47"></a>

- <em>Google cloud</em>. In addition to the large-scale and edge infrastructure that provide Google services to users, Google also provides cloud hosting and application services for third-party Internet services. For example, Spotify uses Google cloud to run its (Spotify’s) services. In the Fall of 2024, Google had Cloud data centers in <span data-gap="221-1">[…]</span> regions around the world \[Statista Google Cloud 2024; Google Cloud 2025\]

<a id="b48"></a>

As noted above, all of these data centers are networked together with Google’s own private network. When a user makes a search query, often the query is first sent over the local ISP to a nearby enter-deep cache, from where the static content can be retrieved; while providing the static content to the client, the nearby cache also forwards the query over Google’s private network to one of the mega data centers, from where the personalized search results are retrieved. For a YouTube video, the video itself may come from one of the bring-home caches, whereas portions of the Web page surrounding the video may come from the nearby enter-deep cache, and the advertisements surrounding the video come from the data centers.

<a id="b49"></a>

## 2.5.4 Case Studies: Netflix and YouTube

<a id="b50"></a>

We conclude our discussion of streaming stored video by taking a look at two highly successful large-scale deployments: Netflix and YouTube. We’ll see that each of these systems take a very different approach, yet employ many of the underlying principles discussed in this section.

<a id="b51"></a>

### Netflix

<a id="b52"></a>

As of 2025, Netflix is one of the leading service providers for online movies and TV series in North America. As we discuss below, Netflix video distribution has two major components: the Amazon cloud and its own private CDN infrastructure.

<a id="b53"></a>

Netflix has a Web site that handles numerous functions, including user registration and login, billing, movie catalogue for browsing and searching, and a movie recommendation system. As shown in [Figure 2.21](net-2-5.md#b58), this Web site (and its associated backend databases) run entirely on Amazon servers in the Amazon cloud. Additionally, the Amazon cloud handles the following critical functions:

<a id="b54"></a>

- <strong><em>Content ingestion</em>.</strong> Before Netflix can distribute a movie to its customers, it must first ingest and process the movie. Netflix receives studio master versions of movies and uploads them to hosts in the Amazon cloud.

<a id="b55"></a>

- <strong><em>Content processing</em>.</strong> The machines in the Amazon cloud create many different formats for each movie, suitable for a diverse array of client video players running on desktop computers, smartphones, and game consoles connected to televisions. A different version is created for each of these formats and at multiple bit rates, allowing for adaptive streaming over HTTP using DASH.

<a id="b56"></a>

- <strong><em>Uploading versions to its CDN</em>.</strong> Once all of the versions of a movie have been created, the hosts in the Amazon cloud upload the versions to its CDN.

<a id="b58"></a>

![Figure 2.21 · Netflix video streaming platform — The Amazon cloud uploads versions to three CDN servers and sends a manifest to the client. One CDN server sends DASH video chunks to the client.](../../assets/net/drawings/fig-2-21-en.svg)

<a id="b57"></a>

[Figure 2.21](net-2-5.md#b58): Netflix video streaming platform

<a id="b59"></a>

When Netflix first rolled out its video streaming service in 2007, it employed three third-party CDN companies to distribute its video content. Netflix has since created its own private CDN, called Open Connect, from which it now streams all of its videos. To create its own CDN, Netflix has installed server racks both in IXPs and within residential ISPs themselves. Netflix currently has server racks in over <span data-gap="223-1">[…]</span> locations; see \[Bottger 2018\] \[Netflix Open Connect 2025\] for a current list of IXPs housing Netflix racks. There are also hundreds of ISP locations housing Netflix racks; also see \[Netflix Open Connect 2025\], where Netflix provides to potential ISP partners instructions about installing a (free) Netflix rack for their networks. Each server in the rack has several <span style="border-bottom:1px dotted currentColor" data-gap="223-2">10 Gbps</span> Ethernet ports and over <span style="border-bottom:1px dotted currentColor" data-gap="223-3">100</span> terabytes of storage. The number of servers in a rack varies: IXP installations often have tens of servers and contain the entire Netflix streaming video library, including multiple versions of the videos to support DASH. Netflix does not use pull-caching ([Section 2.5.4](net-2-5.md#b49)) to populate its CDN servers in the IXPs and ISPs. Instead, Netflix distributes by pushing the videos to its CDN servers during off-peak hours. For those locations that cannot hold the entire library, Netflix pushes only the most popular videos, which are determined on a day-to-day basis. The Netflix CDN design is described in some detail in the YouTube videos \[Netflix Video 1\] and \[Netflix Video 2\]; see also \[Bottger 2018\]. An excellent and accessible overview of Netflix’s architecture, algorithms, and operation is \[Teixeira 2021\].

<a id="b60"></a>

Having described the components of the Netflix architecture, let’s take a closer look at the interaction between the client and the various servers that are involved in movie delivery. As indicated earlier, the Web pages for browsing the Netflix video library are served from servers in the Amazon cloud. When a user selects a movie to play, the Netflix software, running in the Amazon cloud, first determines which of its CDN servers have copies of the movie. Among the servers that have the movie, the software then determines the “best” server for that client request. If the client is using a residential ISP that has a Netflix CDN server rack installed in that ISP, and this rack has a copy of the requested movie, then a server in this rack is typically selected. If not, a server at a nearby IXP is typically selected.

<a id="b61"></a>

Once Netflix determines the CDN server that is to deliver the content, it sends the client the IP address of the specific server as well as a manifest file, which has the URLs for the different versions of the requested movie. The client and that CDN server then directly interact using a proprietary version of DASH. Specifically, as described in [Section 2.5.2](net-2-5.md#b6), the client uses the byte-range header in HTTP GET request messages, to request chunks from the different versions of the movie. Netflix uses chunks that are approximately four-seconds long \[Adhikari 2012\]. While the chunks are being downloaded, the client measures the received throughput and runs a rate-determination algorithm to determine the quality of the next chunk to request.

<a id="b62"></a>

Netflix embodies many of the key principles discussed earlier in this section, including adaptive streaming and CDN distribution. However, because Netflix uses its own private CDN, which distributes only video (and not Web pages), Netflix has been able to simplify and tailor its CDN design. In particular, Netflix does not need to employ DNS redirect, as discussed in [Section 2.5.3](net-2-5.md#b11), to connect a particular client to a CDN server; instead, the Netflix software (running in the Amazon cloud) directly tells the client to use a particular CDN server. Furthermore, the Netflix CDN uses push caching rather than pull caching ([Section 2.5.4](net-2-5.md#b49)): content is pushed into the servers at scheduled times at off-peak hours, rather than dynamically during cache misses.

<a id="b63"></a>

### YouTube

<a id="b64"></a>

With hundreds of hours of video uploaded to YouTube every minute and several billion video views per day, YouTube is indisputably the world’s largest video-sharing site. YouTube began its service in April 2005 and was acquired by Google in November 2006. Although the Google/YouTube design and protocols are proprietary, through several independent measurement efforts we can gain a basic understanding about how YouTube operates \[Zink 2009; Torres 2011; Adhikari 2011a\]. As with Netflix, YouTube makes extensive use of CDN technology to distribute its videos \[Torres 2011\]. Similar to Netflix, Google uses its own private CDN to distribute YouTube videos, and has installed server clusters in many hundreds of different IXP and ISP locations. From these locations and directly from its huge data centers, Google distributes YouTube videos \[Adhikari 2011a\]. Unlike Netflix, however, Google uses pull caching, as described in [Section 2.5.3](net-2-5.md#b11), and DNS redirect, as also described in [Section 2.5.3](net-2-5.md#b11). Most of the time, Google’s cluster-selection strategy directs the client to the cluster for which the RTT between client and cluster is the lowest; however, in order to balance the load across clusters, sometimes the client is directed (via DNS) to a more distant cluster \[Torres 2011\].

<a id="b65"></a>

Several million videos are uploaded to YouTube every day. Not only are YouTube videos streamed from server to client over HTTP, but YouTube uploaders also upload their videos from client to server over HTTP. YouTube processes each video it receives, converting it to a YouTube video format and creating multiple versions at different bit rates. This processing takes place entirely within Google data centers. (See the case study on Google’s network infrastructure in [Section 2.5.3](net-2-5.md#b11).)
