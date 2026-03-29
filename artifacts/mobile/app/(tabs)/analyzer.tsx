import { useState } from "react";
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
import * as Haptics from "expo-haptics";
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

function getRiskIcon(level: string): "alert-triangle" | "alert-circle" | "check-circle" {
  if (level === "High") return "alert-triangle";
  if (level === "Medium") return "alert-circle";
  return "check-circle";
}

export default function AnalyzerScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedRoleId, setSelectedRoleId } = useAppContext();
  const { data: roles, isLoading } = useListRoles();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  const selectedRole = roles?.find((r) => r.id === selectedRoleId);

  const handleAnalyze = () => {
    if (selectedRoleId && selectedRole) {
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setAnalyzed(true);
    }
  };

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + webTopPad }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 + webBottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>AI Impact Analyzer</Text>
      <Text style={styles.subtitle}>Find out how AI impacts your current role</Text>

      {isLoading ? (
        <ActivityIndicator size="large" color={C.tint} style={{ marginTop: 40 }} />
      ) : (
        <>
          <View style={styles.card}>
            <Text style={styles.label}>Select Your Role</Text>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => setPickerOpen(!pickerOpen)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.pickerText, !selectedRole && { color: C.tabIconDefault }]}
              >
                {selectedRole?.name || "Choose a role..."}
              </Text>
              <Feather
                name={pickerOpen ? "chevron-up" : "chevron-down"}
                size={20}
                color={C.textSecondary}
              />
            </TouchableOpacity>
            {pickerOpen && (
              <View style={styles.dropdownList}>
                {roles?.map((role) => (
                  <TouchableOpacity
                    key={role.id}
                    style={[
                      styles.dropdownItem,
                      selectedRoleId === role.id && styles.dropdownItemActive,
                    ]}
                    onPress={() => {
                      setSelectedRoleId(role.id);
                      setPickerOpen(false);
                      setAnalyzed(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownText,
                        selectedRoleId === role.id && styles.dropdownTextActive,
                      ]}
                    >
                      {role.name}
                    </Text>
                    {selectedRoleId === role.id && (
                      <Feather name="check" size={18} color={C.tint} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity
              style={[styles.analyzeBtn, !selectedRoleId && styles.analyzeBtnDisabled]}
              onPress={handleAnalyze}
              disabled={!selectedRoleId}
              activeOpacity={0.7}
            >
              <Feather name="zap" size={18} color="#fff" />
              <Text style={styles.analyzeBtnText}>Analyze</Text>
            </TouchableOpacity>
          </View>

          {analyzed && selectedRole && (
            <View style={styles.resultCard}>
              <View style={[styles.riskHeader, { backgroundColor: getRiskBg(selectedRole.riskLevel) }]}>
                <Feather
                  name={getRiskIcon(selectedRole.riskLevel)}
                  size={32}
                  color={getRiskColor(selectedRole.riskLevel)}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.riskLabel}>Risk Level</Text>
                  <Text style={[styles.riskValue, { color: getRiskColor(selectedRole.riskLevel) }]}>
                    {selectedRole.riskLevel}
                  </Text>
                </View>
              </View>

              <Text style={styles.explanationTitle}>Analysis</Text>
              <Text style={styles.explanation}>{selectedRole.explanation}</Text>

              {selectedRole.transformedRole && (
                <View style={styles.transformPreview}>
                  <Feather name="arrow-right-circle" size={18} color={C.tint} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.transformLabel}>Transformed Role</Text>
                    <Text style={styles.transformName}>{selectedRole.transformedRole}</Text>
                  </View>
                </View>
              )}

              {selectedRole.riskLevel === "High" ? (
                <TouchableOpacity
                  style={[styles.nextBtn, styles.personAIizeBtn]}
                  onPress={() => router.push("/(tabs)/emerging")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.nextBtnText}>Person AI ize</Text>
                  <Feather name="star" size={18} color="#fff" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.nextBtn}
                  onPress={() => router.push("/(tabs)/transformation")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.nextBtnText}>Evolve</Text>
                  <Feather name="arrow-right" size={18} color="#fff" />
                </TouchableOpacity>
              )}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background, paddingHorizontal: 20 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text, marginTop: 16 },
  subtitle: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 4, marginBottom: 24 },
  card: { backgroundColor: C.surface, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary, marginBottom: 8 },
  picker: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.background, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: C.border },
  pickerText: { fontSize: 15, fontFamily: "Inter_500Medium", color: C.text },
  dropdownList: { marginTop: 8, borderRadius: 12, backgroundColor: C.background, overflow: "hidden" },
  dropdownItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  dropdownItemActive: { backgroundColor: C.tint + "10" },
  dropdownText: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.text },
  dropdownTextActive: { fontFamily: "Inter_600SemiBold", color: C.tint },
  analyzeBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: C.tint, borderRadius: 12, paddingVertical: 14, marginTop: 16 },
  analyzeBtnDisabled: { backgroundColor: C.tabIconDefault },
  analyzeBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  resultCard: { backgroundColor: C.surface, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  riskHeader: { flexDirection: "row", alignItems: "center", gap: 16, padding: 16, borderRadius: 12, marginBottom: 20 },
  riskLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textSecondary },
  riskValue: { fontSize: 24, fontFamily: "Inter_700Bold" },
  explanationTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 6 },
  explanation: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 22, marginBottom: 16 },
  transformPreview: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.tint + "08", padding: 14, borderRadius: 12, marginBottom: 16 },
  transformLabel: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textSecondary },
  transformName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.tint },
  nextBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: C.tint, borderRadius: 12, paddingVertical: 14 },
  personAIizeBtn: { backgroundColor: "#F59E0B" },
  nextBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
