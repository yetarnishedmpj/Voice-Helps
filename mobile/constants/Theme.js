import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const Colors = {
  primary: '#6c5ce7',
  secondary: '#a29bfe',
  bg: '#f8f9fa',
  text: '#2d3436',
  white: '#ffffff',
  danger: '#ff7675',
  success: '#55efc4',
  accent: '#fd79a8',
  gray: '#a0aec0',
  lightGray: '#edf2f7',
};

let SERVER_IP = '192.168.31.141'; // fallback
if (__DEV__) {
  if (Platform.OS === 'web') {
    SERVER_IP = 'localhost';
  } else if (Constants?.expoConfig?.hostUri) {
    SERVER_IP = Constants.expoConfig.hostUri.split(':')[0];
  } else if (Platform.OS === 'android') {
    SERVER_IP = '10.0.2.2';
  } else {
    SERVER_IP = 'localhost';
  }
}

export const API_URL = `http://${SERVER_IP}:3000/api`;
export const MOBILE_API_KEY = 'default-dev-key-123'; // Must match the backend .env file
export const PAYLOAD_ENCRYPTION_KEY = 'super-secret-aes-key-for-payloads';
