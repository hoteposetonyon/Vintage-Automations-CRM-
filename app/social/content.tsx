import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

const platforms = ["facebook", "instagram", "linkedin", "x", "tiktok", "youtube", "pinterest", "threads"] as const;
const formats = ["text", "image", "carousel", "video", "reel", "short", "story"] as const;

export default function SocialContentToolsScreen() {
  const crm = usePersistentCRM();
  const social = crm.socialWorkspace;
  const [mode, setMode] = useState<"templates" | "brief">("templates");
  const [templateName, setTemplateName] = useState("");
  const [templateBody, setTemplateBody] = useState("");
  const [templateFormat, setTemplateFormat] = useState<(typeof formats)[number]>("text");
  const [templatePlatforms, setTemplatePlatforms] = useState<(typeof platforms)[number][]>(["instagram"]);
  const [campaignId, setCampaignId] = useState<number | null>(null);
  const [audience, setAudience] = useState("");
  const [message, setMessage] = useState("");
  const [cta, setCta] = useState("");
  const [tone, setTone] = useState("");
  const [error, setError] = useState("");

  const campaigns = social?.campaigns ?? [];
  const templates = social?.templates ?? [];
  const selectedBrief = useMemo(
    () => social?.briefs.find((brief) => brief.campaignId === campaignId),
    [campaignId, social?.briefs],
  );

  function togglePlatform(platform: (typeof platforms)[number]) {
    setTemplatePlatforms((items) => items.includes(platform) ? items.filter((item) => item !== platform) : [...items, platform]);
  }

  async function saveTemplate() {
    if (templateName.trim().length < 2 || !templateBody.trim()) {
      setError("Enter a template name and draft copy.");
      return;
    }
    setError("");
    await crm.createSocialContentTemplate.mutateAsync({
      name: templateName.trim(),
      body: templateBody.trim(),
      suggestedFormat: templateFormat,
      suggestedPlatforms: templatePlatforms,
    });
    setTemplateName("");
    setTemplateBody("");
  }

  async function saveBrief() {
    if (!campaignId) {
      setError("Select a campaign before saving its brief.");
      return;
    }
    setError("");
    await crm.saveSocialCampaignBrief.mutateAsync({
      campaignId,
      targetAudience: audience || undefined,
      keyMessage: message || undefined,
      callToAction: cta || undefined,
      voiceAndTone: tone || undefined,
    });
  }

  function selectCampaign(id: number) {
    setCampaignId(id);
    const brief = social?.briefs.find((item) => item.campaignId === id);
    setAudience(brief?.targetAudience ?? "");
    setMessage(brief?.keyMessage ?? "");
    setCta(brief?.callToAction ?? "");
    setTone(brief?.voiceAndTone ?? "");
  }

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} />
        </TouchableOpacity>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>CONTENT OPERATIONS</Text>
          <Text style={styles.title}>Templates & briefs</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity onPress={() => setMode("templates")} style={[styles.tab, mode === "templates" && styles.tabActive]}>
          <Text style={[styles.tabText, mode === "templates" && styles.tabTextActive]}>Templates</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setMode("brief")} style={[styles.tab, mode === "brief" && styles.tabActive]}>
          <Text style={[styles.tabText, mode === "brief" && styles.tabTextActive]}>Campaign brief</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {mode === "templates" ? (
          <>
            <Text style={styles.helper}>Create reusable, review-ready copy. Apply a template in the post composer, then tailor it per network.</Text>
            <Field label="TEMPLATE NAME" value={templateName} onChangeText={setTemplateName} placeholder="Example: Product launch" />
            <Field label="DRAFT COPY" value={templateBody} onChangeText={setTemplateBody} placeholder="Write reusable copy…" multiline />
            <Label text="SUGGESTED FORMAT" />
            <Chips items={formats} selected={templateFormat} onPress={setTemplateFormat} />
            <Label text="SUGGESTED PLATFORMS" />
            <View style={styles.chips}>
              {platforms.map((platform) => (
                <TouchableOpacity key={platform} onPress={() => togglePlatform(platform)} style={[styles.chip, templatePlatforms.includes(platform) && styles.chipActive]}>
                  <Text style={[styles.chipText, templatePlatforms.includes(platform) && styles.chipTextActive]}>{platform}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <ActionButton label={crm.createSocialContentTemplate.isPending ? "Saving…" : "Save template"} icon="content-copy" onPress={saveTemplate} disabled={crm.createSocialContentTemplate.isPending} />
            <View style={styles.list}>
              {templates.length ? templates.map((template) => (
                <View key={template.id} style={styles.templateCard}>
                  <View style={styles.templateHead}>
                    <Text style={styles.templateName}>{template.name}</Text>
                    <StatusPill label={template.suggestedFormat} tone="lavender" />
                  </View>
                  <Text style={styles.templateBody} numberOfLines={3}>{template.body}</Text>
                  <Text style={styles.templateMeta}>{template.suggestedPlatforms.join(" · ")}</Text>
                </View>
              )) : <EmptyState label="No reusable templates yet." />}
            </View>
          </>
        ) : (
          <>
            <Text style={styles.helper}>A campaign brief keeps copy, tone, audience, and approval expectations consistent for every post in a campaign.</Text>
            <Label text="CHOOSE CAMPAIGN" />
            <View style={styles.chips}>
              {campaigns.map((campaign) => (
                <TouchableOpacity key={campaign.id} onPress={() => selectCampaign(campaign.id)} style={[styles.chip, campaignId === campaign.id && styles.chipActive]}>
                  <Text style={[styles.chipText, campaignId === campaign.id && styles.chipTextActive]}>{campaign.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {campaigns.length ? (
              <>
                <Field label="TARGET AUDIENCE" value={audience} onChangeText={setAudience} placeholder="Who is this for?" />
                <Field label="KEY MESSAGE" value={message} onChangeText={setMessage} placeholder="What must the audience remember?" multiline />
                <Field label="CALL TO ACTION" value={cta} onChangeText={setCta} placeholder="Example: Book a discovery call" />
                <Field label="VOICE & TONE" value={tone} onChangeText={setTone} placeholder="Example: Clear, warm, assured" />
                <ActionButton label={crm.saveSocialCampaignBrief.isPending ? "Saving…" : selectedBrief ? "Update campaign brief" : "Save campaign brief"} icon="assignment" onPress={saveBrief} disabled={crm.saveSocialCampaignBrief.isPending} />
              </>
            ) : <EmptyState label="Create a campaign from the content calendar first." />}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function Label({ text }: { text: string }) { return <Text style={styles.label}>{text}</Text>; }
function Field({ label, multiline, ...props }: { label: string; multiline?: boolean; value: string; onChangeText: (value: string) => void; placeholder: string }) {
  return <View style={styles.field}><Label text={label} /><TextInput {...props} multiline={multiline} placeholderTextColor="#9AA0AE" style={[styles.input, multiline && styles.multiline]} /></View>;
}
function Chips<T extends string>({ items, selected, onPress }: { items: readonly T[]; selected: T; onPress: (item: T) => void }) {
  return <View style={styles.chips}>{items.map((item) => <TouchableOpacity key={item} onPress={() => onPress(item)} style={[styles.chip, item === selected && styles.chipActive]}><Text style={[styles.chipText, item === selected && styles.chipTextActive]}>{item}</Text></TouchableOpacity>)}</View>;
}

const styles = StyleSheet.create({
  header: { alignItems: "center", flexDirection: "row", gap: 11, paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, headerCopy: { flex: 1 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1 }, title: { color: CRM_COLORS.ink, fontSize: 22, fontWeight: "900", marginTop: 2 },
  tabs: { backgroundColor: "#EEF0F3", borderRadius: 13, flexDirection: "row", gap: 4, marginTop: 17, padding: 4 }, tab: { alignItems: "center", borderRadius: 10, flex: 1, paddingVertical: 10 }, tabActive: { backgroundColor: "#FFFFFF" }, tabText: { color: CRM_COLORS.muted, fontSize: 12, fontWeight: "900" }, tabTextActive: { color: CRM_COLORS.ink },
  scroll: { gap: 13, paddingBottom: 34, paddingTop: 17 }, helper: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 18 }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, field: { gap: 7 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, multiline: { minHeight: 92, paddingTop: 12, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, chip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 11, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 9 }, chipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, chipText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "800", textTransform: "capitalize" }, chipTextActive: { color: "#FFFFFF" },
  list: { gap: 9, marginTop: 6 }, templateCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, padding: 13 }, templateHead: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, templateName: { color: CRM_COLORS.ink, flex: 1, fontSize: 13, fontWeight: "900", paddingRight: 8 }, templateBody: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17, marginTop: 8 }, templateMeta: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "800", marginTop: 8, textTransform: "capitalize" },
});
