import CryptoJS from 'crypto-js';
import { PAYLOAD_ENCRYPTION_KEY } from '../constants/Theme';

export const secureFetch = async (url, options = {}) => {
  let secureOptions = { ...options };

  // Encrypt body if present
  if (secureOptions.body && typeof secureOptions.body === 'string') {
    const cipherText = CryptoJS.AES.encrypt(secureOptions.body, PAYLOAD_ENCRYPTION_KEY).toString();
    secureOptions.body = JSON.stringify({ payload: cipherText });
  }

  const response = await fetch(url, secureOptions);

  // Wrap the json() method to decrypt automatically
  const originalJson = response.json.bind(response);
  response.json = async () => {
    const data = await originalJson();
    if (data && data.payload) {
      try {
        const bytes = CryptoJS.AES.decrypt(data.payload, PAYLOAD_ENCRYPTION_KEY);
        return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
      } catch (e) {
        console.error("Failed to decrypt payload:", e);
        return { error: "Failed to decrypt server response" };
      }
    }
    return data;
  };

  return response;
};
