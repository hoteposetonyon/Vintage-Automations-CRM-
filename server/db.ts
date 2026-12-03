import { and, asc, desc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { createCipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { drizzle } from "drizzle-orm/mysql2";
import {
  crmActivities,
  crmAIProposals,
  crmAuditLogs,
  crmAutomationJobs,
  crmAutomationRules,
  crmAutomationRuns,
  crmConnectorCredentialVault,
  crmConnectorInstallations,
  crmConnectorOAuthStates,
  crmContacts,
  crmDeadLetterQueue,
  crmDeals,
  crmFollowUps,
  crmImportBatches,
  crmJobQueue,
  crmOrgInvitations,
  crmOrgMembers,
  crmOrganizations,
  crmSocialAccounts,
  crmSocialApprovalReminders,
  crmSocialCampaignBriefs,
  crmSocialCampaigns,
  crmSocialContentTemplates,
  crmSocialEngagements,
  crmSocialMediaAssets,
  crmSocialMetrics,
  crmSocialPostAssets,
  crmSocialPostApprovals,
  crmSocialPosts,
  crmSocialProviderEvents,
  crmSocialReportingSyncs,
  crmTasks,
  crmWebhookEndpoints,
  InsertUser,
  users,
  type CRMOrgMember,
  type CRMOrganization,
} from "../drizzle/schema";
import { getActivityVolumeByDay, getDealStageAnalytics } from "../lib/deal-analytics";
import { getNextAutomationSchedule, matchesAutomationConditions, type AutomationCondition } from "../lib/automation-rule-engine";
import { buildContactImportPreview } from "../lib/csv-import";
import { VINTAGE_CONNECTOR_CATALOG } from "../lib/connector-catalog";
import { evaluateSocialDeliveryReadiness } from "../lib/social-delivery-policy";
import { getSocialProviderForConnector, getSocialProviderProfile } from "../lib/social-provider-profiles";
import { decodeSocialAssetBase64, isSupportedSocialAssetMimeType, normalizeSocialAssetFileName } from "../lib/social-asset-policy";
import { ENV } from "./_core/env";
import { buildProviderAuthorizationUrl, createOAuthState, getConnectorOAuthRedirectUri, getDirectOAuthProvider, hashOAuthState, isSafeConnectorReturnUrl, providerIsConfigured, type DirectOAuthProviderKey } from "./connector-oauth";
import { storagePut } from "./storage";

let _db: ReturnType<typeof drizzle> | null = null;

export type CRMRole = "owner" | "admin" | "member" | "viewer";
type CRMActor = { userId: number; organization: CRMOrganization; membership: CRMOrgMember };
type DealStage = "New Lead" | "Contacted" | "Qualified" | "Proposal Sent" | "Won" | "Lost";
type AutomationTrigger = "new_contact" | "deal_stage_change" | "task_overdue" | "form_submission" | "webhook" | "schedule";
export type AutomationActionPolicy = "automatic" | "approval" | "excluded";
type AutomationAction = { type: "record_audit" | "create_task" | "move_deal" | "send_follow_up" | "call_webhook"; label?: string; value?: string; policy?: AutomationActionPolicy; requiresApproval?: boolean };
type AutomationRuleInput = { name: string; description?: string; status?: "draft" | "active" | "paused"; triggerType: AutomationTrigger; conditions: AutomationCondition[]; actions: AutomationAction[]; requiresApproval: boolean; scheduleCron?: string };
type ConnectorConnectionMode = "manus_api" | "server_secret" | "provider_oauth" | "webhook";
export const SOCIAL_PLATFORM_VALUES = ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORM_VALUES)[number];
type SocialPostFormat = "text" | "image" | "carousel" | "video" | "story" | "reel" | "short";
type SocialCampaignObjective = "awareness" | "engagement" | "traffic" | "leads" | "sales" | "retention";
type SocialCampaignStatus = "draft" | "active" | "paused" | "completed" | "archived";
type SocialEngagementType = "comment" | "message" | "mention" | "reply" | "review";
type SocialEngagementPriority = "low" | "normal" | "high" | "urgent";
type SocialEngagementStatus = "new" | "open" | "responded" | "resolved" | "archived";
type SocialAssetKind = "image" | "video" | "document";

const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  x: "X",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
  threads: "Threads",
};

const roleRank: Record<CRMRole, number> = { viewer: 1, member: 2, admin: 3, owner: 4 };

// Lazily create the drizzle instance so local tooling can run without a database.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (!Object.keys(updateSet).length) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

function workspaceSlug(userId: number) {
  return `vintage-workspace-${userId}`;
}

async function backfillLegacyCRMRecords(userId: number, organizationId: number) {
  const db = await requireDb();
  await Promise.all([
    db.update(crmContacts).set({ organizationId, ownerUserId: userId }).where(and(eq(crmContacts.userId, userId), isNull(crmContacts.organizationId))),
    db.update(crmDeals).set({ organizationId, ownerUserId: userId }).where(and(eq(crmDeals.userId, userId), isNull(crmDeals.organizationId))),
    db.update(crmTasks).set({ organizationId, ownerUserId: userId }).where(and(eq(crmTasks.userId, userId), isNull(crmTasks.organizationId))),
    db.update(crmActivities).set({ organizationId, actorUserId: userId }).where(and(eq(crmActivities.userId, userId), isNull(crmActivities.organizationId))),
    db.update(crmFollowUps).set({ organizationId, createdByUserId: userId }).where(and(eq(crmFollowUps.userId, userId), isNull(crmFollowUps.organizationId))),
  ]);
}

/** Creates one private organization for legacy workspaces, then scopes historical records into it. */
export async function ensureCRMOrganization(userId: number): Promise<CRMActor> {
  const db = await requireDb();
  const memberships = await db
    .select({ membership: crmOrgMembers, organization: crmOrganizations })
    .from(crmOrgMembers)
    .innerJoin(crmOrganizations, eq(crmOrgMembers.organizationId, crmOrganizations.id))
    .where(eq(crmOrgMembers.userId, userId))
    .orderBy(asc(crmOrgMembers.id))
    .limit(1);

  if (memberships[0]) {
    const actor: CRMActor = { userId, membership: memberships[0].membership, organization: memberships[0].organization };
    if (actor.membership.status !== "active") throw new Error("Your organization access is not active");
    await backfillLegacyCRMRecords(userId, actor.organization.id);
    return actor;
  }

  const created = await db.insert(crmOrganizations).values({
    name: "My Vintage Workspace",
    slug: workspaceSlug(userId),
    createdByUserId: userId,
  });
  const organizationId = Number(created[0].insertId);
  await db.insert(crmOrgMembers).values({
    organizationId,
    userId,
    role: "owner",
    status: "active",
    joinedAt: new Date(),
  });
  await backfillLegacyCRMRecords(userId, organizationId);
  const organization = (await db.select().from(crmOrganizations).where(eq(crmOrganizations.id, organizationId)).limit(1))[0];
  const membership = (await db.select().from(crmOrgMembers).where(and(eq(crmOrgMembers.organizationId, organizationId), eq(crmOrgMembers.userId, userId))).limit(1))[0];
  return { userId, organization, membership };
}

async function requireCRMAccess(userId: number, minimumRole: CRMRole = "viewer"): Promise<CRMActor> {
  const actor = await ensureCRMOrganization(userId);
  if (roleRank[actor.membership.role as CRMRole] < roleRank[minimumRole]) {
    await writeAuditLog(actor, {
      action: "authorization.denied",
      entityType: "organization",
      entityId: String(actor.organization.id),
      outcome: "denied",
      detail: `A ${actor.membership.role} attempted an action requiring ${minimumRole} access.`,
    });
    throw new Error("You do not have permission to perform this action");
  }
  return actor;
}

/** Resolves a caller's active workspace for organization-scoped tRPC procedures. */
export async function getCRMAccessContext(userId: number) {
  return requireCRMAccess(userId, "viewer");
}

async function writeAuditLog(actor: CRMActor, event: {
  action: string;
  entityType: string;
  entityId?: string | number | null;
  outcome: "allowed" | "denied" | "succeeded" | "failed" | "queued";
  detail: string;
  metadata?: unknown;
  actorType?: "user" | "system" | "webhook";
  actorUserId?: number | null;
}) {
  const db = await requireDb();
  await db.insert(crmAuditLogs).values({
    organizationId: actor.organization.id,
    actorUserId: event.actorUserId === undefined ? actor.userId : event.actorUserId,
    actorType: event.actorType ?? "user",
    entityType: event.entityType,
    entityId: event.entityId === undefined || event.entityId === null ? null : String(event.entityId),
    action: event.action,
    outcome: event.outcome,
    detail: event.detail,
    metadata: event.metadata === undefined ? null : JSON.stringify(event.metadata),
  });
}

async function addActivity(actor: CRMActor, activity: {
  contactId?: number | null;
  dealId?: number | null;
  taskId?: number | null;
  followUpId?: number | null;
  eventType: string;
  title: string;
  detail: string;
}) {
  const db = await requireDb();
  await db.insert(crmActivities).values({
    userId: actor.userId,
    organizationId: actor.organization.id,
    actorUserId: actor.userId,
    ...activity,
  });
}

type CRMContactInput = {
  name: string;
  role: string;
  company: string;
  email: string;
  phone?: string | null;
  tags: string[];
  nextAction: string;
  summary: string;
};

function contactInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
}

export async function ensureCRMWorkspace(userId: number) {
  const actor = await ensureCRMOrganization(userId);
  const db = await requireDb();
  const existing = await db.select({ id: crmContacts.id }).from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id)).limit(1);
  if (existing.length) return actor;

  await db.insert(crmContacts).values([
    { userId, organizationId: actor.organization.id, ownerUserId: userId, name: "Maya Haddad", initials: "MH", role: "Founder", company: "Northstar Studio", email: "maya@northstar.studio", phone: "+1 415 555 0189", tags: JSON.stringify(["Priority", "Warm lead"]), lastActivity: "Proposal opened yesterday", nextAction: "Send a concise follow-up before 4:00 PM", summary: "Maya has opened the proposal twice and asked about onboarding timing. The account is a strong fit for the Growth Retainer." },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, name: "Tomas Reed", initials: "TR", role: "Marketing Director", company: "Bramble & Co.", email: "tomas@bramble.co", phone: "+1 206 555 0194", tags: JSON.stringify(["Qualified", "Inbound"]), lastActivity: "Booked a discovery call", nextAction: "Prepare the automation discovery agenda", summary: "Tomas is evaluating CRM consolidation for a small marketing team. The next meeting is the decision point for qualification." },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, name: "Nia Okafor", initials: "NO", role: "Operations Lead", company: "Cinder House", email: "nia@cinderhouse.co", phone: "+1 312 555 0148", tags: JSON.stringify(["Customer", "Expansion"]), lastActivity: "Shared a new intake workflow", nextAction: "Review requested workflow changes", summary: "Nia is an active customer with a potential expansion opportunity around lead routing and follow-up governance." },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, name: "Oliver Grant", initials: "OG", role: "Owner", company: "Cove Digital", email: "oliver@covedigital.io", phone: "+1 646 555 0127", tags: JSON.stringify(["New lead"]), lastActivity: "Completed the lead form", nextAction: "Assign an owner and make first contact", summary: "Oliver is a new inbound lead interested in a branded client portal and automated prospect follow-up." },
  ]);

  const contacts = await db.select().from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id));
  const byEmail = new Map(contacts.map((contact) => [contact.email, contact]));
  await db.insert(crmDeals).values([
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("maya@northstar.studio")!.id, name: "Growth Retainer", company: "Northstar Studio", value: 8400, owner: "E. Vin", stage: "Proposal Sent", nextAction: "Follow up on proposal" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("tomas@bramble.co")!.id, name: "CRM Consolidation", company: "Bramble & Co.", value: 4800, owner: "E. Vin", stage: "Qualified", nextAction: "Run discovery call" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("nia@cinderhouse.co")!.id, name: "Workflow Expansion", company: "Cinder House", value: 3200, owner: "L. Chen", stage: "Contacted", nextAction: "Review scope change" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("oliver@covedigital.io")!.id, name: "Agency OS Discovery", company: "Cove Digital", value: 6200, owner: "Unassigned", stage: "New Lead", nextAction: "Assign account owner" },
  ]);
  const deals = await db.select().from(crmDeals).where(eq(crmDeals.organizationId, actor.organization.id));
  const byName = new Map(deals.map((deal) => [deal.name, deal]));
  await db.insert(crmTasks).values([
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("maya@northstar.studio")!.id, dealId: byName.get("Growth Retainer")!.id, title: "Follow up on Growth Retainer proposal", owner: "E. Vin", dueLabel: "Overdue · 1 day", status: "overdue" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("tomas@bramble.co")!.id, dealId: byName.get("CRM Consolidation")!.id, title: "Prepare automation discovery agenda", owner: "E. Vin", dueLabel: "Today · 2:30 PM", status: "today" },
    { userId, organizationId: actor.organization.id, ownerUserId: userId, contactId: byEmail.get("nia@cinderhouse.co")!.id, dealId: byName.get("Workflow Expansion")!.id, title: "Review workflow expansion scope", owner: "L. Chen", dueLabel: "Tomorrow", status: "upcoming" },
  ]);
  await addActivity(actor, { eventType: "workspace_created", title: "Vintage CRM workspace ready", detail: "Your initial contacts, deals, and follow-ups are available." });
  await writeAuditLog(actor, { action: "workspace.created", entityType: "organization", entityId: actor.organization.id, outcome: "succeeded", detail: "The initial CRM workspace records were created." });
  return actor;
}

export async function getCRMWorkspace(userId: number) {
  const actor = await ensureCRMWorkspace(userId);
  const db = await requireDb();
  const [contacts, deals, tasks, activities, followUps, members] = await Promise.all([
    db.select().from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id)).orderBy(desc(crmContacts.updatedAt)),
    db.select().from(crmDeals).where(eq(crmDeals.organizationId, actor.organization.id)).orderBy(desc(crmDeals.updatedAt)),
    db.select().from(crmTasks).where(eq(crmTasks.organizationId, actor.organization.id)).orderBy(desc(crmTasks.updatedAt)),
    db.select().from(crmActivities).where(eq(crmActivities.organizationId, actor.organization.id)).orderBy(desc(crmActivities.createdAt)).limit(120),
    db.select().from(crmFollowUps).where(eq(crmFollowUps.organizationId, actor.organization.id)).orderBy(desc(crmFollowUps.updatedAt)),
    db.select({ id: crmOrgMembers.id, userId: crmOrgMembers.userId, role: crmOrgMembers.role, status: crmOrgMembers.status, name: users.name, email: users.email })
      .from(crmOrgMembers).leftJoin(users, eq(crmOrgMembers.userId, users.id))
      .where(eq(crmOrgMembers.organizationId, actor.organization.id)).orderBy(asc(crmOrgMembers.id)),
  ]);
  return { organization: actor.organization, membership: actor.membership, members, contacts, deals, tasks, activities, followUps };
}

export async function getCRMActionSignals(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const [contacts, deals, tasks] = await Promise.all([
    db.select().from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id)).orderBy(desc(crmContacts.updatedAt)),
    db.select().from(crmDeals).where(eq(crmDeals.organizationId, actor.organization.id)).orderBy(desc(crmDeals.updatedAt)),
    db.select().from(crmTasks).where(eq(crmTasks.organizationId, actor.organization.id)).orderBy(desc(crmTasks.updatedAt)),
  ]);
  const now = Date.now();
  const dealsByContact = new Map<number, typeof deals>();
  const tasksByContact = new Map<number, typeof tasks>();
  deals.forEach((deal) => { if (deal.contactId) dealsByContact.set(deal.contactId, [...(dealsByContact.get(deal.contactId) ?? []), deal]); });
  tasks.forEach((task) => tasksByContact.set(task.contactId, [...(tasksByContact.get(task.contactId) ?? []), task]));
  const scored = contacts.map((contact) => {
    const contactDeals = dealsByContact.get(contact.id) ?? [];
    const contactTasks = tasksByContact.get(contact.id) ?? [];
    const reasons: string[] = [];
    let score = 30;
    const activeDeal = contactDeals.find((deal) => !["Won", "Lost"].includes(deal.stage));
    if (activeDeal?.stage === "Proposal Sent") { score += 32; reasons.push("Proposal is awaiting a decision"); }
    else if (activeDeal?.stage === "Qualified") { score += 24; reasons.push("Qualified opportunity is ready for a next step"); }
    else if (activeDeal?.stage === "Contacted") { score += 14; reasons.push("Lead has already been contacted"); }
    else if (activeDeal?.stage === "New Lead") { score += 8; reasons.push("New lead is in the pipeline"); }
    const overdue = contactTasks.filter((task) => task.status === "overdue");
    if (overdue.length) { score += 12; reasons.push(`${overdue.length} overdue follow-up${overdue.length === 1 ? "" : "s"}`); }
    const updatedDaysAgo = Math.floor((now - contact.updatedAt.getTime()) / 86_400_000);
    if (updatedDaysAgo <= 3) score += 10;
    if (updatedDaysAgo >= 14) reasons.push(`No CRM update for ${updatedDaysAgo} days`);
    const atRisk = Boolean(overdue.length || (activeDeal && updatedDaysAgo >= 14) || activeDeal?.stage === "Proposal Sent" && updatedDaysAgo >= 7);
    const nextAction = overdue[0]?.title || activeDeal?.nextAction || contact.nextAction;
    return { contactId: contact.id, contactName: contact.name, company: contact.company, score: Math.max(0, Math.min(100, score)), atRisk, nextAction, reasons, stage: activeDeal?.stage ?? null, updatedDaysAgo };
  }).sort((a, b) => b.score - a.score);
  const atRisk = scored.filter((item) => item.atRisk).sort((a, b) => b.updatedDaysAgo - a.updatedDaysAgo).slice(0, 8);
  const averageLeadScore = scored.length ? Math.round(scored.reduce((sum, item) => sum + item.score, 0) / scored.length) : 0;
  return { averageLeadScore, prioritizedContacts: scored.length, nextBestActions: scored.slice(0, 5), atRisk, methodology: "Score uses current deal stage, overdue tasks, and recency of CRM updates. It is a transparent prioritization signal, not a prediction." };
}

export async function createCRMContact(userId: number, data: CRMContactInput) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const result = await db.insert(crmContacts).values({ userId, organizationId: actor.organization.id, ownerUserId: userId, name: data.name, initials: contactInitials(data.name), role: data.role, company: data.company, email: data.email, phone: data.phone || null, tags: JSON.stringify(data.tags), lastActivity: "Contact created just now", nextAction: data.nextAction, summary: data.summary });
  const id = Number(result[0].insertId);
  await addActivity(actor, { contactId: id, eventType: "contact_created", title: "Contact created", detail: `${data.name} was added to ${data.company}.` });
  await writeAuditLog(actor, { action: "contact.create", entityType: "contact", entityId: id, outcome: "succeeded", detail: `${data.name} was created.` });
  await dispatchAutomationRules(actor, "new_contact", { contactId: id, name: data.name, company: data.company, email: data.email, tags: data.tags });
  return { id };
}

export async function updateCRMContact(userId: number, id: number, data: Partial<CRMContactInput>) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const current = await db.select().from(crmContacts).where(and(eq(crmContacts.id, id), eq(crmContacts.organizationId, actor.organization.id))).limit(1);
  if (!current.length) throw new Error("Contact not found");
  const { tags, phone, ...fields } = data;
  await db.update(crmContacts).set({ ...fields, ...(data.name ? { initials: contactInitials(data.name) } : {}), ...(tags ? { tags: JSON.stringify(tags) } : {}), ...(phone !== undefined ? { phone: phone || null } : {}), lastActivity: "Contact updated just now" }).where(and(eq(crmContacts.id, id), eq(crmContacts.organizationId, actor.organization.id)));
  await addActivity(actor, { contactId: id, eventType: "contact_updated", title: "Contact updated", detail: `${data.name ?? current[0].name} details were updated.` });
  await writeAuditLog(actor, { action: "contact.update", entityType: "contact", entityId: id, outcome: "succeeded", detail: `${data.name ?? current[0].name} was updated.` });
  return { success: true };
}

export async function createCRMDeal(userId: number, data: { contactId?: number; name: string; company: string; value: number; owner: string; stage: DealStage; nextAction: string }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  if (data.contactId) {
    const contact = await db.select({ id: crmContacts.id }).from(crmContacts).where(and(eq(crmContacts.id, data.contactId), eq(crmContacts.organizationId, actor.organization.id))).limit(1);
    if (!contact.length) throw new Error("Contact not found");
  }
  const result = await db.insert(crmDeals).values({ userId, organizationId: actor.organization.id, ownerUserId: userId, ...data });
  const id = Number(result[0].insertId);
  await addActivity(actor, { contactId: data.contactId, dealId: id, eventType: "deal_created", title: "Deal created", detail: `${data.name} was added to ${data.stage}.` });
  await writeAuditLog(actor, { action: "deal.create", entityType: "deal", entityId: id, outcome: "succeeded", detail: `${data.name} was created in ${data.stage}.` });
  return { id };
}

export async function updateCRMDeal(userId: number, id: number, data: Partial<{ name: string; company: string; value: number; owner: string; stage: DealStage; nextAction: string }>) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const current = await db.select().from(crmDeals).where(and(eq(crmDeals.id, id), eq(crmDeals.organizationId, actor.organization.id))).limit(1);
  if (!current.length) throw new Error("Deal not found");
  await db.update(crmDeals).set(data).where(and(eq(crmDeals.id, id), eq(crmDeals.organizationId, actor.organization.id)));
  const stageChanged = data.stage && data.stage !== current[0].stage;
  await addActivity(actor, { contactId: current[0].contactId, dealId: id, eventType: stageChanged ? "stage_changed" : "deal_updated", title: stageChanged ? "Deal stage changed" : "Deal updated", detail: stageChanged ? `${current[0].name} moved from ${current[0].stage} to ${data.stage}.` : `${current[0].name} details were updated.` });
  await writeAuditLog(actor, { action: stageChanged ? "deal.stage_change" : "deal.update", entityType: "deal", entityId: id, outcome: "succeeded", detail: stageChanged ? `${current[0].name} moved from ${current[0].stage} to ${data.stage}.` : `${current[0].name} was updated.` });
  if (stageChanged) await dispatchAutomationRules(actor, "deal_stage_change", { dealId: id, contactId: current[0].contactId, name: current[0].name, company: current[0].company, fromStage: current[0].stage, stage: data.stage });
  return { success: true };
}

export async function completeCRMTask(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const task = await db.select().from(crmTasks).where(and(eq(crmTasks.id, id), eq(crmTasks.organizationId, actor.organization.id))).limit(1);
  if (!task.length) throw new Error("Task not found");
  await db.update(crmTasks).set({ status: "complete", dueLabel: "Completed just now" }).where(and(eq(crmTasks.id, id), eq(crmTasks.organizationId, actor.organization.id)));
  await addActivity(actor, { contactId: task[0].contactId, dealId: task[0].dealId, taskId: id, eventType: "task_completed", title: "Task completed", detail: task[0].title });
  await writeAuditLog(actor, { action: "task.complete", entityType: "task", entityId: id, outcome: "succeeded", detail: `${task[0].title} was completed.` });
  return { success: true };
}

export async function createCRMFollowUp(userId: number, data: { contactId: number; dealId?: number; channel: "gmail" | "whatsapp"; recipient: string; subject?: string; message: string }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const contact = await db.select({ id: crmContacts.id }).from(crmContacts).where(and(eq(crmContacts.id, data.contactId), eq(crmContacts.organizationId, actor.organization.id))).limit(1);
  if (!contact.length) throw new Error("Contact not found");
  const result = await db.insert(crmFollowUps).values({ userId, organizationId: actor.organization.id, createdByUserId: userId, ...data });
  const id = Number(result[0].insertId);
  await addActivity(actor, { contactId: data.contactId, dealId: data.dealId, followUpId: id, eventType: "follow_up_created", title: "Follow-up queued for review", detail: `A ${data.channel === "gmail" ? "Gmail" : "WhatsApp"} draft is awaiting approval.` });
  await writeAuditLog(actor, { action: "follow_up.queue", entityType: "follow_up", entityId: id, outcome: "queued", detail: `A ${data.channel} follow-up draft was created and requires human review.` });
  return { id };
}

export async function setCRMFollowUpStatus(userId: number, id: number, status: "approved" | "rejected", message?: string) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const followUp = await db.select().from(crmFollowUps).where(and(eq(crmFollowUps.id, id), eq(crmFollowUps.organizationId, actor.organization.id))).limit(1);
  if (!followUp.length) throw new Error("Follow-up not found");
  await db.update(crmFollowUps).set({ status, ...(message ? { message } : {}), ...(status === "approved" ? { approvedByUserId: userId } : {}) }).where(and(eq(crmFollowUps.id, id), eq(crmFollowUps.organizationId, actor.organization.id)));
  await addActivity(actor, { contactId: followUp[0].contactId, dealId: followUp[0].dealId, followUpId: id, eventType: `follow_up_${status}`, title: `Follow-up ${status}`, detail: status === "approved" ? "The draft is approved and waits for a configured delivery provider." : "The draft was rejected and will not be delivered." });
  await writeAuditLog(actor, { action: `follow_up.${status}`, entityType: "follow_up", entityId: id, outcome: "succeeded", detail: `The ${followUp[0].channel} follow-up was ${status}.` });
  return { success: true };
}

export async function getCRMOrganization(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const [members, invitations] = await Promise.all([
    db.select({ id: crmOrgMembers.id, userId: crmOrgMembers.userId, role: crmOrgMembers.role, status: crmOrgMembers.status, name: users.name, email: users.email, joinedAt: crmOrgMembers.joinedAt })
      .from(crmOrgMembers).leftJoin(users, eq(crmOrgMembers.userId, users.id)).where(eq(crmOrgMembers.organizationId, actor.organization.id)).orderBy(asc(crmOrgMembers.id)),
    roleRank[actor.membership.role as CRMRole] >= roleRank.admin
      ? db.select().from(crmOrgInvitations).where(eq(crmOrgInvitations.organizationId, actor.organization.id)).orderBy(desc(crmOrgInvitations.createdAt))
      : Promise.resolve([]),
  ]);
  return { organization: actor.organization, membership: actor.membership, members, invitations };
}

export async function inviteCRMMember(userId: number, data: { email: string; role: "admin" | "member" | "viewer" }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const email = data.email.trim().toLowerCase();
  const duplicate = await db.select({ id: crmOrgInvitations.id }).from(crmOrgInvitations).where(and(eq(crmOrgInvitations.organizationId, actor.organization.id), eq(crmOrgInvitations.email, email), eq(crmOrgInvitations.status, "pending"))).limit(1);
  if (duplicate.length) throw new Error("A pending invitation already exists for this email");
  const token = `${crypto.randomUUID().replace(/-/g, "")}${crypto.randomUUID().replace(/-/g, "")}`;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const result = await db.insert(crmOrgInvitations).values({ organizationId: actor.organization.id, email, role: data.role, token, invitedByUserId: userId, expiresAt });
  const id = Number(result[0].insertId);
  await writeAuditLog(actor, { action: "member.invite", entityType: "invitation", entityId: id, outcome: "queued", detail: `${email} was invited as a ${data.role}.`, metadata: { email, role: data.role } });
  return { id, expiresAt, invitationToken: token, invitationPath: `/team/accept?token=${encodeURIComponent(token)}` };
}

export async function updateCRMMemberRole(userId: number, memberId: number, role: "admin" | "member" | "viewer") {
  const actor = await requireCRMAccess(userId, "owner");
  const db = await requireDb();
  const member = await db.select().from(crmOrgMembers).where(and(eq(crmOrgMembers.id, memberId), eq(crmOrgMembers.organizationId, actor.organization.id))).limit(1);
  if (!member.length) throw new Error("Member not found");
  if (member[0].role === "owner") throw new Error("The workspace owner role cannot be changed here");
  await db.update(crmOrgMembers).set({ role }).where(eq(crmOrgMembers.id, memberId));
  await writeAuditLog(actor, { action: "member.role_update", entityType: "member", entityId: memberId, outcome: "succeeded", detail: `Member ${member[0].userId} is now a ${role}.` });
  return { success: true };
}

export async function acceptCRMInvitation(userId: number, token: string) {
  const db = await requireDb();
  const user = (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0];
  if (!user?.email) throw new Error("A verified email address is required to accept an invitation");
  const invite = (await db.select().from(crmOrgInvitations).where(eq(crmOrgInvitations.token, token)).limit(1))[0];
  if (!invite || invite.status !== "pending") throw new Error("Invitation is not available");
  if (invite.expiresAt.getTime() < Date.now()) {
    await db.update(crmOrgInvitations).set({ status: "expired" }).where(eq(crmOrgInvitations.id, invite.id));
    throw new Error("Invitation has expired");
  }
  if (invite.email.toLowerCase() !== user.email.toLowerCase()) throw new Error("This invitation was issued for a different email address");
  await db.insert(crmOrgMembers).values({ organizationId: invite.organizationId, userId, role: invite.role, status: "active", invitedByUserId: invite.invitedByUserId, joinedAt: new Date() }).onDuplicateKeyUpdate({ set: { role: invite.role, status: "active", joinedAt: new Date() } });
  await db.update(crmOrgInvitations).set({ status: "accepted", acceptedByUserId: userId }).where(eq(crmOrgInvitations.id, invite.id));
  const actor = await ensureCRMOrganization(userId);
  await writeAuditLog(actor, { action: "invitation.accept", entityType: "invitation", entityId: invite.id, outcome: "succeeded", detail: `${user.email} joined the organization.` });
  return { success: true, organizationId: invite.organizationId };
}

export async function getCRMAuditLog(userId: number, limit = 80) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  return db.select().from(crmAuditLogs).where(eq(crmAuditLogs.organizationId, actor.organization.id)).orderBy(desc(crmAuditLogs.createdAt)).limit(Math.min(Math.max(limit, 1), 200));
}

export async function getCRMAutomationWorkspace(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const [rules, runs, jobs, deadLetters] = await Promise.all([
    db.select().from(crmAutomationRules).where(eq(crmAutomationRules.organizationId, actor.organization.id)).orderBy(desc(crmAutomationRules.updatedAt)),
    db.select().from(crmAutomationRuns).where(eq(crmAutomationRuns.organizationId, actor.organization.id)).orderBy(desc(crmAutomationRuns.createdAt)).limit(80),
    db.select().from(crmJobQueue).where(eq(crmJobQueue.organizationId, actor.organization.id)).orderBy(desc(crmJobQueue.createdAt)).limit(80),
    db.select().from(crmDeadLetterQueue).where(eq(crmDeadLetterQueue.organizationId, actor.organization.id)).orderBy(desc(crmDeadLetterQueue.createdAt)).limit(80),
  ]);
  return { organization: actor.organization, membership: actor.membership, rules, runs, jobs, deadLetters };
}

function parseAutomationJSON<T>(value: string, fallback: T): T {
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

function actionNeedsApproval(action: AutomationAction, ruleRequiresApproval: boolean) {
  if (action.policy === "automatic" || action.policy === "excluded") return false;
  if (action.policy === "approval") return true;
  return ruleRequiresApproval || action.requiresApproval === true || action.type === "send_follow_up" || action.type === "call_webhook";
}

async function dispatchAutomationRules(actor: CRMActor, triggerType: AutomationTrigger, snapshot: Record<string, unknown>, explicitRuleId?: number, skipConditions = false) {
  const db = await requireDb();
  const candidates = explicitRuleId
    ? await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.organizationId, actor.organization.id), eq(crmAutomationRules.id, explicitRuleId)))
    : await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.organizationId, actor.organization.id), eq(crmAutomationRules.triggerType, triggerType), eq(crmAutomationRules.status, "active")));
  const results: Array<{ ruleId: number; runId: number; queuedJobs: number }> = [];
  for (const rule of candidates) {
    const conditions = parseAutomationJSON<AutomationCondition[]>(rule.conditions, []);
    const actions = parseAutomationJSON<AutomationAction[]>(rule.actions, []).filter((action) => action.policy !== "excluded");
    if (!actions.length || (!skipConditions && !matchesAutomationConditions(conditions, snapshot))) continue;
    const needsApproval = actions.some((action) => actionNeedsApproval(action, rule.requiresApproval));
    const runResult = await db.insert(crmAutomationRuns).values({ organizationId: actor.organization.id, ruleId: rule.id, initiatedByUserId: actor.userId, status: needsApproval ? "needs_approval" : "queued", triggerEvent: triggerType, inputSnapshot: JSON.stringify(snapshot), startedAt: new Date() });
    const runId = Number(runResult[0].insertId);
    for (const action of actions) await enqueueCRMJob({ organizationId: actor.organization.id, ruleId: rule.id, runId, actionType: action.type, payload: { action, snapshot, initiatedByUserId: actor.userId, ruleName: rule.name }, requiresApproval: actionNeedsApproval(action, rule.requiresApproval) });
    await db.update(crmAutomationRules).set({ lastRunAt: new Date() }).where(eq(crmAutomationRules.id, rule.id));
    await writeAuditLog(actor, { action: "automation.run.queue", entityType: "automation_rule", entityId: rule.id, outcome: needsApproval ? "queued" : "succeeded", detail: `${rule.name} matched a ${triggerType} event and queued ${actions.length} action${actions.length === 1 ? "" : "s"}.`, metadata: { runId, triggerType, needsApproval } });
    results.push({ ruleId: rule.id, runId, queuedJobs: actions.length });
  }
  return results;
}

export async function createCRMAutomationRule(userId: number, input: AutomationRuleInput) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const scheduleCron = input.triggerType === "schedule" ? input.scheduleCron ?? "0 * * * *" : null;
  const nextRunAt = input.status === "active" && scheduleCron ? getNextAutomationSchedule(scheduleCron) : null;
  const actions = input.actions.filter((action) => action.policy !== "excluded");
  const result = await db.insert(crmAutomationRules).values({ organizationId: actor.organization.id, createdByUserId: userId, updatedByUserId: userId, name: input.name, description: input.description?.trim() || null, status: input.status ?? "draft", triggerType: input.triggerType, conditions: JSON.stringify(input.conditions), actions: JSON.stringify(actions), requiresApproval: input.requiresApproval, scheduleCron, nextRunAt });
  const id = Number(result[0].insertId);
  if (scheduleCron) await db.insert(crmAutomationJobs).values({ organizationId: actor.organization.id, ruleId: id, jobKind: "schedule", cronExpression: scheduleCron, enabled: input.status === "active", nextExecutionAt: nextRunAt });
  await writeAuditLog(actor, { action: "automation.rule_create", entityType: "automation_rule", entityId: id, outcome: "succeeded", detail: `${input.name} was created as a ${input.status ?? "draft"} rule.`, metadata: { triggerType: input.triggerType, requiresApproval: input.requiresApproval } });
  return { id };
}

export async function updateCRMAutomationRule(userId: number, id: number, input: Partial<AutomationRuleInput>) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const current = (await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.id, id), eq(crmAutomationRules.organizationId, actor.organization.id))).limit(1))[0];
  if (!current) throw new Error("Automation rule not found");
  const triggerType = input.triggerType ?? current.triggerType;
  const scheduleCron = triggerType === "schedule" ? input.scheduleCron ?? current.scheduleCron ?? "0 * * * *" : null;
  const status = input.status ?? current.status;
  const nextRunAt = status === "active" && scheduleCron ? getNextAutomationSchedule(scheduleCron) : null;
  await db.update(crmAutomationRules).set({ ...(input.name ? { name: input.name } : {}), ...(input.description !== undefined ? { description: input.description?.trim() || null } : {}), ...(input.status ? { status: input.status } : {}), ...(input.triggerType ? { triggerType: input.triggerType } : {}), ...(input.conditions ? { conditions: JSON.stringify(input.conditions) } : {}), ...(input.actions ? { actions: JSON.stringify(input.actions.filter((action) => action.policy !== "excluded")) } : {}), ...(input.requiresApproval !== undefined ? { requiresApproval: input.requiresApproval } : {}), scheduleCron, nextRunAt, updatedByUserId: userId }).where(eq(crmAutomationRules.id, id));
  const scheduledRecord = (await db.select().from(crmAutomationJobs).where(and(eq(crmAutomationJobs.organizationId, actor.organization.id), eq(crmAutomationJobs.ruleId, id))).limit(1))[0];
  if (scheduleCron && scheduledRecord) await db.update(crmAutomationJobs).set({ cronExpression: scheduleCron, enabled: status === "active", nextExecutionAt: nextRunAt }).where(eq(crmAutomationJobs.id, scheduledRecord.id));
  else if (scheduleCron) await db.insert(crmAutomationJobs).values({ organizationId: actor.organization.id, ruleId: id, jobKind: "schedule", cronExpression: scheduleCron, enabled: status === "active", nextExecutionAt: nextRunAt });
  await writeAuditLog(actor, { action: "automation.rule_update", entityType: "automation_rule", entityId: id, outcome: "succeeded", detail: `${current.name} was updated.`, metadata: { status, triggerType } });
  return { success: true };
}

export async function runCRMAutomationRule(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const rule = (await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.id, id), eq(crmAutomationRules.organizationId, actor.organization.id))).limit(1))[0];
  if (!rule) throw new Error("Automation rule not found");
  const runs = await dispatchAutomationRules(actor, rule.triggerType, { source: "manual_test", ruleId: id, executedAt: new Date().toISOString() }, id, true);
  if (!runs.length) throw new Error("This rule did not queue a run. Check its actions and conditions.");
  return runs[0];
}

export async function previewCRMAutomationRule(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const rule = (await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.id, id), eq(crmAutomationRules.organizationId, actor.organization.id))).limit(1))[0];
  if (!rule) throw new Error("Automation rule not found");
  const conditions = parseAutomationJSON<AutomationCondition[]>(rule.conditions, []);
  const actions = parseAutomationJSON<AutomationAction[]>(rule.actions, []).filter((action) => action.policy !== "excluded");
  if (!actions.length) throw new Error("Add at least one included action before testing this workflow");
  const inputSnapshot = { source: "test_mode", ruleId: rule.id, previewedAt: new Date().toISOString() };
  const previewActions = actions.map((action) => {
    const requiresApproval = actionNeedsApproval(action, rule.requiresApproval);
    return {
      type: action.type,
      label: action.label ?? action.type.replace(/_/g, " "),
      policy: action.policy ?? (requiresApproval ? "approval" : "automatic"),
      requiresApproval,
      outcome: requiresApproval ? "would_wait_for_approval" : "would_run_automatically",
    };
  });
  await writeAuditLog(actor, { action: "automation.rule_preview", entityType: "automation_rule", entityId: rule.id, outcome: "succeeded", detail: `${rule.name} was tested in safe preview mode. No jobs or external actions were created.`, metadata: { actionCount: previewActions.length } });
  return { ruleId: rule.id, name: rule.name, status: rule.status, triggerType: rule.triggerType, conditions, inputSnapshot, actions: previewActions, noJobsCreated: true };
}

export async function approveCRMJob(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const job = (await db.select().from(crmJobQueue).where(and(eq(crmJobQueue.id, id), eq(crmJobQueue.organizationId, actor.organization.id))).limit(1))[0];
  if (!job || job.status !== "awaiting_approval") throw new Error("This action is not awaiting approval");
  await db.update(crmJobQueue).set({ status: "queued", approvedByUserId: userId, approvedAt: new Date(), availableAt: new Date() }).where(eq(crmJobQueue.id, id));
  if (job.runId) await db.update(crmAutomationRuns).set({ status: "queued" }).where(eq(crmAutomationRuns.id, job.runId));
  await writeAuditLog(actor, { action: "automation.job_approve", entityType: "automation_job", entityId: id, outcome: "succeeded", detail: `${job.actionType} was approved for processing.`, metadata: { runId: job.runId } });
  return { success: true };
}

export async function resolveCRMDeadLetter(userId: number, id: number, resolution: "retry" | "discard") {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const item = (await db.select().from(crmDeadLetterQueue).where(and(eq(crmDeadLetterQueue.id, id), eq(crmDeadLetterQueue.organizationId, actor.organization.id))).limit(1))[0];
  if (!item || item.status !== "open") throw new Error("This dead-letter item is not available");
  const job = (await db.select().from(crmJobQueue).where(and(eq(crmJobQueue.id, item.jobId), eq(crmJobQueue.organizationId, actor.organization.id))).limit(1))[0];
  if (!job) throw new Error("The original job was not found");
  if (resolution === "retry") await db.update(crmJobQueue).set({ status: job.requiresApproval ? "awaiting_approval" : "queued", attempts: 0, availableAt: new Date(), lastError: null, completedAt: null }).where(eq(crmJobQueue.id, job.id));
  else await db.update(crmJobQueue).set({ status: "cancelled", completedAt: new Date() }).where(eq(crmJobQueue.id, job.id));
  if (resolution === "retry" && job.actionType === "social_publish") {
    const payload = parseAutomationJSON<{ postId?: number }>(job.payload, {});
    if (payload.postId) await db.update(crmSocialPosts).set({ status: "approved", failureDetail: null }).where(and(eq(crmSocialPosts.id, payload.postId), eq(crmSocialPosts.organizationId, actor.organization.id)));
  }
  await db.update(crmDeadLetterQueue).set({ status: resolution === "retry" ? "requeued" : "discarded", resolvedByUserId: userId, resolvedAt: new Date() }).where(eq(crmDeadLetterQueue.id, id));
  await writeAuditLog(actor, { action: `automation.dead_letter_${resolution}`, entityType: "dead_letter", entityId: id, outcome: "succeeded", detail: `Dead-letter job ${job.id} was ${resolution === "retry" ? "requeued" : "discarded"}.` });
  return { success: true };
}

export async function enqueueCRMJob(input: { organizationId: number; actionType: string; payload: unknown; ruleId?: number; runId?: number; requiresApproval?: boolean; maxAttempts?: number }) {
  const db = await requireDb();
  const result = await db.insert(crmJobQueue).values({
    organizationId: input.organizationId,
    ruleId: input.ruleId ?? null,
    runId: input.runId ?? null,
    actionType: input.actionType,
    payload: JSON.stringify(input.payload),
    status: input.requiresApproval ? "awaiting_approval" : "queued",
    requiresApproval: input.requiresApproval ?? false,
    maxAttempts: input.maxAttempts ?? 3,
  });
  return { id: Number(result[0].insertId) };
}

async function moveJobToRetryOrDeadLetter(job: typeof crmJobQueue.$inferSelect, reason: string) {
  const db = await requireDb();
  const nextAttempt = job.attempts + 1;
  if (nextAttempt >= job.maxAttempts) {
    await db.update(crmJobQueue).set({ status: "dead_letter", attempts: nextAttempt, lastError: reason, completedAt: new Date(), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
    await db.insert(crmDeadLetterQueue).values({ organizationId: job.organizationId, jobId: job.id, reason, payload: job.payload }).onDuplicateKeyUpdate({ set: { reason, payload: job.payload, status: "open", resolvedByUserId: null, resolvedAt: null } });
    return "dead_letter" as const;
  }
  const delayMinutes = Math.min(60, 2 ** Math.max(0, nextAttempt - 1));
  await db.update(crmJobQueue).set({ status: "retry_wait", attempts: nextAttempt, lastError: reason, availableAt: new Date(Date.now() + delayMinutes * 60_000), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
  return "retry_wait" as const;
}

/**
 * Processes only deterministic internal actions for now. External action types deliberately retry
 * rather than sending, preserving the approval-first and credential-safe delivery boundary.
 */
export async function processCRMJobQueue(limit = 12) {
  const db = await getDb();
  if (!db) return { processed: 0, completed: 0, retried: 0, deadLettered: 0 };
  const now = new Date();
  const candidates = await db.select().from(crmJobQueue).where(and(or(eq(crmJobQueue.status, "queued"), eq(crmJobQueue.status, "retry_wait")), lte(crmJobQueue.availableAt, now))).orderBy(asc(crmJobQueue.availableAt)).limit(limit);
  let completed = 0;
  let retried = 0;
  let deadLettered = 0;
  for (const job of candidates) {
    await db.update(crmJobQueue).set({ status: "processing", lockedAt: now, leaseId: crypto.randomUUID() }).where(and(eq(crmJobQueue.id, job.id), or(eq(crmJobQueue.status, "queued"), eq(crmJobQueue.status, "retry_wait"))));
    const payload = parseAutomationJSON<{ action?: AutomationAction; snapshot?: Record<string, unknown>; initiatedByUserId?: number; ruleName?: string; postId?: number }>(job.payload, {});
    if (job.actionType === "record_audit" || job.actionType === "internal_audit") {
      await db.insert(crmAuditLogs).values({ organizationId: job.organizationId, actorUserId: null, actorType: "system", entityType: "automation_job", entityId: String(job.id), action: "automation.action_complete", outcome: "succeeded", detail: `${payload.ruleName ?? "Automation rule"} completed an internal audit action.` });
      await db.update(crmJobQueue).set({ status: "completed", completedAt: new Date(), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
      completed += 1;
      continue;
    }
    if (job.actionType === "create_task" && payload.snapshot?.contactId && payload.initiatedByUserId) {
      const contactId = Number(payload.snapshot.contactId);
      const contact = (await db.select().from(crmContacts).where(and(eq(crmContacts.id, contactId), eq(crmContacts.organizationId, job.organizationId))).limit(1))[0];
      if (contact) {
        const title = payload.action?.label?.trim() || "Automation follow-up task";
        const result = await db.insert(crmTasks).values({ userId: payload.initiatedByUserId, organizationId: job.organizationId, ownerUserId: payload.initiatedByUserId, contactId, title, owner: "Automation", dueLabel: "Created by automation", status: "upcoming" });
        const taskId = Number(result[0].insertId);
        await db.insert(crmActivities).values({ userId: payload.initiatedByUserId, organizationId: job.organizationId, actorUserId: payload.initiatedByUserId, contactId, taskId, eventType: "automation_task_created", title: "Automation task created", detail: title });
        await db.update(crmJobQueue).set({ status: "completed", completedAt: new Date(), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
        completed += 1;
        continue;
      }
    }
    if (job.actionType === "social_publish" && payload.postId) {
      const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, payload.postId), eq(crmSocialPosts.organizationId, job.organizationId))).limit(1))[0];
      if (post) {
        const platforms = parseSocialList(post.platforms) as SocialPlatform[];
        const connectedAccounts = await db.select().from(crmSocialAccounts).where(and(eq(crmSocialAccounts.organizationId, job.organizationId), eq(crmSocialAccounts.status, "connected")));
        const accounts = connectedAccounts.filter((account) => account.connectorInstallationId !== null);
        const readiness = evaluateSocialDeliveryReadiness({ requestedPlatforms: platforms, livePublishingPlatforms: accounts.map((account) => account.platform), providerAdapterEnabled: false });
        if (!readiness.allowed && readiness.reason === "provider_adapter_unavailable") {
          const detail = "Verified account readiness was confirmed, but this deployment has no configured provider dispatch adapter. The post remains queued for a server-side dispatcher; no external post was sent.";
          await db.update(crmSocialPosts).set({ status: "queued_for_dispatch", failureDetail: null, approvalNote: post.approvalNote ?? detail }).where(eq(crmSocialPosts.id, post.id));
          await db.update(crmJobQueue).set({ status: "completed", completedAt: new Date(), lockedAt: null, leaseId: null }).where(eq(crmJobQueue.id, job.id));
          await db.insert(crmAuditLogs).values({ organizationId: job.organizationId, actorUserId: null, actorType: "system", entityType: "social_post", entityId: String(post.id), action: "social.post_queued_for_dispatch", outcome: "queued", detail, metadata: JSON.stringify({ platforms, adapter: "not_configured" }) });
          completed += 1;
          continue;
        }
        const reason = !readiness.allowed && readiness.reason === "account_missing"
          ? `No server-authorized account connection is available for ${readiness.missingPlatforms.map((platform) => SOCIAL_PLATFORM_LABELS[platform as SocialPlatform]).join(", ")}.`
          : "The provider dispatch adapter is not yet authorized in this environment; no external post was sent.";
        const outcome = await moveJobToRetryOrDeadLetter(job, reason);
        if (outcome === "dead_letter") {
          await db.update(crmSocialPosts).set({ status: "failed", failureDetail: reason }).where(eq(crmSocialPosts.id, post.id));
          await db.insert(crmAuditLogs).values({ organizationId: job.organizationId, actorUserId: null, actorType: "system", entityType: "social_post", entityId: String(post.id), action: "social.publish_dead_lettered", outcome: "failed", detail: `Approved social post “${post.title}” was moved to the dead-letter queue. ${reason}` });
          deadLettered += 1;
        } else {
          await db.update(crmSocialPosts).set({ failureDetail: reason }).where(eq(crmSocialPosts.id, post.id));
          retried += 1;
        }
        continue;
      }
    }
    const outcome = await moveJobToRetryOrDeadLetter(job, `Action type ${job.actionType} has no enabled dispatcher yet.`);
    if (outcome === "dead_letter") deadLettered += 1;
    else retried += 1;
  }
  return { processed: candidates.length, completed, retried, deadLettered };
}

export async function processDueCRMAutomationSchedules(limit = 12) {
  const db = await getDb();
  if (!db) return { scheduled: 0 };
  const now = new Date();
  const rules = await db.select().from(crmAutomationRules).where(and(eq(crmAutomationRules.status, "active"), eq(crmAutomationRules.triggerType, "schedule"), or(isNull(crmAutomationRules.nextRunAt), lte(crmAutomationRules.nextRunAt, now)))).limit(limit);
  let scheduled = 0;
  for (const rule of rules) {
    const actions = parseAutomationJSON<AutomationAction[]>(rule.actions, []);
    if (!actions.length) continue;
    const needsApproval = actions.some((action) => actionNeedsApproval(action, rule.requiresApproval));
    const runResult = await db.insert(crmAutomationRuns).values({ organizationId: rule.organizationId, ruleId: rule.id, initiatedByUserId: rule.createdByUserId, status: needsApproval ? "needs_approval" : "queued", triggerEvent: "schedule", inputSnapshot: JSON.stringify({ source: "schedule", executedAt: now.toISOString() }), startedAt: now });
    const runId = Number(runResult[0].insertId);
    for (const action of actions) await enqueueCRMJob({ organizationId: rule.organizationId, ruleId: rule.id, runId, actionType: action.type, payload: { action, snapshot: { source: "schedule" }, initiatedByUserId: rule.createdByUserId, ruleName: rule.name }, requiresApproval: actionNeedsApproval(action, rule.requiresApproval) });
    const nextRunAt = getNextAutomationSchedule(rule.scheduleCron ?? undefined, now);
    await db.update(crmAutomationRules).set({ lastRunAt: now, nextRunAt }).where(eq(crmAutomationRules.id, rule.id));
    await db.update(crmAutomationJobs).set({ lastExecutedAt: now, nextExecutionAt: nextRunAt }).where(and(eq(crmAutomationJobs.ruleId, rule.id), eq(crmAutomationJobs.enabled, true)));
    scheduled += 1;
  }
  return { scheduled };
}

/** Moves due approved content into the durable queue without calling any external provider. */
export async function processDueSocialPostSchedules(limit = 12) {
  const db = await getDb();
  if (!db) return { queued: 0 };
  const now = new Date();
  const duePosts = await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.status, "scheduled"), lte(crmSocialPosts.scheduledAt, now))).orderBy(asc(crmSocialPosts.scheduledAt)).limit(limit);
  let queued = 0;
  for (const post of duePosts) {
    await db.update(crmSocialPosts).set({ status: "approved" }).where(and(eq(crmSocialPosts.id, post.id), eq(crmSocialPosts.status, "scheduled")));
    await enqueueCRMJob({ organizationId: post.organizationId, actionType: "social_publish", payload: { postId: post.id, title: post.title, platforms: parseSocialList(post.platforms) }, maxAttempts: 3 });
    await db.insert(crmAuditLogs).values({ organizationId: post.organizationId, actorUserId: null, actorType: "system", entityType: "social_post", entityId: String(post.id), action: "social.post_due_queued", outcome: "queued", detail: `Approved social post “${post.title}” reached its scheduled time and entered the supervised delivery queue.` });
    queued += 1;
  }
  return { queued };
}

export async function getScheduledAutomationJobs(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  return db.select().from(crmAutomationJobs).where(eq(crmAutomationJobs.organizationId, actor.organization.id)).orderBy(desc(crmAutomationJobs.updatedAt));
}

export async function previewCRMContactImport(userId: number, csvText: string) {
  await requireCRMAccess(userId, "member");
  return buildContactImportPreview(csvText);
}

export async function commitCRMContactImport(userId: number, input: { fileName: string; csvText: string; ownerUserId?: number; appendTags: string[] }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const preview = buildContactImportPreview(input.csvText);
  const ownerUserId = input.ownerUserId ?? userId;
  const owner = await db.select({ id: crmOrgMembers.id }).from(crmOrgMembers).where(and(eq(crmOrgMembers.organizationId, actor.organization.id), eq(crmOrgMembers.userId, ownerUserId), eq(crmOrgMembers.status, "active"))).limit(1);
  if (!owner.length) throw new Error("Choose an active workspace member as the contact owner.");

  const batchResult = await db.insert(crmImportBatches).values({
    organizationId: actor.organization.id,
    createdByUserId: userId,
    fileName: input.fileName.slice(0, 255),
    status: "importing",
    mapping: JSON.stringify(preview.mapping),
    assignment: JSON.stringify({ ownerUserId, appendTags: input.appendTags }),
    totalRows: preview.totalRows,
    rejectedRows: preview.rejectedRows + (preview.truncated ? preview.totalRows - 1000 : 0),
  });
  const batchId = Number(batchResult[0].insertId);
  const existing = await db.select({ email: crmContacts.email }).from(crmContacts).where(eq(crmContacts.organizationId, actor.organization.id));
  const knownEmails = new Set(existing.map((contact) => contact.email.toLowerCase()));
  const additionalTags = input.appendTags.map((tag) => tag.trim()).filter(Boolean).slice(0, 12);
  const accepted = [] as ReturnType<typeof buildContactImportPreview>["rows"];
  const rejected = preview.rejectedRows + (preview.truncated ? preview.totalRows - 1000 : 0);
  let duplicateRows = 0;
  for (const row of preview.rows) {
    if (row.errors.length || knownEmails.has(row.email)) {
      if (!row.errors.length) duplicateRows += 1;
      continue;
    }
    knownEmails.add(row.email);
    accepted.push(row);
  }
  try {
    for (let index = 0; index < accepted.length; index += 200) {
      const chunk = accepted.slice(index, index + 200);
      await db.insert(crmContacts).values(chunk.map((row) => ({
        userId,
        organizationId: actor.organization.id,
        ownerUserId,
        name: row.name.slice(0, 160),
        initials: contactInitials(row.name),
        role: row.role.slice(0, 160),
        company: row.company.slice(0, 160),
        email: row.email.slice(0, 320),
        phone: row.phone?.slice(0, 48) ?? null,
        tags: JSON.stringify([...new Set([...row.tags, ...additionalTags])].slice(0, 12)),
        lastActivity: `Imported from ${input.fileName.slice(0, 180)}`,
        nextAction: row.nextAction.slice(0, 1000),
        summary: row.summary.slice(0, 3000),
      })));
    }
    await db.update(crmImportBatches).set({ status: "completed", importedRows: accepted.length, rejectedRows: rejected + duplicateRows, errors: duplicateRows ? `${duplicateRows} duplicate email row(s) were skipped.` : null }).where(eq(crmImportBatches.id, batchId));
    await addActivity(actor, { eventType: "contacts_imported", title: "Contacts imported", detail: `${accepted.length} contacts were imported from ${input.fileName}; ${rejected + duplicateRows} rows were skipped.` });
    await writeAuditLog(actor, { action: "contacts.import", entityType: "import_batch", entityId: batchId, outcome: "succeeded", detail: `${accepted.length} contacts were imported from ${input.fileName}.`, metadata: { rejectedRows: rejected + duplicateRows, ownerUserId } });
    return { batchId, importedRows: accepted.length, rejectedRows: rejected + duplicateRows };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unexpected import failure";
    await db.update(crmImportBatches).set({ status: "failed", errors: detail }).where(eq(crmImportBatches.id, batchId));
    await writeAuditLog(actor, { action: "contacts.import", entityType: "import_batch", entityId: batchId, outcome: "failed", detail });
    throw error;
  }
}

function resolveAnalyticsWindow(input: { range: "7d" | "30d" | "90d" | "custom"; startAt?: Date; endAt?: Date }) {
  const endAt = input.endAt ? new Date(input.endAt) : new Date();
  const startAt = input.range === "custom" && input.startAt ? new Date(input.startAt) : new Date(endAt.getTime() - ({ "7d": 6, "30d": 29, "90d": 89, custom: 29 }[input.range] * 86_400_000));
  startAt.setHours(0, 0, 0, 0);
  endAt.setHours(23, 59, 59, 999);
  if (startAt > endAt) throw new Error("The analytics start date must be before the end date.");
  if (endAt.getTime() - startAt.getTime() > 366 * 86_400_000) throw new Error("Choose an analytics range of one year or less.");
  return { startAt, endAt };
}

export async function getCRMAnalytics(userId: number, input: { range: "7d" | "30d" | "90d" | "custom"; startAt?: Date; endAt?: Date }) {
  const actor = await ensureCRMWorkspace(userId);
  const db = await requireDb();
  const { startAt, endAt } = resolveAnalyticsWindow(input);
  const [pipelineDeals, periodDeals, activities] = await Promise.all([
    db.select().from(crmDeals).where(eq(crmDeals.organizationId, actor.organization.id)),
    db.select().from(crmDeals).where(and(eq(crmDeals.organizationId, actor.organization.id), gte(crmDeals.updatedAt, startAt), lte(crmDeals.updatedAt, endAt))),
    db.select().from(crmActivities).where(and(eq(crmActivities.organizationId, actor.organization.id), gte(crmActivities.createdAt, startAt), lte(crmActivities.createdAt, endAt))).orderBy(asc(crmActivities.createdAt)),
  ]);
  const activityTypes = activities.reduce<Record<string, number>>((counts, activity) => ({ ...counts, [activity.eventType]: (counts[activity.eventType] ?? 0) + 1 }), {});
  const pipeline = getDealStageAnalytics(pipelineDeals);
  const period = getDealStageAnalytics(periodDeals);
  return {
    range: { startAt, endAt, preset: input.range },
    pipeline,
    period,
    activityVolume: getActivityVolumeByDay(activities, startAt, endAt),
    activityTypes,
    totalActivities: activities.length,
    totalPipelineValue: pipelineDeals.filter((deal) => deal.stage !== "Lost").reduce((total, deal) => total + deal.value, 0),
  };
}

export async function searchCRMActivities(userId: number, input: { contactId?: number; query?: string; eventTypes?: string[]; limit?: number }) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const activities = await db.select().from(crmActivities).where(and(eq(crmActivities.organizationId, actor.organization.id), ...(input.contactId ? [eq(crmActivities.contactId, input.contactId)] : []))).orderBy(desc(crmActivities.createdAt)).limit(400);
  const query = input.query?.trim().toLowerCase();
  const types = new Set(input.eventTypes?.filter(Boolean) ?? []);
  const filtered = activities.filter((activity) => {
    const matchesText = !query || `${activity.title} ${activity.detail} ${activity.eventType}`.toLowerCase().includes(query);
    const matchesType = types.size === 0 || types.has(activity.eventType);
    return matchesText && matchesType;
  });
  return { activities: filtered.slice(0, Math.min(Math.max(input.limit ?? 100, 1), 200)), eventTypes: [...new Set(activities.map((activity) => activity.eventType))] };
}

const webhookConnectorKeys = new Set(["typeform", "tally", "jotform", "surveymonkey", "stripe", "stripe-api", "hubspot", "whatsapp-cloud-api", "google-calendar", "outlook-calendar", "calendly", "cal-com"]);
const oauthConnectorKeys = new Set(["gmail", "outlook-mail", "google-workspace", "google-calendar", "outlook-calendar", "slack", "hubspot", "highlevel-gohighlevel", "shopify", "stripe", "stripe-api", "whatsapp-cloud-api"]);

function getCatalogConnector(catalogKey: string) {
  const connector = VINTAGE_CONNECTOR_CATALOG.find((item) => item.id === catalogKey);
  if (!connector) throw new Error("Connector not found in the Vintage connector registry");
  return connector;
}

function suggestedConnectionMode(catalogKey: string): ConnectorConnectionMode {
  if (webhookConnectorKeys.has(catalogKey) || getSocialProviderForConnector(catalogKey)?.supportsWebhooks) return "webhook";
  if (oauthConnectorKeys.has(catalogKey)) return "provider_oauth";
  if (catalogKey.endsWith("-api") || catalogKey === "custom-api") return "server_secret";
  return "manus_api";
}

function connectionGuidance(catalogKey: string, mode: ConnectorConnectionMode) {
  if (catalogKey === "gmail") return "Complete the Google OAuth client setup on a computer, then store the authorized server-side connection. Approved email drafts remain delivery-disabled until verification succeeds.";
  if (catalogKey === "whatsapp-cloud-api") return "Connect the registered WhatsApp Business sender and keep the access token on the server. Outbound WhatsApp drafts require approval before dispatch.";
  if (mode === "webhook") return "Create a signed inbound endpoint below, then add its one-time secret in the provider configuration. Incoming payloads enter automation rules and audit logs; they do not trigger unsupervised external sends.";
  if (mode === "provider_oauth") return "This connector requires an OAuth authorization handled outside the mobile client. The CRM keeps only connection status and audit metadata.";
  if (mode === "server_secret") return "This connector requires a fixed provider credential kept in server-side project settings. The credential is never stored in the app database or mobile client.";
  return "This connector can be routed through a Manus-managed connection when an authorized integration is available. The CRM stores only its status, never connector credentials.";
}

export async function getCRMConnectorRegistry(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const installations = await db.select().from(crmConnectorInstallations).where(eq(crmConnectorInstallations.organizationId, actor.organization.id));
  const byCatalogKey = new Map(installations.map((installation) => [installation.catalogKey, installation]));
  const connectors = VINTAGE_CONNECTOR_CATALOG.map((connector) => {
    const installation = byCatalogKey.get(connector.id);
    const connectionMode = installation?.connectionMode ?? suggestedConnectionMode(connector.id);
    return {
      ...connector,
      connectionMode,
      status: installation?.status ?? "not_connected",
      isEnabled: installation?.isEnabled ?? false,
      statusDetail: installation?.statusDetail ?? connectionGuidance(connector.id, connectionMode),
      lastCheckedAt: installation?.lastCheckedAt ?? null,
    };
  });
  const categories = [...new Set(connectors.map((connector) => connector.category))].map((category) => ({
    name: category,
    total: connectors.filter((connector) => connector.category === category).length,
    connected: connectors.filter((connector) => connector.category === category && connector.status === "connected").length,
  }));
  return { connectors, categories, total: connectors.length, activeCount: installations.filter((installation) => installation.status === "connected").length };
}

type AIProposalStatus = "pending" | "approved" | "rejected" | "draft_created";
type SavedAIProposalInput = {
  prompt: string;
  transcript?: string | null;
  proposal: unknown;
};

function parseAIProposal(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

export function normalizeAIProposalAsDraft(proposal: unknown, actionPolicies?: AutomationActionPolicy[]): AutomationRuleInput {
  const root = proposal && typeof proposal === "object" ? proposal as Record<string, unknown> : {};
  const trigger = root.trigger && typeof root.trigger === "object" ? root.trigger as Record<string, unknown> : {};
  const allowedTriggers: AutomationTrigger[] = ["new_contact", "deal_stage_change", "task_overdue", "form_submission", "webhook", "schedule"];
  const triggerType = typeof trigger.type === "string" && allowedTriggers.includes(trigger.type as AutomationTrigger) ? trigger.type as AutomationTrigger : "new_contact";
  const rawConditions = Array.isArray(root.conditions) ? root.conditions : [];
  const conditions: AutomationCondition[] = rawConditions.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const condition = item as Record<string, unknown>;
    const field = typeof condition.field === "string" ? condition.field.trim().slice(0, 80) : "";
    const operator = condition.operator;
    if (!field || !["equals", "not_equals", "contains", "exists"].includes(String(operator))) return [];
    return [{ field, operator: operator as AutomationCondition["operator"], value: typeof condition.value === "string" ? condition.value.slice(0, 240) : undefined }];
  }).slice(0, 12);
  const rawActions = Array.isArray(root.actions) ? root.actions : [];
  const allowedActions: AutomationAction["type"][] = ["record_audit", "create_task", "move_deal", "send_follow_up", "call_webhook"];
  const actions: AutomationAction[] = rawActions.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const action = item as Record<string, unknown>;
    if (typeof action.type !== "string" || !allowedActions.includes(action.type as AutomationAction["type"])) return [];
    const requestedPolicy = actionPolicies?.[index] ?? action.policy;
    const policy: AutomationActionPolicy = requestedPolicy === "automatic" || requestedPolicy === "approval" || requestedPolicy === "excluded" ? requestedPolicy : "approval";
    if (policy === "excluded") return [];
    return [{
      type: action.type as AutomationAction["type"],
      label: typeof action.label === "string" ? action.label.slice(0, 240) : undefined,
      value: typeof action.value === "string" ? action.value.slice(0, 240) : undefined,
      policy,
      requiresApproval: policy === "approval",
    }];
  }).slice(0, 12);
  if (!actions.length) throw new Error("Include at least one automation action before creating a saved draft");
  const title = typeof root.title === "string" && root.title.trim() ? root.title.trim().slice(0, 140) : "AI workflow draft";
  const summary = typeof root.summary === "string" ? root.summary.trim().slice(0, 1100) : "Draft created from an approved AI workflow proposal.";
  return { name: `AI draft · ${title}`, description: summary, status: "draft", triggerType, conditions, actions, requiresApproval: actions.some((action) => action.policy === "approval") };
}

/** Stores an AI suggestion as a review artifact. It is intentionally separate from executable jobs. */
export async function saveAIProposal(userId: number, input: SavedAIProposalInput) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const result = await db.insert(crmAIProposals).values({
    organizationId: actor.organization.id,
    createdByUserId: userId,
    prompt: input.prompt,
    transcript: input.transcript ?? null,
    proposal: JSON.stringify(input.proposal),
    status: "pending",
  });
  const id = Number(result[0].insertId);
  await writeAuditLog(actor, {
    action: "assistant.proposal_created",
    entityType: "ai_proposal",
    entityId: id,
    outcome: "queued",
    detail: "An AI workflow proposal was created for human review; no action was executed.",
  });
  return { id, status: "pending" as const, createdAt: new Date(), ...input };
}

export async function listAIProposals(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const rows = await db
    .select()
    .from(crmAIProposals)
    .where(eq(crmAIProposals.organizationId, actor.organization.id))
    .orderBy(desc(crmAIProposals.createdAt))
    .limit(80);
  return rows.map((row) => ({ ...row, proposal: parseAIProposal(row.proposal) }));
}

/** Human review only: this status change does not create jobs, send messages, or call providers. */
export async function updateAIProposalStatus(userId: number, id: number, status: Exclude<AIProposalStatus, "draft_created">, reviewNote?: string) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const proposal = (await db
    .select()
    .from(crmAIProposals)
    .where(and(eq(crmAIProposals.id, id), eq(crmAIProposals.organizationId, actor.organization.id)))
    .limit(1))[0];
  if (!proposal) throw new Error("AI proposal not found");
  if (proposal.status !== "pending") throw new Error("Only a pending AI proposal can be reviewed");
  await db.update(crmAIProposals).set({ status, reviewedByUserId: userId, reviewNote: reviewNote?.trim().slice(0, 1200) || null }).where(eq(crmAIProposals.id, id));
  await writeAuditLog(actor, {
    action: `assistant.proposal_${status}`,
    entityType: "ai_proposal",
    entityId: id,
    outcome: "succeeded",
    detail: status === "approved" ? "An AI proposal was approved for later draft conversion; no external action was executed." : "An AI proposal was rejected.",
  });
  return { id, status };
}

/** Converts an already approved AI proposal into an inactive rule draft. It never dispatches a job or calls a provider. */
export async function createAutomationDraftFromAIProposal(userId: number, id: number, actionPolicies?: AutomationActionPolicy[]) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const proposal = (await db.select().from(crmAIProposals)
    .where(and(eq(crmAIProposals.id, id), eq(crmAIProposals.organizationId, actor.organization.id))).limit(1))[0];
  if (!proposal) throw new Error("AI proposal not found");
  if (proposal.status === "draft_created" && proposal.draftRuleId) {
    return { proposalId: id, ruleId: proposal.draftRuleId, status: "draft_created" as const, created: false };
  }
  if (proposal.status !== "approved") throw new Error("Approve this proposal before creating a saved automation draft");
  const draft = normalizeAIProposalAsDraft(parseAIProposal(proposal.proposal), actionPolicies);
  const result = await db.insert(crmAutomationRules).values({
    organizationId: actor.organization.id,
    createdByUserId: userId,
    updatedByUserId: userId,
    name: draft.name,
    description: draft.description ?? null,
    status: "draft",
    triggerType: draft.triggerType,
    conditions: JSON.stringify(draft.conditions),
    actions: JSON.stringify(draft.actions),
    requiresApproval: draft.requiresApproval,
    scheduleCron: null,
    nextRunAt: null,
  });
  const ruleId = Number(result[0].insertId);
  const note = `${proposal.reviewNote ? `${proposal.reviewNote}\n` : ""}Saved automation draft #${ruleId} created for review. It remains inactive; each included action retains its selected run policy.`.slice(0, 1200);
  await db.update(crmAIProposals).set({ status: "draft_created", draftRuleId: ruleId, reviewedByUserId: userId, reviewNote: note }).where(eq(crmAIProposals.id, id));
  await writeAuditLog(actor, {
    action: "assistant.proposal_draft_created",
    entityType: "ai_proposal",
    entityId: id,
    outcome: "succeeded",
    detail: `Approved AI proposal was converted into automation draft #${ruleId}. The rule is inactive and each included action retains its selected run policy.`,
    metadata: { ruleId, triggerType: draft.triggerType, actionCount: draft.actions.length },
  });
  return { proposalId: id, ruleId, status: "draft_created" as const, created: true };
}

export async function beginCRMConnectorSetup(userId: number, catalogKey: string) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const connector = getCatalogConnector(catalogKey);
  const connectionMode = suggestedConnectionMode(catalogKey);
  const statusDetail = connectionGuidance(catalogKey, connectionMode);
  await db.insert(crmConnectorInstallations).values({
    organizationId: actor.organization.id,
    catalogKey: connector.id,
    connectorName: connector.name,
    category: connector.category,
    connectionMode,
    status: "configuration_needed",
    isEnabled: false,
    configuredByUserId: userId,
    statusDetail,
  }).onDuplicateKeyUpdate({ set: { connectionMode, status: "configuration_needed", isEnabled: false, configuredByUserId: userId, statusDetail } });
  await writeAuditLog(actor, { action: "connector.setup_requested", entityType: "connector", entityId: connector.id, outcome: "allowed", detail: `Connection setup was requested for ${connector.name}.`, metadata: { connectionMode } });
  return { catalogKey: connector.id, connectorName: connector.name, connectionMode, status: "configuration_needed" as const, statusDetail };
}

const connectorOAuthEnvironment = () => ({
  googleClientId: ENV.googleOAuthClientId,
  googleClientSecret: ENV.googleOAuthClientSecret,
  hubSpotClientId: ENV.hubSpotClientId,
  hubSpotClientSecret: ENV.hubSpotClientSecret,
  redirectBaseUrl: ENV.connectorOAuthRedirectBaseUrl,
});

function encryptConnectorCredential(payload: unknown) {
  if (!ENV.cookieSecret) throw new Error("The server encryption key is not configured.");
  const key = createHash("sha256").update(`vintage-connector-vault:${ENV.cookieSecret}`).digest();
  const initializationVector = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, initializationVector);
  const encryptedPayload = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]).toString("base64");
  return { encryptedPayload, initializationVector: initializationVector.toString("base64"), authenticationTag: cipher.getAuthTag().toString("base64") };
}

export async function beginCRMConnectorOAuth(userId: number, input: { catalogKey: string; returnUrl: string }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const connector = getCatalogConnector(input.catalogKey);
  const environment = connectorOAuthEnvironment();
  const provider = getDirectOAuthProvider(connector.id, environment);
  const redirectUri = getConnectorOAuthRedirectUri(connector.id, environment);
  if (!provider) return { supported: false, configured: false, connectorName: connector.name, statusDetail: `${connector.name} does not use the direct OAuth handoff yet. Use its provider setup path instead.` };
  if (!providerIsConfigured(provider, redirectUri)) return { supported: true, configured: false, connectorName: connector.name, statusDetail: `${connector.name} can connect directly once its server-side OAuth client ID, secret, and public HTTPS callback URL have been configured.` };
  if (!isSafeConnectorReturnUrl(input.returnUrl)) throw new Error("The app return address is not valid for connector authorization.");
  await beginCRMConnectorSetup(userId, connector.id);
  const state = createOAuthState();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await db.insert(crmConnectorOAuthStates).values({ stateHash: hashOAuthState(state), organizationId: actor.organization.id, initiatedByUserId: userId, catalogKey: connector.id, returnUrl: input.returnUrl, expiresAt });
  await writeAuditLog(actor, { action: "connector.oauth_started", entityType: "connector", entityId: connector.id, outcome: "allowed", detail: `Started secure ${connector.name} authorization.`, metadata: { expiresAt: expiresAt.toISOString() } });
  return { supported: true, configured: true, connectorName: connector.name, authorizationUrl: buildProviderAuthorizationUrl(provider, redirectUri, state), redirectUri, expiresAt };
}

export async function consumeCRMConnectorOAuthState(catalogKey: string, state: string) {
  const db = await requireDb();
  const record = (await db.select().from(crmConnectorOAuthStates).where(eq(crmConnectorOAuthStates.stateHash, hashOAuthState(state))).limit(1))[0];
  if (!record || record.catalogKey !== catalogKey || record.consumedAt || record.expiresAt.getTime() < Date.now()) throw new Error("This authorization link is invalid or has expired. Start the connection again from the app.");
  await db.update(crmConnectorOAuthStates).set({ consumedAt: new Date() }).where(eq(crmConnectorOAuthStates.id, record.id));
  return record;
}

export async function completeCRMConnectorOAuth(input: { stateRecord: Awaited<ReturnType<typeof consumeCRMConnectorOAuthState>>; providerKey: DirectOAuthProviderKey; token: { access_token: string; refresh_token?: string; expires_in?: number; scope?: string; token_type?: string } }) {
  const db = await requireDb();
  const state = input.stateRecord;
  const installation = (await db.select().from(crmConnectorInstallations).where(and(eq(crmConnectorInstallations.organizationId, state.organizationId), eq(crmConnectorInstallations.catalogKey, state.catalogKey))).limit(1))[0];
  if (!installation) throw new Error("The connector setup record was not found.");
  const encrypted = encryptConnectorCredential({ accessToken: input.token.access_token, refreshToken: input.token.refresh_token ?? null, tokenType: input.token.token_type ?? "Bearer" });
  const expiresAt = input.token.expires_in ? new Date(Date.now() + input.token.expires_in * 1000) : null;
  await db.insert(crmConnectorCredentialVault).values({ organizationId: state.organizationId, connectorInstallationId: installation.id, providerKey: input.providerKey, ...encrypted, scopes: input.token.scope ?? null, expiresAt }).onDuplicateKeyUpdate({ set: { providerKey: input.providerKey, ...encrypted, scopes: input.token.scope ?? null, expiresAt } });
  await db.update(crmConnectorInstallations).set({ status: "connected", isEnabled: true, configuredByUserId: state.initiatedByUserId, lastCheckedAt: new Date(), statusDetail: "Authorized securely. This connector is available for approved workflows; provider-specific delivery controls still apply." }).where(eq(crmConnectorInstallations.id, installation.id));
  const organization = (await db.select().from(crmOrganizations).where(eq(crmOrganizations.id, state.organizationId)).limit(1))[0];
  const membership = (await db.select().from(crmOrgMembers).where(and(eq(crmOrgMembers.organizationId, state.organizationId), eq(crmOrgMembers.userId, state.initiatedByUserId))).limit(1))[0];
  if (organization && membership) await writeAuditLog({ userId: state.initiatedByUserId, organization, membership }, { action: "connector.oauth_connected", entityType: "connector", entityId: state.catalogKey, outcome: "succeeded", detail: `${state.catalogKey} was authorized through its official provider page.`, metadata: { providerKey: input.providerKey, expiresAt: expiresAt?.toISOString() ?? null } });
  return { connector: state.catalogKey, returnUrl: state.returnUrl };
}

export async function pauseCRMConnector(userId: number, catalogKey: string) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const result = await db.update(crmConnectorInstallations).set({ status: "paused", isEnabled: false, configuredByUserId: userId }).where(and(eq(crmConnectorInstallations.organizationId, actor.organization.id), eq(crmConnectorInstallations.catalogKey, catalogKey)));
  if (!result[0].affectedRows) throw new Error("Connector setup was not found");
  await writeAuditLog(actor, { action: "connector.paused", entityType: "connector", entityId: catalogKey, outcome: "succeeded", detail: `Connector ${catalogKey} was paused.` });
  return { success: true };
}

export async function listCRMWebhookEndpoints(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const endpoints = await db.select({ id: crmWebhookEndpoints.id, providerKey: crmWebhookEndpoints.providerKey, endpointKey: crmWebhookEndpoints.endpointKey, status: crmWebhookEndpoints.status, allowedEventTypes: crmWebhookEndpoints.allowedEventTypes, receivedCount: crmWebhookEndpoints.receivedCount, lastReceivedAt: crmWebhookEndpoints.lastReceivedAt, createdAt: crmWebhookEndpoints.createdAt })
    .from(crmWebhookEndpoints).where(eq(crmWebhookEndpoints.organizationId, actor.organization.id)).orderBy(desc(crmWebhookEndpoints.createdAt));
  return endpoints.map((endpoint) => ({ ...endpoint, allowedEventTypes: JSON.parse(endpoint.allowedEventTypes) as string[], path: `/api/crm/webhooks/${endpoint.endpointKey}` }));
}

export async function createCRMWebhookEndpoint(userId: number, input: { providerKey: string; allowedEventTypes: string[] }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const connector = getCatalogConnector(input.providerKey);
  if (!webhookConnectorKeys.has(connector.id) && !getSocialProviderForConnector(connector.id)?.supportsWebhooks) throw new Error("This connector is not configured for an inbound webhook endpoint");
  await beginCRMConnectorSetup(userId, connector.id);
  const installation = await db.select({ id: crmConnectorInstallations.id }).from(crmConnectorInstallations).where(and(eq(crmConnectorInstallations.organizationId, actor.organization.id), eq(crmConnectorInstallations.catalogKey, connector.id))).limit(1);
  const endpointKey = randomBytes(24).toString("hex");
  const secret = randomBytes(32).toString("base64url");
  await db.insert(crmWebhookEndpoints).values({ organizationId: actor.organization.id, connectorInstallationId: installation[0]?.id ?? null, providerKey: connector.id, endpointKey, secretHash: createHash("sha256").update(secret).digest("hex"), allowedEventTypes: JSON.stringify([...new Set(input.allowedEventTypes.map((eventType) => eventType.trim()).filter(Boolean))].slice(0, 24)), createdByUserId: userId });
  await writeAuditLog(actor, { action: "webhook.endpoint_created", entityType: "webhook_endpoint", entityId: endpointKey, outcome: "succeeded", detail: `An inbound ${connector.name} endpoint was created.`, metadata: { allowedEventTypes: input.allowedEventTypes } });
  return { providerKey: connector.id, endpointKey, path: `/api/crm/webhooks/${endpointKey}`, secret, headerName: "x-vintage-webhook-secret", warning: "Copy this secret now. It is shown once and is stored only as a one-way hash." };
}

export async function getCRMWebhookEndpointContext(endpointKey: string) {
  const db = await requireDb();
  const endpoint = (await db.select({ organizationId: crmWebhookEndpoints.organizationId, providerKey: crmWebhookEndpoints.providerKey, status: crmWebhookEndpoints.status, allowedEventTypes: crmWebhookEndpoints.allowedEventTypes }).from(crmWebhookEndpoints).where(eq(crmWebhookEndpoints.endpointKey, endpointKey)).limit(1))[0];
  if (!endpoint || endpoint.status !== "active") throw new Error("Webhook endpoint is unavailable");
  return { organizationId: endpoint.organizationId, providerKey: endpoint.providerKey, allowedEventTypes: JSON.parse(endpoint.allowedEventTypes) as string[] };
}

async function receiveAuthenticatedCRMWebhook(input: { endpointKey: string; secret?: string; eventType?: string; payload: unknown; authentication?: "endpoint_secret" | "provider_signature" }) {
  const db = await requireDb();
  const endpoint = await db.select().from(crmWebhookEndpoints).where(eq(crmWebhookEndpoints.endpointKey, input.endpointKey)).limit(1);
  if (!endpoint[0] || endpoint[0].status !== "active") throw new Error("Webhook endpoint is unavailable");
  if (input.secret !== undefined) {
    const receivedHash = createHash("sha256").update(input.secret).digest("hex");
    if (!timingSafeEqual(Buffer.from(receivedHash), Buffer.from(endpoint[0].secretHash))) throw new Error("Webhook authentication failed");
  }
  const eventType = input.eventType?.trim().slice(0, 120) || "event";
  const allowedEventTypes = JSON.parse(endpoint[0].allowedEventTypes) as string[];
  if (allowedEventTypes.length && !allowedEventTypes.includes(eventType)) throw new Error("Webhook event type is not allowed");
  const organization = (await db.select().from(crmOrganizations).where(eq(crmOrganizations.id, endpoint[0].organizationId)).limit(1))[0];
  const membership = (await db.select().from(crmOrgMembers).where(and(eq(crmOrgMembers.organizationId, endpoint[0].organizationId), eq(crmOrgMembers.userId, endpoint[0].createdByUserId))).limit(1))[0];
  if (!organization || !membership) throw new Error("Webhook organization is not available");
  const actor: CRMActor = { userId: endpoint[0].createdByUserId, organization, membership };
  const payloadText = JSON.stringify(input.payload ?? {});
  const safePayload = payloadText.length > 50_000 ? { truncated: true, preview: payloadText.slice(0, 50_000) } : input.payload;
  await db.update(crmWebhookEndpoints).set({ receivedCount: endpoint[0].receivedCount + 1, lastReceivedAt: new Date() }).where(eq(crmWebhookEndpoints.id, endpoint[0].id));
  await writeAuditLog(actor, { action: "webhook.received", entityType: "webhook_endpoint", entityId: endpoint[0].endpointKey, outcome: "queued", detail: `Accepted ${endpoint[0].providerKey} event ${eventType}.`, metadata: { eventType, authentication: input.authentication ?? "endpoint_secret" }, actorType: "webhook", actorUserId: null });
  const snapshot = { provider: endpoint[0].providerKey, eventType, payload: safePayload, receivedAt: new Date().toISOString() };
  const webhookRuns = await dispatchAutomationRules(actor, "webhook", snapshot);
  const formRuns = ["typeform", "tally", "jotform", "surveymonkey"].includes(endpoint[0].providerKey) ? await dispatchAutomationRules(actor, "form_submission", snapshot) : [];
  return { accepted: true, runsQueued: webhookRuns.length + formRuns.length, organizationId: endpoint[0].organizationId, providerKey: endpoint[0].providerKey };
}

/** Existing generic integrations use a one-time endpoint secret. */
export async function receiveCRMWebhook(input: { endpointKey: string; secret: string; eventType?: string; payload: unknown }) {
  return receiveAuthenticatedCRMWebhook({ ...input, authentication: "endpoint_secret" });
}

/** Only the HTTP callback route may call this after a provider-specific signature verification. */
export async function receiveVerifiedSocialProviderWebhook(input: { endpointKey: string; eventType?: string; payload: unknown }) {
  return receiveAuthenticatedCRMWebhook({ ...input, authentication: "provider_signature" });
}

/** Non-social providers are logged and queued only after their raw-body signature has been verified by the HTTP route. */
export async function receiveVerifiedCRMProviderWebhook(input: { endpointKey: string; eventType?: string; payload: unknown }) {
  return receiveAuthenticatedCRMWebhook({ ...input, authentication: "provider_signature" });
}

function parseSocialList(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function serializeSocialPost<T extends { platforms: string; mediaUrls: string }>(post: T) {
  return { ...post, platforms: parseSocialList(post.platforms), mediaUrls: parseSocialList(post.mediaUrls) };
}

function socialWindowStart(range: "7d" | "30d" | "90d", now = new Date()) {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const start = new Date(now);
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  return start;
}

export async function getSocialWorkspace(userId: number) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const [accounts, campaigns, posts, approvals, engagements, metrics, assets, templates, briefs, reminders, reportingSyncs] = await Promise.all([
    db.select().from(crmSocialAccounts).where(eq(crmSocialAccounts.organizationId, actor.organization.id)).orderBy(desc(crmSocialAccounts.updatedAt)),
    db.select().from(crmSocialCampaigns).where(eq(crmSocialCampaigns.organizationId, actor.organization.id)).orderBy(desc(crmSocialCampaigns.updatedAt)),
    db.select().from(crmSocialPosts).where(eq(crmSocialPosts.organizationId, actor.organization.id)).orderBy(desc(crmSocialPosts.scheduledAt), desc(crmSocialPosts.updatedAt)).limit(150),
    db.select().from(crmSocialPostApprovals).where(eq(crmSocialPostApprovals.organizationId, actor.organization.id)).orderBy(desc(crmSocialPostApprovals.createdAt)).limit(150),
    db.select().from(crmSocialEngagements).where(eq(crmSocialEngagements.organizationId, actor.organization.id)).orderBy(desc(crmSocialEngagements.receivedAt)).limit(150),
    db.select().from(crmSocialMetrics).where(eq(crmSocialMetrics.organizationId, actor.organization.id)).orderBy(desc(crmSocialMetrics.periodStart)).limit(500),
    db.select().from(crmSocialMediaAssets).where(and(eq(crmSocialMediaAssets.organizationId, actor.organization.id), eq(crmSocialMediaAssets.status, "active"))).orderBy(desc(crmSocialMediaAssets.updatedAt)).limit(100),
    db.select().from(crmSocialContentTemplates).where(and(eq(crmSocialContentTemplates.organizationId, actor.organization.id), eq(crmSocialContentTemplates.status, "active"))).orderBy(desc(crmSocialContentTemplates.updatedAt)).limit(100),
    db.select().from(crmSocialCampaignBriefs).where(eq(crmSocialCampaignBriefs.organizationId, actor.organization.id)).orderBy(desc(crmSocialCampaignBriefs.updatedAt)).limit(100),
    db.select().from(crmSocialApprovalReminders).where(and(eq(crmSocialApprovalReminders.organizationId, actor.organization.id), or(eq(crmSocialApprovalReminders.status, "pending"), eq(crmSocialApprovalReminders.status, "due")))).orderBy(asc(crmSocialApprovalReminders.dueAt)).limit(100),
    db.select().from(crmSocialReportingSyncs).where(eq(crmSocialReportingSyncs.organizationId, actor.organization.id)).orderBy(desc(crmSocialReportingSyncs.updatedAt)).limit(100),
  ]);
  const openEngagements = engagements.filter((item) => item.status === "new" || item.status === "open");
  const awaitingApproval = posts.filter((post) => post.status === "pending_approval");
  return {
    organization: actor.organization,
    membership: actor.membership,
    platformCatalog: SOCIAL_PLATFORM_VALUES.map((platform) => ({ platform, label: SOCIAL_PLATFORM_LABELS[platform] })),
    accounts,
    campaigns,
    posts: posts.map(serializeSocialPost),
    approvals,
    engagements,
    metrics,
    assets,
    templates: templates.map((template) => ({ ...template, suggestedPlatforms: parseSocialList(template.suggestedPlatforms) })),
    briefs: briefs.map((brief) => ({ ...brief, keywords: parseSocialList(brief.keywords) })),
    approvalReminders: reminders,
    reportingSyncs,
    summary: {
      scheduledPosts: posts.filter((post) => post.status === "scheduled").length,
      awaitingApproval: awaitingApproval.length,
      openEngagements: openEngagements.length,
      connectedAccounts: accounts.filter((account) => account.status === "connected").length,
      dueApprovalReminders: reminders.filter((reminder) => reminder.status === "due").length,
    },
  };
}

function socialAssetKindForMime(mimeType: string): SocialAssetKind {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  return "document";
}

export async function createSocialMediaAsset(userId: number, input: { fileName: string; mimeType: string; base64: string; altText?: string; width?: number; height?: number; durationSeconds?: number }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const mimeType = input.mimeType.toLowerCase().trim();
  if (!isSupportedSocialAssetMimeType(mimeType)) throw new Error("Choose a JPEG, PNG, WebP, GIF, MP4, MOV, WebM, or PDF social asset.");
  const bytes = decodeSocialAssetBase64(input.base64);
  const fileName = normalizeSocialAssetFileName(input.fileName);
  const uploaded = await storagePut(`crm/social/${actor.organization.id}/assets/${fileName}`, bytes, mimeType);
  const created = await db.insert(crmSocialMediaAssets).values({
    organizationId: actor.organization.id,
    uploadedByUserId: userId,
    storageKey: uploaded.key,
    storageUrl: uploaded.url,
    fileName,
    mimeType,
    kind: socialAssetKindForMime(mimeType),
    bytes: bytes.length,
    width: input.width ?? null,
    height: input.height ?? null,
    durationSeconds: input.durationSeconds ?? null,
    altText: input.altText?.trim().slice(0, 500) || null,
  });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.asset_uploaded", entityType: "social_asset", entityId: id, outcome: "succeeded", detail: `Uploaded social media asset “${fileName}”.`, metadata: { mimeType, bytes: bytes.length } });
  return (await db.select().from(crmSocialMediaAssets).where(eq(crmSocialMediaAssets.id, id)).limit(1))[0];
}

export async function archiveSocialMediaAsset(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const asset = (await db.select().from(crmSocialMediaAssets).where(and(eq(crmSocialMediaAssets.id, id), eq(crmSocialMediaAssets.organizationId, actor.organization.id))).limit(1))[0];
  if (!asset || asset.status !== "active") throw new Error("Social media asset not found");
  await db.update(crmSocialMediaAssets).set({ status: "archived" }).where(eq(crmSocialMediaAssets.id, id));
  await writeAuditLog(actor, { action: "social.asset_archived", entityType: "social_asset", entityId: id, outcome: "succeeded", detail: `Archived social media asset “${asset.fileName}”.` });
  return { success: true };
}

export async function createSocialContentTemplate(userId: number, input: { name: string; category?: string; body: string; suggestedFormat: SocialPostFormat; suggestedPlatforms: SocialPlatform[] }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const platforms = [...new Set(input.suggestedPlatforms)].filter((platform): platform is SocialPlatform => SOCIAL_PLATFORM_VALUES.includes(platform));
  if (!platforms.length) throw new Error("Choose one or more target platforms for the template.");
  const created = await db.insert(crmSocialContentTemplates).values({ organizationId: actor.organization.id, createdByUserId: userId, name: input.name.trim(), category: input.category?.trim().slice(0, 96) || "General", body: input.body.trim(), suggestedFormat: input.suggestedFormat, suggestedPlatforms: JSON.stringify(platforms) });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.template_created", entityType: "social_template", entityId: id, outcome: "succeeded", detail: `Created social content template “${input.name.trim()}”.` });
  return (await db.select().from(crmSocialContentTemplates).where(eq(crmSocialContentTemplates.id, id)).limit(1))[0];
}

export async function archiveSocialContentTemplate(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const template = (await db.select().from(crmSocialContentTemplates).where(and(eq(crmSocialContentTemplates.id, id), eq(crmSocialContentTemplates.organizationId, actor.organization.id))).limit(1))[0];
  if (!template || template.status !== "active") throw new Error("Social template not found");
  await db.update(crmSocialContentTemplates).set({ status: "archived" }).where(eq(crmSocialContentTemplates.id, id));
  await writeAuditLog(actor, { action: "social.template_archived", entityType: "social_template", entityId: id, outcome: "succeeded", detail: `Archived social content template “${template.name}”.` });
  return { success: true };
}

export async function saveSocialCampaignBrief(userId: number, input: { campaignId: number; targetAudience?: string; keyMessage?: string; callToAction?: string; voiceAndTone?: string; keywords?: string[]; approvalDeadlineAt?: Date | null }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const campaign = (await db.select().from(crmSocialCampaigns).where(and(eq(crmSocialCampaigns.id, input.campaignId), eq(crmSocialCampaigns.organizationId, actor.organization.id))).limit(1))[0];
  if (!campaign) throw new Error("Social campaign not found");
  const values = {
    organizationId: actor.organization.id,
    campaignId: input.campaignId,
    createdByUserId: userId,
    targetAudience: input.targetAudience?.trim() || null,
    keyMessage: input.keyMessage?.trim() || null,
    callToAction: input.callToAction?.trim() || null,
    voiceAndTone: input.voiceAndTone?.trim() || null,
    keywords: JSON.stringify((input.keywords ?? []).map((keyword) => keyword.trim()).filter(Boolean).slice(0, 30)),
    approvalDeadlineAt: input.approvalDeadlineAt ?? null,
  };
  await db.insert(crmSocialCampaignBriefs).values(values).onDuplicateKeyUpdate({ set: { ...values, campaignId: input.campaignId, createdByUserId: userId } });
  await writeAuditLog(actor, { action: "social.campaign_brief_saved", entityType: "social_campaign", entityId: input.campaignId, outcome: "succeeded", detail: `Saved the content brief for “${campaign.name}”.` });
  return (await db.select().from(crmSocialCampaignBriefs).where(eq(crmSocialCampaignBriefs.campaignId, input.campaignId)).limit(1))[0];
}

export async function createSocialApprovalReminder(userId: number, input: { postId: number; dueAt: Date; note?: string }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, input.postId), eq(crmSocialPosts.organizationId, actor.organization.id))).limit(1))[0];
  if (!post || post.status !== "pending_approval") throw new Error("Approval reminders can only be created for posts awaiting approval.");
  if (input.dueAt <= new Date()) throw new Error("Choose a future reminder time.");
  const created = await db.insert(crmSocialApprovalReminders).values({ organizationId: actor.organization.id, postId: input.postId, createdByUserId: userId, dueAt: input.dueAt, note: input.note?.trim().slice(0, 500) || null });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.approval_reminder_created", entityType: "social_post", entityId: input.postId, outcome: "queued", detail: `Set an in-product approval reminder for “${post.title}”.`, metadata: { dueAt: input.dueAt.toISOString() } });
  return (await db.select().from(crmSocialApprovalReminders).where(eq(crmSocialApprovalReminders.id, id)).limit(1))[0];
}

export async function acknowledgeSocialApprovalReminder(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const reminder = (await db.select().from(crmSocialApprovalReminders).where(and(eq(crmSocialApprovalReminders.id, id), eq(crmSocialApprovalReminders.organizationId, actor.organization.id))).limit(1))[0];
  if (!reminder || !["pending", "due"].includes(reminder.status)) throw new Error("Approval reminder not found");
  await db.update(crmSocialApprovalReminders).set({ status: "acknowledged", acknowledgedByUserId: userId, acknowledgedAt: new Date() }).where(eq(crmSocialApprovalReminders.id, id));
  await writeAuditLog(actor, { action: "social.approval_reminder_acknowledged", entityType: "social_reminder", entityId: id, outcome: "succeeded", detail: "Acknowledged a social approval reminder." });
  return { success: true };
}

export async function processDueSocialApprovalReminders(limit = 24) {
  const db = await getDb();
  if (!db) return { due: 0 };
  const now = new Date();
  const reminders = await db.select().from(crmSocialApprovalReminders).where(and(eq(crmSocialApprovalReminders.status, "pending"), lte(crmSocialApprovalReminders.dueAt, now))).orderBy(asc(crmSocialApprovalReminders.dueAt)).limit(limit);
  for (const reminder of reminders) {
    await db.update(crmSocialApprovalReminders).set({ status: "due" }).where(and(eq(crmSocialApprovalReminders.id, reminder.id), eq(crmSocialApprovalReminders.status, "pending")));
    await db.insert(crmAuditLogs).values({ organizationId: reminder.organizationId, actorUserId: null, actorType: "system", entityType: "social_reminder", entityId: String(reminder.id), action: "social.approval_reminder_due", outcome: "succeeded", detail: "A social approval reminder is now due in the workspace." });
  }
  return { due: reminders.length };
}

export async function createSocialCampaign(userId: number, input: {
  name: string;
  objective: SocialCampaignObjective;
  status?: SocialCampaignStatus;
  color?: string;
  startAt?: Date | null;
  endAt?: Date | null;
  notes?: string | null;
}) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const created = await db.insert(crmSocialCampaigns).values({
    organizationId: actor.organization.id,
    name: input.name.trim(),
    objective: input.objective,
    status: input.status ?? "draft",
    ownerUserId: userId,
    color: input.color?.trim() || "#13B8A6",
    startAt: input.startAt ?? null,
    endAt: input.endAt ?? null,
    notes: input.notes?.trim() || null,
  });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.campaign_created", entityType: "social_campaign", entityId: id, outcome: "succeeded", detail: `Created social campaign “${input.name.trim()}”.`, metadata: { objective: input.objective } });
  return (await db.select().from(crmSocialCampaigns).where(eq(crmSocialCampaigns.id, id)).limit(1))[0];
}

export async function updateSocialCampaign(userId: number, id: number, input: Partial<{
  name: string;
  objective: SocialCampaignObjective;
  status: SocialCampaignStatus;
  color: string;
  startAt: Date | null;
  endAt: Date | null;
  notes: string | null;
}>) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const campaign = (await db.select().from(crmSocialCampaigns).where(and(eq(crmSocialCampaigns.id, id), eq(crmSocialCampaigns.organizationId, actor.organization.id))).limit(1))[0];
  if (!campaign) throw new Error("Social campaign not found");
  const changes: Record<string, unknown> = {};
  if (input.name !== undefined) changes.name = input.name.trim();
  if (input.objective !== undefined) changes.objective = input.objective;
  if (input.status !== undefined) changes.status = input.status;
  if (input.color !== undefined) changes.color = input.color.trim() || "#13B8A6";
  if (input.startAt !== undefined) changes.startAt = input.startAt;
  if (input.endAt !== undefined) changes.endAt = input.endAt;
  if (input.notes !== undefined) changes.notes = input.notes?.trim() || null;
  if (!Object.keys(changes).length) return campaign;
  await db.update(crmSocialCampaigns).set(changes).where(eq(crmSocialCampaigns.id, id));
  await writeAuditLog(actor, { action: "social.campaign_updated", entityType: "social_campaign", entityId: id, outcome: "succeeded", detail: `Updated social campaign “${campaign.name}”.`, metadata: Object.keys(changes) });
  return (await db.select().from(crmSocialCampaigns).where(eq(crmSocialCampaigns.id, id)).limit(1))[0];
}

export async function createSocialPost(userId: number, input: {
  campaignId?: number | null;
  socialAccountId?: number | null;
  title: string;
  body: string;
  platforms: SocialPlatform[];
  format: SocialPostFormat;
  assetIds?: number[];
  mediaUrls?: string[];
  scheduledAt?: Date | null;
  submitForApproval?: boolean;
}) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const platforms = [...new Set(input.platforms)].filter((platform): platform is SocialPlatform => SOCIAL_PLATFORM_VALUES.includes(platform));
  if (!platforms.length) throw new Error("Select at least one social platform");
  if (input.campaignId) {
    const campaign = (await db.select({ id: crmSocialCampaigns.id }).from(crmSocialCampaigns).where(and(eq(crmSocialCampaigns.id, input.campaignId), eq(crmSocialCampaigns.organizationId, actor.organization.id))).limit(1))[0];
    if (!campaign) throw new Error("Social campaign not found");
  }
  if (input.socialAccountId) {
    const account = (await db.select({ id: crmSocialAccounts.id }).from(crmSocialAccounts).where(and(eq(crmSocialAccounts.id, input.socialAccountId), eq(crmSocialAccounts.organizationId, actor.organization.id))).limit(1))[0];
    if (!account) throw new Error("Social account not found");
  }
  const assetIds = [...new Set(input.assetIds ?? [])].slice(0, 12);
  let assetUrls: string[] = [];
  if (assetIds.length) {
    const availableAssets = await db.select().from(crmSocialMediaAssets).where(and(eq(crmSocialMediaAssets.organizationId, actor.organization.id), eq(crmSocialMediaAssets.status, "active")));
    const byId = new Map(availableAssets.map((asset) => [asset.id, asset]));
    const selectedAssets = assetIds.map((assetId) => byId.get(assetId));
    if (selectedAssets.some((asset) => !asset)) throw new Error("One or more selected social media assets are unavailable.");
    assetUrls = selectedAssets.map((asset) => asset!.storageUrl);
  }
  const requiresApproval = true;
  const status = input.submitForApproval ? "pending_approval" : "draft";
  const created = await db.insert(crmSocialPosts).values({
    organizationId: actor.organization.id,
    campaignId: input.campaignId ?? null,
    socialAccountId: input.socialAccountId ?? null,
    createdByUserId: userId,
    title: input.title.trim(),
    body: input.body.trim(),
    platforms: JSON.stringify(platforms),
    format: input.format,
    mediaUrls: JSON.stringify([...assetUrls, ...(input.mediaUrls ?? []).map((url) => url.trim()).filter(Boolean)].slice(0, 12)),
    status,
    requiresApproval,
    scheduledAt: input.scheduledAt ?? null,
  });
  const id = Number(created[0].insertId);
  if (assetIds.length) await db.insert(crmSocialPostAssets).values(assetIds.map((assetId, position) => ({ organizationId: actor.organization.id, postId: id, assetId, position })));
  if (status === "pending_approval") {
    await db.insert(crmSocialPostApprovals).values({ organizationId: actor.organization.id, postId: id, requestedByUserId: userId, status: "pending" });
  }
  await writeAuditLog(actor, { action: status === "pending_approval" ? "social.post_submitted" : "social.post_drafted", entityType: "social_post", entityId: id, outcome: status === "pending_approval" ? "queued" : "succeeded", detail: `${status === "pending_approval" ? "Submitted" : "Created"} “${input.title.trim()}” for ${platforms.map((platform) => SOCIAL_PLATFORM_LABELS[platform]).join(", ")}.`, metadata: { platforms, scheduledAt: input.scheduledAt?.toISOString() ?? null } });
  return serializeSocialPost((await db.select().from(crmSocialPosts).where(eq(crmSocialPosts.id, id)).limit(1))[0]);
}

export async function updateSocialPost(userId: number, id: number, input: Partial<{
  campaignId: number | null;
  socialAccountId: number | null;
  title: string;
  body: string;
  platforms: SocialPlatform[];
  format: SocialPostFormat;
  assetIds: number[];
  mediaUrls: string[];
  scheduledAt: Date | null;
}>) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, id), eq(crmSocialPosts.organizationId, actor.organization.id))).limit(1))[0];
  if (!post) throw new Error("Social post not found");
  if (!["draft", "rejected"].includes(post.status)) throw new Error("Only drafts or rejected posts can be edited");
  const changes: Record<string, unknown> = {};
  if (input.campaignId !== undefined) changes.campaignId = input.campaignId;
  if (input.socialAccountId !== undefined) changes.socialAccountId = input.socialAccountId;
  if (input.title !== undefined) changes.title = input.title.trim();
  if (input.body !== undefined) changes.body = input.body.trim();
  if (input.platforms !== undefined) {
    const platforms = [...new Set(input.platforms)].filter((platform): platform is SocialPlatform => SOCIAL_PLATFORM_VALUES.includes(platform));
    if (!platforms.length) throw new Error("Select at least one social platform");
    changes.platforms = JSON.stringify(platforms);
  }
  if (input.format !== undefined) changes.format = input.format;
  if (input.assetIds !== undefined) {
    const assetIds = [...new Set(input.assetIds)].slice(0, 12);
    const availableAssets = await db.select().from(crmSocialMediaAssets).where(and(eq(crmSocialMediaAssets.organizationId, actor.organization.id), eq(crmSocialMediaAssets.status, "active")));
    const byId = new Map(availableAssets.map((asset) => [asset.id, asset]));
    const selectedAssets = assetIds.map((assetId) => byId.get(assetId));
    if (selectedAssets.some((asset) => !asset)) throw new Error("One or more selected social media assets are unavailable.");
    changes.mediaUrls = JSON.stringify(selectedAssets.map((asset) => asset!.storageUrl));
    await db.delete(crmSocialPostAssets).where(and(eq(crmSocialPostAssets.organizationId, actor.organization.id), eq(crmSocialPostAssets.postId, id)));
    if (assetIds.length) await db.insert(crmSocialPostAssets).values(assetIds.map((assetId, position) => ({ organizationId: actor.organization.id, postId: id, assetId, position })));
  }
  if (input.mediaUrls !== undefined) changes.mediaUrls = JSON.stringify(input.mediaUrls.map((url) => url.trim()).filter(Boolean).slice(0, 12));
  if (input.scheduledAt !== undefined) changes.scheduledAt = input.scheduledAt;
  if (!Object.keys(changes).length) return serializeSocialPost(post);
  await db.update(crmSocialPosts).set(changes).where(eq(crmSocialPosts.id, id));
  await writeAuditLog(actor, { action: "social.post_updated", entityType: "social_post", entityId: id, outcome: "succeeded", detail: `Updated social post “${post.title}”.`, metadata: Object.keys(changes) });
  return serializeSocialPost((await db.select().from(crmSocialPosts).where(eq(crmSocialPosts.id, id)).limit(1))[0]);
}

export async function requestSocialPostApproval(userId: number, id: number) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, id), eq(crmSocialPosts.organizationId, actor.organization.id))).limit(1))[0];
  if (!post) throw new Error("Social post not found");
  if (!["draft", "rejected"].includes(post.status)) throw new Error("This post is already in the approval or publishing workflow");
  await db.update(crmSocialPosts).set({ status: "pending_approval", approvedByUserId: null, approvedAt: null, approvalNote: null, failureDetail: null }).where(eq(crmSocialPosts.id, id));
  await db.insert(crmSocialPostApprovals).values({ organizationId: actor.organization.id, postId: id, requestedByUserId: userId, status: "pending" });
  await writeAuditLog(actor, { action: "social.post_approval_requested", entityType: "social_post", entityId: id, outcome: "queued", detail: `Requested approval for social post “${post.title}”.` });
  return { success: true, status: "pending_approval" as const };
}

export async function decideSocialPostApproval(userId: number, id: number, decision: "approved" | "rejected", note?: string) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const post = (await db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.id, id), eq(crmSocialPosts.organizationId, actor.organization.id))).limit(1))[0];
  if (!post || post.status !== "pending_approval") throw new Error("A pending social post approval was not found");
  const approval = (await db.select().from(crmSocialPostApprovals).where(and(eq(crmSocialPostApprovals.postId, id), eq(crmSocialPostApprovals.organizationId, actor.organization.id), eq(crmSocialPostApprovals.status, "pending"))).orderBy(desc(crmSocialPostApprovals.createdAt)).limit(1))[0];
  const nextStatus = decision === "approved" ? (post.scheduledAt && post.scheduledAt > new Date() ? "scheduled" : "approved") : "rejected";
  await db.update(crmSocialPosts).set({ status: nextStatus, approvedByUserId: decision === "approved" ? userId : null, approvedAt: decision === "approved" ? new Date() : null, approvalNote: note?.trim() || null }).where(eq(crmSocialPosts.id, id));
  if (approval) await db.update(crmSocialPostApprovals).set({ status: decision, decidedByUserId: userId, decidedAt: new Date(), note: note?.trim() || null }).where(eq(crmSocialPostApprovals.id, approval.id));
  if (nextStatus === "approved") await enqueueCRMJob({ organizationId: actor.organization.id, actionType: "social_publish", payload: { postId: id, title: post.title, platforms: parseSocialList(post.platforms) }, maxAttempts: 3 });
  await writeAuditLog(actor, { action: `social.post_${decision}`, entityType: "social_post", entityId: id, outcome: "succeeded", detail: `${decision === "approved" ? "Approved" : "Rejected"} social post “${post.title}”.`, metadata: { nextStatus, note: note?.trim() || null } });
  return { success: true, status: nextStatus };
}

export async function updateSocialEngagement(userId: number, id: number, input: { status: SocialEngagementStatus; assignedToUserId?: number | null }) {
  const actor = await requireCRMAccess(userId, "member");
  const db = await requireDb();
  const engagement = (await db.select().from(crmSocialEngagements).where(and(eq(crmSocialEngagements.id, id), eq(crmSocialEngagements.organizationId, actor.organization.id))).limit(1))[0];
  if (!engagement) throw new Error("Social engagement not found");
  await db.update(crmSocialEngagements).set({ status: input.status, assignedToUserId: input.assignedToUserId === undefined ? engagement.assignedToUserId : input.assignedToUserId, respondedAt: input.status === "responded" ? new Date() : engagement.respondedAt }).where(eq(crmSocialEngagements.id, id));
  await writeAuditLog(actor, { action: "social.engagement_updated", entityType: "social_engagement", entityId: id, outcome: "succeeded", detail: `Updated a ${engagement.type} from ${engagement.authorName} to ${input.status}.`, metadata: input });
  return { success: true };
}

export async function createSocialAccountSetup(userId: number, input: { platform: SocialPlatform; displayName: string; handle?: string; connectorInstallationId?: number | null }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const created = await db.insert(crmSocialAccounts).values({
    organizationId: actor.organization.id,
    connectorInstallationId: input.connectorInstallationId ?? null,
    platform: input.platform,
    displayName: input.displayName.trim(),
    handle: input.handle?.trim() || null,
    status: "configuration_needed",
    publishingEnabled: false,
    statusDetail: `Connect ${SOCIAL_PLATFORM_LABELS[input.platform]} through the server-side connector workflow before publishing is enabled.`,
    createdByUserId: userId,
  });
  const id = Number(created[0].insertId);
  await writeAuditLog(actor, { action: "social.account_setup_requested", entityType: "social_account", entityId: id, outcome: "allowed", detail: `Requested secure setup for ${SOCIAL_PLATFORM_LABELS[input.platform]} account “${input.displayName.trim()}”.` });
  return (await db.select().from(crmSocialAccounts).where(eq(crmSocialAccounts.id, id)).limit(1))[0];
}

function socialProviderPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return {} as Record<string, unknown>;
  return payload as Record<string, unknown>;
}

function socialPayloadString(payload: Record<string, unknown>, key: string, maxLength: number) {
  const value = payload[key];
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function socialPayloadNumber(payload: Record<string, unknown>, key: string) {
  const value = payload[key];
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function socialPayloadMetric(payload: Record<string, unknown>, ...keys: string[]) {
  return keys.reduce((value, key) => Math.max(value, socialPayloadNumber(payload, key)), 0);
}

function hasSocialMetricPayload(payload: Record<string, unknown>) {
  return ["impressions", "reach", "engagements", "likes", "clicks", "shares", "comments", "saves", "followersDelta", "videoViews"].some((key) => socialPayloadNumber(payload, key) > 0);
}

function socialPayloadDate(payload: Record<string, unknown>, key: string) {
  const value = payload[key];
  if (typeof value !== "string" && typeof value !== "number") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function requestSocialProviderActivation(userId: number, input: { socialAccountId: number }) {
  const actor = await requireCRMAccess(userId, "admin");
  const db = await requireDb();
  const account = (await db.select().from(crmSocialAccounts).where(and(eq(crmSocialAccounts.id, input.socialAccountId), eq(crmSocialAccounts.organizationId, actor.organization.id))).limit(1))[0];
  if (!account) throw new Error("Social account not found");
  const profile = getSocialProviderProfile(account.platform);
  if (!profile) throw new Error("This social provider is not supported by the current account registry");
  const connectorCondition = or(...profile.connectorKeys.map((connectorKey) => eq(crmConnectorInstallations.catalogKey, connectorKey)));
  const installations = await db.select().from(crmConnectorInstallations).where(and(eq(crmConnectorInstallations.organizationId, actor.organization.id), connectorCondition));
  const connectedInstallation = installations.find((installation) => installation.status === "connected" && installation.isEnabled);
  const statusDetail = connectedInstallation
    ? `${profile.label} authorization is available. Publishing remains disabled until a provider-specific server adapter and callback verification are enabled.`
    : profile.activationNote;
  const status = connectedInstallation ? "connected" as const : "configuration_needed" as const;
  await db.update(crmSocialAccounts).set({
    connectorInstallationId: connectedInstallation?.id ?? account.connectorInstallationId,
    status,
    publishingEnabled: false,
    statusDetail,
    metadata: JSON.stringify({ provider: profile.key, supportsPublishing: profile.supportsPublishing, supportsWebhooks: profile.supportsWebhooks, supportsReporting: profile.supportsReporting, activationRequestedAt: new Date().toISOString() }),
  }).where(eq(crmSocialAccounts.id, account.id));
  await db.insert(crmSocialReportingSyncs).values({
    organizationId: actor.organization.id,
    socialAccountId: account.id,
    provider: account.platform,
    status: connectedInstallation && profile.supportsReporting ? "ready" : "not_configured",
    nextSyncAt: connectedInstallation && profile.supportsReporting ? new Date() : null,
    sourceDetail: connectedInstallation ? "Provider authorization detected; reporting sync awaits a verified server-side adapter." : "No provider authorization is connected for this account.",
  }).onDuplicateKeyUpdate({ set: {
    status: connectedInstallation && profile.supportsReporting ? "ready" : "not_configured",
    nextSyncAt: connectedInstallation && profile.supportsReporting ? new Date() : null,
    lastError: null,
    sourceDetail: connectedInstallation ? "Provider authorization detected; reporting sync awaits a verified server-side adapter." : "No provider authorization is connected for this account.",
  } });
  await writeAuditLog(actor, { action: "social.account_activation_requested", entityType: "social_account", entityId: account.id, outcome: connectedInstallation ? "allowed" : "queued", detail: statusDetail, metadata: { provider: profile.key, connectorKeys: profile.connectorKeys } });
  return { success: true, status, publishingEnabled: false, statusDetail, provider: profile.key };
}

export async function ingestSocialProviderEvent(input: { organizationId: number; provider: SocialPlatform; socialAccountId?: number | null; eventType: string; externalEventId?: string; payload: unknown; source: "webhook" | "provider_sync" }) {
  const db = await requireDb();
  const profile = getSocialProviderProfile(input.provider);
  if (!profile) throw new Error("Unsupported social provider");
  if (input.source === "webhook" && !profile.supportsWebhooks) throw new Error(`${profile.label} does not have a verified inbound webhook profile in this workspace.`);
  const payload = socialProviderPayload(input.payload);
  const externalEventId = input.externalEventId?.trim().slice(0, 255) || socialPayloadString(payload, "id", 255) || null;
  if (externalEventId) {
    const duplicate = (await db.select({ id: crmSocialProviderEvents.id }).from(crmSocialProviderEvents).where(and(eq(crmSocialProviderEvents.organizationId, input.organizationId), eq(crmSocialProviderEvents.provider, input.provider), eq(crmSocialProviderEvents.externalEventId, externalEventId))).limit(1))[0];
    if (duplicate) return { duplicate: true, eventId: duplicate.id, mappingStatus: "ignored" as const };
  }
  let socialAccountId = input.socialAccountId ?? null;
  if (socialAccountId) {
    const account = (await db.select({ id: crmSocialAccounts.id }).from(crmSocialAccounts).where(and(eq(crmSocialAccounts.id, socialAccountId), eq(crmSocialAccounts.organizationId, input.organizationId), eq(crmSocialAccounts.platform, input.provider))).limit(1))[0];
    if (!account) throw new Error("The social account is not available for this provider event.");
  }
  const payloadHash = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  const sanitizedPayload = JSON.stringify({ id: externalEventId, authorName: socialPayloadString(payload, "authorName", 160), authorHandle: socialPayloadString(payload, "authorHandle", 160), content: socialPayloadString(payload, "content", 2000), occurredAt: socialPayloadString(payload, "occurredAt", 64) });
  const created = await db.insert(crmSocialProviderEvents).values({
    organizationId: input.organizationId,
    socialAccountId,
    provider: input.provider,
    eventType: input.eventType.trim().slice(0, 160),
    externalEventId,
    payloadHash,
    sanitizedPayload,
    occurredAt: socialPayloadDate(payload, "occurredAt"),
  });
  const eventId = Number(created[0].insertId);
  const eventType = input.eventType.toLowerCase();
  const engagementType = ["comment", "message", "mention", "reply", "review"].find((type) => eventType.includes(type)) as SocialEngagementType | undefined;
  if (engagementType) {
    await db.insert(crmSocialEngagements).values({
      organizationId: input.organizationId,
      socialAccountId,
      type: engagementType,
      authorName: socialPayloadString(payload, "authorName", 160) || "Unknown author",
      authorHandle: socialPayloadString(payload, "authorHandle", 160) || null,
      content: socialPayloadString(payload, "content", 10_000) || "Provider event received without message content.",
      priority: eventType.includes("urgent") ? "urgent" : "normal",
      externalEngagementRef: externalEventId,
      receivedAt: socialPayloadDate(payload, "occurredAt") ?? new Date(),
    });
  }
  const hasMetrics = eventType.includes("metric") || eventType.includes("insight") || eventType.includes("report") || hasSocialMetricPayload(payload);
  if (hasMetrics) {
    const periodStart = socialPayloadDate(payload, "periodStart") ?? new Date();
    const periodEnd = socialPayloadDate(payload, "periodEnd") ?? periodStart;
    await db.insert(crmSocialMetrics).values({
      organizationId: input.organizationId, socialAccountId, platform: input.provider, periodStart, periodEnd,
      impressions: socialPayloadMetric(payload, "impressions"), reach: socialPayloadMetric(payload, "reach"), engagements: socialPayloadMetric(payload, "engagements", "likes"), clicks: socialPayloadMetric(payload, "clicks"), shares: socialPayloadMetric(payload, "shares"), comments: socialPayloadMetric(payload, "comments"), saves: socialPayloadMetric(payload, "saves"), followersDelta: socialPayloadMetric(payload, "followersDelta", "followerDelta", "followers_change"), videoViews: socialPayloadMetric(payload, "videoViews", "views"), source: input.source === "webhook" ? "webhook" : "provider_sync",
    });
    if (socialAccountId) await db.update(crmSocialReportingSyncs).set({ status: "fresh", lastSyncedAt: new Date(), latestMetricAt: periodEnd, nextSyncAt: new Date(Date.now() + 6 * 60 * 60 * 1000), lastError: null, sourceDetail: `${profile.label} metrics were received through ${input.source === "webhook" ? "a verified callback" : "the provider synchronization adapter"}.` }).where(and(eq(crmSocialReportingSyncs.socialAccountId, socialAccountId), eq(crmSocialReportingSyncs.provider, input.provider)));
  }
  await db.update(crmSocialProviderEvents).set({ mappingStatus: engagementType || hasMetrics ? "mapped" : "ignored", detail: engagementType ? `Mapped ${engagementType} to the social inbox.` : hasMetrics ? "Mapped provider performance metrics to social reporting." : "Recorded provider event without a configured inbox mapping.", processedAt: new Date() }).where(eq(crmSocialProviderEvents.id, eventId));
  await db.insert(crmAuditLogs).values({ organizationId: input.organizationId, actorUserId: null, actorType: "system", entityType: "social_provider_event", entityId: String(eventId), action: "social.provider_event_mapped", outcome: "succeeded", detail: `Processed ${profile.label} provider event “${input.eventType}”.`, metadata: JSON.stringify({ provider: input.provider, source: input.source, externalEventId }) });
  return { duplicate: false, eventId, mappingStatus: engagementType || hasMetrics ? "mapped" as const : "ignored" as const };
}

export async function processSocialReportingFreshness(limit = 24) {
  const db = await getDb();
  if (!db) return { stale: 0 };
  const now = new Date();
  const due = await db.select().from(crmSocialReportingSyncs).where(and(or(eq(crmSocialReportingSyncs.status, "fresh"), eq(crmSocialReportingSyncs.status, "ready")), lte(crmSocialReportingSyncs.nextSyncAt, now))).limit(limit);
  for (const sync of due) {
    await db.update(crmSocialReportingSyncs).set({ status: "stale", lastError: "A verified provider reporting adapter has not refreshed this account yet.", sourceDetail: "Reporting data is awaiting a verified provider synchronization.", nextSyncAt: new Date(now.getTime() + 60 * 60 * 1000) }).where(eq(crmSocialReportingSyncs.id, sync.id));
  }
  return { stale: due.length };
}

export async function getSocialAnalytics(userId: number, input: { range: "7d" | "30d" | "90d" }) {
  const actor = await requireCRMAccess(userId, "viewer");
  const db = await requireDb();
  const start = socialWindowStart(input.range);
  const [metrics, posts, engagements, reportingSyncs, accounts] = await Promise.all([
    db.select().from(crmSocialMetrics).where(and(eq(crmSocialMetrics.organizationId, actor.organization.id), gte(crmSocialMetrics.periodStart, start))).orderBy(asc(crmSocialMetrics.periodStart)),
    db.select().from(crmSocialPosts).where(and(eq(crmSocialPosts.organizationId, actor.organization.id), gte(crmSocialPosts.createdAt, start))).orderBy(desc(crmSocialPosts.createdAt)),
    db.select().from(crmSocialEngagements).where(and(eq(crmSocialEngagements.organizationId, actor.organization.id), gte(crmSocialEngagements.receivedAt, start))).orderBy(desc(crmSocialEngagements.receivedAt)),
    db.select().from(crmSocialReportingSyncs).where(eq(crmSocialReportingSyncs.organizationId, actor.organization.id)),
    db.select({ id: crmSocialAccounts.id, displayName: crmSocialAccounts.displayName }).from(crmSocialAccounts).where(eq(crmSocialAccounts.organizationId, actor.organization.id)),
  ]);
  const totals = metrics.reduce((summary, metric) => ({
    impressions: summary.impressions + metric.impressions,
    reach: summary.reach + metric.reach,
    engagements: summary.engagements + metric.engagements,
    clicks: summary.clicks + metric.clicks,
    followersDelta: summary.followersDelta + metric.followersDelta,
  }), { impressions: 0, reach: 0, engagements: 0, clicks: 0, followersDelta: 0 });
  const engagementRate = totals.impressions > 0 ? Number(((totals.engagements / totals.impressions) * 100).toFixed(2)) : 0;
  const byPlatform = SOCIAL_PLATFORM_VALUES.map((platform) => {
    const items = metrics.filter((metric) => metric.platform === platform);
    return { platform, label: SOCIAL_PLATFORM_LABELS[platform], impressions: items.reduce((sum, metric) => sum + metric.impressions, 0), engagements: items.reduce((sum, metric) => sum + metric.engagements, 0), clicks: items.reduce((sum, metric) => sum + metric.clicks, 0) };
  });
  const reporting = reportingSyncs.map((sync) => ({ socialAccountId: sync.socialAccountId, platform: sync.provider, accountName: accounts.find((account) => account.id === sync.socialAccountId)?.displayName ?? SOCIAL_PLATFORM_LABELS[sync.provider], status: sync.status, lastSyncedAt: sync.lastSyncedAt, latestMetricAt: sync.latestMetricAt, nextSyncAt: sync.nextSyncAt, sourceDetail: sync.sourceDetail }));
  return { range: input.range, startAt: start, totals: { ...totals, engagementRate, publishedPosts: posts.filter((post) => post.status === "published").length, incomingEngagements: engagements.length }, byPlatform, reporting, metrics };
}
