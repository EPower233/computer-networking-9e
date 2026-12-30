# 2.4 DNS—The Internet’s Directory Service

原版第 190–209 页 · [中文](../zh/net-2-4.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-2-4.html)

参校 · 中文第 8 版第 100 页 · 2.4 DNS

<a id="b0"></a>

We human beings can be identified in many ways. For example, we can be identified by the names that appear on our birth certificates. We can be identified by our social security numbers. We can be identified by our driver’s license numbers. Although each can be used to identify people, within a given context one identifier may be more appropriate than another. For example, the computers at the IRS (the infamous tax-collecting agency in the United States) prefer to use fixed-length social security numbers rather than birth certificate names. On the other hand, ordinary people prefer the more mnemonic birth certificate names rather than social security numbers. (Indeed, can you imagine saying, “Hi. My name is <span style="border-bottom:1px dotted currentColor" data-gap="190-1">132-67-9875</span>. Please meet my husband, <span style="border-bottom:1px dotted currentColor" data-gap="190-2">178-87-1146</span>.”)

<a id="b1"></a>

Just as humans can be identified in many ways, so too can Internet hosts. One identifier for a host is its <strong>hostname</strong>. Hostnames—such as `www.facebook.com`, `www.google.com`, `gaia.cs.umass.edu`— are mnemonic and are therefore appreciated by humans. However, hostnames provide little, if any, information about the location within the Internet of the host. (A hostname such as `www.eurecom.fr`, which ends with the country code `.fr`, tells us that the host is probably in France, but doesn’t say much more.) Furthermore, because hostnames can consist of variable-length alphanumeric characters, they would be difficult to process by routers. For these reasons, hosts are also identified by so-called <strong>IP addresses</strong>.

<a id="b2"></a>

We discuss IP addresses in some detail in [Chapter 4](net-4.md), but it is useful to say a few brief words about them now. An IP address consists of four bytes and has a rigid hierarchical structure. An IP address looks like `121.7.106.83`, where each period separates one of the bytes expressed in decimal notation from <span style="border-bottom:1px dotted currentColor" data-gap="190-3">0</span> to <span style="border-bottom:1px dotted currentColor" data-gap="190-4">255</span>. An IP address is hierarchical because as we scan the address from left to right, we obtain more and more specific information about where the host is located in the Internet (that is, within which network, in the network of networks). Similarly, when we scan a postal address from bottom to top, we obtain more and more specific information about where the addressee is located

> 中文第 8 版第 100 页　旧版以 IPv4 地址说明点分十进制写法，四个字节分别表示为 0 至 255 的十进制整数。

<a id="b3"></a>

## 2.4.1 Services Provided by DNS

<a id="b4"></a>

We have just seen that there are two ways to identify a host—by a hostname and by an IP address. People prefer the more mnemonic hostname identifier, while routers prefer fixed-length, hierarchically structured IP addresses. In order to reconcile these preferences, we need a directory service that translates hostnames to IP addresses. This is the main task of the Internet’s <strong>domain name system (DNS)</strong>. The DNS is (1) a distributed database implemented in a hierarchy of <strong>DNS servers</strong>, and (2) an application-layer protocol that allows hosts to query the distributed database. The DNS servers are often UNIX machines running the Berkeley Internet Name Domain (BIND) software \[BIND 2025\]. The DNS protocol runs over UDP and uses port <span style="border-bottom:1px dotted currentColor" data-gap="191-1">53</span>.

<a id="b5"></a>

DNS is commonly employed by other application-layer protocols, including HTTP and SMTP, to translate user-supplied hostnames to IP addresses. As an example, consider what happens when a browser (that is, an HTTP client), running on some user’s host, requests the URL `www.someschool.edu/index.html`. In order for the user’s host to be able to send an HTTP request message to the Web server `www.someschool.edu`, the user’s host must first obtain the IP address of `www.someschool.edu`. This is done as follows.

<a id="b6"></a>

<strong>1.</strong> The same user machine runs the client side of the DNS application.

<a id="b7"></a>

<strong>2.</strong> The browser extracts the hostname, `www.someschool.edu`, from the URL and passes the hostname to the client side of the DNS application.

<a id="b8"></a>

<strong>3.</strong> The DNS client sends a query containing the hostname to a DNS server.

<a id="b9"></a>

<strong>4.</strong> The DNS client eventually receives a reply, which includes the IP address for the hostname.

<a id="b10"></a>

<strong>5.</strong> Once the browser receives the IP address from DNS, it can initiate a TCP connection to the HTTP server process located at port 80 at that IP address.

<a id="b11"></a>

We see from this example that DNS adds an additional delay—sometimes substantial—to the Internet applications that use it. Fortunately, as we discuss below, the desired IP address is often cached in a “nearby” DNS server, which helps to reduce DNS network traffic as well as the average DNS delay.

<a id="b12"></a>

DNS provides a few other important services in addition to translating hostnames to IP addresses:

<a id="b13"></a>

- <strong>Host aliasing.</strong> A host with a complicated hostname can have one or more alias names. For example, a hostname such as `relay1.west-coast.enterprise.com` could have, say, two aliases such as `enterprise.com` and `www.enterprise.com`. In this case, the hostname `relay1.west-coast.enterprise.com` is said to be a <strong>canonical hostname</strong>. Alias hostnames, when present, are typically more mnemonic than canonical hostnames. DNS can be invoked by an application to obtain the canonical hostname for a supplied alias hostname as well as the IP address of the host.

<a id="b14"></a>

- <strong>Mail server aliasing.</strong> For obvious reasons, it is highly desirable that e-mail addresses be mnemonic. For example, if Bob has an account with Yahoo Mail, Bob’s e-mail address might be as simple as `bob@yahoo.com`. However, the hostname of the Yahoo mail server is more complicated and much less mnemonic than simply `yahoo.com` (for example, the canonical hostname might be something like `relay1.west-coast.yahoo.com`). DNS can be invoked by a mail application to obtain the canonical hostname for a supplied alias hostname as well as the IP address of the host. In fact, the MX record (see below) permits a company’s mail server and Web server to have identical (aliased) hostnames; for example, a company’s Web server and mail server can both be called `enterprise.com`.

<a id="b15"></a>

- <strong>Load distribution.</strong> DNS is also used to perform load distribution among replicated servers, such as replicated Web servers. Busy sites, such as `cnn.com`, are replicated over multiple servers, with each server running on a different end system and each having a different IP address. For replicated Web servers, a <em>set</em> of IP addresses is thus associated with one alias hostname. The DNS database contains this set of IP addresses. When clients make a DNS query for a name mapped to a set of addresses, the server responds with the entire set of IP addresses, but rotates the ordering of the addresses within each reply. Because a client typically sends its HTTP request message to the IP address that is listed first in the set, DNS rotation distributes the traffic among the replicated servers. DNS rotation is also used for e-mail so that multiple mail servers can have the same alias name. Also, content distribution companies such as Akamai have used DNS in more sophisticated ways \[Nygren 2010\] to provide Web content distribution (see [Section 2.5.3](net-2-5.md#b11)).

<a id="b16"></a>

### Principles in Practice

<a id="b17"></a>

#### DNS: Critical Network Functions Via the Client-Server Paradigm

<a id="b18"></a>

Like HTTP and SMTP, the DNS protocol is an application-layer protocol since it (1) runs between communicating end systems using the client-server paradigm and (2) relies on an underlying end-to-end transport protocol to transfer DNS messages between communicating end systems. In another sense, however, the role of the DNS is quite different from Web, file transfer, and e-mail applications. Unlike these applications, the DNS is not an application with which a user directly interacts. Instead, the DNS provides a core Internet function—namely, translating hostnames to their underlying IP addresses, for user applications and other software in the Internet. We noted in [Section 1.2](net-1-2.md) that much of the complexity in the Internet architecture is located at the “edges” of the network. The DNS, which implements the critical name-to-address translation process using clients and servers located at the edge of the network, is yet another example of that design philosophy.

<a id="b19"></a>

The DNS is specified in RFC 1034 and RFC 1035, and updated in several additional RFCs. It is a complex system, and we only touch upon key aspects of its operation here. The interested reader is referred to these RFCs, the book \[Albitz 1993\], and a recent description of Akamai’s DNS service \[Schomp 2020\]. See also the retrospectives \[Mockapetris 1988; Mockapetris 2005\] that also provide a nice description of the what and why of DNS.

<a id="b20"></a>

## 2.4.2 Overview of How DNS Works

<a id="b21"></a>

We now present a high-level overview of how DNS works. Our discussion will focus on the hostname-to-IP-address translation service.

<a id="b22"></a>

Suppose that some application (such as a Web browser or a mail client) running in a user’s host needs to translate a hostname to an IP address. The application will invoke the client side of DNS, specifying the hostname that needs to be translated. (On many UNIX-based machines, `gethostbyname()` is the function call that an application calls in order to perform the translation.) DNS in the user’s host then takes over, sending a query message into the network. All DNS query and reply messages are sent within UDP datagrams to port <span style="border-bottom:1px dotted currentColor" data-gap="195-1">53</span>. After a delay, ranging from milliseconds to seconds, DNS in the user’s host receives a DNS reply message that provides the desired mapping. This mapping is then passed to the invoking application. Thus, from the perspective of the invoking application in the user’s host, DNS is a black box providing a simple, straightforward translation service. But in fact, the black box that implements the service is complex, consisting of a large number of DNS servers distributed around the globe, as well as an application-layer protocol that specifies how the DNS servers and querying hosts communicate.

<a id="b23"></a>

A simple design for DNS would have one DNS server that contains all the mappings. In this centralized design, clients simply direct all queries to the single DNS server, and the DNS server responds directly to the querying clients. Although the simplicity of this design is attractive, it is inappropriate for today’s Internet, with its vast (and growing) number of hosts. The problems with a centralized design include:

<a id="b24"></a>

- <strong>A single point of failure.</strong> If the DNS server crashes, so does the entire Internet!

<a id="b25"></a>

- <strong>Traffic volume.</strong> A single DNS server would have to handle all DNS queries (for all the HTTP requests and e-mail messages generated from hundreds of millions of hosts).

<a id="b26"></a>

- <strong>Distant centralized database.</strong> A single DNS server cannot be “close to” all the querying clients. If we put the single DNS server in New York City, then all queries from Australia must travel to the other side of the globe, perhaps over slow and congested links. This can lead to significant delays.

<a id="b27"></a>

- <strong>Maintenance.</strong> The single DNS server would have to keep records for all Internet hosts. Not only would this centralized database be huge, but it would have to be updated frequently to account for every new host.

<a id="b28"></a>

In summary, a centralized database in a single DNS server simply <em>doesn’t scale.</em> Consequently, the DNS is distributed by design. In fact, the DNS is a wonderful example of how a distributed database can be implemented in the Internet.

<a id="b29"></a>

### A Distributed, Hierarchical Database

<a id="b30"></a>

In order to deal with the issue of scale, the DNS uses a large number of servers, organized in a hierarchical fashion and distributed around the world. No single DNS server has all of the mappings for all of the hosts in the Internet. Instead, the mappings are distributed across the DNS servers. To a first approximation, there are three classes of DNS servers—root DNS servers, top-level domain (TLD) DNS servers, and authoritative DNS servers—organized in a hierarchy as shown in [Figure 2.15](net-2-4.md#b35). To understand how these three classes of servers interact, suppose a DNS client wants to determine the IP address for the hostname `www.amazon.com`. To a first approximation, the following events will take place. The client first contacts one of the root servers, which returns IP addresses for TLD servers for the top-level domain `com`. The client then contacts one of these TLD servers, which returns the IP address of an authoritative server for `amazon.com`. Finally, the client contacts one of the authoritative servers for `amazon.com`, which returns the IP address for the hostname `www.amazon.com`. We’ll soon examine this DNS lookup process in more detail. But let’s first take a closer look at these three classes of DNS servers:

<a id="b31"></a>

- <strong>Root DNS servers.</strong> There are nearly <span data-gap="197-1">[…]</span> root servers instances scattered all over the world, as shown in [Figure 2.16](net-2-4.md#b37), serving tens of billions of DNS queries per day. These root servers are copies of <span style="border-bottom:1px dotted currentColor" data-gap="197-2">13</span> different root servers, managed by <span style="border-bottom:1px dotted currentColor" data-gap="197-3">12</span> different organizations, and coordinated through the Internet Assigned Numbers Authority \[IANA 2025\]. The full list of root name servers, along with the organizations that manage them and their IP addresses can be found at \[Root Servers 2025\]. Root name servers provide the IP addresses of the TLD servers.

<a id="b32"></a>

- <strong>Top-level domain (TLD) servers.</strong> For each of the top-level domains—top-level domains such as com, org, net, edu, and gov, and all of the country top-level domains such as uk, fr, ca, and jp—there is TLD server (or server cluster). The company Verisign Global Registry Services maintains the TLD servers for the `com` top-level domain, and the company Educause maintains the TLD servers for the `edu` top-level domain. The network infrastructure supporting a TLD can be large and complex; see \[Osterweil 2012\] for a nice overview of the Verisign network. See \[TLD list 2025\] for a list of all top-level domains. TLD servers provide the IP addresses for authoritative DNS servers.

<a id="b33"></a>

- <strong>Authoritative DNS servers.</strong> Every organization with publicly accessible hosts (such as Web servers and mail servers) on the Internet must provide publicly accessible DNS records that map the names of those hosts to IP addresses. An organization’s authoritative DNS server houses these DNS records. An organization can choose to implement its own authoritative DNS server to hold these records; alternatively, the organization can pay to have these records stored in an authoritative DNS server of some service provider. Most universities and large companies implement and maintain their own primary and secondary (backup) authoritative DNS server.

<a id="b35"></a>

![Figure 2.15 · DNS hierarchy — Three branches connect the root to five example domains.](../../assets/net/drawings/fig-2-15-en.svg)

<a id="b34"></a>

[Figure 2.15](net-2-4.md#b35): Portion of the hierarchy of DNS servers

<a id="b37"></a>

![Figure 2.16: Number of root servers and locations (2024)](../../assets/net/pdf5457.jpg)

<a id="b36"></a>

[Figure 2.16](net-2-4.md#b37): Number of root servers and locations (2024)

<a id="b38"></a>

The root, TLD, and authoritative DNS servers all belong to the hierarchy of DNS servers, as shown in [Figure 2.15](net-2-4.md#b35). There is another important type of DNS server called the <strong>local DNS server</strong>. A local DNS server does not strictly belong to the hierarchy of servers but is nevertheless central to the DNS architecture. Each ISP—such as a residential ISP or an institutional ISP—has a local DNS server (also called a default name server). When a host connects to an ISP, the ISP provides the host with the IP addresses of one or more of its local DNS servers (typically through DHCP, which is discussed in [Chapter 4](net-4.md)). Rather than using your ISPs or institution’s local DNS server, you can also configure your device to receive its local DNS service from a commercial provider such as Google (at IP address <span data-gap="198-1">[…]</span>). You can easily determine the IP address of your local DNS server by accessing network status windows in Windows or UNIX. A host’s local DNS server is typically “close to” the host. For an institutional ISP, the local DNS server may be on the same LAN as the host; for a residential ISP, it is typically separated from the host by no more than a few routers. When a host makes a DNS query, the query is sent to the local DNS server, which acts a proxy, forwarding the query into the DNS server hierarchy, as we’ll discuss in more detail below.

<a id="b39"></a>

Let’s take a look at a simple example. Suppose the host `cse.nyu.edu` desires the IP address of `gaia.cs.umass.edu`. Also suppose that NYU’s local DNS server for `cse.nyu.edu` is called `dns.nyu.edu` and that an authoritative DNS server for `gaia.cs.umass.edu` is called `dns.umass.edu`. As shown in [Figure 2.17](net-2-4.md#b41), the host `cse.nyu.edu` first sends a DNS query message to its local DNS server, `dns.nyu.edu`. The query message contains the hostname to be translated, namely, `gaia.cs.umass.edu`. The local DNS server forwards the query message to a root DNS server. The root DNS server takes note of the edu suffix and returns to the local DNS server a list of IP addresses for TLD servers responsible for `edu`. The local DNS server then resends the query message to one of these TLD servers. The TLD server takes note of the `umass.edu` suffix and responds with the IP address of the authoritative DNS server for the University of Massachusetts, namely, `dns.umass.edu`. Finally, the local DNS server resends the query message directly to `dns.umass.edu`, which responds with the IP address of `gaia.cs.umass.edu`. Note that in this example, in order to obtain the mapping for one hostname, eight DNS messages were sent: four query messages and four reply messages! We’ll soon see how DNS caching reduces this query traffic.

<a id="b41"></a>

![Figure 2.17 · Interaction of the various DNS servers — The local DNS server receives the host’s query, separately queries the root, TLD and authoritative DNS servers, and returns the result to the host.](../../assets/net/drawings/fig-2-17-en.svg)

<a id="b40"></a>

[Figure 2.17](net-2-4.md#b41): Interaction of the various DNS servers

<a id="b42"></a>

Our previous example assumed that the TLD server knows the authoritative DNS server for the hostname. In general, this is not always true. Instead, the TLD server may know only of an intermediate DNS server, which in turn knows the authoritative DNS server for the hostname. For example, suppose again that the University of Massachusetts has a DNS server for the university, called `dns.umass.edu`. Also suppose that each of the departments at the University of Massachusetts has its own DNS server, and that each departmental DNS server is authoritative for all hosts in the department. In this case, when the intermediate DNS server, `dns.umass.edu`, receives a query for a host with a hostname ending with `cs.umass.edu`, it returns to `dns.nyu.edu` the IP address of `dns.cs.umass.edu`, which is authoritative for all hostnames ending with `cs.umass.edu`. The local DNS server `dns.nyu.edu` then sends the query to the authoritative DNS server, which returns the desired mapping to the local DNS server, which in turn returns the mapping to the requesting host. In this case, a total of 10 DNS messages are sent!

<a id="b43"></a>

The example shown in [Figure 2.17](net-2-4.md#b41) makes use of both <strong>recursive queries</strong> and <strong>iterative queries</strong>. The query sent from `cse.nyu.edu` to `dns.nyu.edu` is a recursive query, since the query asks `dns.nyu.edu` to obtain the mapping on its behalf. However, the subsequent three queries are iterative since all of the replies are directly returned to `dns.nyu.edu`. In theory, any DNS query can be iterative or recursive. For example, [Figure 2.18](net-2-4.md#b45) shows a DNS query chain for which all of the queries are recursive. In practice, the queries typically follow the pattern in [Figure 2.17](net-2-4.md#b41): The query from the requesting host to the local DNS server is recursive, and the remaining queries are iterative.

<a id="b45"></a>

![Figure 2.18 · Recursive queries in DNS — The requesting host passes the query to the local DNS server. The root and TLD servers forward it to the authoritative server. The answer retraces the chain.](../../assets/net/drawings/fig-2-18-en.svg)

<a id="b44"></a>

[Figure 2.18](net-2-4.md#b45): Recursive queries in DNS

<a id="b46"></a>

### DNS Caching

<a id="b47"></a>

Our discussion thus far has ignored <strong>DNS caching</strong>, a critically important feature of the DNS system. In truth, DNS extensively exploits DNS caching in order to improve the delay performance and to reduce the number of DNS messages ricocheting around the Internet. The idea behind DNS caching is very simple. In a query chain, when a DNS server receives a DNS reply (containing, for example, a mapping from a hostname to an IP address), it can cache the mapping in its local memory. For example, in [Figure 2.17](net-2-4.md#b41), each time the local DNS server `dns.nyu.edu` receives a reply from some DNS server, it can cache any of the information contained in the reply. If a hostname/IP address pair is cached in a DNS server and another query arrives to the DNS server for the same hostname, the DNS server can provide the desired IP address, even if it is not authoritative for the hostname. Because hosts and mappings between hostnames and IP addresses are by no means permanent, DNS servers discard cached information after a period of time (often set to two days).

<a id="b48"></a>

As an example, suppose that a host `apricot.nyu.edu` queries `dns.nyu.edu` for the IP address for the hostname `cnn.com`. Furthermore, suppose that a few hours later, another NYU host, say, `kiwi.nyu.edu`, also queries `dns.nyu.edu` with the same hostname. Because of caching, the local DNS server will be able to immediately return the IP address of `cnn.com` to this second requesting host without having to query any other DNS servers. A local DNS server can also cache the IP addresses of TLD servers, thereby allowing the local DNS server to bypass the root DNS servers in a query chain. In fact, because of caching, root servers are bypassed for all but a very small fraction of DNS queries.

<a id="b49"></a>

## 2.4.3 DNS Records and Messages

<a id="b50"></a>

The DNS servers that together implement the DNS distributed database store <strong>resource records (RRs)</strong>, including RRs that provide hostname-to-IP address mappings. Each DNS reply message carries one or more resource records. In this and the following subsection, we provide a brief overview of DNS resource records and messages; more details can be found in \[Albitz 1993\] or in the DNS RFCs \[RFC 1034; RFC 1035\].

<a id="b51"></a>

A resource record is a four-tuple that contains the following fields:

<a id="b52"></a>

```
(Name, Value, Type, TTL)
```

<a id="b53"></a>

`TTL` is the time to live of the resource record; it determines when a resource should be removed from a cache. In the example records given below, we ignore the `TTL` field. The meaning of `Name` and `Value` depend on `Type`:

<a id="b54"></a>

- If `Type=A`, then `Name` is a hostname and `Value` is the IP address for the hostname. Thus, a Type A record provides the standard hostname-to-IP address mapping. As an example, `(relay1.bar.foo.com`, `145.37.93.126`, `A)` is a Type A record.

<a id="b55"></a>

- If `Type=NS`, then `Name` is a domain (such as `foo.com`) and `Value` is the hostname of an authoritative DNS server that knows how to obtain the IP addresses for hosts in the domain. This record is used to route DNS queries further along in the query chain. As an example, `(foo.com`, `dns.foo.com`, `NS)` is a Type NS record.

<a id="b56"></a>

- If `Type=CNAME`, then `Value` is a canonical hostname for the alias hostname `Name`. This record can provide querying hosts the canonical name for a hostname. As an example, `(foo.com`, `relay1.bar.foo.com`, `CNAME)` is a CNAME record.

<a id="b57"></a>

- If `Type=MX`, then `Value` is the canonical name of a mail server that has an alias hostname `Name`. As an example, `(foo.com`, `mail.bar.foo.com`, `MX)` is an MX record. MX records allow the hostnames of mail servers to have simple aliases. Note that by using the MX record, a company can have the same aliased name for its mail server and for one of its other servers (such as its Web server). To obtain the canonical name for the mail server, a DNS client would query for an MX record; to obtain the canonical name for the other server, the DNS client would query for the CNAME record.

<a id="b58"></a>

If a DNS server is authoritative for a particular hostname, then the DNS server will contain a Type A record for the hostname. (Even if the DNS server is not authoritative, it may contain a Type A record in its cache.) If a server is not authoritative for a hostname, then the server will contain a Type NS record for the domain that includes the hostname; it will also contain a Type A record that provides the IP address of the DNS server in the `Value` field of the NS record. As an example, suppose an edu TLD server is not authoritative for the host `gaia.cs.umass.edu`. Then this server will contain a record for a domain that includes the host `gaia.cs.umass.edu`, for example, `(umass.edu`, `dns.umass.edu`, `NS)`. The edu TLD server would also contain a Type A record, which maps the DNS server `dns.umass.edu` to an IP address, for example, `(dns.umass.edu`, `128.119.40.111`, `A)`.

<a id="b59"></a>

### DNS Messages

<a id="b60"></a>

Earlier in this section, we referred to DNS query and reply messages. These are the only two kinds of DNS messages. Furthermore, both query and reply messages have the same format, as shown in [Figure 2.19](net-2-4.md#b67). The semantics of the various fields in a DNS message are as follows:

<a id="b61"></a>

- The first <span style="border-bottom:1px dotted currentColor" data-gap="204-1">12 bytes</span> is the <em>header section</em>, which has a number of fields. The first field is a <span style="border-bottom:1px dotted currentColor" data-gap="204-2">16-bit</span> number that identifies the query. This identifier is copied into the reply message to a query, allowing the client to match received replies with sent queries. There are a number of flags in the flag field. A <span style="border-bottom:1px dotted currentColor" data-gap="204-3">1-bit</span> query/reply flag indicates whether the message is a query (0) or a reply (1). A <span style="border-bottom:1px dotted currentColor" data-gap="204-4">1-bit</span> authoritative flag is set in a reply message when a DNS server is an authoritative server for a queried name. A <span style="border-bottom:1px dotted currentColor" data-gap="204-5">1-bit</span> recursion-desired flag is set when a client (host or DNS server) desires that the DNS server perform recursion when it doesn’t have the record. A <span style="border-bottom:1px dotted currentColor" data-gap="204-6">1-bit</span> recursion-available field is set in a reply if the DNS server supports recursion. In the header, there are also four number-of fields. These fields indicate the number of occurrences of the four types of data sections that follow the header.

> 中文第 8 版第 107 页　旧版 DNS 报文首部的查询标识符长 16 比特。查询／回答、权威回答、希望递归及递归可用四个标志各占 1 比特。

<a id="b62"></a>

- The <em>question section</em> contains information about the query that is being made. This section includes (1) a name field that contains the name that is being queried, and (2) a type field that indicates the type of question being asked about the name—for example, a host address associated with a name (Type A) or the mail server for a name (Type MX).

<a id="b63"></a>

- In a reply from a DNS server, the <em>answer section</em> contains the resource records for the name that was originally queried. Recall that in each resource record there is the `Type` (for example, A, NS, CNAME, and MX), the `Value`, and the `TTL`. A reply can return multiple RRs in the answer, since a hostname can have multiple IP addresses (for example, for replicated Web servers, as discussed earlier in this section).

<a id="b64"></a>

- The <em>authority section</em> contains records of other authoritative servers.

<a id="b65"></a>

- The <em>additional section</em> contains other helpful records. For example, the answer field in a reply to an MX query contains a resource record providing the canonical hostname of a mail server. The additional section contains a Type A record providing the IP address for the canonical hostname of the mail server.

<a id="b67"></a>

<table><tbody><tr><td>Identification</td><td>Flags</td><td rowspan="3">12 bytes</td></tr><tr><td>Number of questions</td><td>Number of answer RRs</td></tr><tr><td>Number of authority RRs</td><td>Number of additional RRs</td></tr><tr><td colspan="2">Questions<br>(variable number of questions)</td><td>Name, type fields for a query</td></tr><tr><td colspan="2">Answers<br>(variable number of resource records)</td><td>RRs in response to query</td></tr><tr><td colspan="2">Authority<br>(variable number of resource records)</td><td>Records for authoritative servers</td></tr><tr><td colspan="2">Additional information<br>(variable number of resource records)</td><td>Additional “helpful” info that may be used</td></tr></tbody></table>

<a id="b66"></a>

[Figure 2.19](net-2-4.md#b67): DNS message format

<a id="b68"></a>

How would you like to send a DNS query message directly from the host you’re working on to some DNS server? This can easily be done with the <strong>nslookup program</strong>, which is available from most Windows and UNIX platforms. For example, from a Windows host, open the Command Prompt and invoke the nslookup program by simply typing “nslookup.” After invoking nslookup, you can send a DNS query to any DNS server (root, TLD, or authoritative). After receiving the reply message from the DNS server, nslookup will display the records included in the reply (in a human-readable format). As an alternative to running nslookup from your own host, you can visit one of many Web sites that allow you to remotely employ nslookup. (Just type “nslookup” into a search engine and you’ll be brought to one of these sites.) The DNS Wireshark lab at the end of this chapter will allow you to explore the DNS in much more detail.

<a id="b69"></a>

### Inserting Records into the DNS Database

<a id="b70"></a>

The discussion above focused on how records are retrieved from the DNS database. You might be wondering how records get into the database in the first place. Let’s look at how this is done in the context of a specific example. Suppose you have just created an exciting new startup company called Network Utopia. The first thing you’ll surely want to do is register the domain name `networkutopia.com` at a registrar. A <strong>registrar</strong> is a commercial entity that verifies the uniqueness of the domain name, enters the domain name into the DNS database (as discussed below), and collects a small fee from you for its services. Prior to 1999, a single registrar, Network Solutions, had a monopoly on domain name registration for `com`, `net`, and `org` domains. But now there are many registrars competing for customers, and the Internet Corporation for Assigned Names and Numbers (ICANN) accredits the various registrars. A complete list of accredited registrars is available at `http://www.internic.net`. In 2024, measurements \[Sommese 2024\] indicate that approximately <span data-gap="206-1">[…]</span> thousand new domain names are registered daily.

<a id="b71"></a>

When you register the domain name `networkutopia.com` with some registrar, you also need to provide the registrar with the names and IP addresses of your primary and secondary authoritative DNS servers. Suppose the names and IP addresses are `dns1.networkutopia.com`, `dns2.networkutopia.com`, `212.2.212.1`, and `212.212.212.2.` For each of these two authoritative DNS servers, the registrar would then make sure that a Type NS and a Type A record are entered into the TLD com servers. Specifically, for the primary authoritative server for `networkutopia.com`, the registrar would insert the following two resource records into the DNS system:

> 校注　此处列出的首个 IP 地址为 212.2.212.1，下方同一 DNS 服务器的 A 记录却写成 212.212.212.1。两处均照原页保留。

<a id="b72"></a>

```
(networkutopia.com, dns1.networkutopia.com, NS)
(dns1.networkutopia.com, 212.212.212.1, A)
```

<a id="b73"></a>

### Focus on Security

<a id="b74"></a>

#### DNS Vulnerabilities

<a id="b75"></a>

We have seen that DNS is a critical component of the Internet infrastructure, with many important services—including the Web and e-mail—simply incapable of functioning without it. We therefore naturally ask, how can DNS be attacked? Is DNS a sitting duck, waiting to be knocked out of service, while taking most Internet applications down with it?

<a id="b76"></a>

The first type of attack that comes to mind is a DDoS bandwidth-flooding attack (see [Section 1.6](net-1-6.md)) against DNS servers. For example, an attacker could attempt to send to each DNS root server a deluge of packets, so many that the majority of legitimate DNS queries never get answered. Such a large-scale DDoS attack against DNS root servers actually took place on October 21, 2002. In this attack, the attackers leveraged a botnet to send truck loads of ICMP ping messages to each of the 13 DNS root IP addresses. (ICMP messages are discussed in [Section 5.6](net-5-6.md). For now, it suffices to know that ICMP packets are special types of IP datagrams.) Fortunately, this large-scale attack caused minimal damage, having little or no impact on users’ Internet experience. The attackers did succeed at directing a deluge of packets at the root servers. But many of the DNS root servers were protected by packet filters, configured to always block all ICMP ping messages directed at the root servers. These protected servers were thus spared and functioned as normal. Furthermore, most local DNS servers cache the IP addresses of top-level-domain servers, allowing the query process to often bypass the DNS root servers.

<a id="b77"></a>

A potentially more effective DDoS attack against DNS is send a deluge of DNS queries to top-level-domain servers, for example, to top-level-domain servers that handle the .com domain. It is harder to filter DNS queries directed to DNS servers; and top-level-domain servers are not as easily bypassed as are root servers. Such an attack took place against the top-level-domain service provider Dyn on October 21, 2016. This DDoS attack was accomplished through a large number of DNS lookup requests from a botnet consisting of about one hundred thousand IoT devices such as printers, IP cameras, residential gateways and baby monitors that had been infected with Mirai malware. For almost a full day, Amazon, Twitter, Netflix, Github and Spotify were disturbed.

<a id="b78"></a>

DNS could potentially be attacked in other ways. In a man-in-the-middle attack, the attacker intercepts queries from hosts and returns bogus replies. In the DNS poisoning attack, the attacker sends bogus replies to a DNS server, tricking the server into accepting bogus records into its cache. Either of these attacks could be used, for example, to redirect an unsuspecting Web user to the attacker’s Web site. The DNS Security Extensions (DNSSEC \[Gieben 2004; RFC 4033\] have been designed and deployed to protect against such exploits. DNSSEC, a secured version of DNS, addresses many of these possible attacks and is gaining popularity in the Internet.

<a id="b79"></a>

You’ll also have to make sure that the Type A resource record for your Web server `www.networkutopia.com` and the Type MX resource record for your mail server `mail.networkutopia.com` are entered into your authoritative DNS servers. (Until recently, the contents of each DNS server were configured statically, for example, from a configuration file created by a system manager. More recently, an UPDATE option has been added to the DNS protocol to allow data to be dynamically added or deleted from the database via DNS messages. \[RFC 2136\] and \[RFC 3007\] specify DNS dynamic updates.)

<a id="b80"></a>

Once all of these steps are completed, people will be able to visit your Web site and send e-mail to the employees at your company. Let’s conclude our discussion of DNS by verifying that this statement is true. This verification also helps to solidify what we have learned about DNS. Suppose Alice in Australia wants to view the Web page `www.networkutopia.com`. As discussed earlier, her host will first send a DNS query to her local DNS server. The local DNS server will then contact a TLD `com` server. (The local DNS server will also have to contact a root DNS server if the address of a TLD `com` server is not cached.) This TLD server contains the Type NS and Type A resource records listed above, because the registrar had these resource records inserted into all of the TLD com servers. The TLD com server sends a reply to Alice’s local DNS server, with the reply containing the two resource records. The local DNS server then sends a DNS query to `212.212.212.1`, asking for the Type A record corresponding to `www.networkutopia.com`. This record provides the IP address of the desired Web server, say, `212.212.71.4`, which the local DNS server passes back to Alice’s host. Alice’s browser can now initiate a TCP connection to the host `212.212.71.4` and send an HTTP request over the connection. Whew! There’s a lot more going on than what meets the eye when one surfs the Web!
