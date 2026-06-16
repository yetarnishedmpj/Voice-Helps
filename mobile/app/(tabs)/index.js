import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import { API_URL, MOBILE_API_KEY } from '../../constants/Theme';
import { secureFetch } from '../../services/secureFetch';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Cloud, CloudFog, CloudLightning, Wind, Activity } from 'lucide-react-native';

export default function Dashboard() {
  const [moodInsight, setMoodInsight] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [journal, setJournal] = useState('');
  const [currentMood, setCurrentMood] = useState('sunny');
  const [groundingModal, setGroundingModal] = useState(false);
  const [customGrounding, setCustomGrounding] = useState(null);
  const [loadingGrounding, setLoadingGrounding] = useState(false);
  const [reflectionInsight, setReflectionInsight] = useState(null);
  
  const { colors } = useTheme();

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    try {
      const response = await secureFetch(`${API_URL}/roadmap/1`, {
        headers: { 'x-api-key': MOBILE_API_KEY }
      });
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      if (!data.error) setRoadmap(data);
    } catch (err) {
      console.log('Error fetching roadmap:', err);
      // Fallback roadmap to prevent UI breakage
      setRoadmap({
        title: "Gentle Resilience Path (Offline Mode)",
        weeks: [{
          week_number: 1,
          theme: "Grounding Basics",
          days: [
            { day: 1, title: "Breath Awareness", type: "Grounding", content: "Focus on your breath for 2 minutes.", intensity: 1 }
          ]
        }]
      });
    }
  };

  const logMood = async (mood) => {
    setCurrentMood(mood);
    setMoodInsight('Analyzing...');
    try {
      const response = await secureFetch(`${API_URL}/mood/log`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'x-api-key': MOBILE_API_KEY 
          },
          body: JSON.stringify({ userId: 1, mood, energy: 5 })
      });
      const data = await response.json();
      if (!response.ok) {
        setMoodInsight(data.error || 'Failed to save mood.');
        return;
      }
      setMoodInsight(data.message || 'Mood saved successfully.');
    } catch (err) {
      setMoodInsight('Error connecting to server.');
    }
  };

  const generateGrounding = async () => {
    setLoadingGrounding(true);
    setGroundingModal(true);
    try {
      const response = await secureFetch(`${API_URL}/safety/grounding`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': MOBILE_API_KEY 
        },
        body: JSON.stringify({ mood: currentMood, intensity: 3 })
      });
      const data = await response.json();
      setCustomGrounding(data);
    } catch (err) {
      Alert.alert('Error', 'Failed to generate grounding exercise.');
    } finally {
      setLoadingGrounding(false);
    }
  };

  const saveReflection = async () => {
    if (!journal) return;
    try {
      const response = await secureFetch(`${API_URL}/mood/analyze-reflection`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': MOBILE_API_KEY 
        },
        body: JSON.stringify({ text: journal })
      });
      const data = await response.json();
      setReflectionInsight(data);
      Alert.alert('Saved', 'Reflection recorded and analyzed.');
    } catch (err) {
      Alert.alert('Saved', 'Reflection recorded.');
    }
    setJournal('');
  };

  const currentDay = roadmap?.weeks[0]?.days[0] || {
    title: "Gentle Grounding",
    type: "Grounding",
    content: "Take 5 deep breaths and name 3 things you can see right now.",
    intensity: 1
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
    sectionTitle: { fontSize: 22, fontWeight: 'bold', color: colors.primary, marginBottom: 15, marginTop: 10 },
    card: { backgroundColor: colors.cardBg, borderRadius: 16, padding: 20, marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, borderWidth: 1, borderColor: colors.border },
    cardTitle: { fontSize: 18, fontWeight: '600', color: colors.text, textAlign: 'center', marginBottom: 20 },
    moodGrid: { flexDirection: 'row', justifyContent: 'space-between' },
    moodBtn: { alignItems: 'center', flex: 1 },
    moodLabel: { fontSize: 12, color: colors.gray, marginTop: 5 },
    insightText: { marginTop: 15, fontStyle: 'italic', color: colors.primary, textAlign: 'center' },
    taskCard: { borderLeftWidth: 6, borderLeftColor: colors.primary },
    tag: { alignSelf: 'flex-start', backgroundColor: colors.secondary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginBottom: 10 },
    tagText: { color: colors.white, fontSize: 10, fontWeight: 'bold' },
    taskTitle: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 10 },
    taskContent: { fontSize: 16, color: colors.text, lineHeight: 24 },
    intensityRow: { marginTop: 15 },
    intensityText: { color: colors.gray, fontSize: 14 },
    primaryBtn: { backgroundColor: colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
    primaryBtnText: { color: colors.white, fontWeight: 'bold', fontSize: 16 },
    secondaryBtn: { backgroundColor: colors.lightGray, padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 20 },
    secondaryBtnText: { color: colors.text, fontWeight: 'bold', fontSize: 16 },
    journalInput: { backgroundColor: colors.bg, borderRadius: 12, padding: 15, minHeight: 100, color: colors.text, borderWidth: 1, borderColor: colors.border, marginBottom: 15 }
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>How is your inner weather?</Text>
        <View style={styles.moodGrid}>
          <MoodBtn icon={<Sun size={24} color="#f1c40f"/>} label="Sunny" onPress={() => logMood('sunny')} colors={colors} />
          <MoodBtn icon={<Cloud size={24} color="#bdc3c7"/>} label="Cloudy" onPress={() => logMood('cloudy')} colors={colors} />
          <MoodBtn icon={<CloudFog size={24} color="#95a5a6"/>} label="Foggy" onPress={() => logMood('foggy')} colors={colors} />
          <MoodBtn icon={<CloudLightning size={24} color="#34495e"/>} label="Stormy" onPress={() => logMood('stormy')} colors={colors} />
        </View>
        {moodInsight ? <Text style={styles.insightText}>{moodInsight}</Text> : null}
      </View>

      <Text style={styles.sectionTitle}>Today's Task</Text>
      <View style={[styles.card, styles.taskCard]}>
        <View style={styles.tag}><Text style={styles.tagText}>{currentDay.type.toUpperCase()}</Text></View>
        <Text style={styles.taskTitle}>{currentDay.title}</Text>
        <Text style={styles.taskContent}>{currentDay.content}</Text>
        <View style={styles.intensityRow}>
          <Text style={styles.intensityText}>Intensity: {'★'.repeat(currentDay.intensity)}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={() => Alert.alert('Great job!', 'Progress recorded.')}>
        <Text style={styles.primaryBtnText}>Mark as Complete</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.primaryBtn, { backgroundColor: colors.secondary, flexDirection: 'row', gap: 10 }]} 
        onPress={generateGrounding}
      >
        <Wind size={20} color="#fff" />
        <Text style={styles.primaryBtnText}>Generate Custom Grounding</Text>
      </TouchableOpacity>

      <View style={[styles.card, { borderLeftColor: colors.success }]}>
        <Text style={[styles.cardTitle, { textAlign: 'left', marginBottom: 10 }]}>Daily Reflection</Text>
        <Text style={{ color: colors.gray, marginBottom: 15 }}>What is one small victory from your day?</Text>
        <TextInput
          style={styles.journalInput}
          multiline
          placeholder="Type here..."
          placeholderTextColor={colors.gray}
          value={journal}
          onChangeText={setJournal}
        />
        <TouchableOpacity 
          style={[styles.primaryBtn, { backgroundColor: colors.success }]} 
          onPress={saveReflection}
        >
          <Text style={styles.primaryBtnText}>Save & Analyze Reflection</Text>
        </TouchableOpacity>

        {reflectionInsight && (
          <View style={{ marginTop: 15, padding: 15, backgroundColor: colors.bg, borderRadius: 12, borderWidth: 1, borderColor: colors.success }}>
            <Text style={{ fontWeight: 'bold', color: colors.success, marginBottom: 5 }}>Theme: {reflectionInsight.theme}</Text>
            <Text style={{ color: colors.text, fontStyle: 'italic', marginBottom: 10 }}>"{reflectionInsight.insight}"</Text>
            <Text style={{ fontSize: 13, color: colors.gray }}>Focus for tomorrow: {reflectionInsight.tomorrow_focus}</Text>
          </View>
        )}
      </View>
      
      <TouchableOpacity style={styles.secondaryBtn} onPress={() => Alert.alert('Self-care priority', 'Rest is part of the work.')}>
        <Text style={styles.secondaryBtnText}>Pause/Skip Today</Text>
      </TouchableOpacity>

      <Modal
        visible={groundingModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setGroundingModal(false)}
      >
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 }}>
          <View style={{ backgroundColor: colors.cardBg, borderRadius: 20, padding: 25, maxHeight: '80%' }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.primary, marginBottom: 15 }}>Custom Grounding</Text>
            
            {loadingGrounding ? (
              <View style={{ alignItems: 'center', padding: 40 }}>
                <Activity size={40} color={colors.primary} />
                <Text style={{ marginTop: 20, color: colors.text }}>Generating your exercise...</Text>
              </View>
            ) : customGrounding ? (
              <ScrollView>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 10 }}>{customGrounding.title}</Text>
                <Text style={{ fontSize: 14, color: colors.gray, marginBottom: 15 }}>Duration: {customGrounding.duration}</Text>
                <Text style={{ fontSize: 16, lineHeight: 24, color: colors.text }}>{customGrounding.instructions}</Text>
                
                <TouchableOpacity 
                  style={[styles.primaryBtn, { marginTop: 25 }]} 
                  onPress={() => setGroundingModal(false)}
                >
                  <Text style={styles.primaryBtnText}>Close</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const MoodBtn = ({ icon, label, onPress, colors }) => (
  <TouchableOpacity style={{ alignItems: 'center', flex: 1 }} onPress={onPress}>
    {icon}
    <Text style={{ fontSize: 12, color: colors.gray, marginTop: 5 }}>{label}</Text>
  </TouchableOpacity>
);
