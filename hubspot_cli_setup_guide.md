# HubSpot CLI Setup for Vintage Automations

> **You need a computer for this step.** The current HubSpot developer platform creates OAuth apps through the HubSpot CLI, not through the legacy-app page. Do not create an MCP app for this connection. [1]

## 1. Install and authenticate the HubSpot CLI

Open a terminal on a computer and run these commands one at a time:

```bash
npm install -g @hubspot/cli@latest
hs --version
hs account auth