import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  ImageBackground,
  Dimensions,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useListRoles } from "@workspace/api-client-react";
import { useAppContext } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const C = Colors.light;
const { width: SCREEN_WIDTH } = Dimensions.get("window");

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

const QUICK_LINKS = [
  { key: "analyzer", label: "AI Impact", icon: "search" as const, color: "#3B82F6", bg: "#3B82F610", route: "/(tabs)/analyzer" as const },
  { key: "transformation", label: "AI Proof", icon: "refresh-cw" as const, color: "#8B5CF6", bg: "#8B5CF610", route: "/(tabs)/transformation" as const },
  { key: "emerging", label: "PersonAIize", icon: "star" as const, color: "#F59E0B", bg: "#F59E0B10", route: "/(tabs)/emerging" as const },
  { key: "cart", label: "Cart", icon: "shopping-cart" as const, color: "#22C55E", bg: "#22C55E10", route: "/(tabs)/cart" as const },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedRoleId, completedItems, cartItems } = useAppContext();
  const { user, logout } = useAuth();
  const { data: roles, isLoading } = useListRoles();
  const selectedRole = roles?.find((r) => r.id === selectedRoleId);
  const cartCount = cartItems.length;

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 + webBottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <ImageBackground
        source={require("@/assets/images/hero-bg.png")}
        style={[styles.heroBg, { paddingTop: insets.top + webTopPad + 20 }]}
        imageStyle={styles.heroImage}
        resizeMode="cover"
      >
        <View style={styles.heroOverlay} />
        <View style={styles.heroTopRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>
              Hi, {user?.name?.split(" ")[0] || "there"}
            </Text>
            <Text style={styles.subtitle}>Your IT career</Text>
          </View>
          <TouchableOpacity
            style={styles.cartIconBtn}
            onPress={() => router.push("/(tabs)/cart")}
            activeOpacity={0.7}
          >
            <Feather name="shopping-cart" size={22} color="#fff" />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount > 9 ? "9+" : cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={logout}
            activeOpacity={0.7}
          >
            <Feather name="log-out" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </ImageBackground>

      <View style={styles.content}>
        {isLoading ? (
          <ActivityIndicator size="large" color={C.tint} style={{ marginTop: 40 }} />
        ) : (
          <>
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
                <Text style={styles.ctaTitle}>AI Impact</Text>
                <Text style={styles.ctaSubtext}>
                  Select your IT role to see how AI will impact your career
                </Text>
                <View style={styles.ctaButton}>
                  <Text style={styles.ctaButtonText}>Get Started</Text>
                  <Feather name="arrow-right" size={16} color="#fff" />
                </View>
              </TouchableOpacity>
            )}

            <Text style={styles.sectionTitle}>Quick Links</Text>
            <View style={styles.iconGrid}>
              {QUICK_LINKS.map((link) => (
                <TouchableOpacity
                  key={link.key}
                  style={styles.iconCard}
                  onPress={() => router.push(link.route)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconCircle, { backgroundColor: link.bg }]}>
                    <Feather name={link.icon} size={24} color={link.color} />
                    {link.key === "cart" && cartCount > 0 && (
                      <View style={styles.iconBadge}>
                        <Text style={styles.iconBadgeText}>{cartCount}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.iconLabel}>{link.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0e1a" },
  heroBg: { width: SCREEN_WIDTH, paddingHorizontal: 20, paddingBottom: 40 },
  heroImage: { width: "100%", height: "100%" },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.35)" },
  heroTopRow: { flexDirection: "row", alignItems: "flex-start", zIndex: 1, gap: 10 },
  greeting: { fontSize: 28, fontFamily: "Inter_700Bold", color: "#fff", marginTop: 16 },
  subtitle: { fontSize: 16, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginTop: 4 },
  cartIconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", marginTop: 16 },
  cartBadge: { position: "absolute", top: -2, right: -2, backgroundColor: "#EF4444", borderRadius: 10, minWidth: 18, height: 18, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  cartBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  logoutBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", marginTop: 16 },
  content: { paddingHorizontal: 20, marginTop: -16, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: C.background, paddingTop: 24 },
  card: { backgroundColor: C.surface, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.text },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary, marginBottom: 8 },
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
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 16 },
  iconGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 16 },
  iconCard: { width: (SCREEN_WIDTH - 40 - 12) / 2 - 1, backgroundColor: C.surface, borderRadius: 16, paddingVertical: 24, alignItems: "center", gap: 12, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6, elevation: 1 },
  iconCircle: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  iconBadge: { position: "absolute", top: -2, right: -6, backgroundColor: "#EF4444", borderRadius: 8, minWidth: 16, height: 16, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
  iconBadgeText: { color: "#fff", fontSize: 9, fontWeight: "700" },
  iconLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
});
