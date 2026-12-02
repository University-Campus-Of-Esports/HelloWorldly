## From a name to a page

People use domain names, while network delivery uses IP addresses. The **Domain Name System (DNS)** is a distributed service that returns records for names. A browser or operating system asks a resolver for an address associated with the requested domain.

The browser then connects to the server and sends an **HTTP** request. The server returns an HTTP response containing a status, headers and often content. **HTTPS** carries HTTP inside Transport Layer Security (TLS), which encrypts traffic in transit and authenticates the server using a certificate.

{{visual:web-request}}

Encryption protects the connection; it does not guarantee that the site itself is honest or that downloaded content is safe.
