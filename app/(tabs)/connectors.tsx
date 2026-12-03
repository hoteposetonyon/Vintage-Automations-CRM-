import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Path, Svg } from "react-native-svg";

import { DetailSheet, StatusPill, CRM_COLORS } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT } from "@/lib/connector-catalog";
import { getConnectorBrand, PRIORITY_ACTIVATION_PLANS } from "@/lib/connector-branding";

type Connector = NonNullable<ReturnType<typeof usePersistentCRM>["connectors"]>["connectors"][number];

function statusTone(status: Connector["status"]) {
  if (status === "connected") return "success" as const;
  if (status === "configuration_needed") return "gold" as const;
  if (status === "error") return "coral" as const;
  if (status === "paused") return "lavender" as const;
  return "neutral" as const;
}

function statusLabel(status: Connector["status"]) {
  if (status === "not_connected") return "Not set up yet";
  if (status === "configuration_needed") return "Continue setup";
  return status.replaceAll("_", " ");
}

function ConnectorMark({ connector, size = 38 }: { connector: Pick<Connector, "id" | "name">; size?: number }) {
  const brand = getConnectorBrand(connector.id, connector.name);
  return <View style={[styles.connectorMark, { backgroundColor: brand.background, height: size, width: size }]}>{brand.svgPath ? <Svg width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} viewBox="0 0 24 24" accessibilityLabel={`${connector.name} mark`}><Path d={brand.svgPath} fill={brand.foreground} /></Svg> : <Text style={[styles.connectorInitials, { color: brand.foreground }]}>{brand.initials}</Text>}</View>;
}

export default function ConnectorsScreen() {
  const crm = usePersistentCRM();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<Connector | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [issuedEndpoint, setIssuedEndpoint] = useState<{ path: string; secret: string; headerName: string; warning: string } | null>(null);
  const connectorData = crm.connectors;
  const connectors = useMemo(() => connectorData?.connectors ?? [], [connectorData]);
  const categories = useMemo(() => ["All", ...(connectorData?.categories.map((item) => item.name) ?? [])], [connectorData]);
  const filtered = useMemo(() => connectors.filter((connector) => {
    const text = `${connector.name} ${connector.category} ${connector.description}`.toLowerCase();
    return (category === "All" || connector.category === category) && (!query.trim() || text.includes(query.trim().toLowerCase()));
  }), [category, connectors, query]);
  const canManage = crm.organization?.membership.role === "owner" || crm.organization?.membership.role === "admin";
  const priorityReadiness = crm.connectorReadiness?.priority ?? [];
  const readyPriorityNames = priorityReadiness.filter((connector) => connector.isReady).map((connector) => connector.label).join(", ");

  async function requestSetup() {
    if (!selected) return;
    setFeedback(null);
    try {
      const result = await crm.beginConnectorSetup.mutateAsync({ catalogKey: selected.id });
      setFeedback(result.statusDetail);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Connector setup could not be started.");
    }
  }

  async function connectWithProvider() {
    if (!selected) return;
    setFeedback(null);
    try {
      const returnUrl = Linking.createURL("/connectors");
      const result = await crm.beginConnectorOAuth.mutateAsync({ catalogKey: selected.id, returnUrl });
      if (!result.supported || !result.configured || !result.authorizationUrl) {
        setFeedback(result.statusDetail ?? "This connector needs server-side OAuth configuration before the official provider sign-in can open.");
        return;
      }
      const browserResult = await WebBrowser.openAuthSessionAsync(result.authorizationUrl, returnUrl);
      if (browserResult.type === "success") {
        await crm.refresh();
        setFeedback("Authorization completed. Your connector status has been refreshed.");
      } else if (browserResult.type === "dismiss" || browserResult.type === "cancel") {
        setFeedback("Connection was not completed. You can try again whenever you are ready.");
      }
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "The provider authorization page could not be opened.");
    }
  }

  async function createEndpoint() {
    if (!selected) return;
    setFeedback(null);
    try {
      const result = await crm.createWebhookEndpoint.mutateAsync({ providerKey: selected.id, allowedEventTypes: ["submission", "event"] });
      setIssuedEndpoint(result);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Webhook endpoint could not be created.");
    }
  }

  if (!crm.isAuthenticated) {
    return <ScreenContainer className="p-5"><View style={styles.empty}><MaterialIcons name="lock" color={CRM_COLORS.lavender} size={28} /><Text style={styles.emptyTitle}>Sign in to manage connectors</Text><Text style={styles.emptyBody}>Connector state, provider credentials, and audit records stay in your protected workspace.</Text><TouchableOpacity onPress={crm.startSync} style={styles.primary}><Text style={styles.primaryText}>Sign in</Text></TouchableOpacity></View></ScreenContainer>;
  }

  return (
    <ScreenContainer className="px-5">
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<>
          <View style={styles.header}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><View style={styles.headerText}><Text style={styles.eyebrow}>INTEGRATION CONTROL</Text><Text style={styles.title}>Connectors</Text></View><TouchableOpacity onPress={() => router.push("/team" as never)} style={styles.teamButton}><MaterialIcons name="group" size={19} color="#5F55D1" /></TouchableOpacity></View>
          <View style={styles.summary}><View style={styles.summaryIcon}><MaterialIcons name="hub" size={21} color="#0D8477" /></View><View style={styles.summaryCopy}><Text style={styles.summaryTitle}>{connectorData?.total ?? 0} listed connectors</Text><Text style={styles.summaryBody}>{connectorData?.activeCount ?? 0} active · external actions still require their selected policy</Text></View></View>
          <View style={styles.expectationCard}><View style={styles.expectationIcon}><MaterialIcons name="info-outline" size={19} color="#5F55D1" /></View><View style={styles.expectationCopy}><Text style={styles.expectationTitle}>“Not set up yet” means credentials are missing</Text><Text style={styles.expectationText}>The app has the connector catalogue and setup flow, but Gmail, WhatsApp, and other providers cannot authenticate until their secure server-side OAuth or API credentials have been added. Starting setup records the request and gives the correct next step; it does not fake a connection.</Text></View></View>
          <View style={styles.readinessCard}><View style={styles.readinessIcon}><MaterialIcons name={readyPriorityNames ? "verified" : "lock-clock"} size={18} color={readyPriorityNames ? "#287453" : "#5F55D1"} /></View><View style={styles.readinessCopy}><Text style={styles.readinessTitle}>Priority connector readiness</Text><Text style={styles.readinessText}>{readyPriorityNames ? `${readyPriorityNames} are ready for approved work. Provider permissions and dispatch controls still apply.` : "Gmail, WhatsApp, Calendar, forms, and payments will become available after their server-side authorization is completed."}</Text></View></View>
          <Text style={styles.activationHeading}>Priority setup paths</Text>
          <View style={priorityStyles.grid}>{PRIORITY_ACTIVATION_PLANS.map((plan) => <View style={priorityStyles.plan} key={plan.category}><Text style={priorityStyles.category}>{plan.category}</Text><Text style={priorityStyles.capability}>{plan.liveCapability}</Text><Text style={priorityStyles.connectors}>Starts with: {plan.connectorKeys.map((key) => key.replaceAll("-", " ")).join(", ")}</Text><Text style={priorityStyles.next}>Setup: {plan.nextStep}</Text></View>)}</View>
          <Text style={styles.catalogNote}>The supplied catalog declares {VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT} integrations; its named rows are shown here exactly as provided. Missing source names are never invented.</Text>
          <View style={styles.searchRow}><MaterialIcons name="search" size={19} color={CRM_COLORS.muted} /><TextInput value={query} onChangeText={setQuery} placeholder="Search connectors" placeholderTextColor={CRM_COLORS.muted} style={styles.searchInput} /></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>{categories.map((item) => <TouchableOpacity key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipActive]}><Text style={[styles.chipText, category === item && styles.chipTextActive]}>{item}</Text></TouchableOpacity>)}</ScrollView>
          <View style={styles.resultLine}><Text style={styles.resultText}>{filtered.length} connector{filtered.length === 1 ? "" : "s"}</Text><Text style={styles.resultText}>{canManage ? "Admin controls enabled" : "View-only access"}</Text></View>
        </>}
        ListEmptyComponent={crm.isConnectorsLoading ? <ActivityIndicator color={CRM_COLORS.teal} style={{ marginTop: 36 }} /> : <Text style={styles.noResults}>No connectors match this search.</Text>}
        renderItem={({ item }) => <TouchableOpacity activeOpacity={0.76} onPress={() => { setFeedback(null); setIssuedEndpoint(null); setSelected(item); }} style={styles.connectorCard}><ConnectorMark connector={item} /><View style={styles.connectorCopy}><Text style={styles.connectorName}>{item.name}</Text><Text style={styles.connectorCategory}>{item.category}</Text><Text style={styles.connectorDescription} numberOfLines={2}>{item.description}</Text></View><View style={styles.cardRight}><StatusPill label={statusLabel(item.status)} tone={statusTone(item.status)} /><MaterialIcons name="chevron-right" size={19} color={CRM_COLORS.muted} style={{ marginTop: 10 }} /></View></TouchableOpacity>}
        ListFooterComponent={<View style={styles.footer}><Text style={styles.footerTitle}>Inbound webhooks</Text><Text style={styles.footerBody}>Webhook endpoints authenticate each request, log it, then route it to automation rules. Direct provider signature verification must be configured before a third-party provider is marked live.</Text>{(crm.webhookEndpoints ?? []).map((endpoint) => <View key={endpoint.id} style={styles.endpointRow}><View><Text style={styles.endpointName}>{endpoint.providerKey}</Text><Text style={styles.endpointDetail}>{endpoint.receivedCount} received · {endpoint.status}</Text></View><StatusPill label={endpoint.status} tone={endpoint.status === "active" ? "success" : "neutral"} /></View>)}</View>}
      />
      <DetailSheet visible={Boolean(selected)} title={selected?.name ?? "Connector"} subtitle={selected ? `${selected.category} · ${selected.connectionMode.replaceAll("_", " ")}` : undefined} onClose={() => setSelected(null)}>
        <ScrollView style={styles.sheetScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.sheetBrandRow}>{selected ? <ConnectorMark connector={selected} size={40} /> : <View style={styles.sheetBrand}><Text style={styles.sheetBrandText}>VA</Text></View>}<StatusPill label={selected ? statusLabel(selected.status) : ""} tone={selected ? statusTone(selected.status) : "neutral"} /></View>
          <Text style={styles.sheetDescription}>{selected?.description}</Text>
          {selected?.status === "not_connected" ? <View style={styles.neutralState}><MaterialIcons name="schedule" size={17} color="#64748B" /><Text style={styles.neutralStateText}>Nothing has failed. This connector becomes available when its provider is authorized securely.</Text></View> : null}
          <View style={styles.guidance}><MaterialIcons name="shield" size={18} color="#5F55D1" /><Text style={styles.guidanceText}>{selected?.statusDetail}</Text></View>
          {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
          {issuedEndpoint ? <View style={styles.secretCard}><Text style={styles.secretTitle}>Endpoint created</Text><Text selectable style={styles.secretText}>{issuedEndpoint.path}</Text><Text style={styles.secretCaption}>Header: {issuedEndpoint.headerName}</Text><Text selectable style={styles.secretText}>{issuedEndpoint.secret}</Text><Text style={styles.secretWarning}>{issuedEndpoint.warning}</Text></View> : null}
          {canManage ? <View style={styles.sheetActions}>
            {["gmail", "google-calendar", "hubspot"].includes(selected?.id ?? "") ? <TouchableOpacity onPress={connectWithProvider} disabled={crm.beginConnectorOAuth.isPending} style={styles.primary}>{crm.beginConnectorOAuth.isPending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>Connect with {selected?.name}</Text>}</TouchableOpacity> : null}
            <TouchableOpacity onPress={requestSetup} disabled={crm.beginConnectorSetup.isPending} style={styles.secondary}>{crm.beginConnectorSetup.isPending ? <ActivityIndicator color={CRM_COLORS.ink} /> : <Text style={styles.secondaryText}>View secure setup</Text>}</TouchableOpacity>
            <Text style={styles.setupCaption}>Gmail, Google Calendar, and HubSpot use their official sign-in pages. If server OAuth credentials are not configured yet, the app explains what is still needed. Tokens are encrypted on the server and never enter this app.</Text>
            {selected?.connectionMode === "webhook" ? <TouchableOpacity onPress={createEndpoint} disabled={crm.createWebhookEndpoint.isPending} style={styles.secondary}><Text style={styles.secondaryText}>Create protected endpoint</Text></TouchableOpacity> : null}
            {selected?.status !== "not_connected" && selected?.status !== "paused" ? <TouchableOpacity onPress={() => selected && crm.pauseConnector.mutate({ catalogKey: selected.id })} style={styles.quiet}><Text style={styles.quietText}>Pause connector</Text></TouchableOpacity> : null}
          </View> : <Text style={styles.accessNote}>Only workspace owners and administrators can begin connector setup.</Text>}
        </ScrollView>
      </DetailSheet>
    </ScreenContainer>
  );
}

const priorityStyles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 9 },
  plan: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, flexGrow: 1, minWidth: "47%", padding: 10 },
  category: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", textTransform: "uppercase" },
  capability: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "800", lineHeight: 15, marginTop: 4 },
  connectors: { color: "#5F55D1", fontSize: 9, fontWeight: "800", lineHeight: 13, marginTop: 6 },
  next: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 14, marginTop: 5 },
});

const styles = StyleSheet.create({
  content: { paddingBottom: 108, paddingTop: 7 }, header: { alignItems: "center", flexDirection: "row", marginBottom: 18 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 40, justifyContent: "center", width: 40 }, headerText: { flex: 1, marginLeft: 12 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1.1 }, title: { color: CRM_COLORS.ink, fontSize: 27, fontWeight: "900", letterSpacing: -0.6, marginTop: 2 }, teamButton: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 16, height: 40, justifyContent: "center", width: 40 }, summary: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 17, flexDirection: "row", padding: 13 }, summaryIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 14, height: 36, justifyContent: "center", width: 36 }, summaryCopy: { flex: 1, marginLeft: 10 }, summaryTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, summaryBody: { color: "#247D73", fontSize: 11, lineHeight: 16, marginTop: 3 }, expectationCard: { alignItems: "flex-start", backgroundColor: "#F6F5FF", borderRadius: 15, flexDirection: "row", gap: 9, marginTop: 9, padding: 11 }, expectationIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 12, height: 30, justifyContent: "center", width: 30 }, expectationCopy: { flex: 1 }, expectationTitle: { color: "#514A9E", fontSize: 11, fontWeight: "900" }, expectationText: { color: "#514A9E", fontSize: 10, lineHeight: 14, marginTop: 2 }, readinessCard: { alignItems: "center", backgroundColor: "#F5F7FA", borderRadius: 15, flexDirection: "row", gap: 9, marginTop: 9, padding: 11 }, readinessIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 12, height: 30, justifyContent: "center", width: 30 }, readinessCopy: { flex: 1 }, readinessTitle: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "900" }, readinessText: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 14, marginTop: 2 }, activationHeading: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900", marginTop: 15 }, catalogNote: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 8 }, searchRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flexDirection: "row", marginTop: 16, paddingHorizontal: 12 }, searchInput: { color: CRM_COLORS.ink, flex: 1, fontSize: 14, height: 46, marginLeft: 8 }, chips: { gap: 8, paddingVertical: 12 }, chip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 999, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 8 }, chipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, chipText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "800" }, chipTextActive: { color: "#FFFFFF" }, resultLine: { flexDirection: "row", justifyContent: "space-between", marginBottom: 9 }, resultText: { color: CRM_COLORS.muted, fontSize: 11, fontWeight: "700" }, connectorCard: { alignItems: "flex-start", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, flexDirection: "row", marginBottom: 9, padding: 12 }, connectorMark: { alignItems: "center", borderRadius: 12, height: 38, justifyContent: "center", width: 38 }, connectorInitials: { fontSize: 14, fontWeight: "900", letterSpacing: -0.2 }, connectorCopy: { flex: 1, marginLeft: 10, paddingRight: 7 }, connectorName: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, connectorCategory: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "800", marginTop: 2 }, connectorDescription: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 15, marginTop: 5 }, cardRight: { alignItems: "flex-end" }, noResults: { color: CRM_COLORS.muted, fontSize: 13, marginTop: 32, textAlign: "center" }, footer: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, marginTop: 14, padding: 14 }, footerTitle: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "900" }, footerBody: { color: CRM_COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 5 }, endpointRow: { alignItems: "center", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 12, paddingTop: 11 }, endpointName: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, endpointDetail: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 3 }, sheetScroll: { maxHeight: 485 }, sheetBrandRow: { alignItems: "center", flexDirection: "row", gap: 9 }, sheetBrand: { alignItems: "center", borderRadius: 14, height: 40, justifyContent: "center", width: 40 }, sheetBrandText: { fontSize: 15, fontWeight: "900" }, sheetDescription: { color: CRM_COLORS.slate, fontSize: 13, lineHeight: 19, marginTop: 12 }, neutralState: { alignItems: "flex-start", backgroundColor: "#F5F7FA", borderRadius: 13, flexDirection: "row", gap: 8, marginTop: 12, padding: 11 }, neutralStateText: { color: CRM_COLORS.slate, flex: 1, fontSize: 11, lineHeight: 16 }, guidance: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 14, flexDirection: "row", gap: 8, marginTop: 13, padding: 12 }, guidanceText: { color: "#5F55D1", flex: 1, fontSize: 12, lineHeight: 17 }, sheetActions: { gap: 9, marginTop: 16 }, setupCaption: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 15, textAlign: "center" }, primary: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 13, minHeight: 46, justifyContent: "center", paddingHorizontal: 15 }, primaryText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" }, secondary: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 13, minHeight: 46, justifyContent: "center", paddingHorizontal: 15 }, secondaryText: { color: "#087C70", fontSize: 13, fontWeight: "900" }, quiet: { alignItems: "center", minHeight: 40, justifyContent: "center" }, quietText: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "900" }, feedback: { backgroundColor: CRM_COLORS.successSoft, color: "#287453", fontSize: 12, lineHeight: 17, marginTop: 12, padding: 11, borderRadius: 12 }, accessNote: { color: CRM_COLORS.muted, fontSize: 12, lineHeight: 18, marginTop: 16 }, secretCard: { backgroundColor: CRM_COLORS.goldSoft, borderRadius: 14, marginTop: 12, padding: 12 }, secretTitle: { color: "#805B0C", fontSize: 13, fontWeight: "900" }, secretText: { color: CRM_COLORS.ink, fontFamily: "monospace", fontSize: 11, marginTop: 7 }, secretCaption: { color: "#805B0C", fontSize: 10, fontWeight: "800", marginTop: 9 }, secretWarning: { color: "#805B0C", fontSize: 10, lineHeight: 14, marginTop: 8 }, empty: { alignItems: "center", flex: 1, justifyContent: "center", paddingHorizontal: 22 }, emptyTitle: { color: CRM_COLORS.ink, fontSize: 20, fontWeight: "900", marginTop: 12 }, emptyBody: { color: CRM_COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 6, textAlign: "center" },
});
