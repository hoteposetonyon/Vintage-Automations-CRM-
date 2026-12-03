import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ActionButton, Avatar, CRM_COLORS, DetailSheet, SectionTitle, StatusPill } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { advanceDeal, formatCurrency, getContact, PIPELINE_STAGES, type DealStage, useCRMState } from "@/lib/crm-store";
import { ScreenContainer } from "@/components/screen-container";

const stageTone: Record<DealStage, "teal" | "lavender" | "gold" | "coral" | "success" | "neutral"> = {
  "New Lead": "lavender", Contacted: "teal", Qualified: "gold", "Proposal Sent": "coral", Won: "success", Lost: "neutral",
};

export default function PipelineScreen() {
  const local = useCRMState();
  const crm = usePersistentCRM();
  const synced = crm.isAuthenticated && Boolean(crm.workspace);
  const deals = synced ? crm.workspace!.deals : local.deals;
  const contacts = synced ? crm.workspace!.contacts : local.contacts;
  const [selectedStage, setSelectedStage] = useState<DealStage | "All">("All");
  const [selectedId, setSelectedId] = useState<number | string | null>(null);
  const shownDeals = useMemo(() => selectedStage === "All" ? deals : deals.filter((deal) => deal.stage === selectedStage), [deals, selectedStage]);
  const selectedDeal = deals.find((deal) => deal.id === selectedId);
  const contact = selectedDeal ? (synced ? contacts.find((item) => item.id === selectedDeal.contactId) : getContact(String(selectedDeal.contactId))) : undefined;
  const nextStage = selectedDeal ? PIPELINE_STAGES[PIPELINE_STAGES.indexOf(selectedDeal.stage as DealStage) + 1] : undefined;

  async function progressDeal() {
    if (!selectedDeal || !nextStage) return;
    if (synced) await crm.updateDeal.mutateAsync({ id: Number(selectedDeal.id), stage: nextStage });
    else advanceDeal(String(selectedDeal.id));
    setSelectedId(null);
  }

  const openCreate = () => crm.isAuthenticated ? router.push("/deal/new") : crm.startSync();

  return <ScreenContainer className="px-5" containerClassName="bg-background">
    <View style={styles.header}><View><Text style={styles.eyebrow}>SALES OPERATIONS</Text><Text style={styles.title}>Pipeline</Text></View><TouchableOpacity activeOpacity={0.75} onPress={openCreate} style={styles.headerIcon}><MaterialIcons name="add" color={CRM_COLORS.ink} size={23} /></TouchableOpacity></View>
    {crm.isAuthenticated && crm.isWorkspaceLoading ? <View style={styles.loadingRow}><ActivityIndicator color={CRM_COLORS.teal} /><Text style={styles.loadingText}>Syncing your CRM workspace…</Text></View> : null}
    {!crm.isAuthenticated ? <TouchableOpacity activeOpacity={0.78} onPress={crm.startSync} style={styles.syncBanner}><MaterialIcons name="cloud-sync" color="#5F55D1" size={19} /><Text style={styles.syncText}>Sign in to keep your pipeline across devices</Text><MaterialIcons name="chevron-right" color="#5F55D1" size={20} /></TouchableOpacity> : null}
    <FlatList horizontal data={["All", ...PIPELINE_STAGES] as const} keyExtractor={(item) => item} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} renderItem={({ item }) => { const active = selectedStage === item; return <TouchableOpacity activeOpacity={0.75} onPress={() => setSelectedStage(item)} style={[styles.filterChip, active && styles.filterChipActive]}><Text style={[styles.filterText, active && styles.filterTextActive]}>{item}</Text></TouchableOpacity>; }} />
    <View style={styles.listHeading}><SectionTitle title={`${shownDeals.length} deal${shownDeals.length === 1 ? "" : "s"}`} /><Text style={styles.listValue}>{formatCurrency(shownDeals.reduce((sum, deal) => sum + deal.value, 0))}</Text></View>
    <FlatList data={shownDeals} keyExtractor={(item) => String(item.id)} showsVerticalScrollIndicator={false} contentContainerStyle={styles.dealList} renderItem={({ item }) => <TouchableOpacity activeOpacity={0.78} onPress={() => setSelectedId(item.id)} style={styles.dealCard}><View style={styles.dealTop}><StatusPill label={item.stage} tone={stageTone[item.stage as DealStage]} /><Text style={styles.value}>{formatCurrency(item.value)}</Text></View><Text style={styles.dealName}>{item.name}</Text><Text style={styles.company}>{item.company}</Text><View style={styles.dealFooter}><View style={styles.ownerRow}><Avatar initials={item.owner === "Unassigned" ? "?" : item.owner.split(" ").map((part) => part[0]).join("")} size={26} /><Text style={styles.owner}>{item.owner}</Text></View><Text style={styles.nextAction}>{item.nextAction}</Text></View></TouchableOpacity>} />
    <DetailSheet visible={Boolean(selectedDeal)} title={selectedDeal?.name ?? "Deal"} subtitle={selectedDeal ? `${selectedDeal.company} · ${formatCurrency(selectedDeal.value)}` : undefined} onClose={() => setSelectedId(null)}>{selectedDeal ? <View style={styles.sheetBody}><View style={styles.sheetContact}><Avatar initials={contact?.initials ?? "?"} /><View style={styles.sheetContactText}><Text style={styles.sheetContactName}>{contact?.name ?? "Unknown contact"}</Text><Text style={styles.sheetContactRole}>{contact ? `${contact.role} · ${contact.company}` : ""}</Text></View></View><View style={styles.detailBlock}><Text style={styles.detailLabel}>NEXT ACTION</Text><Text style={styles.detailValue}>{selectedDeal.nextAction}</Text></View><View style={styles.detailBlock}><Text style={styles.detailLabel}>CURRENT STAGE</Text><StatusPill label={selectedDeal.stage} tone={stageTone[selectedDeal.stage as DealStage]} /></View><View style={styles.sheetActions}>{synced ? <ActionButton label="Edit deal" icon="edit" variant="secondary" onPress={() => { setSelectedId(null); router.push(`/deal/${selectedDeal.id}`); }} /> : null}{nextStage ? <ActionButton label={`Move to ${nextStage}`} icon="trending-up" onPress={progressDeal} /> : <Text style={styles.closedDealText}>This deal is closed and will remain in its current stage.</Text>}</View></View> : null}</DetailSheet>
  </ScreenContainer>;
}

const styles = StyleSheet.create({
  header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 16, paddingTop: 6 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.15 }, title: { color: CRM_COLORS.ink, fontSize: 30, fontWeight: "800", letterSpacing: -0.8, marginTop: 3 }, headerIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 44, justifyContent: "center", width: 44 },
  loadingRow: { alignItems: "center", flexDirection: "row", gap: 9, marginBottom: 12 }, loadingText: { color: CRM_COLORS.muted, fontSize: 12, fontWeight: "700" }, syncBanner: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 14, flexDirection: "row", gap: 8, marginBottom: 14, padding: 11 }, syncText: { color: "#5F55D1", flex: 1, fontSize: 12, fontWeight: "800" },
  filters: { gap: 8, paddingBottom: 15, paddingRight: 20 }, filterChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 999, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 9 }, filterChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, filterText: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "800" }, filterTextActive: { color: "#FFFFFF" }, listHeading: { alignItems: "baseline", flexDirection: "row", justifyContent: "space-between" }, listValue: { color: CRM_COLORS.muted, fontSize: 13, fontWeight: "800" }, dealList: { gap: 11, paddingBottom: 120 },
  dealCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 18, borderWidth: 1, padding: 15 }, dealTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, value: { color: CRM_COLORS.ink, fontSize: 17, fontWeight: "900", letterSpacing: -0.2 }, dealName: { color: CRM_COLORS.ink, fontSize: 16, fontWeight: "800", marginTop: 13 }, company: { color: CRM_COLORS.muted, fontSize: 13, marginTop: 3 }, dealFooter: { alignItems: "center", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 14, paddingTop: 12 }, ownerRow: { alignItems: "center", flexDirection: "row", gap: 7, maxWidth: "43%" }, owner: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "700" }, nextAction: { color: "#0D8477", flex: 1, fontSize: 12, fontWeight: "800", textAlign: "right" },
  sheetBody: { gap: 16 }, sheetContact: { alignItems: "center", backgroundColor: "#F8F8F9", borderRadius: 16, flexDirection: "row", gap: 11, padding: 13 }, sheetContactText: { flex: 1 }, sheetContactName: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "800" }, sheetContactRole: { color: CRM_COLORS.muted, fontSize: 12, marginTop: 3 }, detailBlock: { gap: 6 }, detailLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, detailValue: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "700", lineHeight: 21 }, sheetActions: { flexDirection: "row", flexWrap: "wrap", gap: 9 }, closedDealText: { color: CRM_COLORS.muted, fontSize: 13, lineHeight: 19 },
});
