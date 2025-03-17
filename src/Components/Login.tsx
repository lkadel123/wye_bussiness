import React, {useEffect, useState} from 'react';
import {
  View,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {CommonActions, useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import messaging from '@react-native-firebase/messaging';
import {getDeviceName} from 'react-native-device-info';
import {useLogin} from '../context/LoginProvider';
import Button from '../common/component/Button';
import Input from '../common/component/TextInput';
import Statusbar from '../common/component/Statusbar';
import {requestUserPermission} from '../Utils/PushNotification';
import color from '../common/consts/color';
import {WIDTH} from '../common/consts/config';
import {fontSizes, spacingSizes} from '../common/consts/size';
import CryptoJS from 'crypto-js';
import { NetworkInfo } from 'react-native-network-info';
export default function Login() {
  const navigation = useNavigation<any>();
  const {setIsLoggedIn, setUser} = useLogin();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [fcmToken, setFcmToken] = useState<any>('');
  const [deviceName, setDeviceName] = useState('');
  const [ipAddress, setIpAddress] = useState<any>('');
console.log(ipAddress,"*******************")
  useEffect(() => {
    NetworkInfo.getIPAddress().then(ip => {
      setIpAddress(ip);
    });
  }, []);
  const getFCMToken = async () => {
    let token = await messaging().getToken();
    setFcmToken(token);
    console.log(token, 'my token');
  };
  console.log(deviceName, 'this is device name');
  const getDeviceDetails = async () => {
    const name = await getDeviceName();
    setDeviceName(name);
  };
  const handleLogin = async () => {
    setUsernameError('');
    setPasswordError('');

    if (!username || username.length < 3) {
      setUsernameError('Username must be at least 3 characters.');
      return;
    }
    if (!password) {
      setPasswordError('Please enter your password.');
      return;
    }

    setLoading(true);

    // Static API Token (same as PHP hToken)
    const Api_Token = 'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';

    // Create request body
    const body = {
      username,
      password,
      device_id: fcmToken,
      device_name: deviceName,
      ipaddress:ipAddress,
    };
    const jsonBody = JSON.stringify(body);
    const md5Body = CryptoJS.MD5(jsonBody).toString();
    const url = 'https://orderingspace.com/api/owner-login';
    const verb = 'POST';
    const stringToHash = `${verb}\n${url}\n${md5Body}`;
    const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
    const base64Hash = CryptoJS.enc.Base64.stringify(
      CryptoJS.enc.Utf8.parse(hash),
    );

    try {
      const response = await axios.post(url, body, {
        headers: {
          Apitoken: base64Hash,
          'Content-Type': 'application/json',
          
        },
      });
      console.log('Response:', response.data);
      if (response.status === 200 && response.data.result) {
        const {token} = response.data.result[0];
        console.log(token,"this is ++++++++++++++")
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('isLogin', 'true');
        setUser(response.data.result);
        setIsLoggedIn(true);
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'BottomTab'}],
          }),
        );
      } else {
        Alert.alert('Error', 'Login failed. Please check your credentials.');
      }
    } catch (error: any) {
      console.error(
        'Login error:',
        error.response ? error.response.data : error,
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    requestUserPermission();
    getFCMToken();
    getDeviceDetails();
  }, []);
  return (
    <View style={styles.container}>
      <Statusbar backgroundColor={color.white} />
      <Image
        style={styles.imageContainer}
        resizeMode="contain"
        source={require('../assets/img/logo.jpg')}
      />
      <View style={styles.shadowBox}>
        <View style={styles.watchContainers}>
          <View>
            <Input
              inputProps={{
                placeholder: 'Enter your username',
                value: username,
                onChangeText: setUsername,
              }}
            />
            {usernameError ? (
              <Text style={styles.errorText}>{usernameError}</Text>
            ) : null}
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.inputPassword}
                placeholderTextColor={color.grey}
                placeholder="************"
                secureTextEntry={!passwordVisible}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                onPress={() => setPasswordVisible(!passwordVisible)}
                style={styles.eyeIcon}>
                <Icon
                  name={passwordVisible ? 'eye-off' : 'eye'}
                  size={25}
                  color={color.grey}
                />
              </TouchableOpacity>
            </View>
            {passwordError ? (
              <Text style={styles.errorText}>{passwordError}</Text>
            ) : null}
          </View>
        </View>
        <Button
          onPress={handleLogin}
          containerStyles={styles.buttonBox}
          title={loading ? 'Signing In...' : 'Sign In'}
          disabled={loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.white,
  },
  imageContainer: {
    width: WIDTH / 1.2,
    alignSelf: 'center',
    height: 200,
    marginTop: spacingSizes.mediumLarge,
  },
  textMain: {
    flexDirection: 'row',
    gap: spacingSizes.small,
    alignSelf: 'center',
  },
  hitext: {
    textAlign: 'center',
    fontWeight: '200',
    fontSize: fontSizes.xlarge,
    color: color.greyBlue,
  },
  singText: {
    textAlign: 'center',
    fontWeight: '400',
    fontSize: fontSizes.normal,
    lineHeight: spacingSizes.large,
    marginBottom: spacingSizes.xxlarge,
    color: color.greyBlue,
  },
  shadowBox: {
    elevation: 2,
    backgroundColor: color.white,
    borderTopLeftRadius: spacingSizes.larger,
    borderTopRightRadius: spacingSizes.larger,
    marginTop: spacingSizes.large,
    flex: 1,
  },
  watchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -spacingSizes.xlarge,
  },
  watch: {
    height: spacingSizes.xxlarge,
    width: spacingSizes.xxlarge,
  },
  watchContainers: {
    padding: spacingSizes.medium,
    marginHorizontal: spacingSizes.mediumLarge,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  inputPassword: {
    height: 50,
    borderWidth: 0.5,
    borderColor: color.black,
    borderRadius: spacingSizes.smallMedium,
    marginTop: spacingSizes.medium,
    padding: spacingSizes.medium,
    flex: 1,
    color: color.black,
  },
  eyeIcon: {
    position: 'absolute',
    right: 10,
    bottom: 14,
  },
  buttonBox: {
    alignSelf: 'center',
    marginTop: spacingSizes.xxxxlarge,
    // position: 'absolute',
    // bottom: 10,
  },
  errorText: {
    color: 'red',
    marginTop: 5,
    marginLeft: 5,
    fontSize: fontSizes.small,
  },
});
