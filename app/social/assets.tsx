import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

function readableBytes(bytes: number | null | undefined) {
  if (!bytes) return "File size unavailable";
  return bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1_000))} KB`;
}

export default function SocialAssetsScreen() {
  const crm = usePersistentCRM();
  const [error, setError] = useState("");
  const assets = useMemo(() => crm.socialWorkspace?.assets ?? [], [crm.socialWorkspace?.assets]);

  async function chooseAssets() {
    setError("");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsMultipleSelection: true,
      selectionLimit: 8,
      base64: true,
      quality: 0.86,
    });
    if (result.canceled) return;
    try {
      for (const asset of result.assets) {
        if (!asset.base64) throw new Error("This file could not be prepared for secure upload. Please choose another image or a smaller video.");
        await crm.uploadSocialMediaAsset.mutateAsync({
          fileName: asset.fileName ?? `social-${Date.now()}.${asset.mimeType?.startsWith("video/") ? "mp4" : "jpg"}`,
          mimeType: asset.mimeType ?? (asset.type === "video" ? "video/mp4" : "image/jpeg"),
          base64: asset.base64,
          width: asset.width ?? undefined,
          height: asset.height ?? undefined,
          durationSeconds: asset.duration ? Math.max(1, Math.round(asset.duration / 1000)) : undefined,
        });
      }
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The selected asset could not be uploaded.");
    }
  }

  function archiveAsset(id: number, fileName: string) {
    Alert.alert("Archive asset?", `${fileName} will be removed from the active library. Existing posts keep their attachment history.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Archive", style: "destructive", onPress: () => crm.archiveSocialMediaAsset.mutate({ id }) },
    ]);
  }

  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
    <View style={styles.header}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><View style={styles.headerCopy}><Text style={styles.eyebrow}>SOCIAL LIBRARY</Text><Text style={styles.title}>Media assets</Text></View><View style={styles.spacer} /></View>
    <View style={styles.note}><MaterialIcons name="lock" size={18} color="#0D8477" /><Text style={styles.noteText}>Assets stay in your organization workspace. They are only attached to content you approve for delivery.</Text></View>
    {error ? <Text style={styles.error}>{error}</Text> : null}
    <ActionButton label={crm.uploadSocialMediaAsset.isPending ? "Uploading…" : "Add photo or video"} icon="add-photo-alternate" onPress={chooseAssets} disabled={crm.uploadSocialMediaAsset.isPending} />
    <FlatList data={assets} keyExtractor={(item) => String(item.id)} contentContainerStyle={styles.list} ListEmptyComponent={<EmptyState label="Your media library is empty. Add a photo or video to reuse it safely in social posts." />} renderItem={({ item }) => <View style={styles.assetCard}><View style={[styles.assetIcon, item.kind === "video" && styles.videoIcon]}><MaterialIcons name={item.kind === "video" ? "videocam" : "image"} size={23} color={item.kind === "video" ? "#5F55D1" : CRM_COLORS.teal} /></View><View style={styles.assetCopy}><Text style={styles.assetName} numberOfLines={1}>{item.fileName}</Text><Text style={styles.assetMeta}>{item.kind} · {readableBytes(item.bytes)}{item.width && item.height ? ` · ${item.width}×${item.height}` : ""}</Text><StatusPill label={item.status === "active" ? "Ready" : item.status} tone={item.status === "active" ? "teal" : "gold"} /></View><TouchableOpacity onPress={() => archiveAsset(item.id, item.fileName)} style={styles.archive}><MaterialIcons name="archive" size={18} color={CRM_COLORS.muted} /></TouchableOpacity></View>} />
  </ScreenContainer>;
}

const styles = StyleSheet.create({ header: { alignItems: "center", flexDirection: "row", gap: 11, paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, headerCopy: { flex: 1 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1 }, title: { color: CRM_COLORS.ink, fontSize: 22, fontWeight: "900", marginTop: 2 }, spacer: { width: 42 }, note: { alignItems: "flex-start", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 15, flexDirection: "row", gap: 9, marginVertical: 16, padding: 12 }, noteText: { color: CRM_COLORS.slate, flex: 1, fontSize: 11, lineHeight: 16 }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700", marginBottom: 10 }, list: { gap: 9, paddingBottom: 30, paddingTop: 15 }, assetCard: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, flexDirection: "row", padding: 12 }, assetIcon: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 13, height: 48, justifyContent: "center", width: 48 }, videoIcon: { backgroundColor: CRM_COLORS.lavenderSoft }, assetCopy: { flex: 1, gap: 4, marginLeft: 11 }, assetName: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, assetMeta: { color: CRM_COLORS.muted, fontSize: 10, textTransform: "capitalize" }, archive: { alignItems: "center", height: 38, justifyContent: "center", width: 38 } });
