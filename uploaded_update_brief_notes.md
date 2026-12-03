# Uploaded Update Brief Notes

Source: `/home/ubuntu/upload/Untitleddocument.pdf`

## Captured requirements from pages 1-6

### 1. Automation approval model
- Replace the current always-approval behavior with an **approval setting per individual action**.
- Each action must support exactly three modes:
  - **Run automatically**
  - **Ask for approval**
  - **Do not include**
- The AI assistant should recommend the safest mode, but the user must be able to change it before saving.
- Do not add approval unless the user chooses it, except that high-risk actions must show a warning and confirmation before automatic mode is allowed.
- Internal actions such as creating tasks, updating low-risk CRM fields, or tagging contacts may run automatically.
- External actions such as email, WhatsApp, social publishing, calendar changes, and payments must obey the selected policy and only run when the connector is authorized.
- Update all related surfaces: AI proposal screen, automation editor, approval inbox, saved workflow data model, audit logs, and execution engine.
- Preserve audit history for policy selection, approval events, automatic execution, failures, and skips.

### 2. Scouting feature target state
- Turn scouting into a real **decision-making tool** for apps, opportunities, strategies, and growth ideas.
- Required capabilities:
  - Understand typed/voice problems such as bookings, cheaper tools, or lead-conversion issues.
  - Use client industry, size, budget, current tools, goals, CRM data, campaigns, and team capacity.
  - Discover relevant apps/connectors/services rather than showing generic long lists.
  - Compare price, features, mobile support, setup difficulty, privacy, support quality, compatibility, and likely value.
  - Give a clear recommended choice with explanation.
  - Show connector readiness, data movement, credentials needed, and possible automations.
  - Surface opportunity scouting from real data: missed leads, dormant contacts, weak campaigns, clients ready for upsell, weak workflows.
  - Include competitor and market scouting, value estimation, setup action plan, and continuous monitoring for better options.
  - Keep human control over adoption, payment, activation, and connection.
- Highest-priority scouting upgrades in the brief:
  1. Voice/text questions that understand client problems.
  2. Client-specific app recommendations and comparisons.
  3. Connector compatibility and setup-plan generator.
  4. Opportunity alerts from CRM, campaign, and client data.
  5. Value estimates with cost, effort, and business impact.

### 3. Scaling feature target state
- Build scaling support for agencies growing from a few clients to many clients.
- Required capabilities:
  - Multi-client management with separate workspaces, permissions, pipelines, reports, automations, and brand settings.
  - Guided client onboarding.
  - Reusable templates for pipelines, automations, approval policies, reports, social calendars, client portals, and service packages.
  - Client cloning from proven setups.
  - Capacity planning and team-scaling controls.
  - Revenue scaling metrics: MRR, retainer value, upsells, renewals, churn risk, unpaid invoices, profitability, revenue forecast.
  - Service-delivery tracking against client packages.
  - Quality control with client health scores and risk alerts.
  - White-label expansion controls: client portal, custom domain, branding, client users.
  - Operating playbooks and AI growth intelligence.
- Highest-priority scaling upgrades in the brief:
  1. Client workspace templates and one-tap client cloning.
  2. Agency dashboard for client health, workload, revenue, and renewal risk.
  3. Service-delivery tracking against retainer/package.
  4. Reusable automation, reporting, and social-content templates.
  5. AI recommendations for upsells, at-risk clients, and duplicated processes.

### 4. Intelligence and reporting target state
- Intelligence must explain what is happening, why, what to do next, and prove value to clients.
- Requested additions:
  - Client-ready branded weekly/monthly reports.
  - Scheduled report delivery by email, WhatsApp, PDF, secure portal, or link after delivery providers are configured.
  - Custom dashboards by role.
  - Drill-down from metrics into supporting records.
  - Data quality checks for duplicates, missing sources, stale deals, incomplete tasks, disconnected accounts, and unreliable data.
  - Benchmarking against previous periods, targets, similar clients, or agreed goals.
- Highest-value upgrades named in the brief:
  1. Client health score and AI “what needs attention today?” summary.
  2. Full lead-source to deal to sale to campaign-ROI tracking.
  3. Automated branded weekly/monthly client reports.
  4. Real-time alerts for missed follow-ups, weak campaign performance, workflow failures, and connector failures.
  5. Tap-through drill-down on dashboard figures.

### 5. Social media management target state
- Expand social into a full agency social command center.
- Requested capabilities:
  - Reliable live publishing with platform-specific formatting, drafts, scheduling, rescheduling, recurring posts, first-comment support, and error feedback.
  - Stronger content calendar with month/week/day views, campaigns, drag-and-drop scheduling, gaps, holidays, client events, and recommended times.
  - Better AI content creation.
  - Per-client brand voice controls.
  - Client approval links or client portal comments and change requests.
  - Richer media library.
  - More accurate platform previews.
  - Unified engagement inbox.
  - Social listening.
  - Better analytics and branded client reports.
  - Team workflow assignment and paid social connection.
  - Reliability tooling: account health, token warnings, retries, duplicate prevention, audit, recovery.
- Biggest upgrades named in the brief:
  1. Activate real publishing/reporting after secure authorization.
  2. Client-facing approval/comment flows.
  3. Unified engagement inbox and social listening.
  4. Branded client reports with lead, conversion, and ROI.
  5. Reusable client brand-voice and content-strategy profile.

### 6. AI proposals and voice input target state
- AI and voice should feel like a reliable agency assistant.
- Requested capabilities:
  - Better understanding of natural language, voice notes, follow-up questions, client context, and agency terms.
  - Better proposal previews with trigger, conditions, actions, risks, connectors, and per-action policy.
  - **Per-action automatic / approval / exclude** policy selector.
  - Editable visual workflow drafts.
  - Agency/client memory for brand voice, services, hours, target audience, tools, approvals, and past results.
  - Better voice transcription quality and voice conversation loop.
  - CRM-aware voice commands.
  - Better content quality.
  - Explainability and learning loop.
  - Strong safety and trust signals.
- Highest-value upgrades named in the brief:
  1. Visual proposal editor with per-action settings.
  2. Client and agency memory.
  3. Real CRM-aware answers and voice commands.
  4. Feedback loop from approvals/edits/rejections.
  5. High-quality fast voice conversation.

### 7. Automation engine, schedules, retries, and audit logs target state
- Make the automation runtime highly reliable, easy to control, and easy to understand.
- Requested capabilities:
  - Smarter retries by error type.
  - Clear dead-letter queue.
  - Complete audit timeline.
  - Workflow run inspector.
  - Safe test/sandbox mode.
  - Immediate alerts for failures, queue backlogs, expired connectors, and waiting high-priority approvals.
  - Performance reporting.
  - Pause/resume, disable single action, safe replay, rollback.
  - Strong client separation and policy isolation.
- Highest-priority improvements named in the brief:
  1. Visual workflow builder and test mode.
  2. Workflow run inspector and clearer failure handling.
  3. Smart retry rules and alerting.
  4. Version history, rollback, and safe replay.
  5. Automation performance reporting.

### 8. Agency workflows and approvals target state
- The approval system should balance power, control, visibility, and safety.
- Requested capabilities:
  - Visual trigger → condition → action builder with templates.
  - **Approval choice per action** instead of global forced approval.
  - Approval inbox with filters.
  - Batch approvals.
  - Escalation rules.
  - Client-specific approval policies.
  - Role-based approval permissions.
  - Workflow test mode.
  - Version history.
  - Reliability controls: logs, retries, pause/resume, duplicate prevention, connector failure warnings.
  - AI assistance for suggestions and failure explanations.
  - Results tracking showing business outcomes.

### 9. CRM, contacts, deals, tasks, and pipelines target state
- Contacts: duplicate detection, custom fields by client/industry, tags/segments, scoring, communication history, document/note attachments, and bulk updates.
- Deals: multiple customizable pipelines, forecasting, lost-reason tracking, split ownership, quotes/proposals, and next-step suggestions.
- Tasks: recurrence, templates, subtasks, team assignment, reminders, workload view, overdue escalation, and clear record links.
- Pipelines: drag-and-drop, multiple client pipelines, bottleneck alerts, expected-revenue forecasts, stage-time tracking, goals, and visual comparison.
- CRM intelligence: lead scoring, next-best-action suggestions, at-risk deals, dormant-lead reactivation, duplicate/poor-data cleanup, and pre-call/meeting summaries.
- Team work: mentions, comments, activity feeds, client-level permissions, handovers, and ownership.
- Client reporting: client-facing reports for leads, sales, tasks, pipeline value, campaign impact, and team activity.
- Speed/usability: universal search, quick add, offline-friendly capture, voice note to contact/task, fewer taps, and phone notifications.
- Highest-impact CRM upgrades:
  1. Custom fields, tags, segmentation, and duplicate management.
  2. Multiple customizable drag-and-drop pipelines with forecasting.
  3. Templates, recurring tasks, reminders, and workload management.
  4. AI lead scoring and next-best-action suggestions.
  5. Client-ready pipeline and performance reports.

### 10. Market readiness target state
- Reliability: fast performance, stable sign-in, backups, recovery, monitoring, and availability status.
- Live integrations: work in real life for key forms, calendars, payments, email, WhatsApp, CRM, analytics, and social accounts.
- Security/privacy: secure authentication, roles, protected secrets, activity logs, data separation, export/deletion controls, and clear privacy policy.
- Real-world testing: real agency workflows, phones, clients, roles, unreliable networks, connector failures, and heavy activity.
- Onboarding: a new agency can create a workspace, add client, import contacts, connect tools, and run first workflow without technical help.
- Help/support: setup guides, checklists, error explanations, documentation, and reporting path.
- Client experience: white-label branding, client access/portal, approvals, branded reports, and simple non-technical views.
- Pricing/business model: plans, limits, billing, trial/onboarding, and agency/client economics.
- Proof of value: pilots showing time saved, better follow-up, more bookings/sales, or easier reporting.
- Product focus: a clear problem, audience, differentiation, and reason to choose the product.
- Recommended market-readiness path: finish core workflows/priority connectors; run small pilots; fix onboarding/reliability/reporting findings; add pricing/support/legal/privacy/white-label experience; expand once core is proven.
