## Local or remote?

An IP **subnet prefix** identifies which part of an address describes its network. In `192.0.2.0/24`, the `/24` means the first 24 bits form the network prefix. Hosts compare a destination with their own subnet to decide whether it is local.

For a local destination, a host sends a frame directly to that device. For a remote destination, it sends the frame to a **default gateway**. The gateway removes the local frame, examines the IP packet and chooses a next hop from its routing table.

{{visual:local-or-remote}}

Each router repeats this forwarding decision until the packet reaches the destination network or cannot be delivered.
