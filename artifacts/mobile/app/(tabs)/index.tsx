import { useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useListRoles } from "@workspace/api-client-react";
import { useAppContext } from "@/contexts/AppContext";
import Colors from "@/constants/colors";

const C = Colors.light;

function getRiskColor(level: string) {
  if (level === "High") return C.riskHigh;
  if (level === "Medium") return C.riskMedium;
  return C.riskLow;
}

function getRiskBg(level: string) {
  if (level === "High") return C.riskHighBg;
  if (level === "Medium") return C.riskMediumBg;
  return C.riskLowBg;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedRoleId, experienceLevel, completedItems, setExperienceLevel } = useAppContext();
  const { data: roles, isLoading } = useListRoles();
  const selectedRole = roles?.find((r) => r.id === selectedRoleId);

  const levels: Array<"Beginner" | "Intermediate" | "Advanced"> = ["Beginner", "Intermediate", "Advanced"];

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + webTopPad }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 + webBottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.greeting}>AI Career Impact</Text>
      <Text style={styles.subtitle}>Understand how AI affects your IT career</Text>

      {isLoading ? (
        <ActivityIndicator size="large" color={C.tint} style={{ marginTop: 40 }} />
      ) : (
        <>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Feather name="user" size={20} color={C.tint} />
              <Text style={styles.cardTitle}>Your Profile</Text>
            </View>
            <Text style={styles.label}>Experience Level</Text>
            <View style={styles.levelRow}>
              {levels.map((lvl) => (
                <TouchableOpacity
                  key={lvl}
                  style={[styles.levelBtn, experienceLevel === lvl && styles.levelBtnActive]}
                  onPress={() => setExperienceLevel(lvl)}
                >
                  <Text
                    style={[styles.levelText, experienceLevel === lvl && styles.levelTextActive]}
                  >
                    {lvl}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {selectedRole ? (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="briefcase" size={20} color={C.tint} />
                <Text style={styles.cardTitle}>Selected Role</Text>
              </View>
              <Text style={styles.roleName}>{selectedRole.name}</Text>
              <View
                style={[styles.riskBadge, { backgroundColor: getRiskBg(selectedRole.riskLevel) }]}
              >
                <View
                  style={[styles.riskDot, { backgroundColor: getRiskColor(selectedRole.riskLevel) }]}
                />
                <Text style={[styles.riskText, { color: getRiskColor(selectedRole.riskLevel) }]}>
                  {selectedRole.riskLevel} Risk
                </Text>
              </View>
              {completedItems.length > 0 && (
                <View style={styles.progressSection}>
                  <Text style={styles.label}>Training Progress</Text>
                  <Text style={styles.progressCount}>
                    {completedItems.length} item{completedItems.length !== 1 ? "s" : ""} completed
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <TouchableOpacity
              style={styles.ctaCard}
              onPress={() => router.push("/(tabs)/analyzer")}
              activeOpacity={0.7}
            >
              <Feather name="search" size={28} color={C.tint} />
              <Text style={styles.ctaTitle}>Analyze Your Role</Text>
              <Text style={styles.ctaSubtext}>
                Select your IT role to see how AI will impact your career
              </Text>
              <View style={styles.ctaButton}>
                <Text style={styles.ctaButtonText}>Get Started</Text>
                <Feather name="arrow-right" size={16} color="#fff" />
              </View>
            </TouchableOpacity>
          )}

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Feather name="trending-up" size={20} color={C.tint} />
              <Text style={styles.cardTitle}>Quick Links</Text>
            </View>
            <TouchableOpacity
              style={styles.linkRow}
              onPress={() => router.push("/(tabs)/analyzer")}
            >
              <Feather name="search" size={18} color={C.textSecondary} />
              <Text style={styles.linkText}>Role Risk Analyzer</Text>
              <Feather name="chevron-right" size={18} color={C.tabIconDefault} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkRow}
              onPress={() => router.push("/(tabs)/transformation")}
            >
              <Feather name="refresh-cw" size={18} color={C.textSecondary} />
              <Text style={styles.linkText}>Role Transformation</Text>
              <Feather name="chevron-right" size={18} color={C.tabIconDefault} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.linkRow, { borderBottomWidth: 0 }]}
              onPress={() => router.push("/(tabs)/emerging")}
            >
              <Feather name="star" size={18} color={C.textSecondary} />
              <Text style={styles.linkText}>Emerging Roles</Text>
              <Feather name="chevron-right" size={18} color={C.tabIconDefault} />
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background, paddingHorizontal: 20 },
  greeting: { fontSize: 28, fontFamily: "Inter_700Bold", color: C.text, marginTop: 16 },
  subtitle: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 4, marginBottom: 24 },
  card: { backgroundColor: C.surface, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.text },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary, marginBottom: 8 },
  levelRow: { flexDirection: "row", gap: 8 },
  levelBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: C.background, alignItems: "center" },
  levelBtnActive: { backgroundColor: C.tint },
  levelText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary },
  levelTextActive: { color: "#fff" },
  roleName: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 8 },
  riskBadge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
  riskDot: { width: 8, height: 8, borderRadius: 4 },
  riskText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  progressSection: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.border },
  progressCount: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.success },
  ctaCard: { backgroundColor: C.surface, borderRadius: 16, padding: 24, marginBottom: 16, alignItems: "center", gap: 8, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2, borderWidth: 1, borderColor: C.tint + "20" },
  ctaTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: C.text, marginTop: 4 },
  ctaSubtext: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, textAlign: "center", lineHeight: 20 },
  ctaButton: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: C.tint, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, marginTop: 8 },
  ctaButtonText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  linkRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  linkText: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium", color: C.text },
});
