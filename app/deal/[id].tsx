import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { PIPELINE_STAGES, type DealStage } from "@/lib/crm-store";
import { ScreenContainer } from "@/components/screen-container";

export default function DealEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const crm = usePersistentCRM();
  const deal = useMemo(() => crm.workspace?.deals.find((item) => item.id === Number(id)), [crm.workspace?.deals, id]);
  const [name, setName] = useState(""); const [company, setCompany] = useState(""); const [value, setValue] = useState(""); const [owner, setOwner] = useState(""); const [nextAction, setNextAction] = useState(""); const [stage, setStage] = useState<DealStage>("New Lead");
  useEffect(() => { if (deal) { setName(deal.name); setCompany(deal.company); setValue(String(deal.value)); setOwner(deal.owner); setNextAction(deal.nextAction); setStage(deal.stage); } }, [deal]);
  const activities = crm.workspace?.activities.filter((item) => item.dealId === Number(id)) ?? [];
  async function save() { if (!deal) return; await crm.updateDeal.mutateAsync({ id: deal.id, name, company, value: Number(value.replace(/[^0-9]/g, "")), owner, nextAction, stage }); router.back(); }
  if (crm.isWorkspaceLoading) return <ScreenContainer className="items-center justify-center"><ActivityIndicator color={CRM_COLORS.teal} /></ScreenContainer>;
  if (!deal) return <ScreenContainer className="p-5"><EmptyState label="This deal could not be found." /></ScreenContainer>;
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
    <View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>Edit deal</Text><View style={styles.spacer} /></View>
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <Field label="DEAL NAME" value={name} onChangeText={setName} /><Field label="COMPANY" value={company} onChangeText={setCompany} /><Field label="VALUE (USD)" value={value} onChangeText={setValue} keyboardType="number-pad" /><Field label="OWNER" value={owner} onChangeText={setOwner} /><Field label="NEXT ACTION" value={nextAction} onChangeText={setNextAction} multiline />
      <Text style={styles.label}>PIPELINE STAGE</Text><View style={styles.chips}>{PIPELINE_STAGES.map((item) => <TouchableOpacity key={item} onPress={() => setStage(item)} activeOpacity={0.7}><StatusPill label={item} tone={stage === item ? "teal" : "neutral"} /></TouchableOpacity>)}</View>
      <ActionButton label={crm.updateDeal.isPending ? "Saving…" : "Save changes"} icon="save" onPress={save} disabled={crm.updateDeal.isPending} />
      <View style={styles.timelineHead}><Text style={styles.timelineTitle}>Activity timeline</Text><Text style={styles.audit}>Audit history</Text></View>
      {activities.length ? activities.map((activity) => <View key={activity.id} style={styles.activity}><View style={styles.dot} /><View style={styles.activityCopy}><Text style={styles.activityTitle}>{activity.title}</Text><Text style={styles.activityDetail}>{activity.detail}</Text><Text style={styles.activityTime}>{activity.createdAt.toLocaleString()}</Text></View></View>) : <EmptyState label="No activity has been recorded for this deal yet." />}
    </ScrollView>
  </ScreenContainer>;
}
function Field({ label, multiline, ...props }: { label: string; value: string; onChangeText: (value: string) => void; keyboardType?: "default" | "number-pad"; multiline?: boolean }) { return <View style={styles.group}><Text style={styles.label}>{label}</Text><TextInput {...props} multiline={multiline} returnKeyType="done" style={[styles.input, multiline && styles.multiline]} /></View>; }
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900" }, spacer: { width: 42 }, scroll: { gap: 15, paddingBottom: 25, paddingTop: 20 }, group: { gap: 7 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, multiline: { minHeight: 84, paddingTop: 12, textAlignVertical: "top" }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, timelineHead: { alignItems: "baseline", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 6, paddingTop: 18 }, timelineTitle: { color: CRM_COLORS.ink, fontSize: 17, fontWeight: "900" }, audit: { color: CRM_COLORS.muted, fontSize: 11, fontWeight: "700" }, activity: { flexDirection: "row", gap: 10 }, dot: { backgroundColor: CRM_COLORS.teal, borderRadius: 6, height: 12, marginTop: 4, width: 12 }, activityCopy: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 14, borderWidth: 1, flex: 1, padding: 12 }, activityTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, activityDetail: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17, marginTop: 3 }, activityTime: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 7 }, });
