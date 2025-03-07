import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Modal,
  Button,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Statusbar from '../common/component/Statusbar';
import color from '../common/consts/color';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {fontSizes, spacingSizes} from '../common/consts/size';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {requestUserPermission} from '../Utils/PushNotification';
import messaging from '@react-native-firebase/messaging';
import {useLogin} from '../context/LoginProvider';
import CryptoJS from 'crypto-js';

import {WIDTH} from '../common/consts/config';
export default function LiveOrdersScreen() {
  const navigation = useNavigation<any>();
  const {setIsLoggedIn} = useLogin();
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [liveOrders, setLiveOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      await requestUserPermission();
      await fetchLiveOrders();
    };
    initialize();
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('Foreground notification:', remoteMessage);
      await fetchLiveOrders();
    });
    const unsubscribeBackground = messaging().setBackgroundMessageHandler(
      async remoteMessage => {
        console.log('Background notification:', remoteMessage);
        await fetchLiveOrders();
      },
    );
    return () => {
      unsubscribeForeground();
    };
  }, []);
  useFocusEffect(
    useCallback(() => {
      fetchLiveOrders(); // Fetch data when screen is focused
    }, [])
  );

  const fetchLiveOrders = async (isRefreshing = false) => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const Api_Token = 'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';
      console.log(storedToken, '8888888888');
      if (!storedToken) {
        throw new Error('Token not found');
      }
      const url = 'https://orderingspace.com/api/owner-pending-orders';
      const verb = 'POST';
      // Request body
      const requestBody = {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      };
      console.log(requestBody, '1234567890');
      // Convert body to JSON string and generate MD5 hash
      const jsonBody = JSON.stringify(requestBody);
      const md5Body = CryptoJS.MD5(jsonBody).toString();
      console.log(md5Body, 'this 66666666666');

      // Construct hash string
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(
        CryptoJS.enc.Utf8.parse(hash),
      );

      console.log('Authorization Header:', `Bearer ${base64Hash}`);

      // API Call
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apiToken: base64Hash,
          Authorization: `Bearer ${storedToken}`,
        },
        body: jsonBody,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(data, '%%%%%%5');
      setLiveOrders(data.result);
      console.log(liveOrders, '&&&&&&&&');
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('isLogin');
      setIsLoggedIn(false);
      console.log('User logged out');
    } catch (error) {
      console.error('Failed to logout:', error);
    } finally {
      setModalVisible(false);
      navigation.navigate('Login');
    }
  };
  const onDateChange = (
    event: any,
    selectedDate: Date | undefined,
    setDate: any,
    setDatePickerVisible: any,
  ) => {
    const currentDate = selectedDate || new Date();
    setDate(currentDate);
    if (Platform.OS === 'android') {
      setDatePickerVisible(false);
    }
    fetchLiveOrders();
  };
  const handleOrderAction = async (
    orderid: string,
    actionType: 'Accept' | 'Cancel',
  ) => {
    setLoading(true); // Start loading
    try {
      const response = await fetch(
        'https://alwayschow.com/api/owner-accept-order',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Token: token, // Token without 'Bearer' prefix
          },
          body: JSON.stringify({
            orderid,
            type: actionType, // 'Accept' or 'Cancel'
          }),
        },
      );
      if (response.status === 200) {
        console.log(response, 'this is pendding');
        fetchLiveOrders();
        navigation.navigate('OrderDetails', {orderid});
      } else {
        console.error('Error in order action:', response.status);
      }
    } catch (error) {
      console.error('Error handling order action:', error);
    } finally {
      setLoading(false); // Stop loading once done
    }
  };
  useEffect(() => {
    fetchLiveOrders();
  }, []);
  // Render each order item
  const renderOrderItem = ({item}: any) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('OrderDetails', {orderid: item.id})}>
      <View style={styles.orderCard}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
          <View>
            <Text style={styles.orderTexts}>#{item.id}</Text>
            <Text
              style={[
                styles.labels,
                {color: item.cash_type === 'CASH' ? 'red' : 'green'},
              ]}>
              {item.cash_type}
            </Text>
            {item.delivery_type ? (
              <>
                <Text style={styles.label}>{item.delivery_type}</Text>
              </>
            ) : null}
          </View>
          <View>
            <Text style={styles.orderText}>{item.fname}</Text>
            <Text
              style={[
                styles.labels,
                {color: item.cash_type === 'CASH' ? 'red' : 'green'},
              ]}>
              ${item.total_paid}
            </Text>
            {item.address ? (
              <Text style={styles.label}>{item.address}</Text>
            ) : null}
            <Text style={styles.label}>{item.phone}</Text>
          </View>
        </View>
        {/* <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={() => handleOrderAction(item.id, 'Accept')}>
            <Text style={styles.buttonText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleOrderAction(item.id, 'Cancel')}>
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
        </View> */}
      </View>
    </TouchableOpacity>
  );

  // Format date for display
  const formatDate = (date: any) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    return `${month}/${day}/${year}`;
  };
  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No orders</Text>
    </View>
  );
  return (
    <View style={styles.container}>
      <Statusbar backgroundColor={color.white} />
      <View style={styles.contentContainer}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
          <Text style={styles.title}>Pending Orders</Text>
          <TouchableOpacity
            onPress={() => {
              setModalVisible(true);
            }}>
            <Text style={styles.Logouttext}>Logout</Text>
          </TouchableOpacity>
        </View>
        {/* <View style={styles.datePickerContainer}>
          <TouchableOpacity
            style={styles.dateBox}
            onPress={() => setStartDatePickerVisible(true)}>
            <Text style={styles.dateText}>
              Start Date: {formatDate(startDate)}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dateBox}
            onPress={() => setEndDatePickerVisible(true)}>
            <Text style={styles.dateText}>End Date: {formatDate(endDate)}</Text>
          </TouchableOpacity>
        </View> */}

        {/* {isStartDatePickerVisible && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) =>
              onDateChange(
                event,
                selectedDate,
                setStartDate,
                setStartDatePickerVisible,
              )
            }
          />
        )}


        {isEndDatePickerVisible && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) =>
              onDateChange(
                event,
                selectedDate,
                setEndDate,
                setEndDatePickerVisible,
              )
            }
          />
        )} */}

        {loading ? (
          <ActivityIndicator size="large" color={color.black} />
        ) : (
          <FlatList
            data={liveOrders}
            keyExtractor={item => item.id.toString()}
            renderItem={renderOrderItem}
            ListEmptyComponent={renderEmptyComponent}
            refreshing={refreshing}
            onRefresh={() => fetchLiveOrders(true)}
            contentContainerStyle={{flexGrow: 1}}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
      <Modal
        transparent={true}
        animationType="slide"
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>
              Are you sure you want to logout?
            </Text>
            <View style={styles.modalButtonContainer}>
              <Button title="Logout" onPress={handleLogout} color="#4CAF50" />
              <Button
                title="Cancel"
                onPress={() => setModalVisible(false)}
                color="#F44336"
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.white,
  },
  contentContainer: {
    flex: 1,
    marginHorizontal: spacingSizes.mediumLarge,
    marginTop: spacingSizes.large,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    // textAlign: 'center',
    color: color.black,
  },
  orderCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  orderText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: color.deepBlue,
  },
  orderTexts: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'blue',
  },
  buttonContainer: {
    flexDirection: 'row',
    // justifyContent: 'space-between',
    gap: 10,
    marginTop: 16,
  },
  acceptButton: {
    backgroundColor: '#28a745',
    padding: 5,
    borderRadius: 8,
    width: '45%',
  },
  cancelButton: {
    backgroundColor: '#dc3545',
    padding: 5,
    borderRadius: 8,
    width: '45%',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  datePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  dateBox: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    width: '48%',
  },
  dateText: {
    fontSize: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
  },
  label: {
    fontSize: 16,
    color: 'black',
    marginBottom: 8,
    fontWeight: 'bold',
    width: WIDTH / 3,
  },
  labels: {
    fontSize: 20,
    color: 'red',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  Logouttext: {
    color: color.deepBlue,
    marginBottom: 20,
    fontSize: 24,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: 300,
    padding: 14,
    borderRadius: 10,
    backgroundColor: 'white',
    alignItems: 'center',
  },
  modalText: {
    fontSize: 18,
    marginBottom: 20,
    marginVertical: spacingSizes.mediumLarge,
    color: color.black,
  },
  modalButtonContainer: {
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: spacingSizes.smallMedium,
    gap: spacingSizes.mediumLarge,
  },
});
