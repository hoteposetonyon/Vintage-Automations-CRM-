# Vintage CRM — Persistence Design

## Record ownership

Every mutable CRM entity is scoped to the authenticated Vintage user through `userId`. A record may be read or changed only after the API validates that its `userId` matches the signed-in user. This establishes a safe default for individual agency operators; a later organization model can add team sharing without changing the activity or approval history model.

## Database records

| Table | Purpose | Key fields |
|---|---|---|
| `crmContacts` | Relationship profiles and next-action context | `userId`, name, company, email, phone, tags, summary, next action |
| `crmDeals` | Revenue opportunities tracked in the pipeline | `userId`, optional contact, deal name, value, owner, stage, next action |
| `crmTasks` | Follow-ups and operations work linked to contacts and deals | `userId`, contact, optional deal, owner, due date, status |
| `crmActivities` | Append-only, user-visible audit timeline | `userId`, optional contact/deal/task, event type, title, detail, metadata |
| `crmFollowUps` | Draft and approval state for an external email or WhatsApp message | `userId`, contact, optional deal, channel, draft, status, delivery result |

## Workflow rules

| Action | Database change | Timeline event |
|---|---|---|
| Create deal | Add `crmDeals` record | `deal_created` |
| Update deal | Update selected editable fields | `deal_updated` or `stage_changed` |
| Complete task | Preserve task and set `complete` | `task_completed` |
| Create follow-up | Add `crmFollowUps` as `pending_review` | `follow_up_created` |
| Approve follow-up | Set status to `approved` | `follow_up_approved` |
| Reject follow-up | Set status to `rejected` | `follow_up_rejected` |
| Provider delivery | Only after server provider configuration; update status and record result | `delivery_succeeded` or `delivery_failed` |

## API boundary

The mobile application accesses CRM records exclusively through authenticated tRPC procedures. The UI never writes directly to the database and never sees Gmail or WhatsApp credentials. Each mutation returns the affected record and adds the linked activity entry within the same server operation.

## First persistent-user experience

When an authenticated user opens Vintage CRM with no records, the server creates a compact personal workspace from the original demonstration data. This is a one-time bootstrap operation. Subsequent actions mutate only database records, so app restarts and device changes retain the same CRM state.
