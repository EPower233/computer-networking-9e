# Programming Assignment: Implementing a 4G/5G RAN scheduler

原版第 800 页 · [中文](../zh/net-7-extra-800-0.md) · [目录](../目录.md)

<a id="b0"></a>

In this lab, you’ll program a downlink RAN scheduler that will implement the Maximum Throughput (MT), Blind Equal Throughput (BET), and Proportional Fairness (PF) scheduling. You'll program this in a simulated environment that will, at each scheduling instant, provide your scheduler with per-UE CQI information, and the per-UE number of newly arriving bits for transmission. You will be provided with an already implemented Round Robin scheduler for this environment, so you'll have an example that you can generalize from. The full lab assignment, as well as code you will need to compile with your own code, are available at this book’s publisher’s Web site: www.pearsonhighered.com/cs-resource and mirrored on the instructors’ Web site: http://gaia.cs.umass.edu/kurose\_ross.
