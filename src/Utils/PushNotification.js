// import messaging from '@react-native-firebase/messaging';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Platform, PermissionsAndroid } from 'react-native';
// import { navigationRef } from '../common/component/NavigationService';
// import notifee from '@notifee/react-native';
// import Sound from 'react-native-sound';

// // Keep track of the sound instance
// let notificationSound = null;

// export async function requestUserPermission() {
//   if (Platform.OS == 'android' && Platform.Version >= 33) {
//     const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
//     if (granted == PermissionsAndroid.RESULTS.GRANTED) {
//       getFCMToken();
//     } else {
//       console.log('Notification permission denied');
//     }
//   } else {
//     const authStatus = await messaging().requestPermission();
//     const enabled =
//       authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
//       authStatus === messaging.AuthorizationStatus.PROVISIONAL;
//     if (enabled) {
//       getFCMToken();
//     }
//   }
// }

// const getFCMToken = async () => {
//   let fcmToken = await AsyncStorage.getItem('fcmToken');
//   if (!fcmToken) {
//     try {
//       await messaging().registerDeviceForRemoteMessages();
//       const token = await messaging().getToken();
//       if (token) {
//         await AsyncStorage.setItem('fcmToken', token);
//       }
//     } catch (error) {
//       console.log('Error getting FCM token', error);
//     }
//   }
// };

// const playNotificationSound = () => {
//   stopNotificationSound();
  
//   const soundFile = Platform.OS === 'ios' ? 'ringtone1.mp3' : 'ringtone1.mp3';
  
//   notificationSound = new Sound(soundFile, Sound.MAIN_BUNDLE, (error) => {
//     if (error) {
//       console.log('Failed to load sound', error);
//       return;
//     }
    
//     notificationSound?.play((success) => {
//       if (!success) {
//         console.log('Sound playback failed');
//       }
//       notificationSound?.release();
//       notificationSound = null;
//     });
//   });
// };

// const stopNotificationSound = () => {
//   if (notificationSound) {
//     notificationSound.stop(() => {
//       notificationSound?.release();
//       notificationSound = null;
//     });
//   }
// };

// // Foreground messages
// messaging().onMessage(async remoteMessage => {
//   console.log('Foreground message received', remoteMessage);
  
//   // Play sound immediately for foreground
//   playNotificationSound();
  
//   // Display notification
//   await notifee.displayNotification({
//     title: remoteMessage.notification?.title,
//     body: remoteMessage.notification?.body,
//     android: {
//       channelId: 'default',
//       sound: 'ringtone1',
//       vibration: true,
//       vibrationPattern: [300, 500],
//       importance: AndroidImportance.HIGH,
//     },
//     ios: {
//       sound: 'ringtone1.mp3',
//     },
//   });
// });

// // Background messages
// messaging().setBackgroundMessageHandler(async remoteMessage => {
//   console.log('Background message received', remoteMessage);
  
//   // Play sound for background messages
//   playNotificationSound();
  
//   // Create a channel for Android
//   if (Platform.OS === 'android') {
//     await notifee.createChannel({
//       id: 'default',
//       name: 'Default Channel',
//       sound: 'ringtone1',
//       vibration: true,
//       vibrationPattern: [300, 500],
//       importance: AndroidImportance.HIGH,
//     });
//   }
  
//   // Display notification
//   await notifee.displayNotification({
//     title: remoteMessage.notification?.title,
//     body: remoteMessage.notification?.body,
//     android: {
//       channelId: 'default',
//       sound: 'ringtone1',
//       vibration: true,
//     },
//     ios: {
//       sound: 'ringtone1.mp3',
//     },
//   });
// });

// // Notification opened from quit state
// messaging().getInitialNotification().then(remoteMessage => {
//   if (remoteMessage) {
//     console.log('Notification opened from quit state', remoteMessage);
//     navigationRef.current?.navigate('Notification');
//   }
// });

// // Handle notification sound when app is in background
// notifee.onBackgroundEvent(async ({ type, detail }) => {
//   if (type === EventType.PRESS) {
//     console.log('Notification pressed in background');
//   }
// });

import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, PermissionsAndroid } from 'react-native';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import Sound from 'react-native-sound';
import { navigationRef } from '../common/component/NavigationService';

let notificationSound = null;

export async function requestUserPermission() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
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
  const existingToken = await AsyncStorage.getItem('fcmToken');
  if (!existingToken) {
    try {
      await messaging().registerDeviceForRemoteMessages();
      const token = await messaging().getToken();
      if (token) {
        await AsyncStorage.setItem('fcmToken', token);
      }
    } catch (error) {
      console.log('Error getting FCM token:', error);
    }
  }
};

const playNotificationSound = () => {
  stopNotificationSound();

  const soundFile = Platform.OS === 'ios' ? 'ringtone1.mp3' : 'ringtone1';
  notificationSound = new Sound(soundFile, Sound.MAIN_BUNDLE, (error) => {
    if (error) {
      console.log('Failed to load the sound', error);
      return;
    }

    notificationSound?.play((success) => {
      if (!success) {
        console.log('Playback failed');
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

// Foreground Message
messaging().onMessage(async remoteMessage => {
  console.log('Foreground notification:', remoteMessage);
  playNotificationSound();

  await displayLocalNotification(remoteMessage);
});

// Background Message
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Background notification:', remoteMessage);
  playNotificationSound();

  await createNotificationChannel();
  await displayLocalNotification(remoteMessage);
});

const createNotificationChannel = async () => {
  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: 'custom_sound_channel',
      name: 'Default Channel',
      sound: 'ringtone',
      importance: AndroidImportance.HIGH,
      vibration: true,
      vibrationPattern: [300, 500],
    });
  }
};

const displayLocalNotification = async (remoteMessage) => {
  await notifee.displayNotification({
    title: remoteMessage.notification?.title || 'Notification',
    body: remoteMessage.notification?.body || 'You have a new message',
    android: {
      channelId: 'custom_sound_channel',
      sound: 'ringtone', // must match file name in `res/raw`
      importance: AndroidImportance.HIGH,
      
    },
    ios: {
      sound: 'ringtone',
    },
  });
};

// Notification from quit state
messaging().getInitialNotification().then(remoteMessage => {
  if (remoteMessage) {
    console.log('Opened from quit:', remoteMessage);
    navigationRef.current?.navigate('Notification');
  }
});

// Background tap handling
notifee.onBackgroundEvent(async ({ type, detail }) => {
  if (type === EventType.PRESS) {
    console.log('User pressed the notification in background');
    navigationRef.current?.navigate('Notification');
  }
});
