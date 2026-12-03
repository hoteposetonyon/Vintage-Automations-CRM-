# Social Provider Webhook Verification Notes

Research recorded: 18 August 2026.

## Meta: Facebook and Instagram

Meta's official Graph API webhook documentation confirms that Meta can send HTTPS notifications for subscribed object fields. A receiving endpoint must use a valid TLS/SSL certificate; self-signed certificates are not supported. Receiving live-mode notifications also depends on the app having the relevant permissions and the data-owning object granting access. The endpoint must therefore be protected by provider-specific verification and only expose supported subscriptions. Meta signs event payloads in the `X-Hub-Signature-256` header, prefixed by `sha256=`. The server must calculate HMAC-SHA256 over the **raw request payload** using the app secret and compare the digest in constant time.

Sources:

- <https://developers.facebook.com/docs/graph-api/webhooks/>
- <https://developers.facebook.com/documentation/instagram-platform/webhooks>

## LinkedIn

LinkedIn's official documentation confirms webhook URL ownership validation. LinkedIn sends a GET request containing `challengeCode`; the endpoint must respond within three seconds with JSON containing the challenge and a lowercase hexadecimal HMAC-SHA256 response derived from the app client secret. LinkedIn periodically revalidates registered endpoints every two hours and blocks an endpoint after three consecutive revalidation failures. The client secret must remain server-side. For POST events, LinkedIn sends `X-LI-Signature`; the server must calculate a hexadecimal HMAC-SHA256 over `hmacsha256=` concatenated with the **raw JSON request body** and compare it in constant time.

Source:

- <https://learn.microsoft.com/en-us/linkedin/shared/api-guide/webhook-validation>

## TikTok

TikTok's official webhook overview states that event notifications are delivered as JSON HTTPS POST requests to a callback URL registered in the Developer Portal. A callback endpoint must respond immediately with HTTP 200 and require HTTPS. TikTok retries unsuccessful event notifications for up to 72 hours using exponential backoff. Delivery is at least once, so an integration must treat event handling as idempotent and safely deduplicate repeated event receipts. Its current verification page specifies a `TikTok-Signature` header formatted as `t=<unix seconds>,s=<signature>`; the server must calculate HMAC-SHA256 using the client secret over `${timestamp}.${raw JSON body}`, compare the signature in constant time, and reject stale timestamps to reduce replay risk.

Source:

- <https://developers.tiktok.com/doc/webhooks-overview/>
- <https://developers.tiktok.com/doc/webhooks-verification>
