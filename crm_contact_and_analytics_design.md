# CRM Contact Management and Conversion Analytics

## Contact workflow

Authenticated users can create a contact from the Contacts tab and edit an existing contact from its detail sheet. Each create or update writes a user-owned CRM contact record and appends an immutable activity entry. The mobile editor captures identity, company, contact methods, tags, next action, and a concise account summary.

## Pipeline metrics

The dashboard derives its metrics from the persisted deals available to the signed-in user. The active-pipeline total includes deals that are not in **Won** or **Lost**. The win rate is calculated from closed deals only: `Won / (Won + Lost)`.

For each active transition, the dashboard reports a **current carry-through rate**: deals at or beyond the next stage divided by deals at or beyond the current stage. This describes the presently visible pipeline distribution. It should not be interpreted as a historical cohort conversion rate until the workspace has accumulated stage-change history over time.

## Privacy and scope

All contact records, activity entries, and derived metrics remain scoped to the authenticated user. Gmail and WhatsApp draft delivery remains disabled until their server-side credentials are configured.
