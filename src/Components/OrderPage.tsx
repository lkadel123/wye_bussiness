import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TextInput,
} from 'react-native';
import color from '../common/consts/color';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Statusbar from '../common/component/Statusbar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { spacingSizes } from '../common/consts/size';
import { requestUserPermission } from '../Utils/PushNotification';
import messaging from '@react-native-firebase/messaging';
import CryptoJS from 'crypto-js';

export default function OrderPage() {
  const navigation = useNavigation<any>();
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [isStartDatePickerVisible, setStartDatePickerVisible] = useState(false);
  const [isEndDatePickerVisible, setEndDatePickerVisible] = useState(false);
  const [liveOrders, setLiveOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const formatDate = (date: any) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  useEffect(() => {
    const initialize = async () => {
      await requestUserPermission();
      await fetchLiveOrders();
    };
    initialize();
    const unsubscribeForeground = messaging().onMessage(async (remoteMessage) => {
      console.log('Foreground notification:', remoteMessage);
      await fetchLiveOrders();
    });
    const unsubscribeBackground = messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log('Background notification:', remoteMessage);
      await fetchLiveOrders();
    });
    return () => {
      unsubscribeForeground();
    };
  }, []);

 
  const fetchLiveOrders = async (isRefreshing = false) => {
    if (!isRefreshing) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
  
    try {
      const Api_Token = 'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        throw new Error('Token not found');
      }
  
      const url = 'https://orderingspace.com/api/owner-orders';
      const verb = 'POST';
  
      // Request body
      const requestBody = {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      };
  
      // Convert body to JSON and generate MD5 hash
      const jsonBody = JSON.stringify(requestBody);
      const md5Body = CryptoJS.MD5(jsonBody).toString();
  console.log(jsonBody,"8888")
      // Construct string for hashing
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      const hash = CryptoJS.HmacSHA256(stringToHash,Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(hash));

  console.log(base64Hash,"test123456")
      // API Call
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Apitoken: base64Hash,
          Authorization: `Bearer ${storedToken}`,
        },
        body: jsonBody,
      });
  
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
  
      const data = await response.json();
      setLiveOrders(data.result);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      fetchLiveOrders();
    }, [startDate, endDate])
  );
  const filteredOrders = liveOrders.filter(
    (order:any) =>
      order.id.toString().includes(searchTerm) ||
      order.delivery_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.cash_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.status.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  // useFocusEffect(
  //   useCallback(() => {
  //     fetchLiveOrders();
  //   }, []) // Empty dependency array ensures the callback runs on every focus
  // );
  const renderOrderItem = ({ item }: any) => (
    <TouchableOpacity
      onPress={() => {
        navigation.navigate('OrderDetails', { orderid: item.id });
      }}
      style={styles.tableRow}>
      <Text style={styles.tableCell}>#{item.id}</Text>
      <Text style={[styles.deliveryTypeText, item.delivery_type === 'Delivery' ? styles.deliveryStyle : item.delivery_type === 'Pickup' ? styles.pickupStyle : styles.defaultStyle]}>
        {item.delivery_type}
      </Text>
      <Text style={styles.tableCells}>{item.cash_type}</Text>
      <Text style={styles.tableCell}>${item.total_paid}</Text>
      <Text style={[styles.tableCell, item.status === 'Completed' ? styles.completedStatus : item.status === 'Cancelled' ? styles.cancelStatus : item.status === 'Pending' ? styles.pendingStatus : null]}>
        {item.status}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Statusbar backgroundColor={color.white} />
      <Text style={styles.title}>Orders</Text>
      {/* Date Range Selection */}
      <View style={styles.datePickerContainer}>
        <TouchableOpacity
          style={styles.dateBox}
          onPress={() => setStartDatePickerVisible(true)}>
          <Text style={styles.dateText}>From: {formatDate(startDate)}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.dateBox}
          onPress={() => setEndDatePickerVisible(true)}>
          <Text style={styles.dateText}>To: {formatDate(endDate)}</Text>
        </TouchableOpacity>
      </View>
      {/* Search Box */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search by Order ID, Type, Status"
        placeholderTextColor={color.grey}
        value={searchTerm}
        onChangeText={setSearchTerm}
      />
      {/* Start Date Picker Modal */}
      {isStartDatePickerVisible && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            const currentDate = selectedDate || startDate;
            setStartDate(currentDate);
            setStartDatePickerVisible(false);
          }}
        />
      )}
      {isEndDatePickerVisible && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            const currentDate = selectedDate || endDate;
            setEndDate(currentDate);
            setEndDatePickerVisible(false);
          }}
        />
      )}

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.tableCell, styles.headerText]}>Order ID</Text>
        <Text style={[styles.tableCell, styles.headerText]}>Delivery</Text>
        <Text style={[styles.tableCell, styles.headerText]}>Cash/Credit</Text>
        <Text style={[styles.tableCell, styles.headerText]}>Amount</Text>
        <Text style={[styles.tableCell, styles.headerText]}>Status</Text>
      </View>

      {/* Orders List */}
      {filteredOrders?.length > 0 ? (
  <FlatList
    data={filteredOrders}
    keyExtractor={(item:any) => item.id.toString()}
    renderItem={renderOrderItem}
    refreshing={refreshing}
    onRefresh={() => fetchLiveOrders(true)}
  />
) : (
  <Text style={styles.noOrdersText}>No orders found for the selected date range.</Text>
)}

      {loading && <Text style={styles.loadingText}>Loading...</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 20,
    color: color.black,
    textAlign:"center"
  },
  datePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  dateBox: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    width: '48%',
  },
  dateText: {
    fontSize: 16,
    color: '#000',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
    fontSize: 16,
    color: color.black,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#ccc',
    paddingBottom: 10,
    marginBottom: 10,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingVertical: 10,
    gap: spacingSizes.small,
    alignItems: 'center',
  },
  tableCell: {
    flex: 1,
    fontSize: 14,
    textAlign: 'center',
    color: color.black,
  },
  tableCells: {
    flex: 1,
    fontSize: 14,
    textAlign: 'center',
    color: color.black,
    fontWeight:"bold"
  },
  headerText: {
    fontWeight: 'bold',
    color: color.black,
  },
  completedStatus: {
    color: 'green',
    fontWeight: 'bold',
  },
  cancelStatus: {
    color: 'red',
    fontWeight: 'bold',
  },
  pendingStatus: {
    color: 'orange',
    fontWeight: 'bold',
  },
  deliveryTypeText: {
    fontSize: 16,
  },
  deliveryStyle: {
    color: 'green',
    fontWeight: 'bold',
  },
  pickupStyle: {
    color: 'orange',
    fontWeight: 'bold',
  },
  defaultStyle: {
    color: 'black',
    fontWeight: 'normal',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 18,
  },
  noOrdersText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 18,
    color: color.grey,
  },
});
