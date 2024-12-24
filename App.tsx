
import 'react-native-gesture-handler';
import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import AppNavigator from './src/navigatators/AppNavigator';
import {
  checkNotifications,
  requestNotifications,
  RESULTS,
} from 'react-native-permissions';
import LoginProvider from './src/context/LoginProvider';

const requestPermission = async () => {
  const {status} = await checkNotifications();
  if (status !== RESULTS.GRANTED) {
    const {status: requestStatus} = await requestNotifications([
      'alert',
      'badge',
      'sound',
    ]);
    if (requestStatus !== RESULTS.GRANTED) {
      // Permission not granted, handle accordingly
      console.log('Notification permission not granted');
    }
  }
};
export default function App() {
  useEffect(() => {
    requestPermission();
  }, []);
  return (
    <NavigationContainer>
      <LoginProvider>
      <AppNavigator />
      </LoginProvider>
    </NavigationContainer>
  );
}
