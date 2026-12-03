import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const CRM_COLORS = {
  ink: "#18243F",
  teal: "#13B8A6",
  tealSoft: "#E4F7F4",
  canvas: "#F5F2EA",
  card: "#FFFFFF",
  muted: "#6E7484",
  line: "#E8E6E0",
  coral: "#E66A5E",
  coralSoft: "#FCEDEA",
  lavender: "#8076F2",
  lavenderSoft: "#EEECFF",
  gold: "#D6A43A",
  goldSoft: "#FBF3DF",
  slate: "#45506A",
  success: "#3C9B76",
  successSoft: "#E9F6F0",
};

export function Avatar({ initials, size = 42 }: { initials: string; size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.31 }]}>{initials}</Text>
    </View>
  );
}

export function StatusPill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "teal" | "coral" | "gold" | "lavender" | "success";
}) {
  const tones = {
    neutral: { backgroundColor: "#EFF0F3", color: CRM_COLORS.slate },
    teal: { backgroundColor: CRM_COLORS.tealSoft, color: "#0D8477" },
    coral: { backgroundColor: CRM_COLORS.coralSoft, color: "#C14F45" },
    gold: { backgroundColor: CRM_COLORS.goldSoft, color: "#9B6D11" },
    lavender: { backgroundColor: CRM_COLORS.lavenderSoft, color: "#5F55D1" },
    success: { backgroundColor: CRM_COLORS.successSoft, color: "#287453" },
  };
  const toneStyle = tones[tone];
  return (
    <View style={[styles.pill, { backgroundColor: toneStyle.backgroundColor }]}>
      <Text style={[styles.pillText, { color: toneStyle.color }]}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

export function ActionButton({
  label,
  icon,
  onPress,
  variant = "primary",
  disabled = false,
}: {
  label: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  variant?: "primary" | "secondary" | "quiet";
  disabled?: boolean;
}) {
  const surface =
    variant === "primary"
      ? { backgroundColor: CRM_COLORS.ink, color: "#FFFFFF" }
      : variant === "secondary"
        ? { backgroundColor: CRM_COLORS.tealSoft, color: "#087C70" }
        : { backgroundColor: "transparent", color: CRM_COLORS.ink };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.78}
      style={[
        styles.actionButton,
        { backgroundColor: surface.backgroundColor },
        disabled && styles.disabled,
      ]}
    >
      {icon ? <MaterialIcons name={icon} size={17} color={surface.color} /> : null}
      <Text style={[styles.actionButtonText, { color: surface.color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function DetailSheet({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetTopline}>
            <View style={styles.sheetTitleBlock}>
              <Text style={styles.sheetTitle}>{title}</Text>
              {subtitle ? <Text style={styles.sheetSubtitle}>{subtitle}</Text> : null}
            </View>
            <TouchableOpacity onPress={onClose} activeOpacity={0.7} style={styles.closeButton}>
              <MaterialIcons name="close" color={CRM_COLORS.ink} size={20} />
            </TouchableOpacity>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <View style={styles.emptyState}>
      <MaterialIcons name="check-circle" size={24} color={CRM_COLORS.success} />
      <Text style={styles.emptyText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, justifyContent: "center" },
  avatarText: { color: "#5F55D1", fontWeight: "800", letterSpacing: 0.2 },
  pill: { alignSelf: "flex-start", borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 },
  pillText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.2 },
  sectionHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  sectionTitle: { color: CRM_COLORS.ink, fontSize: 17, fontWeight: "800", letterSpacing: -0.2 },
  sectionAction: { color: "#0D8477", fontSize: 13, fontWeight: "700" },
  actionButton: { alignItems: "center", alignSelf: "flex-start", borderRadius: 12, flexDirection: "row", gap: 7, justifyContent: "center", minHeight: 42, paddingHorizontal: 14 },
  actionButtonText: { fontSize: 13, fontWeight: "800" },
  pressed: { opacity: 0.74, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.45 },
  modalRoot: { flex: 1, justifyContent: "flex-end" },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(24, 36, 63, 0.36)" },
  sheet: { backgroundColor: CRM_COLORS.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: 28, paddingHorizontal: 20, paddingTop: 10 },
  sheetHandle: { alignSelf: "center", backgroundColor: "#D8DAE0", borderRadius: 3, height: 5, marginBottom: 14, width: 42 },
  sheetTopline: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between", marginBottom: 18 },
  sheetTitleBlock: { flex: 1, paddingRight: 12 },
  sheetTitle: { color: CRM_COLORS.ink, fontSize: 21, fontWeight: "800", letterSpacing: -0.4 },
  sheetSubtitle: { color: CRM_COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 4 },
  closeButton: { alignItems: "center", backgroundColor: "#F0F1F4", borderRadius: 18, height: 36, justifyContent: "center", width: 36 },
  emptyState: { alignItems: "center", backgroundColor: CRM_COLORS.successSoft, borderRadius: 14, flexDirection: "row", gap: 9, padding: 14 },
  emptyText: { color: "#287453", fontSize: 13, fontWeight: "700" },
});
