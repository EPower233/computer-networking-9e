# 6.6 Data Center Networking

原版第 653–663 页 · [中文](../zh/net-6-6.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-6-6.html)

参校 · 中文第 8 版第 350 页 · 6.6 数据中心网络

<a id="b0"></a>

Internet companies such as Google, Microsoft, Amazon, and Alibaba have built massive data centers, each housing tens to hundreds of thousands of hosts. As briefly discussed in the sidebar in [Section 1.2](net-1-2.md), data centers are not only connected to the Internet, but also internally include complex computer networks, called <strong>data center networks</strong>, which interconnect their internal hosts. In this section, we provide a brief introduction to data center networking for cloud applications.

<a id="b1"></a>

Broadly speaking, data centers serve three purposes. First, they provide content such as Web pages, search results, AI chatbots, e-mail, or streaming video to users. Second, they serve as massively-parallel computing infrastructures for specific data processing tasks, such as distributed index computations for search engines. Third, they provide <strong>cloud computing</strong> to other companies. Indeed, today a major trend in computing is for companies to use a cloud provider such as Amazon Web Services, Microsoft Azure, and Alibaba Cloud to handle essentially <em>all</em> of their IT needs.

<a id="b2"></a>

## 6.6.1 Data Center Architectures

<a id="b3"></a>

Data center designs are carefully kept company secrets, as they often provide critical competitive advantages to leading cloud computing companies. In 2024, the cost to build a large-scale data center can range from many <span data-gap="653-1">[…]</span> of millions of dollars to more than a billion dollars. About <span data-gap="653-2">[…]</span> of costs can be attributed to the hosts themselves (which need to be replaced every 3–4 years); <span data-gap="653-3">[…]</span> percent to infrastructure, including transformers, uninterruptable power supplies (UPS) systems, generators for long-term outages, and cooling systems; <span data-gap="653-4">[…]</span> percent for electric utility costs for the power draw; and <span data-gap="653-5">[…]</span> percent for networking, including network gear (switches, routers, and load balancers), external links, and transit traffic costs. (In these percentages, costs for equipment are amortized so that a common cost metric is applied for one-time purchases and ongoing expenses such as power.) While networking is not the largest cost, networking innovation is the key to reducing overall cost and maximizing performance \[Greenberg 2009a\]

> 中文第 8 版第 350 页　（仅供参校）第 8 版以 10 万台主机的数据中心月度开支为例，本版改述 2024 年大型数据中心的建设成本，旧版金额和占比不宜直接移用。

<a id="b4"></a>

The worker bees in a data center are the hosts. The hosts in data centers, called <strong>blades</strong> and resembling pizza boxes, are generally commodity hosts that include CPU, memory, and disk storage. The hosts are stacked in racks, with each rack typically having <span style="border-bottom:1px dotted currentColor" data-gap="654-1">20</span> to <span style="border-bottom:1px dotted currentColor" data-gap="654-2">40</span> blades. At the top of each rack, there is a switch, aptly named the <strong>Top of Rack (TOR) switch</strong>, that interconnects the hosts in the rack with each other and with other switches in the data center. Specifically, each host in the rack has a network interface that connects to its TOR switch, and each TOR switch has additional ports that can be connected to other switches. Today, hosts typically have <span style="border-bottom:1px dotted currentColor" data-gap="654-3">40 Gbps</span> or <span style="border-bottom:1px dotted currentColor" data-gap="654-4">100 Gbps</span> Ethernet connections to their TOR switches \[FB 2019; Greenberg 2015; Roy 2015; Singh 2015\]. Each host is also assigned its own data-center-internal IP address.

<a id="b5"></a>

The data center network supports two types of traffic: traffic flowing between external clients and internal hosts and traffic flowing between internal hosts. To handle flows between external clients and internal hosts, the data center network includes one or more <strong>border routers</strong>, connecting the data center network to the public Internet. The data center network therefore interconnects the racks with each other and connects the racks to the border routers. [Figure 6.31](net-6-6.md#b7) shows an example of a data center network. <strong>Data center network design</strong>, the art of designing the interconnection network and protocols that connect the racks with each other and with the border routers, has become an important branch of computer networking research in recent years. (See references in this section.)

<a id="b7"></a>

![Figure 6.31 · Hierarchical data center network — The border router has two branches. Each has an access router, a load balancer and a tier-1 switch. At left B reaches racks 1–4 via A and racks 5–8 via C. Sixteen TOR switches are shown.](../../assets/net/drawings/fig-6-31-en.svg)

<a id="b6"></a>

[Figure 6.31](net-6-6.md#b7): A data center network with a hierarchical topology

<a id="b8"></a>

### Load Balancing

<a id="b9"></a>

A cloud data center, such as one operated by Google, Microsoft, Amazon, and Alibaba, provides many applications concurrently, such as search, e-mail, and video applications. To support requests from external clients, each application is associated with a publicly visible IP address to which clients send their requests and from which they receive responses. Inside the data center, the external requests are first directed to a load balancer whose job it is to distribute requests to the hosts, balancing the load across the hosts as a function of their current load \[Patel 2013; Eisenbud 2016\]. A large data center will often have several load balancers, each one devoted to a set of specific cloud applications. Such a load balancer is sometimes referred to as a “layer-<span style="border-bottom:1px dotted currentColor" data-gap="655-1">4</span> switch” since it makes decisions based on the destination port number (layer <span style="border-bottom:1px dotted currentColor" data-gap="655-2">4</span>) as well as destination IP address in the packet. Upon receiving a request for a particular application, the load balancer forwards it to one of the hosts that handles the application. (A host may then invoke the services of other hosts to help process the request.) The load balancer not only balances the work load across hosts, but also provides a NAT-like function, translating the public external IP address to the internal IP address of the appropriate host, and then translating back for packets traveling in the reverse direction back to the clients. This prevents clients from contacting hosts directly, which has the security benefit of hiding the internal network structure and preventing clients from directly interacting with the hosts.

<a id="b10"></a>

### Hierarchical Architecture

<a id="b11"></a>

For a small data center housing only a few thousand hosts, a simple network consisting of a border router, a load balancer, and a few tens of racks all interconnected by a single Ethernet switch could possibly suffice. But to scale to tens to hundreds of thousands of hosts, a data center often employs a hierarchy of routers and switches, such as the topology shown in [Figure 6.31](net-6-6.md#b7). At the top of the hierarchy, the border router connects to access routers (only two are shown in [Figure 6.31](net-6-6.md#b7), but there can be many more). Below each access router, there are three tiers of switches. Each access router connects to a top-tier switch, and each top-tier switch connects to multiple second-tier switches and a load balancer. Each second-tier switch in turn connects to multiple racks via the racks’ TOR switches (third-tier switches). All links typically use Ethernet for their link-layer and physical-layer protocols, with a mix of copper and fiber cabling. With such a hierarchical design, it is possible to scale a data center to hundreds of thousands of hosts.

<a id="b12"></a>

Because it is critical for a cloud application provider to continually provide applications with high availability, data centers also include redundant network equipment and redundant links in their designs (not shown in [Figure 6.31](net-6-6.md#b7)). For example, each TOR switch can connect to two tier-<span style="border-bottom:1px dotted currentColor" data-gap="656-1">2</span> switches, and each access router, tier-<span style="border-bottom:1px dotted currentColor" data-gap="656-2">1</span> switch, and tier-<span style="border-bottom:1px dotted currentColor" data-gap="656-3">2</span> switch can be duplicated and integrated into the design \[Cisco 2012; Greenberg 2009b\]. In the hierarchical design in [Figure 6.31](net-6-6.md#b7), observe that the hosts below each access router form a single subnet. In order to localize ARP broadcast traffic, each of these subnets is further partitioned into smaller VLAN subnets, each comprising a few hundred hosts \[Greenberg 2009a\].

<a id="b13"></a>

Although the conventional hierarchical architecture just described solves the problem of scale, it suffers from limited host-to-host capacity \[Greenberg 2009b\]. To understand this limitation, consider again [Figure 6.31](net-6-6.md#b7), and suppose each host connects to its TOR switch with a <span style="border-bottom:1px dotted currentColor" data-gap="656-4">10 Gbps</span> link, whereas the links between switches are <span style="border-bottom:1px dotted currentColor" data-gap="656-5">100 Gbps</span> Ethernet links. Two hosts in the same rack can always communicate at a full <span style="border-bottom:1px dotted currentColor" data-gap="656-6">10 Gbps</span>, limited only by the rate of the hosts’ network interface controllers. However, if there are many simultaneous flows in the data center network, the maximum rate between two hosts in different racks can be much less. To gain insight into this issue, consider a traffic pattern consisting of <span style="border-bottom:1px dotted currentColor" data-gap="656-7">40</span> simultaneous flows between <span style="border-bottom:1px dotted currentColor" data-gap="657-1">40</span> pairs of hosts in different racks. Specifically, suppose each of <span style="border-bottom:1px dotted currentColor" data-gap="657-2">10</span> hosts in rack <span style="border-bottom:1px dotted currentColor" data-gap="657-3">1</span> in [Figure 6.31](net-6-6.md#b7) sends a flow to a corresponding host in rack <span style="border-bottom:1px dotted currentColor" data-gap="657-4">5</span>. Similarly, there are ten simultaneous flows between pairs of hosts in racks <span style="border-bottom:1px dotted currentColor" data-gap="657-5">2</span> and <span style="border-bottom:1px dotted currentColor" data-gap="657-6">6,</span> ten simultaneous flows between racks <span style="border-bottom:1px dotted currentColor" data-gap="657-7">3</span> and <span style="border-bottom:1px dotted currentColor" data-gap="657-8">7</span>, and ten simultaneous flows between racks <span style="border-bottom:1px dotted currentColor" data-gap="657-9">4</span> and <span style="border-bottom:1px dotted currentColor" data-gap="657-10">8</span>. If each flow evenly shares a link’s capacity with other flows traversing that link, then the <span style="border-bottom:1px dotted currentColor" data-gap="657-11">40</span> flows crossing the <span style="border-bottom:1px dotted currentColor" data-gap="657-12">100 Gbps</span> A-to-B link (as well as the <span style="border-bottom:1px dotted currentColor" data-gap="657-13">100 Gbps</span> B-to-C link) will each only receive $100\,\mathrm{Gbps}/40=2.5\,\mathrm{Gbps}$, which is significantly less than the <span style="border-bottom:1px dotted currentColor" data-gap="657-15">10 Gbps</span> network interface rate. The problem becomes even more acute for flows between hosts that need to travel higher up the hierarchy.

> 中文第 8 版第 352 页　（仅供参校）第 8 版图 6-30 对应本版图 6.31 的分层网络示例，主机接入速率为 10 Gbps，机架 1 至 4 分别向机架 5 至 8 发送 10 条流，共 40 条流均分 100 Gbps 链路，每条为 2.5 Gbps。

<a id="b14"></a>

There are several possible solutions to this problem:

<a id="b15"></a>

- One possible solution to this limitation is to deploy higher-rate switches and routers. But this would significantly increase the cost of the data center, because switches and routers with high port speeds are very expensive.

<a id="b16"></a>

- A second solution to this problem, which can be adopted whenever possible, is to co-locate related services and data as close to one another as possible (e.g., in the same rack or in a nearby rack) \[Roy 2015; Singh 2015\] in order to minimize inter-rack communication via tier-<span style="border-bottom:1px dotted currentColor" data-gap="657-16">2</span> or tier-<span style="border-bottom:1px dotted currentColor" data-gap="657-17">1</span> switches. But this can only go so far, as a key requirement in data centers is flexibility in placement of computation and services \[Greenberg 2009b; Farrington 2010\]. For example, a large-scale Internet search engine may run on thousands of hosts spread across multiple racks with significant bandwidth requirements between all pairs of hosts. Similarly, a cloud computing service (such Amazon Web Services or Microsoft Azure) may wish to place the multiple virtual machines comprising a customer’s service on the physical hosts with the most capacity irrespective of their location in the data center. If these physical hosts are spread across multiple racks, network bottlenecks as described above may result in poor performance.

<a id="b17"></a>

- A final piece of the solution is to provide increased connectivity between the TOR switches (often referred to as access switches) and tier-<span style="border-bottom:1px dotted currentColor" data-gap="658-1">2</span> switches (often referred to as aggregation switches), and between tier-<span style="border-bottom:1px dotted currentColor" data-gap="658-2">2</span> switches and tier-<span style="border-bottom:1px dotted currentColor" data-gap="658-3">1</span> switches (often referred to as core switches). For example, as shown in [Figure 6.32](net-6-6.md#b19), each TOR switch could be connected to two tier-<span style="border-bottom:1px dotted currentColor" data-gap="658-4">2</span> switches, which then provide for multiple link- and switch-disjoint paths between racks. In [Figure 6.32](net-6-6.md#b19), there are four distinct paths between the first tier-2 switch and the second tier-<span style="border-bottom:1px dotted currentColor" data-gap="658-5">2</span> switch, together providing an aggregate capacity of <span style="border-bottom:1px dotted currentColor" data-gap="658-6">400 Gbps</span> between the first two tier-<span style="border-bottom:1px dotted currentColor" data-gap="658-7">2</span> switches. Increasing the degree of connectivity between tiers has two significant benefits: there is both increased capacity and increased reliability (because of path diversity) between switches. In Facebook’s data center \[FB 2019\], each TOR is <span style="border-bottom:1px dotted currentColor" data-gap="658-8">connected to 4 different tier-2 switches, each of which is connected to 4 different tier-1 switches.</span>

> 中文第 8 版第 353 页　（仅供参校）第 8 版图 6-31 对应本版图 6.32，4 条路径提供的聚合容量为 400 Gbps，后文所举 Facebook 数据中心的每台 TOR 交换机连接 4 台不同的第二层交换机。

<a id="b19"></a>

![Figure 6.32 · Highly interconnected three-tier data center — Each of four core switches connects to all four aggregation switches. Every rack has two uplinks. Blue marks two disjoint paths between racks 1 and 11.](../../assets/net/drawings/fig-6-32-en.svg)

<a id="b18"></a>

[Figure 6.32](net-6-6.md#b19): A three-tier, highly interconnected data network topology

<a id="b20"></a>

A direct consequence of the increased connectivity between tiers in data center networks is that multi-path routing can become a first-class citizen in these networks. Flows are by default multipath flows. A very simple scheme to achieve multi-path routing is Equal Cost Multi Path (ECMP) \[RFC 2992\], which performs a randomized next-hop selection along the switches between source and destination. Advanced schemes using finer-grained load balancing have also been proposed \[Alizadeh 2014; Noormohammadpour 2018\]. While these schemes perform multi-path routing at the flow level, there are also designs that route individual packets within a flow among multiple paths \[He 2015; Raiciu 2010\].

<a id="b21"></a>

The three-layer hierarchy shown in [Figures 6.31](net-6-6.md#b7) and [6.32](net-6-6.md#b19), have evolved into a two-layer data-center interconnection fabric known as a <strong>leaf-spine</strong> topology \[Alizadeh 2013\], as shown in [Figure 6.33](net-6-6.md#b23). In the leaf-spine topology, the access switch (known as a leaf switch) is connected to each and every core switch (known as a spine switch). The interconnection capacity of the leaf-spine topology can scale by either upgrading link speeds between the leaf and spine nodes, or by adding more spine nodes horizontally. In a leaf-spine topology, all communication within the data center beyond the access switch requires exactly two switch hops, as opposed to the variable and potentially larger number of hops in the topologies in [Figures 6.31](net-6-6.md#b7) and [6.32](net-6-6.md#b19).

<a id="b23"></a>

![Figure 6.33 · Leaf and spine switch interconnection — Each of sixteen leaves connects to every spine. Five colors identify links to the five spines shown. Dots stand for additional spines.](../../assets/net/drawings/fig-6-33-en.svg)

<a id="b22"></a>

[Figure 6.33](net-6-6.md#b23): Leaf and spine switch interconnection

<a id="b24"></a>

The evolution toward leaf-spine topologies reflects the increase of communication among servers within the data center (so-called “east-west” traffic) as opposed to communication between a server and an endpoint outside the data-center (so called “north-south” traffic). There is also increased interest in reconfigurable direct optical interconnects, under SDN control, among leaf (or aggregate) switches, thereby bypassing the need for spine switches \[Poutievski 2022\].

<a id="b25"></a>

Multi-switch layered (tiered, multistage) interconnection network such as those illustrated in [Figures 6.32](net-6-6.md#b19) and [6.33](net-6-6.md#b23) are known as Clos networks, named after Charles Clos, who studied such network \[Clos 1953\] in the context of telephony switching. Since then, a rich theory of Clos networks has been developed, finding additional use in data center networking and in multiprocessor interconnection networks. For some of the largest data center operators, switches in the interconnection network are being built in-house from commodity, off-the-shelf, merchant silicon \[Greenberg 2009b; Roy 2015; Singh 2015; Poutievski 2022\] rather than being purchased from switch vendors.

<a id="b26"></a>

## 6.6.2 Trends in Data Center Networking

<a id="b27"></a>

Data center networking is evolving rapidly, with the trends being driven by cost reduction, virtualization, physical constraints, manageability, expandability, and customization.

<a id="b28"></a>

### Centralized SDN Control and Management

<a id="b29"></a>

Because a data center is managed by a single organization, it is perhaps natural that a number of the largest data center operators, including Google, Microsoft, and Facebook, are embracing the notion of SDN-like logically centralized control. For example, we learned about Google’ s Orion SDN platform that is used to control and manage its data-center networks as well as the wide-area <span style="border-bottom:1px dotted currentColor" data-gap="660-1">B4</span> network that connects these data centers. Their architectures also reflect a clear separation of a data plane (comprised of relatively simple, commodity switches) and a software-based control plane, as we saw in [Section 5.5](net-5-5.md). Due to the immense-scale of their data centers, automated configuration and operational state management, as we encountered in [Section 5.7](net-5-7.md), are also crucial \[Vahdat 2024\].

<a id="b30"></a>

### Virtualization

<a id="b31"></a>

Virtualization has been a driving force for much of the growth of cloud computing and data center networks more generally. Virtual Machines (VMs) decouple software running applications from the physical hardware. This decoupling also allows seamless migration of VMs between physical servers, which might be located on different racks. Standard Ethernet and IP protocols have limitations in enabling the movement of VMs while maintaining active network connections across servers. Since all data center networks are managed by a single administrative authority, an elegant solution to the problem is to treat the entire data center network as a single, flat, layer-<span style="border-bottom:1px dotted currentColor" data-gap="661-1">2</span> network. Recall that in a typical Ethernet network, the ARP protocol maintains the binding between the IP address and hardware (MAC) address on an interface. To emulate the effect of having all hosts connect to a “single” switch, the ARP mechanism is modified to use a DNS style query system instead of a broadcast, and the directory maintains a mapping of the IP address assigned to a VM and which physical switch the VM is currently connected to in the data center network. Scalable schemes that implement this basic design have been proposed in \[Mysore 2009; Greenberg 2009b\] and have been successfully deployed in modern data centers.

<a id="b32"></a>

### Physical Constraints

<a id="b33"></a>

Unlike the wide area Internet, data center networks operate in environments that not only have very high capacity (<span style="border-bottom:1px dotted currentColor" data-gap="661-2">40 Gbps</span> and <span style="border-bottom:1px dotted currentColor" data-gap="661-3">100 Gbps</span> links are now commonplace) but also have extremely low delays (microseconds). Consequently, buffer sizes are small and congestion control protocols such as TCP and its variants do not scale well in data centers. In data centers, congestion control protocols have to react fast and operate in extremely low loss regimes, as loss recovery and timeouts can lead to extreme inefficiency. Several approaches to tackle this issue have been proposed and deployed, ranging from data center-specific TCP variants \[Alizadeh 2010\] to implementing Remote Direct Memory Access (RDMA) technologies on standard Ethernet \[Zhu 2015; Moshref 2016; Guo 2016\]. Scheduling theory has also been applied to develop mechanisms that decouple flow scheduling from rate control, enabling very simple congestion control protocols while maintaining high utilization of the links \[Alizadeh 2013; Hong 2012\].

<a id="b34"></a>

### Hardware Modularity and Customization

<a id="b35"></a>

Another major trend is to employ shipping container–based modular data centers (MDCs) \[YouTube 2009; Waldrop 2007\]. In an MDC, a factory builds, within a standard <span style="border-bottom:1px dotted currentColor" data-gap="661-4">12-meter</span> shipping container, a “mini data center” and ships the container to the data center location. Each container has up to a few thousand hosts, stacked in tens of racks, which are packed closely together. At the data center location, multiple containers are interconnected with each other and also with the Internet. Once a prefabricated container is deployed at a data center, it is often difficult to service. Thus, each container is designed for graceful performance degradation: as components (servers and switches) fail over time, the container continues to operate but with degraded performance. When many components have failed and performance has dropped below a threshold, the entire container is removed and replaced with a fresh one.

<a id="b36"></a>

Building a data center out of containers creates new networking challenges. With an MDC, there are two types of networks: the container-internal networks within each of the containers and the core network connecting each container \[Guo 2009; Farrington 2010\]. Within each container, at the scale of up to a few thousand hosts, it is possible to build a fully connected network using inexpensive commodity Gigabit Ethernet switches. However, the design of the core network, interconnecting hundreds to thousands of containers while providing high host-to-host bandwidth across containers for typical workloads, remains a challenging problem. A hybrid electrical/optical switch architecture for interconnecting the containers is described in \[Farrington 2010\].

<a id="b37"></a>

### Energy-efficiency and Carbon-efficiency

<a id="b38"></a>

We learned earlier that the cost of power is a significant factor in operating a data center. And with an increase in the size and number of data centers, power now represent a non-negligible fraction of overall energy demand. \[Goldman 2024\] estimates that data centers consume approximately <span data-gap="662-1">[…]</span> Terawatt hours of energy in 2024—between <span data-gap="662-2">[…]</span> and <span data-gap="662-3">[…]</span> of global electricity use. That demand is expected to rise to <span data-gap="662-4">[…]</span> of global energy use by the end of the decade, driven in part by increasing demands of data- and compute-intensive demands of AI-based applications, including Large Language Models. Many data center operators are thus focused on energy-efficiency, e.g., \[Microsoft 2025\]. Beyond energy-efficiency alone, an increased emphasis on sustainability of human-built infrastructure has resulted in an emphasis on carbon efficiency—optimizing <span data-gap="663-1">[…]</span>

<a id="b39"></a>

A final important trend is that large cloud providers are increasingly building or customizing just about everything that is in their data centers, including network adapters, switches routers, TORs, software, and networking protocols \[Greenberg 2015; Singh 2015\]. Another trend, pioneered by Amazon, is to improve reliability with “availability zones,” which essentially replicate distinct data centers in different nearby buildings. By having the buildings nearby (a few kilometers apart), transactional data can be synchronized across the data centers in the same availability zone while providing fault tolerance \[Amazon 2014\]. Many more innovations in data center design are likely to continue to come.
