import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, EmptyState, SectionTitle, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

function dateLabel(value: Date | string | null) {
  if (!value) return "No date selected";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "No date selected" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function SocialManagementScreen() {
  const crm = usePersistentCRM();
  const social = crm.socialWorkspace;
  const canApprove = social?.membership.role === "owner" || social?.membership.role === "admin";

  async function decidePost(id: number, decision: "approved" | "rejected") {
    await crm.decideSocialPostApproval.mutateAsync({ id, decision });
  }

  if (!crm.isAuthenticated) {
    return <ScreenContainer className="px-5" containerClassName="bg-background"><View style={styles.guestPreview}>
      <View style={styles.guestHeroIcon}><MaterialIcons name="campaign" color="#FFFFFF" size={29} /></View>
      <Text style={styles.guestEyebrow}>SOCIAL MANAGEMENT</Text>
      <Text style={styles.guestTitle}>Plan with control</Text>
      <Text style={styles.guestText}>This segment is ready in your Vintage CRM. Sign in only when you are ready to save campaigns, collaborate on approvals, and connect real social accounts.</Text>
      <View style={styles.previewCard}>
        <PreviewRow icon="calendar-today" title="Content calendar" detail="Campaigns, publishing dates, and story formats" />
        <PreviewRow icon="rate-review" title="Approval queue" detail="Every external post waits for human review" />
        <PreviewRow icon="perm-media" title="Media and templates" detail="Reusable assets, briefs, previews, and reminders" />
        <PreviewRow icon="insights" title="Performance reporting" detail="Live or cached provider metrics when accounts connect" isLast />
      </View>
      <ActionButton label="Sign in to activate workspace" icon="cloud-sync" onPress={crm.startSync} />
      <Text style={styles.guestHint}>You can return here after sign-in to create posts, schedule content, and manage approvals.</Text>
    </View></ScreenContainer>;
  }

  if (crm.isSocialWorkspaceLoading || !social) {
    return <ScreenContainer className="px-5" containerClassName="bg-background"><View style={styles.guest}><Text style={styles.guestText}>Loading your social workspace…</Text></View></ScreenContainer>;
  }

  const approvalPosts = social.posts.filter((post) => post.status === "pending_approval");
  const scheduledPosts = social.posts.filter((post) => post.status === "scheduled" || post.status === "approved").slice(0, 4);
  const activeCampaigns = social.campaigns.filter((campaign) => campaign.status === "active" || campaign.status === "draft").slice(0, 3);

  return <ScreenContainer className="px-5" containerClassName="bg-background"><ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <View style={styles.header}><View><Text style={styles.eyebrow}>SOCIAL COMMAND CENTER</Text><Text style={styles.title}>Plan with control</Text></View><TouchableOpacity onPress={() => router.push("/social/accounts" as never)} style={styles.accountButton}><MaterialIcons name="settings" size={20} color={CRM_COLORS.ink} /></TouchableOpacity></View>
    <View style={styles.safetyCard}><View style={styles.safetyIcon}><MaterialIcons name="verified-user" size={20} color="#0D8477" /></View><View style={styles.safetyCopy}><Text style={styles.safetyTitle}>Approval-first publishing</Text><Text style={styles.safetyText}>Every external post waits for human review. Connected accounts are required before delivery can be enabled.</Text></View></View>
    <View style={styles.summaryGrid}>
      <SummaryCard icon="rate-review" label="Awaiting review" value={social.summary.awaitingApproval} tone="gold" />
      <SummaryCard icon="event" label="Scheduled" value={social.summary.scheduledPosts} tone="teal" />
      <SummaryCard icon="forum" label="Open inbox" value={social.summary.openEngagements} tone="coral" />
      <SummaryCard icon="link" label="Connected" value={social.summary.connectedAccounts} tone="lavender" />
    </View>
    <View style={styles.actions}><ActionButton label="Create post" icon="edit" onPress={() => router.push("/social/new" as never)} /><ActionButton label="Content calendar" icon="calendar-today" variant="secondary" onPress={() => router.push("/social/calendar" as never)} /></View>
    <View style={styles.toolGrid}>
      <QuickLink icon="inbox" label="Engagement inbox" detail="Comments & messages" onPress={() => router.push("/social/inbox" as never)} />
      <QuickLink icon="insights" label="Performance" detail="Reach & engagement" onPress={() => router.push("/social/analytics" as never)} />
      <QuickLink icon="account-tree" label="Campaigns" detail={`${social.campaigns.length} workstreams`} onPress={() => router.push("/social/calendar" as never)} />
      <QuickLink icon="hub" label="Accounts" detail="Connection status" onPress={() => router.push("/social/accounts" as never)} />
      <QuickLink icon="perm-media" label="Media library" detail={`${social.assets.length} secure assets`} onPress={() => router.push("/social/assets" as never)} />
      <QuickLink icon="description" label="Content tools" detail="Templates & briefs" onPress={() => router.push("/social/content" as never)} />
    </View>
    <View style={styles.section}><SectionTitle title="Approval queue" action={approvalPosts.length ? `${approvalPosts.length} waiting` : "Clear"} />
      {approvalPosts.length ? approvalPosts.slice(0, 3).map((post) => <View key={post.id} style={styles.postCard}><View style={styles.cardHead}><View style={styles.cardTitleBlock}><Text style={styles.postTitle} numberOfLines={1}>{post.title}</Text><Text style={styles.postPlatforms}>{post.platforms.join(" · ")}</Text></View><StatusPill label="Review" tone="gold" /></View><Text style={styles.postBody} numberOfLines={2}>{post.body}</Text><View style={styles.cardFoot}>{canApprove ? <View style={styles.reviewActions}><TouchableOpacity style={styles.rejectButton} onPress={() => decidePost(post.id, "rejected")}><Text style={styles.rejectText}>Reject</Text></TouchableOpacity><TouchableOpacity style={styles.approveButton} onPress={() => decidePost(post.id, "approved")}><Text style={styles.approveText}>Approve</Text></TouchableOpacity></View> : <Text style={styles.helperText}>An owner or admin will review this before it can be scheduled.</Text>}</View></View>) : <EmptyState label="No social posts are waiting for approval." />}
    </View>
    <View style={styles.section}><SectionTitle title="Next in calendar" action="View all" />
      {scheduledPosts.length ? scheduledPosts.map((post) => <TouchableOpacity key={post.id} onPress={() => router.push("/social/calendar" as never)} style={styles.calendarRow}><View style={styles.calendarIcon}><MaterialIcons name="schedule" size={18} color="#5F55D1" /></View><View style={styles.calendarCopy}><Text style={styles.calendarTitle} numberOfLines={1}>{post.title}</Text><Text style={styles.calendarSub}>{post.platforms.join(" · ")} · {dateLabel(post.scheduledAt)}</Text></View><StatusPill label={post.status === "approved" ? "Ready" : "Scheduled"} tone={post.status === "approved" ? "teal" : "lavender"} /></TouchableOpacity>) : <View style={styles.emptyCalendar}><Text style={styles.emptyCalendarText}>Approved content scheduled for later will appear here.</Text></View>}
    </View>
    <View style={[styles.section, { marginBottom: 102 }]}><SectionTitle title="Campaigns" />
      {activeCampaigns.length ? activeCampaigns.map((campaign) => <View key={campaign.id} style={styles.campaignRow}><View style={[styles.campaignDot, { backgroundColor: campaign.color }]} /><View style={styles.campaignCopy}><Text style={styles.campaignTitle}>{campaign.name}</Text><Text style={styles.campaignSub}>{campaign.objective} · {campaign.status}</Text></View><MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} /></View>) : <EmptyState label="Create a campaign from the calendar when you are ready to plan a series." />}
    </View>
  </ScrollView></ScreenContainer>;
}

function SummaryCard({ icon, label, value, tone }: { icon: keyof typeof MaterialIcons.glyphMap; label: string; value: number; tone: "teal" | "coral" | "gold" | "lavender" }) {
  const colors = { teal: CRM_COLORS.teal, coral: CRM_COLORS.coral, gold: CRM_COLORS.gold, lavender: CRM_COLORS.lavender };
  return <View style={styles.summaryCard}><View style={[styles.summaryIcon, { backgroundColor: `${colors[tone]}1F` }]}><MaterialIcons name={icon} size={17} color={colors[tone]} /></View><Text style={styles.summaryValue}>{value}</Text><Text style={styles.summaryLabel}>{label}</Text></View>;
}
function QuickLink({ icon, label, detail, onPress }: { icon: keyof typeof MaterialIcons.glyphMap; label: string; detail: string; onPress: () => void }) { return <TouchableOpacity onPress={onPress} activeOpacity={0.76} style={styles.quickLink}><MaterialIcons name={icon} size={20} color={CRM_COLORS.teal} /><Text style={styles.quickLabel}>{label}</Text><Text style={styles.quickDetail}>{detail}</Text></TouchableOpacity>; }
function PreviewRow({ icon, title, detail, isLast = false }: { icon: keyof typeof MaterialIcons.glyphMap; title: string; detail: string; isLast?: boolean }) { return <View style={[styles.previewRow, isLast && styles.previewRowLast]}><View style={styles.previewIcon}><MaterialIcons name={icon} size={18} color={CRM_COLORS.teal} /></View><View style={styles.previewCopy}><Text style={styles.previewTitle}>{title}</Text><Text style={styles.previewDetail}>{detail}</Text></View></View>; }

const styles = StyleSheet.create({
  scroll: { paddingBottom: 8, paddingTop: 7 }, header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1.2 }, title: { color: CRM_COLORS.ink, fontSize: 28, fontWeight: "900", letterSpacing: -0.8, marginTop: 4 }, accountButton: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, safetyCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 17, flexDirection: "row", gap: 11, marginTop: 17, padding: 13 }, safetyIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 36, justifyContent: "center", width: 36 }, safetyCopy: { flex: 1 }, safetyTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, safetyText: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 16, marginTop: 3 }, summaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 14 }, summaryCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, minHeight: 111, padding: 11, width: "48.7%" }, summaryIcon: { alignItems: "center", borderRadius: 10, height: 27, justifyContent: "center", width: 27 }, summaryValue: { color: CRM_COLORS.ink, fontSize: 23, fontWeight: "900", marginTop: 9 }, summaryLabel: { color: CRM_COLORS.slate, fontSize: 10, fontWeight: "800", marginTop: 2 }, actions: { flexDirection: "row", gap: 9, marginTop: 14 }, toolGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 15 }, quickLink: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, minHeight: 100, padding: 12, width: "48.7%" }, quickLabel: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900", marginTop: 11 }, quickDetail: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 3 }, section: { marginTop: 25 }, postCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, marginBottom: 9, padding: 13 }, cardHead: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" }, cardTitleBlock: { flex: 1, paddingRight: 8 }, postTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, postPlatforms: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "800", marginTop: 3, textTransform: "capitalize" }, postBody: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17, marginTop: 10 }, cardFoot: { borderTopColor: CRM_COLORS.line, borderTopWidth: 1, marginTop: 11, paddingTop: 10 }, reviewActions: { flexDirection: "row", gap: 8, justifyContent: "flex-end" }, rejectButton: { alignItems: "center", borderColor: "#F1C7C2", borderRadius: 10, borderWidth: 1, minHeight: 34, paddingHorizontal: 12, justifyContent: "center" }, rejectText: { color: "#C14F45", fontSize: 11, fontWeight: "900" }, approveButton: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 10, minHeight: 34, paddingHorizontal: 13, justifyContent: "center" }, approveText: { color: "#FFFFFF", fontSize: 11, fontWeight: "900" }, helperText: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 16 }, calendarRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flexDirection: "row", marginBottom: 8, padding: 11 }, calendarIcon: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 11, height: 36, justifyContent: "center", width: 36 }, calendarCopy: { flex: 1, marginLeft: 10, marginRight: 8 }, calendarTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, calendarSub: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 3, textTransform: "capitalize" }, emptyCalendar: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, padding: 14 }, emptyCalendarText: { color: CRM_COLORS.muted, fontSize: 12, lineHeight: 17 }, campaignRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flexDirection: "row", marginBottom: 8, padding: 12 }, campaignDot: { borderRadius: 7, height: 14, width: 14 }, campaignCopy: { flex: 1, marginLeft: 10 }, campaignTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, campaignSub: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 3, textTransform: "capitalize" }, guest: { alignItems: "center", flex: 1, gap: 12, justifyContent: "center", paddingHorizontal: 26 }, guestPreview: { alignItems: "center", flex: 1, justifyContent: "center", paddingHorizontal: 12 }, guestHeroIcon: { alignItems: "center", backgroundColor: CRM_COLORS.teal, borderRadius: 18, height: 58, justifyContent: "center", width: 58 }, guestEyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1.1, marginTop: 17 }, guestTitle: { color: CRM_COLORS.ink, fontSize: 27, fontWeight: "900", letterSpacing: -0.7, marginTop: 6 }, guestText: { color: CRM_COLORS.slate, fontSize: 13, lineHeight: 19, marginTop: 10, textAlign: "center" }, previewCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 18, borderWidth: 1, marginTop: 20, paddingHorizontal: 14, width: "100%" }, previewRow: { alignItems: "center", borderBottomColor: CRM_COLORS.line, borderBottomWidth: 1, flexDirection: "row", minHeight: 67, paddingVertical: 10 }, previewRowLast: { borderBottomWidth: 0 }, previewIcon: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 12, height: 37, justifyContent: "center", width: 37 }, previewCopy: { flex: 1, marginLeft: 11 }, previewTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, previewDetail: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 14, marginTop: 3 }, guestHint: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 16, marginTop: 13, textAlign: "center" },
});
