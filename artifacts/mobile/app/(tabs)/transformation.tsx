import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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

interface TrainingTierProps {
  tier: string;
  content: string;
  itemKey: string;
  completed: boolean;
  onToggle: () => void;
  icon: "book-open" | "code" | "award";
  color: string;
  isRecommended: boolean;
}

function TrainingTier({ tier, content, itemKey, completed, onToggle, icon, color, isRecommended }: TrainingTierProps) {
  return (
    <View style={[styles.tierCard, isRecommended && styles.tierCardRecommended]}>
      <View style={styles.tierHeader}>
        <View style={[styles.tierIcon, { backgroundColor: color + "15" }]}>
          <Feather name={icon} size={18} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.tierTitle}>{tier}</Text>
          {isRecommended && (
            <Text style={styles.recommendedLabel}>Recommended for you</Text>
          )}
        </View>
        <TouchableOpacity onPress={onToggle} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <View style={[styles.checkbox, completed && styles.checkboxChecked]}>
            {completed && <Feather name="check" size={14} color="#fff" />}
          </View>
        </TouchableOpacity>
      </View>
      <Text style={styles.tierContent}>{content}</Text>
    </View>
  );
}

export default function TransformationScreen() {
  const insets = useSafeAreaInsets();
  const { selectedRoleId, experienceLevel, toggleCompletedItem, isItemCompleted, addToCart, isInCart } = useAppContext();
  const { data: roles } = useListRoles();
  const selectedRole = roles?.find((r) => r.id === selectedRoleId);

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  const handleAddToCart = () => {
    if (!selectedRole) return;
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addToCart({
      id: `role-plan-${selectedRole.id}`,
      name: `${selectedRole.name} Training`,
      description: `Complete training plan for ${selectedRole.transformedRole || selectedRole.name}`,
      price: 249.99,
      type: "role-training",
    });
  };

  if (!selectedRole) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top + webTopPad }]}>
        <Feather name="search" size={48} color={C.tabIconDefault} />
        <Text style={styles.emptyTitle}>No Role Selected</Text>
        <Text style={styles.emptyText}>
          Go to the AI Impact tab to select and analyze your current IT role first.
        </Text>
      </View>
    );
  }

  const isHighRisk = selectedRole.riskLevel === "High";
  const plan = selectedRole.trainingPlan;
  const inCart = isInCart(`role-plan-${selectedRole.id}`);

  const tiers = [
    { tier: "Beginner", content: plan.beginner, icon: "book-open" as const, color: "#22C55E" },
    { tier: "Intermediate", content: plan.intermediate, icon: "code" as const, color: "#F59E0B" },
    { tier: "Advanced", content: plan.advanced, icon: "award" as const, color: "#8B5CF6" },
  ];

  const completedCount = tiers.filter((t) => isItemCompleted(`role-${selectedRoleId}-${t.tier}`)).length;
  const progressPercent = Math.round((completedCount / tiers.length) * 100);

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + webTopPad }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 + webBottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Role Transformation</Text>
      <Text style={styles.subtitle}>Your path forward in the AI era</Text>

      <View style={[styles.statusCard, { backgroundColor: getRiskBg(selectedRole.riskLevel) }]}>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Current Role</Text>
          <Text style={styles.statusValue}>{selectedRole.name}</Text>
        </View>
        <View style={[styles.riskBadge, { backgroundColor: getRiskColor(selectedRole.riskLevel) + "20" }]}>
          <View style={[styles.riskDot, { backgroundColor: getRiskColor(selectedRole.riskLevel) }]} />
          <Text style={[styles.riskText, { color: getRiskColor(selectedRole.riskLevel) }]}>
            {selectedRole.riskLevel} Risk
          </Text>
        </View>
      </View>

      {isHighRisk ? (
        <View style={styles.highRiskCard}>
          <Feather name="alert-triangle" size={32} color={C.riskHigh} />
          <Text style={styles.highRiskTitle}>Role Likely to Be Replaced</Text>
          <Text style={styles.highRiskText}>
            This role has a high probability of being automated by AI. We recommend exploring
            emerging AI-driven roles and their training paths.
          </Text>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.transformHeader}>
            <Feather name="arrow-right-circle" size={24} color={C.tint} />
            <View style={{ flex: 1 }}>
              <Text style={styles.transformLabel}>Transformed Role</Text>
              <Text style={styles.transformName}>{selectedRole.transformedRole}</Text>
            </View>
          </View>
          {selectedRole.transformedDescription && (
            <Text style={styles.transformDesc}>{selectedRole.transformedDescription}</Text>
          )}
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Feather name="book" size={20} color={C.tint} />
          <Text style={styles.cardTitle}>Training Plan</Text>
          <Text style={styles.expBadge}>{experienceLevel}</Text>
        </View>

        <View style={styles.personalNote}>
          <Feather name="info" size={14} color={C.tint} />
          <Text style={styles.personalNoteText}>
            Based on your {experienceLevel.toLowerCase()} experience level, we recommend starting with the {experienceLevel} tier below.
          </Text>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
        <Text style={styles.progressText}>{progressPercent}% Complete</Text>

        {tiers.map((t) => (
          <TrainingTier
            key={t.tier}
            tier={t.tier}
            content={t.content}
            itemKey={`role-${selectedRoleId}-${t.tier}`}
            completed={isItemCompleted(`role-${selectedRoleId}-${t.tier}`)}
            onToggle={() => {
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleCompletedItem(`role-${selectedRoleId}-${t.tier}`);
            }}
            icon={t.icon}
            color={t.color}
            isRecommended={t.tier === experienceLevel}
          />
        ))}
      </View>

      <TouchableOpacity
        style={[styles.buyBtn, inCart && styles.buyBtnAdded]}
        onPress={() => !inCart && handleAddToCart()}
        activeOpacity={inCart ? 1 : 0.7}
      >
        <Feather name={inCart ? "check" : "shopping-cart"} size={18} color="#fff" />
        <Text style={styles.buyBtnText}>{inCart ? "Added to Cart" : "Add to Cart"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background, paddingHorizontal: 20 },
  emptyContainer: { flex: 1, backgroundColor: C.background, alignItems: "center", justifyContent: "center", paddingHorizontal: 40, gap: 12 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_600SemiBold", color: C.text },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, textAlign: "center", lineHeight: 22 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text, marginTop: 16 },
  subtitle: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 4, marginBottom: 24 },
  statusCard: { borderRadius: 16, padding: 20, marginBottom: 16 },
  statusRow: { marginBottom: 12 },
  statusLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textSecondary },
  statusValue: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  riskBadge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
  riskDot: { width: 8, height: 8, borderRadius: 4 },
  riskText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  highRiskCard: { backgroundColor: C.riskHighBg, borderRadius: 16, padding: 24, marginBottom: 16, alignItems: "center", gap: 8, borderWidth: 1, borderColor: C.riskHigh + "30" },
  highRiskTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.riskHigh },
  highRiskText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, textAlign: "center", lineHeight: 22 },
  card: { backgroundColor: C.surface, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  transformHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  transformLabel: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textSecondary },
  transformName: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.tint },
  transformDesc: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 22 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.text, flex: 1 },
  expBadge: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.tint, backgroundColor: C.tint + "15", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, overflow: "hidden" },
  progressBar: { height: 6, backgroundColor: C.background, borderRadius: 3, marginBottom: 4, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: C.success, borderRadius: 3 },
  progressText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textSecondary, marginBottom: 16 },
  personalNote: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: C.tint + "08", padding: 12, borderRadius: 10, marginBottom: 12 },
  personalNoteText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", color: C.tint, lineHeight: 18 },
  tierCard: { backgroundColor: C.background, borderRadius: 12, padding: 16, marginBottom: 12 },
  tierCardRecommended: { borderWidth: 2, borderColor: C.tint + "40", backgroundColor: C.tint + "05" },
  tierHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 },
  tierIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  tierTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  recommendedLabel: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.tint },
  tierContent: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 20 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: C.border, alignItems: "center", justifyContent: "center" },
  checkboxChecked: { backgroundColor: C.success, borderColor: C.success },
  buyBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: C.tintDark, borderRadius: 12, paddingVertical: 16, marginBottom: 16 },
  buyBtnAdded: { backgroundColor: C.success },
  buyBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
