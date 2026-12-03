import { boolean, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/** Core user table backing the Manus OAuth flow. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const crmOrganizations = mysqlTable("crmOrganizations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  createdByUserId: int("createdByUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const crmOrgMembers = mysqlTable("crmOrgMembers", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["owner", "admin", "member", "viewer"]).default("member").notNull(),
  status: mysqlEnum("status", ["invited", "active", "suspended"]).default("active").notNull(),
  invitedByUserId: int("invitedByUserId"),
  joinedAt: timestamp("joinedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmOrgMembers_organization_user_unique").on(table.organizationId, table.userId),
  index("crmOrgMembers_user_idx").on(table.userId),
]);

export const crmOrgInvitations = mysqlTable("crmOrgInvitations", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  role: mysqlEnum("role", ["admin", "member", "viewer"]).default("member").notNull(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  status: mysqlEnum("status", ["pending", "accepted", "revoked", "expired"]).default("pending").notNull(),
  invitedByUserId: int("invitedByUserId").notNull(),
  acceptedByUserId: int("acceptedByUserId"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmOrgInvitations_org_status_idx").on(table.organizationId, table.status),
  index("crmOrgInvitations_email_idx").on(table.email),
]);

/** Existing CRM tables retain userId for backward compatibility; organizationId scopes new collaboration data. */
export const crmContacts = mysqlTable("crmContacts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  ownerUserId: int("ownerUserId"),
  name: varchar("name", { length: 160 }).notNull(),
  initials: varchar("initials", { length: 8 }).notNull(),
  role: varchar("role", { length: 160 }).notNull(),
  company: varchar("company", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 48 }),
  tags: text("tags").notNull(),
  lastActivity: text("lastActivity").notNull(),
  nextAction: text("nextAction").notNull(),
  summary: text("summary").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmContacts_org_updated_idx").on(table.organizationId, table.updatedAt),
  index("crmContacts_owner_idx").on(table.ownerUserId),
]);

export const crmDeals = mysqlTable("crmDeals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  ownerUserId: int("ownerUserId"),
  contactId: int("contactId"),
  name: varchar("name", { length: 180 }).notNull(),
  company: varchar("company", { length: 160 }).notNull(),
  value: int("value").notNull(),
  owner: varchar("owner", { length: 120 }).notNull(),
  stage: mysqlEnum("stage", ["New Lead", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"]).notNull(),
  nextAction: text("nextAction").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("crmDeals_org_updated_idx").on(table.organizationId, table.updatedAt),
  index("crmDeals_org_stage_idx").on(table.organizationId, table.stage),
]);

export const crmTasks = mysqlTable("crmTasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  ownerUserId: int("ownerUserId"),
  contactId: int("contactId").notNull(),
  dealId: int("dealId"),
  title: varchar("title", { length: 255 }).notNull(),
  owner: varchar("owner", { length: 120 }).notNull(),
  dueAt: timestamp("dueAt"),
  dueLabel: varchar("dueLabel", { length: 80 }).notNull(),
  status: mysqlEnum("status", ["overdue", "today", "upcoming", "complete"]).notNull().default("upcoming"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmTasks_org_status_idx").on(table.organizationId, table.status),
  index("crmTasks_org_updated_idx").on(table.organizationId, table.updatedAt),
]);

export const crmActivities = mysqlTable("crmActivities", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  actorUserId: int("actorUserId"),
  contactId: int("contactId"),
  dealId: int("dealId"),
  taskId: int("taskId"),
  followUpId: int("followUpId"),
  eventType: varchar("eventType", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  detail: text("detail").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("crmActivities_org_created_idx").on(table.organizationId, table.createdAt),
  index("crmActivities_contact_created_idx").on(table.contactId, table.createdAt),
]);

export const crmFollowUps = mysqlTable("crmFollowUps", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId"),
  createdByUserId: int("createdByUserId"),
  approvedByUserId: int("approvedByUserId"),
  contactId: int("contactId").notNull(),
  dealId: int("dealId"),
  channel: mysqlEnum("channel", ["gmail", "whatsapp"]).notNull(),
  recipient: varchar("recipient", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 255 }),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["pending_review", "approved", "rejected", "delivered", "failed"]).notNull().default("pending_review"),
  deliveryDetail: text("deliveryDetail"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmFollowUps_org_status_idx").on(table.organizationId, table.status),
]);

export const crmImportBatches = mysqlTable("crmImportBatches", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["draft", "validated", "importing", "completed", "failed"]).default("draft").notNull(),
  mapping: text("mapping").notNull(),
  assignment: text("assignment").notNull(),
  totalRows: int("totalRows").default(0).notNull(),
  importedRows: int("importedRows").default(0).notNull(),
  rejectedRows: int("rejectedRows").default(0).notNull(),
  errors: text("errors"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [index("crmImportBatches_org_created_idx").on(table.organizationId, table.createdAt)]);

export const crmAutomationRules = mysqlTable("crmAutomationRules", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  updatedByUserId: int("updatedByUserId"),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["draft", "active", "paused", "archived"]).default("draft").notNull(),
  triggerType: mysqlEnum("triggerType", ["new_contact", "deal_stage_change", "task_overdue", "form_submission", "webhook", "schedule"]).notNull(),
  conditions: text("conditions").notNull(),
  actions: text("actions").notNull(),
  requiresApproval: boolean("requiresApproval").default(true).notNull(),
  scheduleCron: varchar("scheduleCron", { length: 120 }),
  heartbeatTaskUid: varchar("heartbeatTaskUid", { length: 160 }),
  lastRunAt: timestamp("lastRunAt"),
  nextRunAt: timestamp("nextRunAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmAutomationRules_org_status_idx").on(table.organizationId, table.status),
  index("crmAutomationRules_org_trigger_idx").on(table.organizationId, table.triggerType),
]);

/** Review records for AI-generated workflow drafts. These records never authorize external execution. */
export const crmAIProposals = mysqlTable("crmAIProposals", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  reviewedByUserId: int("reviewedByUserId"),
  prompt: text("prompt").notNull(),
  transcript: text("transcript"),
  proposal: text("proposal").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "draft_created"]).default("pending").notNull(),
  reviewNote: text("reviewNote"),
  draftRuleId: int("draftRuleId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmAIProposals_org_status_created_idx").on(table.organizationId, table.status, table.createdAt),
  index("crmAIProposals_creator_created_idx").on(table.createdByUserId, table.createdAt),
  index("crmAIProposals_draft_rule_idx").on(table.draftRuleId),
]);

export const crmAutomationRuns = mysqlTable("crmAutomationRuns", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  ruleId: int("ruleId").notNull(),
  initiatedByUserId: int("initiatedByUserId"),
  status: mysqlEnum("status", ["queued", "running", "succeeded", "needs_approval", "failed", "cancelled"]).default("queued").notNull(),
  triggerEvent: text("triggerEvent").notNull(),
  inputSnapshot: text("inputSnapshot").notNull(),
  result: text("result"),
  errorDetail: text("errorDetail"),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmAutomationRuns_org_created_idx").on(table.organizationId, table.createdAt),
  index("crmAutomationRuns_rule_created_idx").on(table.ruleId, table.createdAt),
]);

/** Schedule metadata. Individual action executions live in crmJobQueue. */
export const crmAutomationJobs = mysqlTable("crmAutomationJobs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  ruleId: int("ruleId").notNull(),
  jobKind: mysqlEnum("jobKind", ["schedule", "retry_sweep", "reconciliation"]).default("schedule").notNull(),
  cronExpression: varchar("cronExpression", { length: 120 }),
  heartbeatTaskUid: varchar("heartbeatTaskUid", { length: 160 }),
  enabled: boolean("enabled").default(true).notNull(),
  lastExecutedAt: timestamp("lastExecutedAt"),
  nextExecutionAt: timestamp("nextExecutionAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [index("crmAutomationJobs_rule_idx").on(table.ruleId)]);

export const crmJobQueue = mysqlTable("crmJobQueue", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  ruleId: int("ruleId"),
  runId: int("runId"),
  actionType: varchar("actionType", { length: 80 }).notNull(),
  payload: text("payload").notNull(),
  status: mysqlEnum("status", ["queued", "processing", "retry_wait", "awaiting_approval", "completed", "failed", "dead_letter", "cancelled"]).default("queued").notNull(),
  attempts: int("attempts").default(0).notNull(),
  maxAttempts: int("maxAttempts").default(3).notNull(),
  availableAt: timestamp("availableAt").defaultNow().notNull(),
  lockedAt: timestamp("lockedAt"),
  leaseId: varchar("leaseId", { length: 80 }),
  requiresApproval: boolean("requiresApproval").default(false).notNull(),
  approvedByUserId: int("approvedByUserId"),
  approvedAt: timestamp("approvedAt"),
  lastError: text("lastError"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmJobQueue_status_available_idx").on(table.status, table.availableAt),
  index("crmJobQueue_org_created_idx").on(table.organizationId, table.createdAt),
  index("crmJobQueue_run_idx").on(table.runId),
]);

export const crmDeadLetterQueue = mysqlTable("crmDeadLetterQueue", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  jobId: int("jobId").notNull(),
  reason: text("reason").notNull(),
  payload: text("payload").notNull(),
  status: mysqlEnum("status", ["open", "requeued", "discarded"]).default("open").notNull(),
  resolvedByUserId: int("resolvedByUserId"),
  resolvedAt: timestamp("resolvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmDeadLetterQueue_job_unique").on(table.jobId),
  index("crmDeadLetterQueue_org_status_idx").on(table.organizationId, table.status),
]);

export const crmAuditLogs = mysqlTable("crmAuditLogs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  actorUserId: int("actorUserId"),
  actorType: mysqlEnum("actorType", ["user", "system", "webhook"]).default("user").notNull(),
  entityType: varchar("entityType", { length: 80 }).notNull(),
  entityId: varchar("entityId", { length: 80 }),
  action: varchar("action", { length: 120 }).notNull(),
  outcome: mysqlEnum("outcome", ["allowed", "denied", "succeeded", "failed", "queued"]).notNull(),
  detail: text("detail").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("crmAuditLogs_org_created_idx").on(table.organizationId, table.createdAt),
  index("crmAuditLogs_entity_idx").on(table.entityType, table.entityId),
]);

/** A status-only connector installation. Provider credentials never enter this table. */
export const crmConnectorInstallations = mysqlTable("crmConnectorInstallations", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  catalogKey: varchar("catalogKey", { length: 160 }).notNull(),
  connectorName: varchar("connectorName", { length: 160 }).notNull(),
  category: varchar("category", { length: 160 }).notNull(),
  connectionMode: mysqlEnum("connectionMode", ["manus_api", "server_secret", "provider_oauth", "webhook"]).notNull(),
  status: mysqlEnum("status", ["not_connected", "configuration_needed", "connected", "paused", "error"]).default("not_connected").notNull(),
  isEnabled: boolean("isEnabled").default(false).notNull(),
  configuredByUserId: int("configuredByUserId"),
  lastCheckedAt: timestamp("lastCheckedAt"),
  statusDetail: text("statusDetail"),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmConnectorInstallations_org_catalog_unique").on(table.organizationId, table.catalogKey),
  index("crmConnectorInstallations_org_category_idx").on(table.organizationId, table.category),
]);

/** One-time, hashed authorization states. Raw state values never persist. */
export const crmConnectorOAuthStates = mysqlTable("crmConnectorOAuthStates", {
  id: int("id").autoincrement().primaryKey(),
  stateHash: varchar("stateHash", { length: 128 }).notNull().unique(),
  organizationId: int("organizationId").notNull(),
  initiatedByUserId: int("initiatedByUserId").notNull(),
  catalogKey: varchar("catalogKey", { length: 160 }).notNull(),
  returnUrl: text("returnUrl").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  consumedAt: timestamp("consumedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  index("crmConnectorOAuthStates_org_connector_idx").on(table.organizationId, table.catalogKey),
  index("crmConnectorOAuthStates_expiry_idx").on(table.expiresAt),
]);

/** Provider tokens are encrypted at rest and never returned through the mobile API. */
export const crmConnectorCredentialVault = mysqlTable("crmConnectorCredentialVault", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  connectorInstallationId: int("connectorInstallationId").notNull().unique(),
  providerKey: varchar("providerKey", { length: 160 }).notNull(),
  encryptedPayload: text("encryptedPayload").notNull(),
  initializationVector: varchar("initializationVector", { length: 64 }).notNull(),
  authenticationTag: varchar("authenticationTag", { length: 64 }).notNull(),
  scopes: text("scopes"),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmConnectorCredentialVault_org_provider_idx").on(table.organizationId, table.providerKey),
]);

/** Inbound endpoints store only a one-way shared-secret hash, never provider keys or raw secrets. */
export const crmWebhookEndpoints = mysqlTable("crmWebhookEndpoints", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  connectorInstallationId: int("connectorInstallationId"),
  providerKey: varchar("providerKey", { length: 160 }).notNull(),
  endpointKey: varchar("endpointKey", { length: 96 }).notNull().unique(),
  secretHash: varchar("secretHash", { length: 128 }).notNull(),
  status: mysqlEnum("status", ["active", "paused", "revoked"]).default("active").notNull(),
  allowedEventTypes: text("allowedEventTypes").notNull(),
  receivedCount: int("receivedCount").default(0).notNull(),
  lastReceivedAt: timestamp("lastReceivedAt"),
  createdByUserId: int("createdByUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmWebhookEndpoints_org_provider_idx").on(table.organizationId, table.providerKey),
]);

/** Social account status only. Provider tokens remain in the approved server-side connector boundary. */
export const crmSocialAccounts = mysqlTable("crmSocialAccounts", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  connectorInstallationId: int("connectorInstallationId"),
  platform: mysqlEnum("platform", ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]).notNull(),
  displayName: varchar("displayName", { length: 160 }).notNull(),
  handle: varchar("handle", { length: 160 }),
  externalAccountRef: varchar("externalAccountRef", { length: 255 }),
  status: mysqlEnum("status", ["not_connected", "configuration_needed", "connected", "paused", "error"]).default("not_connected").notNull(),
  publishingEnabled: boolean("publishingEnabled").default(false).notNull(),
  statusDetail: text("statusDetail"),
  metadata: text("metadata"),
  lastSyncedAt: timestamp("lastSyncedAt"),
  createdByUserId: int("createdByUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialAccounts_org_platform_idx").on(table.organizationId, table.platform),
  index("crmSocialAccounts_connector_idx").on(table.connectorInstallationId),
]);

export const crmSocialCampaigns = mysqlTable("crmSocialCampaigns", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  name: varchar("name", { length: 180 }).notNull(),
  objective: mysqlEnum("objective", ["awareness", "engagement", "traffic", "leads", "sales", "retention"]).default("engagement").notNull(),
  status: mysqlEnum("status", ["draft", "active", "paused", "completed", "archived"]).default("draft").notNull(),
  ownerUserId: int("ownerUserId").notNull(),
  color: varchar("color", { length: 12 }).default("#13B8A6").notNull(),
  startAt: timestamp("startAt"),
  endAt: timestamp("endAt"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialCampaigns_org_status_idx").on(table.organizationId, table.status),
  index("crmSocialCampaigns_org_dates_idx").on(table.organizationId, table.startAt),
]);

export const crmSocialPosts = mysqlTable("crmSocialPosts", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  campaignId: int("campaignId"),
  socialAccountId: int("socialAccountId"),
  createdByUserId: int("createdByUserId").notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  body: text("body").notNull(),
  platforms: text("platforms").notNull(),
  format: mysqlEnum("format", ["text", "image", "carousel", "video", "story", "reel", "short"]).default("text").notNull(),
  mediaUrls: text("mediaUrls").notNull(),
  status: mysqlEnum("status", ["draft", "pending_approval", "approved", "scheduled", "queued_for_dispatch", "publishing", "published", "failed", "rejected"]).default("draft").notNull(),
  requiresApproval: boolean("requiresApproval").default(true).notNull(),
  scheduledAt: timestamp("scheduledAt"),
  publishedAt: timestamp("publishedAt"),
  approvedByUserId: int("approvedByUserId"),
  approvedAt: timestamp("approvedAt"),
  approvalNote: text("approvalNote"),
  externalPostRef: varchar("externalPostRef", { length: 255 }),
  failureDetail: text("failureDetail"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialPosts_org_status_schedule_idx").on(table.organizationId, table.status, table.scheduledAt),
  index("crmSocialPosts_campaign_idx").on(table.campaignId),
  index("crmSocialPosts_account_idx").on(table.socialAccountId),
]);

export const crmSocialPostApprovals = mysqlTable("crmSocialPostApprovals", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  postId: int("postId").notNull(),
  requestedByUserId: int("requestedByUserId").notNull(),
  decidedByUserId: int("decidedByUserId"),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "revoked"]).default("pending").notNull(),
  note: text("note"),
  decidedAt: timestamp("decidedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialPostApprovals_org_status_idx").on(table.organizationId, table.status),
  index("crmSocialPostApprovals_post_idx").on(table.postId),
]);

export const crmSocialEngagements = mysqlTable("crmSocialEngagements", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  socialAccountId: int("socialAccountId"),
  socialPostId: int("socialPostId"),
  assignedToUserId: int("assignedToUserId"),
  type: mysqlEnum("type", ["comment", "message", "mention", "reply", "review"]).notNull(),
  authorName: varchar("authorName", { length: 160 }).notNull(),
  authorHandle: varchar("authorHandle", { length: 160 }),
  content: text("content").notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high", "urgent"]).default("normal").notNull(),
  status: mysqlEnum("status", ["new", "open", "responded", "resolved", "archived"]).default("new").notNull(),
  externalEngagementRef: varchar("externalEngagementRef", { length: 255 }),
  receivedAt: timestamp("receivedAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialEngagements_org_status_received_idx").on(table.organizationId, table.status, table.receivedAt),
  index("crmSocialEngagements_post_idx").on(table.socialPostId),
]);

export const crmSocialMetrics = mysqlTable("crmSocialMetrics", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  socialAccountId: int("socialAccountId"),
  campaignId: int("campaignId"),
  socialPostId: int("socialPostId"),
  platform: mysqlEnum("platform", ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]).notNull(),
  periodStart: timestamp("periodStart").notNull(),
  periodEnd: timestamp("periodEnd").notNull(),
  impressions: int("impressions").default(0).notNull(),
  reach: int("reach").default(0).notNull(),
  engagements: int("engagements").default(0).notNull(),
  clicks: int("clicks").default(0).notNull(),
  shares: int("shares").default(0).notNull(),
  comments: int("comments").default(0).notNull(),
  saves: int("saves").default(0).notNull(),
  followersDelta: int("followersDelta").default(0).notNull(),
  videoViews: int("videoViews").default(0).notNull(),
  source: mysqlEnum("source", ["manual", "provider_sync", "webhook"]).default("manual").notNull(),
  collectedAt: timestamp("collectedAt").defaultNow().notNull(),
}, (table) => [
  index("crmSocialMetrics_org_period_idx").on(table.organizationId, table.periodStart),
  index("crmSocialMetrics_post_idx").on(table.socialPostId),
]);

/** Files are stored in managed object storage; this table contains metadata and access references only. */
export const crmSocialMediaAssets = mysqlTable("crmSocialMediaAssets", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  uploadedByUserId: int("uploadedByUserId").notNull(),
  storageKey: varchar("storageKey", { length: 512 }).notNull().unique(),
  storageUrl: varchar("storageUrl", { length: 2048 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  mimeType: varchar("mimeType", { length: 128 }).notNull(),
  kind: mysqlEnum("kind", ["image", "video", "document"]).notNull(),
  bytes: int("bytes").notNull(),
  width: int("width"),
  height: int("height"),
  durationSeconds: int("durationSeconds"),
  altText: varchar("altText", { length: 500 }),
  status: mysqlEnum("status", ["active", "archived", "deleted"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialMediaAssets_org_status_idx").on(table.organizationId, table.status),
]);

export const crmSocialPostAssets = mysqlTable("crmSocialPostAssets", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  postId: int("postId").notNull(),
  assetId: int("assetId").notNull(),
  position: int("position").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("crmSocialPostAssets_post_asset_unique").on(table.postId, table.assetId),
  index("crmSocialPostAssets_org_post_idx").on(table.organizationId, table.postId),
]);

export const crmSocialContentTemplates = mysqlTable("crmSocialContentTemplates", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  name: varchar("name", { length: 180 }).notNull(),
  category: varchar("category", { length: 96 }).default("General").notNull(),
  body: text("body").notNull(),
  suggestedFormat: mysqlEnum("suggestedFormat", ["text", "image", "carousel", "video", "story", "reel", "short"]).default("text").notNull(),
  suggestedPlatforms: text("suggestedPlatforms").notNull(),
  status: mysqlEnum("status", ["active", "archived"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialContentTemplates_org_status_idx").on(table.organizationId, table.status),
]);

export const crmSocialCampaignBriefs = mysqlTable("crmSocialCampaignBriefs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  campaignId: int("campaignId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  targetAudience: text("targetAudience"),
  keyMessage: text("keyMessage"),
  callToAction: text("callToAction"),
  voiceAndTone: text("voiceAndTone"),
  keywords: text("keywords").notNull(),
  approvalDeadlineAt: timestamp("approvalDeadlineAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmSocialCampaignBriefs_campaign_unique").on(table.campaignId),
  index("crmSocialCampaignBriefs_org_deadline_idx").on(table.organizationId, table.approvalDeadlineAt),
]);

/** Reminders are in-product, auditable signals; they do not send external communications without separate approval. */
export const crmSocialApprovalReminders = mysqlTable("crmSocialApprovalReminders", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  postId: int("postId").notNull(),
  createdByUserId: int("createdByUserId").notNull(),
  dueAt: timestamp("dueAt").notNull(),
  status: mysqlEnum("status", ["pending", "due", "acknowledged", "cancelled"]).default("pending").notNull(),
  note: varchar("note", { length: 500 }),
  acknowledgedByUserId: int("acknowledgedByUserId"),
  acknowledgedAt: timestamp("acknowledgedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  index("crmSocialApprovalReminders_org_status_due_idx").on(table.organizationId, table.status, table.dueAt),
  index("crmSocialApprovalReminders_post_idx").on(table.postId),
]);

/** Sanitized provider event metadata supports idempotent mapping without retaining tokens or raw provider credentials. */
export const crmSocialProviderEvents = mysqlTable("crmSocialProviderEvents", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  socialAccountId: int("socialAccountId"),
  provider: mysqlEnum("provider", ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]).notNull(),
  eventType: varchar("eventType", { length: 160 }).notNull(),
  externalEventId: varchar("externalEventId", { length: 255 }),
  payloadHash: varchar("payloadHash", { length: 128 }).notNull(),
  sanitizedPayload: text("sanitizedPayload"),
  mappingStatus: mysqlEnum("mappingStatus", ["received", "mapped", "ignored", "rejected"]).default("received").notNull(),
  detail: text("detail"),
  occurredAt: timestamp("occurredAt"),
  receivedAt: timestamp("receivedAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
}, (table) => [
  uniqueIndex("crmSocialProviderEvents_provider_external_unique").on(table.organizationId, table.provider, table.externalEventId),
  index("crmSocialProviderEvents_org_provider_received_idx").on(table.organizationId, table.provider, table.receivedAt),
]);

export const crmSocialReportingSyncs = mysqlTable("crmSocialReportingSyncs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  socialAccountId: int("socialAccountId").notNull(),
  provider: mysqlEnum("provider", ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]).notNull(),
  status: mysqlEnum("status", ["not_configured", "ready", "syncing", "fresh", "stale", "error"]).default("not_configured").notNull(),
  lastSyncedAt: timestamp("lastSyncedAt"),
  latestMetricAt: timestamp("latestMetricAt"),
  nextSyncAt: timestamp("nextSyncAt"),
  lastError: text("lastError"),
  sourceDetail: varchar("sourceDetail", { length: 300 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => [
  uniqueIndex("crmSocialReportingSyncs_account_provider_unique").on(table.socialAccountId, table.provider),
  index("crmSocialReportingSyncs_org_status_idx").on(table.organizationId, table.status),
]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type CRMOrganization = typeof crmOrganizations.$inferSelect;
export type CRMOrgMember = typeof crmOrgMembers.$inferSelect;
export type CRMOrgInvitation = typeof crmOrgInvitations.$inferSelect;
export type CRMContact = typeof crmContacts.$inferSelect;
export type CRMDeal = typeof crmDeals.$inferSelect;
export type CRMTask = typeof crmTasks.$inferSelect;
export type CRMActivity = typeof crmActivities.$inferSelect;
export type CRMFollowUp = typeof crmFollowUps.$inferSelect;
export type CRMAutomationRule = typeof crmAutomationRules.$inferSelect;
export type CRMAutomationRun = typeof crmAutomationRuns.$inferSelect;
export type CRMJobQueueItem = typeof crmJobQueue.$inferSelect;
export type CRMConnectorInstallation = typeof crmConnectorInstallations.$inferSelect;
export type CRMWebhookEndpoint = typeof crmWebhookEndpoints.$inferSelect;
export type CRMSocialAccount = typeof crmSocialAccounts.$inferSelect;
export type CRMSocialCampaign = typeof crmSocialCampaigns.$inferSelect;
export type CRMSocialPost = typeof crmSocialPosts.$inferSelect;
export type CRMSocialPostApproval = typeof crmSocialPostApprovals.$inferSelect;
export type CRMSocialEngagement = typeof crmSocialEngagements.$inferSelect;
export type CRMSocialMetric = typeof crmSocialMetrics.$inferSelect;
export type CRMSocialMediaAsset = typeof crmSocialMediaAssets.$inferSelect;
export type CRMSocialPostAsset = typeof crmSocialPostAssets.$inferSelect;
export type CRMSocialContentTemplate = typeof crmSocialContentTemplates.$inferSelect;
export type CRMSocialCampaignBrief = typeof crmSocialCampaignBriefs.$inferSelect;
export type CRMSocialApprovalReminder = typeof crmSocialApprovalReminders.$inferSelect;
export type CRMSocialProviderEvent = typeof crmSocialProviderEvents.$inferSelect;
export type CRMSocialReportingSync = typeof crmSocialReportingSyncs.$inferSelect;
