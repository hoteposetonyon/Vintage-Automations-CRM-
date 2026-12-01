# Vintage Automations CRM — Complete Code Export, Part 01 of 06

Every file below is included with its exact project-relative path. Credential-like values are redacted only where necessary.


==================================================
FILE: /.gitignore
FILENAME: .gitignore
FILE TYPE: text
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
# Learn more https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files

# dependencies
node_modules/

# Expo
.expo/
dist/
web-build/
expo-env.d.ts

# Native
.kotlin/
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Metro
.metro-health-check*

# debug
npm-debug.*
yarn-debug.*
yarn-error.*

# macOS
.DS_Store
*.pem

# local env files
.env*.local

# typescript
*.tsbuildinfo

app-example

# generated native folders
/ios
/android

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# Logs
logs
*.log

# OS
Thumbs.db

# Build files
*.tgz
*.tar.gz
.cache/

# Webdev artifacts (checkpoint zips, migrations, etc.)
.webdev/
.project-config.json
```


==================================================
FILE: /.gitkeep
FILENAME: .gitkeep
FILE TYPE: text
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text

```


==================================================
FILE: /.npmrc
FILENAME: .npmrc
FILE TYPE: text
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
node-linker=hoisted
```


==================================================
FILE: /.project-config.json
FILENAME: .project-config.json
FILE TYPE: json
ROLE: Project configuration, documentation, or supporting source file
==================================================

```json
{
  "build_command": "pnpm run build",
  "capabilities": [
    "server",
    "db",
    "user"
  ],
  "dev_command": "pnpm run dev",
  "env_vars": {
    "DATABASE_URL": "mysql://3dhUwQkqLbJakJD.9bbf9d15cb52:aow8ObG53em7lT9PfC9W@gateway03.us-east-1.prod.aws.tidbcloud.com:4000/6QyiBvbbQTmAMCCskkQ8jA?ssl={\"rejectUnauthorized\":true}",
    "DRIZZLE_DATABASE_URL": "mysql://3dhUwQkqLbJakJD.9bbf9d15cb52:aow8ObG53em7lT9PfC9W@gateway03.us-east-1.prod.aws.tidbcloud.com:4000/6QyiBvbbQTmAMCCskkQ8jA?ssl={\"rejectUnauthorized\":true}",
    "MANUS_WEBDEV_PROJECT_ID": "6QyiBvbbQTmAMCCskkQ8jA"
  },
  "experiments": [
    "no_db_push"
  ],
  "git_remote": {
    "repo_url": "https://7f0548f6b28a1758d9bf7be630d36cb4.artifacts.cloudflare.net/git/prod/6QyiBvbbQTmAMCCskkQ8jA.git",
    "expiration": "2026-08-25T12:41:31.854Z",
    "token": "[REDACTED]",
    "backend": "GIT_BACKEND_ARTIFACTS"
  },
  "name": "vintage-automations-crm",
  "path": "/home/ubuntu/vintage-automations-crm",
  "port": 3000,
  "secrets": "[REDACTED]",
  "template_id": "app",
  "test_command": "pnpm test"
}
```


==================================================
FILE: /.watchmanconfig
FILENAME: .watchmanconfig
FILE TYPE: text
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
{
  "ignore_dirs": ["node_modules", ".git"]
}
```


==================================================
FILE: /SOURCE_PACKAGE_README.md
FILENAME: SOURCE_PACKAGE_README.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Vintage Automations — Source Package

This package contains the latest portable source code for the **Vintage Automations** mobile CRM and supervised automation platform.

## Included

| Area | Contents |
|---|---|
| Mobile app | Expo Router screens, components, hooks, styles, and assets |
| Backend | Express and tRPC routes, database access, protected OAuth, automation, webhook, and AI services |
| Database | Drizzle schema and applied migrations |
| Tests | Vitest regression tests and package scripts |
| Configuration | Dependency manifests and non-secret project configuration |

## Intentionally excluded

The archive does **not** include `node_modules`, build output, development caches, local logs, `.git`, or any `.env` file. OAuth client secrets, database credentials, authentication keys, and provider tokens are never included.

## Run locally

1. Install Node.js 22 and pnpm 9 or newer.
2. Copy `.env.example` if your environment provides one, then configure the required secrets securely.
3. Run `pnpm install`.
4. Run `pnpm dev`.

## Validate

Run the following before making changes available:

```bash
pnpm check
pnpm test
pnpm lint
```

> The package reflects the current checkpointed Google OAuth readiness work. HubSpot app registration remains incomplete and requires a developer-platform OAuth project.
```


==================================================
FILE: /app.config.ts
FILENAME: app.config.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
// Load environment variables with proper priority (system > .env)
import "./scripts/load-env.js";
import type { ExpoConfig } from "expo/config";

// Bundle ID format: space.manus.<project_name_dots>.<timestamp>
// e.g., "my-app" created at 2024-01-15 10:30:45 -> "space.manus.my.app.t20240115103045"
// Bundle ID can only contain letters, numbers, and dots
// Android requires each dot-separated segment to start with a letter
const rawBundleId = "com.app.vintageautomationscrm";
const bundleId =
  rawBundleId
    .replace(/[-_]/g, ".") // Replace hyphens/underscores with dots
    .replace(/[^a-zA-Z0-9.]/g, "") // Remove invalid chars
    .replace(/\.+/g, ".") // Collapse consecutive dots
    .replace(/^\.+|\.+$/g, "") // Trim leading/trailing dots
    .toLowerCase()
    .split(".")
    .map((segment) => {
      // Android requires each segment to start with a letter
      // Prefix with 'x' if segment starts with a digit
      return /^[a-zA-Z]/.test(segment) ? segment : "x" + segment;
    })
    .join(".") || "space.manus.app";
// Extract timestamp from bundle ID and prefix with "manus" for deep link scheme
// e.g., "space.manus.my.app.t20240115103045" -> "manus20240115103045"
const timestamp = bundleId.split(".").pop()?.replace(/^t/, "") ?? "";
const schemeFromBundleId = `manus${timestamp}`;

const env = {
  // App branding - update these values directly (do not use env vars)
  appName: "Vintage Automations",
  appSlug: "vintage-automations-crm",
  // S3 URL of the app logo - set this to the URL returned by generate_image when creating custom logo
  // Leave empty to use the default icon from assets/images/icon.png
  logoUrl: "/manus-storage/vintage-automations-icon_7aac94b4.png",
  scheme: schemeFromBundleId,
  iosBundleId: bundleId,
  androidPackage: bundleId,
};

const config: ExpoConfig = {
  name: env.appName,
  slug: env.appSlug,
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: env.scheme,
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: env.iosBundleId,
    "infoPlist": {
        "ITSAppUsesNonExemptEncryption": false
      }
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: env.androidPackage,
    permissions: ["POST_NOTIFICATIONS"],
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        data: [
          {
            scheme: env.scheme,
            host: "*",
          },
        ],
        category: ["BROWSABLE", "DEFAULT"],
      },
    ],
  },
  web: {
    bundler: "metro",
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    ["expo-web-browser", { experimentalLauncherActivity: true }],
    [
      "expo-audio",
      {
        microphonePermission: "Allow $(PRODUCT_NAME) to access your microphone.",
      },
    ],
    [
      "expo-video",
      {
        supportsBackgroundPlayback: true,
        supportsPictureInPicture: true,
      },
    ],
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#ffffff",
        dark: {
          backgroundColor: "#000000",
        },
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          buildArchs: ["armeabi-v7a", "arm64-v8a"],
          minSdkVersion: 24,
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
```


==================================================
FILE: /app/(tabs)/_layout.tsx
FILENAME: _layout.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 62 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#13B8A6",
        tabBarInactiveTintColor: "#8790A1",
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700", marginTop: 1 },
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.background,
          borderTopColor: "#E8E6E0",
          borderTopWidth: 0.7,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color }) => <IconSymbol size={24} name="chart.bar.fill" color={color} /> }} />
      <Tabs.Screen name="pipeline" options={{ title: "Pipeline", tabBarIcon: ({ color }) => <IconSymbol size={24} name="rectangle.3.group.fill" color={color} /> }} />
      <Tabs.Screen name="contacts" options={{ title: "Contacts", tabBarIcon: ({ color }) => <IconSymbol size={24} name="person.2.fill" color={color} /> }} />
      <Tabs.Screen name="analytics" options={{ title: "Analytics", tabBarIcon: ({ color }) => <IconSymbol size={24} name="chart.xyaxis.line" color={color} /> }} />
      <Tabs.Screen name="tasks" options={{ title: "Tasks", tabBarIcon: ({ color }) => <IconSymbol size={24} name="checkmark.circle.fill" color={color} /> }} />
      <Tabs.Screen name="automations" options={{ title: "Automations", tabBarIcon: ({ color }) => <IconSymbol size={24} name="bolt.fill" color={color} /> }} />
      <Tabs.Screen name="social" options={{ href: null }} />
      <Tabs.Screen name="connectors" options={{ href: null }} />
      <Tabs.Screen name="intelligence" options={{ href: null }} />
      <Tabs.Screen name="scouting" options={{ href: null }} />
      <Tabs.Screen name="team" options={{ href: null }} />
    </Tabs>
  );
}
```


==================================================
FILE: /app/(tabs)/analytics.tsx
FILENAME: analytics.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { trpc } from "@/lib/trpc";

type Range = "7d" | "30d" | "90d" | "custom";
const RANGE_LABELS: { value: Range; label: string }[] = [{ value: "7d", label: "7 days" }, { value: "30d", label: "30 days" }, { value: "90d", label: "90 days" }, { value: "custom", label: "Custom" }];

function localDate(value: string, end = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return new Date(`${value}T${end ? "23:59:59.999" : "00:00:00.000"}`);
}

export default function AnalyticsScreen() {
  const crm = usePersistentCRM();
  const [range, setRange] = useState<Range>("30d");
  const [startText, setStartText] = useState("");
  const [endText, setEndText] = useState("");
  const hasCustomRange = range !== "custom" || Boolean(localDate(startText) && localDate(endText, true));
  const analyticsQuery = trpc.crm.analytics.useQuery({ range, startAt: range === "custom" ? localDate(startText) : undefined, endAt: range === "custom" ? localDate(endText, true) : undefined }, { enabled: crm.isAuthenticated && hasCustomRange, staleTime: 15_000 });
  const analytics = analyticsQuery.data;
  const maximumActivity = useMemo(() => Math.max(...(analytics?.activityVolume.map((item) => item.count) ?? [1]), 1), [analytics?.activityVolume]);
  const maximumStage = useMemo(() => Math.max(...(analytics?.pipeline.stageCounts.map((item) => item.count) ?? [1]), 1), [analytics?.pipeline.stageCounts]);

  if (!crm.isAuthenticated) return <ScreenContainer className="p-5"><EmptyState label="Sign in to view protected CRM analytics." /></ScreenContainer>;
  return <ScreenContainer className="px-5" containerClassName="bg-background">
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.header}><View><Text style={styles.eyebrow}>PERFORMANCE</Text><Text style={styles.title}>Analytics</Text></View><View style={styles.headerIcon}><MaterialIcons name="insights" color={CRM_COLORS.teal} size={23} /></View></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rangeRow}>{RANGE_LABELS.map((item) => <TouchableOpacity key={item.value} onPress={() => setRange(item.value)} style={[styles.rangeChip, range === item.value && styles.rangeChipActive]}><Text style={[styles.rangeLabel, range === item.value && styles.rangeLabelActive]}>{item.label}</Text></TouchableOpacity>)}</ScrollView>
      {range === "custom" ? <View style={styles.customRange}><TextInput value={startText} onChangeText={setStartText} placeholder="Start YYYY-MM-DD" placeholderTextColor="#9AA0AE" style={styles.dateInput} autoCapitalize="none" /><TextInput value={endText} onChangeText={setEndText} placeholder="End YYYY-MM-DD" placeholderTextColor="#9AA0AE" style={styles.dateInput} autoCapitalize="none" /></View> : null}
      {range === "custom" && !hasCustomRange ? <Text style={styles.hint}>Enter dates in YYYY-MM-DD format to load a custom period.</Text> : null}
      {analyticsQuery.isLoading ? <View style={styles.loading}><ActivityIndicator color={CRM_COLORS.teal} /></View> : null}
      {analyticsQuery.error ? <EmptyState label="Analytics could not be loaded for this period." /> : null}
      {analytics ? <>
        <View style={styles.kpis}><Kpi label="WIN RATE" value={`${analytics.period.winRate}%`} tone="#0D8477" /><Kpi label="ACTIVITIES" value={String(analytics.totalActivities)} tone="#5F55D1" /><Kpi label="PIPELINE" value={formatMoney(analytics.totalPipelineValue)} tone={CRM_COLORS.ink} /></View>
        <View style={styles.card}><View style={styles.cardHead}><View><Text style={styles.cardTitle}>Pipeline funnel</Text><Text style={styles.cardSub}>Current organization pipeline</Text></View><StatusPill label={`${analytics.pipeline.closed} closed`} tone="lavender" /></View>{analytics.pipeline.stageCounts.map((item) => <View key={item.stage} style={styles.funnelRow}><View style={styles.funnelTop}><Text style={styles.funnelLabel}>{item.stage}</Text><Text style={styles.funnelCount}>{item.count}</Text></View><View style={styles.track}><View style={[styles.fill, { width: `${Math.max((item.count / maximumStage) * 100, item.count ? 8 : 0)}%` }]} /></View></View>)}</View>
        <View style={styles.card}><Text style={styles.cardTitle}>Stage carry-through</Text><Text style={styles.cardSub}>How active opportunities progress</Text><View style={styles.transitions}>{analytics.pipeline.transitions.map((transition) => <View style={styles.transition} key={transition.label}><Text style={styles.transitionRate}>{transition.rate}%</Text><Text style={styles.transitionLabel}>{transition.from}</Text><MaterialIcons name="arrow-forward" size={14} color={CRM_COLORS.muted} /><Text style={styles.transitionLabel}>{transition.to}</Text></View>)}</View></View>
        <View style={styles.card}><Text style={styles.cardTitle}>Activity volume</Text><Text style={styles.cardSub}>Recorded interactions in the selected period</Text><View style={styles.chart}>{analytics.activityVolume.map((item) => <View key={item.date} style={styles.barColumn}><View style={[styles.bar, { height: Math.max((item.count / maximumActivity) * 88, item.count ? 5 : 1) }]} /><Text style={styles.barLabel}>{item.date.slice(5)}</Text></View>)}</View></View>
        <View style={styles.card}><Text style={styles.cardTitle}>Interaction mix</Text><Text style={styles.cardSub}>Activities by recorded event type</Text><View style={styles.mix}>{Object.entries(analytics.activityTypes).length ? Object.entries(analytics.activityTypes).map(([type, count]) => <StatusPill key={type} label={`${type.replace(/_/g, " ")} · ${count}`} tone="teal" />) : <Text style={styles.muted}>No activities were recorded in this period.</Text>}</View></View>
      </> : null}
    </ScrollView>
  </ScreenContainer>;
}

function Kpi({ label, value, tone }: { label: string; value: string; tone: string }) { return <View style={styles.kpi}><Text style={[styles.kpiValue, { color: tone }]} numberOfLines={1}>{value}</Text><Text style={styles.kpiLabel}>{label}</Text></View>; }
function formatMoney(value: number) { return new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value); }
const styles = StyleSheet.create({ scroll: { gap: 15, paddingBottom: 120, paddingTop: 10 }, header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.1 }, title: { color: CRM_COLORS.ink, fontSize: 30, fontWeight: "900", letterSpacing: -0.8, marginTop: 3 }, headerIcon: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 16, height: 44, justifyContent: "center", width: 44 }, rangeRow: { gap: 8 }, rangeChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 10 }, rangeChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, rangeLabel: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "800" }, rangeLabelActive: { color: "#FFFFFF" }, customRange: { flexDirection: "row", gap: 9 }, dateInput: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, color: CRM_COLORS.ink, flex: 1, fontSize: 12, height: 44, paddingHorizontal: 11 }, hint: { color: CRM_COLORS.muted, fontSize: 12 }, loading: { alignItems: "center", paddingVertical: 28 }, kpis: { flexDirection: "row", gap: 8 }, kpi: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flex: 1, gap: 4, paddingHorizontal: 10, paddingVertical: 13 }, kpiValue: { fontSize: 17, fontWeight: "900" }, kpiLabel: { color: CRM_COLORS.muted, fontSize: 9, fontWeight: "900", letterSpacing: 0.6 }, card: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 18, borderWidth: 1, gap: 12, padding: 15 }, cardHead: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" }, cardTitle: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "900" }, cardSub: { color: CRM_COLORS.muted, fontSize: 11, marginTop: 3 }, funnelRow: { gap: 5 }, funnelTop: { flexDirection: "row", justifyContent: "space-between" }, funnelLabel: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "700" }, funnelCount: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, track: { backgroundColor: "#EDEEF1", borderRadius: 4, height: 7, overflow: "hidden" }, fill: { backgroundColor: CRM_COLORS.teal, borderRadius: 4, height: 7 }, transitions: { gap: 8 }, transition: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 12, flexDirection: "row", gap: 6, padding: 10 }, transitionRate: { color: "#5F55D1", fontSize: 14, fontWeight: "900", minWidth: 34 }, transitionLabel: { color: CRM_COLORS.slate, flex: 1, fontSize: 10, fontWeight: "700" }, chart: { alignItems: "flex-end", flexDirection: "row", gap: 4, height: 116, overflow: "hidden" }, barColumn: { alignItems: "center", flex: 1, gap: 5, justifyContent: "flex-end" }, bar: { backgroundColor: "#5F55D1", borderRadius: 3, maxWidth: 16, width: "100%" }, barLabel: { color: CRM_COLORS.muted, fontSize: 8, transform: [{ rotate: "-45deg" }] }, mix: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, muted: { color: CRM_COLORS.muted, fontSize: 12 }, });
```


==================================================
FILE: /app/(tabs)/automations.tsx
FILENAME: automations.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, EmptyState, SectionTitle, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { trpc } from "@/lib/trpc";

function asList(value: string) { try { return JSON.parse(value) as { type?: string; field?: string; operator?: string; value?: string; label?: string }[]; } catch { return []; } }
function title(value: string) { return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()); }
function queueTone(status: string): "success" | "coral" | "teal" | "neutral" | "lavender" { if (status === "completed" || status === "succeeded") return "success"; if (status === "dead_letter" || status === "failed") return "coral"; if (status === "awaiting_approval" || status === "needs_approval") return "lavender"; if (status === "queued" || status === "running" || status === "processing") return "teal"; return "neutral"; }

export default function AutomationsScreen() {
  const crm = usePersistentCRM(); const utils = trpc.useUtils(); const [error, setError] = useState(""); const [preview, setPreview] = useState<{ name: string; actions: { type: string; label: string; policy: string; outcome: string }[]; noJobsCreated: boolean } | null>(null);
  const automationQuery = trpc.crm.automationWorkspace.useQuery(undefined, { enabled: crm.isAuthenticated, staleTime: 10_000 });
  const auditQuery = trpc.crm.auditLog.useQuery({ limit: 24 }, { enabled: crm.isAuthenticated, staleTime: 15_000 });
  const refresh = async () => { await Promise.all([utils.crm.automationWorkspace.invalidate(), utils.crm.auditLog.invalidate(), utils.crm.workspace.invalidate()]); };
  const updateRule = trpc.crm.updateAutomationRule.useMutation({ onSuccess: refresh }); const previewRule = trpc.crm.previewAutomationRule.useMutation({ onSuccess: (result) => setPreview(result) }); const runRule = trpc.crm.runAutomationRule.useMutation({ onSuccess: refresh }); const approveJob = trpc.crm.approveAutomationJob.useMutation({ onSuccess: refresh }); const resolveDeadLetter = trpc.crm.resolveDeadLetter.useMutation({ onSuccess: refresh });
  const workspace = automationQuery.data; const awaitingApproval = useMemo(() => workspace?.jobs.filter((job) => job.status === "awaiting_approval") ?? [], [workspace?.jobs]); const openDeadLetters = useMemo(() => workspace?.deadLetters.filter((item) => item.status === "open") ?? [], [workspace?.deadLetters]);
  async function safe(action: () => Promise<unknown>) { setError(""); try { await action(); } catch (nextError) { setError(nextError instanceof Error ? nextError.message : "The automation control could not be completed."); } }
  if (!crm.isAuthenticated) return <ScreenContainer className="p-5"><EmptyState label="Sign in to manage your protected automations." /></ScreenContainer>;
  return <ScreenContainer className="px-5" containerClassName="bg-background"><ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <View style={styles.header}><View><Text style={styles.eyebrow}>WORKFLOW CONTROL</Text><Text style={styles.title}>Automations</Text></View><View style={styles.headerActions}><TouchableOpacity onPress={() => router.push("/assistant" as never)} style={styles.assistantButton}><MaterialIcons name="auto-awesome" color="#5F55D1" size={19} /></TouchableOpacity><TouchableOpacity onPress={() => router.push("/automation/new" as never)} style={styles.add}><MaterialIcons name="add" color="#FFFFFF" size={22} /></TouchableOpacity></View></View>
    <TouchableOpacity onPress={() => router.push("/assistant" as never)} activeOpacity={0.76} style={styles.assistantBanner}><View style={styles.assistantBannerIcon}><MaterialIcons name="auto-awesome" color="#5F55D1" size={19} /></View><View style={styles.assistantBannerCopy}><Text style={styles.assistantBannerTitle}>Plan an automation with AI</Text><Text style={styles.assistantBannerText}>Use text or voice to prepare an approval-first workflow and content draft.</Text></View><MaterialIcons name="chevron-right" color="#5F55D1" size={22} /></TouchableOpacity>
    <View style={[styles.health, awaitingApproval.length || openDeadLetters.length ? styles.healthAttention : styles.healthClear]}><View style={styles.healthIcon}><MaterialIcons name={awaitingApproval.length || openDeadLetters.length ? "priority-high" : "check"} color={awaitingApproval.length || openDeadLetters.length ? CRM_COLORS.coral : CRM_COLORS.success} size={20} /></View><View style={styles.healthCopy}><Text style={styles.healthTitle}>{awaitingApproval.length ? `${awaitingApproval.length} action${awaitingApproval.length === 1 ? "" : "s"} awaiting approval` : openDeadLetters.length ? `${openDeadLetters.length} failed action${openDeadLetters.length === 1 ? "" : "s"} need review` : "Automation queue is clear"}</Text><Text style={styles.healthText}>External sends never run until a workspace member approves them.</Text></View></View>
    {automationQuery.isLoading ? <ActivityIndicator color={CRM_COLORS.teal} /> : null}{error ? <Text style={styles.error}>{error}</Text> : null}
    {preview ? <View style={styles.previewCard}><View style={styles.queueTop}><StatusPill label="Safe test mode" tone="teal" /><TouchableOpacity onPress={() => setPreview(null)}><MaterialIcons name="close" color={CRM_COLORS.muted} size={18} /></TouchableOpacity></View><Text style={styles.previewTitle}>{preview.name}</Text><Text style={styles.previewText}>No jobs, messages, posts, payments, or external changes were created.</Text>{preview.actions.map((action, index) => <View key={`${action.type}-${index}`} style={styles.previewAction}><MaterialIcons name={action.policy === "approval" ? "verified-user" : "bolt"} color={action.policy === "approval" ? CRM_COLORS.lavender : CRM_COLORS.teal} size={16} /><Text style={styles.previewActionText}>{title(action.label)} · {action.outcome === "would_wait_for_approval" ? "would wait for approval" : "would run automatically"}</Text></View>)}</View> : null}
    <SectionTitle title="Saved rules & drafts" action="Create from + above" />
    {workspace?.rules.length ? <View style={styles.stack}>{workspace.rules.map((rule) => { const conditions = asList(rule.conditions); const actions = asList(rule.actions); return <View style={styles.rule} key={rule.id}><View style={styles.ruleTop}><View style={styles.ruleIcon}><MaterialIcons name="account-tree" color={CRM_COLORS.teal} size={18} /></View><View style={styles.ruleCopy}><Text style={styles.ruleName}>{rule.name}</Text><Text style={styles.ruleMeta}>When {title(rule.triggerType)}{conditions[0] ? ` · if ${conditions[0].field} ${conditions[0].operator?.replace("_", " ")} ${conditions[0].value ?? ""}` : ""}</Text></View><StatusPill label={title(rule.status)} tone={rule.status === "active" ? "teal" : "neutral"} /></View><View style={styles.ruleActions}><Text style={styles.actionSummary}>Then {actions.map((action) => title(action.type ?? "action")).join(", ")}</Text>{rule.status === "draft" ? <Text style={styles.draftNotice}>Review this inactive AI or manual draft, then turn it on when ready. Approval settings are saved separately for every action.</Text> : null}<View style={styles.buttons}><TouchableOpacity onPress={() => safe(() => updateRule.mutateAsync({ id: rule.id, status: rule.status === "active" ? "paused" : "active" }))} style={styles.smallButton}><MaterialIcons name={rule.status === "active" ? "pause" : "play-arrow"} size={16} color={CRM_COLORS.ink} /><Text style={styles.smallText}>{rule.status === "active" ? "Pause" : rule.status === "draft" ? "Turn on" : "Resume"}</Text></TouchableOpacity><TouchableOpacity onPress={() => safe(() => previewRule.mutateAsync({ id: rule.id }))} style={styles.smallButton}><MaterialIcons name="science" size={16} color={CRM_COLORS.ink} /><Text style={styles.smallText}>Test safely</Text></TouchableOpacity>{rule.status === "active" ? <TouchableOpacity onPress={() => safe(() => runRule.mutateAsync({ id: rule.id }))} style={styles.smallButton}><MaterialIcons name="play-circle-outline" size={16} color={CRM_COLORS.ink} /><Text style={styles.smallText}>Run live</Text></TouchableOpacity> : null}</View></View></View>; })}</View> : <EmptyState label="Create a trigger-condition-action rule to begin supervised automation." />}
    {awaitingApproval.length ? <><SectionTitle title="Approval queue" /><View style={styles.stack}>{awaitingApproval.map((job) => <View style={styles.queueCard} key={job.id}><View style={styles.queueTop}><StatusPill label="Approval required" tone="lavender" /><Text style={styles.queueTime}>{new Date(job.createdAt).toLocaleString()}</Text></View><Text style={styles.queueName}>{title(job.actionType)}</Text><Text style={styles.queueDetail}>This action is queued but cannot run without human authorization.</Text><ActionButton label="Approve action" icon="verified-user" variant="secondary" onPress={() => safe(() => approveJob.mutateAsync({ id: job.id }))} disabled={approveJob.isPending} /></View>)}</View></> : null}
    <SectionTitle title="Run history" /><View style={styles.stack}>{workspace?.runs.length ? workspace.runs.slice(0, 8).map((run) => <View style={styles.runCard} key={run.id}><View style={styles.queueTop}><StatusPill label={title(run.status)} tone={queueTone(run.status)} /><Text style={styles.queueTime}>{new Date(run.createdAt).toLocaleString()}</Text></View><Text style={styles.queueName}>{title(run.triggerEvent)} trigger</Text><Text style={styles.queueDetail}>{run.errorDetail || (run.status === "needs_approval" ? "An action from this run remains in the approval queue." : "Run recorded with an immutable input snapshot.")}</Text></View>) : <EmptyState label="No persistent automation runs yet." />}</View>
    {openDeadLetters.length ? <><SectionTitle title="Dead-letter review" /><View style={styles.stack}>{openDeadLetters.map((item) => <View style={styles.deadLetter} key={item.id}><StatusPill label="Failed after retries" tone="coral" /><Text style={styles.deadReason}>{item.reason}</Text><View style={styles.buttons}><TouchableOpacity onPress={() => safe(() => resolveDeadLetter.mutateAsync({ id: item.id, resolution: "retry" }))} style={styles.smallButton}><Text style={styles.smallText}>Retry safely</Text></TouchableOpacity><TouchableOpacity onPress={() => safe(() => resolveDeadLetter.mutateAsync({ id: item.id, resolution: "discard" }))} style={styles.smallButton}><Text style={styles.smallText}>Discard</Text></TouchableOpacity></View></View>)}</View></> : null}
    <SectionTitle title="Audit trail" />{auditQuery.data?.length ? <View style={styles.auditList}>{auditQuery.data.slice(0, 6).map((event) => <View key={event.id} style={styles.audit}><View style={styles.auditDot} /><View style={styles.auditCopy}><Text style={styles.auditAction}>{title(event.action)}</Text><Text style={styles.auditDetail}>{event.detail}</Text><Text style={styles.auditTime}>{new Date(event.createdAt).toLocaleString()}</Text></View></View>)}</View> : <EmptyState label="Every rule, approval, retry, and outcome will appear here." />}
  </ScrollView></ScreenContainer>;
}
const styles = StyleSheet.create({ scroll: { gap: 14, paddingBottom: 120, paddingTop: 8 }, header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, headerActions: { flexDirection: "row", gap: 8 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.15 }, title: { color: CRM_COLORS.ink, fontSize: 30, fontWeight: "900", letterSpacing: -0.8, marginTop: 3 }, add: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 16, height: 44, justifyContent: "center", width: 44 }, assistantButton: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 16, height: 44, justifyContent: "center", width: 44 }, assistantBanner: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 13 }, assistantBannerIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 34, justifyContent: "center", width: 34 }, assistantBannerCopy: { flex: 1 }, assistantBannerTitle: { color: "#514A9E", fontSize: 13, fontWeight: "900" }, assistantBannerText: { color: "#5F589B", fontSize: 11, lineHeight: 15, marginTop: 2 }, health: { alignItems: "center", borderRadius: 18, flexDirection: "row", gap: 11, padding: 14 }, healthAttention: { backgroundColor: CRM_COLORS.coralSoft }, healthClear: { backgroundColor: CRM_COLORS.successSoft }, healthIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 15, height: 32, justifyContent: "center", width: 32 }, healthCopy: { flex: 1 }, healthTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, healthText: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 16, marginTop: 3 }, previewCard: { backgroundColor: CRM_COLORS.tealSoft, borderColor: "#A3E3E0", borderRadius: 17, borderWidth: 1, gap: 9, padding: 13 }, previewTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, previewText: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 15 }, previewAction: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 10, flexDirection: "row", gap: 8, padding: 9 }, previewActionText: { color: CRM_COLORS.ink, flex: 1, fontSize: 11, fontWeight: "700", lineHeight: 15 }, stack: { gap: 9 }, rule: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, gap: 12, padding: 13 }, ruleTop: { alignItems: "center", flexDirection: "row", gap: 9 }, ruleIcon: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 12, height: 34, justifyContent: "center", width: 34 }, ruleCopy: { flex: 1 }, ruleName: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, ruleMeta: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 14, marginTop: 3 }, ruleActions: { borderTopColor: CRM_COLORS.line, borderTopWidth: 1, gap: 9, paddingTop: 10 }, actionSummary: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "700" }, draftNotice: { color: "#5F589B", fontSize: 11, fontWeight: "700", lineHeight: 15 }, buttons: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, smallButton: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 10, borderWidth: 1, flexDirection: "row", gap: 5, paddingHorizontal: 10, paddingVertical: 8 }, smallText: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "900" }, queueCard: { backgroundColor: "#FFFFFF", borderColor: "#D9D3FF", borderRadius: 17, borderWidth: 1, gap: 10, padding: 13 }, queueTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, queueTime: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "700" }, queueName: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, queueDetail: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17 }, runCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, gap: 8, padding: 12 }, deadLetter: { backgroundColor: CRM_COLORS.coralSoft, borderRadius: 16, gap: 9, padding: 13 }, deadReason: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17 }, auditList: { gap: 10 }, audit: { flexDirection: "row", gap: 9 }, auditDot: { backgroundColor: CRM_COLORS.teal, borderRadius: 4, height: 8, marginTop: 5, width: 8 }, auditCopy: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, flex: 1, padding: 11 }, auditAction: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, auditDetail: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 15, marginTop: 3 }, auditTime: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 6 }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, });
```


==================================================
FILE: /app/(tabs)/connectors.tsx
FILENAME: connectors.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /app/(tabs)/contacts.tsx
FILENAME: contacts.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { Avatar, CRM_COLORS, DetailSheet, SectionTitle, StatusPill } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { useCRMState } from "@/lib/crm-store";
import { ScreenContainer } from "@/components/screen-container";

export default function ContactsScreen() {
  const local = useCRMState();
  const crm = usePersistentCRM();
  const synced = crm.isAuthenticated && Boolean(crm.workspace);
  const contacts = synced ? crm.workspace!.contacts : local.contacts;
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | string | null>(null);
  const shownContacts = useMemo(() => contacts.filter((contact) => `${contact.name} ${contact.company} ${contact.role}`.toLowerCase().includes(query.toLowerCase())), [contacts, query]);
  const selected = contacts.find((contact) => contact.id === selectedId);
  const tags = selected ? (Array.isArray(selected.tags) ? selected.tags : JSON.parse(selected.tags || "[]")) : [];
  const activities = synced && selected ? crm.workspace!.activities.filter((activity) => activity.contactId === selected.id).slice(0, 3) : [];
  return <ScreenContainer className="px-5" containerClassName="bg-background">
    <View style={styles.header}><View><Text style={styles.eyebrow}>RELATIONSHIPS</Text><Text style={styles.title}>Contacts</Text></View><View style={styles.headerActions}><TouchableOpacity activeOpacity={0.76} onPress={() => synced ? router.push("/contacts/import" as never) : crm.startSync()} style={styles.headerIcon}><MaterialIcons name="upload-file" color={CRM_COLORS.ink} size={21} /></TouchableOpacity><TouchableOpacity activeOpacity={0.76} onPress={() => synced ? router.push("/contact/new") : crm.startSync()} style={styles.headerIcon}><MaterialIcons name="person-add-alt-1" color={CRM_COLORS.ink} size={21} /></TouchableOpacity></View></View>
    {!crm.isAuthenticated ? <TouchableOpacity style={styles.syncBanner} activeOpacity={0.78} onPress={crm.startSync}><MaterialIcons name="cloud-sync" color="#5F55D1" size={18} /><Text style={styles.syncText}>Sign in to save relationship history</Text><MaterialIcons name="chevron-right" color="#5F55D1" size={20} /></TouchableOpacity> : null}
    <View style={styles.searchBox}><MaterialIcons name="search" color={CRM_COLORS.muted} size={20} /><TextInput value={query} onChangeText={setQuery} placeholder="Search people or companies" placeholderTextColor="#9AA0AE" style={styles.searchInput} returnKeyType="done" /></View>
    <SectionTitle title={`${shownContacts.length} contacts`} />
    <FlatList data={shownContacts} keyExtractor={(item) => String(item.id)} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contactList} renderItem={({ item }) => <TouchableOpacity activeOpacity={0.76} onPress={() => setSelectedId(item.id)} style={styles.contactCard}><Avatar initials={item.initials} size={46} /><View style={styles.contactContent}><View style={styles.contactTop}><Text style={styles.name}>{item.name}</Text><MaterialIcons name="chevron-right" color="#A1A6B1" size={22} /></View><Text style={styles.role}>{item.role} · {item.company}</Text><Text numberOfLines={1} style={styles.activity}>{item.lastActivity}</Text></View></TouchableOpacity>} />
    <DetailSheet visible={Boolean(selected)} title={selected?.name ?? "Contact"} subtitle={selected ? `${selected.role} · ${selected.company}` : undefined} onClose={() => setSelectedId(null)}>{selected ? <View style={styles.sheetBody}><View style={styles.tagsRow}>{tags.map((tag: string) => <StatusPill key={tag} label={tag} tone={tag === "Priority" ? "coral" : "teal"} />)}</View><View style={styles.summaryCard}><View style={styles.summaryTitleRow}><MaterialIcons name="auto-awesome" size={16} color="#5F55D1" /><Text style={styles.summaryTitle}>VINTAGE INSIGHT</Text></View><Text style={styles.summaryText}>{selected.summary}</Text></View><View style={styles.actionBlock}><Text style={styles.actionLabel}>RECOMMENDED NEXT ACTION</Text><Text style={styles.actionText}>{selected.nextAction}</Text></View><View style={styles.actionBlock}><Text style={styles.actionLabel}>ACTIVITY TIMELINE</Text>{activities.length ? activities.map((activity) => <View key={activity.id} style={styles.timelineRow}><View style={styles.timelineDot} /><Text style={styles.timelineText}>{activity.title}</Text></View>) : <Text style={styles.noHistory}>Sign in to view the persisted activity timeline.</Text>}</View><TouchableOpacity activeOpacity={0.78} onPress={() => { if (synced) { setSelectedId(null); router.push({ pathname: "/contact/[id]", params: { id: String(selected.id) } }); } else crm.startSync(); }} style={styles.editButton}><MaterialIcons name="edit" color={CRM_COLORS.ink} size={17} /><Text style={styles.editText}>Edit contact</Text></TouchableOpacity><TouchableOpacity activeOpacity={0.78} onPress={() => { if (synced) { setSelectedId(null); router.push({ pathname: "/follow-ups", params: { contactId: String(selected.id) } }); } else crm.startSync(); }} style={styles.followUpButton}><MaterialIcons name="send" color="#FFFFFF" size={17} /><Text style={styles.followUpText}>Create follow-up for approval</Text></TouchableOpacity></View> : null}</DetailSheet>
  </ScreenContainer>;
}
const styles = StyleSheet.create({ header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 16, paddingTop: 6 }, headerActions: { flexDirection: "row", gap: 8 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.15 }, title: { color: CRM_COLORS.ink, fontSize: 30, fontWeight: "800", letterSpacing: -0.8, marginTop: 3 }, headerIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 44, justifyContent: "center", width: 44 }, syncBanner: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 14, flexDirection: "row", gap: 8, marginBottom: 14, padding: 11 }, syncText: { color: "#5F55D1", flex: 1, fontSize: 12, fontWeight: "800" }, searchBox: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 14, borderWidth: 1, flexDirection: "row", gap: 9, marginBottom: 19, paddingHorizontal: 13 }, searchInput: { color: CRM_COLORS.ink, flex: 1, fontSize: 14, height: 45 }, contactList: { gap: 10, paddingBottom: 120 }, contactCard: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, flexDirection: "row", gap: 12, padding: 13 }, contactContent: { flex: 1 }, contactTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, name: { color: CRM_COLORS.ink, fontSize: 16, fontWeight: "800" }, role: { color: CRM_COLORS.muted, fontSize: 12, marginTop: 3 }, activity: { color: "#0D8477", fontSize: 12, fontWeight: "700", marginTop: 7 }, sheetBody: { gap: 15 }, tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, summaryCard: { backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 16, gap: 8, padding: 14 }, summaryTitleRow: { alignItems: "center", flexDirection: "row", gap: 6 }, summaryTitle: { color: "#5F55D1", fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, summaryText: { color: CRM_COLORS.ink, fontSize: 13, lineHeight: 19 }, actionBlock: { gap: 6 }, actionLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, actionText: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "700", lineHeight: 20 }, timelineRow: { alignItems: "center", flexDirection: "row", gap: 8, marginTop: 3 }, timelineDot: { backgroundColor: CRM_COLORS.teal, borderRadius: 4, height: 8, width: 8 }, timelineText: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "600" }, noHistory: { color: CRM_COLORS.muted, fontSize: 12 }, editButton: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 12, flexDirection: "row", gap: 7, justifyContent: "center", minHeight: 44, paddingHorizontal: 14 }, editText: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "800" }, followUpButton: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 12, flexDirection: "row", gap: 7, justifyContent: "center", minHeight: 44, paddingHorizontal: 14 }, followUpText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" }, });
```


==================================================
FILE: /app/(tabs)/index.tsx
FILENAME: index.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ActionButton, Avatar, CRM_COLORS, SectionTitle, StatusPill } from "@/components/crm-ui";
import { getDealStageAnalytics } from "@/lib/deal-analytics";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { formatCurrency, getContact, sendReminder, useCRMState } from "@/lib/crm-store";
import { ScreenContainer } from "@/components/screen-container";

export default function CommandCenterScreen() {
  const local = useCRMState();
  const crm = usePersistentCRM();
  const synced = crm.isAuthenticated && Boolean(crm.workspace);
  const contacts = synced ? crm.workspace!.contacts : local.contacts;
  const deals = synced ? crm.workspace!.deals : local.deals;
  const tasks = synced ? crm.workspace!.tasks : local.tasks;
  const runs = local.runs;
  const [reminderSent, setReminderSent] = useState(false);
  const priorityDeal = deals.find((deal) => deal.stage === "Proposal Sent") ?? deals[0];
  const priorityContact = priorityDeal ? (synced ? contacts.find((contact) => contact.id === priorityDeal.contactId) : getContact(String(priorityDeal.contactId))) : undefined;
  const activeDeals = deals.filter((deal) => deal.stage !== "Won" && deal.stage !== "Lost");
  const pipelineValue = activeDeals.reduce((sum, deal) => sum + deal.value, 0);
  const overdueTasks = tasks.filter((task) => task.status === "overdue");
  const attentionRuns = runs.filter((run) => run.status === "attention");
  const dealAnalytics = useMemo(() => getDealStageAnalytics(deals), [deals]);
  const companyCount = useMemo(() => new Set(contacts.map((contact) => contact.company)).size, [contacts]);

  function handleReminder() {
    if (!priorityContact) return;
    if (synced) {
      router.push({ pathname: "/follow-ups", params: { contactId: String(priorityContact.id) } });
    } else {
      sendReminder(String(priorityContact.id));
      setReminderSent(true);
    }
  }

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>VINTAGE AUTOMATIONS</Text>
            <Text style={styles.greeting}>Command center</Text>
          </View>
          <TouchableOpacity activeOpacity={0.78} style={styles.profileBadge} onPress={() => router.push("/team" as never)}>
            <Text style={styles.profileText}>EV</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.focusBand}>
          <View style={styles.focusIcon}><MaterialIcons name="auto-awesome" color="#5F55D1" size={18} /></View>
          <View style={styles.focusTextBlock}>
            <Text style={styles.focusEyebrow}>TODAY’S FOCUS</Text>
            <Text style={styles.focusText}>{overdueTasks.length ? "One follow-up needs your attention." : "Your follow-up queue is clear."}</Text>
          </View>
          <MaterialIcons name="chevron-right" color="#5F55D1" size={21} />
        </View>
        {!crm.isAuthenticated ? <TouchableOpacity activeOpacity={0.78} onPress={crm.startSync} style={styles.syncBanner}><MaterialIcons name="cloud-sync" color="#5F55D1" size={18} /><Text style={styles.syncText}>Sign in to save your CRM records across devices</Text><MaterialIcons name="chevron-right" color="#5F55D1" size={20} /></TouchableOpacity> : null}

        <View style={styles.metricGrid}>
          <MetricCard label="Active pipeline" value={String(activeDeals.length)} detail={formatCurrency(pipelineValue)} icon="account-tree" tone="ink" />
          <MetricCard label="Contacts" value={String(contacts.length)} detail={`Across ${companyCount} compan${companyCount === 1 ? "y" : "ies"}`} icon="groups" tone="teal" />
          <MetricCard label="Follow-ups" value={String(overdueTasks.length)} detail={overdueTasks.length ? "Needs attention" : "All clear"} icon="schedule" tone="coral" />
          <MetricCard label="Win rate" value={`${dealAnalytics.winRate}%`} detail={dealAnalytics.closed ? `${dealAnalytics.won} won · ${dealAnalytics.lost} lost` : "No closed deals yet"} icon="trending-up" tone="lavender" />
        </View>

        <View style={styles.workspaceShortcuts}>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/social" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.coralSoft }]}><MaterialIcons name="campaign" size={18} color="#C14F45" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Social management</Text><Text style={styles.shortcutDetail}>{synced ? "Plan, approve, and monitor content" : "Explore the approval-first content workspace"}</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          {synced ? <>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/connectors" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.tealSoft }]}><MaterialIcons name="hub" size={18} color="#0D8477" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Connectors</Text><Text style={styles.shortcutDetail}>Configure approved integrations</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/intelligence" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.goldSoft }]}><MaterialIcons name="insights" size={18} color="#9B6D11" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Live data & intelligence</Text><Text style={styles.shortcutDetail}>Sources, reporting, and operator alerts</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/scouting" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.lavenderSoft }]}><MaterialIcons name="travel-explore" size={18} color="#5F55D1" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Scout & scale</Text><Text style={styles.shortcutDetail}>Prioritize tools, client health, and delivery readiness</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.76} style={styles.workspaceShortcut} onPress={() => router.push("/team" as never)}>
            <View style={[styles.shortcutIcon, { backgroundColor: CRM_COLORS.lavenderSoft }]}><MaterialIcons name="group" size={18} color="#5F55D1" /></View>
            <View style={styles.shortcutBody}><Text style={styles.shortcutTitle}>Workspace team</Text><Text style={styles.shortcutDetail}>Roles, invitations, and access</Text></View>
            <MaterialIcons name="chevron-right" size={20} color={CRM_COLORS.muted} />
          </TouchableOpacity>
          </> : null}
        </View>

        <View style={styles.sectionSpacing}>
          <SectionTitle title="Priority follow-up" />
          <View style={styles.priorityCard}>
            <View style={styles.priorityTop}>
              <View style={styles.contactIdentity}>
                <Avatar initials={priorityContact?.initials ?? "?"} size={44} />
                <View>
                  <Text style={styles.priorityName}>{priorityContact?.name ?? "No priority contact"}</Text>
                  <Text style={styles.priorityCompany}>{priorityContact?.company ?? ""} · {priorityDeal?.name ?? ""}</Text>
                </View>
              </View>
              <StatusPill label={synced ? "Approval required" : reminderSent ? "Sent today" : "Overdue"} tone={synced ? "gold" : reminderSent ? "success" : "coral"} />
            </View>
            <Text style={styles.priorityBody}>{priorityContact?.nextAction}</Text>
            <View style={styles.priorityActions}>
              <ActionButton label={synced ? "Create draft" : reminderSent ? "Reminder sent" : "Send reminder"} icon="send" onPress={handleReminder} disabled={!synced && reminderSent} />
              <TouchableOpacity activeOpacity={0.72} style={styles.moreButton} onPress={() => setReminderSent(false)}>
                <MaterialIcons name="more-horiz" color={CRM_COLORS.ink} size={21} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sectionSpacing}>
          <SectionTitle title="Pipeline conversion" action="Current view" />
          <View style={styles.pipelineCard}>
            <View style={styles.chartRow}>
              {dealAnalytics.stageCounts.map((item, index) => {
                const height = Math.max(25, 23 + item.count * 28 + index * 7);
                const colors = [CRM_COLORS.lavender, CRM_COLORS.teal, CRM_COLORS.gold, CRM_COLORS.coral];
                return (
                  <View key={item.stage} style={styles.barGroup}>
                    <Text style={styles.barCount}>{item.count}</Text>
                    <View style={[styles.bar, { height, backgroundColor: colors[index] }]} />
                    <Text style={styles.barLabel}>{item.stage.split(" ")[0]}</Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.pipelineDivider} />
            <View style={styles.conversionRow}>
              <View>
                <Text style={styles.conversionLabel}>BEST CARRY-THROUGH</Text>
                <Text style={styles.conversionValue}>{dealAnalytics.bestTransition?.label ?? "No active transition yet"}</Text>
              </View>
              <Text style={styles.conversionRate}>{dealAnalytics.bestTransition?.rate ?? 0}%</Text>
            </View>
            <View style={styles.transitionGrid}>{dealAnalytics.transitions.map((transition) => <View key={transition.label} style={styles.transitionRow}><Text style={styles.transitionName}>{transition.from} → {transition.to}</Text><Text style={styles.transitionRate}>{transition.rate}%</Text></View>)}</View>
            <Text style={styles.analyticsNote}>Current carry-through is based on deals visible at or beyond each active stage. Historical cohort conversion grows as stage changes are recorded.</Text>
          </View>
        </View>

        <View style={[styles.sectionSpacing, { marginBottom: 112 }]}>
          <SectionTitle title="Automation health" />
          <View style={styles.healthRow}>
            <View style={[styles.healthDot, { backgroundColor: attentionRuns.length ? CRM_COLORS.coral : CRM_COLORS.success }]} />
            <View style={styles.healthMain}>
              <Text style={styles.healthTitle}>{attentionRuns.length ? "Owner review is waiting" : "All monitored automations are healthy"}</Text>
              <Text style={styles.healthSub}>{attentionRuns.length ? attentionRuns[0].detail : "Recent runs completed without intervention."}</Text>
            </View>
            <MaterialIcons name="chevron-right" color={CRM_COLORS.muted} size={22} />
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  tone: "ink" | "teal" | "coral" | "lavender";
}) {
  const colorByTone = { ink: CRM_COLORS.ink, teal: CRM_COLORS.teal, coral: CRM_COLORS.coral, lavender: CRM_COLORS.lavender };
  const color = colorByTone[tone];
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: `${color}18` }]}>
        <MaterialIcons name={icon} color={color} size={18} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricDetail, tone === "coral" && { color: CRM_COLORS.coral }]} numberOfLines={1}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 8, paddingTop: 6 },
  header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 18 },
  eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1.25 },
  greeting: { color: CRM_COLORS.ink, fontSize: 29, fontWeight: "800", letterSpacing: -0.8, marginTop: 4 },
  profileBadge: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 18, height: 43, justifyContent: "center", width: 43 },
  profileText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
  focusBand: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 12 },
  focusIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 14, height: 29, justifyContent: "center", width: 29 },
  focusTextBlock: { flex: 1 },
  focusEyebrow: { color: "#5F55D1", fontSize: 9, fontWeight: "900", letterSpacing: 0.9 },
  focusText: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "800", marginTop: 2 },
  syncBanner: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 15, flexDirection: "row", gap: 8, marginTop: 12, padding: 11 },
  syncText: { color: "#5F55D1", flex: 1, fontSize: 12, fontWeight: "800" },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 17 },
  metricCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, minHeight: 133, padding: 12, width: "48.7%" },
  metricIcon: { alignItems: "center", borderRadius: 10, height: 28, justifyContent: "center", width: 28 },
  metricValue: { color: CRM_COLORS.ink, fontSize: 25, fontWeight: "900", letterSpacing: -0.6, marginTop: 12 },
  metricLabel: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "800", marginTop: 2 },
  metricDetail: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "700", marginTop: 7 },
  workspaceShortcuts: { gap: 9, marginTop: 16 },
  workspaceShortcut: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, flexDirection: "row", padding: 12 },
  shortcutIcon: { alignItems: "center", borderRadius: 12, height: 38, justifyContent: "center", width: 38 },
  shortcutBody: { flex: 1, marginLeft: 10 },
  shortcutTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" },
  shortcutDetail: { color: CRM_COLORS.muted, fontSize: 11, marginTop: 2 },
  sectionSpacing: { marginTop: 25 },
  priorityCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 19, borderWidth: 1, padding: 14 },
  priorityTop: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" },
  contactIdentity: { alignItems: "center", flex: 1, flexDirection: "row", gap: 10, paddingRight: 7 },
  priorityName: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "900" },
  priorityCompany: { color: CRM_COLORS.muted, fontSize: 11, marginTop: 3 },
  priorityBody: { color: CRM_COLORS.slate, fontSize: 13, lineHeight: 19, marginTop: 14 },
  priorityActions: { alignItems: "center", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 14, paddingTop: 12 },
  moreButton: { alignItems: "center", backgroundColor: "#F1F2F4", borderRadius: 12, height: 42, justifyContent: "center", width: 42 },
  pipelineCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 19, borderWidth: 1, padding: 15 },
  chartRow: { alignItems: "flex-end", flexDirection: "row", height: 135, justifyContent: "space-around", paddingHorizontal: 5 },
  barGroup: { alignItems: "center", flex: 1, justifyContent: "flex-end" },
  bar: { borderRadius: 7, maxWidth: 27, width: "62%" },
  barCount: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900", marginBottom: 5 },
  barLabel: { color: CRM_COLORS.muted, fontSize: 9, fontWeight: "800", marginTop: 7 },
  pipelineDivider: { backgroundColor: CRM_COLORS.line, height: 1, marginTop: 13 },
  conversionRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 12 },
  conversionLabel: { color: CRM_COLORS.muted, fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  conversionValue: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "800", marginTop: 3 },
  conversionRate: { color: CRM_COLORS.teal, fontSize: 21, fontWeight: "900" },
  transitionGrid: { borderTopColor: CRM_COLORS.line, borderTopWidth: 1, gap: 8, marginTop: 14, paddingTop: 12 },
  transitionRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  transitionName: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "700" },
  transitionRate: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" },
  analyticsNote: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 14, marginTop: 12 },
  healthRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, flexDirection: "row", gap: 10, padding: 14 },
  healthDot: { borderRadius: 7, height: 14, width: 14 },
  healthMain: { flex: 1 },
  healthTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" },
  healthSub: { color: CRM_COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 3 },
});
```


==================================================
FILE: /app/(tabs)/intelligence.tsx
FILENAME: intelligence.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, EmptyState, SectionTitle, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { trpc } from "@/lib/trpc";
import { formatCurrency } from "@/lib/crm-store";

type Range = "7d" | "30d" | "90d";
type AlertItem = { level: "attention" | "info"; title: string; detail: string };

function compactNumber(value: number | undefined) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value ?? 0);
}

export default function IntelligenceScreen() {
  const crm = usePersistentCRM();
  const [range, setRange] = useState<Range>("30d");
  const overviewQuery = trpc.intelligence.getOverview.useQuery({ range }, { enabled: crm.isAuthenticated, staleTime: 20_000 });
  const actionSignalsQuery = trpc.crm.actionSignals.useQuery(undefined, { enabled: crm.isAuthenticated, staleTime: 20_000 });
  const overview = overviewQuery.data;
  const actionSignals = actionSignalsQuery.data;
  const alerts = [
    ...((overview?.alerts ?? []) as AlertItem[]),
    ...(actionSignals?.atRisk ?? []).map((item) => ({ level: "attention" as const, title: `${item.contactName} needs attention`, detail: `${item.nextAction || "Review the next action"} · ${item.reasons[0] ?? "Priority CRM signal"}` })),
  ];
  const nextBestAction = actionSignals?.nextBestActions?.[0];

  if (!crm.isAuthenticated) return <ScreenContainer className="p-5"><EmptyState label="Sign in to view protected agency intelligence." /></ScreenContainer>;

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <FlatList
        data={alerts}
        keyExtractor={(item, index) => `${item.level}-${item.title}-${index}`}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <View style={[styles.alertCard, item.level === "attention" ? styles.alertAttention : styles.alertInfo]}><View style={[styles.alertIcon, item.level === "attention" ? styles.alertIconAttention : styles.alertIconInfo]}><MaterialIcons name={item.level === "attention" ? "priority-high" : "info-outline"} size={18} color={item.level === "attention" ? "#C14F45" : "#5F55D1"} /></View><View style={styles.alertCopy}><Text style={styles.alertTitle}>{item.title}</Text><Text style={styles.alertDetail}>{item.detail}</Text></View></View>}
        ListHeaderComponent={<View style={styles.headerBlock}>
          <View style={styles.navRow}><TouchableOpacity onPress={() => router.back()} activeOpacity={0.72} style={styles.back}><MaterialIcons name="arrow-back" color={CRM_COLORS.ink} size={20} /></TouchableOpacity><StatusPill label="Live data" tone="teal" /></View>
          <Text style={styles.eyebrow}>LIVE DATA / INTELLIGENCE</Text>
          <Text style={styles.title}>Agency signal, in one place.</Text>
          <Text style={styles.subtitle}>A clear view of connected data sources, CRM movement, social reporting, automation health, and issues that need an operator.</Text>
          <View style={styles.rangeRow}>{(["7d", "30d", "90d"] as Range[]).map((item) => <TouchableOpacity key={item} onPress={() => setRange(item)} style={[styles.rangeChip, range === item && styles.rangeChipActive]}><Text style={[styles.rangeText, range === item && styles.rangeTextActive]}>{item}</Text></TouchableOpacity>)}</View>
          {overviewQuery.isLoading ? <ActivityIndicator color={CRM_COLORS.teal} style={styles.loading} /> : null}
          <View style={styles.sourceHealth}>
            <View style={styles.sourceIcon}><MaterialIcons name="sensors" size={21} color="#087C70" /></View>
            <View style={styles.sourceCopy}><Text style={styles.sourceTitle}>Data-source health</Text><Text style={styles.sourceText}>{overview ? `${overview.sources.connectedConnectors} of ${overview.sources.totalConnectors} connectors connected · ${overview.sources.activeWebhookEndpoints} active inbound endpoint${overview.sources.activeWebhookEndpoints === 1 ? "" : "s"}` : "Checking protected workspace data sources…"}</Text></View>
          </View>
          <SectionTitle title="Client results & leads" action={`${range} view`} />
          <View style={styles.metricGrid}>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Tracked clients</Text><Text style={styles.metricValue}>{compactNumber(overview?.clientResults.trackedClients)}</Text><Text style={styles.metricDetail}>{overview?.clientResults.activeClientCompanies ?? 0} with open work</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>New leads</Text><Text style={styles.metricValue}>{compactNumber(overview?.leads.newLeads)}</Text><Text style={styles.metricDetail}>{overview?.leads.qualified ?? 0} qualified</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Proposals sent</Text><Text style={styles.metricValue}>{compactNumber(overview?.leads.proposalsSent)}</Text><Text style={styles.metricDetail}>{overview?.leads.contacted ?? 0} contacted</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>CRM activity</Text><Text style={styles.metricValue}>{compactNumber(overview?.crm.totalActivities)}</Text><Text style={styles.metricDetail}>logged in selected range</Text></View>
          </View>
          <SectionTitle title="Sales & campaign performance" />
          <View style={styles.metricGrid}>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Pipeline value</Text><Text style={styles.metricValue}>{formatCurrency(overview?.sales.pipelineValue ?? 0)}</Text><Text style={styles.metricDetail}>{overview?.sales.winRate ?? 0}% close rate</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Won deals</Text><Text style={styles.metricValue}>{compactNumber(overview?.sales.wonInRange)}</Text><Text style={styles.metricDetail}>{overview?.sales.closedInRange ?? 0} closed in range</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Campaign reach</Text><Text style={styles.metricValue}>{compactNumber(overview?.campaigns.reach)}</Text><Text style={styles.metricDetail}>{compactNumber(overview?.campaigns.engagements)} engagements</Text></View>
            <View style={styles.metricCard}><Text style={styles.metricLabel}>Campaign clicks</Text><Text style={styles.metricValue}>{compactNumber(overview?.campaigns.clicks)}</Text><Text style={styles.metricDetail}>{overview?.campaigns.engagementRate ?? 0}% engagement rate</Text></View>
          </View>
          <SectionTitle title="CRM priorities" action={actionSignals ? `${actionSignals.prioritizedContacts} scored` : "Loading"} />
          <View style={styles.priorityCard}><View style={styles.priorityIcon}><MaterialIcons name="insights" color="#087C70" size={20} /></View><View style={styles.priorityCopy}><Text style={styles.priorityTitle}>Lead priority score: {actionSignals?.averageLeadScore ?? 0}/100</Text><Text style={styles.priorityText}>{nextBestAction ? `${nextBestAction.contactName} · ${nextBestAction.nextAction || "Review the next action"}` : "Add contacts and deals to receive transparent next-best-action signals."}</Text><Text style={styles.priorityMeta}>{actionSignals?.methodology ?? "Scores use active CRM records only."}</Text></View></View>
          <View style={styles.reportCard}><View style={styles.reportIcon}><MaterialIcons name="summarize" color="#5F55D1" size={18} /></View><View style={styles.reportCopy}><Text style={styles.reportTitle}>Agency report snapshot</Text><Text style={styles.reportText}>{overview?.agencyReport.summary ?? "Preparing the latest protected workspace summary…"}</Text><Text style={styles.reportMeta}>{overview?.agencyReport.trackedSources ?? 0} active data source{overview?.agencyReport.trackedSources === 1 ? "" : "s"} · generated from stored workspace data</Text></View></View>
          <SectionTitle title="Automation operations" />
          <View style={styles.automationCard}>
            <View style={styles.operation}><View style={[styles.operationDot, { backgroundColor: CRM_COLORS.teal }]} /><View style={styles.operationCopy}><Text style={styles.operationLabel}>Active rules</Text><Text style={styles.operationValue}>{overview?.automation.activeRules ?? 0}</Text></View></View>
            <View style={styles.operation}><View style={[styles.operationDot, { backgroundColor: CRM_COLORS.lavender }]} /><View style={styles.operationCopy}><Text style={styles.operationLabel}>Awaiting approval</Text><Text style={styles.operationValue}>{overview?.automation.pendingApprovalRuns ?? 0}</Text></View></View>
            <View style={styles.operation}><View style={[styles.operationDot, { backgroundColor: CRM_COLORS.gold }]} /><View style={styles.operationCopy}><Text style={styles.operationLabel}>Active queue</Text><Text style={styles.operationValue}>{overview?.automation.queuedJobs ?? 0}</Text></View></View>
            <View style={styles.operation}><View style={[styles.operationDot, { backgroundColor: CRM_COLORS.coral }]} /><View style={styles.operationCopy}><Text style={styles.operationLabel}>Dead letters</Text><Text style={styles.operationValue}>{overview?.automation.deadLetters ?? 0}</Text></View></View>
          </View>
          <SectionTitle title="Operator alerts" action={alerts.length ? `${alerts.length} open` : "Clear"} />
        </View>}
        ListEmptyComponent={!overviewQuery.isLoading ? <View style={styles.clearCard}><MaterialIcons name="verified" size={20} color="#287453" /><Text style={styles.clearTitle}>No data-source alerts right now.</Text><Text style={styles.clearText}>When connected sources are stale or inbound endpoints need attention, they will appear here for review.</Text></View> : null}
        ListFooterComponent={<View style={styles.footer}><Text style={styles.footerTitle}>Reporting integrity</Text><Text style={styles.footerText}>This page reports only data stored or ingested by your protected workspace. It never claims a source is live until the connector and its server-side authorization are marked ready.</Text></View>}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 10, paddingBottom: 112, paddingTop: 9 },
  headerBlock: { gap: 12 },
  navRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 38, justifyContent: "center", width: 38 },
  eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, marginTop: 4 },
  title: { color: CRM_COLORS.ink, fontSize: 29, fontWeight: "900", letterSpacing: -0.8, lineHeight: 34 },
  subtitle: { color: CRM_COLORS.slate, fontSize: 13, lineHeight: 19, marginTop: -4 },
  rangeRow: { flexDirection: "row", gap: 8 },
  rangeChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 999, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 8 },
  rangeChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink },
  rangeText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "900" },
  rangeTextActive: { color: "#FFFFFF" },
  loading: { marginVertical: 10 },
  sourceHealth: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 13 },
  sourceIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 15, height: 37, justifyContent: "center", width: 37 },
  sourceCopy: { flex: 1 },
  sourceTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" },
  sourceText: { color: "#247D73", fontSize: 11, lineHeight: 16, marginTop: 3 },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  metricCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, gap: 4, minHeight: 106, padding: 12, width: "48.7%" },
  metricLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800" },
  metricValue: { color: CRM_COLORS.ink, fontSize: 18, fontWeight: "900", letterSpacing: -0.4 },
  metricDetail: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 14 },
  priorityCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 13 },
  priorityIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 35, justifyContent: "center", width: 35 },
  priorityCopy: { flex: 1 },
  priorityTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" },
  priorityText: { color: "#247D73", fontSize: 11, fontWeight: "800", lineHeight: 16, marginTop: 3 },
  priorityMeta: { color: "#247D73", fontSize: 10, lineHeight: 14, marginTop: 6 },
  reportCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 13 },
  reportIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 34, justifyContent: "center", width: 34 },
  reportCopy: { flex: 1 },
  reportTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" },
  reportText: { color: "#5149A8", fontSize: 11, lineHeight: 16, marginTop: 3 },
  reportMeta: { color: "#5F55D1", fontSize: 10, fontWeight: "800", lineHeight: 14, marginTop: 6 },
  automationCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, flexDirection: "row", flexWrap: "wrap", padding: 5 },
  operation: { alignItems: "center", flexDirection: "row", gap: 7, padding: 9, width: "50%" },
  operationDot: { borderRadius: 4, height: 8, width: 8 },
  operationCopy: { flex: 1 },
  operationLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800" },
  operationValue: { color: CRM_COLORS.ink, fontSize: 17, fontWeight: "900", marginTop: 1 },
  alertCard: { alignItems: "flex-start", borderRadius: 16, flexDirection: "row", gap: 9, padding: 12 },
  alertAttention: { backgroundColor: CRM_COLORS.coralSoft },
  alertInfo: { backgroundColor: CRM_COLORS.lavenderSoft },
  alertIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 31, justifyContent: "center", width: 31 },
  alertIconAttention: { backgroundColor: "#FFFFFF" },
  alertIconInfo: { backgroundColor: "#FFFFFF" },
  alertCopy: { flex: 1 },
  alertTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" },
  alertDetail: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 16, marginTop: 3 },
  clearCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.successSoft, borderRadius: 16, gap: 5, padding: 13 },
  clearTitle: { color: "#287453", fontSize: 13, fontWeight: "900" },
  clearText: { color: "#287453", fontSize: 11, lineHeight: 16 },
  footer: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, gap: 4, marginTop: 4, padding: 13 },
  footerTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" },
  footerText: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 16 },
});
```


==================================================
FILE: /app/(tabs)/pipeline.tsx
FILENAME: pipeline.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /app/(tabs)/scouting.tsx
FILENAME: scouting.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, SectionTitle, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

type Recommendation = {
  key: string;
  category: string;
  title: string;
  detail: string;
  connectorName: string;
  status: string;
  ready: boolean;
  recommendation: string;
  activationBoundary: string;
};

export default function ScoutingAndScalingScreen() {
  const crm = usePersistentCRM();
  const scouting = crm.scoutingOverview;
  const scaling = crm.scalingOverview;
  const recommendations = (scouting?.recommendations ?? []) as Recommendation[];

  if (!crm.isAuthenticated) {
    return (
      <ScreenContainer className="px-5" containerClassName="bg-background">
        <View style={styles.emptyState}>
          <MaterialIcons name="travel-explore" color={CRM_COLORS.lavender} size={42} />
          <Text style={styles.emptyTitle}>Scouting needs your workspace</Text>
          <Text style={styles.emptyBody}>Sign in to receive connector, client-health, and scale-readiness recommendations based on your own CRM data.</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={crm.startSync} activeOpacity={0.78}><Text style={styles.primaryButtonText}>Sign in to continue</Text></TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <FlatList
        data={recommendations}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View><Text style={styles.eyebrow}>AGENCY GROWTH WORKSPACE</Text><Text style={styles.title}>Scout & scale</Text></View>
              <TouchableOpacity style={styles.roundButton} onPress={() => router.back()} activeOpacity={0.75}><MaterialIcons name="close" size={20} color={CRM_COLORS.ink} /></TouchableOpacity>
            </View>
            <View style={styles.heroCard}>
              <View style={styles.heroIcon}><MaterialIcons name="auto-awesome" size={20} color="#5F55D1" /></View>
              <View style={styles.heroBody}><Text style={styles.heroTitle}>Recommendations with boundaries</Text><Text style={styles.heroText}>{scouting?.boundaries.note ?? "Recommendations are only prepared after you sign in."}</Text></View>
            </View>
            <View style={styles.metricRow}>
              <Metric label="Clients" value={String(scouting?.clientContext.trackedClients ?? 0)} icon="groups" tone="#0D8477" />
              <Metric label="Active deals" value={String(scouting?.clientContext.activeDeals ?? 0)} icon="account-tree" tone="#5F55D1" />
              <Metric label="At risk" value={String(scouting?.clientContext.atRiskContacts ?? 0)} icon="priority-high" tone="#C14F45" />
            </View>
            <SectionTitle title="Recommended connections" action="Authorize first" />
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.recommendationCard}>
            <View style={styles.cardTop}><View style={styles.categoryBadge}><Text style={styles.categoryText}>{item.category}</Text></View><StatusPill label={item.ready ? "Ready" : "Setup needed"} tone={item.ready ? "success" : "gold"} /></View>
            <Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardDetail}>{item.detail}</Text>
            <View style={styles.connectorRow}><MaterialIcons name="hub" size={16} color={CRM_COLORS.teal} /><Text style={styles.connectorText}>{item.connectorName} · {item.status.replace(/_/g, " ")}</Text></View>
            <Text style={styles.recommendationText}>{item.recommendation}</Text><Text style={styles.boundaryText}>{item.activationBoundary}</Text>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            <SectionTitle title="Scale-readiness" />
            <View style={styles.scaleCard}>
              <Text style={styles.scaleTitle}>{scaling?.overview.trackedClients ?? 0} tracked clients · {scaling?.overview.teamMembers ?? 0} team members</Text>
              <Text style={styles.scaleText}>{scaling?.overview.overdueTasks ?? 0} overdue task{(scaling?.overview.overdueTasks ?? 0) === 1 ? "" : "s"} · {scaling?.overview.activeDeals ?? 0} active deals</Text>
              <Text style={styles.scaleNote}>Use the playbook below to grow delivery without quietly adding unreviewed work.</Text>
            </View>
            <FlatList data={scaling?.readiness ?? []} scrollEnabled={false} keyExtractor={(item) => item.key} renderItem={({ item }) => <View style={styles.readinessRow}><View style={[styles.readinessDot, { backgroundColor: item.status === "attention" ? CRM_COLORS.coral : item.status === "on_track" ? CRM_COLORS.success : CRM_COLORS.gold }]} /><View style={styles.readinessBody}><Text style={styles.readinessTitle}>{item.title}</Text><Text style={styles.readinessDetail}>{item.detail}</Text></View></View>} />
          </View>
        }
        ListEmptyComponent={crm.isScoutingLoading ? <Text style={styles.loadingText}>Preparing workspace recommendations…</Text> : <Text style={styles.loadingText}>No connector recommendations are available yet.</Text>}
      />
    </ScreenContainer>
  );
}

function Metric({ label, value, icon, tone }: { label: string; value: string; icon: keyof typeof MaterialIcons.glyphMap; tone: string }) {
  return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: `${tone}18` }]}><MaterialIcons name={icon} size={17} color={tone} /></View><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: 108, paddingTop: 8 }, header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 17 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1.05 }, title: { color: CRM_COLORS.ink, fontSize: 29, fontWeight: "900", letterSpacing: -0.9, marginTop: 4 }, roundButton: { alignItems: "center", backgroundColor: "#F0F1F4", borderRadius: 16, height: 40, justifyContent: "center", width: 40 }, heroCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 18, flexDirection: "row", gap: 11, padding: 14 }, heroIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 34, justifyContent: "center", width: 34 }, heroBody: { flex: 1 }, heroTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, heroText: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 16, marginTop: 3 }, metricRow: { flexDirection: "row", gap: 9, marginBottom: 21, marginTop: 13 }, metric: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, flex: 1, minHeight: 103, padding: 10 }, metricIcon: { alignItems: "center", borderRadius: 10, height: 27, justifyContent: "center", width: 27 }, metricValue: { color: CRM_COLORS.ink, fontSize: 21, fontWeight: "900", marginTop: 8 }, metricLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800", marginTop: 2 }, recommendationCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 18, borderWidth: 1, marginBottom: 10, padding: 14 }, cardTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, categoryBadge: { backgroundColor: CRM_COLORS.tealSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }, categoryText: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900" }, cardTitle: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "900", marginTop: 11 }, cardDetail: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 18, marginTop: 5 }, connectorRow: { alignItems: "center", flexDirection: "row", gap: 6, marginTop: 11 }, connectorText: { color: CRM_COLORS.teal, flex: 1, fontSize: 11, fontWeight: "800" }, recommendationText: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "800", lineHeight: 16, marginTop: 10 }, boundaryText: { color: CRM_COLORS.muted, fontSize: 10, lineHeight: 14, marginTop: 6 }, footer: { marginTop: 14 }, scaleCard: { backgroundColor: "#172230", borderRadius: 18, marginTop: 10, padding: 15 }, scaleTitle: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" }, scaleText: { color: "#CED6DF", fontSize: 11, fontWeight: "800", marginTop: 5 }, scaleNote: { color: "#AAB7C5", fontSize: 11, lineHeight: 16, marginTop: 10 }, readinessRow: { alignItems: "flex-start", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flexDirection: "row", gap: 10, marginTop: 9, padding: 12 }, readinessDot: { borderRadius: 7, height: 10, marginTop: 4, width: 10 }, readinessBody: { flex: 1 }, readinessTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, readinessDetail: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 16, marginTop: 3 }, loadingText: { color: CRM_COLORS.muted, fontSize: 12, paddingVertical: 20, textAlign: "center" }, emptyState: { alignItems: "center", flex: 1, justifyContent: "center", paddingHorizontal: 26 }, emptyTitle: { color: CRM_COLORS.ink, fontSize: 20, fontWeight: "900", marginTop: 14, textAlign: "center" }, emptyBody: { color: CRM_COLORS.muted, fontSize: 13, lineHeight: 20, marginTop: 8, textAlign: "center" }, primaryButton: { backgroundColor: CRM_COLORS.lavender, borderRadius: 14, marginTop: 19, paddingHorizontal: 16, paddingVertical: 12 }, primaryButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
});
```


==================================================
FILE: /app/(tabs)/social.tsx
FILENAME: social.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /app/(tabs)/tasks.tsx
FILENAME: tasks.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { Avatar, CRM_COLORS, EmptyState, SectionTitle, StatusPill } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { completeTask as completeLocalTask, getContact, type Task, useCRMState } from "@/lib/crm-store";
import { ScreenContainer } from "@/components/screen-container";

const taskTone: Record<Task["status"], "coral" | "gold" | "teal" | "success"> = { overdue: "coral", today: "gold", upcoming: "teal", complete: "success" };
export default function TasksScreen() {
  const local = useCRMState(); const crm = usePersistentCRM(); const synced = crm.isAuthenticated && Boolean(crm.workspace); const tasks = synced ? crm.workspace!.tasks : local.tasks;
  const [filter, setFilter] = useState<"Open" | "Completed">("Open");
  const shownTasks = useMemo(() => tasks.filter((task) => filter === "Completed" ? task.status === "complete" : task.status !== "complete"), [tasks, filter]);
  async function complete(id: number | string) { if (synced) await crm.completeTask.mutateAsync({ id: Number(id) }); else completeLocalTask(String(id)); }
  return <ScreenContainer className="px-5" containerClassName="bg-background"><View style={styles.header}><View><Text style={styles.eyebrow}>FOCUS QUEUE</Text><Text style={styles.title}>Tasks</Text></View><View style={styles.headerIcon}><MaterialIcons name="add-task" color={CRM_COLORS.ink} size={21} /></View></View>{!crm.isAuthenticated ? <TouchableOpacity style={styles.syncBanner} activeOpacity={0.78} onPress={crm.startSync}><MaterialIcons name="cloud-sync" color="#5F55D1" size={18} /><Text style={styles.syncText}>Sign in to save task completions</Text><MaterialIcons name="chevron-right" color="#5F55D1" size={20} /></TouchableOpacity> : null}<View style={styles.segmented}>{(["Open", "Completed"] as const).map((item) => <TouchableOpacity activeOpacity={0.75} key={item} onPress={() => setFilter(item)} style={[styles.segment, filter === item && styles.segmentActive]}><Text style={[styles.segmentText, filter === item && styles.segmentTextActive]}>{item}</Text></TouchableOpacity>)}</View><SectionTitle title={filter === "Open" ? "Work that moves deals" : "Completed tasks"} /><FlatList data={shownTasks} keyExtractor={(item) => String(item.id)} showsVerticalScrollIndicator={false} contentContainerStyle={styles.taskList} ListEmptyComponent={<EmptyState label="No tasks in this view." />} renderItem={({ item }) => { const contact = synced ? crm.workspace!.contacts.find((record) => record.id === item.contactId) : getContact(String(item.contactId)); return <View style={styles.taskCard}><View style={styles.taskTop}><StatusPill label={item.status === "complete" ? "Complete" : item.dueLabel} tone={taskTone[item.status as Task["status"]]} />{item.status !== "complete" ? <TouchableOpacity activeOpacity={0.72} onPress={() => complete(item.id)} style={styles.completeIcon}><MaterialIcons name="check" color={CRM_COLORS.teal} size={18} /></TouchableOpacity> : <MaterialIcons name="check-circle" color={CRM_COLORS.success} size={21} />}</View><Text style={styles.taskTitle}>{item.title}</Text><View style={styles.taskFooter}><View style={styles.contactRow}><Avatar initials={contact?.initials ?? "?"} size={25} /><Text style={styles.contactName}>{contact?.name ?? "Unknown contact"}</Text></View><Text style={styles.owner}>{item.owner}</Text></View></View>; }} />{filter === "Open" && shownTasks.length > 0 ? <View style={styles.footerHint}><MaterialIcons name="history" color="#5F55D1" size={17} /><Text style={styles.footerHintText}>Completion is preserved in your activity timeline.</Text></View> : null}</ScreenContainer>;
}
const styles = StyleSheet.create({ header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 16, paddingTop: 6 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.15 }, title: { color: CRM_COLORS.ink, fontSize: 30, fontWeight: "800", letterSpacing: -0.8, marginTop: 3 }, headerIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 44, justifyContent: "center", width: 44 }, syncBanner: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 14, flexDirection: "row", gap: 8, marginBottom: 14, padding: 11 }, syncText: { color: "#5F55D1", flex: 1, fontSize: 12, fontWeight: "800" }, segmented: { backgroundColor: "#ECECE9", borderRadius: 13, flexDirection: "row", marginBottom: 20, padding: 4 }, segment: { alignItems: "center", borderRadius: 10, flex: 1, paddingVertical: 8 }, segmentActive: { backgroundColor: "#FFFFFF" }, segmentText: { color: CRM_COLORS.muted, fontSize: 13, fontWeight: "800" }, segmentTextActive: { color: CRM_COLORS.ink }, taskList: { gap: 11, paddingBottom: 13 }, taskCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 18, borderWidth: 1, padding: 15 }, taskTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, completeIcon: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 13, height: 27, justifyContent: "center", width: 27 }, taskTitle: { color: CRM_COLORS.ink, fontSize: 16, fontWeight: "800", lineHeight: 22, marginTop: 12 }, taskFooter: { alignItems: "center", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 14, paddingTop: 11 }, contactRow: { alignItems: "center", flexDirection: "row", gap: 7 }, contactName: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "700" }, owner: { color: CRM_COLORS.muted, fontSize: 12, fontWeight: "700" }, footerHint: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 15, flexDirection: "row", gap: 9, marginBottom: 90, marginTop: 13, padding: 13 }, footerHintText: { color: "#5F55D1", flex: 1, fontSize: 12, lineHeight: 17 }, });
```


==================================================
FILE: /app/(tabs)/team.tsx
FILENAME: team.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

const assignableRoles = ["viewer", "member", "admin"] as const;
type AssignableRole = (typeof assignableRoles)[number];

export default function TeamScreen() {
  const crm = usePersistentCRM();
  const organization = crm.organization;
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AssignableRole>("member");
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const canInvite = organization?.membership.role === "owner" || organization?.membership.role === "admin";
  const isOwner = organization?.membership.role === "owner";

  async function invite() {
    setFeedback(null);
    setInviteLink(null);
    try {
      const result = await crm.inviteMember.mutateAsync({ email: email.trim(), role });
      setEmail("");
      setInviteLink(result.invitationPath);
      setFeedback(`Invitation created. It expires ${new Date(result.expiresAt).toLocaleDateString()}.`);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "The invitation could not be created.");
    }
  }

  if (!crm.isAuthenticated) return <ScreenContainer className="p-5"><View style={styles.empty}><MaterialIcons name="lock" color={CRM_COLORS.lavender} size={28} /><Text style={styles.emptyTitle}>Sign in to manage your team</Text><TouchableOpacity onPress={crm.startSync} style={styles.primary}><Text style={styles.primaryText}>Sign in</Text></TouchableOpacity></View></ScreenContainer>;

  return <ScreenContainer className="px-5"><FlatList data={organization?.members ?? []} keyExtractor={(member) => String(member.id)} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content} ListHeaderComponent={<><View style={styles.header}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><View style={styles.headerCopy}><Text style={styles.eyebrow}>WORKSPACE ACCESS</Text><Text style={styles.title}>Team</Text></View></View><View style={styles.orgCard}><View style={styles.orgIcon}><MaterialIcons name="business" color="#0D8477" size={20} /></View><View style={{ flex: 1 }}><Text style={styles.orgName}>{organization?.organization.name ?? "Workspace"}</Text><Text style={styles.orgDetail}>Your role: {organization?.membership.role ?? "member"}</Text></View><StatusPill label={`${organization?.members.length ?? 0} member${(organization?.members.length ?? 0) === 1 ? "" : "s"}`} tone="teal" /></View>{canInvite ? <View style={styles.inviteCard}><Text style={styles.inviteTitle}>Invite a collaborator</Text><Text style={styles.inviteBody}>They must sign in with this email to accept. Choose only the access required for their work.</Text><TextInput value={email} onChangeText={setEmail} placeholder="colleague@agency.com" placeholderTextColor={CRM_COLORS.muted} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" style={styles.input} /><View style={styles.roleRow}>{assignableRoles.map((item) => <TouchableOpacity key={item} onPress={() => setRole(item)} style={[styles.roleChoice, role === item && styles.roleActive]}><Text style={[styles.roleText, role === item && styles.roleTextActive]}>{item}</Text></TouchableOpacity>)}</View><TouchableOpacity onPress={invite} disabled={!email.trim() || crm.inviteMember.isPending} style={[styles.primary, !email.trim() && styles.disabled]}>{crm.inviteMember.isPending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>Create invitation</Text>}</TouchableOpacity>{feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}{inviteLink ? <View style={styles.linkCard}><Text style={styles.linkLabel}>Share this acceptance path with the invited email address</Text><Text selectable style={styles.linkText}>{inviteLink}</Text></View> : null}</View> : <View style={styles.accessCard}><MaterialIcons name="visibility" color="#5F55D1" size={18} /><Text style={styles.accessText}>Your role can view workspace members. Only owners and administrators can issue invitations.</Text></View>}<Text style={styles.sectionLabel}>WORKSPACE MEMBERS</Text></>} renderItem={({ item }) => <View style={styles.memberCard}><View style={styles.avatar}><Text style={styles.avatarText}>{(item.name ?? item.email ?? "?").slice(0, 2).toUpperCase()}</Text></View><View style={styles.memberCopy}><Text style={styles.memberName}>{item.name ?? "Workspace member"}</Text><Text style={styles.memberEmail}>{item.email ?? "Email pending"}</Text><StatusPill label={item.role} tone={item.role === "owner" ? "gold" : item.role === "admin" ? "lavender" : "neutral"} /></View>{isOwner && item.role !== "owner" ? <View style={styles.memberRoles}>{assignableRoles.map((candidate) => <TouchableOpacity key={candidate} disabled={item.role === candidate || crm.updateMemberRole.isPending} onPress={() => crm.updateMemberRole.mutate({ memberId: item.id, role: candidate })} style={[styles.miniRole, item.role === candidate && styles.miniRoleActive]}><Text style={[styles.miniRoleText, item.role === candidate && styles.miniRoleTextActive]}>{candidate.slice(0, 1).toUpperCase()}</Text></TouchableOpacity>)}</View> : null}</View>} ListFooterComponent={organization?.invitations.length ? <View style={styles.pending}><Text style={styles.sectionLabel}>PENDING INVITATIONS</Text>{organization.invitations.map((invite) => <View key={invite.id} style={styles.pendingRow}><View><Text style={styles.pendingEmail}>{invite.email}</Text><Text style={styles.pendingDetail}>{invite.role} · {invite.status}</Text></View><StatusPill label={invite.status} tone={invite.status === "pending" ? "gold" : "neutral"} /></View>)}</View> : null} /></ScreenContainer>;
}

const styles = StyleSheet.create({ content: { paddingBottom: 108, paddingTop: 7 }, header: { alignItems: "center", flexDirection: "row", marginBottom: 18 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 40, justifyContent: "center", width: 40 }, headerCopy: { marginLeft: 12 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900", letterSpacing: 1.1 }, title: { color: CRM_COLORS.ink, fontSize: 27, fontWeight: "900", letterSpacing: -0.6, marginTop: 2 }, orgCard: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 17, flexDirection: "row", padding: 13 }, orgIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 13, height: 38, justifyContent: "center", marginRight: 10, width: 38 }, orgName: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, orgDetail: { color: "#247D73", fontSize: 11, marginTop: 3 }, inviteCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, marginTop: 15, padding: 14 }, inviteTitle: { color: CRM_COLORS.ink, fontSize: 15, fontWeight: "900" }, inviteBody: { color: CRM_COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 4 }, input: { borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 13, height: 45, marginTop: 12, paddingHorizontal: 11 }, roleRow: { flexDirection: "row", gap: 7, marginVertical: 11 }, roleChoice: { alignItems: "center", backgroundColor: "#F4F4F6", borderRadius: 10, flex: 1, paddingVertical: 9 }, roleActive: { backgroundColor: CRM_COLORS.ink }, roleText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "900", textTransform: "capitalize" }, roleTextActive: { color: "#FFFFFF" }, primary: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 13, justifyContent: "center", minHeight: 45, paddingHorizontal: 13 }, primaryText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" }, disabled: { opacity: 0.45 }, feedback: { color: "#287453", fontSize: 12, lineHeight: 17, marginTop: 10 }, linkCard: { backgroundColor: CRM_COLORS.goldSoft, borderRadius: 12, marginTop: 10, padding: 11 }, linkLabel: { color: "#805B0C", fontSize: 10, fontWeight: "800", lineHeight: 14 }, linkText: { color: CRM_COLORS.ink, fontFamily: "monospace", fontSize: 11, marginTop: 6 }, accessCard: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 14, flexDirection: "row", gap: 8, marginTop: 15, padding: 12 }, accessText: { color: "#5F55D1", flex: 1, fontSize: 12, lineHeight: 17 }, sectionLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 1, marginBottom: 9, marginTop: 20 }, memberCard: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, flexDirection: "row", marginBottom: 8, padding: 12 }, avatar: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 18, height: 36, justifyContent: "center", width: 36 }, avatarText: { color: "#5F55D1", fontSize: 11, fontWeight: "900" }, memberCopy: { flex: 1, marginLeft: 10 }, memberName: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, memberEmail: { color: CRM_COLORS.muted, fontSize: 10, marginBottom: 5, marginTop: 2 }, memberRoles: { flexDirection: "row", gap: 4 }, miniRole: { alignItems: "center", backgroundColor: "#EFF0F3", borderRadius: 8, height: 25, justifyContent: "center", width: 25 }, miniRoleActive: { backgroundColor: CRM_COLORS.ink }, miniRoleText: { color: CRM_COLORS.slate, fontSize: 10, fontWeight: "900" }, miniRoleTextActive: { color: "#FFFFFF" }, pending: { marginTop: 2 }, pendingRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 14, borderWidth: 1, flexDirection: "row", justifyContent: "space-between", marginBottom: 7, padding: 11 }, pendingEmail: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, pendingDetail: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 3 }, empty: { alignItems: "center", flex: 1, justifyContent: "center" }, emptyTitle: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900", marginVertical: 12 },
});
```


==================================================
FILE: /app/_layout.tsx
FILENAME: _layout.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import "@/global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import { Platform } from "react-native";
import "@/lib/_core/nativewind-pressable";
import { ThemeProvider } from "@/lib/theme-provider";
import {
  SafeAreaFrameContext,
  SafeAreaInsetsContext,
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import type { EdgeInsets, Metrics, Rect } from "react-native-safe-area-context";

import { trpc, createTRPCClient } from "@/lib/trpc";
import { initManusRuntime, subscribeSafeAreaInsets } from "@/lib/_core/manus-runtime";

const DEFAULT_WEB_INSETS: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const DEFAULT_WEB_FRAME: Rect = { x: 0, y: 0, width: 0, height: 0 };

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const initialInsets = initialWindowMetrics?.insets ?? DEFAULT_WEB_INSETS;
  const initialFrame = initialWindowMetrics?.frame ?? DEFAULT_WEB_FRAME;

  const [insets, setInsets] = useState<EdgeInsets>(initialInsets);
  const [frame, setFrame] = useState<Rect>(initialFrame);

  // Initialize Manus runtime for cookie injection from parent container
  useEffect(() => {
    initManusRuntime();
  }, []);

  const handleSafeAreaUpdate = useCallback((metrics: Metrics) => {
    setInsets(metrics.insets);
    setFrame(metrics.frame);
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const unsubscribe = subscribeSafeAreaInsets(handleSafeAreaUpdate);
    return () => unsubscribe();
  }, [handleSafeAreaUpdate]);

  // Create clients once and reuse them
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Disable automatic refetching on window focus for mobile
            refetchOnWindowFocus: false,
            // Retry failed requests once
            retry: 1,
          },
        },
      }),
  );
  const [trpcClient] = useState(() => createTRPCClient());

  // Ensure minimum 8px padding for top and bottom on mobile
  const providerInitialMetrics = useMemo(() => {
    const metrics = initialWindowMetrics ?? { insets: initialInsets, frame: initialFrame };
    return {
      ...metrics,
      insets: {
        ...metrics.insets,
        top: Math.max(metrics.insets.top, 16),
        bottom: Math.max(metrics.insets.bottom, 12),
      },
    };
  }, [initialInsets, initialFrame]);

  const content = (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          {/* Default to hiding native headers so raw route segments don't appear (e.g. "(tabs)", "products/[id]"). */}
          {/* If a screen needs the native header, explicitly enable it and set a human title via Stack.Screen options. */}
          {/* in order for ios apps tab switching to work properly, use presentation: "fullScreenModal" for login page, whenever you decide to use presentation: "modal*/}
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="oauth/callback" />
          </Stack>
          <StatusBar style="auto" />
        </QueryClientProvider>
      </trpc.Provider>
    </GestureHandlerRootView>
  );

  const shouldOverrideSafeArea = Platform.OS === "web";

  if (shouldOverrideSafeArea) {
    return (
      <ThemeProvider>
        <SafeAreaProvider initialMetrics={providerInitialMetrics}>
          <SafeAreaFrameContext.Provider value={frame}>
            <SafeAreaInsetsContext.Provider value={insets}>
              {content}
            </SafeAreaInsetsContext.Provider>
          </SafeAreaFrameContext.Provider>
        </SafeAreaProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <SafeAreaProvider initialMetrics={providerInitialMetrics}>{content}</SafeAreaProvider>
    </ThemeProvider>
  );
}
```


==================================================
FILE: /app/assistant/index.tsx
FILENAME: index.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { router } from "expo-router";
import * as Speech from "expo-speech";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActionButton, CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

type ActionPolicy = "automatic" | "approval" | "excluded";

type AssistantProposal = {
  title: string;
  summary: string;
  trigger: { type: string; label: string };
  conditions: { field: string; operator: string; value?: string }[];
  actions: { type: string; label: string; policy?: ActionPolicy; requiresApproval: boolean }[];
  requiredConnectors: { key: string; label: string; reason: string; status: "not_required" | "needs_connection" | "ready"; connectionMode?: string; guidance?: string }[];
  riskNotes: string[];
  contentDraft?: { title: string; body: string; channels: string[] };
};

type ProposalRow = {
  id: number;
  status: "pending" | "approved" | "rejected" | "draft_created";
  draftRuleId?: number | null;
  createdAt: Date | string;
  proposal: AssistantProposal | null;
};

async function readVoiceBase64(uri: string) {
  if (Platform.OS === "web") {
    const response = await fetch(uri);
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("The browser could not prepare the voice recording."));
      reader.onloadend = () => resolve(String(reader.result).split(",").pop() ?? "");
      reader.readAsDataURL(blob);
    });
  }
  const FileSystem = await import("expo-file-system/legacy");
  return FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
}

function humanize(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function proposalTone(status: ProposalRow["status"]): "lavender" | "success" | "coral" | "neutral" {
  if (status === "pending") return "lavender";
  if (status === "approved" || status === "draft_created") return "success";
  if (status === "rejected") return "coral";
  return "neutral";
}

export default function AssistantScreen() {
  const crm = usePersistentCRM();
  const insets = useSafeAreaInsets();
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);
  const isPressingMicRef = useRef(false);
  const isRecordingRef = useRef(false);
  const [prompt, setPrompt] = useState("");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [actionPolicies, setActionPolicies] = useState<Record<number, ActionPolicy[]>>({});

  const proposals = (crm.assistantProposals ?? []) as ProposalRow[];
  const isRecording = recorderState.isRecording || isRecordingRef.current;
  const isVoiceBusy = isTranscribing || crm.transcribeAssistantVoice.isPending;
  const composerBottom = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 12);
  const canManageConnectors = crm.organization?.membership.role === "owner" || crm.organization?.membership.role === "admin";
  const liveConnectorByKey = new Map<string, { status: string; isEnabled: boolean }>((crm.connectors?.connectors ?? []).map((connector) => [connector.id, { status: connector.status, isEnabled: connector.isEnabled }]));

  const submit = useCallback(async () => {
    const request = prompt.trim() || transcript.trim();
    if (request.length < 4) {
      setError("Type a request or hold the microphone to speak.");
      return;
    }
    setError("");
    try {
      await crm.proposeAssistantWorkflow.mutateAsync({
        prompt: request,
        transcript: transcript.trim() || undefined,
        includeContentDraft: true,
      });
      setPrompt("");
      setTranscript("");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The assistant could not prepare a reviewable proposal.");
    }
  }, [crm.proposeAssistantWorkflow, prompt, transcript]);

  const startRecording = useCallback(async () => {
    if (isPressingMicRef.current || crm.transcribeAssistantVoice.isPending) return;
    isPressingMicRef.current = true;
    setError("");
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        isPressingMicRef.current = false;
        setError("Microphone permission is needed to capture a voice request. You can still type your request.");
        return;
      }
      if (!isPressingMicRef.current) return;
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      if (!isPressingMicRef.current) return;
      await audioRecorder.prepareToRecordAsync();
      if (!isPressingMicRef.current) return;
      audioRecorder.record();
      isRecordingRef.current = true;
    } catch (nextError) {
      isPressingMicRef.current = false;
      isRecordingRef.current = false;
      setError(nextError instanceof Error ? nextError.message : "Voice recording could not start. You can still type your request.");
    }
  }, [audioRecorder, crm.transcribeAssistantVoice.isPending]);

  const stopRecording = useCallback(async () => {
    isPressingMicRef.current = false;
    if (!isRecordingRef.current) return;
    isRecordingRef.current = false;
    setIsTranscribing(true);
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      if (!uri) throw new Error("The voice recording was not available after capture.");
      const audioBase64 = await readVoiceBase64(uri);
      const mimeType = Platform.OS === "web" ? "audio/webm" : "audio/m4a";
      const result = await crm.transcribeAssistantVoice.mutateAsync({ audioBase64, mimeType, language: "en" });
      const text = result.text.trim();
      if (!text) throw new Error("We could not hear a clear request. Please try again or type your request.");
      setTranscript(text);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Voice transcription could not be completed. Please type your request instead.");
    } finally {
      setIsTranscribing(false);
    }
  }, [audioRecorder, crm.transcribeAssistantVoice]);

  const review = useCallback(async (id: number, status: "approved" | "rejected") => {
    setError("");
    try {
      await crm.reviewAssistantProposal.mutateAsync({ id, status });
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The proposal review could not be saved.");
    }
  }, [crm.reviewAssistantProposal]);

  const policyForAction = useCallback((proposalId: number, actionIndex: number, action: AssistantProposal["actions"][number]): ActionPolicy => {
    return actionPolicies[proposalId]?.[actionIndex] ?? action.policy ?? (action.requiresApproval ? "approval" : "automatic");
  }, [actionPolicies]);

  const setPolicy = useCallback((proposalId: number, actionIndex: number, action: AssistantProposal["actions"][number], policy: ActionPolicy) => {
    setActionPolicies((current) => {
      const next = [...(current[proposalId] ?? [])];
      if (!next.length) next.push(action.policy ?? (action.requiresApproval ? "approval" : "automatic"));
      while (next.length <= actionIndex) next.push("automatic");
      next[actionIndex] = policy;
      return { ...current, [proposalId]: next };
    });
  }, []);

  const createDraft = useCallback(async (id: number, proposal: AssistantProposal) => {
    setError("");
    try {
      const policies = proposal.actions.map((action, index) => policyForAction(id, index, action));
      await crm.createAssistantAutomationDraft.mutateAsync({ id, actionPolicies: policies });
      router.push("/(tabs)/automations" as never);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "The approved proposal could not be converted into a saved draft.");
    }
  }, [crm.createAssistantAutomationDraft, policyForAction]);

  const startRecommendedConnectorSetup = useCallback(async (catalogKey: string) => {
    if (!canManageConnectors) {
      setError("Only a workspace owner or administrator can start connector setup.");
      return;
    }
    setError("");
    try {
      await crm.beginConnectorSetup.mutateAsync({ catalogKey });
      router.push("/(tabs)/connectors" as never);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Connector setup could not be started.");
    }
  }, [canManageConnectors, crm.beginConnectorSetup]);

  const speakProposal = useCallback(async (proposal: AssistantProposal) => {
    const alreadySpeaking = await Speech.isSpeakingAsync();
    if (alreadySpeaking) {
      await Speech.stop();
      return;
    }
    Speech.speak(`${proposal.title}. ${proposal.summary}. Review the action settings before creating the saved draft.`, {
      language: "en-US",
      rate: 0.96,
    });
  }, []);

  if (!crm.isAuthenticated) {
    return <ScreenContainer className="p-5"><EmptyState label="Sign in to create protected AI workflow proposals." /></ScreenContainer>;
  }

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background">
      <FlatList
        data={proposals}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.list, transcript ? styles.listWithTranscript : undefined]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.messageGap} />}
        renderItem={({ item }) => {
          const proposal = item.proposal;
          if (!proposal) return null;
          const isConnectorReady = (connector: AssistantProposal["requiredConnectors"][number]) => {
            const liveConnector = liveConnectorByKey.get(connector.key);
            return connector.status === "ready" || (liveConnector?.status === "connected" && liveConnector.isEnabled);
          };
          const hasReadyConnector = proposal.requiredConnectors.some(isConnectorReady);
          const condition = proposal.conditions[0];
          return (
            <View style={styles.assistantMessage}>
              <View style={styles.messageMeta}><View style={styles.assistantAvatar}><MaterialIcons name="smart-toy" size={15} color="#FFFFFF" /></View><Text style={styles.assistantName}>Vintage Assistant</Text><Text style={styles.time}>{new Date(item.createdAt).toLocaleString()}</Text></View>
              <View style={styles.proposalBubble}>
                <View style={styles.proposalTop}><StatusPill label={humanize(item.status)} tone={proposalTone(item.status)} /></View>
                <Text style={styles.proposalTitle}>{proposal.title}</Text>
                <Text style={styles.proposalSummary}>{proposal.summary}</Text>
                <View style={styles.workflowRow}><MaterialIcons name="bolt" size={17} color={CRM_COLORS.teal} /><View style={styles.workflowCopy}><Text style={styles.workflowLabel}>Trigger</Text><Text style={styles.workflowText}>{proposal.trigger.label}</Text></View></View>
                {condition ? <View style={styles.workflowRow}><MaterialIcons name="tune" size={17} color={CRM_COLORS.lavender} /><View style={styles.workflowCopy}><Text style={styles.workflowLabel}>Condition</Text><Text style={styles.workflowText}>{condition.field} {humanize(condition.operator)} {condition.value ?? ""}</Text></View></View> : null}
                <View style={styles.policyIntro}><MaterialIcons name="tune" size={15} color="#5F55D1" /><Text style={styles.policyIntroText}>Choose how each included action should run.</Text></View>
                <View style={styles.actionList}>{proposal.actions.map((action, actionIndex) => {
                  const policy = policyForAction(item.id, actionIndex, action);
                  return <View key={`${item.id}-${actionIndex}`} style={styles.actionItem}>
                    <Text style={styles.actionTitle}>{action.label || humanize(action.type)}</Text>
                    <View style={styles.policyRow}>{(["automatic", "approval", "excluded"] as const).map((option) => <TouchableOpacity key={option} onPress={() => setPolicy(item.id, actionIndex, action, option)} activeOpacity={0.72} style={[styles.policyChip, policy === option && styles.policyChipActive, option === "approval" && policy === option && styles.policyApproval, option === "excluded" && policy === option && styles.policyExcluded]}><Text style={[styles.policyText, policy === option && styles.policyTextActive]}>{option === "automatic" ? "Automatic" : option === "approval" ? "Ask first" : "Leave out"}</Text></TouchableOpacity>)}</View>
                    {policy === "approval" ? <Text style={styles.policyHint}>This action will pause for your review.</Text> : null}
                    {policy === "automatic" && (action.type === "send_follow_up" || action.type === "call_webhook") ? <Text style={hasReadyConnector ? styles.policyReady : styles.policyWarning}>{hasReadyConnector ? "A verified connector is ready. This action can run automatically once the workflow is activated." : "Set up the recommended connector before this action can run."}</Text> : null}
                  </View>;
                })}</View>
                <View style={styles.connectorBox}>
                  <Text style={styles.connectorLabel}>RECOMMENDED CONNECTORS</Text>
                  {proposal.requiredConnectors.length ? proposal.requiredConnectors.map((connector) => {
                    const ready = isConnectorReady(connector);
                    return <View key={`${item.id}-${connector.key}`} style={styles.recommendedConnectorRow}>
                      <MaterialIcons name={ready ? "verified" : "extension"} size={18} color={ready ? "#287453" : "#5F55D1"} />
                      <View style={styles.recommendedConnectorCopy}><Text style={styles.recommendedConnectorName}>{connector.label}</Text><Text style={styles.recommendedConnectorReason}>{connector.reason}</Text><Text style={[styles.recommendedConnectorState, ready ? styles.recommendedConnectorReady : undefined]}>{ready ? "Ready for approved workflow use" : connector.guidance ?? "Set up this connector before the workflow can use it."}</Text></View>
                      {ready ? <View style={styles.readyBadge}><Text style={styles.readyBadgeText}>Ready</Text></View> : <TouchableOpacity onPress={() => { void startRecommendedConnectorSetup(connector.key); }} activeOpacity={0.74} style={styles.connectorSetupButton}><Text style={styles.connectorSetupButtonText}>Set up</Text></TouchableOpacity>}
                    </View>;
                  }) : <Text style={styles.connectorText}>No additional connector is needed for this workflow.</Text>}
                </View>
                {proposal.contentDraft ? <View style={styles.draftBox}><Text style={styles.draftLabel}>CONTENT DRAFT · EDIT BEFORE USE</Text><Text style={styles.draftTitle}>{proposal.contentDraft.title}</Text><Text style={styles.draftBody}>{proposal.contentDraft.body}</Text></View> : null}
                <Text style={styles.riskText}>{proposal.riskNotes[0] ?? "Your selected setting is saved with each action. Live providers still need authorization."}</Text>
                <View style={styles.proposalActions}>
                  {item.status === "pending" ? <><ActionButton label="Approve proposal" icon="verified-user" variant="secondary" onPress={() => review(item.id, "approved")} disabled={crm.reviewAssistantProposal.isPending} /><ActionButton label="Reject" icon="close" variant="quiet" onPress={() => review(item.id, "rejected")} disabled={crm.reviewAssistantProposal.isPending} /></> : null}
                  {item.status === "approved" ? <ActionButton label="Create saved draft" icon="save" variant="secondary" onPress={() => createDraft(item.id, proposal)} disabled={crm.createAssistantAutomationDraft.isPending} /> : null}
                  {item.status === "draft_created" ? <ActionButton label="Review saved draft" icon="account-tree" variant="secondary" onPress={() => router.push("/(tabs)/automations" as never)} /> : null}
                  <ActionButton label="Read aloud" icon="volume-up" variant="quiet" onPress={() => speakProposal(proposal)} />
                </View>
              </View>
            </View>
          );
        }}
        ListHeaderComponent={<View style={styles.headerBlock}>
          <View style={styles.navRow}><TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.72}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><StatusPill label="Drafts need review" tone="lavender" /></View>
          <Text style={styles.eyebrow}>AI AUTOMATION ASSISTANT</Text>
          <Text style={styles.title}>How can I help?</Text>
          <View style={styles.welcomeMessage}><View style={styles.assistantAvatar}><MaterialIcons name="smart-toy" size={15} color="#FFFFFF" /></View><View style={styles.welcomeBubble}><Text style={styles.welcomeText}>Ask me to plan a workflow, prepare content, or connect a business process. I will return a proposal for you to review.</Text></View></View>
        </View>}
        ListEmptyComponent={!crm.isAssistantProposalsLoading ? <View style={styles.emptyConversation}><Text style={styles.emptyConversationText}>Your proposals will appear here as a conversation.</Text></View> : <ActivityIndicator color={CRM_COLORS.teal} style={styles.loading} />}
        ListFooterComponent={<View style={styles.footerSpace} />}
      />
      <View style={[styles.composerDock, { paddingBottom: composerBottom }]}>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {isRecording ? <Text style={styles.recordingHint}>Listening… release the microphone when you are finished.</Text> : null}
        {transcript ? <View style={styles.transcriptBubble}><View style={styles.transcriptTop}><View style={styles.transcriptHeading}><MaterialIcons name="keyboard-voice" size={15} color="#5F55D1" /><Text style={styles.transcriptLabel}>VOICE TRANSCRIPT</Text></View><TouchableOpacity onPress={() => setTranscript("")} activeOpacity={0.7}><Text style={styles.clear}>Clear</Text></TouchableOpacity></View><TextInput value={transcript} onChangeText={setTranscript} multiline style={styles.transcriptInput} textAlignVertical="top" /></View> : null}
        <View style={styles.composerRow}>
          <Pressable
            onPressIn={startRecording}
            onPressOut={stopRecording}
            disabled={isVoiceBusy}
            accessibilityLabel={isRecording ? "Release to stop recording" : "Hold to record a voice request"}
            style={({ pressed }) => [styles.micButton, isRecording && styles.micRecording, pressed && styles.pressed, isVoiceBusy && styles.disabled]}
          >
            {isVoiceBusy ? <ActivityIndicator color={CRM_COLORS.lavender} size="small" /> : <MaterialIcons name={isRecording ? "stop" : "mic"} size={22} color={isRecording ? "#FFFFFF" : CRM_COLORS.lavender} />}
          </Pressable>
          <TextInput
            value={prompt}
            onChangeText={setPrompt}
            onSubmitEditing={() => { void submit(); }}
            placeholder="Ask the assistant…"
            placeholderTextColor="#9BA0AD"
            returnKeyType="send"
            style={[styles.composerInput, Platform.OS === "web" ? styles.webFocusReset : undefined]}
            maxLength={500}
          />
          <TouchableOpacity onPress={() => { void submit(); }} disabled={crm.proposeAssistantWorkflow.isPending} activeOpacity={0.76} accessibilityLabel="Send request" style={[styles.sendButton, crm.proposeAssistantWorkflow.isPending && styles.disabled]}>
            {crm.proposeAssistantWorkflow.isPending ? <ActivityIndicator color="#FFFFFF" size="small" /> : <MaterialIcons name="send" color="#FFFFFF" size={20} />}
          </TouchableOpacity>
        </View>
        <Text style={styles.safetyText}>Voice is transcribed securely. Proposals do not send or publish anything on their own.</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 232, paddingTop: 9 },
  listWithTranscript: { paddingBottom: 324 },
  headerBlock: { gap: 12, paddingBottom: 16 },
  navRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  backButton: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, height: 38, justifyContent: "center", width: 38 },
  eyebrow: { color: CRM_COLORS.teal, fontSize: 11, fontWeight: "900", letterSpacing: 1.1, marginTop: 4 },
  title: { color: CRM_COLORS.ink, fontSize: 29, fontWeight: "900", letterSpacing: -0.8, lineHeight: 34 },
  welcomeMessage: { alignItems: "flex-start", flexDirection: "row", gap: 8, marginTop: 2 },
  assistantAvatar: { alignItems: "center", backgroundColor: CRM_COLORS.lavender, borderRadius: 14, height: 28, justifyContent: "center", width: 28 },
  welcomeBubble: { backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 16, borderTopLeftRadius: 4, flex: 1, padding: 12 },
  welcomeText: { color: "#514A9E", fontSize: 12, fontWeight: "700", lineHeight: 18 },
  messageGap: { height: 12 },
  assistantMessage: { gap: 6 },
  messageMeta: { alignItems: "center", flexDirection: "row", gap: 7 },
  assistantName: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "900" },
  time: { color: CRM_COLORS.muted, flex: 1, fontSize: 9, fontWeight: "700", textAlign: "right" },
  proposalBubble: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 19, borderTopLeftRadius: 5, borderWidth: 1, gap: 10, marginLeft: 36, padding: 14 },
  proposalTop: { alignItems: "flex-start" },
  proposalTitle: { color: CRM_COLORS.ink, fontSize: 16, fontWeight: "900", letterSpacing: -0.2 },
  proposalSummary: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 18 },
  workflowRow: { alignItems: "flex-start", flexDirection: "row", gap: 9 },
  workflowCopy: { flex: 1 },
  workflowLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.42, textTransform: "uppercase" },
  workflowText: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "700", lineHeight: 17, marginTop: 2 },
  policyIntro: { alignItems: "center", backgroundColor: "#F6F5FF", borderRadius: 11, flexDirection: "row", gap: 6, padding: 9 },
  policyIntroText: { color: "#514A9E", flex: 1, fontSize: 10, fontWeight: "800", lineHeight: 14 },
  actionList: { gap: 8 },
  actionItem: { backgroundColor: "#F8F8FC", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, gap: 8, padding: 10 },
  actionTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" },
  policyRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  policyChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 10, borderWidth: 1, paddingHorizontal: 9, paddingVertical: 7 },
  policyChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink },
  policyApproval: { backgroundColor: "#7D6BD8", borderColor: "#7D6BD8" },
  policyExcluded: { backgroundColor: "#9E5661", borderColor: "#9E5661" },
  policyText: { color: CRM_COLORS.slate, fontSize: 10, fontWeight: "900" },
  policyTextActive: { color: "#FFFFFF" },
  policyHint: { color: "#5F55D1", fontSize: 10, lineHeight: 14 },
  policyWarning: { color: "#9B6813", fontSize: 10, lineHeight: 14 },
  policyReady: { color: "#287453", fontSize: 10, lineHeight: 14 },
  connectorBox: { backgroundColor: "#F2FAF8", borderRadius: 12, gap: 8, padding: 10 },
  connectorLabel: { color: "#087C70", fontSize: 10, fontWeight: "900", letterSpacing: 0.5 },
  connectorText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "700", lineHeight: 16 },
  recommendedConnectorRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: "#CBEDE7", borderRadius: 11, borderWidth: 1, flexDirection: "row", gap: 8, padding: 9 },
  recommendedConnectorCopy: { flex: 1 },
  recommendedConnectorName: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "900" },
  recommendedConnectorReason: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 14, marginTop: 2 },
  recommendedConnectorState: { color: "#5F55D1", fontSize: 9, fontWeight: "800", lineHeight: 13, marginTop: 3 },
  recommendedConnectorReady: { color: "#287453" },
  connectorSetupButton: { backgroundColor: CRM_COLORS.ink, borderRadius: 9, paddingHorizontal: 9, paddingVertical: 7 },
  connectorSetupButtonText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  readyBadge: { backgroundColor: "#E7F7EF", borderRadius: 9, paddingHorizontal: 8, paddingVertical: 6 },
  readyBadgeText: { color: "#287453", fontSize: 9, fontWeight: "900" },
  draftBox: { backgroundColor: "#FFFDF7", borderColor: "#F3E5B2", borderRadius: 12, borderWidth: 1, gap: 4, padding: 10 },
  draftLabel: { color: "#96711B", fontSize: 9, fontWeight: "900", letterSpacing: 0.45 },
  draftTitle: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" },
  draftBody: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 16 },
  riskText: { color: "#8F4C45", fontSize: 10, fontWeight: "800", lineHeight: 15 },
  proposalActions: { alignItems: "center", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", flexWrap: "wrap", gap: 8, paddingTop: 10 },
  emptyConversation: { alignSelf: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 14, borderWidth: 1, marginTop: 4, paddingHorizontal: 13, paddingVertical: 10 },
  emptyConversationText: { color: CRM_COLORS.muted, fontSize: 11, fontWeight: "700" },
  loading: { marginTop: 20 },
  footerSpace: { height: 12 },
  composerDock: { backgroundColor: "#FFFFFF", borderTopColor: "#E8E6E0", borderTopWidth: 1, bottom: 0, left: 0, paddingHorizontal: 20, paddingTop: 8, position: "absolute", right: 0 },
  composerRow: { alignItems: "center", backgroundColor: "#F7F7FA", borderColor: "#E7E5EE", borderRadius: 23, borderWidth: 1, flexDirection: "row", minHeight: 48, paddingHorizontal: 4 },
  micButton: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 19, height: 38, justifyContent: "center", width: 38 },
  micRecording: { backgroundColor: CRM_COLORS.coral },
  composerInput: { color: CRM_COLORS.ink, flex: 1, fontSize: 14, height: 46, paddingHorizontal: 9, paddingVertical: 0 },
  webFocusReset: { outlineStyle: "none" as never },
  sendButton: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 19, height: 38, justifyContent: "center", width: 38 },
  transcriptBubble: { backgroundColor: "#F6F5FF", borderColor: "#D8D3FF", borderRadius: 14, borderWidth: 1, gap: 6, marginBottom: 7, padding: 10 },
  transcriptTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  transcriptHeading: { alignItems: "center", flexDirection: "row", gap: 5 },
  transcriptLabel: { color: "#5F55D1", fontSize: 10, fontWeight: "900", letterSpacing: 0.55 },
  clear: { color: CRM_COLORS.coral, fontSize: 11, fontWeight: "900" },
  transcriptInput: { color: CRM_COLORS.ink, fontSize: 12, lineHeight: 18, maxHeight: 78, minHeight: 38, padding: 0 },
  error: { color: CRM_COLORS.coral, fontSize: 11, fontWeight: "800", lineHeight: 15, marginBottom: 6 },
  recordingHint: { color: CRM_COLORS.coral, fontSize: 11, fontWeight: "800", lineHeight: 15, marginBottom: 6, textAlign: "center" },
  safetyText: { color: CRM_COLORS.muted, fontSize: 9, lineHeight: 13, marginTop: 5, textAlign: "center" },
  pressed: { opacity: 0.82, transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.5 },
});
```


==================================================
FILE: /app/automation/new.tsx
FILENAME: new.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

const triggers = [
  ["new_contact", "New contact"], ["deal_stage_change", "Deal stage changes"], ["task_overdue", "Task becomes overdue"],
  ["form_submission", "Form submission"], ["webhook", "Webhook received"], ["schedule", "Scheduled"],
] as const;
const actions = [["record_audit", "Record audit event"], ["create_task", "Create follow-up task"], ["move_deal", "Move a deal"], ["send_follow_up", "Draft Gmail / WhatsApp follow-up"], ["call_webhook", "Call webhook"]] as const;
const conditionOptions = [["", "No condition"], ["company", "Company contains"], ["tags", "Tags contain"], ["stage", "Stage equals"], ["email", "Email exists"]] as const;
const scheduleOptions = [["*/15 * * * *", "Every 15 min"], ["0 * * * *", "Every hour"], ["0 9 * * *", "Daily at 9 AM"]] as const;
const policyOptions = [["automatic", "Run automatically"], ["approval", "Ask for approval"], ["excluded", "Do not include"]] as const;

export default function NewAutomationRuleScreen() {
  const utils = trpc.useUtils();
  const createRule = trpc.crm.createAutomationRule.useMutation({ onSuccess: async () => { await utils.crm.automationWorkspace.invalidate(); router.replace("/(tabs)/automations"); } });
  const [name, setName] = useState(""); const [description, setDescription] = useState(""); const [triggerType, setTriggerType] = useState<(typeof triggers)[number][0]>("new_contact"); const [conditionField, setConditionField] = useState<(typeof conditionOptions)[number][0]>(""); const [conditionValue, setConditionValue] = useState(""); const [actionType, setActionType] = useState<(typeof actions)[number][0]>("create_task"); const [actionLabel, setActionLabel] = useState(""); const [scheduleCron, setScheduleCron] = useState("0 * * * *"); const [actionPolicy, setActionPolicy] = useState<(typeof policyOptions)[number][0]>("automatic"); const [error, setError] = useState("");
  const externalAction = actionType === "send_follow_up" || actionType === "call_webhook";

  async function saveRule() {
    if (name.trim().length < 2) { setError("Give this automation a clear name."); return; }
    if (actionPolicy === "excluded") { setError("Choose an action to include before saving this workflow."); return; }
    if ((actionType === "create_task" || actionType === "send_follow_up" || actionType === "call_webhook") && !actionLabel.trim()) { setError("Add a short action instruction before saving."); return; }
    setError("");
    try {
      await createRule.mutateAsync({ name: name.trim(), description: description.trim() || undefined, status: "active", triggerType, conditions: conditionField ? [{ field: conditionField, operator: conditionField === "email" ? "exists" : conditionField === "stage" ? "equals" : "contains", value: conditionField === "email" ? undefined : conditionValue.trim() }] : [], actions: [{ type: actionType, label: actionLabel.trim() || undefined, policy: actionPolicy, requiresApproval: actionPolicy === "approval" }], requiresApproval: actionPolicy === "approval", scheduleCron: triggerType === "schedule" ? scheduleCron : undefined });
    } catch (nextError) { setError(nextError instanceof Error ? nextError.message : "The automation rule could not be created."); }
  }

  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}><View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>New automation</Text><View style={styles.spacer} /></View><ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <View style={styles.intro}><MaterialIcons name="account-tree" size={22} color="#5F55D1" /><View style={styles.introCopy}><Text style={styles.introTitle}>You choose each action policy</Text><Text style={styles.introText}>Choose automatic, approval, or excluded. External actions still need an authorized connector before they can run.</Text></View></View>
    <Field label="RULE NAME" value={name} onChangeText={setName} placeholder="Example: New lead qualification" /><Field label="DESCRIPTION (OPTIONAL)" value={description} onChangeText={setDescription} placeholder="What should this workflow do?" multiline />
    <Step number="1" title="When this happens"><ChipGrid options={triggers} selected={triggerType} onSelect={setTriggerType} /></Step>
    {triggerType === "schedule" ? <Step number="2" title="Run on this cadence"><ChipGrid options={scheduleOptions} selected={scheduleCron} onSelect={setScheduleCron} /></Step> : null}
    <Step number={triggerType === "schedule" ? "3" : "2"} title="Only if"><ChipGrid options={conditionOptions} selected={conditionField} onSelect={setConditionField} />{conditionField && conditionField !== "email" ? <TextInput value={conditionValue} onChangeText={setConditionValue} placeholder={conditionField === "stage" ? "Example: Qualified" : "Value to match"} placeholderTextColor="#9AA0AE" style={styles.input} /> : null}</Step>
    <Step number={triggerType === "schedule" ? "4" : "3"} title="Then do this"><ChipGrid options={actions} selected={actionType} onSelect={setActionType} />{actionType !== "record_audit" && actionType !== "move_deal" ? <TextInput value={actionLabel} onChangeText={setActionLabel} placeholder={actionType === "create_task" ? "Example: Call this lead within one day" : "Instruction or destination label"} placeholderTextColor="#9AA0AE" style={styles.input} multiline /> : null}</Step>
    <Step number={triggerType === "schedule" ? "5" : "4"} title="Action policy"><ChipGrid options={policyOptions} selected={actionPolicy} onSelect={setActionPolicy} />{externalAction && actionPolicy === "automatic" ? <View style={styles.warning}><MaterialIcons name="warning-amber" size={17} color="#A66000" /><Text style={styles.warningText}>Automatic external work still cannot run until its provider is connected and authorized.</Text></View> : null}</Step>
    {error ? <Text style={styles.error}>{error}</Text> : null}<ActionButton label={createRule.isPending ? "Saving…" : "Activate automation"} icon="play-arrow" onPress={saveRule} disabled={createRule.isPending} />
  </ScrollView></ScreenContainer>;
}
function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) { return <View style={styles.step}><View style={styles.stepHead}><Text style={styles.stepNumber}>{number}</Text><Text style={styles.label}>{title.toUpperCase()}</Text></View>{children}</View>; }
function ChipGrid<T extends string>({ options, selected, onSelect }: { options: readonly (readonly [T, string])[]; selected: T; onSelect: (value: T) => void }) { return <View style={styles.chips}>{options.map(([value, label]) => <TouchableOpacity key={value || "none"} onPress={() => onSelect(value)} style={[styles.chip, selected === value && styles.chipActive]}><Text style={[styles.chipText, selected === value && styles.chipTextActive]}>{label}</Text></TouchableOpacity>)}</View>; }
function Field({ label, multiline, ...props }: { label: string; multiline?: boolean; value: string; onChangeText: (value: string) => void; placeholder: string }) { return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput {...props} multiline={multiline} style={[styles.input, multiline && styles.multiline]} placeholderTextColor="#9AA0AE" /></View>; }
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900" }, spacer: { width: 42 }, scroll: { gap: 16, paddingBottom: 28, paddingTop: 20 }, intro: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", gap: 11, padding: 14 }, introCopy: { flex: 1, gap: 4 }, introTitle: { color: CRM_COLORS.ink, fontSize: 14, fontWeight: "900" }, introText: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17 }, field: { gap: 7 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, multiline: { minHeight: 76, paddingTop: 12, textAlignVertical: "top" }, step: { gap: 10 }, stepHead: { alignItems: "center", flexDirection: "row", gap: 8 }, stepNumber: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 10, color: "#FFFFFF", fontSize: 11, fontWeight: "900", overflow: "hidden", paddingHorizontal: 7, paddingVertical: 4 }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, chip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 10 }, chipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, chipText: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "800" }, chipTextActive: { color: "#FFFFFF" }, warning: { backgroundColor: "#FFF7E7", borderColor: "#F3D79B", borderRadius: 13, borderWidth: 1, color: "#8B5A11", fontSize: 11, lineHeight: 16, padding: 11 }, warningText: { color: "#8B5A11", fontSize: 11, lineHeight: 16 }, approval: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, flexDirection: "row", gap: 10, padding: 13 }, approvalActive: { backgroundColor: CRM_COLORS.tealSoft, borderColor: "#BCE9E0" }, approvalIcon: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: "#BCE9E0", borderRadius: 13, borderWidth: 1, height: 35, justifyContent: "center", width: 35 }, approvalIconActive: { backgroundColor: CRM_COLORS.teal, borderColor: CRM_COLORS.teal }, approvalCopy: { flex: 1 }, approvalTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, approvalText: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 15, marginTop: 3 }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, });
```


==================================================
FILE: /app/contact/[id].tsx
FILENAME: [id].tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, EmptyState } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

function decodeTags(tags: string | string[]) { return Array.isArray(tags) ? tags : JSON.parse(tags || "[]") as string[]; }

export default function ContactEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const crm = usePersistentCRM();
  const contact = useMemo(() => crm.workspace?.contacts.find((item) => item.id === Number(id)), [crm.workspace?.contacts, id]);
  const [name, setName] = useState(""); const [role, setRole] = useState(""); const [company, setCompany] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [tags, setTags] = useState(""); const [nextAction, setNextAction] = useState(""); const [summary, setSummary] = useState(""); const [error, setError] = useState(""); const [activitySearch, setActivitySearch] = useState(""); const [selectedActivityType, setSelectedActivityType] = useState<string | null>(null);
  useEffect(() => { if (contact) { setName(contact.name); setRole(contact.role); setCompany(contact.company); setEmail(contact.email); setPhone(contact.phone ?? ""); setTags(decodeTags(contact.tags).join(", ")); setNextAction(contact.nextAction); setSummary(contact.summary); } }, [contact]);
  const activityQuery = trpc.crm.searchActivities.useQuery({ contactId: Number(id), query: activitySearch || undefined, eventTypes: selectedActivityType ? [selectedActivityType] : undefined }, { enabled: crm.isAuthenticated && Boolean(contact) });
  const activities = activityQuery.data?.activities ?? crm.workspace?.activities.filter((item) => item.contactId === Number(id)) ?? [];
  async function save() { if (!contact || !name.trim() || !role.trim() || !company.trim() || !email.trim() || !nextAction.trim() || !summary.trim()) { setError("Complete the required fields before saving."); return; } try { await crm.updateContact.mutateAsync({ id: contact.id, name: name.trim(), role: role.trim(), company: company.trim(), email: email.trim(), phone: phone.trim() || null, tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean), nextAction: nextAction.trim(), summary: summary.trim() }); router.back(); } catch { setError("Check the contact details and try again."); } }
  if (crm.isWorkspaceLoading) return <ScreenContainer className="items-center justify-center"><ActivityIndicator color={CRM_COLORS.teal} /></ScreenContainer>;
  if (!contact) return <ScreenContainer className="p-5"><EmptyState label="This contact could not be found." /></ScreenContainer>;
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}><View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>Edit contact</Text><View style={styles.spacer} /></View><ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}><Field label="FULL NAME" value={name} onChangeText={setName} /><Field label="ROLE" value={role} onChangeText={setRole} /><Field label="COMPANY" value={company} onChangeText={setCompany} /><Field label="EMAIL" value={email} onChangeText={setEmail} keyboardType="email-address" /><Field label="PHONE (OPTIONAL)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" /><Field label="TAGS (COMMA-SEPARATED)" value={tags} onChangeText={setTags} /><Field label="NEXT ACTION" value={nextAction} onChangeText={setNextAction} multiline /><Field label="ACCOUNT SUMMARY" value={summary} onChangeText={setSummary} multiline />{error ? <Text style={styles.error}>{error}</Text> : null}<ActionButton label={crm.updateContact.isPending ? "Saving…" : "Save changes"} icon="save" onPress={save} disabled={crm.updateContact.isPending} /><View style={styles.timelineHead}><Text style={styles.timelineTitle}>Activity timeline</Text><Text style={styles.audit}>Searchable history</Text></View><View style={styles.activitySearch}><MaterialIcons name="search" size={18} color={CRM_COLORS.muted} /><TextInput value={activitySearch} onChangeText={setActivitySearch} placeholder="Search interactions" placeholderTextColor="#9AA0AE" style={styles.activitySearchInput} returnKeyType="done" /></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.typeFilters}><TouchableOpacity onPress={() => setSelectedActivityType(null)} style={[styles.typeFilter, !selectedActivityType && styles.typeFilterActive]}><Text style={[styles.typeFilterText, !selectedActivityType && styles.typeFilterTextActive]}>All</Text></TouchableOpacity>{activityQuery.data?.eventTypes.map((type) => <TouchableOpacity key={type} onPress={() => setSelectedActivityType(selectedActivityType === type ? null : type)} style={[styles.typeFilter, selectedActivityType === type && styles.typeFilterActive]}><Text style={[styles.typeFilterText, selectedActivityType === type && styles.typeFilterTextActive]}>{type.replace(/_/g, " ")}</Text></TouchableOpacity>)}</ScrollView>{activities.length ? activities.map((activity) => <View key={activity.id} style={styles.activity}><View style={styles.dot} /><View style={styles.activityCopy}><Text style={styles.activityTitle}>{activity.title}</Text><Text style={styles.activityDetail}>{activity.detail}</Text><Text style={styles.activityTime}>{new Date(activity.createdAt).toLocaleString()}</Text></View></View>) : <EmptyState label={activitySearch || selectedActivityType ? "No interactions match this search." : "No activity has been recorded for this contact yet."} />}</ScrollView></ScreenContainer>;
}
function Field({ label, multiline, ...props }: { label: string; value: string; onChangeText: (value: string) => void; keyboardType?: "default" | "email-address" | "phone-pad"; multiline?: boolean }) { return <View style={styles.group}><Text style={styles.label}>{label}</Text><TextInput {...props} multiline={multiline} returnKeyType="done" autoCapitalize={props.keyboardType === "email-address" ? "none" : "sentences"} style={[styles.input, multiline && styles.multiline]} /></View>; }
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900" }, spacer: { width: 42 }, scroll: { gap: 15, paddingBottom: 26, paddingTop: 20 }, group: { gap: 7 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, multiline: { minHeight: 84, paddingTop: 12, textAlignVertical: "top" }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, timelineHead: { alignItems: "baseline", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 6, paddingTop: 18 }, timelineTitle: { color: CRM_COLORS.ink, fontSize: 17, fontWeight: "900" }, audit: { color: CRM_COLORS.muted, fontSize: 11, fontWeight: "700" }, activitySearch: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, flexDirection: "row", gap: 8, paddingHorizontal: 12 }, activitySearchInput: { color: CRM_COLORS.ink, flex: 1, fontSize: 13, height: 43 }, typeFilters: { gap: 7 }, typeFilter: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 11, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 8 }, typeFilterActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, typeFilterText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "800" }, typeFilterTextActive: { color: "#FFFFFF" }, activity: { flexDirection: "row", gap: 10 }, dot: { backgroundColor: CRM_COLORS.teal, borderRadius: 6, height: 12, marginTop: 4, width: 12 }, activityCopy: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 14, borderWidth: 1, flex: 1, padding: 12 }, activityTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, activityDetail: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17, marginTop: 3 }, activityTime: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 7 }, });
```


==================================================
FILE: /app/contact/new.tsx
FILENAME: new.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { ScreenContainer } from "@/components/screen-container";

export default function NewContactScreen() {
  const crm = usePersistentCRM();
  const [name, setName] = useState(""); const [role, setRole] = useState(""); const [company, setCompany] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState(""); const [tags, setTags] = useState(""); const [nextAction, setNextAction] = useState(""); const [summary, setSummary] = useState(""); const [error, setError] = useState("");
  async function submit() {
    if (!name.trim() || !role.trim() || !company.trim() || !email.trim() || !nextAction.trim() || !summary.trim()) { setError("Add a name, role, company, email, next action, and summary."); return; }
    try { await crm.createContact.mutateAsync({ name: name.trim(), role: role.trim(), company: company.trim(), email: email.trim(), phone: phone.trim() || null, tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean), nextAction: nextAction.trim(), summary: summary.trim() }); router.back(); } catch { setError("Check the contact details and try again."); }
  }
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}><View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>New contact</Text><View style={styles.spacer} /></View><ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}><Text style={styles.caption}>Create a relationship record. Vintage will keep the changes in its activity history.</Text><Field label="FULL NAME" value={name} onChangeText={setName} placeholder="e.g. Amara Bello" /><Field label="ROLE" value={role} onChangeText={setRole} placeholder="e.g. Managing Director" /><Field label="COMPANY" value={company} onChangeText={setCompany} placeholder="Company name" /><Field label="EMAIL" value={email} onChangeText={setEmail} placeholder="name@company.com" keyboardType="email-address" /><Field label="PHONE (OPTIONAL)" value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" /><Field label="TAGS (COMMA-SEPARATED)" value={tags} onChangeText={setTags} placeholder="Priority, Inbound" /><Field label="NEXT ACTION" value={nextAction} onChangeText={setNextAction} placeholder="What should happen next?" multiline /><Field label="ACCOUNT SUMMARY" value={summary} onChangeText={setSummary} placeholder="Context for the relationship" multiline />{error ? <Text style={styles.error}>{error}</Text> : null}<ActionButton label={crm.createContact.isPending ? "Saving…" : "Create contact"} icon="person-add" onPress={submit} disabled={crm.createContact.isPending} /></ScrollView></ScreenContainer>;
}
function Field({ label, multiline, ...props }: { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; keyboardType?: "default" | "email-address" | "phone-pad"; multiline?: boolean }) { return <View style={styles.group}><Text style={styles.label}>{label}</Text><TextInput {...props} multiline={multiline} returnKeyType="done" placeholderTextColor="#9AA0AE" autoCapitalize={props.keyboardType === "email-address" ? "none" : "sentences"} style={[styles.input, multiline && styles.multiline]} /></View>; }
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900" }, spacer: { width: 42 }, scroll: { gap: 15, paddingBottom: 26, paddingTop: 20 }, caption: { color: CRM_COLORS.muted, fontSize: 13, lineHeight: 19 }, group: { gap: 7 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, multiline: { minHeight: 84, paddingTop: 12, textAlignVertical: "top" }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, });
```


==================================================
FILE: /app/contacts/import.tsx
FILENAME: import.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /app/deal/[id].tsx
FILENAME: [id].tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { PIPELINE_STAGES, type DealStage } from "@/lib/crm-store";
import { ScreenContainer } from "@/components/screen-container";

export default function DealEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const crm = usePersistentCRM();
  const deal = useMemo(() => crm.workspace?.deals.find((item) => item.id === Number(id)), [crm.workspace?.deals, id]);
  const [name, setName] = useState(""); const [company, setCompany] = useState(""); const [value, setValue] = useState(""); const [owner, setOwner] = useState(""); const [nextAction, setNextAction] = useState(""); const [stage, setStage] = useState<DealStage>("New Lead");
  useEffect(() => { if (deal) { setName(deal.name); setCompany(deal.company); setValue(String(deal.value)); setOwner(deal.owner); setNextAction(deal.nextAction); setStage(deal.stage); } }, [deal]);
  const activities = crm.workspace?.activities.filter((item) => item.dealId === Number(id)) ?? [];
  async function save() { if (!deal) return; await crm.updateDeal.mutateAsync({ id: deal.id, name, company, value: Number(value.replace(/[^0-9]/g, "")), owner, nextAction, stage }); router.back(); }
  if (crm.isWorkspaceLoading) return <ScreenContainer className="items-center justify-center"><ActivityIndicator color={CRM_COLORS.teal} /></ScreenContainer>;
  if (!deal) return <ScreenContainer className="p-5"><EmptyState label="This deal could not be found." /></ScreenContainer>;
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
    <View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>Edit deal</Text><View style={styles.spacer} /></View>
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <Field label="DEAL NAME" value={name} onChangeText={setName} /><Field label="COMPANY" value={company} onChangeText={setCompany} /><Field label="VALUE (USD)" value={value} onChangeText={setValue} keyboardType="number-pad" /><Field label="OWNER" value={owner} onChangeText={setOwner} /><Field label="NEXT ACTION" value={nextAction} onChangeText={setNextAction} multiline />
      <Text style={styles.label}>PIPELINE STAGE</Text><View style={styles.chips}>{PIPELINE_STAGES.map((item) => <TouchableOpacity key={item} onPress={() => setStage(item)} activeOpacity={0.7}><StatusPill label={item} tone={stage === item ? "teal" : "neutral"} /></TouchableOpacity>)}</View>
      <ActionButton label={crm.updateDeal.isPending ? "Saving…" : "Save changes"} icon="save" onPress={save} disabled={crm.updateDeal.isPending} />
      <View style={styles.timelineHead}><Text style={styles.timelineTitle}>Activity timeline</Text><Text style={styles.audit}>Audit history</Text></View>
      {activities.length ? activities.map((activity) => <View key={activity.id} style={styles.activity}><View style={styles.dot} /><View style={styles.activityCopy}><Text style={styles.activityTitle}>{activity.title}</Text><Text style={styles.activityDetail}>{activity.detail}</Text><Text style={styles.activityTime}>{activity.createdAt.toLocaleString()}</Text></View></View>) : <EmptyState label="No activity has been recorded for this deal yet." />}
    </ScrollView>
  </ScreenContainer>;
}
function Field({ label, multiline, ...props }: { label: string; value: string; onChangeText: (value: string) => void; keyboardType?: "default" | "number-pad"; multiline?: boolean }) { return <View style={styles.group}><Text style={styles.label}>{label}</Text><TextInput {...props} multiline={multiline} returnKeyType="done" style={[styles.input, multiline && styles.multiline]} /></View>; }
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900" }, spacer: { width: 42 }, scroll: { gap: 15, paddingBottom: 25, paddingTop: 20 }, group: { gap: 7 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, multiline: { minHeight: 84, paddingTop: 12, textAlignVertical: "top" }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, timelineHead: { alignItems: "baseline", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 6, paddingTop: 18 }, timelineTitle: { color: CRM_COLORS.ink, fontSize: 17, fontWeight: "900" }, audit: { color: CRM_COLORS.muted, fontSize: 11, fontWeight: "700" }, activity: { flexDirection: "row", gap: 10 }, dot: { backgroundColor: CRM_COLORS.teal, borderRadius: 6, height: 12, marginTop: 4, width: 12 }, activityCopy: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 14, borderWidth: 1, flex: 1, padding: 12 }, activityTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, activityDetail: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17, marginTop: 3 }, activityTime: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 7 }, });
```


==================================================
FILE: /app/deal/new.tsx
FILENAME: new.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /app/dev/theme-lab.tsx
FILENAME: theme-lab.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { SchemeColors, type ColorScheme } from "@/constants/theme";
import { useColors } from "@/hooks/use-colors";
import { useThemeContext } from "@/lib/theme-provider";

type PaletteName = keyof typeof SchemeColors.light;

const paletteNames: PaletteName[] = Object.keys(SchemeColors.light) as PaletteName[];

function ColorSwatch({ name, value }: { name: PaletteName; value: string }) {
  return (
    <View className="flex-row items-center justify-between rounded-xl border border-border px-3 py-2">
      <View className="flex-row items-center gap-3">
        <View className="h-6 w-6 rounded-full border border-border" style={{ backgroundColor: value }} />
        <Text className="text-sm font-semibold text-foreground">{name}</Text>
      </View>
      <Text className="text-xs font-mono text-muted">{value}</Text>
    </View>
  );
}

export default function ThemeLabScreen() {
  const [pressCount, setPressCount] = useState(0);
  const [lastAction, setLastAction] = useState<string>("None yet");
  const { colorScheme, setColorScheme } = useThemeContext();
  const colors = useColors();

  const swatches = useMemo(
    () =>
      paletteNames.map((name) => ({
        name,
        value: SchemeColors[colorScheme][name],
      })),
    [colorScheme],
  );

  const tileStyles = useMemo(() => {
    const build = (scheme: ColorScheme) => ({
      background: SchemeColors[scheme].background,
      border: SchemeColors[scheme].border,
      text: SchemeColors[scheme].foreground,
      subText: SchemeColors[scheme].muted,
      activeBackground: SchemeColors[scheme].primary,
      activeText: SchemeColors[scheme].background,
    });
    return {
      light: build("light"),
      dark: build("dark"),
    };
  }, []);

  return (
    <ScreenContainer className="p-5">
      <ScrollView className="flex-1">
        <View className="gap-4 pb-8">
          <View className="flex-row gap-2">
            {(["light", "dark"] as ColorScheme[]).map((scheme) => (
              <Pressable
                key={scheme}
                style={[
                  styles.schemeToggle,
                  {
                    backgroundColor:
                      colorScheme === scheme
                        ? tileStyles[scheme].activeBackground
                        : tileStyles[scheme].background,
                    borderColor:
                      colorScheme === scheme
                        ? tileStyles[scheme].activeBackground
                        : tileStyles[scheme].border,
                  },
                ]}
                onPress={() => {
                  setColorScheme(scheme);
                  setLastAction(`Applied ${scheme} globally`);
                }}
              >
                <Text
                  style={[
                    styles.schemeToggleTitle,
                    {
                      color:
                        colorScheme === scheme
                          ? tileStyles[scheme].activeText
                          : tileStyles[scheme].text,
                    },
                  ]}
                >
                  {scheme === "light" ? "Light preview" : "Dark preview"}
                </Text>
                <Text
                  style={[
                    styles.schemeToggleSubtitle,
                    {
                      color:
                        colorScheme === scheme
                          ? tileStyles[scheme].activeText
                          : tileStyles[scheme].subText,
                    },
                  ]}
                >
                  Global theme (NativeWind + useColors)
                </Text>
              </Pressable>
            ))}
          </View>

          <ThemedView className="rounded-2xl border border-border p-4">
            <Text className="text-lg font-bold text-foreground">
              Tailwind tokens
            </Text>
            <Text className="mt-1 text-sm text-muted">
              Buttons and badges driven by global {colorScheme} palette
            </Text>

            <View className="mt-4 flex-row flex-wrap gap-2">
              <TouchableOpacity
                className="rounded-full px-4 py-2"
                style={{ backgroundColor: SchemeColors[colorScheme].primary }}
                onPress={() => {
                  setPressCount((count) => count + 1);
                  setLastAction("Pressed Primary token");
                }}
              >
                <Text className="text-sm font-semibold text-background">Primary</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-full px-4 py-2 border border-border"
                style={{ backgroundColor: SchemeColors[colorScheme].surface }}
                onPress={() => {
                  setPressCount((count) => count + 1);
                  setLastAction("Pressed Surface token");
                }}
              >
                <Text className="text-sm font-semibold text-foreground">
                  Surface
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-full px-4 py-2"
                style={{ backgroundColor: SchemeColors[colorScheme].success }}
                onPress={() => {
                  setPressCount((count) => count + 1);
                  setLastAction("Pressed Success token");
                }}
              >
                <Text className="text-sm font-semibold text-background">
                  Success
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-full px-4 py-2"
                style={{ backgroundColor: SchemeColors[colorScheme].warning }}
                onPress={() => {
                  setPressCount((count) => count + 1);
                  setLastAction("Pressed Warning token");
                }}
              >
                <Text className="text-sm font-semibold text-background">
                  Warning
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="rounded-full px-4 py-2"
                style={{ backgroundColor: SchemeColors[colorScheme].error }}
                onPress={() => {
                  setPressCount((count) => count + 1);
                  setLastAction("Pressed Error token");
                }}
              >
                <Text className="text-sm font-semibold text-background">
                  Error
                </Text>
              </TouchableOpacity>
            </View>

            <View className="mt-4 rounded-xl bg-background p-4 border border-border">
              <Text className="text-base font-semibold text-foreground">
                useColors()
              </Text>
              <Text className="mt-1 text-sm text-muted">
                Background: {colors.background} • Text: {colors.text} • Tint: {colors.tint}
              </Text>
              <Text className="text-xs text-muted">
                (Pressable uses style; Tailwind on Pressable is disabled via remap)
              </Text>
              <View className="mt-3 gap-2">
                <View className="flex-row items-center gap-2">
                  <IconSymbol name="house.fill" color={colors.tint} size={20} />
                  <Text className="text-sm text-foreground">
                    Press count: {pressCount}
                  </Text>
                </View>
                <Text className="text-sm text-muted">
                  Last action: {lastAction}
                </Text>
              </View>
            </View>
          </ThemedView>

          <ThemedView className="rounded-2xl border border-border p-4">
            <Text className="text-lg font-bold text-foreground">
              Palette values
            </Text>
            <Text className="mt-1 text-sm text-muted">
              Live values for the selected scheme
            </Text>
            <View className="mt-3 gap-2">
              {swatches.map((item) => (
                <ColorSwatch key={item.name} name={item.name} value={item.value} />
              ))}
            </View>
          </ThemedView>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  schemeToggle: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  schemeToggleTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  schemeToggleSubtitle: {
    fontSize: 12,
  },
});
```


==================================================
FILE: /app/follow-ups.tsx
FILENAME: follow-ups.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { ScreenContainer } from "@/components/screen-container";

export default function FollowUpsScreen() {
  const { contactId } = useLocalSearchParams<{ contactId?: string }>();
  const crm = usePersistentCRM();
  const contacts = crm.workspace?.contacts ?? [];
  const [selectedContactId, setSelectedContactId] = useState<number | undefined>(contactId ? Number(contactId) : undefined);
  const [channel, setChannel] = useState<"gmail" | "whatsapp">("gmail");
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("Quick follow-up from Vintage");
  const selected = contacts.find((contact) => contact.id === selectedContactId);
  const followUps = crm.workspace?.followUps ?? [];
  async function createDraft() { if (!selected || !message.trim() || (channel === "whatsapp" && !selected.phone)) return; await crm.createFollowUp.mutateAsync({ contactId: selected.id, channel, recipient: channel === "gmail" ? selected.email : selected.phone ?? "", subject: channel === "gmail" ? subject : undefined, message: message.trim() }); setMessage(""); }
  async function setStatus(id: number, status: "approved" | "rejected") { await crm.setFollowUpStatus.mutateAsync({ id, status }); }
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}><View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>Follow-up approval</Text><View style={styles.spacer} /></View><Text style={styles.note}>Drafts never send automatically. Approval is recorded, but delivery remains disabled until Gmail or WhatsApp credentials are connected.</Text><Text style={styles.label}>CONTACT</Text><View style={styles.chips}>{contacts.map((contact) => <TouchableOpacity key={contact.id} onPress={() => setSelectedContactId(contact.id)} activeOpacity={0.7}><StatusPill label={contact.name} tone={selectedContactId === contact.id ? "teal" : "neutral"} /></TouchableOpacity>)}</View><Text style={styles.label}>CHANNEL</Text><View style={styles.chips}>{(["gmail", "whatsapp"] as const).map((item) => <TouchableOpacity key={item} onPress={() => setChannel(item)} activeOpacity={0.7}><StatusPill label={item === "gmail" ? "Gmail" : "WhatsApp"} tone={channel === item ? "lavender" : "neutral"} /></TouchableOpacity>)}</View>{channel === "gmail" ? <TextInput value={subject} onChangeText={setSubject} style={styles.input} placeholder="Email subject" placeholderTextColor="#9AA0AE" returnKeyType="done" /> : null}<TextInput value={message} onChangeText={setMessage} multiline style={[styles.input, styles.message]} placeholder={selected ? `Write to ${selected.name}` : "Choose a contact first"} placeholderTextColor="#9AA0AE" textAlignVertical="top" /><ActionButton label={crm.createFollowUp.isPending ? "Adding draft…" : channel === "whatsapp" && selected && !selected.phone ? "Contact needs a phone number" : "Add draft to approval queue"} icon="send" onPress={createDraft} disabled={!selected || !message.trim() || crm.createFollowUp.isPending || (channel === "whatsapp" && !selected.phone)} /><Text style={styles.queueTitle}>Approval queue</Text><FlatList data={followUps} keyExtractor={(item) => String(item.id)} contentContainerStyle={styles.queue} ListEmptyComponent={<EmptyState label="No follow-up drafts awaiting approval." />} renderItem={({ item }) => <View style={styles.card}><View style={styles.cardTop}><StatusPill label={item.channel === "gmail" ? "Gmail" : "WhatsApp"} tone={item.channel === "gmail" ? "lavender" : "teal"} /><StatusPill label={item.status === "pending_review" ? "Awaiting approval" : item.status === "approved" ? "Approved — delivery disabled" : item.status === "delivered" ? "Delivered" : item.status === "failed" ? "Delivery failed" : "Rejected"} tone={item.status === "pending_review" ? "gold" : item.status === "approved" || item.status === "delivered" ? "success" : "coral"} /></View><Text style={styles.recipient}>{item.recipient}</Text><Text style={styles.preview} numberOfLines={2}>{item.message}</Text>{item.status === "pending_review" ? <View style={styles.cardActions}><ActionButton label="Approve" icon="check" onPress={() => setStatus(item.id, "approved")} /><ActionButton label="Reject" icon="close" variant="secondary" onPress={() => setStatus(item.id, "rejected")} /></View> : null}</View>} /></ScreenContainer>;
}
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 18, fontWeight: "900" }, spacer: { width: 42 }, note: { backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 14, color: "#5F55D1", fontSize: 12, lineHeight: 17, marginBottom: 18, marginTop: 18, padding: 12 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8, marginBottom: 7, marginTop: 13 }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, marginTop: 14, minHeight: 46, paddingHorizontal: 13 }, message: { minHeight: 86, paddingTop: 11 }, queueTitle: { color: CRM_COLORS.ink, fontSize: 17, fontWeight: "900", marginBottom: 10, marginTop: 22 }, queue: { gap: 10, paddingBottom: 20 }, card: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, padding: 13 }, cardTop: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 7, justifyContent: "space-between" }, recipient: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "800", marginTop: 12 }, preview: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17, marginTop: 5 }, cardActions: { flexDirection: "row", gap: 8, marginTop: 12 }, });
```


==================================================
FILE: /app/oauth/callback.tsx
FILENAME: callback.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import { ThemedView } from "@/components/themed-view";
import * as Api from "@/lib/_core/api";
import * as Auth from "@/lib/_core/auth";
import * as Linking from "expo-linking";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OAuthCallback() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    code?: string;
    state?: string;
    error?: string;
    sessionToken?: string;
    user?: string;
  }>();
  const [status, setStatus] = useState<"processing" | "success" | "error">("processing");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      console.log("[OAuth] Callback handler triggered");
      console.log("[OAuth] Params received:", {
        code: params.code,
        state: params.state,
        error: params.error,
        sessionToken: [REDACTED_CREDENTIAL] ? "present" : "missing",
        user: params.user ? "present" : "missing",
      });
      try {
        // Check for sessionToken in params first (web OAuth callback from server redirect)
        if (params.sessionToken) {
          console.log("[OAuth] Session token found in params (web callback)");
          await Auth.setSessionToken(params.sessionToken);

          // Decode and store user info if available
          if (params.user) {
            try {
              // Use atob for base64 decoding (works in both web and React Native)
              const userJson =
                typeof atob !== "undefined"
                  ? atob(params.user)
                  : Buffer.from(params.user, "base64").toString("utf-8");
              const userData = JSON.parse(userJson);
              const userInfo: Auth.User = {
                id: userData.id,
                openId: userData.openId,
                name: userData.name,
                email: userData.email,
                loginMethod: userData.loginMethod,
                lastSignedIn: new Date(userData.lastSignedIn || Date.now()),
              };
              await Auth.setUserInfo(userInfo);
              console.log("[OAuth] User info stored:", userInfo);
            } catch (err) {
              console.error("[OAuth] Failed to parse user data:", err);
            }
          }

          setStatus("success");
          console.log("[OAuth] Web authentication successful, redirecting to home...");
          setTimeout(() => {
            router.replace("/(tabs)");
          }, 1000);
          return;
        }

        // Get URL from params or Linking
        let url: string | null = null;

        // Try to get from local search params first (works with expo-router)
        if (params.code || params.state || params.error) {
          console.log("[OAuth] Found params in route params");
          // Extract from params
          const urlParams = new URLSearchParams();
          if (params.code) urlParams.set("code", params.code);
          if (params.state) urlParams.set("state", params.state);
          if (params.error) urlParams.set("error", params.error);
          url = `?${urlParams.toString()}`;
          console.log("[OAuth] Constructed URL from params:", url);
        } else {
          console.log("[OAuth] No params found, checking Linking.getInitialURL()...");
          // Fallback: try to get from Linking
          const initialUrl = await Linking.getInitialURL();
          console.log("[OAuth] Linking.getInitialURL():", initialUrl);
          if (initialUrl) {
            url = initialUrl;
          }
        }

        // Check for error
        const error =
          params.error || (url ? new URL(url, "http://dummy").searchParams.get("error") : null);
        if (error) {
          console.error("[OAuth] Error parameter found:", error);
          setStatus("error");
          setErrorMessage(error || "OAuth error occurred");
          return;
        }

        // Check for code and state
        let code: string | null = null;
        let state: string | null = null;
        let sessionToken: string | null = null;

        // Try to get from params first
        if (params.code && params.state) {
          console.log("[OAuth] Using code and state from route params");
          code = params.code;
          state = params.state;
        } else if (url) {
          console.log("[OAuth] Parsing code and state from URL:", url);
          // Parse from URL
          try {
            const urlObj = new URL(url);
            code = urlObj.searchParams.get("code");
            state = urlObj.searchParams.get("state");
            sessionToken = [REDACTED_CREDENTIAL]
            console.log("[OAuth] Extracted from URL:", {
              code: code?.substring(0, 20) + "...",
              state: state?.substring(0, 20) + "...",
              sessionToken: [REDACTED_CREDENTIAL] ? "present" : "missing",
            });
          } catch (e) {
            console.log("[OAuth] Failed to parse as full URL, trying regex:", e);
            // Try parsing as relative URL with query params
            const match = url.match(/[?&](code|state|sessionToken)=([^&]+)/g);
            if (match) {
              match.forEach((param) => {
                const [key, value] = param.substring(1).split("=");
                if (key === "code") code = decodeURIComponent(value);
                if (key === "state") state = decodeURIComponent(value);
                if (key === "sessionToken") sessionToken = decodeURIComponent(value);
              });
              console.log("[OAuth] Extracted from regex:", {
                code: code?.substring(0, 20) + "...",
                state: state?.substring(0, 20) + "...",
                sessionToken: [REDACTED_CREDENTIAL] ? "present" : "missing",
              });
            }
          }
        }

        console.log("[OAuth] Final extracted values:", {
          hasCode: !!code,
          hasState: !!state,
          hasSessionToken: [REDACTED_CREDENTIAL]
        });

        // If we have sessionToken directly from URL, use it
        if (sessionToken) {
          console.log("[OAuth] Session token found in URL, storing...");
          await Auth.setSessionToken(sessionToken);
          console.log("[OAuth] Session token stored successfully");
          // User info is already in the OAuth callback response
          // No need to fetch from API
          setStatus("success");
          console.log("[OAuth] Redirecting to home...");
          setTimeout(() => {
            router.replace("/(tabs)");
          }, 1000);
          return;
        }

        // Otherwise, exchange code for session token
        if (!code || !state) {
          console.error("[OAuth] Missing code or state parameter", {
            hasCode: !!code,
            hasState: !!state,
          });
          setStatus("error");
          setErrorMessage("Missing code or state parameter");
          return;
        }

        // Exchange code for session token
        console.log("[OAuth] Exchanging code for session token...", {
          code: code.substring(0, 20) + "...",
          state: state.substring(0, 20) + "...",
        });
        const result = await Api.exchangeOAuthCode(code, state);
        console.log("[OAuth] Exchange result:", {
          hasSessionToken: [REDACTED_CREDENTIAL]
          hasUser: !!result.user,
        });

        if (result.sessionToken) {
          console.log("[OAuth] Session token received, storing...");
          // Store session token
          await Auth.setSessionToken(result.sessionToken);
          console.log("[OAuth] Session token stored successfully");

          // Store user info if available
          if (result.user) {
            console.log("[OAuth] User data received:", result.user);
            const userInfo: Auth.User = {
              id: result.user.id,
              openId: result.user.openId,
              name: result.user.name,
              email: result.user.email,
              loginMethod: result.user.loginMethod,
              lastSignedIn: new Date(result.user.lastSignedIn || Date.now()),
            };
            await Auth.setUserInfo(userInfo);
            console.log("[OAuth] User info stored:", userInfo);
          } else {
            console.log("[OAuth] No user data in result");
          }

          setStatus("success");
          console.log("[OAuth] Authentication successful, redirecting to home...");

          // Redirect to home after a short delay
          setTimeout(() => {
            console.log("[OAuth] Executing redirect...");
            router.replace("/(tabs)");
          }, 1000);
        } else {
          console.error("[OAuth] No session token in result:", result);
          setStatus("error");
          setErrorMessage("No session token received");
        }
      } catch (error) {
        console.error("[OAuth] Callback error:", error);
        setStatus("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to complete authentication",
        );
      }
    };

    handleCallback();
  }, [params.code, params.state, params.error, params.sessionToken, params.user, router]);

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom", "left", "right"]}>
      <ThemedView className="flex-1 items-center justify-center gap-4 p-5">
        {status === "processing" && (
          <>
            <ActivityIndicator size="large" />
            <Text className="mt-4 text-base leading-6 text-center text-foreground">
              Completing authentication...
            </Text>
          </>
        )}
        {status === "success" && (
          <>
            <Text className="text-base leading-6 text-center text-foreground">
              Authentication successful!
            </Text>
            <Text className="text-base leading-6 text-center text-foreground">
              Redirecting...
            </Text>
          </>
        )}
        {status === "error" && (
          <>
            <Text className="mb-2 text-xl font-bold leading-7 text-error">
              Authentication failed
            </Text>
            <Text className="text-base leading-6 text-center text-foreground">
              {errorMessage}
            </Text>
          </>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}
```


==================================================
FILE: /app/social/accounts.tsx
FILENAME: accounts.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /app/social/analytics.tsx
FILENAME: analytics.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, EmptyState, SectionTitle } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { trpc } from "@/lib/trpc";

const ranges = ["7d", "30d", "90d"] as const;
type AnalyticsRow = { kind: "heading"; id: string; title: string } | { kind: "platform"; id: string; label: string; impressions: number; engagements: number; clicks: number } | { kind: "reporting"; id: string; accountName: string; platform: string; status: string; lastSyncedAt: Date | null; latestMetricAt: Date | null; sourceDetail: string } | { kind: "empty"; id: string; label: string };

function displayDate(value: Date | null) {
  return value ? new Date(value).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "No provider metric received";
}

function reportingLabel(status: string, sourceDetail: string) {
  if (status === "fresh" && sourceDetail.toLowerCase().includes("verified callback")) return { label: "Live signal", tone: "live" as const };
  if (status === "fresh") return { label: "Fresh cache", tone: "fresh" as const };
  if (status === "stale") return { label: "Cached / stale", tone: "stale" as const };
  if (status === "ready") return { label: "Awaiting sync", tone: "ready" as const };
  return { label: "Setup needed", tone: "setup" as const };
}

export default function SocialAnalyticsScreen() {
  const auth = useAuth();
  const crm = usePersistentCRM();
  const [range, setRange] = useState<(typeof ranges)[number]>("30d");
  const analytics = trpc.crm.socialAnalytics.useQuery({ range }, { enabled: auth.isAuthenticated, staleTime: 15_000 });
  const data = analytics.data;
  const rows = useMemo<AnalyticsRow[]>(() => {
    if (!data) return [];
    const platformRows = data.byPlatform.filter((item) => item.impressions || item.engagements || item.clicks).map((item) => ({ kind: "platform" as const, id: `platform-${item.platform}`, ...item }));
    const reportingRows = data.reporting.map((item) => ({ kind: "reporting" as const, id: `reporting-${item.socialAccountId}-${item.platform}`, ...item }));
    return [
      { kind: "heading", id: "platform-heading", title: "By platform" },
      ...(platformRows.length ? platformRows : [{ kind: "empty" as const, id: "platform-empty", label: "Performance data will appear after a connected provider sends verified metrics." }]),
      { kind: "heading", id: "reporting-heading", title: "Reporting status" },
      ...(reportingRows.length ? reportingRows : [{ kind: "empty" as const, id: "reporting-empty", label: "Connect a social account and request its protected setup to track reporting freshness." }]),
    ];
  }, [data]);

  return (
    <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<View>
          <View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back} accessibilityLabel="Go back"><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><View style={styles.topCopy}><Text style={styles.eyebrow}>SOCIAL PERFORMANCE</Text><Text style={styles.title}>What is working</Text></View><View style={styles.spacer} /></View>
          <View style={styles.rangeRow}>{ranges.map((item) => <TouchableOpacity key={item} onPress={() => setRange(item)} style={[styles.range, range === item && styles.rangeActive]}><Text style={[styles.rangeText, range === item && styles.rangeTextActive]}>{item}</Text></TouchableOpacity>)}</View>
          {data ? <>
            <View style={styles.metrics}><Metric icon="visibility" label="Impressions" value={data.totals.impressions} color={CRM_COLORS.lavender} /><Metric icon="groups" label="Reach" value={data.totals.reach} color={CRM_COLORS.teal} /><Metric icon="favorite" label="Engagement" value={data.totals.engagements} color={CRM_COLORS.coral} /><Metric icon="ads-click" label="Clicks" value={data.totals.clicks} color={CRM_COLORS.gold} /></View>
            <View style={styles.rateCard}><View><Text style={styles.rateLabel}>ENGAGEMENT RATE</Text><Text style={styles.rateValue}>{data.totals.engagementRate}%</Text></View><View style={styles.rateDivider} /><View><Text style={styles.rateLabel}>FOLLOWER CHANGE</Text><Text style={styles.rateValue}>{data.totals.followersDelta >= 0 ? "+" : ""}{data.totals.followersDelta}</Text></View></View>
          </> : <View style={styles.loading}><Text style={styles.loadingText}>{analytics.isLoading ? "Loading performance…" : "Sign in to view social performance."}</Text></View>}
        </View>}
        renderItem={({ item }) => {
          if (item.kind === "heading") return <View style={styles.sectionHeading}><SectionTitle title={item.title} /></View>;
          if (item.kind === "empty") return <EmptyState label={item.label} />;
          if (item.kind === "platform") return <View style={styles.platformRow}><View style={styles.platformCircle}><Text style={styles.platformInitial}>{item.label.slice(0, 1)}</Text></View><View style={styles.platformCopy}><Text style={styles.platformName}>{item.label}</Text><Text style={styles.platformData}>{item.impressions.toLocaleString()} impressions · {item.engagements.toLocaleString()} engagements</Text></View><Text style={styles.platformClicks}>{item.clicks.toLocaleString()} clicks</Text></View>;
          const report = reportingLabel(item.status, item.sourceDetail);
          return <View style={styles.reportingRow}><View style={styles.reportingTop}><View style={styles.reportingCopy}><Text style={styles.accountName}>{item.accountName}</Text><Text style={styles.accountPlatform}>{item.platform}</Text></View><View style={[styles.reportingPill, styles[`pill_${report.tone}`]]}><Text style={[styles.reportingPillText, styles[`pillText_${report.tone}`]]}>{report.label}</Text></View></View><Text style={styles.reportingDate}>{displayDate(item.latestMetricAt ?? item.lastSyncedAt)}</Text><Text style={styles.reportingHint}>{item.sourceDetail}</Text></View>;
        }}
        ListFooterComponent={<View style={styles.footer}><TouchableOpacity onPress={() => crm.refreshSocialReportingFreshness.mutate()} disabled={crm.refreshSocialReportingFreshness.isPending} style={[styles.refresh, crm.refreshSocialReportingFreshness.isPending && styles.refreshDisabled]}><MaterialIcons name="refresh" size={16} color={CRM_COLORS.ink} /><Text style={styles.refreshText}>{crm.refreshSocialReportingFreshness.isPending ? "Refreshing status…" : "Refresh reporting status"}</Text></TouchableOpacity><View style={styles.boundary}><MaterialIcons name="lock" size={18} color="#5F55D1" /><Text style={styles.boundaryText}>Figures appear only from authorized provider synchronization or a verified callback. “Live signal” means the latest metric arrived through a verified provider callback; all other status labels explain the cache and setup state.</Text></View></View>}
      />
    </ScreenContainer>
  );
}

function Metric({ icon, label, value, color }: { icon: keyof typeof MaterialIcons.glyphMap; label: string; value: number; color: string }) { return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: `${color}1F` }]}><MaterialIcons name={icon} size={17} color={color} /></View><Text style={styles.metricValue}>{value.toLocaleString()}</Text><Text style={styles.metricLabel}>{label}</Text></View>; }

const styles = StyleSheet.create({
  list: { paddingBottom: 22, paddingTop: 4 }, top: { alignItems: "center", flexDirection: "row" }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, topCopy: { flex: 1, marginLeft: 11 }, spacer: { width: 42 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 9, fontWeight: "900", letterSpacing: 1 }, title: { color: CRM_COLORS.ink, fontSize: 22, fontWeight: "900", marginTop: 2 }, rangeRow: { flexDirection: "row", gap: 8, marginTop: 18 }, range: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 9 }, rangeActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, rangeText: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "900" }, rangeTextActive: { color: "#FFFFFF" }, metrics: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 15 }, metric: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 16, borderWidth: 1, padding: 12, width: "48.7%" }, metricIcon: { alignItems: "center", borderRadius: 10, height: 27, justifyContent: "center", width: 27 }, metricValue: { color: CRM_COLORS.ink, fontSize: 20, fontWeight: "900", marginTop: 10 }, metricLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800", marginTop: 3 }, rateCard: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 17, flexDirection: "row", justifyContent: "space-around", marginTop: 14, padding: 15 }, rateLabel: { color: "#5F55D1", fontSize: 9, fontWeight: "900", letterSpacing: 0.6 }, rateValue: { color: CRM_COLORS.ink, fontSize: 23, fontWeight: "900", marginTop: 5 }, rateDivider: { backgroundColor: "#D6D2FF", height: 38, width: 1 }, loading: { alignItems: "center", paddingTop: 42 }, loadingText: { color: CRM_COLORS.muted, fontSize: 13 }, sectionHeading: { marginTop: 25 }, platformRow: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, flexDirection: "row", marginBottom: 8, padding: 12 }, platformCircle: { alignItems: "center", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 14, height: 29, justifyContent: "center", width: 29 }, platformInitial: { color: "#0D8477", fontSize: 12, fontWeight: "900" }, platformCopy: { flex: 1, marginLeft: 10 }, platformName: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, platformData: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 3 }, platformClicks: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "900" }, reportingRow: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, marginBottom: 8, padding: 12 }, reportingTop: { alignItems: "flex-start", flexDirection: "row" }, reportingCopy: { flex: 1 }, accountName: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, accountPlatform: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 2, textTransform: "capitalize" }, reportingPill: { borderRadius: 9, paddingHorizontal: 8, paddingVertical: 5 }, reportingPillText: { fontSize: 9, fontWeight: "900" }, pill_live: { backgroundColor: "#DDF7EE" }, pillText_live: { color: "#087D5A" }, pill_fresh: { backgroundColor: CRM_COLORS.tealSoft }, pillText_fresh: { color: "#087D6F" }, pill_stale: { backgroundColor: "#FFF0D7" }, pillText_stale: { color: "#A95C00" }, pill_ready: { backgroundColor: CRM_COLORS.lavenderSoft }, pillText_ready: { color: "#5F55D1" }, pill_setup: { backgroundColor: "#F2F3F5" }, pillText_setup: { color: CRM_COLORS.slate }, reportingDate: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "800", marginTop: 11 }, reportingHint: { color: CRM_COLORS.slate, fontSize: 10, lineHeight: 14, marginTop: 4 }, footer: { marginTop: 18 }, refresh: { alignItems: "center", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 42 }, refreshDisabled: { opacity: 0.6 }, refreshText: { color: CRM_COLORS.ink, fontSize: 11, fontWeight: "900" }, boundary: { alignItems: "flex-start", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 15, flexDirection: "row", gap: 10, marginTop: 14, padding: 13 }, boundaryText: { color: CRM_COLORS.slate, flex: 1, fontSize: 11, lineHeight: 16 },
});
```


==================================================
FILE: /app/social/assets.tsx
FILENAME: assets.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /app/social/calendar.tsx
FILENAME: calendar.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, DetailSheet, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

const objectives = [["awareness", "Awareness"], ["engagement", "Engagement"], ["traffic", "Traffic"], ["leads", "Leads"], ["sales", "Sales"], ["retention", "Retention"]] as const;

function dayLabel(value: Date | string | null) {
  if (!value) return "Draft — no publish time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Draft — no publish time";
  const today = new Date();
  const tomorrow = new Date(); tomorrow.setDate(today.getDate() + 1);
  const sameDay = (first: Date, second: Date) => first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth() && first.getDate() === second.getDate();
  const prefix = sameDay(date, today) ? "Today" : sameDay(date, tomorrow) ? "Tomorrow" : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return `${prefix} · ${date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
}
function statusTone(status: string): "neutral" | "teal" | "coral" | "gold" | "lavender" | "success" { if (status === "pending_approval") return "gold"; if (status === "approved" || status === "scheduled") return "teal"; if (status === "published") return "success"; if (status === "failed" || status === "rejected") return "coral"; return "neutral"; }

export default function SocialCalendarScreen() {
  const crm = usePersistentCRM(); const [sheetOpen, setSheetOpen] = useState(false); const [name, setName] = useState(""); const [objective, setObjective] = useState<(typeof objectives)[number][0]>("awareness"); const [error, setError] = useState("");
  const posts = useMemo(() => [...(crm.socialWorkspace?.posts ?? [])].sort((a, b) => { const left = a.scheduledAt ? new Date(a.scheduledAt).getTime() : Number.MAX_SAFE_INTEGER; const right = b.scheduledAt ? new Date(b.scheduledAt).getTime() : Number.MAX_SAFE_INTEGER; return left - right; }), [crm.socialWorkspace?.posts]);
  const canManage = crm.socialWorkspace?.membership.role === "owner" || crm.socialWorkspace?.membership.role === "admin" || crm.socialWorkspace?.membership.role === "member";
  async function createCampaign() { if (name.trim().length < 2) { setError("Give this campaign a name."); return; } setError(""); try { await crm.createSocialCampaign.mutateAsync({ name: name.trim(), objective, status: "draft", color: "#5F55D1" }); setName(""); setObjective("awareness"); setSheetOpen(false); } catch (nextError) { setError(nextError instanceof Error ? nextError.message : "The campaign could not be created."); } }
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}><View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><View style={styles.topCopy}><Text style={styles.eyebrow}>CONTENT CALENDAR</Text><Text style={styles.title}>Publishing plan</Text></View>{canManage ? <TouchableOpacity onPress={() => setSheetOpen(true)} style={styles.add}><MaterialIcons name="add" size={20} color="#FFFFFF" /></TouchableOpacity> : <View style={styles.spacer} />}</View><View style={styles.banner}><MaterialIcons name="event" size={19} color="#0D8477" /><Text style={styles.bannerText}>Posts in this calendar are planned content. Approval and a live, authorized social account are both required before external publishing.</Text></View><View style={styles.actions}><ActionButton label="Create post" icon="edit" onPress={() => router.push("/social/new" as never)} /><ActionButton label="New campaign" icon="campaign" variant="secondary" onPress={() => setSheetOpen(true)} disabled={!canManage} /></View><FlatList data={posts} keyExtractor={(item) => String(item.id)} contentContainerStyle={styles.list} ListHeaderComponent={crm.socialWorkspace?.campaigns.length ? <View style={styles.campaignStrip}>{crm.socialWorkspace.campaigns.map((campaign) => <View key={campaign.id} style={styles.campaignChip}><View style={[styles.colorDot, { backgroundColor: campaign.color }]} /><Text style={styles.campaignName}>{campaign.name}</Text></View>)}</View> : null} ListEmptyComponent={<EmptyState label="Your calendar is clear. Create a post to start a supervised publishing plan." />} renderItem={({ item }) => <View style={styles.post}><View style={styles.postDate}><MaterialIcons name="schedule" size={17} color="#5F55D1" /><Text style={styles.dateText}>{dayLabel(item.scheduledAt)}</Text></View><View style={styles.postMain}><View style={styles.postHead}><View style={styles.postTitleBlock}><Text style={styles.postTitle} numberOfLines={1}>{item.title}</Text><Text style={styles.platforms}>{item.platforms.join(" · ")}</Text></View><StatusPill label={item.status.replaceAll("_", " ")} tone={statusTone(item.status)} /></View><Text style={styles.postBody} numberOfLines={2}>{item.body}</Text>{item.campaignId ? <Text style={styles.campaignLink}>Campaign linked</Text> : null}</View></View>} /><DetailSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="New campaign" subtitle="Organize a sequence of supervised posts."><View style={styles.sheet}><Text style={styles.fieldLabel}>CAMPAIGN NAME</Text><TextInput value={name} onChangeText={setName} placeholder="Example: September launch" placeholderTextColor="#9AA0AE" style={styles.input} /><Text style={styles.fieldLabel}>OBJECTIVE</Text><View style={styles.objectiveChips}>{objectives.map(([value, label]) => <TouchableOpacity key={value} onPress={() => setObjective(value)} style={[styles.objectiveChip, objective === value && styles.objectiveChipActive]}><Text style={[styles.objectiveText, objective === value && styles.objectiveTextActive]}>{label}</Text></TouchableOpacity>)}</View>{error ? <Text style={styles.error}>{error}</Text> : null}<ActionButton label={crm.createSocialCampaign.isPending ? "Saving…" : "Create campaign"} icon="campaign" onPress={createCampaign} disabled={crm.createSocialCampaign.isPending} /></View></DetailSheet></ScreenContainer>;
}
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", marginTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, topCopy: { flex: 1, marginLeft: 11 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 9, fontWeight: "900", letterSpacing: 1 }, title: { color: CRM_COLORS.ink, fontSize: 22, fontWeight: "900", marginTop: 2 }, spacer: { width: 42 }, add: { alignItems: "center", backgroundColor: CRM_COLORS.ink, borderRadius: 15, height: 42, justifyContent: "center", width: 42 }, banner: { alignItems: "flex-start", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 16, flexDirection: "row", gap: 10, marginTop: 17, padding: 13 }, bannerText: { color: CRM_COLORS.slate, flex: 1, fontSize: 11, lineHeight: 16 }, actions: { flexDirection: "row", gap: 9, marginTop: 15 }, list: { gap: 9, paddingBottom: 28, paddingTop: 17 }, campaignStrip: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 5 }, campaignChip: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 6, paddingHorizontal: 10, paddingVertical: 8 }, colorDot: { borderRadius: 5, height: 10, width: 10 }, campaignName: { color: CRM_COLORS.slate, fontSize: 10, fontWeight: "800" }, post: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, overflow: "hidden" }, postDate: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, flexDirection: "row", gap: 7, paddingHorizontal: 12, paddingVertical: 9 }, dateText: { color: "#5F55D1", fontSize: 10, fontWeight: "900" }, postMain: { padding: 13 }, postHead: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" }, postTitleBlock: { flex: 1, paddingRight: 8 }, postTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, platforms: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "800", marginTop: 3, textTransform: "capitalize" }, postBody: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17, marginTop: 9 }, campaignLink: { color: "#5F55D1", fontSize: 10, fontWeight: "800", marginTop: 8 }, sheet: { gap: 10 }, fieldLabel: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, objectiveChips: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, objectiveChip: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 }, objectiveChipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, objectiveText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "800" }, objectiveTextActive: { color: "#FFFFFF" }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 13, minHeight: 45, paddingHorizontal: 12 }, multiline: { minHeight: 82, paddingTop: 11, textAlignVertical: "top" }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, });
```


==================================================
FILE: /app/social/content.tsx
FILENAME: content.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /app/social/inbox.tsx
FILENAME: inbox.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { CRM_COLORS, EmptyState, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";

const filters = ["all", "new", "open", "responded", "resolved"] as const;

export default function SocialInboxScreen() {
  const crm = usePersistentCRM(); const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const engagements = useMemo(() => (crm.socialWorkspace?.engagements ?? []).filter((item) => filter === "all" || item.status === filter), [crm.socialWorkspace?.engagements, filter]);
  async function update(id: number, status: "open" | "responded" | "resolved") { await crm.updateSocialEngagement.mutateAsync({ id, status }); }
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}><View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><View style={styles.topCopy}><Text style={styles.eyebrow}>SOCIAL INBOX</Text><Text style={styles.title}>Conversations</Text></View><View style={styles.spacer} /></View><Text style={styles.description}>Comments, messages, mentions, and reviews will appear here after a connected provider synchronizes them. Replies remain a supervised action.</Text><View style={styles.filterRow}>{filters.map((item) => <TouchableOpacity key={item} onPress={() => setFilter(item)} style={[styles.filter, filter === item && styles.filterActive]}><Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item === "all" ? "All" : item[0].toUpperCase() + item.slice(1)}</Text></TouchableOpacity>)}</View><FlatList data={engagements} keyExtractor={(item) => String(item.id)} contentContainerStyle={styles.list} ListEmptyComponent={<EmptyState label="No synchronized social conversations in this view." />} renderItem={({ item }) => <View style={styles.card}><View style={styles.cardHead}><View style={styles.identity}><View style={styles.avatar}><Text style={styles.avatarText}>{item.authorName.slice(0, 1).toUpperCase()}</Text></View><View><Text style={styles.author}>{item.authorName}</Text><Text style={styles.handle}>{item.authorHandle ? `@${item.authorHandle}` : item.type}</Text></View></View><StatusPill label={item.priority} tone={item.priority === "urgent" || item.priority === "high" ? "coral" : "neutral"} /></View><Text style={styles.content}>{item.content}</Text><View style={styles.cardFoot}><StatusPill label={item.status} tone={item.status === "responded" || item.status === "resolved" ? "success" : item.status === "new" ? "gold" : "teal"} /><View style={styles.controls}>{item.status === "new" ? <TouchableOpacity onPress={() => update(item.id, "open")} style={styles.control}><Text style={styles.controlText}>Open</Text></TouchableOpacity> : null}{item.status === "open" ? <TouchableOpacity onPress={() => update(item.id, "responded")} style={styles.control}><Text style={styles.controlText}>Mark responded</Text></TouchableOpacity> : null}{item.status === "responded" ? <TouchableOpacity onPress={() => update(item.id, "resolved")} style={styles.control}><Text style={styles.controlText}>Resolve</Text></TouchableOpacity> : null}</View></View></View>} /></ScreenContainer>;
}
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", marginTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, topCopy: { flex: 1, marginLeft: 11 }, spacer: { width: 42 }, eyebrow: { color: CRM_COLORS.teal, fontSize: 9, fontWeight: "900", letterSpacing: 1 }, title: { color: CRM_COLORS.ink, fontSize: 22, fontWeight: "900", marginTop: 2 }, description: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 18, marginTop: 17 }, filterRow: { flexDirection: "row", gap: 7, marginTop: 15 }, filter: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 }, filterActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, filterText: { color: CRM_COLORS.slate, fontSize: 11, fontWeight: "800" }, filterTextActive: { color: "#FFFFFF" }, list: { gap: 9, paddingBottom: 28, paddingTop: 15 }, card: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 17, borderWidth: 1, padding: 13 }, cardHead: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" }, identity: { alignItems: "center", flexDirection: "row", gap: 9 }, avatar: { alignItems: "center", backgroundColor: CRM_COLORS.lavenderSoft, borderRadius: 15, height: 31, justifyContent: "center", width: 31 }, avatarText: { color: "#5F55D1", fontSize: 12, fontWeight: "900" }, author: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, handle: { color: CRM_COLORS.muted, fontSize: 10, marginTop: 2 }, content: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 18, marginTop: 12 }, cardFoot: { alignItems: "center", borderTopColor: CRM_COLORS.line, borderTopWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 12, paddingTop: 10 }, controls: { flexDirection: "row" }, control: { backgroundColor: CRM_COLORS.tealSoft, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 7 }, controlText: { color: "#0D8477", fontSize: 10, fontWeight: "900" }, });
```


==================================================
FILE: /app/social/new.tsx
FILENAME: new.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ActionButton, CRM_COLORS, StatusPill } from "@/components/crm-ui";
import { ScreenContainer } from "@/components/screen-container";
import { usePersistentCRM } from "@/hooks/use-persistent-crm";
import { getSocialPreviewIssue, SOCIAL_PROVIDER_PROFILES } from "@/lib/social-provider-profiles";

const platforms = [["facebook", "Facebook"], ["instagram", "Instagram"], ["linkedin", "LinkedIn"], ["x", "X"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["pinterest", "Pinterest"], ["threads", "Threads"]] as const;
const formats = [["text", "Text"], ["image", "Image"], ["carousel", "Carousel"], ["video", "Video"], ["reel", "Reel"], ["short", "Short"], ["story", "Story"]] as const;
const timing = [["none", "Save as draft"], ["today", "Later today"], ["tomorrow", "Tomorrow · 9 AM"]] as const;

function scheduledDate(choice: (typeof timing)[number][0]) {
  if (choice === "none") return null;
  const date = new Date();
  if (choice === "today") date.setHours(Math.min(date.getHours() + 2, 22), 0, 0, 0);
  if (choice === "tomorrow") { date.setDate(date.getDate() + 1); date.setHours(9, 0, 0, 0); }
  return date;
}

export default function NewSocialPostScreen() {
  const crm = usePersistentCRM();
  const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const [selectedPlatforms, setSelectedPlatforms] = useState<(typeof platforms)[number][0][]>(["instagram"]); const [format, setFormat] = useState<(typeof formats)[number][0]>("text"); const [timingChoice, setTimingChoice] = useState<(typeof timing)[number][0]>("none"); const [campaignId, setCampaignId] = useState<number | null>(null); const [templateId, setTemplateId] = useState<number | null>(null); const [assetIds, setAssetIds] = useState<number[]>([]); const [reminderChoice, setReminderChoice] = useState<"none" | "4h" | "1d">("none"); const [error, setError] = useState("");
  const campaigns = crm.socialWorkspace?.campaigns ?? [];
  const templates = crm.socialWorkspace?.templates ?? [];
  const assets = crm.socialWorkspace?.assets ?? [];
  const previewIssues = selectedPlatforms.map((platform) => ({ platform, issue: getSocialPreviewIssue({ platform, body, format, assetCount: assetIds.length }) })).filter((item) => item.issue);

  function togglePlatform(platform: (typeof platforms)[number][0]) { setSelectedPlatforms((current) => current.includes(platform) ? current.filter((item) => item !== platform) : [...current, platform]); }
  async function submit() {
    if (title.trim().length < 2) { setError("Give the post a clear title."); return; }
    if (!body.trim()) { setError("Write the post copy before submitting it."); return; }
    if (!selectedPlatforms.length) { setError("Choose at least one social platform."); return; }
    setError("");
    if (previewIssues.length) { setError(previewIssues[0].issue ?? "Review the platform preview before submitting."); return; }
    setError("");
    try { const post = await crm.createSocialPost.mutateAsync({ title: title.trim(), body: body.trim(), platforms: selectedPlatforms, format, campaignId, assetIds, scheduledAt: scheduledDate(timingChoice), submitForApproval: true }); if (reminderChoice !== "none") { const dueAt = new Date(); dueAt.setHours(dueAt.getHours() + (reminderChoice === "4h" ? 4 : 24)); await crm.createSocialApprovalReminder.mutateAsync({ postId: post.id, dueAt, note: "Review deadline reminder created from the composer." }); } router.replace("/(tabs)/social"); } catch (nextError) { setError(nextError instanceof Error ? nextError.message : "The post could not be created."); }
  }
  function applyTemplate(id: number | null) { setTemplateId(id); const template = templates.find((item) => item.id === id); if (!template) return; setBody(template.body); setFormat(template.suggestedFormat); setSelectedPlatforms(template.suggestedPlatforms as (typeof platforms)[number][0][]); }
  function toggleAsset(id: number) { setAssetIds((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]); }
  return <ScreenContainer className="px-5" containerClassName="bg-background" edges={["top", "bottom", "left", "right"]}><View style={styles.top}><TouchableOpacity onPress={() => router.back()} style={styles.back}><MaterialIcons name="arrow-back" size={20} color={CRM_COLORS.ink} /></TouchableOpacity><Text style={styles.title}>New social post</Text><View style={styles.spacer} /></View><ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
    <View style={styles.safety}><MaterialIcons name="verified-user" size={22} color="#0D8477" /><View style={styles.safetyCopy}><Text style={styles.safetyTitle}>Human approval is required</Text><Text style={styles.safetyText}>Your content is saved securely and enters the review queue. It cannot publish until an authorized person approves it and a network is connected.</Text></View><StatusPill label="Protected" tone="teal" /></View>
    <Field label="POST TITLE" value={title} onChangeText={setTitle} placeholder="Example: Product launch announcement" /><Field label="POST COPY" value={body} onChangeText={setBody} placeholder="Write your approved draft here…" multiline />
    <Section label="PUBLISH TO"><ChipGrid options={platforms} selected={selectedPlatforms} onToggle={togglePlatform} multiple /></Section>
    <Section label="CONTENT FORMAT"><ChipGrid options={formats} selected={format} onToggle={setFormat} /></Section>
    <Section label="TIMING"><ChipGrid options={timing} selected={timingChoice} onToggle={setTimingChoice} /></Section>
    {templates.length ? <Section label="REUSABLE TEMPLATE"><View style={styles.chips}><TouchableOpacity onPress={() => applyTemplate(null)} style={[styles.chip, templateId === null && styles.chipActive]}><Text style={[styles.chipText, templateId === null && styles.chipTextActive]}>Custom copy</Text></TouchableOpacity>{templates.map((template) => <TouchableOpacity key={template.id} onPress={() => applyTemplate(template.id)} style={[styles.chip, templateId === template.id && styles.chipActive]}><Text style={[styles.chipText, templateId === template.id && styles.chipTextActive]} numberOfLines={1}>{template.name}</Text></TouchableOpacity>)}</View></Section> : null}
    <Section label="MEDIA LIBRARY"><TouchableOpacity onPress={() => router.push("/social/assets" as never)} style={styles.libraryLink}><MaterialIcons name="perm-media" size={18} color={CRM_COLORS.teal} /><Text style={styles.libraryText}>Manage photos and videos</Text><MaterialIcons name="chevron-right" size={18} color={CRM_COLORS.muted} /></TouchableOpacity>{assets.length ? <View style={styles.chips}>{assets.map((asset) => <TouchableOpacity key={asset.id} onPress={() => toggleAsset(asset.id)} style={[styles.assetChip, assetIds.includes(asset.id) && styles.chipActive]}><MaterialIcons name={asset.kind === "video" ? "videocam" : "image"} size={14} color={assetIds.includes(asset.id) ? "#FFFFFF" : CRM_COLORS.teal} /><Text style={[styles.chipText, assetIds.includes(asset.id) && styles.chipTextActive]} numberOfLines={1}>{asset.fileName}</Text></TouchableOpacity>)}</View> : <Text style={styles.helper}>No assets yet. Add media from the library when your post needs it.</Text>}</Section>
    <Section label="APPROVAL REMINDER"><ChipGrid options={[["none", "No reminder"], ["4h", "In 4 hours"], ["1d", "In 1 day"]] as const} selected={reminderChoice} onToggle={setReminderChoice} /></Section>
    <Section label="PLATFORM PREVIEW"><View style={styles.previewStack}>{selectedPlatforms.map((platform) => { const profile = SOCIAL_PROVIDER_PROFILES[platform]; const issue = getSocialPreviewIssue({ platform, body, format, assetCount: assetIds.length }); return <View key={platform} style={[styles.previewCard, issue && styles.previewIssue]}><View style={styles.previewHead}><Text style={styles.previewPlatform}>{profile.label}</Text><Text style={styles.previewLimit}>{body.length}/{profile.previewLimit.toLocaleString()}</Text></View><Text style={styles.previewCopy} numberOfLines={3}>{body || "Your post copy will appear here."}</Text><Text style={issue ? styles.issueText : styles.okText}>{issue ?? `${format} · ${assetIds.length} media item${assetIds.length === 1 ? "" : "s"} · ready for review`}</Text></View>; })}</View></Section>
    {campaigns.length ? <Section label="CAMPAIGN (OPTIONAL)"><View style={styles.chips}><TouchableOpacity onPress={() => setCampaignId(null)} style={[styles.chip, campaignId === null && styles.chipActive]}><Text style={[styles.chipText, campaignId === null && styles.chipTextActive]}>No campaign</Text></TouchableOpacity>{campaigns.map((campaign) => <TouchableOpacity key={campaign.id} onPress={() => setCampaignId(campaign.id)} style={[styles.chip, campaignId === campaign.id && styles.chipActive]}><Text style={[styles.chipText, campaignId === campaign.id && styles.chipTextActive]} numberOfLines={1}>{campaign.name}</Text></TouchableOpacity>)}</View></Section> : null}
    {error ? <Text style={styles.error}>{error}</Text> : null}<ActionButton label={crm.createSocialPost.isPending ? "Submitting…" : "Send for approval"} icon="rate-review" onPress={submit} disabled={crm.createSocialPost.isPending} />
  </ScrollView></ScreenContainer>;
}
function Section({ label, children }: { label: string; children: React.ReactNode }) { return <View style={styles.section}><Text style={styles.label}>{label}</Text>{children}</View>; }
function Field({ label, multiline, ...props }: { label: string; multiline?: boolean; value: string; onChangeText: (value: string) => void; placeholder: string }) { return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput {...props} multiline={multiline} style={[styles.input, multiline && styles.multiline]} placeholderTextColor="#9AA0AE" /></View>; }
function ChipGrid<T extends string>({ options, selected, onToggle, multiple = false }: { options: readonly (readonly [T, string])[]; selected: T | T[]; onToggle: (value: T) => void; multiple?: boolean }) { const selectedList = Array.isArray(selected) ? selected : [selected]; return <View style={styles.chips}>{options.map(([value, label]) => <TouchableOpacity key={value} onPress={() => onToggle(value)} style={[styles.chip, selectedList.includes(value) && styles.chipActive]}><Text style={[styles.chipText, selectedList.includes(value) && styles.chipTextActive]}>{label}</Text>{multiple && selectedList.includes(value) ? <MaterialIcons name="check" size={13} color="#FFFFFF" /> : null}</TouchableOpacity>)}</View>; }
const styles = StyleSheet.create({ top: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 }, back: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 15, borderWidth: 1, height: 42, justifyContent: "center", width: 42 }, title: { color: CRM_COLORS.ink, fontSize: 19, fontWeight: "900" }, spacer: { width: 42 }, scroll: { gap: 16, paddingBottom: 28, paddingTop: 20 }, safety: { alignItems: "flex-start", backgroundColor: CRM_COLORS.tealSoft, borderRadius: 17, flexDirection: "row", gap: 10, padding: 13 }, safetyCopy: { flex: 1 }, safetyTitle: { color: CRM_COLORS.ink, fontSize: 13, fontWeight: "900" }, safetyText: { color: CRM_COLORS.slate, fontSize: 11, lineHeight: 16, marginTop: 3 }, field: { gap: 7 }, label: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "900", letterSpacing: 0.8 }, input: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, color: CRM_COLORS.ink, fontSize: 14, minHeight: 46, paddingHorizontal: 13 }, multiline: { minHeight: 132, paddingTop: 12, textAlignVertical: "top" }, section: { gap: 9 }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, chip: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 5, paddingHorizontal: 11, paddingVertical: 10 }, assetChip: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 5, maxWidth: 180, paddingHorizontal: 11, paddingVertical: 10 }, chipActive: { backgroundColor: CRM_COLORS.ink, borderColor: CRM_COLORS.ink }, chipText: { color: CRM_COLORS.slate, fontSize: 12, fontWeight: "800", maxWidth: 130 }, chipTextActive: { color: "#FFFFFF" }, libraryLink: { alignItems: "center", backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 12, borderWidth: 1, flexDirection: "row", padding: 11 }, libraryText: { color: CRM_COLORS.ink, flex: 1, fontSize: 12, fontWeight: "800", marginLeft: 8 }, helper: { color: CRM_COLORS.muted, fontSize: 11, lineHeight: 16 }, previewStack: { gap: 8 }, previewCard: { backgroundColor: "#FFFFFF", borderColor: CRM_COLORS.line, borderRadius: 13, borderWidth: 1, padding: 11 }, previewIssue: { borderColor: "#F3C4BF" }, previewHead: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, previewPlatform: { color: CRM_COLORS.ink, fontSize: 12, fontWeight: "900" }, previewLimit: { color: CRM_COLORS.muted, fontSize: 10, fontWeight: "800" }, previewCopy: { color: CRM_COLORS.slate, fontSize: 12, lineHeight: 17, marginTop: 7 }, okText: { color: CRM_COLORS.teal, fontSize: 10, fontWeight: "800", marginTop: 8, textTransform: "capitalize" }, issueText: { color: CRM_COLORS.coral, fontSize: 10, fontWeight: "800", lineHeight: 14, marginTop: 8 }, error: { color: CRM_COLORS.coral, fontSize: 12, fontWeight: "700" }, });
```


==================================================
FILE: /app/team/accept.tsx
FILENAME: accept.tsx
FILE TYPE: tsx
ROLE: Expo Router mobile screen or navigation module
==================================================

```tsx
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
```


==================================================
FILE: /assets/connector-icons/calendly.svg
FILENAME: calendly.svg
FILE TYPE: svg
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
<svg fill="#006BFF" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Calendly</title><path d="M19.655 14.262c.281 0 .557.023.828.064 0 .005-.005.01-.005.014-.105.267-.234.534-.381.786l-1.219 2.106c-1.112 1.936-3.177 3.127-5.411 3.127h-2.432c-2.23 0-4.294-1.191-5.412-3.127l-1.218-2.106a6.251 6.251 0 0 1 0-6.252l1.218-2.106C6.736 4.832 8.8 3.641 11.035 3.641h2.432c2.23 0 4.294 1.191 5.411 3.127l1.219 2.106c.147.252.271.519.381.786 0 .004.005.009.005.014-.267.041-.543.064-.828.064-1.816 0-2.501-.607-3.291-1.306-.764-.676-1.711-1.517-3.44-1.517h-1.029c-1.251 0-2.387.455-3.2 1.278-.796.805-1.233 1.904-1.233 3.099v1.411c0 1.196.437 2.295 1.233 3.099.813.823 1.949 1.278 3.2 1.278h1.034c1.729 0 2.676-.841 3.439-1.517.791-.703 1.471-1.306 3.287-1.301Zm.005-3.237c.399 0 .794-.036 1.179-.11-.002-.004-.002-.01-.002-.014-.073-.414-.193-.823-.349-1.218.731-.12 1.407-.396 1.986-.819 0-.004-.005-.013-.005-.018-.331-1.085-.832-2.101-1.489-3.03-.649-.915-1.435-1.719-2.331-2.395-1.867-1.398-4.088-2.138-6.428-2.138-1.448 0-2.855.28-4.175.841-1.273.543-2.423 1.315-3.407 2.299S2.878 6.552 2.341 7.83c-.557 1.324-.842 2.726-.842 4.175 0 1.448.281 2.855.842 4.174.542 1.274 1.314 2.423 2.298 3.407s2.129 1.761 3.407 2.299c1.324.556 2.727.841 4.175.841 2.34 0 4.561-.74 6.428-2.137a10.815 10.815 0 0 0 2.331-2.396c.652-.929 1.158-1.949 1.489-3.03 0-.004.005-.014.005-.018-.579-.423-1.255-.699-1.986-.819.161-.395.276-.804.349-1.218.005-.009.005-.014.005-.023.869.166 1.692.506 2.404 1.035.685.505.552 1.075.446 1.416C22.184 20.437 17.619 24 12.221 24c-6.625 0-12-5.375-12-12s5.37-12 12-12c5.398 0 9.963 3.563 11.471 8.464.106.341.239.915-.446 1.421-.717.529-1.535.873-2.404 1.034.128.716.128 1.45 0 2.166-.387-.074-.782-.11-1.182-.11-4.184 0-3.968 2.823-6.736 2.823h-1.029c-1.899 0-3.15-1.357-3.15-3.095v-1.411c0-1.738 1.251-3.094 3.15-3.094h1.034c2.768 0 2.552 2.823 6.731 2.827Z"/></svg>
```


==================================================
FILE: /assets/connector-icons/gmail.svg
FILENAME: gmail.svg
FILE TYPE: svg
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
<svg fill="#EA4335" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Gmail</title><path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"/></svg>
```


==================================================
FILE: /assets/connector-icons/googlecalendar.svg
FILENAME: googlecalendar.svg
FILE TYPE: svg
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
<svg fill="#4285F4" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Google Calendar</title><path d="M18.316 5.684H24v12.632h-5.684V5.684zM5.684 24h12.632v-5.684H5.684V24zM18.316 5.684V0H1.895A1.894 1.894 0 0 0 0 1.895v16.421h5.684V5.684h12.632zm-7.207 6.25v-.065c.272-.144.5-.349.687-.617s.279-.595.279-.982c0-.379-.099-.72-.3-1.025a2.05 2.05 0 0 0-.832-.714 2.703 2.703 0 0 0-1.197-.257c-.6 0-1.094.156-1.481.467-.386.311-.65.671-.793 1.078l1.085.452c.086-.249.224-.461.413-.633.189-.172.445-.257.767-.257.33 0 .602.088.816.264a.86.86 0 0 1 .322.703c0 .33-.12.589-.36.778-.24.19-.535.284-.886.284h-.567v1.085h.633c.407 0 .748.109 1.02.327.272.218.407.499.407.843 0 .336-.129.614-.387.832s-.565.327-.924.327c-.351 0-.651-.103-.897-.311-.248-.208-.422-.502-.521-.881l-1.096.452c.178.616.505 1.082.977 1.401.472.319.984.478 1.538.477a2.84 2.84 0 0 0 1.293-.291c.382-.193.684-.458.902-.794.218-.336.327-.72.327-1.149 0-.429-.115-.797-.344-1.105a2.067 2.067 0 0 0-.881-.689zm2.093-1.931l.602.913L15 10.045v5.744h1.187V8.446h-.827l-2.158 1.557zM22.105 0h-3.289v5.184H24V1.895A1.894 1.894 0 0 0 22.105 0zm-3.289 23.5l4.684-4.684h-4.684V23.5zM0 22.105C0 23.152.848 24 1.895 24h3.289v-5.184H0v3.289z"/></svg>
```


==================================================
FILE: /assets/connector-icons/hubspot.svg
FILENAME: hubspot.svg
FILE TYPE: svg
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
<svg fill="#FF7A59" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>HubSpot</title><path d="M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z"/></svg>
```


==================================================
FILE: /assets/connector-icons/stripe.svg
FILENAME: stripe.svg
FILE TYPE: svg
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
<svg fill="#635BFF" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Stripe</title><path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"/></svg>
```


==================================================
FILE: /assets/connector-icons/typeform.svg
FILENAME: typeform.svg
FILE TYPE: svg
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
<svg fill="#262627" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Typeform</title><path d="M15.502 13.035c-.5 0-.756-.411-.756-.917 0-.505.252-.894.756-.894.513 0 .756.407.756.894-.004.515-.261.917-.756.917Zm-4.888-1.81c.292 0 .414.17.414.317 0 .357-.365.514-1.126.536 0-.442.253-.854.712-.854Zm-3.241 1.81c-.473 0-.67-.384-.67-.917 0-.527.202-.894.67-.894.477 0 .702.38.702.894 0 .537-.234.917-.702.917Zm-3.997-2.334h-.738l1.224 2.808c-.234.519-.36.648-.522.648-.171 0-.333-.138-.45-.259l-.324.43c.22.232.522.366.832.366.387 0 .685-.224.856-.626l1.413-3.371h-.725l-.738 2.012-.828-2.008Zm19.553.523c.36 0 .432.246.432.823v1.516H24v-1.914c0-.689-.473-.988-.91-.988-.386 0-.742.241-.94.688a.901.901 0 0 0-.891-.688c-.365 0-.73.232-.927.666v-.626h-.64v2.857h.64v-1.22c0-.617.324-1.114.765-1.114.36 0 .427.246.427.823v1.516h.64l-.005-1.225c0-.617.329-1.114.77-1.114Zm-5.1-.523h-.324v2.857h.639v-1.095c0-.693.306-1.163.76-1.163.118 0 .217.005.325.05l.099-.676c-.081-.009-.153-.018-.225-.018-.45 0-.774.309-.964.707V10.7h-.31Zm-2.327-.045c-.846 0-1.418.644-1.418 1.458 0 .845.58 1.475 1.418 1.475.85 0 1.431-.648 1.431-1.475-.004-.818-.594-1.458-1.431-1.458Zm-4.852 2.38c-.333 0-.581-.17-.685-.515.847-.036 1.675-.242 1.675-.988 0-.43-.423-.872-1.03-.872-.82 0-1.374.666-1.374 1.457 0 .828.545 1.476 1.36 1.476.567 0 .927-.228 1.21-.559l-.31-.42c-.329.335-.531.42-.846.42Zm-3.151-2.38c-.324 0-.648.188-.774.483v-.438h-.64v3.98h.64v-1.422c.135.205.445.34.72.34.85 0 1.3-.631 1.3-1.48-.004-.841-.445-1.463-1.246-1.463Zm-4.483-1.1H0v.622h1.18v3.38h.67v-3.38h1.166v-.622Zm9.502 1.145h-.383v.572h.383v2.285h.639v-2.285h.621v-.572h-.621v-.447c0-.286.117-.385.382-.385.1 0 .19.027.311.068l.144-.537c-.117-.067-.351-.094-.504-.094-.612 0-.972.367-.972 1.002v.393Z"/></svg>
```


==================================================
FILE: /assets/connector-icons/whatsapp.svg
FILENAME: whatsapp.svg
FILE TYPE: svg
ROLE: Project configuration, documentation, or supporting source file
==================================================

```text
<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>WhatsApp</title><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
```


==================================================
FILE: /babel.config.js
FILENAME: babel.config.js
FILE TYPE: js
ROLE: Project configuration, documentation, or supporting source file
==================================================

```javascript
module.exports = function (api) {
  api.cache(true);
  let plugins = [];

  plugins.push("react-native-worklets/plugin");

  return {
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }], "nativewind/babel"],
    plugins,
  };
};
```


==================================================
FILE: /components/crm-ui.tsx
FILENAME: crm-ui.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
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
```


==================================================
FILE: /components/external-link.tsx
FILENAME: external-link.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
import { Href, Link } from "expo-router";
import { openBrowserAsync, WebBrowserPresentationStyle } from "expo-web-browser";
import { type ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: Href & string };

export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      target="_blank"
      {...rest}
      href={href}
      onPress={async (event) => {
        if (process.env.EXPO_OS !== "web") {
          // Prevent the default behavior of linking to the default browser on native.
          event.preventDefault();
          // Open the link in an in-app browser.
          await openBrowserAsync(href, {
            presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
          });
        }
      }}
    />
  );
}
```


==================================================
FILE: /components/haptic-tab.tsx
FILENAME: haptic-tab.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
import { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { PlatformPressable } from "@react-navigation/elements";
import * as Haptics from "expo-haptics";

export function HapticTab(props: BottomTabBarButtonProps) {
  return (
    <PlatformPressable
      {...props}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === "ios") {
          // Add a soft haptic feedback when pressing down on the tabs.
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        props.onPressIn?.(ev);
      }}
    />
  );
}
```


==================================================
FILE: /components/hello-wave.tsx
FILENAME: hello-wave.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
import Animated from "react-native-reanimated";

export function HelloWave() {
  return (
    <Animated.Text
      style={{
        fontSize: 28,
        lineHeight: 32,
        marginTop: -6,
        animationName: {
          "50%": { transform: [{ rotate: "25deg" }] },
        },
        animationIterationCount: 4,
        animationDuration: "300ms",
      }}
    >
      👋
    </Animated.Text>
  );
}
```


==================================================
FILE: /components/parallax-scroll-view.tsx
FILENAME: parallax-scroll-view.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
import type { PropsWithChildren, ReactElement } from "react";
import { View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/use-colors";

const HEADER_HEIGHT = 250;

type Props = PropsWithChildren<{
  headerImage: ReactElement;
  headerBackgroundColor?: string;
}>;

/**
 * A scroll view with parallax header effect.
 * Note: Animated components require style objects for dynamic animations.
 */
export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor,
}: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollOffset(scrollRef);

  const headerHeight = HEADER_HEIGHT + insets.top;

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollOffset.value,
          [-headerHeight, 0, headerHeight],
          [-headerHeight / 2, 0, headerHeight * 0.75],
        ),
      },
      {
        scale: interpolate(scrollOffset.value, [-headerHeight, 0, headerHeight], [2, 1, 1]),
      },
    ],
  }));

  return (
    <Animated.ScrollView
      ref={scrollRef}
      style={{ backgroundColor: colors.background, flex: 1 }}
      contentContainerStyle={{
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
      scrollEventThrottle={16}
    >
      <Animated.View
        style={[
          {
            overflow: "hidden",
            backgroundColor: headerBackgroundColor ?? colors.primary,
            height: headerHeight,
            paddingTop: insets.top,
          },
          headerAnimatedStyle,
        ]}
      >
        {headerImage}
      </Animated.View>
      <View className="flex-1 p-8 gap-4 overflow-hidden bg-background">
        {children}
      </View>
    </Animated.ScrollView>
  );
}
```


==================================================
FILE: /components/screen-container.tsx
FILENAME: screen-container.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
import { View, type ViewProps } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { cn } from "@/lib/utils";

export interface ScreenContainerProps extends ViewProps {
  /**
   * SafeArea edges to apply. Defaults to ["top", "left", "right"].
   * Bottom is typically handled by Tab Bar.
   */
  edges?: Edge[];
  /**
   * Tailwind className for the content area.
   */
  className?: string;
  /**
   * Additional className for the outer container (background layer).
   */
  containerClassName?: string;
  /**
   * Additional className for the SafeAreaView (content layer).
   */
  safeAreaClassName?: string;
}

/**
 * A container component that properly handles SafeArea and background colors.
 *
 * The outer View extends to full screen (including status bar area) with the background color,
 * while the inner SafeAreaView ensures content is within safe bounds.
 *
 * Usage:
 * ```tsx
 * <ScreenContainer className="p-4">
 *   <Text className="text-2xl font-bold text-foreground">
 *     Welcome
 *   </Text>
 * </ScreenContainer>
 * ```
 */
export function ScreenContainer({
  children,
  edges = ["top", "left", "right"],
  className,
  containerClassName,
  safeAreaClassName,
  style,
  ...props
}: ScreenContainerProps) {
  return (
    <View
      className={cn(
        "flex-1",
        "bg-background",
        containerClassName
      )}
      {...props}
    >
      <SafeAreaView
        edges={edges}
        className={cn("flex-1", safeAreaClassName)}
        style={style}
      >
        <View className={cn("flex-1", className)}>{children}</View>
      </SafeAreaView>
    </View>
  );
}
```


==================================================
FILE: /components/themed-view.tsx
FILENAME: themed-view.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
import { View, type ViewProps } from "react-native";

import { cn } from "@/lib/utils";

export interface ThemedViewProps extends ViewProps {
  className?: string;
}

/**
 * A View component with automatic theme-aware background.
 * Uses NativeWind for styling - pass className for additional styles.
 */
export function ThemedView({ className, ...otherProps }: ThemedViewProps) {
  return <View className={cn("bg-background", className)} {...otherProps} />;
}
```


==================================================
FILE: /components/ui/collapsible.tsx
FILENAME: collapsible.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
import { PropsWithChildren, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

export function Collapsible({ children, title }: PropsWithChildren & { title: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const colors = useColors();

  return (
    <View className="bg-background">
      <TouchableOpacity
        className="flex-row items-center gap-1.5"
        onPress={() => setIsOpen((value) => !value)}
        activeOpacity={0.8}
      >
        <IconSymbol
          name="chevron.right"
          size={18}
          weight="medium"
          color={colors.icon}
          style={{ transform: [{ rotate: isOpen ? "90deg" : "0deg" }] }}
        />
        <Text className="text-base font-semibold text-foreground">{title}</Text>
      </TouchableOpacity>
      {isOpen && <View className="mt-1.5 ml-6">{children}</View>}
    </View>
  );
}
```


==================================================
FILE: /components/ui/icon-symbol.ios.tsx
FILENAME: icon-symbol.ios.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
import { SymbolView, SymbolViewProps, SymbolWeight } from "expo-symbols";
import { StyleProp, ViewStyle } from "react-native";

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = "regular",
}: {
  name: SymbolViewProps["name"];
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
}) {
  return (
    <SymbolView
      weight={weight}
      tintColor={color}
      resizeMode="scaleAspectFit"
      name={name}
      style={[
        {
          width: size,
          height: size,
        },
        style,
      ]}
    />
  );
}
```


==================================================
FILE: /components/ui/icon-symbol.tsx
FILENAME: icon-symbol.tsx
FILE TYPE: tsx
ROLE: Reusable mobile UI component
==================================================

```tsx
// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "chart.bar.fill": "bar-chart",
  "chart.xyaxis.line": "query-stats",
  "rectangle.3.group.fill": "view-kanban",
  "person.2.fill": "groups",
  "checkmark.circle.fill": "task-alt",
  "bolt.fill": "bolt",
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
```


==================================================
FILE: /connector_visual_sources.md
FILENAME: connector_visual_sources.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Connector visual sources

Priority connector marks use the Simple Icons CDN, a collection of permissively reusable SVG brand marks. The mobile catalogue references the CDN URLs directly for the following integration identities, with the existing initials-based visual retained as the fallback for all other catalog entries.

| Connector | Source URL |
|---|---|
| Gmail | https://cdn.simpleicons.org/gmail/EA4335 |
| WhatsApp Business / Cloud API | https://cdn.simpleicons.org/whatsapp/25D366 |
| Google Calendar | https://cdn.simpleicons.org/googlecalendar/4285F4 |
| Stripe | https://cdn.simpleicons.org/stripe/635BFF |
| Typeform | https://cdn.simpleicons.org/typeform/262627 |
| HubSpot | https://cdn.simpleicons.org/hubspot/FF7A59 |
| Calendly | https://cdn.simpleicons.org/calendly/006BFF |
| Salesforce | https://cdn.simpleicons.org/salesforce/00A1E0 |
| Airtable | https://cdn.simpleicons.org/airtable/18BFFF |
| Shopify | https://cdn.simpleicons.org/shopify/7AB55C |
| Google Analytics | https://cdn.simpleicons.org/googleanalytics/E37400 |

The project also retains local copies of the successfully collected priority SVG files in `assets/connector-icons/`. These marks identify the provider only; they do not imply an active integration or provider endorsement.
```


==================================================
FILE: /constants/const.ts
FILENAME: const.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
export const COOKIE_NAME = "app_session_id";
export const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;
export const AXIOS_TIMEOUT_MS = 30_000;
export const UNAUTHED_ERR_MSG = "Please login (10001)";
export const NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
```


==================================================
FILE: /constants/oauth.ts
FILENAME: oauth.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
import * as Linking from "expo-linking";
import * as ReactNative from "react-native";

// Extract scheme from bundle ID (last segment timestamp, prefixed with "manus")
// e.g., "space.manus.my.app.t20240115103045" -> "manus20240115103045"
const bundleId = "com.app.vintageautomationscrm";
const timestamp = bundleId.split(".").pop()?.replace(/^t/, "") ?? "";
const schemeFromBundleId = `manus${timestamp}`;

const env = {
  portal: process.env.EXPO_PUBLIC_OAUTH_PORTAL_URL ?? "",
  server: process.env.EXPO_PUBLIC_OAUTH_SERVER_URL ?? "",
  appId: process.env.EXPO_PUBLIC_APP_ID ?? "",
  ownerId: process.env.EXPO_PUBLIC_OWNER_OPEN_ID ?? "",
  ownerName: process.env.EXPO_PUBLIC_OWNER_NAME ?? "",
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? "",
  deepLinkScheme: schemeFromBundleId,
};

export const OAUTH_PORTAL_URL = env.portal;
export const OAUTH_SERVER_URL = env.server;
export const APP_ID = env.appId;
export const OWNER_OPEN_ID = env.ownerId;
export const OWNER_NAME = env.ownerName;
export const API_BASE_URL = env.apiBaseUrl;

/**
 * Get the API base URL, deriving from current hostname if not set.
 * Metro runs on 8081, API server runs on 3000.
 * URL pattern: https://PORT-sandboxid.region.domain
 */
export function getApiBaseUrl(): string {
  // If API_BASE_URL is set, use it
  if (API_BASE_URL) {
    return API_BASE_URL.replace(/\/$/, "");
  }

  // On web, derive from current hostname by replacing port 8081 with 3000
  if (ReactNative.Platform.OS === "web" && typeof window !== "undefined" && window.location) {
    const { protocol, hostname } = window.location;
    // Pattern: 8081-sandboxid.region.domain -> 3000-sandboxid.region.domain
    const apiHostname = hostname.replace(/^8081-/, "3000-");
    if (apiHostname !== hostname) {
      return `${protocol}//${apiHostname}`;
    }
  }

  // Fallback to empty (will use relative URL)
  return "";
}

export const SESSION_TOKEN_KEY = "app_session_token";
export const USER_INFO_KEY = "manus-runtime-user-info";

const encodeState = (value: string) => {
  if (typeof globalThis.btoa === "function") {
    return globalThis.btoa(value);
  }
  const BufferImpl = (globalThis as Record<string, any>).Buffer;
  if (BufferImpl) {
    return BufferImpl.from(value, "utf-8").toString("base64");
  }
  return value;
};

/**
 * Get the redirect URI for OAuth callback.
 * - Web: uses API server callback endpoint
 * - Native: uses deep link scheme
 */
export const getRedirectUri = () => {
  if (ReactNative.Platform.OS === "web") {
    return `${getApiBaseUrl()}/api/oauth/callback`;
  } else {
    return Linking.createURL("/oauth/callback", {
      scheme: env.deepLinkScheme,
    });
  }
};

export const getLoginUrl = () => {
  const redirectUri = getRedirectUri();
  const state = encodeState(redirectUri);

  const url = new URL(`${OAUTH_PORTAL_URL}/app-auth`);
  url.searchParams.set("appId", APP_ID);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");

  return url.toString();
};

/**
 * Start OAuth login flow.
 *
 * On native platforms (iOS/Android), open the system browser directly so
 * the OAuth callback returns via deep link to the app.
 *
 * On web, this simply redirects to the login URL.
 *
 * @returns Always null, the callback is handled via deep link.
 */
export async function startOAuthLogin(): Promise<string | null> {
  const loginUrl = getLoginUrl();

  if (ReactNative.Platform.OS === "web") {
    // On web, just redirect
    if (typeof window !== "undefined") {
      window.location.href = loginUrl;
    }
    return null;
  }

  const supported = await Linking.canOpenURL(loginUrl);
  if (!supported) {
    console.warn("[OAuth] Cannot open login URL: URL scheme not supported");
    // 可考虑抛出错误或返回错误状态，让调用方处理
    return null;
  }

  try {
    await Linking.openURL(loginUrl);
  } catch (error) {
    console.error("[OAuth] Failed to open login URL:", error);
    // 可考虑抛出错误让调用方处理
  }

  // The OAuth callback will reopen the app via deep link.
  return null;
}
```


==================================================
FILE: /constants/theme.ts
FILENAME: theme.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
/**
 * Thin re-exports so consumers don't need to know about internal theme plumbing.
 * Full implementation lives in lib/_core/theme.ts.
 */
export {
  Colors,
  Fonts,
  SchemeColors,
  ThemeColors,
  type ColorScheme,
  type ThemeColorPalette,
} from "@/lib/_core/theme";
```


==================================================
FILE: /crm_contact_and_analytics_design.md
FILENAME: crm_contact_and_analytics_design.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# CRM Contact Management and Conversion Analytics

## Contact workflow

Authenticated users can create a contact from the Contacts tab and edit an existing contact from its detail sheet. Each create or update writes a user-owned CRM contact record and appends an immutable activity entry. The mobile editor captures identity, company, contact methods, tags, next action, and a concise account summary.

## Pipeline metrics

The dashboard derives its metrics from the persisted deals available to the signed-in user. The active-pipeline total includes deals that are not in **Won** or **Lost**. The win rate is calculated from closed deals only: `Won / (Won + Lost)`.

For each active transition, the dashboard reports a **current carry-through rate**: deals at or beyond the next stage divided by deals at or beyond the current stage. This describes the presently visible pipeline distribution. It should not be interpreted as a historical cohort conversion rate until the workspace has accumulated stage-change history over time.

## Privacy and scope

All contact records, activity entries, and derived metrics remain scoped to the authenticated user. Gmail and WhatsApp draft delivery remains disabled until their server-side credentials are configured.
```


==================================================
FILE: /crm_persistence_design.md
FILENAME: crm_persistence_design.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Vintage CRM — Persistence Design

## Record ownership

Every mutable CRM entity is scoped to the authenticated Vintage user through `userId`. A record may be read or changed only after the API validates that its `userId` matches the signed-in user. This establishes a safe default for individual agency operators; a later organization model can add team sharing without changing the activity or approval history model.

## Database records

| Table | Purpose | Key fields |
|---|---|---|
| `crmContacts` | Relationship profiles and next-action context | `userId`, name, company, email, phone, tags, summary, next action |
| `crmDeals` | Revenue opportunities tracked in the pipeline | `userId`, optional contact, deal name, value, owner, stage, next action |
| `crmTasks` | Follow-ups and operations work linked to contacts and deals | `userId`, contact, optional deal, owner, due date, status |
| `crmActivities` | Append-only, user-visible audit timeline | `userId`, optional contact/deal/task, event type, title, detail, metadata |
| `crmFollowUps` | Draft and approval state for an external email or WhatsApp message | `userId`, contact, optional deal, channel, draft, status, delivery result |

## Workflow rules

| Action | Database change | Timeline event |
|---|---|---|
| Create deal | Add `crmDeals` record | `deal_created` |
| Update deal | Update selected editable fields | `deal_updated` or `stage_changed` |
| Complete task | Preserve task and set `complete` | `task_completed` |
| Create follow-up | Add `crmFollowUps` as `pending_review` | `follow_up_created` |
| Approve follow-up | Set status to `approved` | `follow_up_approved` |
| Reject follow-up | Set status to `rejected` | `follow_up_rejected` |
| Provider delivery | Only after server provider configuration; update status and record result | `delivery_succeeded` or `delivery_failed` |

## API boundary

The mobile application accesses CRM records exclusively through authenticated tRPC procedures. The UI never writes directly to the database and never sees Gmail or WhatsApp credentials. Each mutation returns the affected record and adds the linked activity entry within the same server operation.

## First persistent-user experience

When an authenticated user opens Vintage CRM with no records, the server creates a compact personal workspace from the original demonstration data. This is a one-time bootstrap operation. Subsequent actions mutate only database records, so app restarts and device changes retain the same CRM state.
```


==================================================
FILE: /design.md
FILENAME: design.md
FILE TYPE: md
ROLE: Project configuration, documentation, or supporting source file
==================================================

```markdown
# Vintage Automations CRM — Mobile Design Plan

## Product focus

The first mobile release focuses on **Segment 03: CRM & Automation Engine**. It gives an agency owner or sales representative a one-handed command center for seeing pipeline health, acting on overdue follow-ups, moving deals forward, reviewing contact context, and checking whether automations are healthy.

## Mobile design principles

The interface is designed for a **portrait 9:16 phone screen** and prioritizes fast review and action with one hand. It follows a familiar iOS pattern: a clear screen title, high-contrast grouped cards, concise helper text, a persistent bottom tab bar, and bottom sheets for actions that need confirmation. Important destructive or external actions are deliberately separated from routine record updates.

## Brand and color direction

Vintage Automations uses a confident, restrained operational aesthetic rather than a generic dashboard look. The primary brand color is **Midnight Indigo (#18243F)**, paired with **Electric Teal (#13B8A6)** for actionable automation states. **Warm Sand (#F5F2EA)** provides a softly tinted canvas, while **Signal Coral (#E66A5E)** is reserved for overdue or failed actions. Charts use Teal, Lavender (#8076F2), Gold (#D6A43A), and muted Slate (#6E7484) so pipeline status stays distinguishable without visual noise.

## Screen list

| Screen | Primary content and functionality |
|---|---|
| Command Center | Pipeline value, active deals, contacts, overdue follow-ups, stage conversion, automation health, and quick actions. |
| Pipeline | Stage-filtered deal list with deal value, owner, next action, and controls to advance or update a deal. |
| Contacts | Searchable contact directory with relationship status, company, tags, latest activity, and recommended next action. |
| Tasks | Open and overdue task list with owner, linked deal/contact, due state, and completion control. |
| Automations | Active rules, current run state, recent execution records, failure summary, and a quick link to acknowledge an issue. |
| Deal detail sheet | Key deal information, value, current stage, owner, notes, and stage movement action. |
| Contact detail sheet | Contact profile, AI-style summary, activity timeline, reminders, and a contextual action button. |

## Primary navigation

The primary tab bar contains **Home**, **Pipeline**, **Contacts**, **Tasks**, and **Automations**. Home is the default command center. Every tab places its key action in the reachable lower portion of the screen or within an iOS-style bottom sheet.

## Key user flows

### Handle an overdue follow-up

1. The user opens the Command Center.
2. The overdue follow-up card highlights the highest-priority item.
3. The user taps **Send reminder**.
4. The app marks the reminder as sent for today and confirms the action.

### Move a deal through the pipeline

1. The user opens Pipeline.
2. The user selects a stage filter or taps a deal.
3. The deal detail sheet shows the current value, owner, and next action.
4. The user taps the stage progression action.
5. The deal stage updates locally and the Command Center metrics refresh.

### Review a contact before a follow-up

1. The user opens Contacts and selects a contact.
2. The contact detail sheet shows profile information, activity history, reminder history, and a recommended next action.
3. The user can begin the recommended follow-up from the sheet.

### Inspect automation health

1. The user opens Automations.
2. The app presents rule status and recent run records.
3. A failed run can be acknowledged to remove it from the urgent queue while retaining a visible audit record.

## Initial data model

The first version uses local, deterministic sample data with clear types for `Contact`, `Company`, `Deal`, `Task`, `AutomationRule`, and `AutomationRun`. This allows the user flows to be demonstrated without claiming that live integrations are already connected. The later backend version can preserve these types while replacing the local store with secure records and server-side automation execution.

## Scope boundary for this first release

This release intentionally does not claim operational integrations with email, WhatsApp, payments, social platforms, or calendars. It establishes the mobile CRM operating surface that will later receive those connectors.
```


==================================================
FILE: /drizzle.config.ts
FILENAME: drizzle.config.ts
FILE TYPE: ts
ROLE: Project configuration, documentation, or supporting source file
==================================================

```typescript
import { defineConfig } from "drizzle-kit";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run drizzle commands");
}

export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    url: connectionString,
  },
});
```


==================================================
FILE: /drizzle/0000_elite_eternals.sql
FILENAME: 0000_elite_eternals.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
```


==================================================
FILE: /drizzle/0001_demonic_lockjaw.sql
FILENAME: 0001_demonic_lockjaw.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
CREATE TABLE `crmActivities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contactId` int,
	`dealId` int,
	`taskId` int,
	`followUpId` int,
	`eventType` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`detail` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmActivities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmContacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(160) NOT NULL,
	`initials` varchar(8) NOT NULL,
	`role` varchar(160) NOT NULL,
	`company` varchar(160) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(48),
	`tags` text NOT NULL,
	`lastActivity` text NOT NULL,
	`nextAction` text NOT NULL,
	`summary` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmContacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmDeals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contactId` int,
	`name` varchar(180) NOT NULL,
	`company` varchar(160) NOT NULL,
	`value` int NOT NULL,
	`owner` varchar(120) NOT NULL,
	`stage` enum('New Lead','Contacted','Qualified','Proposal Sent','Won','Lost') NOT NULL,
	`nextAction` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmDeals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmFollowUps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contactId` int NOT NULL,
	`dealId` int,
	`channel` enum('gmail','whatsapp') NOT NULL,
	`recipient` varchar(320) NOT NULL,
	`subject` varchar(255),
	`message` text NOT NULL,
	`status` enum('pending_review','approved','rejected','delivered','failed') NOT NULL DEFAULT 'pending_review',
	`deliveryDetail` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmFollowUps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmTasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`contactId` int NOT NULL,
	`dealId` int,
	`title` varchar(255) NOT NULL,
	`owner` varchar(120) NOT NULL,
	`dueAt` timestamp,
	`dueLabel` varchar(80) NOT NULL,
	`status` enum('overdue','today','upcoming','complete') NOT NULL DEFAULT 'upcoming',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmTasks_id` PRIMARY KEY(`id`)
);
```


==================================================
FILE: /drizzle/0002_vengeful_cable.sql
FILENAME: 0002_vengeful_cable.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
CREATE TABLE `crmAuditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`actorUserId` int,
	`actorType` enum('user','system','webhook') NOT NULL DEFAULT 'user',
	`entityType` varchar(80) NOT NULL,
	`entityId` varchar(80),
	`action` varchar(120) NOT NULL,
	`outcome` enum('allowed','denied','succeeded','failed','queued') NOT NULL,
	`detail` text NOT NULL,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmAuditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmAutomationJobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`ruleId` int NOT NULL,
	`jobKind` enum('schedule','retry_sweep','reconciliation') NOT NULL DEFAULT 'schedule',
	`cronExpression` varchar(120),
	`heartbeatTaskUid` varchar(160),
	`enabled` boolean NOT NULL DEFAULT true,
	`lastExecutedAt` timestamp,
	`nextExecutionAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmAutomationJobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmAutomationRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`updatedByUserId` int,
	`name` varchar(160) NOT NULL,
	`description` text,
	`status` enum('draft','active','paused','archived') NOT NULL DEFAULT 'draft',
	`triggerType` enum('new_contact','deal_stage_change','task_overdue','form_submission','webhook','schedule') NOT NULL,
	`conditions` text NOT NULL,
	`actions` text NOT NULL,
	`requiresApproval` boolean NOT NULL DEFAULT true,
	`scheduleCron` varchar(120),
	`heartbeatTaskUid` varchar(160),
	`lastRunAt` timestamp,
	`nextRunAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmAutomationRules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmAutomationRuns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`ruleId` int NOT NULL,
	`initiatedByUserId` int,
	`status` enum('queued','running','succeeded','needs_approval','failed','cancelled') NOT NULL DEFAULT 'queued',
	`triggerEvent` text NOT NULL,
	`inputSnapshot` text NOT NULL,
	`result` text,
	`errorDetail` text,
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmAutomationRuns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmDeadLetterQueue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`jobId` int NOT NULL,
	`reason` text NOT NULL,
	`payload` text NOT NULL,
	`status` enum('open','requeued','discarded') NOT NULL DEFAULT 'open',
	`resolvedByUserId` int,
	`resolvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmDeadLetterQueue_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmDeadLetterQueue_job_unique` UNIQUE(`jobId`)
);
--> statement-breakpoint
CREATE TABLE `crmImportBatches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`status` enum('draft','validated','importing','completed','failed') NOT NULL DEFAULT 'draft',
	`mapping` text NOT NULL,
	`assignment` text NOT NULL,
	`totalRows` int NOT NULL DEFAULT 0,
	`importedRows` int NOT NULL DEFAULT 0,
	`rejectedRows` int NOT NULL DEFAULT 0,
	`errors` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmImportBatches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmJobQueue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`ruleId` int,
	`runId` int,
	`actionType` varchar(80) NOT NULL,
	`payload` text NOT NULL,
	`status` enum('queued','processing','retry_wait','awaiting_approval','completed','failed','dead_letter','cancelled') NOT NULL DEFAULT 'queued',
	`attempts` int NOT NULL DEFAULT 0,
	`maxAttempts` int NOT NULL DEFAULT 3,
	`availableAt` timestamp NOT NULL DEFAULT (now()),
	`lockedAt` timestamp,
	`leaseId` varchar(80),
	`requiresApproval` boolean NOT NULL DEFAULT false,
	`approvedByUserId` int,
	`approvedAt` timestamp,
	`lastError` text,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmJobQueue_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmOrgInvitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`role` enum('admin','member','viewer') NOT NULL DEFAULT 'member',
	`token` varchar(128) NOT NULL,
	`status` enum('pending','accepted','revoked','expired') NOT NULL DEFAULT 'pending',
	`invitedByUserId` int NOT NULL,
	`acceptedByUserId` int,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmOrgInvitations_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmOrgInvitations_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `crmOrgMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('owner','admin','member','viewer') NOT NULL DEFAULT 'member',
	`status` enum('invited','active','suspended') NOT NULL DEFAULT 'active',
	`invitedByUserId` int,
	`joinedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmOrgMembers_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmOrgMembers_organization_user_unique` UNIQUE(`organizationId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `crmOrganizations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`slug` varchar(120) NOT NULL,
	`createdByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmOrganizations_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmOrganizations_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `crmActivities` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmActivities` ADD `actorUserId` int;--> statement-breakpoint
ALTER TABLE `crmContacts` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmContacts` ADD `ownerUserId` int;--> statement-breakpoint
ALTER TABLE `crmDeals` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmDeals` ADD `ownerUserId` int;--> statement-breakpoint
ALTER TABLE `crmFollowUps` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmFollowUps` ADD `createdByUserId` int;--> statement-breakpoint
ALTER TABLE `crmFollowUps` ADD `approvedByUserId` int;--> statement-breakpoint
ALTER TABLE `crmTasks` ADD `organizationId` int;--> statement-breakpoint
ALTER TABLE `crmTasks` ADD `ownerUserId` int;--> statement-breakpoint
CREATE INDEX `crmAuditLogs_org_created_idx` ON `crmAuditLogs` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmAuditLogs_entity_idx` ON `crmAuditLogs` (`entityType`,`entityId`);--> statement-breakpoint
CREATE INDEX `crmAutomationJobs_rule_idx` ON `crmAutomationJobs` (`ruleId`);--> statement-breakpoint
CREATE INDEX `crmAutomationRules_org_status_idx` ON `crmAutomationRules` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmAutomationRules_org_trigger_idx` ON `crmAutomationRules` (`organizationId`,`triggerType`);--> statement-breakpoint
CREATE INDEX `crmAutomationRuns_org_created_idx` ON `crmAutomationRuns` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmAutomationRuns_rule_created_idx` ON `crmAutomationRuns` (`ruleId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmDeadLetterQueue_org_status_idx` ON `crmDeadLetterQueue` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmImportBatches_org_created_idx` ON `crmImportBatches` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmJobQueue_status_available_idx` ON `crmJobQueue` (`status`,`availableAt`);--> statement-breakpoint
CREATE INDEX `crmJobQueue_org_created_idx` ON `crmJobQueue` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmJobQueue_run_idx` ON `crmJobQueue` (`runId`);--> statement-breakpoint
CREATE INDEX `crmOrgInvitations_org_status_idx` ON `crmOrgInvitations` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmOrgInvitations_email_idx` ON `crmOrgInvitations` (`email`);--> statement-breakpoint
CREATE INDEX `crmOrgMembers_user_idx` ON `crmOrgMembers` (`userId`);--> statement-breakpoint
CREATE INDEX `crmActivities_org_created_idx` ON `crmActivities` (`organizationId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmActivities_contact_created_idx` ON `crmActivities` (`contactId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmContacts_org_updated_idx` ON `crmContacts` (`organizationId`,`updatedAt`);--> statement-breakpoint
CREATE INDEX `crmContacts_owner_idx` ON `crmContacts` (`ownerUserId`);--> statement-breakpoint
CREATE INDEX `crmDeals_org_updated_idx` ON `crmDeals` (`organizationId`,`updatedAt`);--> statement-breakpoint
CREATE INDEX `crmDeals_org_stage_idx` ON `crmDeals` (`organizationId`,`stage`);--> statement-breakpoint
CREATE INDEX `crmFollowUps_org_status_idx` ON `crmFollowUps` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmTasks_org_status_idx` ON `crmTasks` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmTasks_org_updated_idx` ON `crmTasks` (`organizationId`,`updatedAt`);
```


==================================================
FILE: /drizzle/0003_past_tomorrow_man.sql
FILENAME: 0003_past_tomorrow_man.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
CREATE TABLE `crmConnectorInstallations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`catalogKey` varchar(160) NOT NULL,
	`connectorName` varchar(160) NOT NULL,
	`category` varchar(160) NOT NULL,
	`connectionMode` enum('manus_api','server_secret','provider_oauth','webhook') NOT NULL,
	`status` enum('not_connected','configuration_needed','connected','paused','error') NOT NULL DEFAULT 'not_connected',
	`isEnabled` boolean NOT NULL DEFAULT false,
	`configuredByUserId` int,
	`lastCheckedAt` timestamp,
	`statusDetail` text,
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmConnectorInstallations_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmConnectorInstallations_org_catalog_unique` UNIQUE(`organizationId`,`catalogKey`)
);
--> statement-breakpoint
CREATE TABLE `crmWebhookEndpoints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`connectorInstallationId` int,
	`providerKey` varchar(160) NOT NULL,
	`endpointKey` varchar(96) NOT NULL,
	`secretHash` varchar(128) NOT NULL,
	`status` enum('active','paused','revoked') NOT NULL DEFAULT 'active',
	`allowedEventTypes` text NOT NULL,
	`receivedCount` int NOT NULL DEFAULT 0,
	`lastReceivedAt` timestamp,
	`createdByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmWebhookEndpoints_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmWebhookEndpoints_endpointKey_unique` UNIQUE(`endpointKey`)
);
--> statement-breakpoint
CREATE INDEX `crmConnectorInstallations_org_category_idx` ON `crmConnectorInstallations` (`organizationId`,`category`);--> statement-breakpoint
CREATE INDEX `crmWebhookEndpoints_org_provider_idx` ON `crmWebhookEndpoints` (`organizationId`,`providerKey`);
```


==================================================
FILE: /drizzle/0004_lovely_marvel_zombies.sql
FILENAME: 0004_lovely_marvel_zombies.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
CREATE TABLE `crmSocialAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`connectorInstallationId` int,
	`platform` enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads') NOT NULL,
	`displayName` varchar(160) NOT NULL,
	`handle` varchar(160),
	`externalAccountRef` varchar(255),
	`status` enum('not_connected','configuration_needed','connected','paused','error') NOT NULL DEFAULT 'not_connected',
	`publishingEnabled` boolean NOT NULL DEFAULT false,
	`statusDetail` text,
	`metadata` text,
	`lastSyncedAt` timestamp,
	`createdByUserId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialAccounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialCampaigns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`name` varchar(180) NOT NULL,
	`objective` enum('awareness','engagement','traffic','leads','sales','retention') NOT NULL DEFAULT 'engagement',
	`status` enum('draft','active','paused','completed','archived') NOT NULL DEFAULT 'draft',
	`ownerUserId` int NOT NULL,
	`color` varchar(12) NOT NULL DEFAULT '#13B8A6',
	`startAt` timestamp,
	`endAt` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialCampaigns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialEngagements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`socialAccountId` int,
	`socialPostId` int,
	`assignedToUserId` int,
	`type` enum('comment','message','mention','reply','review') NOT NULL,
	`authorName` varchar(160) NOT NULL,
	`authorHandle` varchar(160),
	`content` text NOT NULL,
	`priority` enum('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
	`status` enum('new','open','responded','resolved','archived') NOT NULL DEFAULT 'new',
	`externalEngagementRef` varchar(255),
	`receivedAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialEngagements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`socialAccountId` int,
	`campaignId` int,
	`socialPostId` int,
	`platform` enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads') NOT NULL,
	`periodStart` timestamp NOT NULL,
	`periodEnd` timestamp NOT NULL,
	`impressions` int NOT NULL DEFAULT 0,
	`reach` int NOT NULL DEFAULT 0,
	`engagements` int NOT NULL DEFAULT 0,
	`clicks` int NOT NULL DEFAULT 0,
	`shares` int NOT NULL DEFAULT 0,
	`comments` int NOT NULL DEFAULT 0,
	`saves` int NOT NULL DEFAULT 0,
	`followersDelta` int NOT NULL DEFAULT 0,
	`videoViews` int NOT NULL DEFAULT 0,
	`source` enum('manual','provider_sync','webhook') NOT NULL DEFAULT 'manual',
	`collectedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmSocialMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialPostApprovals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`postId` int NOT NULL,
	`requestedByUserId` int NOT NULL,
	`decidedByUserId` int,
	`status` enum('pending','approved','rejected','revoked') NOT NULL DEFAULT 'pending',
	`note` text,
	`decidedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialPostApprovals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialPosts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`campaignId` int,
	`socialAccountId` int,
	`createdByUserId` int NOT NULL,
	`title` varchar(180) NOT NULL,
	`body` text NOT NULL,
	`platforms` text NOT NULL,
	`format` enum('text','image','carousel','video','story','reel','short') NOT NULL DEFAULT 'text',
	`mediaUrls` text NOT NULL,
	`status` enum('draft','pending_approval','approved','scheduled','publishing','published','failed','rejected') NOT NULL DEFAULT 'draft',
	`requiresApproval` boolean NOT NULL DEFAULT true,
	`scheduledAt` timestamp,
	`publishedAt` timestamp,
	`approvedByUserId` int,
	`approvedAt` timestamp,
	`approvalNote` text,
	`externalPostRef` varchar(255),
	`failureDetail` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialPosts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `crmSocialAccounts_org_platform_idx` ON `crmSocialAccounts` (`organizationId`,`platform`);--> statement-breakpoint
CREATE INDEX `crmSocialAccounts_connector_idx` ON `crmSocialAccounts` (`connectorInstallationId`);--> statement-breakpoint
CREATE INDEX `crmSocialCampaigns_org_status_idx` ON `crmSocialCampaigns` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmSocialCampaigns_org_dates_idx` ON `crmSocialCampaigns` (`organizationId`,`startAt`);--> statement-breakpoint
CREATE INDEX `crmSocialEngagements_org_status_received_idx` ON `crmSocialEngagements` (`organizationId`,`status`,`receivedAt`);--> statement-breakpoint
CREATE INDEX `crmSocialEngagements_post_idx` ON `crmSocialEngagements` (`socialPostId`);--> statement-breakpoint
CREATE INDEX `crmSocialMetrics_org_period_idx` ON `crmSocialMetrics` (`organizationId`,`periodStart`);--> statement-breakpoint
CREATE INDEX `crmSocialMetrics_post_idx` ON `crmSocialMetrics` (`socialPostId`);--> statement-breakpoint
CREATE INDEX `crmSocialPostApprovals_org_status_idx` ON `crmSocialPostApprovals` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmSocialPostApprovals_post_idx` ON `crmSocialPostApprovals` (`postId`);--> statement-breakpoint
CREATE INDEX `crmSocialPosts_org_status_schedule_idx` ON `crmSocialPosts` (`organizationId`,`status`,`scheduledAt`);--> statement-breakpoint
CREATE INDEX `crmSocialPosts_campaign_idx` ON `crmSocialPosts` (`campaignId`);--> statement-breakpoint
CREATE INDEX `crmSocialPosts_account_idx` ON `crmSocialPosts` (`socialAccountId`);
```


==================================================
FILE: /drizzle/0005_watery_hawkeye.sql
FILENAME: 0005_watery_hawkeye.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
CREATE TABLE `crmSocialApprovalReminders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`postId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`dueAt` timestamp NOT NULL,
	`status` enum('pending','due','acknowledged','cancelled') NOT NULL DEFAULT 'pending',
	`note` varchar(500),
	`acknowledgedByUserId` int,
	`acknowledgedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialApprovalReminders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialCampaignBriefs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`campaignId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`targetAudience` text,
	`keyMessage` text,
	`callToAction` text,
	`voiceAndTone` text,
	`keywords` text NOT NULL,
	`approvalDeadlineAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialCampaignBriefs_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialCampaignBriefs_campaign_unique` UNIQUE(`campaignId`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialContentTemplates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`name` varchar(180) NOT NULL,
	`category` varchar(96) NOT NULL DEFAULT 'General',
	`body` text NOT NULL,
	`suggestedFormat` enum('text','image','carousel','video','story','reel','short') NOT NULL DEFAULT 'text',
	`suggestedPlatforms` text NOT NULL,
	`status` enum('active','archived') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialContentTemplates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialMediaAssets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`uploadedByUserId` int NOT NULL,
	`storageKey` varchar(512) NOT NULL,
	`storageUrl` varchar(2048) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`mimeType` varchar(128) NOT NULL,
	`kind` enum('image','video','document') NOT NULL,
	`bytes` int NOT NULL,
	`width` int,
	`height` int,
	`durationSeconds` int,
	`altText` varchar(500),
	`status` enum('active','archived','deleted') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialMediaAssets_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialMediaAssets_storageKey_unique` UNIQUE(`storageKey`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialPostAssets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`postId` int NOT NULL,
	`assetId` int NOT NULL,
	`position` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmSocialPostAssets_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialPostAssets_post_asset_unique` UNIQUE(`postId`,`assetId`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialProviderEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`socialAccountId` int,
	`provider` enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads') NOT NULL,
	`eventType` varchar(160) NOT NULL,
	`externalEventId` varchar(255),
	`payloadHash` varchar(128) NOT NULL,
	`sanitizedPayload` text,
	`mappingStatus` enum('received','mapped','ignored','rejected') NOT NULL DEFAULT 'received',
	`detail` text,
	`occurredAt` timestamp,
	`receivedAt` timestamp NOT NULL DEFAULT (now()),
	`processedAt` timestamp,
	CONSTRAINT `crmSocialProviderEvents_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialProviderEvents_provider_external_unique` UNIQUE(`organizationId`,`provider`,`externalEventId`)
);
--> statement-breakpoint
CREATE TABLE `crmSocialReportingSyncs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`socialAccountId` int NOT NULL,
	`provider` enum('facebook','instagram','linkedin','x','tiktok','youtube','pinterest','threads') NOT NULL,
	`status` enum('not_configured','ready','syncing','fresh','stale','error') NOT NULL DEFAULT 'not_configured',
	`lastSyncedAt` timestamp,
	`latestMetricAt` timestamp,
	`nextSyncAt` timestamp,
	`lastError` text,
	`sourceDetail` varchar(300) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmSocialReportingSyncs_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmSocialReportingSyncs_account_provider_unique` UNIQUE(`socialAccountId`,`provider`)
);
--> statement-breakpoint
CREATE INDEX `crmSocialApprovalReminders_org_status_due_idx` ON `crmSocialApprovalReminders` (`organizationId`,`status`,`dueAt`);--> statement-breakpoint
CREATE INDEX `crmSocialApprovalReminders_post_idx` ON `crmSocialApprovalReminders` (`postId`);--> statement-breakpoint
CREATE INDEX `crmSocialCampaignBriefs_org_deadline_idx` ON `crmSocialCampaignBriefs` (`organizationId`,`approvalDeadlineAt`);--> statement-breakpoint
CREATE INDEX `crmSocialContentTemplates_org_status_idx` ON `crmSocialContentTemplates` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmSocialMediaAssets_org_status_idx` ON `crmSocialMediaAssets` (`organizationId`,`status`);--> statement-breakpoint
CREATE INDEX `crmSocialPostAssets_org_post_idx` ON `crmSocialPostAssets` (`organizationId`,`postId`);--> statement-breakpoint
CREATE INDEX `crmSocialProviderEvents_org_provider_received_idx` ON `crmSocialProviderEvents` (`organizationId`,`provider`,`receivedAt`);--> statement-breakpoint
CREATE INDEX `crmSocialReportingSyncs_org_status_idx` ON `crmSocialReportingSyncs` (`organizationId`,`status`);
```


==================================================
FILE: /drizzle/0006_equal_firebrand.sql
FILENAME: 0006_equal_firebrand.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
ALTER TABLE `crmSocialPosts` MODIFY COLUMN `status` enum('draft','pending_approval','approved','scheduled','queued_for_dispatch','publishing','published','failed','rejected') NOT NULL DEFAULT 'draft';
```


==================================================
FILE: /drizzle/0007_fair_inhumans.sql
FILENAME: 0007_fair_inhumans.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
CREATE TABLE `crmAIProposals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`createdByUserId` int NOT NULL,
	`reviewedByUserId` int,
	`prompt` text NOT NULL,
	`transcript` text,
	`proposal` text NOT NULL,
	`status` enum('pending','approved','rejected','draft_created') NOT NULL DEFAULT 'pending',
	`reviewNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmAIProposals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `crmAIProposals_org_status_created_idx` ON `crmAIProposals` (`organizationId`,`status`,`createdAt`);--> statement-breakpoint
CREATE INDEX `crmAIProposals_creator_created_idx` ON `crmAIProposals` (`createdByUserId`,`createdAt`);
```


==================================================
FILE: /drizzle/0008_giant_santa_claus.sql
FILENAME: 0008_giant_santa_claus.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
ALTER TABLE `crmAIProposals` ADD `draftRuleId` int;--> statement-breakpoint
CREATE INDEX `crmAIProposals_draft_rule_idx` ON `crmAIProposals` (`draftRuleId`);
```


==================================================
FILE: /drizzle/0009_connector_oauth_vault.sql
FILENAME: 0009_connector_oauth_vault.sql
FILE TYPE: sql
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```sql
CREATE TABLE `crmConnectorCredentialVault` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`connectorInstallationId` int NOT NULL,
	`providerKey` varchar(160) NOT NULL,
	`encryptedPayload` text NOT NULL,
	`initializationVector` varchar(64) NOT NULL,
	`authenticationTag` varchar(64) NOT NULL,
	`scopes` text,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `crmConnectorCredentialVault_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmConnectorCredentialVault_connectorInstallationId_unique` UNIQUE(`connectorInstallationId`)
);
--> statement-breakpoint
CREATE TABLE `crmConnectorOAuthStates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stateHash` varchar(128) NOT NULL,
	`organizationId` int NOT NULL,
	`initiatedByUserId` int NOT NULL,
	`catalogKey` varchar(160) NOT NULL,
	`returnUrl` text NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`consumedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `crmConnectorOAuthStates_id` PRIMARY KEY(`id`),
	CONSTRAINT `crmConnectorOAuthStates_stateHash_unique` UNIQUE(`stateHash`)
);
--> statement-breakpoint
CREATE INDEX `crmConnectorCredentialVault_org_provider_idx` ON `crmConnectorCredentialVault` (`organizationId`,`providerKey`);--> statement-breakpoint
CREATE INDEX `crmConnectorOAuthStates_org_connector_idx` ON `crmConnectorOAuthStates` (`organizationId`,`catalogKey`);--> statement-breakpoint
CREATE INDEX `crmConnectorOAuthStates_expiry_idx` ON `crmConnectorOAuthStates` (`expiresAt`);
```


==================================================
FILE: /drizzle/meta/0000_snapshot.json
FILENAME: 0000_snapshot.json
FILE TYPE: json
ROLE: Database schema, migration, or Drizzle metadata
==================================================

```json
{
  "version": "5",
  "dialect": "mysql",
  "id": "3c3a03ea-b871-416a-b531-aa772cca8b00",
  "prevId": "00000000-0000-0000-0000-000000000000",
  "tables": {
    "users": {
      "name": "users",
      "columns": {
        "id": {
          "name": "id",
          "type": "int",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": true
        },
        "openId": {
          "name": "openId",
          "type": "varchar(64)",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false
        },
        "name": {
          "name": "name",
          "type": "text",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "email": {
          "name": "email",
          "type": "varchar(320)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "loginMethod": {
          "name": "loginMethod",
          "type": "varchar(64)",
          "primaryKey": false,
          "notNull": false,
          "autoincrement": false
        },
        "role": {
          "name": "role",
          "type": "enum('user','admin')",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "'user'"
        },
        "createdAt": {
          "name": "createdAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        },
        "updatedAt": {
          "name": "updatedAt",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "onUpdate": true,
          "default": "(now())"
        },
        "lastSignedIn": {
          "name": "lastSignedIn",
          "type": "timestamp",
          "primaryKey": false,
          "notNull": true,
          "autoincrement": false,
          "default": "(now())"
        }
      },
      "indexes": {},
      "foreignKeys": {},
      "compositePrimaryKeys": {
        "users_id": {
          "name": "users_id",
          "columns": ["id"]
        }
      },
      "uniqueConstraints": {
        "users_openId_unique": {
          "name": "users_openId_unique",
          "columns": ["openId"]
        }
      },
      "checkConstraint": {}
    }
  },
  "views": {},
  "_meta": {
    "schemas": {},
    "tables": {},
    "columns": {}
  },
  "internal": {
    "tables": {},
    "indexes": {}
  }
}
```
