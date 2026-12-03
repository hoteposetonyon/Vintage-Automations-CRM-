import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ActionButton, Avatar, CRM_COLORS, SectionTitle, StatusPill } from "@/components/crm-ui";
import { getDealStageAnalytics } from "@/lib/deal-analytics";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { formatCurrency, getContact, sendReminder, useCRMState } from "@/lib/crm-store";
import { ScreenContainer } from "@/components/screen-container";

export default function CommandCenterScreen() {
  const local = useCRMState();
  const crm = usePersistentCRM();
  const synced = crm.isAuthenticated && Boolean(crm.workspace);
  const contacts = synced ? crm.workspace!.contacts : local.contacts;
  const deals = synced ? crm.workspace!.deals : local.deals;
  const tasks = synced ? crm.workspace!.tasks : local.tasks;
  const runs = local.runs;
  const [reminderSent, setReminderSent] = useState(false);
  const priorityDeal = deals.find((deal) => deal.stage === "Proposal Sent") ?? deals[0];
  const priorityContact = priorityDeal ? (synced ? contacts.find((contact) => contact.id === priorityDeal.contactId) : getContact(String(priorityDeal.contactId))) : undefined;
  const activeDeals = deals.filter((deal) => deal.stage !== "Won" && deal.stage !== "Lost");
  const pipelineValue = activeDeals.reduce((sum, deal) => sum + deal.value, 0);
  const overdueTasks = tasks.filter((task) => task.status === "overdue");
  const attentionRuns = runs.filter((run) => run.status === "attention");
  const dealAnalytics = useMemo(() => getDealStageAnalytics(deals), [deals]);
  const companyCount = useMemo(() => new Set(contacts.map((contact) => contact.company)).size, [contacts]);

  function handleReminder() {
    if (!priorityContact) return;
    if (synced) {
      router.push({ pathname: "/follow-ups", params: { contactId: String(priorityContact.id) } });
    } else {
      sendReminder(String(priorityContact.id));
      setReminderSent(true);
    }
  }

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>VINTAGE AUTOMATIONS</Text>
            <Text style={styles.greeting}>Command center</Text>
          </View>
          <TouchableOpacity activeOpacity={0.78} style={styles.profileBadge} onPress={() => router.push("/team" as never)}>
            <Text style={styles.profileText}>EV</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.focusBand}>
          <View style={styles.focusIcon}><MaterialIcons name="auto-awesome" color="#5F55D1" size={18} /></View>
          <View style={styles.focusTextBlock}>
            <Text style={styles.focusEyebrow}>TODAY’S FOCUS</Text>
            <Text style={styles.focusText}>{overdueTasks.length ? "One follow-up needs your attention." : "Your follow-up queue is clear."}</Text>
          </View>
          <MaterialIcons name="chevron-right" color="#5F55D1" size={21} />
        </View>
        {!crm.isAuthenticated ? <TouchableOpacity activeOpacity={0.78} onPress={crm.startSync} style={styles.syncBanner}><MaterialIcons name="cloud-sync" color="#5F55D1" size={18} /><Text style={styles.syncText}>Sign in to save your CRM records across devices</Text><MaterialIcons name="chevron-right" color="#5F55D1" size={20} /></TouchableOpacity> : null}

        <View style={styles.metricGrid}>
          <MetricCard label="Active pipeline" value={String(activeDeals.length)} detail={formatCurrency(pipelineValue)} icon="account-tree" tone="ink" />
          <MetricCard label="Contacts" value={String(contacts.length)} detail={`Across ${companyCount} compan${companyCount === 1 ? "y" : "ies"}`} icon="groups" tone="teal" />
          <MetricCard label="Follow-ups" value={String(overdueTasks.length)} detail={overdueTasks.length ? "Needs attention" : "All clear"} icon="schedule" tone="coral" />
          <MetricCard label="Win rate" value={`${dealAnalytics.winRate}%`} detail={dealAnalytics.closed ? `${dealAnalytics.won} won · ${dealAnalytics.lost} lost` : "No closed deals yet"} icon="trending-up" tone="lavender" />
        </View>

        <View style={styles.workspaceShortcuts}>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/social" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.coralSoft }]}><MaterialIcons name="campaign" size={18} color="#C14F45" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Social management</Text><Text style={styles.shortcutDetail}>{synced ? "Plan, approve, and monitor content" : "Explore the approval-first content workspace"}</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          {synced ? <>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/connectors" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.tealSoft }]}><MaterialIcons name="hub" size={18} color="#0D8477" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Connectors</Text><Text style={styles.shortcutDetail}>Configure approved integrations</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/intelligence" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.goldSoft }]}><MaterialIcons name="insights" size={18} color="#9B6D11" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Live data & intelligence</Text><Text style={styles.shortcutDetail}>Sources, reporting, and operator alerts</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/scouting" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.lavenderSoft }]}><MaterialIcons name="travel-explore" size={18} color="#5F55D1" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Scout & scale</Text><Text style={styles.shortcutDetail}>Prioritize tools, client health, and delivery readiness</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/team" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.lavenderSoft }]}><MaterialIcons name="group" size={18} color="#5F55D1" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Workspace team</Text><Text style={styles.shortcutDetail}>Roles, invitations, and access</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          </> : null}
        </View>

        <View style={styles.sectionSpacing}>
          <SectionTitle title="Priority follow-up" />
          <View style={styles.priorityCard}>
            <View style={styles.priorityTop}>
              <View style={styles.contactIdentity}>
                <Avatar initials={priorityContact?.initials ?? "?"} size={44} />
                <View>
                  <Text style={styles.priorityName}>{priorityContact?.name ?? "No priority contact"}</Text>
                  <Text style={styles.priorityCompany}>{priorityContact?.company ?? ""} · {priorityDeal?.name ?? ""}</Text>
                </View>
              </View>
              <StatusPill label={synced ? "Approval required" : reminderSent ? "Sent today" : "Overdue"} tone={synced ? "gold" : reminderSent ? "success" : "coral"} />
            </View>
            <Text style={styles.priorityBody}>{priorityContact?.nextAction}</Text>
            <View style={styles.priorityActions}>
              <ActionButton label={synced ? "Create draft" : reminderSent ? "Reminder sent" : "Send reminder"} icon="send" onPress={handleReminder} disabled={!synced && reminderSent} />
              <TouchableOpacity activeOpacity={0.72} style={styles.moreButton} onPress={() => setReminderSent(false)}>
                <MaterialIcons name="more-horiz" color={CRM_COLORS.ink} size={21} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sectionSpacing}>
          <SectionTitle title="Pipeline conversion" action="Current view" />
          <View style={styles.pipelineCard}>
            <View style={styles.chartRow}>
              {dealAnalytics.stageCounts.map((item, index) => {
                const height = Math.max(25, 23 + item.count * 28 + index * 7);
                const colors = [CRM_COLORS.lavender, CRM_COLORS.teal, CRM_COLORS.gold, CRM_COLORS.coral];
                return (
                  <View key={item.stage} style={styles.barGroup}>
                    <Text style={styles.barCount}>{item.count}</Text>
                    <View style={[styles.bar, { height, backgroundColor: colors[index] }]} />
                    <Text style={styles.barLabel}>{item.stage.split(" ")[0]}</Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.pipelineDivider} />
            <View style={styles.conversionRow}>
              <View>
                <Text style={styles.conversionLabel}>BEST CARRY-THROUGH</Text>
                <Text style={styles.conversionValue}>{dealAnalytics.bestTransition?.label ?? "No active transition yet"}</Text>
              </View>
              <Text style={styles.conversionRate}>{dealAnalytics.bestTransition?.rate ?? 0}%</Text>
            </View>
            <View style={styles.transitionGrid}>{dealAnalytics.transitions.map((transition) => <View key={transition.label} style={styles.transitionRow}><Text style={styles.transitionName}>{transition.from} → {transition.to}</Text><Text style={styles.transitionRate}>{transition.rate}%</Text></View>)}</View>
            <Text style={styles.analyticsNote}>Current carry-through is based on deals visible at or beyond each active stage. Historical cohort conversion grows as stage changes are recorded.</Text>
          </View>
        </View>

        <View style={[styles.sectionSpacing, { marginBottom: 112 }]}>
          <SectionTitle title="Automation health" />
          <View style={styles.healthRow}>
            <View style={[styles.healthDot, { backgroundColor: attentionRuns.length ? CRM_COLORS.coral : CRM_COLORS.success }]} />
            <View style={styles.healthMain}>
              <Text style={styles.healthTitle}>{attentionRuns.length ? "Owner review is waiting" : "All monitored automations are healthy"}</Text>
              <Text style={styles.healthSub}>{attentionRuns.length ? attentionRuns[0].detail : "Recent runs completed without intervention."}</Text>
            </View>
            <MaterialIcons name="chevron-right" color={CRM_COLORS.muted} size={22} />
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  tone: "ink" | "teal" | "coral" | "lavender";
}) {
  const colorByTone = { ink: CRM_COLORS.ink, teal: CRM_COLORS.teal, coral: CRM_COLORS.coral, lavender: CRM_COLORS.lavender };
  const color = colorByTone[tone];
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: `${color}18` }]}>
        <MaterialIcons name={icon} color={color} size={18} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricDetail, tone === "coral" && { color: CRM_COLORS.coral }]} numberOfLines={1}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 8, paddingTop: 6 },
  header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 18 },
  eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1.25 },
  greeting: { color: CRM_COLORS.ink, fontSize: 29, fontWeight: "800", letterSpacing: -0.8, marginTop: 4 },
  profileBadge: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 18, height: 43, justifyContent: "center", width: 43 },
  profileText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
  focusBand: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 12 },
  focusIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 14, height: 29, justifyContent: "center", width: 29 },
  focusTextBlock: { flex: 1 },
  focusEyebrow: { color: "#5F55D1", fontSize: 9, fontWeight: "900", letterSpacing: 0.9 },
  focusText: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "800", marginTop: 2 },
  syncBanner: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 15, flexDirection: "row", gap: 8, marginTop: 12, padding: 11 },
  syncText: { color: "#5F55D1", flex: 1, fontSize: 12, fontWeight: "800" },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 17 },
  metricCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, minHeight: 133, padding: 12, width: "48.7%" },
  metricIcon: { alignItems: "center", borderRadius: 10, height: 28, justifyContent: "center", width: 28 },
  metricValue: { color: CRM_COLORS.ink, fontSize: 25, fontWeight: "900", letterSpacing: -0.6, marginTop: 12 },
  metricLabel: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "800", marginTop: 2 },
  metricDetail: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "700", marginTop: 7 },
  workspaceShortcuts: { gap: 9, marginTop: 16 },
  workspaceShortcut: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, flexDirection: "row", padding: 12 },
  shortcutIcon: { alignItems: "center", borderRadius: 12, height: 38, justifyContent: "center", width: 38 },
  shortcutBody: { flex: 1, marginLeft: 10 },
  shortcutTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" },
  shortcutDetail: { color: CRM_COLORS.muted, fontSize: 11, marginTop: 2 },
  sectionSpacing: { marginTop: 25 },
  priorityCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 19, borderWidth: 1, padding: 14 },
  priorityTop: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" },
  contactIdentity: { alignItems: "center", flex: 1, flexDirection: "row", gap: 10, paddingRight: 7 },
  priorityName: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "900" },
  priorityCompany: { color: CRM_COLORS.muted, fontSize: 11, marginTop: 3 },
  priorityBody: { color: CRM_COLORS.slate, fontSize: 13, lineHeight: 19, marginTop: 14 },
  priorityActions: { alignItems: "center", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 14, paddingTop: 12 },
  moreButton: { alignItems: "center", backgroundColor: "#F1F2F4", borderRadius: 12, height: 42, justifyContent: "center", width: 42 },
  pipelineCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 19, borderWidth: 1, padding: 15 },
  chartRow: { alignItems: "flex-end", flexDirection: "row", height: 135, justifyContent: "space-around", paddingHorizontal: 5 },
  barGroup: { alignItems: "center", flex: 1, justifyContent: "flex-end" },
  bar: { borderRadius: 7, maxWidth: 27, width: "62%" },
  barCount: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900", marginBottom: 5 },
  barLabel: { color: CRM_COLORS.muted, fontSize: 9, fontWeight: "800", marginTop: 7 },
  pipelineDivider: { backgroundColor: CRM_COLORS.line, height: 1, marginTop: 13 },
  conversionRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 12 },
  conversionLabel: { color: CRM_COLORS.muted, fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  conversionValue: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "800", marginTop: 3 },
  conversionRate: { color: CRM_COLORS.teal, fontSize: 21, fontWeight: "900" },
  transitionGrid: { borderTopColor: CRM_COLORS.line, borderTopWidth: 1, gap: 8, marginTop: 14, paddingTop: 12 },
  transitionRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  transitionName: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "700" },
  transitionRate: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" },
  analyticsNote: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 14, marginTop: 12 },
  healthRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, flexDirection: "row", gap: 10, padding: 14 },
  healthDot: { borderRadius: 7, height: 14, width: 14 },
  healthMain: { flex: 1 },
  healthTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" },
  healthSub: { color: CRM_COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 3 },
});
