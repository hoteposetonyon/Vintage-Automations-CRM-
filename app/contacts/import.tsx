import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { readCsvPickerAsset } from "@/lib/csv-asset-reader";

type ImportPreview = { headers: string[]; mapping: Record<string, string | null>; totalRows: number; validRows: number; rejectedRows: number; truncated: boolean; rows: { rowNumber: number; name: string; email: string; company: string; errors: string[] }[] };

export default function ContactImportScreen() {
  const crm = usePersistentCRM();
  const [fileName, setFileName] = useState("");
  const [csvText, setCsvText] = useState("");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [ownerUserId, setOwnerUserId] = useState<number | undefined>();
  const [tagText, setTagText] = useState("");
  const [error, setError] = useState("");
  const members = useMemo(() => crm.organization?.members.filter((member) => member.status === "active" && member.userId) ?? [], [crm.organization?.members]);

  async function chooseFile() {
    setError("");
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ["text/csv", "text/comma-separated-values", "application/vnd.ms-excel", "text/plain"], copyToCacheDirectory: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.size && asset.size > 1_000_000) { setError("Choose a CSV smaller than 1 MB (up to 1,000 rows). "); return; }
      const content = await readCsvPickerAsset(asset, Platform.OS === "web" ? "web" : "native", {
        readNativeText,
        readWebUriText: async (uri) => (await fetch(uri)).text(),
      });
      if (!asset.name.toLowerCase().endsWith(".csv")) { setError("Choose a .csv contact export."); return; }
      setFileName(asset.name);
      setCsvText(content);
      const nextPreview = await crm.previewContactImport.mutateAsync({ csvText: content });
      setPreview(nextPreview);
    } catch (nextError) {
      setPreview(null);
      setError(nextError instanceof Error ? nextError.message : "The CSV could not be read. Please try another file.");
    }
  }

  async function confirmImport() {
    if (!preview || !csvText) return;
    setError("");
    try {
      const appendTags = tagText.split(",").map((tag) => tag.trim()).filter(Boolean);
      await crm.commitContactImport.mutateAsync({ fileName, csvText, ownerUserId, appendTags });
      router.replace("/(tabs)/contacts");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The contact import could not be completed.");
    }
  }

  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
    <View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>Import contacts</Text><View style={styles.spacer} /></View>
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.infoCard}><MaterialIcons name="upload-file" size={22} color="#5F55D1" /><View style={styles.infoCopy}><Text style={styles.infoTitle}>Bring your existing contacts</Text><Text style={styles.infoText}>Choose a CSV with Name and Email columns. Review the automatic mapping before importing.</Text></View></View>
      <TouchableOpacity onPress={chooseFile} activeOpacity={0.78} style={styles.filePicker}><MaterialIcons name="description" size={22} color={CRM_COLORS.teal} /><View style={styles.fileCopy}><Text style={styles.fileTitle}>{fileName || "Choose CSV file"}</Text><Text style={styles.fileSub}>{fileName ? "Tap to replace" : "Maximum 1,000 rows / 1 MB"}</Text></View><MaterialIcons name="chevron-right" size={22} color={CRM_COLORS.muted} /></TouchableOpacity>
      {crm.previewContactImport.isPending ? <ActivityIndicator color={CRM_COLORS.teal} /> : null}
      {preview ? <>
        <View style={styles.metrics}><Metric label="VALID" value={preview.validRows} tone="#0D8477" /><Metric label="REVIEW" value={preview.rejectedRows} tone="#D95D50" /><Metric label="TOTAL" value={preview.totalRows} tone="#5F55D1" /></View>
        {preview.truncated ? <Text style={styles.warning}>Only the first 1,000 rows can be imported. Extra rows will be skipped.</Text> : null}
        <View style={styles.section}><Text style={styles.label}>AUTO-MAPPED COLUMNS</Text><View style={styles.chips}>{Object.entries(preview.mapping).filter(([, header]) => header).map(([field, header]) => <StatusPill key={field} label={`${field}: ${header}`} tone="teal" />)}</View></View>
        <View style={styles.section}><Text style={styles.label}>ASSIGN IMPORTED CONTACTS TO</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ownerChoices}><TouchableOpacity onPress={() => setOwnerUserId(undefined)} style={[styles.ownerChip, !ownerUserId && styles.ownerChipActive]}><Text style={[styles.ownerText, !ownerUserId && styles.ownerTextActive]}>Me</Text></TouchableOpacity>{members.map((member) => <TouchableOpacity key={member.id} onPress={() => setOwnerUserId(member.userId ?? undefined)} style={[styles.ownerChip, ownerUserId === member.userId && styles.ownerChipActive]}><Text style={[styles.ownerText, ownerUserId === member.userId && styles.ownerTextActive]}>{member.name || member.email || `Member ${member.id}`}</Text></TouchableOpacity>)}</ScrollView></View>
        <View style={styles.section}><Text style={styles.label}>ADD TAGS TO EVERY CONTACT</Text><TextInput value={tagText} onChangeText={setTagText} placeholder="Example: Legacy import, August leads" placeholderTextColor="#9AA0AE" style={styles.input} returnKeyType="done" /></View>
        <View style={styles.section}><Text style={styles.label}>PREVIEW</Text>{preview.rows.slice(0, 4).map((row) => <View style={styles.previewRow} key={row.rowNumber}><View style={styles.previewText}><Text style={styles.previewName}>{row.name || `Row ${row.rowNumber}`}</Text><Text style={styles.previewMeta}>{row.email || "No email"} · {row.company}</Text></View><Text style={[styles.previewStatus, row.errors.length ? styles.previewBad : styles.previewGood]}>{row.errors.length ? "Review" : "Ready"}</Text></View>)}</View>
        <ActionButton label={crm.commitContactImport.isPending ? "Importing…" : `Import ${preview.validRows} contacts`} icon="cloud-upload" onPress={confirmImport} disabled={crm.commitContactImport.isPending || preview.validRows === 0} />
      </> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  </ScreenContainer>;
}

async function readNativeText(uri: string) {
  const FileSystem = await import("expo-file-system/legacy");
  return FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.UTF8 });
}

function Metric({ label, value, tone }: { label: string; value: number; tone: string }) { return <View style={styles.metric}><Text style={[styles.metricValue, { color: tone }]}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>; }
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900" }, spacer: { width: 42 }, scroll: { gap: 16, paddingBottom: 28, paddingTop: 20 }, infoCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", gap: 11, padding: 14 }, infoCopy: { flex: 1, gap: 4 }, infoTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, infoText: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17 }, filePicker: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, flexDirection: "row", gap: 11, padding: 14 }, fileCopy: { flex: 1 }, fileTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "800" }, fileSub: { color: CRM_COLORS.muted, fontSize: 11, marginTop: 3 }, metrics: { flexDirection: "row", gap: 9 }, metric: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flex: 1, gap: 4, paddingVertical: 12 }, metricValue: { fontSize: 21, fontWeight: "900" }, metricLabel: { color: CRM_COLORS.muted, fontSize: 9, fontWeight: "900", letterSpacing: 0.7 }, warning: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, section: { gap: 8 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.9 }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, ownerChoices: { gap: 8 }, ownerChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 }, ownerChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, ownerText: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "800" }, ownerTextActive: { color: "#FFFFFF" }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, previewRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 14, borderWidth: 1, flexDirection: "row", gap: 8, padding: 11 }, previewText: { flex: 1 }, previewName: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, previewMeta: { color: CRM_COLORS.muted, fontSize: 11, marginTop: 3 }, previewStatus: { fontSize: 11, fontWeight: "900" }, previewGood: { color: CRM_COLORS.teal }, previewBad: { color: CRM_COLORS.coral }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700", lineHeight: 17 }, });
