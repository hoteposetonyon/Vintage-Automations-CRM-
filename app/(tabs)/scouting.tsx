import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, SectionTitle, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

type Recommendation = {
  key: string;
  category: string;
  title: string;
  detail: string;
  connectorName: string;
  status: string;
  ready: boolean;
  recommendation: string;
  activationBoundary: string;
};

export default function ScoutingAndScalingScreen() {
  const crm = usePersistentCRM();
  const scouting = crm.scoutingOverview;
  const scaling = crm.scalingOverview;
  const recommendations = (scouting?.recommendations ?? []) as Recommendation[];

  if (!crm.isAuthenticated) {
    return (
      <ScreenContainer className="px-5" containerClassName="bg-background">
        <View style={styles.emptyState}>
          <MaterialIcons name="travel-explore" color={CRM_COLORS.lavender} size={42} />
          <Text style={styles.emptyTitle}>Scouting needs your workspace</Text>
          <Text style={styles.emptyBody}>Sign in to receive connector, client-health, and scale-readiness recommendations based on your own CRM data.</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={crm.startSync} activeOpacity={0.78}><Text style={styles.primaryButtonText}>Sign in to continue</Text></TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <FlatList
        data={recommendations}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View><Text style={styles.eyebrow}>AGENCY GROWTH WORKSPACE</Text><Text style={styles.title}>Scout & scale</Text></View>
              <TouchableOpacity style={styles.roundButton} onPress={() => router.back()} activeOpacity={0.75}><MaterialIcons name="close" size={20} color={CRM_COLORS.ink} /></TouchableOpacity>
            </View>
            <View style={styles.heroCard}>
              <View style={styles.heroIcon}><MaterialIcons name="auto-awesome" size={20} color="#5F55D1" /></View>
              <View style={styles.heroBody}><Text style={styles.heroTitle}>Recommendations with boundaries</Text><Text style={styles.heroText}>{scouting?.boundaries.note ?? "Recommendations are only prepared after you sign in."}</Text></View>
            </View>
            <View style={styles.metricRow}>
              <Metric label="Clients" value={String(scouting?.clientContext.trackedClients ?? 0)} icon="groups" tone="#0D8477" />
              <Metric label="Active deals" value={String(scouting?.clientContext.activeDeals ?? 0)} icon="account-tree" tone="#5F55D1" />
              <Metric label="At risk" value={String(scouting?.clientContext.atRiskContacts ?? 0)} icon="priority-high" tone="#C14F45" />
            </View>
            <SectionTitle title="Recommended connections" action="Authorize first" />
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.recommendationCard}>
            <View style={styles.cardTop}><View style={styles.categoryBadge}><Text style={styles.categoryText}>{item.category}</Text></View><StatusPill label={item.ready ? "Ready" : "Setup needed"} tone={item.ready ? "success" : "gold"} /></View>
            <Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardDetail}>{item.detail}</Text>
            <View style={styles.connectorRow}><MaterialIcons name="hub" size={16} color={CRM_COLORS.teal} /><Text style={styles.connectorText}>{item.connectorName} · {item.status.replace(/_/g, " ")}</Text></View>
            <Text style={styles.recommendationText}>{item.recommendation}</Text><Text style={styles.boundaryText}>{item.activationBoundary}</Text>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            <SectionTitle title="Scale-readiness" />
            <View style={styles.scaleCard}>
              <Text style={styles.scaleTitle}>{scaling?.overview.trackedClients ?? 0} tracked clients · {scaling?.overview.teamMembers ?? 0} team members</Text>
              <Text style={styles.scaleText}>{scaling?.overview.overdueTasks ?? 0} overdue task{(scaling?.overview.overdueTasks ?? 0) === 1 ? "" : "s"} · {scaling?.overview.activeDeals ?? 0} active deals</Text>
              <Text style={styles.scaleNote}>Use the playbook below to grow delivery without quietly adding unreviewed work.</Text>
            </View>
            <FlatList data={scaling?.readiness ?? []} scrollEnabled={false} keyExtractor={(item) => item.key} renderItem={({ item }) => <View style={styles.readinessRow}><View style={[styles.readinessDot, { backgroundColor: item.status === "attention" ? CRM_COLORS.coral : item.status === "on_track" ? CRM_COLORS.success : CRM_COLORS.gold }]} /><View style={styles.readinessBody}><Text style={styles.readinessTitle}>{item.title}</Text><Text style={styles.readinessDetail}>{item.detail}</Text></View></View>} />
          </View>
        }
        ListEmptyComponent={crm.isScoutingLoading ? <Text style={styles.loadingText}>Preparing workspace recommendations…</Text> : <Text style={styles.loadingText}>No connector recommendations are available yet.</Text>}
      />
    </ScreenContainer>
  );
}

function Metric({ label, value, icon, tone }: { label: string; value: string; icon: keyof typeof MaterialIcons.glyphMap; tone: string }) {
  return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: `${tone}18` }]}><MaterialIcons name={icon} size={17} color={tone} /></View><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: 108, paddingTop: 8 }, header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 17 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1.05 }, title: { color: CRM_COLORS.ink, fontSize: 29, fontWeight: "900", letterSpacing: -0.9, marginTop: 4 }, roundButton: { alignItems: "center", backgroundColor: "#F0F1F4", borderRadius: 16, height: 40, justifyContent: "center", width: 40 }, heroCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 18, flexDirection: "row", gap: 11, padding: 14 }, heroIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 34, justifyContent: "center", width: 34 }, heroBody: { flex: 1 }, heroTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, heroText: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 16, marginTop: 3 }, metricRow: { flexDirection: "row", gap: 9, marginBottom: 21, marginTop: 13 }, metric: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, flex: 1, minHeight: 103, padding: 10 }, metricIcon: { alignItems: "center", borderRadius: 10, height: 27, justifyContent: "center", width: 27 }, metricValue: { color: CRM_COLORS.ink, fontSize: 21, fontWeight: "900", marginTop: 8 }, metricLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800", marginTop: 2 }, recommendationCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 18, borderWidth: 1, marginBottom: 10, padding: 14 }, cardTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, categoryBadge: { backgroundColor: CRM_COLORS.tealSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }, categoryText: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900" }, cardTitle: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "900", marginTop: 11 }, cardDetail: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 18, marginTop: 5 }, connectorRow: { alignItems: "center", flexDirection: "row", gap: 6, marginTop: 11 }, connectorText: { color: CRM_COLORS.teal, flex: 1, fontSize: 11, fontWeight: "800" }, recommendationText: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "800", lineHeight: 16, marginTop: 10 }, boundaryText: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 14, marginTop: 6 }, footer: { marginTop: 14 }, scaleCard: { backgroundColor: "#172230", borderRadius: 18, marginTop: 10, padding: 15 }, scaleTitle: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" }, scaleText: { color: "#CED6DF", fontSize: 11, fontWeight: "800", marginTop: 5 }, scaleNote: { color: "#AAB7C5", fontSize: 11, lineHeight: 16, marginTop: 10 }, readinessRow: { alignItems: "flex-start", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flexDirection: "row", gap: 10, marginTop: 9, padding: 12 }, readinessDot: { borderRadius: 7, height: 10, marginTop: 4, width: 10 }, readinessBody: { flex: 1 }, readinessTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, readinessDetail: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 16, marginTop: 3 }, loadingText: { color: CRM_COLORS.muted, fontSize: 12, paddingVertical: 20, textAlign: "center" }, emptyState: { alignItems: "center", flex: 1, justifyContent: "center", paddingHorizontal: 26 }, emptyTitle: { color: CRM_COLORS.ink, fontSize: 20, fontWeight: "900", marginTop: 14, textAlign: "center" }, emptyBody: { color: CRM_COLORS.muted, fontSize: 13, lineHeight: 20, marginTop: 8, textAlign: "center" }, primaryButton: { backgroundColor: CRM_COLORS.lavender, borderRadius: 14, marginTop: 19, paddingHorizontal: 16, paddingVertical: 12 }, primaryButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
});
