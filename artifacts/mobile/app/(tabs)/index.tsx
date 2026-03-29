import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  ImageBackground,
  Dimensions,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAppContext } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import Colors from "@/constants/colors";

const C = Colors.light;
const { width: SCREEN_WIDTH } = Dimensions.get("window");

const QUICK_LINKS = [
  { key: "analyzer", label: "AI Impact", icon: "search" as const, color: "#3B82F6", bg: "#3B82F610", route: "/(tabs)/analyzer" as const },
  { key: "transformation", label: "AI Proof", icon: "refresh-cw" as const, color: "#8B5CF6", bg: "#8B5CF610", route: "/(tabs)/transformation" as const },
  { key: "emerging", label: "Person AI ize", icon: "star" as const, color: "#F59E0B", bg: "#F59E0B10", route: "/(tabs)/emerging" as const },
  { key: "cart", label: "Cart", icon: "shopping-cart" as const, color: "#22C55E", bg: "#22C55E10", route: "/(tabs)/cart" as const },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { cartItems } = useAppContext();
  const { logout } = useAuth();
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
  sectionTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 16 },
  iconGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 16 },
  iconCard: { width: (SCREEN_WIDTH - 40 - 12) / 2 - 1, backgroundColor: C.surface, borderRadius: 16, paddingVertical: 24, alignItems: "center", gap: 12, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 6, elevation: 1 },
  iconCircle: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  iconBadge: { position: "absolute", top: -2, right: -6, backgroundColor: "#EF4444", borderRadius: 8, minWidth: 16, height: 16, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
  iconBadgeText: { color: "#fff", fontSize: 9, fontWeight: "700" },
  iconLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
});
