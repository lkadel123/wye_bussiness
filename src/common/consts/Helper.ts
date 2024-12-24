import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { BASE_URL } from './url';

// Define the type for the response
interface ApiResponse {
  [key: string]: any;
}

export default async function Helper(
  url: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body: any = null,
  isFormData: boolean = false
): Promise<ApiResponse | void> {
  try {
    const headers = await getHeaders(isFormData);
    const response = await fetch(BASE_URL + url, {
      method,
      headers,
      body: isFormData ? body : method !== 'GET' ? JSON.stringify(body) : null,
    });

    if (response.status === 401) {
      Alert.alert('Session Expired', 'Please login again to continue.');
      return;
    }

    return response.json();
  } catch (error) {
    console.error('API/Connection error:', error, 'URL:', BASE_URL + url);
  }
}

async function getHeaders(isFormData: boolean): Promise<{ [key: string]: string }> {
  const token = await AsyncStorage.getItem('accessToken');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': isFormData ? 'multipart/form-data' : 'application/json',
  };
}
