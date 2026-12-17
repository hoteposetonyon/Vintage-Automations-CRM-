import { COOKIE_NAME } from "../shared/const.js";
import { z } from "zod";
import * as db from "./db";
import { createAssistantProposal } from "./ai-automation";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { crmProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { transcribeAudio } from "./_core/voiceTranscription";
import { storageGetSignedUrl, storagePut } from "./storage";

const dealStageSchema = z.enum(["New Lead", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"]);
const contactInputSchema = z.object({
  name: z.string().min(1).max(160),
  role: z.string().min(1).max(160),
  company: z.string().min(1).max(160),
  email: z.string().email().max(320),
  phone: z.string().max(80).optional().nullable(),
  tags: z.array(z.string().min(1).max(40)).max(12),
  nextAction: z.string().min(1).max(1000),
  summary: z.string().min(1).max(3000),
});
const automationConditionSchema = z.object({ field: z.string().min(1).max(80), operator: z.enum(["equals", "not_equals", "contains", "exists"]), value: z.string().max(240).optional() });
const automationActionSchema = z.object({ type: z.enum(["record_audit", "create_task", "move_deal", "send_follow_up", "call_webhook"]), label: z.string().max(240).optional(), value: z.string().max(240).optional(), policy: z.enum(["automatic", "approval", "excluded"]).optional(), requiresApproval: z.boolean().optional() });
const automationRuleInputSchema = z.object({ name: z.string().min(2).max(160), description: z.string().max(1200).optional(), status: z.enum(["draft", "active", "paused"]).optional(), triggerType: z.enum(["new_contact", "deal_stage_change", "task_overdue", "form_submission", "webhook", "schedule"]), conditions: z.array(automationConditionSchema).max(12), actions: z.array(automationActionSchema).min(1).max(12), requiresApproval: z.boolean(), scheduleCron: z.string().max(120).optional() });
const socialPlatformSchema = z.enum(["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"]);
const socialFormatSchema = z.enum(["text", "image", "carousel", "video", "story", "reel", "short"]);
const socialCampaignObjectiveSchema = z.enum(["awareness", "engagement", "traffic", "leads", "sales", "retention"]);
const socialCampaignStatusSchema = z.enum(["draft", "active", "paused", "completed", "archived"]);
const socialEngagementStatusSchema = z.enum(["new", "open", "responded", "resolved", "archived"]);

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  assistant: router({
    propose: crmProcedure.input(z.object({
      prompt: z.string().trim().min(4).max(6000),
      includeContentDraft: z.boolean().default(true),
      context: z.string().trim().max(3000).optional(),
      transcript: z.string().trim().max(6000).optional(),
    })).mutation(async ({ ctx, input }) => {
      const registry = await db.getCRMConnectorRegistry(ctx.user.id);
      const promptTerms = input.prompt.toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 2);
      const priorityKeys = new Set(["gmail", "whatsapp-business", "whatsapp-cloud-api", "google-calendar", "calendly", "stripe", "stripe-api", "typeform", "tally", "hubspot", "salesforce", "airtable", "shopify", "google-analytics"]);
      const connectors = registry.connectors
        .filter((connector) => connector.status === "connected" || priorityKeys.has(connector.id) || promptTerms.some((term) => `${connector.id} ${connector.name} ${connector.description}`.toLowerCase().includes(term)))
        .slice(0, 36)
        .map((connector) => ({ key: connector.id, label: connector.name, status: connector.status, connectionMode: connector.connectionMode, isReady: connector.status === "connected" && connector.isEnabled, guidance: connector.statusDetail }));
      const proposal = await createAssistantProposal({
        prompt: input.prompt,
        includeContentDraft: input.includeContentDraft,
        context: input.context,
        connectors,
      });
      const saved = await db.saveAIProposal(ctx.user.id, {
        prompt: input.prompt,
        transcript: input.transcript,
        proposal,
      });
      return { ...saved, proposal };
    }),
    listProposals: crmProcedure.query(({ ctx }) => db.listAIProposals(ctx.user.id)),
    reviewProposal: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      status: z.enum(["approved", "rejected"]),
      reviewNote: z.string().trim().max(1200).optional(),
    })).mutation(({ ctx, input }) => db.updateAIProposalStatus(ctx.user.id, input.id, input.status, input.reviewNote)),
    createAutomationDraft: crmProcedure.input(z.object({ id: z.number().int().positive(), actionPolicies: z.array(z.enum(["automatic", "approval", "excluded"])).max(12).optional() }))
      .mutation(({ ctx, input }) => db.createAutomationDraftFromAIProposal(ctx.user.id, input.id, input.actionPolicies)),
    transcribeVoice: crmProcedure.input(z.object({
      audioBase64: z.string().min(16).max(24_000_000),
      mimeType: z.enum(["audio/webm", "audio/mp4", "audio/m4a", "audio/wav", "audio/mpeg"]),
      language: z.string().trim().min(2).max(10).optional(),
    })).mutation(async ({ ctx, input }) => {
      const normalizedBase64 = input.audioBase64.replace(/^data:[^;]+;base64,/, "");
      const bytes = Buffer.from(normalizedBase64, "base64");
      if (!bytes.length) throw new Error("The voice recording could not be read.");
      if (bytes.length > 16 * 1024 * 1024) throw new Error("Voice recordings must be 16 MB or smaller.");
      const extension = input.mimeType === "audio/wav" ? "wav" : input.mimeType === "audio/webm" ? "webm" : input.mimeType === "audio/mpeg" ? "mp3" : "m4a";
      const stored = await storagePut(`assistant-voice/${ctx.user.id}/recording.${extension}`, bytes, input.mimeType);
      const audioUrl = await storageGetSignedUrl(stored.key);
      const transcription = await transcribeAudio({ audioUrl, language: input.language, prompt: "Transcribe this automation request exactly and clearly." });
      if ("error" in transcription) throw new Error(transcription.error);
      return { text: transcription.text, language: transcription.language, duration: transcription.duration };
    }),
  }),
  connectors: router({
    getReadiness: crmProcedure.query(async ({ ctx }) => {
      const registry = await db.getCRMConnectorRegistry(ctx.user.id);
      const priorityKeys = new Set(["gmail", "whatsapp-cloud-api", "google-calendar", "stripe", "typeform", "tally", "hubspot"]);
      const priority = registry.connectors
        .filter((connector) => priorityKeys.has(connector.id))
        .map((connector) => ({
          key: connector.id,
          label: connector.name,
          status: connector.status,
          connectionMode: connector.connectionMode,
          isReady: connector.status === "connected" && connector.isEnabled,
          guidance: connector.statusDetail,
          lastCheckedAt: connector.lastCheckedAt,
        }));
      return { total: registry.total, activeCount: registry.activeCount, priority };
    }),
  }),
  intelligence: router({
    getOverview: crmProcedure.input(z.object({ range: z.enum(["7d", "30d", "90d"]).default("30d") })).query(async ({ ctx, input }) => {
      const [workspace, crm, social, connectors, webhooks, automation] = await Promise.all([
        db.getCRMWorkspace(ctx.user.id),
        db.getCRMAnalytics(ctx.user.id, { range: input.range }),
        db.getSocialAnalytics(ctx.user.id, { range: input.range }),
        db.getCRMConnectorRegistry(ctx.user.id),
        db.listCRMWebhookEndpoints(ctx.user.id),
        db.getCRMAutomationWorkspace(ctx.user.id),
      ]);
      const connectedSources = connectors.connectors.filter((connector) => connector.status === "connected" && connector.isEnabled);
      const lastWebhookAt = webhooks.reduce<Date | null>((latest, endpoint) => {
        if (!endpoint.lastReceivedAt) return latest;
        return !latest || endpoint.lastReceivedAt > latest ? endpoint.lastReceivedAt : latest;
      }, null);
      const periodStageCount = (stage: "New Lead" | "Contacted" | "Qualified" | "Proposal Sent") => crm.period.stageCounts.find((item) => item.stage === stage)?.count ?? 0;
      const activeDeals = workspace.deals.filter((deal) => deal.stage !== "Won" && deal.stage !== "Lost");
      const wonDeals = workspace.deals.filter((deal) => deal.stage === "Won");
      const trackedClients = new Set(workspace.contacts.map((contact) => contact.company.trim()).filter(Boolean));
      const activeClientCompanies = new Set(activeDeals.map((deal) => deal.company.trim()).filter(Boolean));
      const openAlerts = [
        ...webhooks.filter((endpoint) => endpoint.status !== "active").map((endpoint) => ({ level: "attention" as const, title: `${endpoint.providerKey} webhook needs attention`, detail: "Incoming data remains inactive until the endpoint is reactivated." })),
        ...connectedSources.filter((connector) => !connector.lastCheckedAt).map((connector) => ({ level: "info" as const, title: `${connector.name} has not reported a recent check`, detail: "Review provider authorization and run its setup check before relying on live data." })),
        ...(automation.deadLetters.filter((entry) => entry.status === "open").length ? [{ level: "attention" as const, title: "Automation dead letters need review", detail: "Resolve or retry failed jobs before relying on their downstream reporting." }] : []),
        ...(social.reporting.filter((sync) => sync.status !== "fresh").map((sync) => ({ level: "info" as const, title: `${sync.accountName} reporting is ${sync.status}`, detail: sync.sourceDetail ?? "This social source is not currently reporting fresh provider metrics." }))),
      ].slice(0, 12);
      return {
        range: input.range,
        sources: {
          totalConnectors: connectors.total,
          connectedConnectors: connectedSources.length,
          activeWebhookEndpoints: webhooks.filter((endpoint) => endpoint.status === "active").length,
          lastWebhookAt,
          socialReporting: social.reporting,
        },
        crm: {
          totalPipelineValue: crm.totalPipelineValue,
          totalActivities: crm.totalActivities,
          pipeline: crm.pipeline,
        },
        social: social.totals,
        clientResults: {
          trackedClients: trackedClients.size,
          activeClientCompanies: activeClientCompanies.size,
          activeDeals: activeDeals.length,
          wonDeals: wonDeals.length,
          activePipelineValue: crm.totalPipelineValue,
        },
        leads: {
          newLeads: periodStageCount("New Lead"),
          contacted: periodStageCount("Contacted"),
          qualified: periodStageCount("Qualified"),
          proposalsSent: periodStageCount("Proposal Sent"),
        },
        sales: {
          wonInRange: crm.period.won,
          lostInRange: crm.period.lost,
          closedInRange: crm.period.closed,
          winRate: crm.period.winRate,
          pipelineValue: crm.totalPipelineValue,
        },
        campaigns: {
          impressions: social.totals.impressions,
          reach: social.totals.reach,
          engagements: social.totals.engagements,
          clicks: social.totals.clicks,
          engagementRate: social.totals.engagementRate,
          publishedPosts: social.totals.publishedPosts,
          byPlatform: social.byPlatform,
        },
        agencyReport: {
          generatedAt: new Date(),
          range: input.range,
          trackedSources: connectedSources.length + webhooks.filter((endpoint) => endpoint.status === "active").length,
          trackedClients: trackedClients.size,
          summary: `${crm.period.won} won deal${crm.period.won === 1 ? "" : "s"}, ${social.totals.publishedPosts} published post${social.totals.publishedPosts === 1 ? "" : "s"}, and ${social.totals.clicks} tracked campaign click${social.totals.clicks === 1 ? "" : "s"} in the selected range.`,
        },
        automation: {
          activeRules: automation.rules.filter((rule) => rule.status === "active").length,
          pendingApprovalRuns: automation.runs.filter((run) => run.status === "needs_approval").length,
          queuedJobs: automation.jobs.filter((job) => job.status === "processing" || job.status === "retry_wait" || job.status === "awaiting_approval").length,
          deadLetters: automation.deadLetters.filter((entry) => entry.status === "open").length,
        },
        alerts: openAlerts,
      };
    }),
  }),
  scouting: router({
    getOverview: crmProcedure.query(async ({ ctx }) => {
      const [workspace, connectors, signals, automation] = await Promise.all([
        db.getCRMWorkspace(ctx.user.id),
        db.getCRMConnectorRegistry(ctx.user.id),
        db.getCRMActionSignals(ctx.user.id),
        db.getCRMAutomationWorkspace(ctx.user.id),
      ]);
      const byKey = new Map(connectors.connectors.map((connector) => [connector.id, connector]));
      const priorities = [
        { key: "typeform", category: "Forms", title: "Capture and route new leads", detail: "Connect a form source to create contacts and trigger a follow-up workflow." },
        { key: "google-calendar", category: "Calendar", title: "Turn qualified leads into bookings", detail: "Connect calendars before creating booking or reminder workflows." },
        { key: "stripe", category: "Payments", title: "Track paid client outcomes", detail: "Connect payment events before using revenue or payment-status automations." },
        { key: "hubspot", category: "CRM", title: "Keep client CRM records aligned", detail: "Connect HubSpot only after field ownership and conflict rules are agreed." },
        { key: "gmail", category: "Reporting", title: "Deliver client-ready reports", detail: "Authorize a delivery mailbox before scheduling email report delivery." },
      ] as const;
      const priorityPlans = priorities.map((priority) => {
        const connector = byKey.get(priority.key);
        const ready = connector?.status === "connected" && connector.isEnabled;
        return {
          ...priority,
          connectorName: connector?.name ?? priority.key,
          status: connector?.status ?? "not_configured",
          ready,
          recommendation: ready
            ? "Connection is ready for a supervised workflow draft."
            : signals.atRisk.length
              ? "Prioritize this connection to address current CRM follow-up risk."
              : "Set up only when it supports an active client goal.",
          activationBoundary: "No data movement or external action starts until a provider is authorized and a user activates the workflow.",
        };
      });
      return {
        clientContext: {
          trackedClients: new Set(workspace.contacts.map((contact) => contact.company.trim()).filter(Boolean)).size,
          contacts: workspace.contacts.length,
          activeDeals: workspace.deals.filter((deal) => deal.stage !== "Won" && deal.stage !== "Lost").length,
          atRiskContacts: signals.atRisk.length,
        },
        recommendations: priorityPlans,
        opportunitySignals: signals.nextBestActions.slice(0, 5).map((signal) => ({
          title: signal.contactName,
          detail: signal.nextAction ?? signal.reasons[0] ?? "Review this contact's next step.",
          score: signal.score,
          atRisk: signal.atRisk,
        })),
        boundaries: {
          activeAutomationRules: automation.rules.filter((rule) => rule.status === "active").length,
          note: "Scouting recommends and prepares a plan; it does not purchase apps, share data, or activate external actions automatically.",
        },
      };
    }),
  }),
  scaling: router({
    getOverview: crmProcedure.query(async ({ ctx }) => {
      const [workspace, automation, signals, organization] = await Promise.all([
        db.getCRMWorkspace(ctx.user.id),
        db.getCRMAutomationWorkspace(ctx.user.id),
        db.getCRMActionSignals(ctx.user.id),
        db.getCRMOrganization(ctx.user.id),
      ]);
      const clientNames = Array.from(new Set(workspace.contacts.map((contact) => contact.company.trim()).filter(Boolean)));
      const overdueTasks = workspace.tasks.filter((task) => task.status === "overdue");
      const activeDeals = workspace.deals.filter((deal) => deal.stage !== "Won" && deal.stage !== "Lost");
      const readiness = [
        { key: "client-template", title: "Standardize a client operating template", status: clientNames.length ? "ready_to_design" : "needs_client_data", detail: clientNames.length ? "Use existing contact, deal, task, and automation patterns as the first reusable client template." : "Add client records before creating repeatable delivery templates." },
        { key: "workload", title: "Protect team capacity", status: overdueTasks.length ? "attention" : "on_track", detail: overdueTasks.length ? `${overdueTasks.length} overdue task${overdueTasks.length === 1 ? "" : "s"} should be resolved before adding more delivery volume.` : "No overdue workspace tasks are currently blocking scale-readiness." },
        { key: "client-health", title: "Review client health before expanding", status: signals.atRisk.length ? "attention" : "on_track", detail: signals.atRisk.length ? `${signals.atRisk.length} contact${signals.atRisk.length === 1 ? "" : "s"} show at-risk signals and should be reviewed.` : "Current CRM signals do not show an at-risk contact requiring escalation." },
        { key: "automation-template", title: "Reuse proven automation drafts", status: automation.rules.length ? "ready_to_design" : "needs_draft", detail: automation.rules.length ? `${automation.rules.length} saved rule${automation.rules.length === 1 ? "" : "s"} can be reviewed as reusable agency playbook candidates.` : "Create a supervised workflow draft before standardizing it for other clients." },
      ];
      return {
        overview: {
          trackedClients: clientNames.length,
          activeDeals: activeDeals.length,
          activePipelineValue: activeDeals.reduce((total, deal) => total + deal.value, 0),
          teamMembers: organization.members.length,
          overdueTasks: overdueTasks.length,
        },
        readiness,
        playbook: [
          "Choose one proven client workflow and save it as an agency delivery template.",
          "Review client health and overdue work before onboarding additional volume.",
          "Use Scouting recommendations to connect only the tools needed for the next client goal.",
        ],
      };
    }),
  }),
  crm: router({
    workspace: crmProcedure.query(({ ctx }) => db.getCRMWorkspace(ctx.user.id)),
    createContact: crmProcedure.input(contactInputSchema).mutation(({ ctx, input }) => db.createCRMContact(ctx.user.id, input)),
    updateContact: crmProcedure.input(contactInputSchema.partial().extend({ id: z.number().int().positive() })).mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return db.updateCRMContact(ctx.user.id, id, data);
    }),
    createDeal: crmProcedure.input(z.object({
      contactId: z.number().int().positive().optional(),
      name: z.string().min(1).max(180),
      company: z.string().min(1).max(160),
      value: z.number().int().min(0),
      owner: z.string().min(1).max(120),
      stage: dealStageSchema,
      nextAction: z.string().min(1).max(1000),
    })).mutation(({ ctx, input }) => db.createCRMDeal(ctx.user.id, input)),
    updateDeal: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      name: z.string().min(1).max(180).optional(),
      company: z.string().min(1).max(160).optional(),
      value: z.number().int().min(0).optional(),
      owner: z.string().min(1).max(120).optional(),
      stage: dealStageSchema.optional(),
      nextAction: z.string().min(1).max(1000).optional(),
    })).mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return db.updateCRMDeal(ctx.user.id, id, data);
    }),
    completeTask: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.completeCRMTask(ctx.user.id, input.id)),
    createFollowUp: crmProcedure.input(z.object({
      contactId: z.number().int().positive(),
      dealId: z.number().int().positive().optional(),
      channel: z.enum(["gmail", "whatsapp"]),
      recipient: z.string().min(1).max(320),
      subject: z.string().max(255).optional(),
      message: z.string().min(1).max(5000),
    })).mutation(({ ctx, input }) => db.createCRMFollowUp(ctx.user.id, input)),
    setFollowUpStatus: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      status: z.enum(["approved", "rejected"]),
      message: z.string().min(1).max(5000).optional(),
    })).mutation(({ ctx, input }) => db.setCRMFollowUpStatus(ctx.user.id, input.id, input.status, input.message)),
    organization: crmProcedure.query(({ ctx }) => db.getCRMOrganization(ctx.user.id)),
    inviteMember: crmProcedure.input(z.object({
      email: z.string().email().max(320),
      role: z.enum(["admin", "member", "viewer"]),
    })).mutation(({ ctx, input }) => db.inviteCRMMember(ctx.user.id, input)),
    updateMemberRole: crmProcedure.input(z.object({
      memberId: z.number().int().positive(),
      role: z.enum(["admin", "member", "viewer"]),
    })).mutation(({ ctx, input }) => db.updateCRMMemberRole(ctx.user.id, input.memberId, input.role)),
    acceptInvitation: crmProcedure.input(z.object({
      token: z.string().min(20).max(128),
    })).mutation(({ ctx, input }) => db.acceptCRMInvitation(ctx.user.id, input.token)),
    auditLog: crmProcedure.input(z.object({
      limit: z.number().int().min(1).max(200).optional(),
    }).optional()).query(({ ctx, input }) => db.getCRMAuditLog(ctx.user.id, input?.limit)),
    automationWorkspace: crmProcedure.query(({ ctx }) => db.getCRMAutomationWorkspace(ctx.user.id)),
    scheduledJobs: crmProcedure.query(({ ctx }) => db.getScheduledAutomationJobs(ctx.user.id)),
    createAutomationRule: crmProcedure.input(automationRuleInputSchema).mutation(({ ctx, input }) => db.createCRMAutomationRule(ctx.user.id, input)),
    updateAutomationRule: crmProcedure.input(automationRuleInputSchema.partial().extend({ id: z.number().int().positive() })).mutation(({ ctx, input }) => { const { id, ...data } = input; return db.updateCRMAutomationRule(ctx.user.id, id, data); }),
    previewAutomationRule: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.previewCRMAutomationRule(ctx.user.id, input.id)),
    runAutomationRule: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.runCRMAutomationRule(ctx.user.id, input.id)),
    approveAutomationJob: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.approveCRMJob(ctx.user.id, input.id)),
    resolveDeadLetter: crmProcedure.input(z.object({ id: z.number().int().positive(), resolution: z.enum(["retry", "discard"]) })).mutation(({ ctx, input }) => db.resolveCRMDeadLetter(ctx.user.id, input.id, input.resolution)),
    previewContactImport: crmProcedure.input(z.object({
      csvText: z.string().min(3).max(1_000_000),
    })).mutation(({ ctx, input }) => db.previewCRMContactImport(ctx.user.id, input.csvText)),
    commitContactImport: crmProcedure.input(z.object({
      fileName: z.string().min(1).max(255),
      csvText: z.string().min(3).max(1_000_000),
      ownerUserId: z.number().int().positive().optional(),
      appendTags: z.array(z.string().min(1).max(40)).max(12).default([]),
    })).mutation(({ ctx, input }) => db.commitCRMContactImport(ctx.user.id, input)),
    analytics: crmProcedure.input(z.object({
      range: z.enum(["7d", "30d", "90d", "custom"]),
      startAt: z.date().optional(),
      endAt: z.date().optional(),
    })).query(({ ctx, input }) => db.getCRMAnalytics(ctx.user.id, input)),
    searchActivities: crmProcedure.input(z.object({
      contactId: z.number().int().positive().optional(),
      query: z.string().max(240).optional(),
      eventTypes: z.array(z.string().min(1).max(64)).max(16).optional(),
      limit: z.number().int().min(1).max(200).optional(),
    })).query(({ ctx, input }) => db.searchCRMActivities(ctx.user.id, input)),
    actionSignals: crmProcedure.query(({ ctx }) => db.getCRMActionSignals(ctx.user.id)),
    connectors: crmProcedure.query(({ ctx }) => db.getCRMConnectorRegistry(ctx.user.id)),
    beginConnectorSetup: crmProcedure.input(z.object({ catalogKey: z.string().min(1).max(160) })).mutation(({ ctx, input }) => db.beginCRMConnectorSetup(ctx.user.id, input.catalogKey)),
    beginConnectorOAuth: crmProcedure.input(z.object({ catalogKey: z.string().min(1).max(160), returnUrl: z.string().url().max(500) })).mutation(({ ctx, input }) => db.beginCRMConnectorOAuth(ctx.user.id, input)),
    pauseConnector: crmProcedure.input(z.object({ catalogKey: z.string().min(1).max(160) })).mutation(({ ctx, input }) => db.pauseCRMConnector(ctx.user.id, input.catalogKey)),
    webhookEndpoints: crmProcedure.query(({ ctx }) => db.listCRMWebhookEndpoints(ctx.user.id)),
    createWebhookEndpoint: crmProcedure.input(z.object({
      providerKey: z.string().min(1).max(160),
      allowedEventTypes: z.array(z.string().min(1).max(120)).min(1).max(24),
    })).mutation(({ ctx, input }) => db.createCRMWebhookEndpoint(ctx.user.id, input)),
    socialWorkspace: crmProcedure.query(({ ctx }) => db.getSocialWorkspace(ctx.user.id)),
    createSocialCampaign: crmProcedure.input(z.object({
      name: z.string().min(2).max(180),
      objective: socialCampaignObjectiveSchema,
      status: socialCampaignStatusSchema.optional(),
      color: z.string().max(12).optional(),
      startAt: z.date().nullable().optional(),
      endAt: z.date().nullable().optional(),
      notes: z.string().max(3000).nullable().optional(),
    })).mutation(({ ctx, input }) => db.createSocialCampaign(ctx.user.id, input)),
    updateSocialCampaign: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      name: z.string().min(2).max(180).optional(),
      objective: socialCampaignObjectiveSchema.optional(),
      status: socialCampaignStatusSchema.optional(),
      color: z.string().max(12).optional(),
      startAt: z.date().nullable().optional(),
      endAt: z.date().nullable().optional(),
      notes: z.string().max(3000).nullable().optional(),
    })).mutation(({ ctx, input }) => { const { id, ...data } = input; return db.updateSocialCampaign(ctx.user.id, id, data); }),
    uploadSocialMediaAsset: crmProcedure.input(z.object({
      fileName: z.string().min(1).max(255),
      mimeType: z.string().min(3).max(128),
      base64: z.string().min(4).max(14_000_000),
      altText: z.string().max(500).optional(),
      width: z.number().int().positive().max(20_000).optional(),
      height: z.number().int().positive().max(20_000).optional(),
      durationSeconds: z.number().int().positive().max(86_400).optional(),
    })).mutation(({ ctx, input }) => db.createSocialMediaAsset(ctx.user.id, input)),
    archiveSocialMediaAsset: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.archiveSocialMediaAsset(ctx.user.id, input.id)),
    createSocialContentTemplate: crmProcedure.input(z.object({
      name: z.string().min(2).max(180),
      category: z.string().max(96).optional(),
      body: z.string().min(1).max(5_000),
      suggestedFormat: socialFormatSchema,
      suggestedPlatforms: z.array(socialPlatformSchema).min(1).max(8),
    })).mutation(({ ctx, input }) => db.createSocialContentTemplate(ctx.user.id, input)),
    archiveSocialContentTemplate: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.archiveSocialContentTemplate(ctx.user.id, input.id)),
    saveSocialCampaignBrief: crmProcedure.input(z.object({
      campaignId: z.number().int().positive(),
      targetAudience: z.string().max(4_000).optional(),
      keyMessage: z.string().max(4_000).optional(),
      callToAction: z.string().max(2_000).optional(),
      voiceAndTone: z.string().max(2_000).optional(),
      keywords: z.array(z.string().min(1).max(100)).max(30).optional(),
      approvalDeadlineAt: z.date().nullable().optional(),
    })).mutation(({ ctx, input }) => db.saveSocialCampaignBrief(ctx.user.id, input)),
    createSocialApprovalReminder: crmProcedure.input(z.object({
      postId: z.number().int().positive(),
      dueAt: z.date(),
      note: z.string().max(500).optional(),
    })).mutation(({ ctx, input }) => db.createSocialApprovalReminder(ctx.user.id, input)),
    acknowledgeSocialApprovalReminder: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.acknowledgeSocialApprovalReminder(ctx.user.id, input.id)),
    createSocialPost: crmProcedure.input(z.object({
      campaignId: z.number().int().positive().nullable().optional(),
      socialAccountId: z.number().int().positive().nullable().optional(),
      title: z.string().min(2).max(180),
      body: z.string().min(1).max(5000),
      platforms: z.array(socialPlatformSchema).min(1).max(8),
      format: socialFormatSchema,
      assetIds: z.array(z.number().int().positive()).max(12).optional(),
      mediaUrls: z.array(z.string().url().max(2000)).max(12).optional(),
      scheduledAt: z.date().nullable().optional(),
      submitForApproval: z.boolean().optional(),
    })).mutation(({ ctx, input }) => db.createSocialPost(ctx.user.id, input)),
    updateSocialPost: crmProcedure.input(z.object({
      id: z.number().int().positive(),
      campaignId: z.number().int().positive().nullable().optional(),
      socialAccountId: z.number().int().positive().nullable().optional(),
      title: z.string().min(2).max(180).optional(),
      body: z.string().min(1).max(5000).optional(),
      platforms: z.array(socialPlatformSchema).min(1).max(8).optional(),
      format: socialFormatSchema.optional(),
      assetIds: z.array(z.number().int().positive()).max(12).optional(),
      mediaUrls: z.array(z.string().url().max(2000)).max(12).optional(),
      scheduledAt: z.date().nullable().optional(),
    })).mutation(({ ctx, input }) => { const { id, ...data } = input; return db.updateSocialPost(ctx.user.id, id, data); }),
    requestSocialPostApproval: crmProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => db.requestSocialPostApproval(ctx.user.id, input.id)),
    decideSocialPostApproval: crmProcedure.input(z.object({ id: z.number().int().positive(), decision: z.enum(["approved", "rejected"]), note: z.string().max(1200).optional() })).mutation(({ ctx, input }) => db.decideSocialPostApproval(ctx.user.id, input.id, input.decision, input.note)),
    updateSocialEngagement: crmProcedure.input(z.object({ id: z.number().int().positive(), status: socialEngagementStatusSchema, assignedToUserId: z.number().int().positive().nullable().optional() })).mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return db.updateSocialEngagement(ctx.user.id, id, data);
    }),
    createSocialAccountSetup: crmProcedure.input(z.object({
      platform: socialPlatformSchema,
      displayName: z.string().min(2).max(160),
      handle: z.string().max(160).optional(),
      connectorInstallationId: z.number().int().positive().nullable().optional(),
    })).mutation(({ ctx, input }) => db.createSocialAccountSetup(ctx.user.id, input)),
    requestSocialProviderActivation: crmProcedure.input(z.object({ socialAccountId: z.number().int().positive() })).mutation(({ ctx, input }) => db.requestSocialProviderActivation(ctx.user.id, input)),
    ingestSocialProviderEvent: crmProcedure.input(z.object({
      provider: socialPlatformSchema,
      socialAccountId: z.number().int().positive().nullable().optional(),
      eventType: z.string().min(1).max(160),
      externalEventId: z.string().max(255).optional(),
      payload: z.record(z.string(), z.unknown()),
      source: z.enum(["webhook", "provider_sync"]),
    })).mutation(({ ctx, input }) => db.ingestSocialProviderEvent({ organizationId: ctx.crm.organization.id, ...input })),
    refreshSocialReportingFreshness: crmProcedure.mutation(({ ctx }) => db.processSocialReportingFreshness(24)),
    socialAnalytics: crmProcedure.input(z.object({ range: z.enum(["7d", "30d", "90d"]) })).query(({ ctx, input }) => db.getSocialAnalytics(ctx.user.id, input)),
  }),
});

export type AppRouter = typeof appRouter;