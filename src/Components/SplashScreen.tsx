import {StyleSheet, View, Image, Dimensions, Animated} from 'react-native';
import React, {useEffect, useRef} from 'react';
import color from '../common/consts/color';
import Statusbar from '../common/component/Statusbar';
import {CommonActions, useNavigation} from '@react-navigation/native';
import {useLogin} from '../context/LoginProvider';

const {width, height} = Dimensions.get('window');

export default function SplashScreen() {
  const logoPositionY = useRef(new Animated.Value(0)).current; // Vertical animation
  const logoPositionX = useRef(new Animated.Value(-width)).current; // Horizontal animation, starting offscreen to the left
  const {isLoggedIn} = useLogin();

  useEffect(() => {
    // Animate the logo from left to center and then move it upwards
    Animated.parallel([
      Animated.timing(logoPositionX, {
        toValue: 0, // Move to the center (0 means center in this case)
        duration: 2000, // 2 seconds
        useNativeDriver: true,
      }),
      Animated.timing(logoPositionY, {
        toValue: height / 12,
        duration: 2000, // 2 seconds
        useNativeDriver: true,
      }),
    ]).start();
  }, [logoPositionX, logoPositionY]);

  const navigation = useNavigation<any>();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isLoggedIn) {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'BottomTab'}],
          }),
        );
      } else {
        navigation.navigate('Login');
      }
    }, 4000); // 4 seconds delay for the splash screen

    return () => clearTimeout(timer);
  }, [isLoggedIn, navigation]);

  return (
    <View style={styles.container}>
      <Statusbar backgroundColor={color.white} />
      <Image style={{width:1.2,alignSelf:"center"}} resizeMode="contain" source={require('../assets/img/logo.jpg')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    shadowColor: 'rgba(0, 0, 0, 0.2)',
  },
});
