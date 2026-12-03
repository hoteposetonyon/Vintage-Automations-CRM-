# Vintage Automations CRM — Mobile Design Plan

## Product focus

The first mobile release focuses on **Segment 03: CRM & Automation Engine**. It gives an agency owner or sales representative a one-handed command center for seeing pipeline health, acting on overdue follow-ups, moving deals forward, reviewing contact context, and checking whether automations are healthy.

## Mobile design principles

The interface is designed for a **portrait 9:16 phone screen** and prioritizes fast review and action with one hand. It follows a familiar iOS pattern: a clear screen title, high-contrast grouped cards, concise helper text, a persistent bottom tab bar, and bottom sheets for actions that need confirmation. Important destructive or external actions are deliberately separated from routine record updates.

## Brand and color direction

Vintage Automations uses a confident, restrained operational aesthetic rather than a generic dashboard look. The primary brand color is **Midnight Indigo (#18243F)**, paired with **Electric Teal (#13B8A6)** for actionable automation states. **Warm Sand (#F5F2EA)** provides a softly tinted canvas, while **Signal Coral (#E66A5E)** is reserved for overdue or failed actions. Charts use Teal, Lavender (#8076F2), Gold (#D6A43A), and muted Slate (#6E7484) so pipeline status stays distinguishable without visual noise.

## Screen list

| Screen | Primary content and functionality |
|---|---|
| Command Center | Pipeline value, active deals, contacts, overdue follow-ups, stage conversion, automation health, and quick actions. |
| Pipeline | Stage-filtered deal list with deal value, owner, next action, and controls to advance or update a deal. |
| Contacts | Searchable contact directory with relationship status, company, tags, latest activity, and recommended next action. |
| Tasks | Open and overdue task list with owner, linked deal/contact, due state, and completion control. |
| Automations | Active rules, current run state, recent execution records, failure summary, and a quick link to acknowledge an issue. |
| Deal detail sheet | Key deal information, value, current stage, owner, notes, and stage movement action. |
| Contact detail sheet | Contact profile, AI-style summary, activity timeline, reminders, and a contextual action button. |

## Primary navigation

The primary tab bar contains **Home**, **Pipeline**, **Contacts**, **Tasks**, and **Automations**. Home is the default command center. Every tab places its key action in the reachable lower portion of the screen or within an iOS-style bottom sheet.

## Key user flows

### Handle an overdue follow-up

1. The user opens the Command Center.
2. The overdue follow-up card highlights the highest-priority item.
3. The user taps **Send reminder**.
4. The app marks the reminder as sent for today and confirms the action.

### Move a deal through the pipeline

1. The user opens Pipeline.
2. The user selects a stage filter or taps a deal.
3. The deal detail sheet shows the current value, owner, and next action.
4. The user taps the stage progression action.
5. The deal stage updates locally and the Command Center metrics refresh.

### Review a contact before a follow-up

1. The user opens Contacts and selects a contact.
2. The contact detail sheet shows profile information, activity history, reminder history, and a recommended next action.
3. The user can begin the recommended follow-up from the sheet.

### Inspect automation health

1. The user opens Automations.
2. The app presents rule status and recent run records.
3. A failed run can be acknowledged to remove it from the urgent queue while retaining a visible audit record.

## Initial data model

The first version uses local, deterministic sample data with clear types for `Contact`, `Company`, `Deal`, `Task`, `AutomationRule`, and `AutomationRun`. This allows the user flows to be demonstrated without claiming that live integrations are already connected. The later backend version can preserve these types while replacing the local store with secure records and server-side automation execution.

## Scope boundary for this first release

This release intentionally does not claim operational integrations with email, WhatsApp, payments, social platforms, or calendars. It establishes the mobile CRM operating surface that will later receive those connectors.
