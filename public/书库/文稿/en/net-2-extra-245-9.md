# Wireshark Lab: DNS

原版第 245 页 · [中文](../zh/net-2-extra-245-9.md) · [目录](../目录.md)

<a id="b0"></a>

In this lab, we take a closer look at the client side of the DNS, the protocol that translates Internet hostnames to IP addresses. Recall from [Section 2.5](net-2-5.md) that the client’s role in the DNS is relatively simple—a client sends a query to its local DNS server and receives a response back. Much can go on under the covers, invisible to the DNS clients, as the hierarchical DNS servers communicate with each other to either recursively or iteratively resolve the client’s DNS query. From the DNS client’s standpoint, however, the protocol is quite simple—a query is formulated to the local DNS server and a response is received from that server. We observe DNS in action in this lab.

> See also  [Section 2.4](net-2-4.md) How a DNS client queries its local server

<a id="b1"></a>

As is the case with all Wireshark labs, the full description of this lab is available at this book’s Web site, www.pearsonhighered.com/cs-resources.
