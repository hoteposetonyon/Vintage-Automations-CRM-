import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { trpc } from "@/lib/trpc";

type Range = "7d" | "30d" | "90d" | "custom";
const RANGE_LABELS: { value: Range; label: string }[] = [{ value: "7d", label: "7 days" }, { value: "30d", label: "30 days" }, { value: "90d", label: "90 days" }, { value: "custom", label: "Custom" }];

function localDate(value: string, end = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return new Date(`${value}T${end ? "23:59:59.999" : "00:00:00.000"}`);
}

export default function AnalyticsScreen() {
  const crm = usePersistentCRM();
  const [range, setRange] = useState<Range>("30d");
  const [startText, setStartText] = useState("");
  const [endText, setEndText] = useState("");
  const hasCustomRange = range !== "custom" || Boolean(localDate(startText) && localDate(endText, true));
  const analyticsQuery = trpc.crm.analytics.useQuery({ range, startAt: range === "custom" ? localDate(startText) : undefined, endAt: range === "custom" ? localDate(endText, true) : undefined }, { enabled: crm.isAuthenticated && hasCustomRange, staleTime: 15_000 });
  const analytics = analyticsQuery.data;
  const maximumActivity = useMemo(() => Math.max(...(analytics?.activityVolume.map((item) => item.count) ?? [1]), 1), [analytics?.activityVolume]);
  const maximumStage = useMemo(() => Math.max(...(analytics?.pipeline.stageCounts.map((item) => item.count) ?? [1]), 1), [analytics?.pipeline.stageCounts]);

  if (!crm.isAuthenticated) return <ScreenContainer className="p-5"><EmptyState label="Sign in to view protected CRM analytics." /></ScreenContainer>;
  return <ScreenContainer className="px-5" containerClassName="bg-background">
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.header}><View><Text style={styles.eyebrow}>PERFORMANCE</Text><Text style={styles.title}>Analytics</Text></View><View style={styles.headerIcon}><MaterialIcons name="insights" color={CRM_COLORS.teal} size={23} /></View></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rangeRow}>{RANGE_LABELS.map((item) => <TouchableOpacity key={item.value} onPress={() => setRange(item.value)} style={[styles.rangeChip, range === item.value && styles.rangeChipActive]}><Text style={[styles.rangeLabel, range === item.value && styles.rangeLabelActive]}>{item.label}</Text></TouchableOpacity>)}</ScrollView>
      {range === "custom" ? <View style={styles.customRange}><TextInput value={startText} onChangeText={setStartText} placeholder="Start YYYY-MM-DD" placeholderTextColor="#9AA0AE" style={styles.dateInput} autoCapitalize="none" /><TextInput value={endText} onChangeText={setEndText} placeholder="End YYYY-MM-DD" placeholderTextColor="#9AA0AE" style={styles.dateInput} autoCapitalize="none" /></View> : null}
      {range === "custom" && !hasCustomRange ? <Text style={styles.hint}>Enter dates in YYYY-MM-DD format to load a custom period.</Text> : null}
      {analyticsQuery.isLoading ? <View style={styles.loading}><ActivityIndicator color={CRM_COLORS.teal} /></View> : null}
      {analyticsQuery.error ? <EmptyState label="Analytics could not be loaded for this period." /> : null}
      {analytics ? <>
        <View style={styles.kpis}><Kpi label="WIN RATE" value={`${analytics.period.winRate}%`} tone="#0D8477" /><Kpi label="ACTIVITIES" value={String(analytics.totalActivities)} tone="#5F55D1" /><Kpi label="PIPELINE" value={formatMoney(analytics.totalPipelineValue)} tone={CRM_COLORS.ink} /></View>
        <View style={styles.card}><View style={styles.cardHead}><View><Text style={styles.cardTitle}>Pipeline funnel</Text><Text style={styles.cardSub}>Current organization pipeline</Text></View><StatusPill label={`${analytics.pipeline.closed} closed`} tone="lavender" /></View>{analytics.pipeline.stageCounts.map((item) => <View key={item.stage} style={styles.funnelRow}><View style={styles.funnelTop}><Text style={styles.funnelLabel}>{item.stage}</Text><Text style={styles.funnelCount}>{item.count}</Text></View><View style={styles.track}><View style={[styles.fill, { width: `${Math.max((item.count / maximumStage) * 100, item.count ? 8 : 0)}%` }]} /></View></View>)}</View>
        <View style={styles.card}><Text style={styles.cardTitle}>Stage carry-through</Text><Text style={styles.cardSub}>How active opportunities progress</Text><View style={styles.transitions}>{analytics.pipeline.transitions.map((transition) => <View style={styles.transition} key={transition.label}><Text style={styles.transitionRate}>{transition.rate}%</Text><Text style={styles.transitionLabel}>{transition.from}</Text><MaterialIcons name="arrow-forward" size={14} color={CRM_COLORS.muted} /><Text style={styles.transitionLabel}>{transition.to}</Text></View>)}</View></View>
        <View style={styles.card}><Text style={styles.cardTitle}>Activity volume</Text><Text style={styles.cardSub}>Recorded interactions in the selected period</Text><View style={styles.chart}>{analytics.activityVolume.map((item) => <View key={item.date} style={styles.barColumn}><View style={[styles.bar, { height: Math.max((item.count / maximumActivity) * 88, item.count ? 5 : 1) }]} /><Text style={styles.barLabel}>{item.date.slice(5)}</Text></View>)}</View></View>
        <View style={styles.card}><Text style={styles.cardTitle}>Interaction mix</Text><Text style={styles.cardSub}>Activities by recorded event type</Text><View style={styles.mix}>{Object.entries(analytics.activityTypes).length ? Object.entries(analytics.activityTypes).map(([type, count]) => <StatusPill key={type} label={`${type.replace(/_/g, " ")} · ${count}`} tone="teal" />) : <Text style={styles.muted}>No activities were recorded in this period.</Text>}</View></View>
      </> : null}
    </ScrollView>
  </ScreenContainer>;
}

function Kpi({ label, value, tone }: { label: string; value: string; tone: string }) { return <View style={styles.kpi}><Text style={[styles.kpiValue, { color: tone }]} numberOfLines={1}>{value}</Text><Text style={styles.kpiLabel}>{label}</Text></View>; }
function formatMoney(value: number) { return new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value); }
const styles = StyleSheet.create({ scroll: { gap: 15, paddingBottom: 120, paddingTop: 10 }, header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.1 }, title: { color: CRM_COLORS.ink, fontSize: 30, fontWeight: "900", letterSpacing: -0.8, marginTop: 3 }, headerIcon: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 16, height: 44, justifyContent: "center", width: 44 }, rangeRow: { gap: 8 }, rangeChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 10 }, rangeChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, rangeLabel: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "800" }, rangeLabelActive: { color: "#FFFFFF" }, customRange: { flexDirection: "row", gap: 9 }, dateInput: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, color: CRM_COLORS.ink, flex: 1, fontSize: 12, height: 44, paddingHorizontal: 11 }, hint: { color: CRM_COLORS.muted, fontSize: 12 }, loading: { alignItems: "center", paddingVertical: 28 }, kpis: { flexDirection: "row", gap: 8 }, kpi: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flex: 1, gap: 4, paddingHorizontal: 10, paddingVertical: 13 }, kpiValue: { fontSize: 17, fontWeight: "900" }, kpiLabel: { color: CRM_COLORS.muted, fontSize: 9, fontWeight: "900", letterSpacing: 0.6 }, card: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 18, borderWidth: 1, gap: 12, padding: 15 }, cardHead: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" }, cardTitle: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "900" }, cardSub: { color: CRM_COLORS.muted, fontSize: 11, marginTop: 3 }, funnelRow: { gap: 5 }, funnelTop: { flexDirection: "row", justifyContent: "space-between" }, funnelLabel: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "700" }, funnelCount: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, track: { backgroundColor: "#EDEEF1", borderRadius: 4, height: 7, overflow: "hidden" }, fill: { backgroundColor: CRM_COLORS.teal, borderRadius: 4, height: 7 }, transitions: { gap: 8 }, transition: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 12, flexDirection: "row", gap: 6, padding: 10 }, transitionRate: { color: "#5F55D1", fontSize: 14, fontWeight: "900", minWidth: 34 }, transitionLabel: { color: CRM_COLORS.slate, flex: 1, fontSize: 10, fontWeight: "700" }, chart: { alignItems: "flex-end", flexDirection: "row", gap: 4, height: 116, overflow: "hidden" }, barColumn: { alignItems: "center", flex: 1, gap: 5, justifyContent: "flex-end" }, bar: { backgroundColor: "#5F55D1", borderRadius: 3, maxWidth: 16, width: "100%" }, barLabel: { color: CRM_COLORS.muted, fontSize: 8, transform: [{ rotate: "-45deg" }] }, mix: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, muted: { color: CRM_COLORS.muted, fontSize: 12 }, });
