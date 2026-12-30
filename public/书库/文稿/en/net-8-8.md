# 8.8 Securing Wireless LANs and 4G/5G Cellular Networks

原版第 880–892 页 · [中文](../zh/net-8-8.md) · [目录](../目录.md)

> […] marks a gap in the source file. Editorial readings use internal evidence or the Chinese eighth edition. See the reader for sources. [Check in the reader](https://epower233.github.io/computer-networking-9e/read/net-8-8.html)

参校 · 中文第 8 版第 452 页 · 8.8 无线局域网和蜂窝网络的安全

<a id="b0"></a>

Security is a particularly important concern in wireless networks, where the attacker can sniff frames by simply positioning a receiving device anywhere within the transmission range of the sender. This is true in both <span style="border-bottom:1px dotted currentColor" data-gap="880-1">802.11</span> wireless LANs, as well as in <span style="border-bottom:1px dotted currentColor" data-gap="880-2">4G/5G</span> cellular networks. In both settings, we’ll see extensive use of the fundamental security techniques that we studied earlier in this chapter, including the use of nonces for authentication, cryptographic hashing for message integrity, derivation of shared symmetric keys for encrypting user-session data, and the extensive use of the AES encryption standard. We will also see, as is also the case in wired Internet settings, that wireless security protocols have undergone constant evolution, as researchers and hackers discover weaknesses and flaws in existing security protocols.

<a id="b1"></a>

In this section, we present a brief introduction to wireless security in both <span style="border-bottom:1px dotted currentColor" data-gap="880-3">802.11</span> (WiFi) and <span style="border-bottom:1px dotted currentColor" data-gap="880-4">4G/5G</span> settings. For a more in-depth treatment, see the highly readable <span style="border-bottom:1px dotted currentColor" data-gap="880-5">802.11</span> security book \[Wright 2015\], the excellent coverage of WiFi and <span data-gap="880-6">[…]</span> security in \[Sauter 2021\], and in the survey \[Zou 2016\].

<a id="b2"></a>

## 8.8.1 Authentication and Key Agreement in 802.11 Wireless LANs

<a id="b3"></a>

Let’s start our discussion of <span style="border-bottom:1px dotted currentColor" data-gap="880-7">802.11</span> security by identifying two (of many \[Zou 2016\]) critical security concerns that we’ll want an <span style="border-bottom:1px dotted currentColor" data-gap="880-8">802.11</span> network to handle:

<a id="b4"></a>

- <em>Mutual authentication</em>. Before a mobile device is allowed to fully attach to an access point and send datagrams to remote hosts, the network will typically want to first authenticate the device—to verify the identity of the mobile device attaching to the network, and to check that device’s access privileges. Similarly, the mobile device will want to authenticate the network to which it is attaching—to make sure that the network it is joining is truly the network to which it wants to attach. This two-way authentication is known as <strong>mutual authentication</strong>.

<a id="b5"></a>

- <em>Encryption</em>. Since <span style="border-bottom:1px dotted currentColor" data-gap="881-1">802.11</span> frames will be exchanged over a wireless channel that can be sniffed and manipulated by potential ne’er do-wells, it will be important to encrypt link-level frames carrying user-level data exchanged between the mobile device and the AP. Symmetric key encryption is used in practice, since encryption and decryption must be performed at high speeds. The mobile device and AP will need to derive the symmetric encryption and decryption keys to be used.

<a id="b6"></a>

The manner in which WiFi authentication is performed depends on the network setting. In the “personal” setting (e.g., a home, café, or small office), a client device wanting to join a WiFi network authenticates directly with the AP. In an “enterprise” setting, the device authenticates with a centralized authentication server that typically provides access to the enterprise’s LANs/WLANs networks as well as other enterprise resources and services. In the enterprise setting, the AP acts simply as a pass-through between the client device and the authentication server. Let’s now take a look at WiFi authentication in each of these settings.

<a id="b7"></a>

### Authentication in the WiFi Personal Setting: WPA3-Personal

<a id="b8"></a>

[Figure 8.30](net-8-8.md#b10) illustrates the interaction between an arriving device and the AP that will authenticate the device. Beaconing and WLAN association, which we covered earlier in [Section 7.3.4](net-7-3.md#b159), are also shown in [Figure 8.30](net-8-8.md#b10) to provide the complete picture of the steps taken by a client device when it joins the WiFi network. The technical standard for authentication in the personal WiFi setting is known as Wi-Fi Protected Access 3—Personal (WPA3-Personal). <span style="border-bottom:1px dotted currentColor" data-gap="882-1">WPA3</span> \[WiFi Alliance 2019, WiFi Alliance 2024\] is a security certification program developed by the WiFi Alliance. As of 2018, WiFi devices wanting to have the WiFi Alliance’s “WiFi certified” designation must implement <span style="border-bottom:1px dotted currentColor" data-gap="882-2">WPA3</span>.

<a id="b10"></a>

![Figure 8.30 · WPA3-Personal security — Discovery, authentication, association and key derivation between the client device and WiFi AP.](../../assets/net/drawings/fig-8-30-en.svg)

<a id="b9"></a>

[Figure 8.30](net-8-8.md#b10): WPA3-Personal security

<a id="b11"></a>

<span style="border-bottom:1px dotted currentColor" data-gap="882-3">WPA3</span>-Personal uses password-based authentication between the AP and the client device wanting to join the WiFi network. As you’ve probably experienced, the same password is used by <em>all</em> devices attaching to the WiFi network. And, you may have seen such a password posted on a café wall for all to see—meaning that such a network is secured only against the ne’re-do-wells who don’t know the password! The specific authentication protocol used in <span style="border-bottom:1px dotted currentColor" data-gap="882-4">WPA3</span> is known as <strong>Simultaneous Authentication of Equals (SAE)</strong> \[WiFi Alliance 2024; Kumar 2024\]. <span style="border-bottom:1px dotted currentColor" data-gap="883-1">WPA3</span>-Personal authentication begins following the client device’s receipt of the AP’s beacon message, which contains a field letting the client know that <span style="border-bottom:1px dotted currentColor" data-gap="883-2">WPA3</span>-Personal is supported. The SAE authentication protocol, shown in [Figure 8.30](net-8-8.md#b10), uses the four-step Dragonfly Key Exchange protocol \[RFC 7664\]:

<a id="b12"></a>

<strong>1.</strong> <em>Client commit</em>. The client uses the password (a “shared secret” in SAE parlance) to generate a new value, `element`<sub>1</sub> that is cryptographically secure in that it is not possible to infer the password from the value of `element`<sub>1</sub>. The client also creates a random value that serves as a nonce. The client sends these values, and others, to the AP in a SAE commit message.

<a id="b13"></a>

<strong>2.</strong> <em>AP commit</em>. The AP receives the client’s commit message. Knowing the shared secret, the AP can determine that the client that created `element`<sub>1</sub> also knows the shared secret. So far, so good! The AP then creates `element`<sub>2</sub> and a random value that serves a nonce and sends these values, and others, to the client in a SAE commit message.

<a id="b14"></a>

<strong>3.</strong> <em>Client confirm</em>. The client device can similarly determine that the AP that sent `element`<sub>2</sub> also knows the shared secret. To avoid a replay attack, the client sends a hash of the shared secret and values exchanged in the earlier SAE steps (in particular the nonce) to the AP in an SAE confirm message.

<a id="b15"></a>

<strong>4.</strong> <em>AP confirm</em>. The AP checks the received hash to make sure the correct values were hashed together by the client. It then sends its hash of the shared secret and values exchanged in the earlier SAE steps to the client.

<a id="b16"></a>

Following this four-step SAE protocol, the client device and AP have authenticated each other, i.e., they have established that each other knows the shared secret even though the shared secret itself hasn’t been transmitted over the network. They then generate a pairwise master key (PMK) based on the shared secret and the random values exchanged during the SAE protocol. Since each client joining the network will have generated different random values during the SAE protocol, a <em>different</em> PMK will be generated by each client. Also note that each time a client device joins the network, it will generate a new PMK; for this reason, the PMK is sometimes referred to as a “dynamic” key.

<a id="b17"></a>

Following the Association Request/Response phase (discussed earlier in [Section 7.3.4](net-7-3.md#b159)), the PMK will be used in a second handshake between the device and the AP to generate the keys for link-layer encryption of frames exchanged on the WiFi channel. This process is described in \[IEEE 802.11 2020\].

<a id="b18"></a>

### Authentication in the WiFi Enterprise Setting: 802.1x and WPA3-Enterprise

<a id="b19"></a>

[Figure 8.31](net-8-8.md#b21) illustrates the interaction between an arriving client device and the authentication server that will authenticate the device. The <strong>IEEE 802.1X</strong> standard \[IEEE 802.1x 2010\] defines the authentication process when a device authenticates via an enterprise’s authentication server. Within the <span style="border-bottom:1px dotted currentColor" data-gap="884-1">802.1X</span> framework, the <strong>Extensible Authentication Protocol (EAP)</strong> is used to provide authentication. <strong>Wi-Fi Protected</strong> 3—Personal (WPA3-Personal) certification simply adopts the IEEE <span data-gap="884-2">[…]</span> standard.

<a id="b21"></a>

![Figure 8.31 · WPA3-Enterprise / 802.1x security using EAP-TTLS — EAP-TTLS authentication involving the client device, WiFi AP and authentication server.](../../assets/net/drawings/fig-8-31-en.svg)

<a id="b20"></a>

[Figure 8.31](net-8-8.md#b21): WPA3 -Enterprise / 802.1x security using EAP-TTLS

<a id="b22"></a>

As the word “extensible” would suggest, EAP accommodates many different “methods” for authentication, and the IEEE 802.1X standard does not specify which of these EAP methods to use. There are more than <span data-gap="885-1">[…]</span> different standardized EAP methods. One method familiar in academic settings, however, is known as EAP-Tunneled Transport Layer Security (EAP-TTLS) \[RFC 5281\], which is shown in [Figure 8.31](net-8-8.md#b21).

<a id="b23"></a>

Before describing the steps involved in EAP-TTLS, let’s take a look at the big picture. Following the initial beaconing and WLAN association (see [Section 7.3.4](net-7-3.md#b159)) between the arriving client device and the AP, the authentication itself occurs between the client and the authentication server, with the AP only serving as a pass-through device. EAP-TTLS relies heavily on the use of a TLS tunnel (which we learned about in [Section 8.6](net-8-6.md)) that is created between the client and the authentication server to secure the inner-most EAP-TTLS steps. Following these steps, the TLS tunnel is torn down, and the PMK is used in a second handshake between the client device and the AP to generate the keys for link-layer encryption of frames exchanged on the WiFi channel, as in <span style="border-bottom:1px dotted currentColor" data-gap="885-2">WPA3</span>-Personal.

<a id="b24"></a>

Let’s now consider the EAP-TTLS steps in [Figure 8.31](net-8-8.md#b21) in more detail:

<a id="b25"></a>

- In steps 1–3, the client device lets the AP know that it wants to authenticate and join the network using EAP. If the AP is configured to allow this, it responds to the client, and asks for (and receives) a placeholder identity; the client will only reveal its itentity itself within the encrypted TLS tunnel that secures EAP-TTLS messaging with the authentication server.

<a id="b26"></a>

- In step 4, the AP relays the client’s request to join the WiFi network to the authentication server using the RADIUS protocol, discussed below.

<a id="b27"></a>

- Recall that as a result of TLS tunnel establishment, the client has authenticated the server via the server’s public-key certificate, and the client and server have agreed on a shared secret. However, the client has not yet been authenticated to the server; this authentication is performed in steps 5–8. Here, the authentication server requests and receives the true identity of the client device, and the client’s shared secret. Once the client’s identity and password have been verified, the server tears down the TLS tunnel, informs the AP that the client has been authenticated, and provides a PMK to the AP so that the AP and the client (which will also derive the same PMK) can establish the encryption keys for the WiFi channel.

<a id="b28"></a>

### 802.11 Security Messaging Protocols

<a id="b29"></a>

[Figure 8.32](net-8-8.md#b31) shows the protocols used to implement the <span style="border-bottom:1px dotted currentColor" data-gap="886-1">802.11</span> security framework discussed above. The Extensible Authentication Protocol (EAP) \[RFC 3748\] defines the end-to-end message formats used in a simple request/response mode of interaction between the mobile device and authentication server. As shown in [Figure 8.32](net-8-8.md#b31), EAP messages are encapsulated using EAPoL (EAP over LAN) and sent over the <span style="border-bottom:1px dotted currentColor" data-gap="886-2">802.11</span> wireless link. These EAP messages are then decapsulated at the access point, and then re-encapsulated using the RADIUS protocol for transmission over UDP/IP to the authentication server. While the RADIUS server and protocol \[RFC 2865\] are not required, they are <em>de facto</em> standard components. The recently standardized DIAMETER protocol \[RFC 3588\] is projected to eventually replace RADIUS in the future.

<a id="b31"></a>

![Figure 8.32 · EAP as an end-to-end protocol — EAP message encapsulation between the mobile device, access point and authentication server.](../../assets/net/drawings/fig-8-32-en.svg)

<a id="b30"></a>

[Figure 8.32](net-8-8.md#b31): EAP is an end-to-end protocol. EAP messages are encapsulated using EAPoL over the wireless link between the mobile device and the access point, and using RADIUS over UDP/IP between the access point and the authentication server

<a id="b32"></a>

## 8.8.2 Authentication and Key Agreement in 5G Cellular Networks

<a id="b33"></a>

In this section, we describe mutual authentication and key-generation mechanisms in <span style="border-bottom:1px dotted currentColor" data-gap="887-1">5G</span> networks. Many of the approaches we’ll encounter here parallel those that we just studied in <span style="border-bottom:1px dotted currentColor" data-gap="887-2">802.11</span> networks, with the notable exception that in cellular networks, mobile devices may be attached to their home network (i.e., the cellular carrier network to which they are subscribed), or may be roaming on a visited network. In this latter case, the visited and home networks will need to interact when authenticating a mobile device and generating encryption keys. Before continuing, you may want to re-familiarize yourself with <span style="border-bottom:1px dotted currentColor" data-gap="887-3">5G</span> network architecture by re-reading [Sections 7.3.3](net-7-3.md#b98) and [7.5](net-7-5.md).

<a id="b34"></a>

The goals of mutual authentication and key generation are the same in the <span data-gap="887-4">[…]</span> setting as in the <span data-gap="887-5">[…]</span> setting. In order to encrypt the contents of frames being transmitted over the wireless channel, the mobile device and base station will need to derive a shared symmetric encryption key. In addition, the network to which the mobile device is attaching will need to authenticate the device’s identity and check its access privileges. Similarly, the mobile device will also want to authenticate the network to which it is attaching. While the network’s need to authenticate a mobile device may be obvious, the need for authentication in the reverse direction may not be so clear. However, there are documented cases of ne’er-do-wells operating rogue cellular base stations that entice unsuspecting mobile devices to attach to the rogue network, exposing a device to a number of attacks \[Li 2017\]. So, as in the case of <span data-gap="888-1">[…]</span> WLANs, a mobile device should exercise abundant caution when attaching to a cellular network!

<a id="b35"></a>

[Figure 8.33](net-8-8.md#b37) (adapted from Figures 6.1.2-1 and 6.1.3.1-1 in \[3GPP TS 33.501\]) shows the setting and procedure for <span style="border-bottom:1px dotted currentColor" data-gap="888-2">5G</span> authentication, which occurs when an arriving user device wants to join a <span style="border-bottom:1px dotted currentColor" data-gap="888-3">5G</span> network. Before continuing, you might want to re-read the material in [Section 7.4.3](net-7-4.md#b26) on <span style="border-bottom:1px dotted currentColor" data-gap="888-4">5G</span> user identity and registration, and in particular review [Figure 7.42](net-7-4.md#b39). Having learned about <span style="border-bottom:1px dotted currentColor" data-gap="888-5">WPA3</span>-Enterprise authentication, we can immediately note a number of structural similarities between <span style="border-bottom:1px dotted currentColor" data-gap="888-6">5G</span> and <span style="border-bottom:1px dotted currentColor" data-gap="888-7">WPA3</span>-Enterprise authentication:

<a id="b37"></a>

![Figure 8.33 · 5G Authentication with EAP-AKA′ — 5G authentication messages between the visited network and home network.](../../assets/net/drawings/fig-8-33-en.svg)

<a id="b36"></a>

[Figure 8.33](net-8-8.md#b37): 5G Authentication with EAP-AKA’

<a id="b38"></a>

- <em>Authentication occurs between a device and an authentication server</em>. The <span style="border-bottom:1px dotted currentColor" data-gap="889-1">5G</span> base station and the <span style="border-bottom:1px dotted currentColor" data-gap="889-2">5G</span> Core in the visited network serve primarily as pass-throughs, in the same way that the AP and the network between the device and the Wi-Fi authentication server serve as a pass-through.

<a id="b39"></a>

- <em>The EAP protocol is used in both settings to carry authentication messages between the device and the authentication server</em>. One EAP protocol used in <span style="border-bottom:1px dotted currentColor" data-gap="889-3">5G</span> is <strong>EAP-AKA'</strong> (Extensible Authentication Protocol—Authentication and Key Agreement Prime), which is used in [Figure 8.33](net-8-8.md#b37).

<a id="b40"></a>

- <span style="border-bottom:1px dotted currentColor" data-gap="889-4">5G</span> <em>and WiFi authentication both make use of a secret that has been pre-shared between the device and the authentication server</em>. In <span style="border-bottom:1px dotted currentColor" data-gap="889-5">5G</span>, that shared secret is contained on the device’s SIM card and on the authentication server in the device’s <em>home</em> (not visited) network.

<a id="b41"></a>

- TLS is used to securely transport authentication messages in both WPA3-Enterprise and <span style="border-bottom:1px dotted currentColor" data-gap="889-6">5G</span> EAP-AKA’.

<a id="b42"></a>

One difference between Wi-Fi and <span style="border-bottom:1px dotted currentColor" data-gap="889-7">5G</span> is, of course, that there is no notion of a home network in Wi-Fi. This is a critically important difference. Note that the <span style="border-bottom:1px dotted currentColor" data-gap="889-8">5G</span> authentication decision is made by the Authentication Server (AUSF) in the device’s <em>home network</em>, not in the visited network. This is because the only two places where the device’s identity and cryptographic information are stored are on the device’s SIM card and in the home network. This is a significant change from <span style="border-bottom:1px dotted currentColor" data-gap="889-9">4G</span> authentication, where the visited network played a more significant role. This change reflects the belief that <em>only</em> the home network should be trusted to explicitly use, store, and manage sensitive information such as the device’s shared secret key.

<a id="b43"></a>

Now let’s consider the steps involved in <span style="border-bottom:1px dotted currentColor" data-gap="889-10">5G</span> authentication in more detail:

<a id="b44"></a>

<strong>1.</strong> In step 1, the device sends a Registration Request message to the Access and Mobility Management Function (AMF) in the <span style="border-bottom:1px dotted currentColor" data-gap="890-1">5G</span> Core of the network that it wants to join. The device includes its International Mobile Subscriber Identity (IMSI), which identifies the device’s home network, as well as its identity in that network. The <strong>Security Anchor Function (SEAF)</strong>, a logical component of the <span style="border-bottom:1px dotted currentColor" data-gap="890-2">5G</span> Core AMF, thus has enough information to locate the authentication server function (AUSF) in the <span style="border-bottom:1px dotted currentColor" data-gap="890-3">5G</span> Core of the device’s <em>home</em> network, which (when the device is roaming) will be different from the network being joined. The SEAF first establishes a TLS tunnel (see [Section 8.6](net-8-6.md)) so that all messages between the SEAF and the Authentication Server will themselves be authenticated and encrypted.

<a id="b45"></a>

<strong>2.</strong> In step 2, the AUSF contacts the Unified Data Management function (UDM) in the device’s home network. We learned in [Chapter 7](net-7.md) that the UDM contains the IMSI, encryption keys, and service authorizations for the home network’s subscribers. The UDM creates four important pieces of information, stored in an <strong>authentication vector (AV)</strong>, that it returns to the AUSF:

<a id="b46"></a>

- A random nonce value.

<a id="b47"></a>

- An <strong>authentication token</strong>, which is a value computed by the UDM that will be used by the device to verify that the authentication information being received is indeed from the device’s home Authentication Server and that it is current (i.e., not being replayed). The token value includes a sequence number and a key derived from the device’s secret key (conveniently known only by the device and its Authentication Server). The token is signed by the UDM using the device’s secret key.

<a id="b48"></a>

- The <strong>XRES</strong> is the “expected response”—the value that the Authentication Server knows the device will compute in response to the random nonce value that the device will receive. The XRES is generated by the UDM using the nonce and device’s shared secret key. Because the device and its Authentication Server both know the shared secret key and the nonce value (and presumably are the only two entities in the world that know that information!), they will compute the same values for XRES. This XRES value will be used in step 5 below.

<a id="b49"></a>

<strong>3.</strong> In step 3, the Authentication Server in the home network then sends the random nonce value and the authentication token to the SEAF in the visited network, which then transparently forwards these two pieces of information to the client device.

<a id="b50"></a>

<strong>4.</strong> The device receives the nonce and the authentication token. Given the nonce and its shared secret on its SIM, the device determines that the authentication token was indeed generated by the Authentication Server in its home network, and is not a replay. The device then computes the expected response value on its own, following the same procedure used by the UDM in step 2. Hopefully, the value computed by the client device, XRES<sub>C</sub>, will match the value of XRES computed earlier by the UDM and now stored in the Authentication Server. The device sends XRES<sub>C</sub>, in an EAP message to the SEAF, which forwards this information to the Authentication Server. Now comes the moment of truth—the authentication decision!

<a id="b51"></a>

<strong>5.</strong> The Authentication Server checks the received value of XRES<sub>C</sub> with the previously computed value of XRES. If the two values match, the Authentication Server authenticates the client device and informs the visited network and the home UDM that the device has been authenticated.

<a id="b52"></a>

The Authentication Server also generates and sends a symmetric anchor key to the visited network. This one-time-use key is computed using the secret shared between the device and the Authentication Server. Thus, the device will also be able to compute the same anchor key value on its own. The anchor key will be used by the device, the base station, and <span style="border-bottom:1px dotted currentColor" data-gap="892-1">5G</span> Core functions in the visited network to compute other keys needed (e.g., for encryption) during the device’s session. The anchor key is thus analogous in many ways to the pairwise master key in Wi-Fi authentication.

<a id="b53"></a>

Our discussion above has focused on the major steps involved in <span style="border-bottom:1px dotted currentColor" data-gap="892-2">5G</span> device authentication. There are additional parameters and conditional protocol steps not shown above; see the <span style="border-bottom:1px dotted currentColor" data-gap="892-3">3GPP</span> specification \[3GPP TS 33.501\] and \[RFC 5448\] for details. In addition to basic authentication, the visited network will also need to know the services (e.g., voice calling, bandwidth or data-usage caps, quality of service policies) that can be used by the visiting device. See \[3GPP TS 29.512 2022\].

<a id="b54"></a>

In this section, we have only briefly overviewed mutual authentication and key agreement in <span style="border-bottom:1px dotted currentColor" data-gap="892-4">5G</span> networks. As we have seen, they make extensive use of the security techniques that we studied earlier in this chapter. The references cited above and \[Cable Labs 2019\] provide more in-depth details on these topics.
