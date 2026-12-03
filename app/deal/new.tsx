import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, StatusPill } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { PIPELINE_STAGES, type DealStage } from "@/lib/crm-store";
import { ScreenContainer } from "@/components/screen-container";

export default function NewDealScreen() {
  const crm = usePersistentCRM();
  const contacts = crm.workspace?.contacts ?? [];
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [value, setValue] = useState("");
  const [owner, setOwner] = useState("E. Vin");
  const [nextAction, setNextAction] = useState("");
  const [stage, setStage] = useState<DealStage>("New Lead");
  const [contactId, setContactId] = useState<number | undefined>();
  const [error, setError] = useState("");
  const contact = contacts.find((item) => item.id === contactId);

  async function submit() {
    if (!name.trim() || !company.trim() || !value.trim() || !nextAction.trim()) { setError("Add a name, company, value, and next action."); return; }
    await crm.createDeal.mutateAsync({ contactId, name: name.trim(), company: company.trim(), value: Number(value.replace(/[^0-9]/g, "")), owner: owner.trim() || "Unassigned", stage, nextAction: nextAction.trim() });
    router.back();
  }
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
    <View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>New deal</Text><View style={styles.spacer} /></View>
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <Text style={styles.caption}>Add a revenue opportunity. Its creation is written to the account activity history.</Text>
      <Field label="DEAL NAME" value={name} onChangeText={setName} placeholder="e.g. Growth Retainer" />
      <Field label="COMPANY" value={company} onChangeText={setCompany} placeholder="Company name" />
      <Field label="VALUE (USD)" value={value} onChangeText={setValue} placeholder="0" keyboardType="number-pad" />
      <Field label="OWNER" value={owner} onChangeText={setOwner} placeholder="Deal owner" />
      <Field label="NEXT ACTION" value={nextAction} onChangeText={setNextAction} placeholder="What moves this forward?" multiline />
      <Text style={styles.label}>PIPELINE STAGE</Text><View style={styles.chips}>{PIPELINE_STAGES.slice(0, 4).map((item) => <TouchableOpacity key={item} onPress={() => setStage(item)} activeOpacity={0.7}><StatusPill label={item} tone={stage === item ? "teal" : "neutral"} /></TouchableOpacity>)}</View>
      <Text style={styles.label}>LINKED CONTACT</Text><View style={styles.chips}>{contacts.map((item) => <TouchableOpacity key={item.id} onPress={() => { setContactId(item.id); if (!company) setCompany(item.company); }} activeOpacity={0.7}><StatusPill label={item.name} tone={contactId === item.id ? "lavender" : "neutral"} /></TouchableOpacity>)}</View>
      {contact ? <Text style={styles.linked}>Linked to {contact.name} at {contact.company}</Text> : null}{error ? <Text style={styles.error}>{error}</Text> : null}
      <ActionButton label={crm.createDeal.isPending ? "Saving…" : "Create deal"} icon="add" onPress={submit} disabled={crm.createDeal.isPending} />
    </ScrollView>
  </ScreenContainer>;
}
function Field({ label, multiline, ...props }: { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; keyboardType?: "default" | "number-pad"; multiline?: boolean }) { return <View style={styles.group}><Text style={styles.label}>{label}</Text><TextInput {...props} multiline={multiline} returnKeyType="done" placeholderTextColor="#9AA0AE" style={[styles.input, multiline && styles.multiline]} /></View>; }
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900" }, spacer: { width: 42 }, scroll: { gap: 15, paddingBottom: 26, paddingTop: 20 }, caption: { color: CRM_COLORS.muted, fontSize: 13, lineHeight: 19 }, group: { gap: 7 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, multiline: { minHeight: 84, paddingTop: 12, textAlignVertical: "top" }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, linked: { color: "#5F55D1", fontSize: 12, fontWeight: "700" }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, });
