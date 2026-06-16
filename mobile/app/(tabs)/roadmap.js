import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { API_URL, MOBILE_API_KEY } from '../../constants/Theme';
import { secureFetch } from '../../services/secureFetch';
import { useTheme } from '../../context/ThemeContext';

export default function Roadmap() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const { colors } = useTheme();

  useEffect(() => {
    secureFetch(`${API_URL}/roadmap/1`, {
      headers: { 'x-api-key': MOBILE_API_KEY }
    })
      .then(res => res.json())
      .then(data => {
        if (!data.error) setRoadmap(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', color: colors.primary, marginBottom: 20 },
    weekSection: { marginBottom: 30 },
    weekTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 15 },
    daysGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    dayCell: { width: '48%', backgroundColor: colors.cardBg, padding: 15, borderRadius: 12, marginBottom: 12, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, borderWidth: 1, borderColor: colors.border },
    dayNum: { fontSize: 12, color: colors.gray, fontWeight: 'bold', marginBottom: 4 },
    dayTitle: { fontSize: 14, color: colors.text },
    errorText: { textAlign: 'center', color: colors.gray, fontSize: 16 },
  });

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" color={colors.primary} />;

  if (!roadmap) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>No roadmap found. Please complete assessment on web.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{roadmap.title}</Text>
      {roadmap.weeks.map(week => (
        <View key={week.week_number} style={styles.weekSection}>
          <Text style={styles.weekTitle}>Week {week.week_number}: {week.theme}</Text>
          <View style={styles.daysGrid}>
            {week.days.map(day => (
              <View key={day.day} style={styles.dayCell}>
                <Text style={styles.dayNum}>Day {day.day}</Text>
                <Text style={styles.dayTitle} numberOfLines={1}>{day.title}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}
