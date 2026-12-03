import { useCallback } from "react";

import { useAuth } from "@/hooks/use-auth";
import { startOAuthLogin } from "@/constants/oauth";
import { trpc } from "@/lib/trpc";

export function usePersistentCRM() {
  const auth = useAuth();
  const utils = trpc.useUtils();
  const workspaceQuery = trpc.crm.workspace.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 15_000,
  });
  const organizationQuery = trpc.crm.organization.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const connectorsQuery = trpc.crm.connectors.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const webhookEndpointsQuery = trpc.crm.webhookEndpoints.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 15_000,
  });
  const socialWorkspaceQuery = trpc.crm.socialWorkspace.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 15_000,
  });
  const assistantProposalsQuery = trpc.assistant.listProposals.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 15_000,
  });
  const connectorReadinessQuery = trpc.connectors.getReadiness.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const intelligenceOverviewQuery = trpc.intelligence.getOverview.useQuery({ range: "30d" }, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const scoutingOverviewQuery = trpc.scouting.getOverview.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const scalingOverviewQuery = trpc.scaling.getOverview.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    staleTime: 30_000,
  });
  const refresh = useCallback(async () => {
    await Promise.all([
      utils.crm.workspace.invalidate(),
      utils.crm.organization.invalidate(),
      utils.crm.connectors.invalidate(),
      utils.crm.webhookEndpoints.invalidate(),
      utils.crm.automationWorkspace.invalidate(),
      utils.crm.socialWorkspace.invalidate(),
      utils.crm.socialAnalytics.invalidate(),
      utils.assistant.listProposals.invalidate(),
      utils.connectors.getReadiness.invalidate(),
      utils.intelligence.getOverview.invalidate(),
      utils.scouting.getOverview.invalidate(),
      utils.scaling.getOverview.invalidate(),
    ]);
  }, [utils]);

  const createDeal = trpc.crm.createDeal.useMutation({ onSuccess: refresh });
  const updateDeal = trpc.crm.updateDeal.useMutation({ onSuccess: refresh });
  const createContact = trpc.crm.createContact.useMutation({ onSuccess: refresh });
  const updateContact = trpc.crm.updateContact.useMutation({ onSuccess: refresh });
  const completeTask = trpc.crm.completeTask.useMutation({ onSuccess: refresh });
  const createFollowUp = trpc.crm.createFollowUp.useMutation({ onSuccess: refresh });
  const setFollowUpStatus = trpc.crm.setFollowUpStatus.useMutation({ onSuccess: refresh });
  const previewContactImport = trpc.crm.previewContactImport.useMutation();
  const commitContactImport = trpc.crm.commitContactImport.useMutation({ onSuccess: refresh });
  const inviteMember = trpc.crm.inviteMember.useMutation({ onSuccess: refresh });
  const updateMemberRole = trpc.crm.updateMemberRole.useMutation({ onSuccess: refresh });
  const acceptInvitation = trpc.crm.acceptInvitation.useMutation({ onSuccess: refresh });
  const beginConnectorSetup = trpc.crm.beginConnectorSetup.useMutation({ onSuccess: refresh });
  const beginConnectorOAuth = trpc.crm.beginConnectorOAuth.useMutation({ onSuccess: refresh });
  const pauseConnector = trpc.crm.pauseConnector.useMutation({ onSuccess: refresh });
  const createWebhookEndpoint = trpc.crm.createWebhookEndpoint.useMutation({ onSuccess: refresh });
  const createSocialCampaign = trpc.crm.createSocialCampaign.useMutation({ onSuccess: refresh });
  const updateSocialCampaign = trpc.crm.updateSocialCampaign.useMutation({ onSuccess: refresh });
  const createSocialPost = trpc.crm.createSocialPost.useMutation({ onSuccess: refresh });
  const updateSocialPost = trpc.crm.updateSocialPost.useMutation({ onSuccess: refresh });
  const requestSocialPostApproval = trpc.crm.requestSocialPostApproval.useMutation({ onSuccess: refresh });
  const decideSocialPostApproval = trpc.crm.decideSocialPostApproval.useMutation({ onSuccess: refresh });
  const updateSocialEngagement = trpc.crm.updateSocialEngagement.useMutation({ onSuccess: refresh });
  const createSocialAccountSetup = trpc.crm.createSocialAccountSetup.useMutation({ onSuccess: refresh });
  const uploadSocialMediaAsset = trpc.crm.uploadSocialMediaAsset.useMutation({ onSuccess: refresh });
  const archiveSocialMediaAsset = trpc.crm.archiveSocialMediaAsset.useMutation({ onSuccess: refresh });
  const createSocialContentTemplate = trpc.crm.createSocialContentTemplate.useMutation({ onSuccess: refresh });
  const archiveSocialContentTemplate = trpc.crm.archiveSocialContentTemplate.useMutation({ onSuccess: refresh });
  const saveSocialCampaignBrief = trpc.crm.saveSocialCampaignBrief.useMutation({ onSuccess: refresh });
  const createSocialApprovalReminder = trpc.crm.createSocialApprovalReminder.useMutation({ onSuccess: refresh });
  const acknowledgeSocialApprovalReminder = trpc.crm.acknowledgeSocialApprovalReminder.useMutation({ onSuccess: refresh });
  const requestSocialProviderActivation = trpc.crm.requestSocialProviderActivation.useMutation({ onSuccess: refresh });
  const refreshSocialReportingFreshness = trpc.crm.refreshSocialReportingFreshness.useMutation({ onSuccess: refresh });
  const proposeAssistantWorkflow = trpc.assistant.propose.useMutation({ onSuccess: refresh });
  const reviewAssistantProposal = trpc.assistant.reviewProposal.useMutation({ onSuccess: refresh });
  const createAssistantAutomationDraft = trpc.assistant.createAutomationDraft.useMutation({ onSuccess: refresh });
  const transcribeAssistantVoice = trpc.assistant.transcribeVoice.useMutation();

  return {
    ...auth,
    workspace: workspaceQuery.data,
    isWorkspaceLoading: auth.isAuthenticated && workspaceQuery.isLoading,
    workspaceError: workspaceQuery.error,
    organization: organizationQuery.data,
    isOrganizationLoading: auth.isAuthenticated && organizationQuery.isLoading,
    connectors: connectorsQuery.data,
    isConnectorsLoading: auth.isAuthenticated && connectorsQuery.isLoading,
    webhookEndpoints: webhookEndpointsQuery.data,
    isWebhookEndpointsLoading: auth.isAuthenticated && webhookEndpointsQuery.isLoading,
    socialWorkspace: socialWorkspaceQuery.data,
    isSocialWorkspaceLoading: auth.isAuthenticated && socialWorkspaceQuery.isLoading,
    assistantProposals: assistantProposalsQuery.data,
    isAssistantProposalsLoading: auth.isAuthenticated && assistantProposalsQuery.isLoading,
    connectorReadiness: connectorReadinessQuery.data,
    intelligenceOverview: intelligenceOverviewQuery.data,
    isIntelligenceLoading: auth.isAuthenticated && intelligenceOverviewQuery.isLoading,
    scoutingOverview: scoutingOverviewQuery.data,
    scalingOverview: scalingOverviewQuery.data,
    isScoutingLoading: auth.isAuthenticated && (scoutingOverviewQuery.isLoading || scalingOverviewQuery.isLoading),
    refresh,
    startSync: startOAuthLogin,
    createDeal,
    updateDeal,
    createContact,
    updateContact,
    completeTask,
    createFollowUp,
    setFollowUpStatus,
    previewContactImport,
    commitContactImport,
    inviteMember,
    updateMemberRole,
    acceptInvitation,
    beginConnectorSetup,
    beginConnectorOAuth,
    pauseConnector,
    createWebhookEndpoint,
    createSocialCampaign,
    updateSocialCampaign,
    createSocialPost,
    updateSocialPost,
    requestSocialPostApproval,
    decideSocialPostApproval,
    updateSocialEngagement,
    createSocialAccountSetup,
    uploadSocialMediaAsset,
    archiveSocialMediaAsset,
    createSocialContentTemplate,
    archiveSocialContentTemplate,
    saveSocialCampaignBrief,
    createSocialApprovalReminder,
    acknowledgeSocialApprovalReminder,
    requestSocialProviderActivation,
    refreshSocialReportingFreshness,
    proposeAssistantWorkflow,
    reviewAssistantProposal,
    createAssistantAutomationDraft,
    transcribeAssistantVoice,
  };
}
