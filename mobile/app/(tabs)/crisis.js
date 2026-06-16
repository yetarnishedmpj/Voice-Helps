import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert, TextInput, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { API_URL, MOBILE_API_KEY } from '../../constants/Theme';
import { secureFetch } from '../../services/secureFetch';
import { useTheme } from '../../context/ThemeContext';
import { Phone, Heart, AlertTriangle, ShieldCheck, Wind, User } from 'lucide-react-native';

export default function CrisisSupport() {
  const [distressText, setDistressText] = useState('');
  const [loading, setLoading] = useState(false);
  const [safetyAdvice, setSafetyAdvice] = useState(null);
  const [customContact, setCustomContact] = useState(null);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const { colors } = useTheme();

  useEffect(() => {
    loadCustomContact();
  }, []);

  const loadCustomContact = async () => {
    try {
      const stored = await SecureStore.getItemAsync('emergency_contact');
      if (stored) setCustomContact(JSON.parse(stored));
    } catch (e) {}
  };

  const saveCustomContact = async () => {
    if (!newName || !newPhone) {
      Alert.alert('Error', 'Please enter both name and phone number.');
      return;
    }
    const contact = { name: newName, phone: newPhone };
    try {
      await SecureStore.setItemAsync('emergency_contact', JSON.stringify(contact));
      setCustomContact(contact);
      setNewName('');
      setNewPhone('');
      Alert.alert('Saved', 'Your emergency contact has been securely saved.');
    } catch (e) {}
  };

  const removeCustomContact = async () => {
    try {
      await SecureStore.deleteItemAsync('emergency_contact');
      setCustomContact(null);
    } catch (e) {}
  };

  const checkDistress = async () => {
    if (!distressText) return;
    setLoading(true);
    try {
      const response = await secureFetch(`${API_URL}/safety/check`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': MOBILE_API_KEY
        },
        body: JSON.stringify({ text: distressText })
      });
      const data = await response.json();
      setSafetyAdvice(data);
    } catch (err) {
      Alert.alert('Error', 'Safety check unavailable. Please use the resources below.');
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
    header: { marginBottom: 25 },
    title: { fontSize: 28, fontWeight: 'bold', color: colors.danger, marginBottom: 10 },
    subtitle: { fontSize: 16, color: colors.gray, lineHeight: 22 },
    
    checkSection: { backgroundColor: colors.white, borderRadius: 16, padding: 20, marginBottom: 25, borderWidth: 1, borderColor: colors.border },
    label: { fontSize: 16, fontWeight: 'bold', color: colors.text, marginBottom: 10 },
    input: { backgroundColor: colors.bg, borderRadius: 12, padding: 15, minHeight: 100, color: colors.text, borderWidth: 1, borderColor: colors.border, textAlignVertical: 'top' },
    checkBtn: { backgroundColor: colors.danger, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 15 },
    checkBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 16 },

    adviceCard: { backgroundColor: colors.danger + '10', borderRadius: 16, padding: 20, marginBottom: 25, borderLeftWidth: 5, borderLeftColor: colors.danger },
    adviceTitle: { fontSize: 18, fontWeight: 'bold', color: colors.danger, marginBottom: 8 },
    adviceText: { fontSize: 15, color: colors.text, lineHeight: 22, marginBottom: 15 },
    
    resourceTitle: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 15 },
    resourceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, padding: 18, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
    resourceInfo: { flex: 1, marginLeft: 15 },
    resourceName: { fontSize: 16, fontWeight: 'bold', color: colors.text },
    resourceDesc: { fontSize: 13, color: colors.gray, marginTop: 2 },
    callBtn: { backgroundColor: colors.success + '20', padding: 10, borderRadius: 10 },
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>You are not alone.</Text>
        <Text style={styles.subtitle}>If you're feeling overwhelmed or in immediate distress, we're here to help you find the right support.</Text>
      </View>

      <View style={styles.checkSection}>
        <Text style={styles.label}>How are you feeling right now?</Text>
        <TextInput
          style={styles.input}
          multiline
          placeholder="I'm feeling..."
          placeholderTextColor={colors.gray}
          value={distressText}
          onChangeText={setDistressText}
        />
        <TouchableOpacity style={styles.checkBtn} onPress={checkDistress} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.checkBtnText}>Get Support Advice</Text>}
        </TouchableOpacity>
      </View>

      {safetyAdvice && (
        <View style={styles.adviceCard}>
          <Text style={styles.adviceTitle}>
            {safetyAdvice.is_critical ? 'Urgent Support Recommended' : 'Safety Suggestion'}
          </Text>
          <Text style={styles.adviceText}>{safetyAdvice.reasoning}</Text>
          
          {safetyAdvice.suggested_action === 'grounding' && (
            <TouchableOpacity style={[styles.checkBtn, { backgroundColor: colors.primary, marginTop: 0 }]}>
              <Text style={styles.checkBtnText}>Go to Grounding Tools</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <Text style={styles.resourceTitle}>Immediate Resources (India)</Text>
      
      <ResourceItem 
        icon={<Phone color={colors.danger} size={24} />}
        name="National Emergency"
        desc="Call 112"
        onPress={() => Linking.openURL('tel:112')}
        colors={colors}
      />

      <ResourceItem 
        icon={<Heart color={colors.accent} size={24} />}
        name="Vandrevala Foundation"
        desc="Mental Health Helpline - 9999 666 555"
        onPress={() => Linking.openURL('tel:9999666555')}
        colors={colors}
      />

      <ResourceItem 
        icon={<ShieldCheck color={colors.primary} size={24} />}
        name="International Support"
        desc="Find a helpline in your country"
        onPress={() => Linking.openURL('https://www.befrienders.org/')}
        colors={colors}
      />

      <Text style={[styles.resourceTitle, { marginTop: 25 }]}>Personal Contact</Text>
      
      {customContact ? (
        <View>
          <ResourceItem 
            icon={<User color={colors.primary} size={24} />}
            name={customContact.name}
            desc={`Call ${customContact.phone}`}
            onPress={() => Linking.openURL(`tel:${customContact.phone}`)}
            colors={colors}
          />
          <TouchableOpacity onPress={removeCustomContact} style={{ padding: 10, alignSelf: 'flex-start' }}>
            <Text style={{ color: colors.danger, fontWeight: 'bold' }}>Remove Contact</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.checkSection}>
          <Text style={styles.label}>Add a Loved One</Text>
          <TextInput
            style={[styles.input, { minHeight: 50, marginBottom: 15 }]}
            placeholder="Name (e.g., Mom, Best Friend)"
            placeholderTextColor={colors.gray}
            value={newName}
            onChangeText={setNewName}
          />
          <TextInput
            style={[styles.input, { minHeight: 50 }]}
            placeholder="Phone Number"
            placeholderTextColor={colors.gray}
            keyboardType="phone-pad"
            value={newPhone}
            onChangeText={setNewPhone}
          />
          <TouchableOpacity style={[styles.checkBtn, { backgroundColor: colors.success }]} onPress={saveCustomContact}>
            <Text style={styles.checkBtnText}>Save Contact</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const ResourceItem = ({ icon, name, desc, onPress, colors }) => (
  <TouchableOpacity style={{ 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: colors.white, 
    padding: 18, 
    borderRadius: 16, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: colors.border 
  }} onPress={onPress}>
    {icon}
    <View style={{ flex: 1, marginLeft: 15 }}>
      <Text style={{ fontSize: 16, fontWeight: 'bold', color: colors.text }}>{name}</Text>
      <Text style={{ fontSize: 13, color: colors.gray, marginTop: 2 }}>{desc}</Text>
    </View>
    <View style={{ backgroundColor: colors.success + '20', padding: 10, borderRadius: 10 }}>
      <Phone size={18} color={colors.success} />
    </View>
  </TouchableOpacity>
);
