import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { API_URL, MOBILE_API_KEY } from '../../constants/Theme';
import { secureFetch } from '../../services/secureFetch';
import { useTheme } from '../../context/ThemeContext';
import { AlertCircle, Mic } from 'lucide-react-native';

export default function Workspace() {
  const [text, setText] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [safetyAdvice, setSafetyAdvice] = useState(null);
  const { colors } = useTheme();
  
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      performSafetyCheck(text);
    }, 800);
    return () => clearTimeout(delayDebounceFn);
  }, [text]);

  const performSafetyCheck = async (inputText) => {
    if (inputText.length < 10) {
      setSafetyAdvice(null);
      return;
    }
    try {
      const response = await secureFetch(`${API_URL}/safety/check`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': MOBILE_API_KEY
        },
        body: JSON.stringify({ text: inputText })
      });
      const data = await response.json();
      if (data.is_critical || data.distress_level > 6) {
        setSafetyAdvice(data);
      } else {
        setSafetyAdvice(null);
      }
    } catch (err) {
      console.log('Safety check error');
    }
  };

  const assist = async (directive) => {
    if (!text) return;
    setLoading(true);
    setSuggestion('');

    try {
      const response = await secureFetch(`${API_URL}/assist`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': MOBILE_API_KEY
        },
        body: JSON.stringify({ text, directive })
      });
      const data = await response.json();
      setSuggestion(data.suggestion);
    } catch (err) {
      setSuggestion('Failed to connect to assistant.');
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
    hotlineBanner: { backgroundColor: colors.danger, padding: 15, borderRadius: 12, marginBottom: 20, flexDirection: 'row', alignItems: 'center' },
    hotlineText: { color: colors.white, marginLeft: 10, flex: 1, fontSize: 14, fontWeight: '600' },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text },
    voiceTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.secondary + '20', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    voiceText: { fontSize: 10, color: colors.accent, marginLeft: 4, fontWeight: 'bold' },
    input: { backgroundColor: colors.cardBg, borderRadius: 12, padding: 15, minHeight: 180, fontSize: 16, color: colors.text, borderWidth: 1, borderColor: colors.border },
    btnGroup: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
    assistBtn: { backgroundColor: colors.primary, paddingVertical: 10, paddingHorizontal: 8, borderRadius: 8, flex: 0.32, alignItems: 'center' },
    assistBtnText: { color: colors.white, fontSize: 11, fontWeight: '600', textAlign: 'center' },
    suggestionBox: { marginTop: 25, backgroundColor: colors.theme === 'light' ? '#f0f8ff' : '#2d3748', padding: 20, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: colors.secondary },
    suggestionTitle: { fontWeight: 'bold', color: colors.primary, marginBottom: 8 },
    suggestionText: { color: colors.text, lineHeight: 22 },
    disclaimer: { marginTop: 30, textAlign: 'center', color: colors.gray, fontSize: 12, marginBottom: 40 },
  });

  return (
    <ScrollView style={styles.container}>
      {safetyAdvice && (
        <View style={styles.hotlineBanner}>
          <AlertCircle color="#fff" size={20} />
          <Text style={styles.hotlineText}>
            {safetyAdvice.reasoning} (Support available at 988)
          </Text>
        </View>
      )}

      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Message Drafting</Text>
        <View style={styles.voiceTag}>
          <Mic size={12} color={colors.accent} />
          <Text style={styles.voiceText}>VOICE ASSIST ACTIVE</Text>
        </View>
      </View>

      <TextInput
        style={styles.input}
        multiline
        placeholder="Draft your message here... (Processed in-memory, never stored)"
        placeholderTextColor={colors.gray}
        value={text}
        onChangeText={setText}
        textAlignVertical="top"
      />

      <View style={styles.btnGroup}>
        <TouchableOpacity style={styles.assistBtn} onPress={() => assist('Help Me Rephrase Gently')}>
            <Text style={styles.assistBtnText}>Rephrase Gently</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.assistBtn} onPress={() => assist('Identify Emotional Triggers')}>
            <Text style={styles.assistBtnText}>Find Triggers</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.assistBtn} onPress={() => assist('Suggest Conversation Starters')}>
            <Text style={styles.assistBtnText}>Starters</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />}

      {suggestion ? (
        <View style={styles.suggestionBox}>
          <Text style={styles.suggestionTitle}>AI Suggestion:</Text>
          <Text style={styles.suggestionText}>{suggestion}</Text>
        </View>
      ) : null}

      <Text style={styles.disclaimer}>
        Your drafts are processed in real-time and immediately discarded to ensure absolute privacy.
      </Text>
    </ScrollView>
  );
}
