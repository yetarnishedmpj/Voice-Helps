import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import * as Network from 'expo-network';
import { API_URL, MOBILE_API_KEY } from '../../constants/Theme';
import { secureFetch } from '../../services/secureFetch';
import { useTheme } from '../../context/ThemeContext';
import { Send, AlertCircle } from 'lucide-react-native';
import { generateOfflineResponse } from '../../services/offlineAgent';

export default function Sandbox() {
  const [messages, setMessages] = useState([
    { id: '1', sender: 'System', text: 'Choose or describe a persona to practice your conversation.', type: 'system' }
  ]);
  const [inputText, setInputText] = useState('');
  const [persona, setPersona] = useState('');
  const [customPersona, setCustomPersona] = useState('');
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [safetyAdvice, setSafetyAdvice] = useState(null);
  
  const flatListRef = useRef();
  const { colors } = useTheme();

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      performSafetyCheck(inputText);
    }, 800);
    return () => clearTimeout(delayDebounceFn);
  }, [inputText]);

  const personas = {
    Workplace: ['Micromanaging Boss', 'Passive-Aggressive Colleague', 'Demanding Client'],
    Family: ['Narcissistic Parent', 'Avoidant Partner', 'Critical Relative'],
    Social: ['One-Sided Friend', 'Intrusive Neighbor', 'Dismissive Acquaintance'],
  };

  const performSafetyCheck = async (text) => {
    if (text.length < 10) return;
    try {
      const response = await secureFetch(`${API_URL}/safety/check`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': MOBILE_API_KEY
        },
        body: JSON.stringify({ text })
      });
      const data = await response.json();
      if (data.is_critical || data.distress_level > 7) setSafetyAdvice(data);
      else setSafetyAdvice(null);
    } catch (err) { /* ignore safety check errors */ }
  };

  const startPractice = async (p) => {
    const finalPersona = p === 'CUSTOM' ? customPersona : p;
    if (!finalPersona) return;
    
    setPersona(finalPersona);
    setStarted(true);
    setLoading(true);

    try {
      const res = await secureFetch(`${API_URL}/sandbox/session/1/${encodeURIComponent(finalPersona)}`, {
        headers: { 'x-api-key': MOBILE_API_KEY }
      });
      const history = await res.json();
      if (history && history.length > 0) {
        setMessages(history);
      } else {
        setMessages([{ id: Date.now().toString(), sender: 'System', text: `Practice started with: ${finalPersona}. Remember, this is a safe space to practice boundaries.`, type: 'system' }]);
      }
    } catch (e) {
      setMessages([{ id: Date.now().toString(), sender: 'System', text: `Practice started with: ${finalPersona}. Remember, this is a safe space to practice boundaries.`, type: 'system' }]);
    } finally {
      setLoading(false);
    }
  };

  const saveSession = async (currentPersona, currentMessages) => {
    try {
      await secureFetch(`${API_URL}/sandbox/session`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': MOBILE_API_KEY
        },
        body: JSON.stringify({ userId: 1, persona: currentPersona, messages: currentMessages })
      });
    } catch (e) { console.error('Failed to save session'); }
  };

  const sendMessage = async () => {
    if (!inputText || loading) return;
    const msg = inputText;
    setInputText('');
    setLoading(true);
    
    const newMessages = [...messages, { id: Date.now().toString(), sender: 'You', text: msg, type: 'user' }];
    setMessages(newMessages);
    saveSession(persona, newMessages);

    try {
      const networkState = await Network.getNetworkStateAsync();
      if (networkState.isConnected === false) {
        throw new Error("Offline");
      }

      const response = await secureFetch(`${API_URL}/sandbox/chat`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': MOBILE_API_KEY
        },
        body: JSON.stringify({ 
          persona, 
          userMessage: msg, 
          history: messages.filter(m => m.type !== 'system').map(m => ({ user: m.sender === 'You' ? m.text : '', bot: m.sender === 'Sim' ? m.text : '' }))
        })
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to connect to simulator.');
      }
      
      const botMessage = { id: (Date.now() + 1).toString(), sender: 'Sim', text: data.response, type: 'bot' };
      const finalMessages = [...newMessages, botMessage];
      setMessages(finalMessages);
      saveSession(persona, finalMessages);
    } catch (err) {
      // Fallback to Offline Agent
      const offlineMsg = generateOfflineResponse(msg, persona);
      const botMessage = { id: (Date.now() + 1).toString(), sender: 'Sim (Offline)', text: offlineMsg, type: 'bot' };
      const finalMessages = [...newMessages, botMessage];
      setMessages(finalMessages);
      saveSession(persona, finalMessages);
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    setupScroll: { padding: 25 },
    setupTitle: { fontSize: 26, fontWeight: 'bold', color: colors.primary, marginBottom: 8 },
    setupSubtitle: { fontSize: 15, color: colors.gray, marginBottom: 25 },
    sectionLabel: { fontSize: 14, fontWeight: 'bold', color: colors.text, marginBottom: 10, marginTop: 15 },
    personaBtn: { padding: 14, backgroundColor: colors.cardBg, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
    personaBtnText: { color: colors.text, fontSize: 14, fontWeight: '500' },
    customInput: { backgroundColor: colors.cardBg, borderRadius: 12, padding: 15, color: colors.text, borderWidth: 1, borderColor: colors.border, minHeight: 80, marginTop: 10 },
    startBtn: { backgroundColor: colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 20, marginBottom: 40 },
    startBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 16 },

    chatContainer: { flex: 1, backgroundColor: colors.bg },
    safetyBanner: { backgroundColor: colors.danger, padding: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    safetyText: { color: '#fff', fontSize: 12, fontWeight: 'bold', marginLeft: 8 },
    
    msgWrapper: { paddingHorizontal: 15, marginVertical: 8 },
    msgSender: { fontSize: 12, color: colors.gray, marginBottom: 4, marginHorizontal: 5 },
    msgBubble: { padding: 12, borderRadius: 16, maxWidth: '85%' },
    msgText: { fontSize: 15, lineHeight: 20, color: colors.text },
    systemBubble: { backgroundColor: colors.lightGray, alignSelf: 'center', maxWidth: '95%' },
    userBubble: { backgroundColor: colors.primary + '20', alignSelf: 'flex-end' },
    botBubble: { backgroundColor: colors.success + '20', alignSelf: 'flex-start', borderLeftWidth: 4, borderLeftColor: colors.success },
    errorBubble: { backgroundColor: colors.danger + '20', alignSelf: 'center' },
    
    inputRow: { flexDirection: 'row', padding: 15, backgroundColor: colors.cardBg, alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border },
    chatInput: { flex: 1, backgroundColor: colors.bg, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 10, marginRight: 10, color: colors.text, borderWidth: 1, borderColor: colors.border },
    sendBtn: { backgroundColor: colors.primary, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  });

  if (!started) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.setupScroll}>
        <Text style={styles.setupTitle}>Dialogue Sandbox</Text>
        <Text style={styles.setupSubtitle}>Pick a challenge or describe a unique situation.</Text>
        
        {Object.entries(personas).map(([cat, list]) => (
          <View key={cat}>
            <Text style={styles.sectionLabel}>{cat}</Text>
            {list.map(p => (
              <TouchableOpacity key={p} style={styles.personaBtn} onPress={() => startPractice(p)}>
                <Text style={styles.personaBtnText}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        <Text style={styles.sectionLabel}>Custom Challenge</Text>
        <TextInput
          style={styles.customInput}
          multiline
          placeholder="e.g., A landlord being dismissive of urgent repairs..."
          placeholderTextColor={colors.gray}
          value={customPersona}
          onChangeText={setCustomPersona}
        />
        <TouchableOpacity style={styles.startBtn} onPress={() => startPractice('CUSTOM')}>
          <Text style={styles.startBtnText}>Start Custom Session</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.chatContainer}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}
    >
      {safetyAdvice && (
        <View style={styles.safetyBanner}>
          <AlertCircle size={16} color="#fff" />
          <Text style={styles.safetyText}>High distress detected. Remember to breathe.</Text>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.msgWrapper}>
            <Text style={[styles.msgSender, item.type === 'user' && { textAlign: 'right' }]}>{item.sender}</Text>
            <View style={[styles.msgBubble, styles[`${item.type}Bubble`]]}>
              <Text style={styles.msgText}>{item.text}</Text>
            </View>
          </View>
        )}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.chatInput}
          placeholder="Type your response..."
          placeholderTextColor={colors.gray}
          value={inputText}
          onChangeText={setInputText}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Send color="#fff" size={20} />}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
