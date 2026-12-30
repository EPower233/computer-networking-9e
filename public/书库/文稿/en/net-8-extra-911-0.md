# Wireshark Lab: TLS

原版第 911 页 · [中文](../zh/net-8-extra-911-0.md) · [目录](../目录.md)

<a id="b0"></a>

In this lab (available from this book’s Web site), we investigate the Transport Layer Security (TLS) protocol. Recall from [Section 8.6](net-8-6.md) that TLS is used for securing a TCP connection, and that it is extensively used in practice for secure Internet transactions. In this lab, we will focus on the TLS records sent over the TCP connection. We will attempt to delineate and classify each of the records, with a goal of understanding the why and how for each record. We investigate the various TLS record types as well as the fields in the TLS messages. We do so by analyzing a trace of the TLS records sent between your host and an e-commerce server.
