import { useSyncExternalStore } from "react";

export const PIPELINE_STAGES = [
  "New Lead",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Won",
  "Lost",
] as const;

export type DealStage = (typeof PIPELINE_STAGES)[number];
export type RunStatus = "succeeded" | "attention" | "running" | "acknowledged";

export type Contact = {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  tags: string[];
  lastActivity: string;
  nextAction: string;
  summary: string;
  reminders: { id: string; label: string; status: "sent" | "skipped" | "failed" }[];
};

export type Deal = {
  id: string;
  name: string;
  contactId: string;
  company: string;
  value: number;
  owner: string;
  stage: DealStage;
  nextAction: string;
  updatedAt: string;
  isPriority?: boolean;
};

export type Task = {
  id: string;
  title: string;
  contactId: string;
  dealId?: string;
  owner: string;
  dueLabel: string;
  status: "overdue" | "today" | "upcoming" | "complete";
};

export type AutomationRule = {
  id: string;
  name: string;
  trigger: string;
  status: "active" | "paused";
  lastRun: string;
};

export type AutomationRun = {
  id: string;
  ruleId: string;
  ruleName: string;
  status: RunStatus;
  timestamp: string;
  records: string;
  detail: string;
};

export type CRMState = {
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  rules: AutomationRule[];
  runs: AutomationRun[];
};

const initialState: CRMState = {
  contacts: [
    {
      id: "contact-maya",
      name: "Maya Haddad",
      initials: "MH",
      role: "Founder",
      company: "Northstar Studio",
      email: "maya@northstar.studio",
      phone: "+1 415 555 0189",
      tags: ["Priority", "Warm lead"],
      lastActivity: "Proposal opened yesterday",
      nextAction: "Send a concise follow-up before 4:00 PM",
      summary: "Maya has opened the proposal twice and asked about onboarding timing. The account is a strong fit for the Growth Retainer.",
      reminders: [
        { id: "reminder-1", label: "Proposal follow-up · 14 Aug", status: "sent" },
        { id: "reminder-2", label: "Discovery recap · 12 Aug", status: "sent" },
      ],
    },
    {
      id: "contact-tomas",
      name: "Tomas Reed",
      initials: "TR",
      role: "Marketing Director",
      company: "Bramble & Co.",
      email: "tomas@bramble.co",
      phone: "+1 206 555 0194",
      tags: ["Qualified", "Inbound"],
      lastActivity: "Booked a discovery call",
      nextAction: "Prepare the automation discovery agenda",
      summary: "Tomas is evaluating CRM consolidation for a small marketing team. The next meeting is the decision point for qualification.",
      reminders: [{ id: "reminder-3", label: "Call confirmation · Today", status: "sent" }],
    },
    {
      id: "contact-nia",
      name: "Nia Okafor",
      initials: "NO",
      role: "Operations Lead",
      company: "Cinder House",
      email: "nia@cinderhouse.co",
      phone: "+1 312 555 0148",
      tags: ["Customer", "Expansion"],
      lastActivity: "Shared a new intake workflow",
      nextAction: "Review requested workflow changes",
      summary: "Nia is an active customer with a potential expansion opportunity around lead routing and follow-up governance.",
      reminders: [{ id: "reminder-4", label: "Workflow review · 13 Aug", status: "skipped" }],
    },
    {
      id: "contact-oliver",
      name: "Oliver Grant",
      initials: "OG",
      role: "Owner",
      company: "Cove Digital",
      email: "oliver@covedigital.io",
      phone: "+1 646 555 0127",
      tags: ["New lead"],
      lastActivity: "Completed the lead form",
      nextAction: "Assign an owner and make first contact",
      summary: "Oliver is a new inbound lead interested in a branded client portal and automated prospect follow-up.",
      reminders: [],
    },
  ],
  deals: [
    {
      id: "deal-northstar",
      name: "Growth Retainer",
      contactId: "contact-maya",
      company: "Northstar Studio",
      value: 8400,
      owner: "E. Vin",
      stage: "Proposal Sent",
      nextAction: "Follow up on proposal",
      updatedAt: "Updated yesterday",
      isPriority: true,
    },
    {
      id: "deal-bramble",
      name: "CRM Consolidation",
      contactId: "contact-tomas",
      company: "Bramble & Co.",
      value: 4800,
      owner: "E. Vin",
      stage: "Qualified",
      nextAction: "Run discovery call",
      updatedAt: "Updated today",
    },
    {
      id: "deal-cinder",
      name: "Workflow Expansion",
      contactId: "contact-nia",
      company: "Cinder House",
      value: 3200,
      owner: "L. Chen",
      stage: "Contacted",
      nextAction: "Review scope change",
      updatedAt: "Updated 2 days ago",
    },
    {
      id: "deal-cove",
      name: "Agency OS Discovery",
      contactId: "contact-oliver",
      company: "Cove Digital",
      value: 6200,
      owner: "Unassigned",
      stage: "New Lead",
      nextAction: "Assign account owner",
      updatedAt: "Created today",
    },
    {
      id: "deal-oak",
      name: "Launch Campaign",
      contactId: "contact-nia",
      company: "Oak & Field",
      value: 5600,
      owner: "L. Chen",
      stage: "Won",
      nextAction: "Schedule onboarding",
      updatedAt: "Updated 3 days ago",
    },
  ],
  tasks: [
    {
      id: "task-follow-up",
      title: "Follow up on Growth Retainer proposal",
      contactId: "contact-maya",
      dealId: "deal-northstar",
      owner: "E. Vin",
      dueLabel: "Overdue · 1 day",
      status: "overdue",
    },
    {
      id: "task-agenda",
      title: "Prepare automation discovery agenda",
      contactId: "contact-tomas",
      dealId: "deal-bramble",
      owner: "E. Vin",
      dueLabel: "Today · 2:30 PM",
      status: "today",
    },
    {
      id: "task-scope",
      title: "Review workflow expansion scope",
      contactId: "contact-nia",
      dealId: "deal-cinder",
      owner: "L. Chen",
      dueLabel: "Tomorrow",
      status: "upcoming",
    },
  ],
  rules: [
    {
      id: "rule-overdue",
      name: "Overdue follow-up reminder",
      trigger: "Follow-up becomes overdue",
      status: "active",
      lastRun: "Ran 18 min ago",
    },
    {
      id: "rule-lead",
      name: "New inbound lead routing",
      trigger: "Lead form received",
      status: "active",
      lastRun: "Ran 1 hr ago",
    },
    {
      id: "rule-inactive",
      name: "Inactive deal watch",
      trigger: "No stage movement for 14 days",
      status: "active",
      lastRun: "Ran this morning",
    },
  ],
  runs: [
    {
      id: "run-1",
      ruleId: "rule-overdue",
      ruleName: "Overdue follow-up reminder",
      status: "attention",
      timestamp: "18 min ago",
      records: "1 contact",
      detail: "A reminder needs owner review before it is sent.",
    },
    {
      id: "run-2",
      ruleId: "rule-lead",
      ruleName: "New inbound lead routing",
      status: "succeeded",
      timestamp: "1 hr ago",
      records: "1 lead",
      detail: "Cove Digital was added to the New Lead stage.",
    },
    {
      id: "run-3",
      ruleId: "rule-inactive",
      ruleName: "Inactive deal watch",
      status: "succeeded",
      timestamp: "This morning",
      records: "2 deals",
      detail: "Two inactive deals were flagged for review.",
    },
  ],
};

let state = initialState;
const listeners = new Set<() => void>();

function publish(nextState: CRMState) {
  state = nextState;
  listeners.forEach((listener) => listener());
}

export function useCRMState() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
}

export function getCRMState() {
  return state;
}

export function resetCRMState() {
  state = initialState;
  listeners.forEach((listener) => listener());
}

export function getContact(contactId: string, currentState = state) {
  return currentState.contacts.find((contact) => contact.id === contactId);
}

export function advanceDeal(dealId: string) {
  const deal = state.deals.find((item) => item.id === dealId);
  if (!deal || deal.stage === "Won" || deal.stage === "Lost") return;

  const currentIndex = PIPELINE_STAGES.indexOf(deal.stage);
  const nextStage = PIPELINE_STAGES[currentIndex + 1];
  publish({
    ...state,
    deals: state.deals.map((item) =>
      item.id === dealId
        ? { ...item, stage: nextStage, updatedAt: "Updated just now" }
        : item,
    ),
  });
}

export function completeTask(taskId: string) {
  publish({
    ...state,
    tasks: state.tasks.map((task) =>
      task.id === taskId ? { ...task, status: "complete", dueLabel: "Completed just now" } : task,
    ),
  });
}

export function sendReminder(contactId: string) {
  const sentLabel = "Reminder sent · Today";
  publish({
    ...state,
    contacts: state.contacts.map((contact) =>
      contact.id === contactId
        ? {
            ...contact,
            reminders: [
              { id: `reminder-${Date.now()}`, label: sentLabel, status: "sent" },
              ...contact.reminders,
            ],
          }
        : contact,
    ),
    tasks: state.tasks.map((task) =>
      task.contactId === contactId && task.status === "overdue"
        ? { ...task, status: "today", dueLabel: "Reminder sent today" }
        : task,
    ),
    runs: state.runs.map((run) =>
      run.status === "attention"
        ? { ...run, status: "succeeded", timestamp: "Just now", detail: "Owner review completed and reminder sent." }
        : run,
    ),
  });
}

export function acknowledgeRun(runId: string) {
  publish({
    ...state,
    runs: state.runs.map((run) =>
      run.id === runId
        ? { ...run, status: "acknowledged", timestamp: "Acknowledged just now", detail: "Owner acknowledged this run for review." }
        : run,
    ),
  });
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
