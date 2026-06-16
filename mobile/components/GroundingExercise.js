import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Platform } from 'react-native';
import { Colors } from '../constants/Theme';
import * as Haptics from 'expo-haptics';

export default function GroundingExercise({ onFinish }) {
  const [mode, setMode] = useState('box'); // 'box' or '478'
  const [step, setStep] = useState('Inhale');
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  const modes = {
    box: [
      { label: 'Inhale', scale: 1.5, color: Colors.success, duration: 4000 },
      { label: 'Hold', scale: 1.5, color: '#81ecec', duration: 4000 },
      { label: 'Exhale', scale: 1.0, color: '#74b9ff', duration: 4000 },
      { label: 'Hold', scale: 1.0, color: '#a29bfe', duration: 4000 },
    ],
    '478': [
      { label: 'Inhale (4s)', scale: 1.5, color: Colors.success, duration: 4000 },
      { label: 'Hold (7s)', scale: 1.5, color: '#81ecec', duration: 7000 },
      { label: 'Exhale (8s)', scale: 1.0, color: '#74b9ff', duration: 8000 },
    ]
  };

  useEffect(() => {
    let isActive = true;
    let currentStepIndex = 0;
    
    const runAnimation = () => {
      if (!isActive) return;
      const steps = modes[mode];
      const current = steps[currentStepIndex % steps.length];
      setStep(current.label);
      
      // Trigger subtle haptic feedback on phase change
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
      
      Animated.timing(scaleAnim, {
        toValue: current.scale,
        duration: current.duration,
        useNativeDriver: true,
      }).start(() => {
        if (isActive) {
          currentStepIndex++;
          runAnimation();
        }
      });
    };

    runAnimation();
    
    return () => {
      isActive = false;
      scaleAnim.stopAnimation();
    };
  }, [mode]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Breathe.</Text>
      <Text style={styles.subtitle}>You are safe. Focus on the circle.</Text>

      <View style={styles.modeToggle}>
        <TouchableOpacity style={[styles.modeBtn, mode === 'box' && styles.activeModeBtn]} onPress={() => setMode('box')}>
          <Text style={[styles.modeBtnText, mode === 'box' && styles.activeModeText]}>Box (4-4-4-4)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.modeBtn, mode === '478' && styles.activeModeBtn]} onPress={() => setMode('478')}>
          <Text style={[styles.modeBtnText, mode === '478' && styles.activeModeText]}>Relax (4-7-8)</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={[
        styles.circle,
        { transform: [{ scale: scaleAnim }] }
      ]}>
        <Text style={styles.stepText}>{step}</Text>
      </Animated.View>

      <TouchableOpacity style={styles.closeBtn} onPress={onFinish}>
        <Text style={styles.closeBtnText}>I'm feeling more grounded</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 40, fontWeight: 'bold', color: Colors.success, marginBottom: 10 },
  subtitle: { fontSize: 18, color: Colors.gray, marginBottom: 40, textAlign: 'center' },
  modeToggle: { flexDirection: 'row', marginBottom: 60, backgroundColor: '#222', borderRadius: 20, padding: 5 },
  modeBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 15 },
  activeModeBtn: { backgroundColor: Colors.success },
  modeBtnText: { color: Colors.gray, fontWeight: 'bold' },
  activeModeText: { color: '#000' },
  circle: {
    width: 150, height: 150, borderRadius: 75,
    borderWidth: 8, borderColor: Colors.success,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(85, 239, 196, 0.1)'
  },
  stepText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  closeBtn: { marginTop: 100, padding: 15, borderRadius: 30, borderWidth: 1, borderColor: '#333' },
  closeBtnText: { color: Colors.gray, fontSize: 16 }
});
