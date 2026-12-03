import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, EmptyState, SectionTitle } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { trpc } from "@/lib/trpc";

const ranges = ["7d", "30d", "90d"] as const;
type AnalyticsRow = { kind: "heading"; id: string; title: string } | { kind: "platform"; id: string; label: string; impressions: number; engagements: number; clicks: number } | { kind: "reporting"; id: string; accountName: string; platform: string; status: string; lastSyncedAt: Date | null; latestMetricAt: Date | null; sourceDetail: string } | { kind: "empty"; id: string; label: string };

function displayDate(value: Date | null) {
  return value ? new Date(value).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "No provider metric received";
}

function reportingLabel(status: string, sourceDetail: string) {
  if (status === "fresh" && sourceDetail.toLowerCase().includes("verified callback")) return { label: "Live signal", tone: "live" as const };
  if (status === "fresh") return { label: "Fresh cache", tone: "fresh" as const };
  if (status === "stale") return { label: "Cached / stale", tone: "stale" as const };
  if (status === "ready") return { label: "Awaiting sync", tone: "ready" as const };
  return { label: "Setup needed", tone: "setup" as const };
}

export default function SocialAnalyticsScreen() {
  const auth = useAuth();
  const crm = usePersistentCRM();
  const [range, setRange] = useState<(typeof ranges)[number]>("30d");
  const analytics = trpc.crm.socialAnalytics.useQuery({ range }, { enabled: auth.isAuthenticated, staleTime: 15_000 });
  const data = analytics.data;
  const rows = useMemo<AnalyticsRow[]>(() => {
    if (!data) return [];
    const platformRows = data.byPlatform.filter((item) => item.impressions || item.engagements || item.clicks).map((item) => ({ kind: "platform" as const, id: `platform-${item.platform}`, ...item }));
    const reportingRows = data.reporting.map((item) => ({ kind: "reporting" as const, id: `reporting-${item.socialAccountId}-${item.platform}`, ...item }));
    return [
      { kind: "heading", id: "platform-heading", title: "By platform" },
      ...(platformRows.length ? platformRows : [{ kind: "empty" as const, id: "platform-empty", label: "Performance data will appear after a connected provider sends verified metrics." }]),
      { kind: "heading", id: "reporting-heading", title: "Reporting status" },
      ...(reportingRows.length ? reportingRows : [{ kind: "empty" as const, id: "reporting-empty", label: "Connect a social account and request its protected setup to track reporting freshness." }]),
    ];
  }, [data]);

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<View>
          <View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityLabel="Go back"><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><View style={styles.topCopy}><Text style={styles.eyebrow}>SOCIAL PERFORMANCE</Text><Text style={styles.title}>What is working</Text></View><View style={styles.spacer} /></View>
          <View style={styles.rangeRow}>{ranges.map((item) => <TouchableOpacity key={item} onPress={() => setRange(item)} style={[styles.range, range === item && styles.rangeActive]}><Text style={[styles.rangeText, range === item && styles.rangeTextActive]}>{item}</Text></TouchableOpacity>)}</View>
          {data ? <>
            <View style={styles.metrics}><Metric icon="visibility" label="Impressions" value={data.totals.impressions} color={CRM_COLORS.lavender} /><Metric icon="groups" label="Reach" value={data.totals.reach} color={CRM_COLORS.teal} /><Metric icon="favorite" label="Engagement" value={data.totals.engagements} color={CRM_COLORS.coral} /><Metric icon="ads-click" label="Clicks" value={data.totals.clicks} color={CRM_COLORS.gold} /></View>
            <View style={styles.rateCard}><View><Text style={styles.rateLabel}>ENGAGEMENT RATE</Text><Text style={styles.rateValue}>{data.totals.engagementRate}%</Text></View><View style={styles.rateDivider} /><View><Text style={styles.rateLabel}>FOLLOWER CHANGE</Text><Text style={styles.rateValue}>{data.totals.followersDelta >= 0 ? "+" : ""}{data.totals.followersDelta}</Text></View></View>
          </> : <View style={styles.loading}><Text style={styles.loadingText}>{analytics.isLoading ? "Loading performance…" : "Sign in to view social performance."}</Text></View>}
        </View>}
        renderItem={({ item }) => {
          if (item.kind === "heading") return <View style={styles.sectionHeading}><SectionTitle title={item.title} /></View>;
          if (item.kind === "empty") return <EmptyState label={item.label} />;
          if (item.kind === "platform") return <View style={styles.platformRow}><View style={styles.platformCircle}><Text style={styles.platformInitial}>{item.label.slice(0, 1)}</Text></View><View style={styles.platformCopy}><Text style={styles.platformName}>{item.label}</Text><Text style={styles.platformData}>{item.impressions.toLocaleString()} impressions · {item.engagements.toLocaleString()} engagements</Text></View><Text style={styles.platformClicks}>{item.clicks.toLocaleString()} clicks</Text></View>;
          const report = reportingLabel(item.status, item.sourceDetail);
          return <View style={styles.reportingRow}><View style={styles.reportingTop}><View style={styles.reportingCopy}><Text style={styles.accountName}>{item.accountName}</Text><Text style={styles.accountPlatform}>{item.platform}</Text></View><View style={[styles.reportingPill, styles[`pill_${report.tone}`]]}><Text style={[styles.reportingPillText, styles[`pillText_${report.tone}`]]}>{report.label}</Text></View></View><Text style={styles.reportingDate}>{displayDate(item.latestMetricAt ?? item.lastSyncedAt)}</Text><Text style={styles.reportingHint}>{item.sourceDetail}</Text></View>;
        }}
        ListFooterComponent={<View style={styles.footer}><TouchableOpacity onPress={() => crm.refreshSocialReportingFreshness.mutate()} disabled={crm.refreshSocialReportingFreshness.isPending} style={[styles.refresh, crm.refreshSocialReportingFreshness.isPending && styles.refreshDisabled]}><MaterialIcons name="refresh" size={16} color={CRM_COLORS.ink} /><Text style={styles.refreshText}>{crm.refreshSocialReportingFreshness.isPending ? "Refreshing status…" : "Refresh reporting status"}</Text></TouchableOpacity><View style={styles.boundary}><MaterialIcons name="lock" size={18} color="#5F55D1" /><Text style={styles.boundaryText}>Figures appear only from authorized provider synchronization or a verified callback. “Live signal” means the latest metric arrived through a verified provider callback; all other status labels explain the cache and setup state.</Text></View></View>}
      />
    </ScreenContainer>
  );
}

function Metric({ icon, label, value, color }: { icon: keyof typeof MaterialIcons.glyphMap; label: string; value: number; color: string }) { return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: `${color}1F` }]}><MaterialIcons name={icon} size={17} color={color} /></View><Text style={styles.metricValue}>{value.toLocaleString()}</Text><Text style={styles.metricLabel}>{label}</Text></View>; }

const styles = StyleSheet.create({
  list: { paddingBottom: 22, paddingTop: 4 }, top: { alignItems: "center", flexDirection: "row" }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, topCopy: { flex: 1, marginLeft: 11 }, spacer: { width: 42 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 9, fontWeight: "900", letterSpacing: 1 }, title: { color: CRM_COLORS.ink, fontSize: 22, fontWeight: "900", marginTop: 2 }, rangeRow: { flexDirection: "row", gap: 8, marginTop: 18 }, range: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 9 }, rangeActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, rangeText: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "900" }, rangeTextActive: { color: "#FFFFFF" }, metrics: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 15 }, metric: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, padding: 12, width: "48.7%" }, metricIcon: { alignItems: "center", borderRadius: 10, height: 27, justifyContent: "center", width: 27 }, metricValue: { color: CRM_COLORS.ink, fontSize: 20, fontWeight: "900", marginTop: 10 }, metricLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800", marginTop: 3 }, rateCard: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", justifyContent: "space-around", marginTop: 14, padding: 15 }, rateLabel: { color: "#5F55D1", fontSize: 9, fontWeight: "900", letterSpacing: 0.6 }, rateValue: { color: CRM_COLORS.ink, fontSize: 23, fontWeight: "900", marginTop: 5 }, rateDivider: { backgroundColor: "#D6D2FF", height: 38, width: 1 }, loading: { alignItems: "center", paddingTop: 42 }, loadingText: { color: CRM_COLORS.muted, fontSize: 13 }, sectionHeading: { marginTop: 25 }, platformRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flexDirection: "row", marginBottom: 8, padding: 12 }, platformCircle: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 14, height: 29, justifyContent: "center", width: 29 }, platformInitial: { color: "#0D8477", fontSize: 12, fontWeight: "900" }, platformCopy: { flex: 1, marginLeft: 10 }, platformName: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, platformData: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 3 }, platformClicks: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900" }, reportingRow: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, marginBottom: 8, padding: 12 }, reportingTop: { alignItems: "flex-start", flexDirection: "row" }, reportingCopy: { flex: 1 }, accountName: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, accountPlatform: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 2, textTransform: "capitalize" }, reportingPill: { borderRadius: 9, paddingHorizontal: 8, paddingVertical: 5 }, reportingPillText: { fontSize: 9, fontWeight: "900" }, pill_live: { backgroundColor: "#DDF7EE" }, pillText_live: { color: "#087D5A" }, pill_fresh: { backgroundColor: CRM_COLORS.tealSoft }, pillText_fresh: { color: "#087D6F" }, pill_stale: { backgroundColor: "#FFF0D7" }, pillText_stale: { color: "#A95C00" }, pill_ready: { backgroundColor: CRM_COLORS.lavenderSoft }, pillText_ready: { color: "#5F55D1" }, pill_setup: { backgroundColor: "#F2F3F5" }, pillText_setup: { color: CRM_COLORS.slate }, reportingDate: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "800", marginTop: 11 }, reportingHint: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 14, marginTop: 4 }, footer: { marginTop: 18 }, refresh: { alignItems: "center", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 42 }, refreshDisabled: { opacity: 0.6 }, refreshText: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "900" }, boundary: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 15, flexDirection: "row", gap: 10, marginTop: 14, padding: 13 }, boundaryText: { color: CRM_COLORS.slate, flex: 1, fontSize: 11, lineHeight: 16 },
});
