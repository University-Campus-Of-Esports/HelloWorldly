## Work from evidence

Start with the scope: is one application affected, one device, or everybody on the network? Check power, cables, Wi-Fi association and the interface state before investigating higher layers.

Inspect the device's IP address, subnet and default gateway. Test nearby infrastructure before remote services. Common commands include:

```bash
ping 192.0.2.1
nslookup example.com
traceroute example.com
```

`ping` tests reachability when ICMP is allowed. `nslookup` queries DNS. `traceroute` or `tracert` shows a series of routing hops, although some routers do not reply. Record observations and change one thing at a time.

Python can represent a DNS result too. The browser editor does not make network requests, so this example uses a sample address:

```python
address = "93.184.216.34"  # Example result returned by DNS.
print(address)
```
