import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, EmptyState, SectionTitle, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { trpc } from "@/lib/trpc";
import { formatCurrency } from "@/lib/crm-store";

type Range = "7d" | "30d" | "90d";
type AlertItem = { level: "attention" | "info"; title: string; detail: string };

function compactNumber(value: number | undefined) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value ?? 0);
}

export default function IntelligenceScreen() {
  const crm = usePersistentCRM();
  const [range, setRange] = useState<Range>("30d");
  const overviewQuery = trpc.intelligence.getOverview.useQuery({ range }, { enabled: crm.isAuthenticated, staleTime: 20_000 });
  const actionSignalsQuery = trpc.crm.actionSignals.useQuery(undefined, { enabled: crm.isAuthenticated, staleTime: 20_000 });
  const overview = overviewQuery.data;
  const actionSignals = actionSignalsQuery.data;
  const alerts = [
    ...((overview?.alerts ?? []) as AlertItem[]),
    ...(actionSignals?.atRisk ?? []).map((item) => ({ level: "attention" as const, title: `${item.contactName} needs attention`, detail: `${item.nextAction || "Review the next action"} · ${item.reasons[0] ?? "Priority CRM signal"}` })),
  ];
  const nextBestAction = actionSignals?.nextBestActions?.[0];

  if (!crm.isAuthenticated) return <ScreenContainer className="p-5"><EmptyState label="Sign in to view protected agency intelligence." /></ScreenContainer>;

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <FlatList
        data={alerts}
        keyExtractor={(item, index) => `${item.level}-${item.title}-${index}`}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <View style={[styles.alertCard, item.level === "attention" ? styles.alertAttention : styles.alertInfo]}><View style={[styles.alertIcon, item.level === "attention" ? styles.alertIconAttention : styles.alertIconInfo]}><MaterialIcons name={item.level === "attention" ? "priority-high" : "info-outline"} size={18} color={item.level === "attention" ? "#C14F45" : "#5F55D1"} /></View><View style={styles.alertCopy}><Text style={styles.alertTitle}>{item.title}</Text><Text style={styles.alertDetail}>{item.detail}</Text></View></View>}
        ListHeaderComponent={<View style={styles.headerBlock}>
          <View style={styles.navRow}><TouchableOpacity onPress={() => router.back()} activeOpacity={0.72} style={styles.back}><MaterialIcons name="arrow-back" color={CRM_COLORS.ink} size={20} /></TouchableOpacity><StatusPill label="Live data" tone="teal" /></View>
          <Text style={styles.eyebrow}>LIVE DATA / INTELLIGENCE</Text>
          <Text style={styles.title}>Agency signal, in one place.</Text>
          <Text style={styles.subtitle}>A clear view of connected data sources, CRM movement, social reporting, automation health, and issues that need an operator.</Text>
          <View style={styles.rangeRow}>{(["7d", "30d", "90d"] as Range[]).map((item) => <TouchableOpacity key={item} onPress={() => setRange(item)} style={[styles.rangeChip, range === item && styles.rangeChipActive]}><Text style={[styles.rangeText, range === item && styles.rangeTextActive]}>{item}</Text></TouchableOpacity>)}</View>
          {overviewQuery.isLoading ? <ActivityIndicator color={CRM_COLORS.teal} style={styles.loading} /> : null}
          <View style={styles.sourceHealth}>
            <View style={styles.sourceIcon}><MaterialIcons name="sensors" size={21} color="#087C70" /></View>
            <View style={styles.sourceCopy}><Text style={styles.sourceTitle}>Data-source health</Text><Text style={styles.sourceText}>{overview ? `${overview.sources.connectedConnectors} of ${overview.sources.totalConnectors} connectors connected · ${overview.sources.activeWebhookEndpoints} active inbound endpoint${overview.sources.activeWebhookEndpoints === 1 ? "" : "s"}` : "Checking protected workspace data sources…"}</Text></View>
          </View>
          <SectionTitle title="Client results & leads" action={`${range} view`} />
          <View style={styles.metricGrid}>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Tracked clients</Text><Text style={styles.metricValue}>{compactNumber(overview?.clientResults.trackedClients)}</Text><Text style={styles.metricDetail}>{overview?.clientResults.activeClientCompanies ?? 0} with open work</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>New leads</Text><Text style={styles.metricValue}>{compactNumber(overview?.leads.newLeads)}</Text><Text style={styles.metricDetail}>{overview?.leads.qualified ?? 0} qualified</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Proposals sent</Text><Text style={styles.metricValue}>{compactNumber(overview?.leads.proposalsSent)}</Text><Text style={styles.metricDetail}>{overview?.leads.contacted ?? 0} contacted</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>CRM activity</Text><Text style={styles.metricValue}>{compactNumber(overview?.crm.totalActivities)}</Text><Text style={styles.metricDetail}>logged in selected range</Text></View>
          </View>
          <SectionTitle title="Sales & campaign performance" />
          <View style={styles.metricGrid}>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Pipeline value</Text><Text style={styles.metricValue}>{formatCurrency(overview?.sales.pipelineValue ?? 0)}</Text><Text style={styles.metricDetail}>{overview?.sales.winRate ?? 0}% close rate</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Won deals</Text><Text style={styles.metricValue}>{compactNumber(overview?.sales.wonInRange)}</Text><Text style={styles.metricDetail}>{overview?.sales.closedInRange ?? 0} closed in range</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Campaign reach</Text><Text style={styles.metricValue}>{compactNumber(overview?.campaigns.reach)}</Text><Text style={styles.metricDetail}>{compactNumber(overview?.campaigns.engagements)} engagements</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Campaign clicks</Text><Text style={styles.metricValue}>{compactNumber(overview?.campaigns.clicks)}</Text><Text style={styles.metricDetail}>{overview?.campaigns.engagementRate ?? 0}% engagement rate</Text></View>
          </View>
          <SectionTitle title="CRM priorities" action={actionSignals ? `${actionSignals.prioritizedContacts} scored` : "Loading"} />
          <View style={styles.priorityCard}><View style={styles.priorityIcon}><MaterialIcons name="insights" color="#087C70" size={20} /></View><View style={styles.priorityCopy}><Text style={styles.priorityTitle}>Lead priority score: {actionSignals?.averageLeadScore ?? 0}/100</Text><Text style={styles.priorityText}>{nextBestAction ? `${nextBestAction.contactName} · ${nextBestAction.nextAction || "Review the next action"}` : "Add contacts and deals to receive transparent next-best-action signals."}</Text><Text style={styles.priorityMeta}>{actionSignals?.methodology ?? "Scores use active CRM records only."}</Text></View></View>
          <View style={styles.reportCard}><View style={styles.reportIcon}><MaterialIcons name="summarize" color="#5F55D1" size={18} /></View><View style={styles.reportCopy}><Text style={styles.reportTitle}>Agency report snapshot</Text><Text style={styles.reportText}>{overview?.agencyReport.summary ?? "Preparing the latest protected workspace summary…"}</Text><Text style={styles.reportMeta}>{overview?.agencyReport.trackedSources ?? 0} active data source{overview?.agencyReport.trackedSources === 1 ? "" : "s"} · generated from stored workspace data</Text></View></View>
          <SectionTitle title="Automation operations" />
          <View style={styles.automationCard}>
            <View style={styles.operation}><View style={[styles.operationDot, { backgroundColor: CRM_COLORS.teal }]} /><View style={styles.operationCopy}><Text style={styles.operationLabel}>Active rules</Text><Text style={styles.operationValue}>{overview?.automation.activeRules ?? 0}</Text></View></View>
            <View style={styles.operation}><View style={[styles.operationDot, { backgroundColor: CRM_COLORS.lavender }]} /><View style={styles.operationCopy}><Text style={styles.operationLabel}>Awaiting approval</Text><Text style={styles.operationValue}>{overview?.automation.pendingApprovalRuns ?? 0}</Text></View></View>
            <View style={styles.operation}><View style={[styles.operationDot, { backgroundColor: CRM_COLORS.gold }]} /><View style={styles.operationCopy}><Text style={styles.operationLabel}>Active queue</Text><Text style={styles.operationValue}>{overview?.automation.queuedJobs ?? 0}</Text></View></View>
            <View style={styles.operation}><View style={[styles.operationDot, { backgroundColor: CRM_COLORS.coral }]} /><View style={styles.operationCopy}><Text style={styles.operationLabel}>Dead letters</Text><Text style={styles.operationValue}>{overview?.automation.deadLetters ?? 0}</Text></View></View>
          </View>
          <SectionTitle title="Operator alerts" action={alerts.length ? `${alerts.length} open` : "Clear"} />
        </View>}
        ListEmptyComponent={!overviewQuery.isLoading ? <View style={styles.clearCard}><MaterialIcons name="verified" size={20} color="#287453" /><Text style={styles.clearTitle}>No data-source alerts right now.</Text><Text style={styles.clearText}>When connected sources are stale or inbound endpoints need attention, they will appear here for review.</Text></View> : null}
        ListFooterComponent={<View style={styles.footer}><Text style={styles.footerTitle}>Reporting integrity</Text><Text style={styles.footerText}>This page reports only data stored or ingested by your protected workspace. It never claims a source is live until the connector and its server-side authorization are marked ready.</Text></View>}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 10, paddingBottom: 112, paddingTop: 9 },
  headerBlock: { gap: 12 },
  navRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 38, justifyContent: "center", width: 38 },
  eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, marginTop: 4 },
  title: { color: CRM_COLORS.ink, fontSize: 29, fontWeight: "900", letterSpacing: -0.8, lineHeight: 34 },
  subtitle: { color: CRM_COLORS.slate, fontSize: 13, lineHeight: 19, marginTop: -4 },
  rangeRow: { flexDirection: "row", gap: 8 },
  rangeChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 999, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 8 },
  rangeChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink },
  rangeText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "900" },
  rangeTextActive: { color: "#FFFFFF" },
  loading: { marginVertical: 10 },
  sourceHealth: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 13 },
  sourceIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 15, height: 37, justifyContent: "center", width: 37 },
  sourceCopy: { flex: 1 },
  sourceTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" },
  sourceText: { color: "#247D73", fontSize: 11, lineHeight: 16, marginTop: 3 },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  metricCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, gap: 4, minHeight: 106, padding: 12, width: "48.7%" },
  metricLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800" },
  metricValue: { color: CRM_COLORS.ink, fontSize: 18, fontWeight: "900", letterSpacing: -0.4 },
  metricDetail: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 14 },
  priorityCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 13 },
  priorityIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 35, justifyContent: "center", width: 35 },
  priorityCopy: { flex: 1 },
  priorityTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" },
  priorityText: { color: "#247D73", fontSize: 11, fontWeight: "800", lineHeight: 16, marginTop: 3 },
  priorityMeta: { color: "#247D73", fontSize: 10, lineHeight: 14, marginTop: 6 },
  reportCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 13 },
  reportIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 34, justifyContent: "center", width: 34 },
  reportCopy: { flex: 1 },
  reportTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" },
  reportText: { color: "#5149A8", fontSize: 11, lineHeight: 16, marginTop: 3 },
  reportMeta: { color: "#5F55D1", fontSize: 10, fontWeight: "800", lineHeight: 14, marginTop: 6 },
  automationCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, flexDirection: "row", flexWrap: "wrap", padding: 5 },
  operation: { alignItems: "center", flexDirection: "row", gap: 7, padding: 9, width: "50%" },
  operationDot: { borderRadius: 4, height: 8, width: 8 },
  operationCopy: { flex: 1 },
  operationLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800" },
  operationValue: { color: CRM_COLORS.ink, fontSize: 17, fontWeight: "900", marginTop: 1 },
  alertCard: { alignItems: "flex-start", borderRadius: 16, flexDirection: "row", gap: 9, padding: 12 },
  alertAttention: { backgroundColor: CRM_COLORS.coralSoft },
  alertInfo: { backgroundColor: CRM_COLORS.lavenderSoft },
  alertIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 31, justifyContent: "center", width: 31 },
  alertIconAttention: { backgroundColor: "#FFFFFF" },
  alertIconInfo: { backgroundColor: "#FFFFFF" },
  alertCopy: { flex: 1 },
  alertTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" },
  alertDetail: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 16, marginTop: 3 },
  clearCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.successSoft, borderRadius: 16, gap: 5, padding: 13 },
  clearTitle: { color: "#287453", fontSize: 13, fontWeight: "900" },
  clearText: { color: "#287453", fontSize: 11, lineHeight: 16 },
  footer: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, gap: 4, marginTop: 4, padding: 13 },
  footerTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" },
  footerText: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 16 },
});
