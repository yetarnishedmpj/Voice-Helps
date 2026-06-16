import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, TextInput, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useTheme } from '../../context/ThemeContext';
import { Phone, BookOpen, Music, Activity, Heart, MessageCircle, User } from 'lucide-react-native';

export default function Library() {
  const { colors } = useTheme();
  const [affirmation, setAffirmation] = useState('');
  const [customContact, setCustomContact] = useState(null);

  useEffect(() => {
    loadCustomContact();
  }, []);

  const loadCustomContact = async () => {
    try {
      const stored = await SecureStore.getItemAsync('emergency_contact');
      if (stored) setCustomContact(JSON.parse(stored));
    } catch (e) {}
  };

  const resources = [
    { title: 'Understanding Flooding', icon: <BookOpen color={colors.secondary}/>, type: 'Reading' },
    { title: 'White Noise: Rain', icon: <Music color={colors.accent}/>, type: 'Audio' },
    { title: 'Muscle Relaxation', icon: <Activity color={colors.success}/>, type: 'Exercise' },
  ];

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
    title: { fontSize: 26, fontWeight: 'bold', color: colors.primary, marginBottom: 20 },
    subtitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 20, marginBottom: 15 },
    emergencyBox: { backgroundColor: colors.theme === 'light' ? '#fff5f5' : '#2d1a1a', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: colors.danger + '40' },
    emergencyTitle: { color: colors.danger, fontWeight: 'bold', marginBottom: 15, fontSize: 16 },
    emergencyItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    emergencyText: { marginLeft: 10, fontSize: 16, color: colors.text, fontWeight: '500' },
    resCard: { flexDirection: 'row', backgroundColor: colors.cardBg, padding: 15, borderRadius: 16, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    iconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary + '10', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
    resInfo: { flex: 1 },
    resType: { fontSize: 10, fontWeight: 'bold', color: colors.gray, marginBottom: 2 },
    resTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
    affirmationInput: { backgroundColor: colors.bg, borderRadius: 12, padding: 12, color: colors.text, borderWidth: 1, borderColor: colors.border, marginBottom: 10 }
  });

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Resource Sanctuary</Text>
      
      <View style={styles.emergencyBox}>
        <Text style={styles.emergencyTitle}>Immediate Support (India)</Text>
        <TouchableOpacity style={styles.emergencyItem} onPress={() => Linking.openURL('tel:112')}>
          <Phone color={colors.danger} size={20} />
          <Text style={styles.emergencyText}>Call 112 (National Emergency)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.emergencyItem} onPress={() => Linking.openURL('tel:9999666555')}>
          <Heart color={colors.primary} size={20} />
          <Text style={styles.emergencyText}>Vandrevala Foundation Helpline</Text>
        </TouchableOpacity>
        
        {customContact && (
          <TouchableOpacity style={[styles.emergencyItem, { marginTop: 10 }]} onPress={() => Linking.openURL(`tel:${customContact.phone}`)}>
            <User color={colors.success} size={20} />
            <Text style={styles.emergencyText}>{customContact.name} (Personal)</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.subtitle}>Self-Regulation Tools</Text>
      {resources.map((res, i) => (
        <TouchableOpacity key={i} style={styles.resCard} onPress={() => Alert.alert('Coming Soon', `The "${res.title}" resource will be available in the next update.`)}>
          <View style={styles.iconCircle}>{res.icon}</View>
          <View style={styles.resInfo}>
            <Text style={styles.resType}>{res.type}</Text>
            <Text style={styles.resTitle}>{res.title}</Text>
          </View>
        </TouchableOpacity>
      ))}

      <View style={[styles.resCard, { flexDirection: 'column', alignItems: 'stretch', borderLeftWidth: 6, borderLeftColor: colors.accent }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Heart color={colors.accent} size={20} />
            <Text style={[styles.resTitle, { marginLeft: 10 }]}>Support Circle</Text>
        </View>
        <Text style={{ color: colors.gray, fontSize: 14, marginBottom: 15 }}>Share a positive affirmation for the community.</Text>
        <TextInput
          style={styles.affirmationInput}
          placeholder="Type here..."
          placeholderTextColor={colors.gray}
          value={affirmation}
          onChangeText={setAffirmation}
        />
        <TouchableOpacity 
            style={{ backgroundColor: colors.accent, padding: 12, borderRadius: 10, alignItems: 'center' }}
            onPress={() => { Alert.alert('Thank you', 'Your affirmation has been shared.'); setAffirmation(''); }}
        >
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Share to Circle</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
