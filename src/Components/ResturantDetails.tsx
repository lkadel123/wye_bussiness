import React, {useCallback, useEffect, useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import CryptoJS from 'crypto-js';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useRoute,
  useNavigation,
  useFocusEffect,
} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import CustomStatusBar from '../common/component/Statusbar';
import color from '../common/consts/color';
import Resturant from './Profile';

export default function RestaurantDetails() {
  const [loading, setLoading] = useState(false);
  const [restaurant, setRestaurant] = useState<any>([]);
  const route = useRoute<any>();
  const {id} = route.params || {};
  const [rid, setRid] = useState(id);
  console.log(rid, 'this is id');
  const navigation = useNavigation<any>();
  const fetchRestaurantDetails = async () => {
    setLoading(true);
    try {
      const Api_Token = 'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';

      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        Alert.alert('Error', 'User not authenticated. Please log in.');
        setLoading(false);
        return;
      }
      const url = 'https://orderingspace.com/api/restaurant-detail';
      const verb = 'POST';
      const requestBody = {rid};
      console.log(requestBody, '===');
      // Convert body to JSON and generate MD5 hash
      const jsonBody = JSON.stringify(requestBody);
      const md5Body = CryptoJS.MD5(jsonBody).toString();
      console.log(md5Body, 'this is data');
      // Construct string for hashing
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
     const base64Hash = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(hash));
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
        throw new Error(`Server error! Status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === 'done' && data?.result) {
        setRestaurant(data.result);
        console.log('Restaurant details fetched successfully:', data.result);
      } else {
        Alert.alert('Error', 'No restaurant menu found.');
      }
    } catch (error) {
      console.error('Error fetching restaurant details:', error);
      // Alert.alert(
      //   'Error',
      //   'Failed to fetch restaurant details. Please try again.',
      // );
    } finally {
      setLoading(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      fetchRestaurantDetails();
    }, []),
  );
  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.noDataContainer}>
        <Text style={styles.noDataText}>No restaurant details available.</Text>
      </View>
    );
  }

  return (
    <>
      <CustomStatusBar backgroundColor={color.white} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={30} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Restaurant Details</Text>
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        {restaurant.map((panel: any) => (
          <View style={styles.card} key={panel.id}>
            <Text style={styles.title}>{panel.rname || 'N/A'}</Text>
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Address: </Text>
              {panel.address || 'N/A'}
            </Text>
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Phone 1: </Text>
              {panel.phone1 || 'N/A'}
            </Text>
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Phone 2: </Text>
              {panel.phone2 || 'N/A'}
            </Text>
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Status: </Text>
              {panel.status || 'N/A'}
            </Text>
            <Text style={styles.infoText}>
              <Text style={styles.bold}>Delivery Type: </Text>
              {panel.delivery_type || 'N/A'}
            </Text>

            <TouchableOpacity
              style={styles.updateButton}
              onPress={() =>
                navigation.navigate('RestaurantUpdate', {
                  id: panel.id,
                  phone: panel.phone1,
                  phonetwo: panel.phone2,
                  name: panel.owner,
                  status: panel.status,
                  deliveryType: panel.delivery_type,
                  email: panel.email_address,
                })
              }>
              <Text style={styles.updateButtonText}>Update Restaurant</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.updateButton}
              onPress={() =>
                navigation.navigate('ConditionalPageTwo', {
                  id: panel.id,
                  phone: panel.phone1,
                  phonetwo: panel.phone2,
                  name: panel.owner,
                  status: panel.status,
                  deliveryType: panel.delivery_type,
                  email: panel.email_address,
                })
              }>
              <Text style={styles.updateButtonText}>Update Menu</Text>
            </TouchableOpacity>
            <Text
              style={{color: color.black, marginTop: 10}}
              onPress={() => Linking.openURL('tel:7185503757')}>
              SUPPORT: For Hour changes, menu updates, or any other profile
              support - call or text us at 718-550-3757
            </Text>
          </View>
        ))}
      </ScrollView>
    </>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: color.white,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 'black',
  },
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 10,
    lineHeight: 22,
  },
  bold: {
    fontWeight: 'bold',
    color: '#333',
  },
  updateButton: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#007bff',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  updateButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
});
