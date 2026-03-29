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
import * as Haptics from "expo-haptics";
import { useListEmergingRoles } from "@workspace/api-client-react";
import { useAppContext } from "@/contexts/AppContext";
import Colors from "@/constants/colors";

const C = Colors.light;

const roleIcons: Record<string, "cpu" | "check-square" | "database"> = {
  "AI Product Strategist": "cpu",
  "AI QA Engineer": "check-square",
  "AI Data Pipeline Architect": "database",
};

const PERSONAIZE_PLANS = [
  {
    id: "personaize-career-coaching",
    name: "PersonAIize Career Coaching",
    description: "1-on-1 AI career coaching sessions tailored to your role and goals",
    price: 149.99,
  },
  {
    id: "personaize-skills-assessment",
    name: "PersonAIize Skills Assessment",
    description: "Comprehensive AI readiness assessment with personalized roadmap",
    price: 79.99,
  },
  {
    id: "personaize-resume-optimizer",
    name: "PersonAIize Resume Optimizer",
    description: "AI-powered resume optimization for emerging tech roles",
    price: 49.99,
  },
];

export default function EmergingScreen() {
  const insets = useSafeAreaInsets();
  const { experienceLevel, toggleCompletedItem, isItemCompleted, addToCart, isInCart } = useAppContext();
  const { data: emergingRoles, isLoading } = useListEmergingRoles();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [personaizeExpanded, setPersonaizeExpanded] = useState(false);

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  const handleAddToCart = (roleId: number, roleName: string) => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addToCart({
      id: `emerging-plan-${roleId}`,
      name: `${roleName} Training`,
      description: `Complete training plan for ${roleName}`,
      price: 199.99,
      type: "emerging-training",
    });
  };

  const handleAddPersonaize = (plan: typeof PERSONAIZE_PLANS[0]) => {
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addToCart({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      price: plan.price,
      type: "personaize",
    });
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + webTopPad }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 + webBottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Person AI ize</Text>
      <Text style={styles.subtitle}>Top AI-driven careers to explore</Text>

      <TouchableOpacity
        style={[styles.personaizeCard, personaizeExpanded && styles.personaizeCardExpanded]}
        onPress={() => {
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setPersonaizeExpanded(!personaizeExpanded);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.personaizeHeader}>
          <View style={styles.personaizeIconBg}>
            <Feather name="zap" size={22} color="#8B5CF6" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.personaizeName}>Person AI ize</Text>
            <Text style={styles.personaizeSubtext}>Personalized AI career services</Text>
          </View>
          <Feather
            name={personaizeExpanded ? "chevron-up" : "chevron-down"}
            size={20}
            color={C.textSecondary}
          />
        </View>
      </TouchableOpacity>

      {personaizeExpanded && (
        <View style={styles.personaizeExpSection}>
          {PERSONAIZE_PLANS.map((plan) => {
            const inCart = isInCart(plan.id);
            return (
              <View key={plan.id} style={styles.personaizePlanCard}>
                <View style={styles.personaizePlanInfo}>
                  <Text style={styles.personaizePlanName}>{plan.name}</Text>
                  <Text style={styles.personaizePlanDesc}>{plan.description}</Text>
                  <Text style={styles.personaizePlanPrice}>${plan.price.toFixed(2)}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.addCartMiniBtn, inCart && styles.addCartMiniBtnAdded]}
                  onPress={() => !inCart && handleAddPersonaize(plan)}
                  activeOpacity={inCart ? 1 : 0.7}
                >
                  <Feather name={inCart ? "check" : "shopping-cart"} size={14} color="#fff" />
                  <Text style={styles.addCartMiniBtnText}>{inCart ? "Added" : "Buy"}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}

      {isLoading ? (
        <ActivityIndicator size="large" color={C.tint} style={{ marginTop: 40 }} />
      ) : (
        emergingRoles?.map((role) => {
          const isExpanded = expandedId === role.id;
          const icon = roleIcons[role.name] || "star";
          const inCart = isInCart(`emerging-plan-${role.id}`);
          return (
            <View key={role.id}>
              <TouchableOpacity
                style={[styles.roleCard, isExpanded && styles.roleCardExpanded]}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setExpandedId(isExpanded ? null : role.id);
                }}
                activeOpacity={0.7}
              >
                <View style={styles.roleHeader}>
                  <View style={styles.roleIconBg}>
                    <Feather name={icon} size={20} color={C.tint} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.roleName}>{role.name}</Text>
                    <Text style={styles.roleSubtext} numberOfLines={isExpanded ? undefined : 2}>
                      {role.description}
                    </Text>
                  </View>
                  <Feather
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={20}
                    color={C.textSecondary}
                  />
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.expandedSection}>
                  <View style={styles.skillsCard}>
                    <View style={styles.sectionHeader}>
                      <Feather name="tool" size={16} color={C.tint} />
                      <Text style={styles.sectionTitle}>Required Skills</Text>
                    </View>
                    <View style={styles.skillsGrid}>
                      {role.skills.map((skill, i) => (
                        <View key={i} style={styles.skillChip}>
                          <Text style={styles.skillText}>{skill}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.trainingCard}>
                    <View style={styles.sectionHeader}>
                      <Feather name="book" size={16} color={C.tint} />
                      <Text style={styles.sectionTitle}>Training Plan</Text>
                      <Text style={styles.expBadge}>{experienceLevel}</Text>
                    </View>

                    <View style={styles.personalNote}>
                      <Feather name="info" size={14} color={C.tint} />
                      <Text style={styles.personalNoteText}>
                        Start with the {experienceLevel} tier based on your experience level.
                      </Text>
                    </View>

                    {(["beginner", "intermediate", "advanced"] as const).map((tier) => {
                      const itemKey = `emerging-${role.id}-${tier}`;
                      const completed = isItemCompleted(itemKey);
                      const icons = { beginner: "book-open" as const, intermediate: "code" as const, advanced: "award" as const };
                      const colors = { beginner: "#22C55E", intermediate: "#F59E0B", advanced: "#8B5CF6" };
                      const tierLabel = tier.charAt(0).toUpperCase() + tier.slice(1);
                      const isRecommended = tierLabel === experienceLevel;
                      return (
                        <View key={tier} style={[styles.tierCard, isRecommended && styles.tierCardRecommended]}>
                          <View style={styles.tierHeader}>
                            <View style={[styles.tierIcon, { backgroundColor: colors[tier] + "15" }]}>
                              <Feather name={icons[tier]} size={16} color={colors[tier]} />
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.tierTitle}>{tierLabel}</Text>
                              {isRecommended && (
                                <Text style={styles.recommendedLabel}>Recommended for you</Text>
                              )}
                            </View>
                            <TouchableOpacity
                              onPress={() => {
                                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                toggleCompletedItem(itemKey);
                              }}
                              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                            >
                              <View style={[styles.checkbox, completed && styles.checkboxChecked]}>
                                {completed && <Feather name="check" size={14} color="#fff" />}
                              </View>
                            </TouchableOpacity>
                          </View>
                          <Text style={styles.tierContent}>{role.trainingPlan[tier]}</Text>
                        </View>
                      );
                    })}
                  </View>

                  <TouchableOpacity
                    style={[styles.buyBtn, inCart && styles.buyBtnAdded]}
                    onPress={() => !inCart && handleAddToCart(role.id, role.name)}
                    activeOpacity={inCart ? 1 : 0.7}
                  >
                    <Feather name={inCart ? "check" : "shopping-cart"} size={18} color="#fff" />
                    <Text style={styles.buyBtnText}>{inCart ? "Added to Cart" : "Add to Cart"}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background, paddingHorizontal: 20 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text, marginTop: 16 },
  subtitle: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 4, marginBottom: 24 },
  personaizeCard: { backgroundColor: "#8B5CF6" + "12", borderRadius: 16, padding: 20, marginBottom: 4, borderWidth: 1, borderColor: "#8B5CF6" + "30" },
  personaizeCardExpanded: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, marginBottom: 0 },
  personaizeHeader: { flexDirection: "row", alignItems: "center", gap: 14 },
  personaizeIconBg: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#8B5CF6" + "20", alignItems: "center", justifyContent: "center" },
  personaizeName: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#8B5CF6" },
  personaizeSubtext: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 2 },
  personaizeExpSection: { backgroundColor: "#8B5CF6" + "08", borderBottomLeftRadius: 16, borderBottomRightRadius: 16, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 16, borderWidth: 1, borderTopWidth: 0, borderColor: "#8B5CF6" + "30" },
  personaizePlanCard: { flexDirection: "row", alignItems: "center", backgroundColor: C.surface, borderRadius: 12, padding: 14, marginBottom: 8, gap: 12 },
  personaizePlanInfo: { flex: 1 },
  personaizePlanName: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  personaizePlanDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 2, lineHeight: 16 },
  personaizePlanPrice: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#8B5CF6", marginTop: 4 },
  addCartMiniBtn: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#8B5CF6", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  addCartMiniBtnAdded: { backgroundColor: C.success },
  addCartMiniBtnText: { color: "#fff", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  roleCard: { backgroundColor: C.surface, borderRadius: 16, padding: 20, marginBottom: 4, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  roleCardExpanded: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, marginBottom: 0 },
  roleHeader: { flexDirection: "row", alignItems: "center", gap: 14 },
  roleIconBg: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.tint + "12", alignItems: "center", justifyContent: "center" },
  roleName: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.text },
  roleSubtext: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 2, lineHeight: 18 },
  expandedSection: { backgroundColor: C.surface, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, paddingHorizontal: 20, paddingBottom: 20, marginBottom: 12, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  skillsCard: { marginTop: 8 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, flex: 1 },
  skillsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  skillChip: { backgroundColor: C.tint + "10", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  skillText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.tint },
  trainingCard: { marginTop: 20 },
  expBadge: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.tint, backgroundColor: C.tint + "15", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, overflow: "hidden" },
  personalNote: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: C.tint + "08", padding: 12, borderRadius: 10, marginBottom: 12 },
  personalNoteText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", color: C.tint, lineHeight: 18 },
  tierCard: { backgroundColor: C.background, borderRadius: 12, padding: 14, marginBottom: 8 },
  tierCardRecommended: { borderWidth: 2, borderColor: C.tint + "40", backgroundColor: C.tint + "05" },
  tierHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 },
  tierIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  tierTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  recommendedLabel: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.tint },
  tierContent: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 20 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: C.border, alignItems: "center", justifyContent: "center" },
  checkboxChecked: { backgroundColor: C.success, borderColor: C.success },
  buyBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: C.tintDark, borderRadius: 12, paddingVertical: 14, marginTop: 8 },
  buyBtnAdded: { backgroundColor: C.success },
  buyBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
