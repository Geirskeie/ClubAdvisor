import AsyncStorage from '@react-native-async-storage/async-storage';

const DEVICE_ID_KEY = 'clubadvisor_device_id_v1';
let cachedDeviceId: string | null = null;

function generateRandomId(): string {
  const rand = Math.random().toString(36).slice(2);
  const ts = Date.now().toString(36);
  return `${ts}-${rand}`;
}

export async function getOrCreateDeviceId(): Promise<string> {
  if (cachedDeviceId) return cachedDeviceId;
  try {
    const existing = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (existing) {
      cachedDeviceId = existing;
      return existing;
    }
    const id = generateRandomId();
    await AsyncStorage.setItem(DEVICE_ID_KEY, id);
    cachedDeviceId = id;
    return id;
  } catch {
    // Fallback if storage fails
    const id = generateRandomId();
    cachedDeviceId = id;
    return id;
  }
}


