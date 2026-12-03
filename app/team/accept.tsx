import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CRM_COLORS } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

export default function AcceptInvitationScreen() {
  const crm = usePersistentCRM();
  const params = useLocalSearchParams<{ token?: string | string[] }>();
  const token = Array.isArray(params.token) ? params.token[0] : params.token;
  const [feedback, setFeedback] = useState<string | null>(null);
  async function accept() {
    if (!token) return;
    setFeedback(null);
    try {
      await crm.acceptInvitation.mutateAsync({ token });
      setFeedback("Invitation accepted. You can now return to the command center.");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "This invitation could not be accepted.");
    }
  }
  return <ScreenContainer className="p-5"><View style={styles.card}><View style={styles.icon}><MaterialIcons name="group-add" size={28} color="#5F55D1" /></View><Text style={styles.title}>Join workspace</Text><Text style={styles.body}>Accept the invitation only if you are signed in with the email address it was issued to.</Text>{!crm.isAuthenticated ? <TouchableOpacity onPress={crm.startSync} style={styles.primary}><Text style={styles.primaryText}>Sign in first</Text></TouchableOpacity> : <TouchableOpacity onPress={accept} disabled={!token || crm.acceptInvitation.isPending} style={[styles.primary, (!token || crm.acceptInvitation.isPending) && styles.disabled]}>{crm.acceptInvitation.isPending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>Accept invitation</Text>}</TouchableOpacity>}{feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}{feedback?.startsWith("Invitation accepted") ? <TouchableOpacity onPress={() => router.replace("/" as never)} style={styles.secondary}><Text style={styles.secondaryText}>Open command center</Text></TouchableOpacity> : null}</View></ScreenContainer>;
}

const styles = StyleSheet.create({ card: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 22, borderWidth: 1, marginTop: "42%", padding: 22 }, icon: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 22, height: 48, justifyContent: "center", width: 48 }, title: { color: CRM_COLORS.ink, fontSize: 22, fontWeight: "900", marginTop: 14 }, body: { color: CRM_COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 6, textAlign: "center" }, primary: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 13, justifyContent: "center", marginTop: 18, minHeight: 46, width: "100%" }, primaryText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" }, feedback: { color: "#287453", fontSize: 12, lineHeight: 17, marginTop: 12, textAlign: "center" }, secondary: { alignItems: "center", marginTop: 13, minHeight: 36, justifyContent: "center" }, secondaryText: { color: "#0D8477", fontSize: 13, fontWeight: "900" }, disabled: { opacity: 0.45 } });
