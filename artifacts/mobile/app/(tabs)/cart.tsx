import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  Alert,
  KeyboardAvoidingView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAppContext } from "@/contexts/AppContext";
import Colors from "@/constants/colors";

const C = Colors.light;

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { cartItems, removeFromCart, clearCart } = useAppContext();
  const [showPayment, setShowPayment] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [processing, setProcessing] = useState(false);

  const webTopPad = Platform.OS === "web" ? 67 : 0;
  const webBottomPad = Platform.OS === "web" ? 34 : 0;

  const total = cartItems.reduce((sum, item) => sum + item.price, 0);

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, "").slice(0, 16);
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(" ") : cleaned;
  };

  const formatExpiry = (text: string) => {
    const cleaned = text.replace(/\D/g, "").slice(0, 4);
    if (cleaned.length > 2) return cleaned.slice(0, 2) + "/" + cleaned.slice(2);
    return cleaned;
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setShowPayment(true);
  };

  const handlePayment = () => {
    if (!cardNumber || !expiry || !cvv || !cardName) {
      Alert.alert("Missing Information", "Please fill in all payment fields.");
      return;
    }
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setShowPayment(false);
      clearCart();
      setCardNumber("");
      setExpiry("");
      setCvv("");
      setCardName("");
      Alert.alert("Payment Successful", "Your training plans have been purchased successfully!");
    }, 2000);
  };

  if (cartItems.length === 0 && !showPayment) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top + webTopPad }]}>
        <View style={styles.emptyIconBg}>
          <Feather name="shopping-cart" size={48} color={C.tabIconDefault} />
        </View>
        <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
        <Text style={styles.emptyText}>
          Add training plans from the AI Proof or PersonAIize tabs to get started.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={[styles.container, { paddingTop: insets.top + webTopPad }]}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 + webBottomPad }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Shopping Cart</Text>
        <Text style={styles.subtitle}>{cartItems.length} item{cartItems.length !== 1 ? "s" : ""}</Text>

        {cartItems.map((item) => (
          <View key={item.id} style={styles.cartItem}>
            <View style={styles.cartItemIcon}>
              <Feather
                name={item.type === "personaize" ? "star" : item.type === "emerging-training" ? "zap" : "book"}
                size={20}
                color={C.tint}
              />
            </View>
            <View style={styles.cartItemInfo}>
              <Text style={styles.cartItemName}>{item.name}</Text>
              <Text style={styles.cartItemDesc} numberOfLines={2}>{item.description}</Text>
            </View>
            <View style={styles.cartItemRight}>
              <Text style={styles.cartItemPrice}>${item.price.toFixed(2)}</Text>
              <TouchableOpacity
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  removeFromCart(item.id);
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Feather name="trash-2" size={18} color={C.riskHigh} />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {!showPayment ? (
          <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout} activeOpacity={0.7}>
            <Feather name="credit-card" size={18} color="#fff" />
            <Text style={styles.checkoutBtnText}>Proceed to Payment</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.paymentCard}>
            <View style={styles.paymentHeader}>
              <Feather name="lock" size={18} color={C.tint} />
              <Text style={styles.paymentTitle}>Payment Details</Text>
            </View>

            <Text style={styles.inputLabel}>Cardholder Name</Text>
            <TextInput
              style={styles.input}
              value={cardName}
              onChangeText={setCardName}
              placeholder="John Doe"
              placeholderTextColor={C.tabIconDefault}
              autoCapitalize="words"
            />

            <Text style={styles.inputLabel}>Card Number</Text>
            <View style={styles.cardInputRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={formatCardNumber(cardNumber)}
                onChangeText={(t) => setCardNumber(t.replace(/\s/g, ""))}
                placeholder="1234 5678 9012 3456"
                placeholderTextColor={C.tabIconDefault}
                keyboardType="numeric"
                maxLength={19}
              />
              <View style={styles.cardIcons}>
                <Feather name="credit-card" size={20} color={C.textSecondary} />
              </View>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Expiry</Text>
                <TextInput
                  style={styles.input}
                  value={formatExpiry(expiry)}
                  onChangeText={(t) => setExpiry(t.replace(/\D/g, ""))}
                  placeholder="MM/YY"
                  placeholderTextColor={C.tabIconDefault}
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>
              <View style={{ width: 16 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>CVV</Text>
                <TextInput
                  style={styles.input}
                  value={cvv}
                  onChangeText={(t) => setCvv(t.replace(/\D/g, "").slice(0, 4))}
                  placeholder="123"
                  placeholderTextColor={C.tabIconDefault}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.payBtn, processing && styles.payBtnDisabled]}
              onPress={handlePayment}
              activeOpacity={0.7}
              disabled={processing}
            >
              <Feather name={processing ? "loader" : "check"} size={18} color="#fff" />
              <Text style={styles.payBtnText}>
                {processing ? "Processing..." : `Pay $${total.toFixed(2)}`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setShowPayment(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <View style={styles.secureNote}>
              <Feather name="shield" size={14} color={C.success} />
              <Text style={styles.secureNoteText}>
                Your payment information is secure and encrypted
              </Text>
            </View>
          </View>
        )}

        {cartItems.length > 0 && !showPayment && (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => {
              Alert.alert("Clear Cart", "Remove all items from your cart?", [
                { text: "Cancel", style: "cancel" },
                { text: "Clear", style: "destructive", onPress: clearCart },
              ]);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.clearBtnText}>Clear Cart</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background, paddingHorizontal: 20 },
  emptyContainer: { flex: 1, backgroundColor: C.background, alignItems: "center", justifyContent: "center", paddingHorizontal: 40, gap: 12 },
  emptyIconBg: { width: 96, height: 96, borderRadius: 48, backgroundColor: C.background, alignItems: "center", justifyContent: "center", marginBottom: 8, borderWidth: 2, borderColor: C.border },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_600SemiBold", color: C.text },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, textAlign: "center", lineHeight: 22 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", color: C.text, marginTop: 16 },
  subtitle: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 4, marginBottom: 24 },
  cartItem: { flexDirection: "row", alignItems: "center", backgroundColor: C.surface, borderRadius: 14, padding: 16, marginBottom: 10, gap: 14, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 1, shadowRadius: 4, elevation: 1 },
  cartItemIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.tint + "12", alignItems: "center", justifyContent: "center" },
  cartItemInfo: { flex: 1 },
  cartItemName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  cartItemDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textSecondary, marginTop: 2 },
  cartItemRight: { alignItems: "flex-end", gap: 10 },
  cartItemPrice: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.tint },
  totalCard: { backgroundColor: C.surface, borderRadius: 16, padding: 20, marginTop: 8, marginBottom: 16, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  totalLabel: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.textSecondary },
  totalValue: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.text },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 12 },
  grandTotalLabel: { fontSize: 17, fontFamily: "Inter_700Bold", color: C.text },
  grandTotalValue: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.tint },
  checkoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: C.tint, borderRadius: 14, paddingVertical: 16, marginBottom: 12 },
  checkoutBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  paymentCard: { backgroundColor: C.surface, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: C.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 1, shadowRadius: 8, elevation: 2 },
  paymentHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
  paymentTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: C.text },
  inputLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary, marginBottom: 6 },
  input: { backgroundColor: C.background, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_500Medium", color: C.text, borderWidth: 1, borderColor: C.border, marginBottom: 14 },
  cardInputRow: { flexDirection: "row", alignItems: "center" },
  cardIcons: { position: "absolute", right: 14, top: 12 },
  row: { flexDirection: "row" },
  payBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#22C55E", borderRadius: 14, paddingVertical: 16, marginTop: 4, marginBottom: 8 },
  payBtnDisabled: { opacity: 0.6 },
  payBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  cancelBtn: { alignItems: "center", paddingVertical: 12 },
  cancelBtnText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.textSecondary },
  secureNote: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 8 },
  secureNoteText: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.success },
  clearBtn: { alignItems: "center", paddingVertical: 12, marginBottom: 16 },
  clearBtnText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.riskHigh },
});
