import { Stack } from 'expo-router';
import { View, TouchableOpacity, Text, StyleSheet, Modal, AppState, Linking } from 'react-native';
import React, { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import GroundingExercise from '../components/GroundingExercise';
import { Sun, Moon, LogOut } from 'lucide-react-native';
import * as ScreenCapture from 'expo-screen-capture';
import * as LocalAuthentication from 'expo-local-authentication';

function LayoutContent() {
  const [panicVisible, setPanicVisible] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const { theme, colors, toggleTheme } = useTheme();

  useEffect(() => {
    ScreenCapture.preventScreenCaptureAsync();

    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        authenticate();
      } else {
        setUnlocked(false);
      }
    });

    authenticate();
    return () => subscription.remove();
  }, []);

  const authenticate = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    
    if (hasHardware && isEnrolled) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Voice Helps',
        fallbackLabel: 'Use PIN',
      });
      if (result.success) {
        setUnlocked(true);
      }
    } else {
      setUnlocked(true);
    }
  };

  const quickExit = () => {
    setUnlocked(false);
    Linking.openURL('https://weather.com');
  };

  if (!unlocked) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: 20 }}>App Locked</Text>
        <TouchableOpacity style={{ backgroundColor: colors.primary, padding: 15, borderRadius: 10 }} onPress={authenticate}>
          <Text style={{ color: colors.white, fontWeight: 'bold' }}>Unlock</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack screenOptions={{
        headerRight: () => (
          <TouchableOpacity onPress={toggleTheme} style={{ marginRight: 15 }}>
            {theme === 'light' ? <Moon size={24} color="#fff" /> : <Sun size={24} color="#fff" />}
          </TouchableOpacity>
        ),
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>

      {/* Floating Panic Button */}
      {!panicVisible && (
        <TouchableOpacity 
          style={[styles.panicBtn, { backgroundColor: colors.danger }]} 
          onPress={() => setPanicVisible(true)}
        >
          <Text style={{ fontSize: 24 }}>🆘</Text>
        </TouchableOpacity>
      )}

      {/* Quick Exit Button */}
      {!panicVisible && (
        <TouchableOpacity 
          style={[styles.quickExitBtn, { backgroundColor: colors.text }]} 
          onPress={quickExit}
        >
          <LogOut size={24} color="#fff" />
        </TouchableOpacity>
      )}

      {/* Panic Mode Modal */}
      <Modal
        animationType="fade"
        transparent={false}
        visible={panicVisible}
      >
        <GroundingExercise onFinish={() => setPanicVisible(false)} />
      </Modal>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LayoutContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  panicBtn: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  quickExitBtn: {
    position: 'absolute',
    bottom: 90,
    left: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  }
});
