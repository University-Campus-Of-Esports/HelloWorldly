## Dividing the work

Network communication has several jobs. An application defines a message. Transport software manages delivery between programs. The Internet layer routes packets between networks. The link layer moves frames across a local connection.

Layering lets designers change one part without redesigning everything. Wi-Fi and Ethernet can both carry IP packets, while HTTP can work across either connection. The TCP/IP model commonly groups the work into **application**, **transport**, **Internet** and **link** layers.

{{visual:network-layers}}

As data moves down the layers, each layer adds control information. The receiver removes and interprets it in reverse order.
