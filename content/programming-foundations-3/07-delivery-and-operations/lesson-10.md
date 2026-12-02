## Trace a request safely

Imagine a booking service receiving a request to reserve a room. The request is untrusted data. Validate its shape and values before using it. Then authenticate the caller and check whether they may perform the action.

Validation and authorisation answer different questions. Valid input can still request an action that the caller is not allowed to perform.

## Protect the state change

The availability check and reservation should act as one atomic operation. Otherwise two requests could both observe the room as available and create conflicting bookings.

Retries also need care. If a response is lost, the caller may repeat a request that already succeeded. An idempotency key can help the service recognise the repeat and return the earlier result without creating a second booking.

## Observe without leaking

Structured logs can record a request identifier, outcome and duration. Metrics can show error rate and response time. Neither should expose passwords, access tokens or unnecessary personal information.

When an alert occurs, these signals help answer what failed, how many requests were affected and when the behaviour changed. A recovery plan should also state when to retry, roll back or restore data.

This final review connects the advanced concepts through one scenario and its in-app questions. It does not require an external system or written report.
