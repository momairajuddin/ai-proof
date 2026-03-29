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

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedRoleId, completedItems, cartItems } = useAppContext();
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
        style={[styles.heroBg, { paddingTop: insets.top + webTopPad + 30 }]}
        imageStyle={styles.heroImage}
        resizeMode="cover"
      >
        <View style={styles.heroOverlay} />
        <View style={styles.heroTopRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>AI Proof</Text>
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
                <Text style={styles.linkText}>AI Impact</Text>
                <Feather name="chevron-right" size={18} color={C.tabIconDefault} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.linkRow}
                onPress={() => router.push("/(tabs)/transformation")}
              >
                <Feather name="refresh-cw" size={18} color={C.textSecondary} />
                <Text style={styles.linkText}>AI Proof</Text>
                <Feather name="chevron-right" size={18} color={C.tabIconDefault} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.linkRow}
                onPress={() => router.push("/(tabs)/emerging")}
              >
                <Feather name="star" size={18} color={C.textSecondary} />
                <Text style={styles.linkText}>PersonAIize</Text>
                <Feather name="chevron-right" size={18} color={C.tabIconDefault} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.linkRow, { borderBottomWidth: 0 }]}
                onPress={() => router.push("/(tabs)/cart")}
              >
                <Feather name="shopping-cart" size={18} color={C.textSecondary} />
                <Text style={styles.linkText}>Shopping Cart</Text>
                {cartCount > 0 && (
                  <View style={styles.linkBadge}>
                    <Text style={styles.linkBadgeText}>{cartCount}</Text>
                  </View>
                )}
                <Feather name="chevron-right" size={18} color={C.tabIconDefault} />
              </TouchableOpacity>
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
  heroTopRow: { flexDirection: "row", alignItems: "flex-start", zIndex: 1 },
  greeting: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#fff", marginTop: 16 },
  subtitle: { fontSize: 16, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginTop: 4 },
  cartIconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", marginTop: 16 },
  cartBadge: { position: "absolute", top: -2, right: -2, backgroundColor: "#EF4444", borderRadius: 10, minWidth: 18, height: 18, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  cartBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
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
  linkRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  linkText: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium", color: C.text },
  linkBadge: { backgroundColor: C.tint, borderRadius: 10, minWidth: 20, height: 20, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  linkBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
});
