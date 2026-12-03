import {
  siAirtable,
  siCalendly,
  siGmail,
  siGoogleanalytics,
  siGooglecalendar,
  siHubspot,
  siSalesforce,
  siShopify,
  siStripe,
  siTypeform,
  siWhatsapp,
  type SimpleIcon,
} from "simple-icons";

export type ConnectorBrand = {
  initials: string;
  background: string;
  foreground: string;
  svgPath?: string;
  visualSource?: "simple-icons";
};

function officialMark(initials: string, background: string, foreground: string, icon: SimpleIcon): ConnectorBrand {
  return { initials, background, foreground, svgPath: icon.path, visualSource: "simple-icons" };
}

const known: Record<string, ConnectorBrand> = {
  gmail: officialMark("M", "#FEE2E2", "#EA4335", siGmail),
  "whatsapp-business": officialMark("W", "#DCFCE7", "#25D366", siWhatsapp),
  "whatsapp-cloud-api": officialMark("W", "#DCFCE7", "#25D366", siWhatsapp),
  "google-calendar": officialMark("G", "#DBEAFE", "#4285F4", siGooglecalendar),
  stripe: officialMark("S", "#EDE9FE", "#635BFF", siStripe),
  "stripe-api": officialMark("S", "#EDE9FE", "#635BFF", siStripe),
  typeform: officialMark("T", "#F1F5F9", "#262627", siTypeform),
  hubspot: officialMark("H", "#FFEDD5", "#FF7A59", siHubspot),
  calendly: officialMark("C", "#E0F2FE", "#006BFF", siCalendly),
  salesforce: officialMark("S", "#E0F2FE", "#00A1E0", siSalesforce),
  airtable: officialMark("A", "#FFF7D6", "#18BFFF", siAirtable),
  shopify: officialMark("S", "#DCFCE7", "#7AB55C", siShopify),
  "google-analytics": officialMark("GA", "#FFF1E5", "#E37400", siGoogleanalytics),
};

export type PriorityActivationPlan = {
  category: "Forms" | "Payments" | "Calendars" | "CRM" | "Reporting";
  connectorKeys: string[];
  nextStep: string;
  liveCapability: string;
};

export const PRIORITY_ACTIVATION_PLANS: PriorityActivationPlan[] = [
  { category: "Forms", connectorKeys: ["typeform", "tally", "jotform"], nextStep: "Create a protected inbound endpoint, then add the matching signing secret in the provider console.", liveCapability: "Signed form submissions can create approval-gated CRM work." },
  { category: "Payments", connectorKeys: ["stripe", "stripe-api"], nextStep: "Add the server-side Stripe webhook secret and subscribe only to approved payment events.", liveCapability: "Verified payment events can update Intelligence and create reviewed follow-up work." },
  { category: "Calendars", connectorKeys: ["google-calendar", "calendly"], nextStep: "Complete server-side OAuth authorization for the selected calendar account.", liveCapability: "Approved calendar drafts can be prepared for a verified dispatch adapter." },
  { category: "CRM", connectorKeys: ["hubspot", "salesforce", "airtable"], nextStep: "Authorize the chosen CRM server-side and choose the approved inbound event types.", liveCapability: "Signed CRM updates can feed review queues and Intelligence data." },
  { category: "Reporting", connectorKeys: ["google-analytics", "shopify"], nextStep: "Authorize read-only reporting access and select the metrics to ingest.", liveCapability: "Read-only campaign and revenue data can enrich agency reports." },
];

export function getConnectorBrand(key: string, name: string): ConnectorBrand {
  const normalized = key.toLowerCase();
  if (known[normalized]) return known[normalized];
  const palette = [
    ["#E0F2FE", "#0369A1"], ["#FCE7F3", "#BE185D"], ["#ECFDF5", "#047857"], ["#FEF3C7", "#B45309"], ["#F3E8FF", "#7E22CE"],
  ] as const;
  const index = [...normalized].reduce((value, character) => value + character.charCodeAt(0), 0) % palette.length;
  return { initials: name.trim().slice(0, 2).toUpperCase() || "VA", background: palette[index][0], foreground: palette[index][1] };
}
