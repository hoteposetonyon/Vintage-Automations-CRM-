import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { router } from "expo-router";
import * as Speech from "expo-speech";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActionButton, CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

type ActionPolicy = "automatic" | "approval" | "excluded";

type AssistantProposal = {
  title: string;
  summary: string;
  trigger: { type: string; label: string };
  conditions: { field: string; operator: string; value?: string }[];
  actions: { type: string; label: string; policy?: ActionPolicy; requiresApproval: boolean }[];
  requiredConnectors: { key: string; label: string; reason: string; status: "not_required" | "needs_connection" | "ready"; connectionMode?: string; guidance?: string }[];
  riskNotes: string[];
  contentDraft?: { title: string; body: string; channels: string[] };
};

type ProposalRow = {
  id: number;
  status: "pending" | "approved" | "rejected" | "draft_created";
  draftRuleId?: number | null;
  createdAt: Date | string;
  proposal: AssistantProposal | null;
};

async function readVoiceBase64(uri: string) {
  if (Platform.OS === "web") {
    const response = await fetch(uri);
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("The browser could not prepare the voice recording."));
      reader.onloadend = () => resolve(String(reader.result).split(",").pop() ?? "");
      reader.readAsDataURL(blob);
    });
  }
  const FileSystem = await import("expo-file-system/legacy");
  return FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
}

function humanize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function proposalTone(status: ProposalRow["status"]): "lavender" | "success" | "coral" | "neutral" {
  if (status === "pending") return "lavender";
  if (status === "approved" || status === "draft_created") return "success";
  if (status === "rejected") return "coral";
  return "neutral";
}

export default function AssistantScreen() {
  const crm = usePersistentCRM();
  const insets = useSafeAreaInsets();
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);
  const isPressingMicRef = useRef(false);
  const isRecordingRef = useRef(false);
  const [prompt, setPrompt] = useState("");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [actionPolicies, setActionPolicies] = useState<Record<number, ActionPolicy[]>>({});

  const proposals = (crm.assistantProposals ?? []) as ProposalRow[];
  const isRecording = recorderState.isRecording || isRecordingRef.current;
  const isVoiceBusy = isTranscribing || crm.transcribeAssistantVoice.isPending;
  const composerBottom = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 12);
  const canManageConnectors = crm.organization?.membership.role === "owner" || crm.organization?.membership.role === "admin";
  const liveConnectorByKey = new Map<string, { status: string; isEnabled: boolean }>((crm.connectors?.connectors ?? []).map((connector) => [connector.id, { status: connector.status, isEnabled: connector.isEnabled }]));

  const submit = useCallback(async () => {
    const request = prompt.trim() || transcript.trim();
    if (request.length < 4) {
      setError("Type a request or hold the microphone to speak.");
      return;
    }
    setError("");
    try {
      await crm.proposeAssistantWorkflow.mutateAsync({
        prompt: request,
        transcript: transcript.trim() || undefined,
        includeContentDraft: true,
      });
      setPrompt("");
      setTranscript("");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The assistant could not prepare a reviewable proposal.");
    }
  }, [crm.proposeAssistantWorkflow, prompt, transcript]);

  const startRecording = useCallback(async () => {
    if (isPressingMicRef.current || crm.transcribeAssistantVoice.isPending) return;
    isPressingMicRef.current = true;
    setError("");
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        isPressingMicRef.current = false;
        setError("Microphone permission is needed to capture a voice request. You can still type your request.");
        return;
      }
      if (!isPressingMicRef.current) return;
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      if (!isPressingMicRef.current) return;
      await audioRecorder.prepareToRecordAsync();
      if (!isPressingMicRef.current) return;
      audioRecorder.record();
      isRecordingRef.current = true;
    } catch (nextError) {
      isPressingMicRef.current = false;
      isRecordingRef.current = false;
      setError(nextError instanceof Error ? nextError.message : "Voice recording could not start. You can still type your request.");
    }
  }, [audioRecorder, crm.transcribeAssistantVoice.isPending]);

  const stopRecording = useCallback(async () => {
    isPressingMicRef.current = false;
    if (!isRecordingRef.current) return;
    isRecordingRef.current = false;
    setIsTranscribing(true);
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      if (!uri) throw new Error("The voice recording was not available after capture.");
      const audioBase64 = await readVoiceBase64(uri);
      const mimeType = Platform.OS === "web" ? "audio/webm" : "audio/m4a";
      const result = await crm.transcribeAssistantVoice.mutateAsync({ audioBase64, mimeType, language: "en" });
      const text = result.text.trim();
      if (!text) throw new Error("We could not hear a clear request. Please try again or type your request.");
      setTranscript(text);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Voice transcription could not be completed. Please type your request instead.");
    } finally {
      setIsTranscribing(false);
    }
  }, [audioRecorder, crm.transcribeAssistantVoice]);

  const review = useCallback(async (id: number, status: "approved" | "rejected") => {
    setError("");
    try {
      await crm.reviewAssistantProposal.mutateAsync({ id, status });
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The proposal review could not be saved.");
    }
  }, [crm.reviewAssistantProposal]);

  const policyForAction = useCallback((proposalId: number, actionIndex: number, action: AssistantProposal["actions"][number]): ActionPolicy => {
    return actionPolicies[proposalId]?.[actionIndex] ?? action.policy ?? (action.requiresApproval ? "approval" : "automatic");
  }, [actionPolicies]);

  const setPolicy = useCallback((proposalId: number, actionIndex: number, action: AssistantProposal["actions"][number], policy: ActionPolicy) => {
    setActionPolicies((current) => {
      const next = [...(current[proposalId] ?? [])];
      if (!next.length) next.push(action.policy ?? (action.requiresApproval ? "approval" : "automatic"));
      while (next.length <= actionIndex) next.push("automatic");
      next[actionIndex] = policy;
      return { ...current, [proposalId]: next };
    });
  }, []);

  const createDraft = useCallback(async (id: number, proposal: AssistantProposal) => {
    setError("");
    try {
      const policies = proposal.actions.map((action, index) => policyForAction(id, index, action));
      await crm.createAssistantAutomationDraft.mutateAsync({ id, actionPolicies: policies });
      router.push("/(tabs)/automations" as never);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The approved proposal could not be converted into a saved draft.");
    }
  }, [crm.createAssistantAutomationDraft, policyForAction]);

  const startRecommendedConnectorSetup = useCallback(async (catalogKey: string) => {
    if (!canManageConnectors) {
      setError("Only a workspace owner or administrator can start connector setup.");
      return;
    }
    setError("");
    try {
      await crm.beginConnectorSetup.mutateAsync({ catalogKey });
      router.push("/(tabs)/connectors" as never);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Connector setup could not be started.");
    }
  }, [canManageConnectors, crm.beginConnectorSetup]);

  const speakProposal = useCallback(async (proposal: AssistantProposal) => {
    const alreadySpeaking = await Speech.isSpeakingAsync();
    if (alreadySpeaking) {
      await Speech.stop();
      return;
    }
    Speech.speak(`${proposal.title}. ${proposal.summary}. Review the action settings before creating the saved draft.`, {
      language: "en-US",
      rate: 0.96,
    });
  }, []);

  if (!crm.isAuthenticated) {
    return <ScreenContainer className="p-5"><EmptyState label="Sign in to create protected AI workflow proposals." /></ScreenContainer>;
  }

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <FlatList
        data={proposals}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, transcript ? styles.listWithTranscript : undefined]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.messageGap} />}
        renderItem={({ item }) => {
          const proposal = item.proposal;
          if (!proposal) return null;
          const isConnectorReady = (connector: AssistantProposal["requiredConnectors"][number]) => {
            const liveConnector = liveConnectorByKey.get(connector.key);
            return connector.status === "ready" || (liveConnector?.status === "connected" && liveConnector.isEnabled);
          };
          const hasReadyConnector = proposal.requiredConnectors.some(isConnectorReady);
          const condition = proposal.conditions[0];
          return (
            <View style={styles.assistantMessage}>
              <View style={styles.messageMeta}><View style={styles.assistantAvatar}><MaterialIcons name="smart-toy" size={15} color="#FFFFFF" /></View><Text style={styles.assistantName}>Vintage Assistant</Text><Text style={styles.time}>{new Date(item.createdAt).toLocaleString()}</Text></View>
              <View style={styles.proposalBubble}>
                <View style={styles.proposalTop}><StatusPill label={humanize(item.status)} tone={proposalTone(item.status)} /></View>
                <Text style={styles.proposalTitle}>{proposal.title}</Text>
                <Text style={styles.proposalSummary}>{proposal.summary}</Text>
                <View style={styles.workflowRow}><MaterialIcons name="bolt" size={17} color={CRM_COLORS.teal} /><View style={styles.workflowCopy}><Text style={styles.workflowLabel}>Trigger</Text><Text style={styles.workflowText}>{proposal.trigger.label}</Text></View></View>
                {condition ? <View style={styles.workflowRow}><MaterialIcons name="tune" size={17} color={CRM_COLORS.lavender} /><View style={styles.workflowCopy}><Text style={styles.workflowLabel}>Condition</Text><Text style={styles.workflowText}>{condition.field} {humanize(condition.operator)} {condition.value ?? ""}</Text></View></View> : null}
                <View style={styles.policyIntro}><MaterialIcons name="tune" size={15} color="#5F55D1" /><Text style={styles.policyIntroText}>Choose how each included action should run.</Text></View>
                <View style={styles.actionList}>{proposal.actions.map((action, actionIndex) => {
                  const policy = policyForAction(item.id, actionIndex, action);
                  return <View key={`${item.id}-${actionIndex}`} style={styles.actionItem}>
                    <Text style={styles.actionTitle}>{action.label || humanize(action.type)}</Text>
                    <View style={styles.policyRow}>{(["automatic", "approval", "excluded"] as const).map((option) => <TouchableOpacity key={option} onPress={() => setPolicy(item.id, actionIndex, action, option)} activeOpacity={0.72} style={[styles.policyChip, policy === option && styles.policyChipActive, option === "approval" && policy === option && styles.policyApproval, option === "excluded" && policy === option && styles.policyExcluded]}><Text style={[styles.policyText, policy === option && styles.policyTextActive]}>{option === "automatic" ? "Automatic" : option === "approval" ? "Ask first" : "Leave out"}</Text></TouchableOpacity>)}</View>
                    {policy === "approval" ? <Text style={styles.policyHint}>This action will pause for your review.</Text> : null}
                    {policy === "automatic" && (action.type === "send_follow_up" || action.type === "call_webhook") ? <Text style={hasReadyConnector ? styles.policyReady : styles.policyWarning}>{hasReadyConnector ? "A verified connector is ready. This action can run automatically once the workflow is activated." : "Set up the recommended connector before this action can run."}</Text> : null}
                  </View>;
                })}</View>
                <View style={styles.connectorBox}>
                  <Text style={styles.connectorLabel}>RECOMMENDED CONNECTORS</Text>
                  {proposal.requiredConnectors.length ? proposal.requiredConnectors.map((connector) => {
                    const ready = isConnectorReady(connector);
                    return <View key={`${item.id}-${connector.key}`} style={styles.recommendedConnectorRow}>
                      <MaterialIcons name={ready ? "verified" : "extension"} size={18} color={ready ? "#287453" : "#5F55D1"} />
                      <View style={styles.recommendedConnectorCopy}><Text style={styles.recommendedConnectorName}>{connector.label}</Text><Text style={styles.recommendedConnectorReason}>{connector.reason}</Text><Text style={[styles.recommendedConnectorState, ready ? styles.recommendedConnectorReady : undefined]}>{ready ? "Ready for approved workflow use" : connector.guidance ?? "Set up this connector before the workflow can use it."}</Text></View>
                      {ready ? <View style={styles.readyBadge}><Text style={styles.readyBadgeText}>Ready</Text></View> : <TouchableOpacity onPress={() => { void startRecommendedConnectorSetup(connector.key); }} activeOpacity={0.74} style={styles.connectorSetupButton}><Text style={styles.connectorSetupButtonText}>Set up</Text></TouchableOpacity>}
                    </View>;
                  }) : <Text style={styles.connectorText}>No additional connector is needed for this workflow.</Text>}
                </View>
                {proposal.contentDraft ? <View style={styles.draftBox}><Text style={styles.draftLabel}>CONTENT DRAFT · EDIT BEFORE USE</Text><Text style={styles.draftTitle}>{proposal.contentDraft.title}</Text><Text style={styles.draftBody}>{proposal.contentDraft.body}</Text></View> : null}
                <Text style={styles.riskText}>{proposal.riskNotes[0] ?? "Your selected setting is saved with each action. Live providers still need authorization."}</Text>
                <View style={styles.proposalActions}>
                  {item.status === "pending" ? <><ActionButton label="Approve proposal" icon="verified-user" variant="secondary" onPress={() => review(item.id, "approved")} disabled={crm.reviewAssistantProposal.isPending} /><ActionButton label="Reject" icon="close" variant="quiet" onPress={() => review(item.id, "rejected")} disabled={crm.reviewAssistantProposal.isPending} /></> : null}
                  {item.status === "approved" ? <ActionButton label="Create saved draft" icon="save" variant="secondary" onPress={() => createDraft(item.id, proposal)} disabled={crm.createAssistantAutomationDraft.isPending} /> : null}
                  {item.status === "draft_created" ? <ActionButton label="Review saved draft" icon="account-tree" variant="secondary" onPress={() => router.push("/(tabs)/automations" as never)} /> : null}
                  <ActionButton label="Read aloud" icon="volume-up" variant="quiet" onPress={() => speakProposal(proposal)} />
                </View>
              </View>
            </View>
          );
        }}
        ListHeaderComponent={<View style={styles.headerBlock}>
          <View style={styles.navRow}><TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.72}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><StatusPill label="Drafts need review" tone="lavender" /></View>
          <Text style={styles.eyebrow}>AI AUTOMATION ASSISTANT</Text>
          <Text style={styles.title}>How can I help?</Text>
          <View style={styles.welcomeMessage}><View style={styles.assistantAvatar}><MaterialIcons name="smart-toy" size={15} color="#FFFFFF" /></View><View style={styles.welcomeBubble}><Text style={styles.welcomeText}>Ask me to plan a workflow, prepare content, or connect a business process. I will return a proposal for you to review.</Text></View></View>
        </View>}
        ListEmptyComponent={!crm.isAssistantProposalsLoading ? <View style={styles.emptyConversation}><Text style={styles.emptyConversationText}>Your proposals will appear here as a conversation.</Text></View> : <ActivityIndicator color={CRM_COLORS.teal} style={styles.loading} />}
        ListFooterComponent={<View style={styles.footerSpace} />}
      />
      <View style={[styles.composerDock, { paddingBottom: composerBottom }]}>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {isRecording ? <Text style={styles.recordingHint}>Listening… release the microphone when you are finished.</Text> : null}
        {transcript ? <View style={styles.transcriptBubble}><View style={styles.transcriptTop}><View style={styles.transcriptHeading}><MaterialIcons name="keyboard-voice" size={15} color="#5F55D1" /><Text style={styles.transcriptLabel}>VOICE TRANSCRIPT</Text></View><TouchableOpacity onPress={() => setTranscript("")} activeOpacity={0.7}><Text style={styles.clear}>Clear</Text></TouchableOpacity></View><TextInput value={transcript} onChangeText={setTranscript} multiline style={styles.transcriptInput} textAlignVertical="top" /></View> : null}
        <View style={styles.composerRow}>
          <Pressable
            onPressIn={startRecording}
            onPressOut={stopRecording}
            disabled={isVoiceBusy}
            accessibilityLabel={isRecording ? "Release to stop recording" : "Hold to record a voice request"}
            style={({ pressed }) => [styles.micButton, isRecording && styles.micRecording, pressed && styles.pressed, isVoiceBusy && styles.disabled]}
          >
            {isVoiceBusy ? <ActivityIndicator color={CRM_COLORS.lavender} size="small" /> : <MaterialIcons name={isRecording ? "stop" : "mic"} size={22} color={isRecording ? "#FFFFFF" : CRM_COLORS.lavender} />}
          </Pressable>
          <TextInput
            value={prompt}
            onChangeText={setPrompt}
            onSubmitEditing={() => { void submit(); }}
            placeholder="Ask the assistant…"
            placeholderTextColor="#9BA0AD"
            returnKeyType="send"
            style={[styles.composerInput, Platform.OS === "web" ? styles.webFocusReset : undefined]}
            maxLength={500}
          />
          <TouchableOpacity onPress={() => { void submit(); }} disabled={crm.proposeAssistantWorkflow.isPending} activeOpacity={0.76} accessibilityLabel="Send request" style={[styles.sendButton, crm.proposeAssistantWorkflow.isPending && styles.disabled]}>
            {crm.proposeAssistantWorkflow.isPending ? <ActivityIndicator color="#FFFFFF" size="small" /> : <MaterialIcons name="send" color="#FFFFFF" size={20} />}
          </TouchableOpacity>
        </View>
        <Text style={styles.safetyText}>Voice is transcribed securely. Proposals do not send or publish anything on their own.</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 232, paddingTop: 9 },
  listWithTranscript: { paddingBottom: 324 },
  headerBlock: { gap: 12, paddingBottom: 16 },
  navRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  backButton: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 38, justifyContent: "center", width: 38 },
  eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, marginTop: 4 },
  title: { color: CRM_COLORS.ink, fontSize: 29, fontWeight: "900", letterSpacing: -0.8, lineHeight: 34 },
  welcomeMessage: { alignItems: "flex-start", flexDirection: "row", gap: 8, marginTop: 2 },
  assistantAvatar: { alignItems: "center", backgroundColor: CRM_COLORS.lavender, borderRadius: 14, height: 28, justifyContent: "center", width: 28 },
  welcomeBubble: { backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 16, borderTopLeftRadius: 4, flex: 1, padding: 12 },
  welcomeText: { color: "#514A9E", fontSize: 12, fontWeight: "700", lineHeight: 18 },
  messageGap: { height: 12 },
  assistantMessage: { gap: 6 },
  messageMeta: { alignItems: "center", flexDirection: "row", gap: 7 },
  assistantName: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "900" },
  time: { color: CRM_COLORS.muted, flex: 1, fontSize: 9, fontWeight: "700", textAlign: "right" },
  proposalBubble: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 19, borderTopLeftRadius: 5, borderWidth: 1, gap: 10, marginLeft: 36, padding: 14 },
  proposalTop: { alignItems: "flex-start" },
  proposalTitle: { color: CRM_COLORS.ink, fontSize: 16, fontWeight: "900", letterSpacing: -0.2 },
  proposalSummary: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 18 },
  workflowRow: { alignItems: "flex-start", flexDirection: "row", gap: 9 },
  workflowCopy: { flex: 1 },
  workflowLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.42, textTransform: "uppercase" },
  workflowText: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "700", lineHeight: 17, marginTop: 2 },
  policyIntro: { alignItems: "center", backgroundColor: "#F6F5FF", borderRadius: 11, flexDirection: "row", gap: 6, padding: 9 },
  policyIntroText: { color: "#514A9E", flex: 1, fontSize: 10, fontWeight: "800", lineHeight: 14 },
  actionList: { gap: 8 },
  actionItem: { backgroundColor: "#F8F8FC", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, gap: 8, padding: 10 },
  actionTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" },
  policyRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  policyChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 10, borderWidth: 1, paddingHorizontal: 9, paddingVertical: 7 },
  policyChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink },
  policyApproval: { backgroundColor: "#7D6BD8", borderColor: "#7D6BD8" },
  policyExcluded: { backgroundColor: "#9E5661", borderColor: "#9E5661" },
  policyText: { color: CRM_COLORS.slate, fontSize: 10, fontWeight: "900" },
  policyTextActive: { color: "#FFFFFF" },
  policyHint: { color: "#5F55D1", fontSize: 10, lineHeight: 14 },
  policyWarning: { color: "#9B6813", fontSize: 10, lineHeight: 14 },
  policyReady: { color: "#287453", fontSize: 10, lineHeight: 14 },
  connectorBox: { backgroundColor: "#F2FAF8", borderRadius: 12, gap: 8, padding: 10 },
  connectorLabel: { color: "#087C70", fontSize: 10, fontWeight: "900", letterSpacing: 0.5 },
  connectorText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "700", lineHeight: 16 },
  recommendedConnectorRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: "#CBEDE7", borderRadius: 11, borderWidth: 1, flexDirection: "row", gap: 8, padding: 9 },
  recommendedConnectorCopy: { flex: 1 },
  recommendedConnectorName: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "900" },
  recommendedConnectorReason: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 14, marginTop: 2 },
  recommendedConnectorState: { color: "#5F55D1", fontSize: 9, fontWeight: "800", lineHeight: 13, marginTop: 3 },
  recommendedConnectorReady: { color: "#287453" },
  connectorSetupButton: { backgroundColor: CRM_COLORS.ink, borderRadius: 9, paddingHorizontal: 9, paddingVertical: 7 },
  connectorSetupButtonText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  readyBadge: { backgroundColor: "#E7F7EF", borderRadius: 9, paddingHorizontal: 8, paddingVertical: 6 },
  readyBadgeText: { color: "#287453", fontSize: 9, fontWeight: "900" },
  draftBox: { backgroundColor: "#FFFDF7", borderColor: "#F3E5B2", borderRadius: 12, borderWidth: 1, gap: 4, padding: 10 },
  draftLabel: { color: "#96711B", fontSize: 9, fontWeight: "900", letterSpacing: 0.45 },
  draftTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" },
  draftBody: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 16 },
  riskText: { color: "#8F4C45", fontSize: 10, fontWeight: "800", lineHeight: 15 },
  proposalActions: { alignItems: "center", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", flexWrap: "wrap", gap: 8, paddingTop: 10 },
  emptyConversation: { alignSelf: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 14, borderWidth: 1, marginTop: 4, paddingHorizontal: 13, paddingVertical: 10 },
  emptyConversationText: { color: CRM_COLORS.muted, fontSize: 11, fontWeight: "700" },
  loading: { marginTop: 20 },
  footerSpace: { height: 12 },
  composerDock: { backgroundColor: "#FFFFFF", borderTopColor: "#E8E6E0", borderTopWidth: 1, bottom: 0, left: 0, paddingHorizontal: 20, paddingTop: 8, position: "absolute", right: 0 },
  composerRow: { alignItems: "center", backgroundColor: "#F7F7FA", borderColor: "#E7E5EE", borderRadius: 23, borderWidth: 1, flexDirection: "row", minHeight: 48, paddingHorizontal: 4 },
  micButton: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 19, height: 38, justifyContent: "center", width: 38 },
  micRecording: { backgroundColor: CRM_COLORS.coral },
  composerInput: { color: CRM_COLORS.ink, flex: 1, fontSize: 14, height: 46, paddingHorizontal: 9, paddingVertical: 0 },
  webFocusReset: { outlineStyle: "none" as never },
  sendButton: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 19, height: 38, justifyContent: "center", width: 38 },
  transcriptBubble: { backgroundColor: "#F6F5FF", borderColor: "#D8D3FF", borderRadius: 14, borderWidth: 1, gap: 6, marginBottom: 7, padding: 10 },
  transcriptTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  transcriptHeading: { alignItems: "center", flexDirection: "row", gap: 5 },
  transcriptLabel: { color: "#5F55D1", fontSize: 10, fontWeight: "900", letterSpacing: 0.55 },
  clear: { color: CRM_COLORS.coral, fontSize: 11, fontWeight: "900" },
  transcriptInput: { color: CRM_COLORS.ink, fontSize: 12, lineHeight: 18, maxHeight: 78, minHeight: 38, padding: 0 },
  error: { color: CRM_COLORS.coral, fontSize: 11, fontWeight: "800", lineHeight: 15, marginBottom: 6 },
  recordingHint: { color: CRM_COLORS.coral, fontSize: 11, fontWeight: "800", lineHeight: 15, marginBottom: 6, textAlign: "center" },
  safetyText: { color: CRM_COLORS.muted, fontSize: 9, lineHeight: 13, marginTop: 5, textAlign: "center" },
  pressed: { opacity: 0.82, transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.5 },
});
