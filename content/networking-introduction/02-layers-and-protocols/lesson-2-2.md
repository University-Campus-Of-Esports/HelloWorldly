## Transport between applications

**TCP** establishes a connection and numbers data so it can detect loss, retransmit missing information and deliver bytes in order. This reliability suits web pages, file transfers and many other applications.

**UDP** sends independent datagrams with less overhead. It does not itself guarantee arrival or order. Applications may choose UDP when low delay matters or when they provide their own recovery behaviour.

An IP address identifies a network interface; a **port number** identifies an application endpoint on that host. Servers commonly listen on well-known ports, such as 443 for HTTPS, while clients usually use temporary ports.
