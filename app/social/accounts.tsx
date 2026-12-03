import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, DetailSheet, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { SOCIAL_PROVIDER_KEYS, SOCIAL_PROVIDER_PROFILES, type SocialProviderKey } from "@/lib/social-provider-profiles";

const platforms = SOCIAL_PROVIDER_KEYS;

function capabilities(platform: SocialProviderKey) {
  const profile = SOCIAL_PROVIDER_PROFILES[platform];
  return [profile.supportsPublishing && "Publishing", profile.supportsWebhooks && "Inbox events", profile.supportsReporting && "Reporting"].filter(Boolean).join(" · ");
}

export default function SocialAccountsScreen() {
  const crm = usePersistentCRM();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [platform, setPlatform] = useState<SocialProviderKey>("instagram");
  const [displayName, setDisplayName] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const canManage = crm.socialWorkspace?.membership.role === "owner" || crm.socialWorkspace?.membership.role === "admin";
  const selectedProfile = SOCIAL_PROVIDER_PROFILES[platform];
  const accounts = crm.socialWorkspace?.accounts ?? [];
  const activationPendingId = crm.requestSocialProviderActivation.isPending ? crm.requestSocialProviderActivation.variables?.socialAccountId : undefined;

  async function submit() {
    if (displayName.trim().length < 2) { setError("Enter the account or brand name."); return; }
    setError("");
    try {
      await crm.createSocialAccountSetup.mutateAsync({ platform, displayName: displayName.trim(), handle: handle.trim() || undefined });
      setDisplayName("");
      setHandle("");
      setSheetOpen(false);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The account setup could not be saved.");
    }
  }

  async function activate(socialAccountId: number) {
    setError("");
    try {
      await crm.requestSocialProviderActivation.mutateAsync({ socialAccountId });
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The activation check could not run.");
    }
  }

  const header = useMemo(() => (
    <View>
      <View style={styles.notice}>
        <MaterialIcons name="shield" size={19} color="#5F55D1" />
        <Text style={styles.noticeText}>Provider credentials and publishing adapters are server-side only. An activation check confirms the protected connection state; it never asks for or stores a secret on this phone.</Text>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Text style={styles.sectionTitle}>Protected connections</Text>
    </View>
  ), [error]);

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
      <View style={styles.top}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityLabel="Go back"><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity>
        <View style={styles.topCopy}><Text style={styles.eyebrow}>SOCIAL ACCOUNTS</Text><Text style={styles.title}>Connections</Text></View>
        {canManage ? <TouchableOpacity onPress={() => setSheetOpen(true)} style={styles.add} accessibilityLabel="Add social account"><MaterialIcons name="add" size={20} color="#FFFFFF" /></TouchableOpacity> : <View style={styles.spacer} />}
      </View>
      <FlatList
        data={accounts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        ListEmptyComponent={<EmptyState label="No social accounts have been requested yet." />}
        renderItem={({ item }) => {
          const profile = SOCIAL_PROVIDER_PROFILES[item.platform as SocialProviderKey];
          const isActivating = activationPendingId === item.id;
          return (
            <View style={styles.account}>
              <View style={styles.accountRow}>
                <View style={styles.accountIcon}><Text style={styles.accountInitial}>{item.platform.slice(0, 1).toUpperCase()}</Text></View>
                <View style={styles.accountCopy}>
                  <Text style={styles.accountName}>{item.displayName}</Text>
                  <Text style={styles.accountDetail}>{item.handle ? `@${item.handle}` : profile?.label ?? item.platform} · {item.status.replaceAll("_", " ")}</Text>
                  <Text style={styles.capabilityText}>{profile ? capabilities(profile.key) : "Provider profile pending"}</Text>
                </View>
                <StatusPill label={item.publishingEnabled ? "Enabled" : "Protected"} tone={item.publishingEnabled ? "success" : "gold"} />
              </View>
              <Text style={styles.accountHint}>{item.statusDetail ?? profile?.activationNote ?? "Provider connection not configured."}</Text>
              {canManage ? <TouchableOpacity onPress={() => activate(item.id)} disabled={isActivating} style={[styles.activationButton, isActivating && styles.activationButtonDisabled]}><MaterialIcons name="verified-user" size={16} color="#FFFFFF" /><Text style={styles.activationButtonText}>{isActivating ? "Checking secure setup…" : item.status === "connected" ? "Recheck activation" : "Check activation"}</Text></TouchableOpacity> : null}
            </View>
          );
        }}
      />
      <DetailSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="Add social account" subtitle="Creates a protected setup request only.">
        <View style={styles.sheetContent}>
          <Text style={styles.fieldLabel}>NETWORK</Text>
          <FlatList horizontal data={platforms} keyExtractor={(value) => value} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.platformList} renderItem={({ item }) => <TouchableOpacity onPress={() => setPlatform(item)} style={[styles.chip, platform === item && styles.chipActive]}><Text style={[styles.chipText, platform === item && styles.chipTextActive]}>{SOCIAL_PROVIDER_PROFILES[item].label}</Text></TouchableOpacity>} />
          <View style={styles.profileCard}><Text style={styles.profileTitle}>{selectedProfile.label} capability profile</Text><Text style={styles.profileMeta}>{capabilities(platform)} · {selectedProfile.supportedFormats.join(", ")}</Text><Text style={styles.profileNote}>{selectedProfile.activationNote}</Text></View>
          <Text style={styles.fieldLabel}>ACCOUNT OR BRAND NAME</Text>
          <TextInput value={displayName} onChangeText={setDisplayName} placeholder="Example: Vintage Automations" placeholderTextColor="#9AA0AE" style={styles.input} returnKeyType="next" />
          <Text style={styles.fieldLabel}>HANDLE (OPTIONAL)</Text>
          <TextInput value={handle} onChangeText={setHandle} autoCapitalize="none" placeholder="Example: vintageautomations" placeholderTextColor="#9AA0AE" style={styles.input} returnKeyType="done" />
          <ActionButton label={crm.createSocialAccountSetup.isPending ? "Saving…" : "Request secure setup"} icon="lock" onPress={submit} disabled={crm.createSocialAccountSetup.isPending} />
        </View>
      </DetailSheet>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: "center", flexDirection: "row", marginTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, topCopy: { flex: 1, marginLeft: 11 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 9, fontWeight: "900", letterSpacing: 1 }, title: { color: CRM_COLORS.ink, fontSize: 22, fontWeight: "900", marginTop: 2 }, spacer: { width: 42 }, add: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 15, height: 42, justifyContent: "center", width: 42 }, notice: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 16, flexDirection: "row", gap: 10, marginTop: 17, padding: 13 }, noticeText: { color: CRM_COLORS.slate, flex: 1, fontSize: 11, lineHeight: 16 }, sectionTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900", marginBottom: 9, marginTop: 18 }, list: { gap: 9, paddingBottom: 28 }, account: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, padding: 13 }, accountRow: { alignItems: "flex-start", flexDirection: "row" }, accountIcon: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 14, height: 31, justifyContent: "center", width: 31 }, accountInitial: { color: "#0D8477", fontSize: 13, fontWeight: "900" }, accountCopy: { flex: 1, marginHorizontal: 9 }, accountName: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, accountDetail: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 3, textTransform: "capitalize" }, capabilityText: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "800", marginTop: 5 }, accountHint: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 14, marginTop: 10 }, activationButton: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 11, flexDirection: "row", gap: 7, justifyContent: "center", marginTop: 11, minHeight: 39, paddingHorizontal: 12 }, activationButtonDisabled: { opacity: 0.65 }, activationButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "900" }, sheetContent: { gap: 12 }, fieldLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, platformList: { gap: 7, paddingRight: 12 }, chip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 }, chipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, chipText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "800" }, chipTextActive: { color: "#FFFFFF" }, profileCard: { backgroundColor: CRM_COLORS.tealSoft, borderRadius: 13, padding: 12 }, profileTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, profileMeta: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "800", lineHeight: 15, marginTop: 5, textTransform: "capitalize" }, profileNote: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 15, marginTop: 7 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 13, minHeight: 45, paddingHorizontal: 12 }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700", marginTop: 12 },
});
