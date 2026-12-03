# HubSpot CLI Setup for Vintage Automations

> **You need a computer for this step.** The current HubSpot developer platform creates OAuth apps through the HubSpot CLI, not through the legacy-app page. Do not create an MCP app for this connection. [1]

## 1. Install and authenticate the HubSpot CLI

Open a terminal on a computer and run these commands one at a time:

```bash
npm install -g @hubspot/cli@latest
hs --version
hs account auth
```

The last command opens HubSpot authentication. It may ask you to create a **Personal Access Key** in HubSpot. That key is only for your own computer to let the CLI create the app; it is **not** the OAuth Client Secret. Paste it only into your computer terminal, never into chat. [2]

## 2. Create the modern OAuth app project

Run:

```bash
mkdir vintage-automations-hubspot
cd vintage-automations-hubspot
hs project create
```

Choose these answers when HubSpot asks:

| HubSpot CLI question | Choose |
|---|---|
| Base contents | **App** |
| Project name | `vintage-automations-hubspot` |
| App name | **Vintage Automations CRM** |
| Distribution | **Private OAuth** / restricted to approved accounts for initial testing |
| Authentication | **OAuth** |
| Features | Choose none unless HubSpot requires one; the CRM connection only needs OAuth now |

## 3. Set the OAuth redirect URL and scopes

The CLI creates an `app-hsmeta.json` configuration file. Keep the generated file structure, but ensure its `auth` section contains these values:

```json
"auth": {
  "type": "oauth",
  "redirectUrls": [
    "https://3000-ikxgg6vkhqw6crz98mqf1-418e6e26.us4.manus.computer/api/connectors/oauth/hubspot/callback"
  ],
  "requiredScopes": [
    "crm.objects.contacts.read",
    "crm.objects.contacts.write"
  ],
  "optionalScopes": [],
  "conditionallyRequiredScopes": []
}
```

This permits Vintage Automations to read and update HubSpot contacts only after a user authorizes the connection. The redirect URL must match exactly. [1]

## 4. Upload the app and retrieve its credentials

Run:

```bash
hs project upload
hs project open
```

In HubSpot, open the project, click the app name under **Project Components**, then open **Auth**. Copy the **Client ID** and **Client Secret** into Vintage Automations’ secure HubSpot credential fields only. Do **not** paste either credential into chat.

## 5. Test it

In the HubSpot project, use the **Distribution** tab to allow your own HubSpot account for private testing. Then, in Vintage Automations, open **Connectors → HubSpot → Connect with HubSpot** and authorize the requested contact permissions.

Before public launch, move from private allowlisting to the appropriate marketplace distribution path and verify a permanent public domain. [1]

## References

[1] [HubSpot — Create a new app using the CLI](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/create-an-app)

[2] [HubSpot — Quickstart and CLI authentication](https://developers.hubspot.com/docs/getting-started/quickstart)
