import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fetch } from "expo/fetch";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { ChatBubble } from "@/components/ChatBubble";
import { useColors } from "@/hooks/useColors";
import { ChatMessage } from "@/types";

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm ShopNear AI. I can help you find the best products, compare prices, suggest alternatives, and warn you about scams. What are you shopping for today?",
  timestamp: Date.now(),
};

const QUICK = [
  "Compare iPhone vs Samsung",
  "Gaming setup under $500",
  "Best budget headphones",
  "Is this a trusted store?",
];

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef(false);

  async function sendMessage(text?: string) {
    const msgText = (text ?? input).trim();
    if (!msgText || streaming) return;
    setInput("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: msgText,
      timestamp: Date.now(),
    };
    const aiId = (Date.now() + 1).toString();
    const aiMsg: ChatMessage = {
      id: aiId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages([...updatedMessages, aiMsg]);
    setStreaming(true);
    abortRef.current = false;

    const history = updatedMessages
      .filter((m) => m.role === "user" || (m.role === "assistant" && m.content))
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        if (abortRef.current) break;
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                full += data.content;
                const captured = full;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === aiId ? { ...m, content: captured } : m
                  )
                );
              }
            } catch {}
          }
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiId
            ? {
                ...m,
                content:
                  "Sorry, I couldn't respond. Please add your OpenAI API key to the environment.",
              }
            : m
        )
      );
    } finally {
      setStreaming(false);
    }
  }

  return (
    <AnimatedBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <View
          style={[
            styles.container,
            { paddingTop: isWeb ? 67 : insets.top },
          ]}
        >
          {/* Header */}
          <View
            style={[styles.header, { borderBottomColor: colors.border }]}
          >
            <View
              style={[styles.avatar, { backgroundColor: colors.primary }]}
            >
              <MaterialCommunityIcons
                name="robot-excited-outline"
                size={18}
                color="#fff"
              />
            </View>
            <View style={styles.headerInfo}>
              <Text
                style={[styles.headerTitle, { color: colors.foreground }]}
              >
                ShopNear AI
              </Text>
              <View style={styles.statusRow}>
                <View
                  style={[styles.statusDot, { backgroundColor: colors.success }]}
                />
                <Text
                  style={[styles.statusText, { color: colors.mutedForeground }]}
                >
                  Online
                </Text>
              </View>
            </View>
          </View>

          {/* Messages */}
          <FlatList
            data={[...messages].reverse()}
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => <ChatBubble message={item} />}
            inverted
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.msgList}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              streaming ? (
                <View style={styles.typingRow}>
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: colors.primary, width: 28, height: 28, borderRadius: 14 },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="robot-excited-outline"
                      size={13}
                      color="#fff"
                    />
                  </View>
                  <View
                    style={[
                      styles.typingBubble,
                      {
                        backgroundColor: colors.glassBackground,
                        borderColor: colors.glassBorder,
                        borderRadius: 18,
                      },
                    ]}
                  >
                    <ActivityIndicator size="small" color={colors.primary} />
                  </View>
                </View>
              ) : null
            }
          />

          {/* Quick suggestions */}
          {messages.length <= 1 && (
            <View style={styles.quickWrap}>
              {QUICK.map((q) => (
                <Pressable
                  key={q}
                  onPress={() => sendMessage(q)}
                  style={[
                    styles.quickChip,
                    {
                      backgroundColor: colors.glassBackground,
                      borderColor: colors.glassBorder,
                      borderRadius: 16,
                    },
                  ]}
                >
                  <Text
                    style={[styles.quickText, { color: colors.foreground }]}
                  >
                    {q}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Input bar */}
          <View
            style={[
              styles.inputBar,
              {
                borderTopColor: colors.border,
                paddingBottom: isWeb ? 34 : insets.bottom + 8,
              },
            ]}
          >
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.foreground,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: 24,
                },
              ]}
              value={input}
              onChangeText={setInput}
              placeholder="Ask about products, prices, stores..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              maxLength={500}
              onSubmitEditing={() => sendMessage()}
            />
            <Pressable
              style={[
                styles.sendBtn,
                {
                  backgroundColor: input.trim()
                    ? colors.foreground
                    : colors.muted,
                  borderRadius: 22,
                },
              ]}
              onPress={() => sendMessage()}
              disabled={!input.trim() || streaming}
            >
              <Ionicons name="send" size={18} color={colors.background} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </AnimatedBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: {},
  headerTitle: { fontSize: 17, fontWeight: "700" as const },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 12 },
  msgList: { paddingVertical: 12 },
  typingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    marginVertical: 4,
  },
  typingBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
  },
  quickWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  quickChip: { paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1 },
  quickText: { fontSize: 13 },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    backgroundColor: "rgba(17,19,24,0.97)",
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
  },
  sendBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
