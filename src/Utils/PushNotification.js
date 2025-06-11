import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, PermissionsAndroid } from 'react-native';
import { navigationRef } from '../common/component/NavigationService';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import Sound from 'react-native-sound';

// Keep track of the sound instance
let notificationSound = null;

export async function requestUserPermission() {
  if (Platform.OS == 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    if (granted == PermissionsAndroid.RESULTS.GRANTED) {
      getFCMToken();
    } else {
      console.log('Notification permission denied');
    }
  } else {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    if (enabled) {
      getFCMToken();
    }
  }
}

const getFCMToken = async () => {
  let fcmToken = await AsyncStorage.getItem('fcmToken');
  if (!fcmToken) {
    try {
      await messaging().registerDeviceForRemoteMessages();
      const token = await messaging().getToken();
      if (token) {
        await AsyncStorage.setItem('fcmToken', token);
      }
    } catch (error) {
      console.log('Error getting FCM token', error);
    }
  }
};

const playNotificationSound = () => {
  stopNotificationSound();

  // Sound file should be in android/app/src/main/res/raw/ for Android
  // and in iOS project for iOS
  const soundFile = Platform.OS === 'ios' ? 'ringtone.mp3' : 'ringtone';

  notificationSound = new Sound(soundFile, Sound.MAIN_BUNDLE, (error) => {
    if (error) {
      console.log('Failed to load sound', error);
      return;
    }

    notificationSound?.play((success) => {
      if (!success) {
        console.log('Sound playback failed');
      }
      notificationSound?.release();
      notificationSound = null;
    });
  });
};

const stopNotificationSound = () => {
  if (notificationSound) {
    notificationSound.stop(() => {
      notificationSound?.release();
      notificationSound = null;
    });
  }
};

// Initialize notification channels
async function setupNotificationChannels() {
  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: 'custom_sound_channel',
      name: 'Custom Sound Channel',
      sound: 'ringtone', // Make sure this matches your sound file name
      importance: AndroidImportance.HIGH,
      vibration: true,
      vibrationPattern: [300, 500],
    });
  }
}

// Call this when your app starts
setupNotificationChannels();

// Foreground messages
messaging().onMessage(async remoteMessage => {
  console.log('Foreground message received', remoteMessage);

  // Play sound immediately for foreground
  playNotificationSound();

  // Display notification
  await notifee.displayNotification({
    title: remoteMessage.notification?.title,
    body: remoteMessage.notification?.body,
    android: {
      channelId: 'custom_sound_channel',
      sound: 'ringtone',
      importance: AndroidImportance.HIGH,
    },
    ios: {
      sound: 'ringtone.mp3',
    },
  });
});

// Background messages
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Background message received', remoteMessage);

  // Play sound for background messages
  playNotificationSound();

  // Display notification
  await notifee.displayNotification({
    title: remoteMessage.notification?.title,
    body: remoteMessage.notification?.body,
    android: {
      channelId: 'custom_sound_channel',
      sound: 'ringtone',
      importance: AndroidImportance.HIGH,
    },
    ios: {
      sound: 'ringtone.mp3',
    },
  });
});

// Notification opened from quit state
messaging().getInitialNotification().then(remoteMessage => {
  if (remoteMessage) {
    console.log('Notification opened from quit state', remoteMessage);
    // Play sound when notification is opened from quit state
    playNotificationSound();
    navigationRef.current?.navigate('Notification');
  }
});

// Handle notification events
notifee.onForegroundEvent(async ({ type, detail }) => {
  if (type === EventType.PRESS) {
    console.log('Notification pressed in foreground');
  }
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type === EventType.PRESS) {
    console.log('Notification pressed in background');
  }
  return Promise.resolve();
});