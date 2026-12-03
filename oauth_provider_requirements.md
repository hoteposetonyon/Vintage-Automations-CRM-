# Provider OAuth implementation requirements

## Google OAuth for Gmail and Google Calendar

Google's server-side OAuth flow requires a registered **Web application** OAuth client, explicitly authorized HTTPS callback URI, requested API scopes, an authorization-code exchange, and server-side protection of the resulting tokens. The OAuth client secret must never be placed in the mobile app or source repository. The initial scopes will be Gmail compose/send and Google Calendar events, requested only when a user initiates the relevant connection.

Source: [Google OAuth 2.0 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server)

## HubSpot OAuth

HubSpot OAuth requires an app client ID, client secret, an HTTPS redirect URI registered in the provider app settings, scopes, a state value returned to the callback, and a server-side authorization-code exchange. The user authorizing the app requires the appropriate HubSpot privileges.

Source: [HubSpot Working with OAuth](https://developers.hubspot.com/docs/apps/legacy-apps/authentication/working-with-oauth)

## Product boundary

The phone client will only open the provider's official authorization page and receive a final completion status. OAuth state, client secrets, authorization codes, access tokens, and refresh tokens are handled only by the protected server boundary. Providers based on permanent API tokens, server credentials, webhooks, or embedded business onboarding remain clearly labelled rather than being presented as direct OAuth connections.
