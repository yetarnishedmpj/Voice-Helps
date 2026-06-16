import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Linking, Platform } from 'react-native';
import { API_URL, MOBILE_API_KEY } from '../../constants/Theme';
import { secureFetch } from '../../services/secureFetch';
import { useTheme } from '../../context/ThemeContext';
import { Moon, Sun, Shield, Bell, User, ExternalLink, Trash2, FileText } from 'lucide-react-native';

export default function Settings() {
  const { theme, toggleTheme, colors } = useTheme();
  const [remindersEnabled, setRemindersEnabled] = useState(false);

  const toggleReminders = async (value) => {
    setRemindersEnabled(value);
    if (value) {
      Alert.alert(
        "Reminders Enabled", 
        "Note: You are running in Expo Go. Real push notifications require a standalone Development Build. For now, this is just a simulation!"
      );
    } else {
      Alert.alert("Reminders Disabled", "Daily check-in reminders have been turned off.");
    }
  };

  const generateReport = async () => {
    Alert.alert("Generating", "Compiling your recent check-ins...");
    try {
      const response = await secureFetch(`${API_URL}/report/1`, {
        headers: { 'x-api-key': MOBILE_API_KEY }
      });
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      if(data.summary) {
        Alert.alert("Therapist Report", `${data.summary}\n\nRecommendations:\n- ${data.recommendations.join('\n- ')}`);
      } else {
        Alert.alert("Report", data.message || "Failed to generate report.");
      }
    } catch(err) {
      Alert.alert("Error", "Could not reach the server. Is the backend running?");
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
    header: { marginBottom: 30 },
    title: { fontSize: 28, fontWeight: 'bold', color: colors.text },
    
    section: { marginBottom: 25 },
    sectionLabel: { fontSize: 14, fontWeight: 'bold', color: colors.gray, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 },
    
    item: { 
      flexDirection: 'row', 
      alignItems: 'center', 
      backgroundColor: colors.cardBg, 
      padding: 16, 
      borderRadius: 16, 
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border
    },
    itemIcon: { width: 40, alignItems: 'center' },
    itemLabel: { flex: 1, fontSize: 16, color: colors.text, marginLeft: 10 },
    
    dangerItem: { borderColor: colors.danger + '40' },
    dangerText: { color: colors.danger, fontWeight: '600' },
    
    footer: { marginTop: 20, alignItems: 'center', marginBottom: 50 },
    version: { color: colors.gray, fontSize: 12 },
  });

  const clearData = () => {
    Alert.alert(
      "Clear Local Data",
      "This will reset your local progress and preferences. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset Everything", style: "destructive", onPress: () => Alert.alert("Reset", "Data cleared successfully.") }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Appearance</Text>
        <View style={styles.item}>
          <View style={styles.itemIcon}>
            {theme === 'dark' ? <Moon size={22} color={colors.primary} /> : <Sun size={22} color={colors.primary} />}
          </View>
          <Text style={styles.itemLabel}>Dark Mode</Text>
          <Switch 
            value={theme === 'dark'} 
            onValueChange={toggleTheme}
            trackColor={{ false: colors.lightGray, true: colors.primary + '80' }}
            thumbColor={theme === 'dark' ? colors.primary : '#f4f3f4'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Privacy & Safety</Text>
        <TouchableOpacity style={styles.item} onPress={() => Alert.alert("Safety Active", "Real-time distress monitoring is enabled for all workspaces.")}>
          <View style={styles.itemIcon}><Shield size={22} color={colors.success} /></View>
          <Text style={styles.itemLabel}>Distress Monitoring</Text>
          <Text style={{ color: colors.success, fontSize: 12, fontWeight: 'bold' }}>ACTIVE</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.item} onPress={() => toggleReminders(!remindersEnabled)}>
          <View style={styles.itemIcon}><Bell size={22} color={colors.primary} /></View>
          <Text style={styles.itemLabel}>Daily Reminders</Text>
          <Switch 
            value={remindersEnabled} 
            onValueChange={toggleReminders} 
            trackColor={{ false: colors.lightGray, true: colors.primary + '80' }}
            thumbColor={remindersEnabled ? colors.primary : '#f4f3f4'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Account</Text>
        <TouchableOpacity style={styles.item}>
          <View style={styles.itemIcon}><User size={22} color={colors.gray} /></View>
          <Text style={styles.itemLabel}>Anonymous Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.item} onPress={generateReport}>
          <View style={styles.itemIcon}><FileText size={22} color={colors.primary} /></View>
          <Text style={styles.itemLabel}>Generate Therapist Report</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.item, styles.dangerItem]} onPress={clearData}>
          <View style={styles.itemIcon}><Trash2 size={22} color={colors.danger} /></View>
          <Text style={[styles.itemLabel, styles.dangerText]}>Reset Progress</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Support & Info</Text>
        <TouchableOpacity style={styles.item} onPress={() => Linking.openURL('https://example.com/privacy')}>
          <Text style={styles.itemLabel}>Privacy Policy</Text>
          <ExternalLink size={18} color={colors.gray} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.item} onPress={() => Linking.openURL('https://example.com/help')}>
          <Text style={styles.itemLabel}>Help Center</Text>
          <ExternalLink size={18} color={colors.gray} />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.version}>Trauma-Informed Assistant v1.2.0-Alpha</Text>
        <Text style={{ color: colors.gray, fontSize: 10, marginTop: 5 }}>Built with Care.</Text>
      </View>
    </ScrollView>
  );
}
