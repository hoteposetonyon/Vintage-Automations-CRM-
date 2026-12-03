# Vintage CRM — External Follow-Up Integration Boundary

## Current operating mode

Vintage CRM will support the complete **draft → review → approval → delivery → audit** lifecycle now. Until Google and Meta credentials are configured, the product must not send live email or WhatsApp messages. Instead, it will create immutable approval records and show a clear **Delivery not connected** state.

## Server-only credentials

Provider credentials are never stored in the mobile app, local app state, source code, database activity records, or client-side environment variables.

| Provider | Server-only configuration | Used for | Current mobile behavior without credentials |
|---|---|---|---|
| Gmail | `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET` and a server-held authorized token | Sending an approved email through the connected Gmail account | Create, edit, approve, or reject an email draft; live send remains disabled. |
| WhatsApp Cloud API | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Sending an approved WhatsApp message from the registered business number | Create, edit, approve, or reject a WhatsApp draft; live send remains disabled. |

## Approval lifecycle

1. The user creates a follow-up draft against a contact and a linked deal or task.
2. The server stores the draft as `pending_review` with an audit record.
3. The user can edit the message, select the delivery channel, and approve or reject the request.
4. Approval changes the record to `approved`. It does not imply delivery.
5. If the selected provider is configured, a future server-side delivery worker can send it and record the provider response.
6. If the provider is unavailable, the record remains `approved` and surfaces an explicit delivery-connection requirement.
7. Every lifecycle action becomes a permanent activity-timeline entry.

## Authorization and ownership

Each CRM record will be owned by the signed-in Vintage CRM user. The API uses authenticated procedures, validates the requesting user’s ownership before every read or mutation, and rejects cross-user access. Provider secrets remain separate from user CRM records.

## Data minimization

The Gmail workflow should request only the scope required to send the approved message. The WhatsApp workflow should use only the registered sending phone number and token. The application should present users with the draft body, recipient, channel, timestamp, approval status, and delivery result; it should not expose tokens or OAuth client secrets in the interface.

## Current browser setup status

The Google Cloud project **Vintage Automations CRM** was created and the Gmail API was enabled. Google OAuth branding and an external test audience were started, but the final consent-screen policy acknowledgement remains incomplete because the phone remote-control session disconnected. This does not block the CRM build because delivery remains safely disabled until credentials are later configured.
