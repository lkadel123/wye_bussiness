import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  Button,
  ScrollView,
  StatusBar,
  Alert,
  TouchableOpacity,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {RadioButton} from 'react-native-paper';
import CustomStatusBar from '../common/component/Statusbar';
import Icon from 'react-native-vector-icons/Ionicons';
import color from '../common/consts/color';
import {spacingSizes} from '../common/consts/size';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
export default function RestaurantUpdate() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const {id, phone, phoneTwo, name, status, deliveryType, email} = route.params;

  const [formData, setFormData] = useState({
    rid: id,
    owner: name || '',
    emailAddress: email || '',
    phone1: phone || '',
    phone2: phoneTwo || '',
    status: status || '',
    deliveryType: deliveryType || '',
  });

  const [errors, setErrors] = useState({
    owner: '',
    phone1: '',
    status: '',
    deliveryType: '',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({...prev, [field]: value}));
    setErrors(prev => ({...prev, [field]: ''}));
  };

  const validateForm = () => {
    const {owner, phone1, status, deliveryType} = formData;
    const newErrors = {};

    if (!owner.trim()) newErrors.owner = 'Owner is required';
    if (!phone1.trim()) newErrors.phone1 = 'Phone 1 is required';
    if (!status) newErrors.status = 'Status is required';
    if (status && !deliveryType) newErrors.deliveryType = 'Delivery Type is required if Status is selected';
    return newErrors;
  };



  const handleUpdate = async () => {
    const formErrors = validateForm();
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;
  
    const filteredData = {
      ...formData,
      status: formData.status || route.params.status,
      deliveryType: formData.deliveryType || route.params.deliveryType,
    };
  
    console.log('Filtered Data:', filteredData);
  
    try {
    const Api_Token = 'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';
      
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        Alert.alert('Error', 'Token not found. Please log in again.');
        return;
      }
  
      const url = 'https://orderingspace.com/api/restaurant-update';
      const verb = 'POST';
  
      // Convert body to JSON and generate MD5 hash
      const jsonBody = JSON.stringify(filteredData);
      const md5Body = CryptoJS.MD5(jsonBody).toString();
  
      // Construct string for hashing
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(hash));
  
      console.log('Authorization Header:', `Bearer ${base64Hash}`);
  
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
         apiToken:base64Hash,
         Authorization: `Bearer ${storedToken}`,
        },
        body: jsonBody,
      });
  
      const data = await response.json();
      console.log('API Response:', data);
  
      if (data?.status === 'done') {
        Alert.alert('Success', 'Restaurant updated successfully!');
        navigation.navigate('BottomTab');
      } else {
        Alert.alert('Error', data?.message || 'An error occurred');
      }
    } catch (error) {
      console.error('Error updating restaurant:', error);
      Alert.alert('Error', 'An error occurred. Please try again later.');
    }
  };
  
  
  return (
    <>
      <CustomStatusBar backgroundColor="#fff" />
      <ScrollView style={styles.container}>
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color={color.black} />
          </TouchableOpacity>
          <Text style={styles.header}>Updating Restaurant</Text>
          <Text style={styles.header}></Text>
        </View>
        {/* Owner */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Owner</Text>
          <TextInput
            style={styles.input}
            placeholder="Mr. Jack Brown"
            value={formData.owner}
            onChangeText={value => handleInputChange('owner', value)}
          />
          {errors.owner && <Text style={styles.error}>{errors.owner}</Text>}
        </View>

        {/* Email Address */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="info@restaurant.com"
            keyboardType="email-address"
            value={formData.emailAddress}
            onChangeText={value => handleInputChange('emailAddress', value)}
          />
        </View>

        {/* Phone 1 */}
        {/* <View style={styles.formGroup}>
          <Text style={styles.label}>Phone 1</Text>
          <TextInput
            style={styles.input}
            placeholder="+1 21273613008"
            keyboardType="phone-pad"
            value={formData.phone1}
            onChangeText={value => handleInputChange('phone1', value)}
          />
          {errors.phone1 && <Text style={styles.error}>{errors.phone1}</Text>}
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Phone 2 (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="+1 12345678948"
            keyboardType="phone-pad"
            value={formData.phone2}
            onChangeText={value => handleInputChange('phone2', value)}
          />
        </View> */}

        {/* Status */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Status</Text>
          <RadioButton.Group
            onValueChange={value => handleInputChange('status', value)}
            value={formData.status}
          >
            <RadioButton.Item label="Open" value="Open" />
            <RadioButton.Item label="Closed Today" value="Closed" />
          </RadioButton.Group>
          {errors.status && <Text style={styles.error}>{errors.status}</Text>}
        </View>

        {/* Delivery Type */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Delivery Type</Text>
          <RadioButton.Group
            onValueChange={value => handleInputChange('deliveryType', value)}
            value={formData.deliveryType}
          >
            <RadioButton.Item label="Both" value="Both" />
            <RadioButton.Item label="Pick Up" value="Pick Up" />
            <RadioButton.Item label="Delivery" value="Delivery" />
          </RadioButton.Group>
          {errors.deliveryType && (
            <Text style={styles.error}>{errors.deliveryType}</Text>
          )}
        </View>

        {/* Update Button */}
        <View style={styles.buttonContainer}>
          <Button title="Update" onPress={handleUpdate} />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  formGroup: {
    marginBottom: 15,
  },
  label: {
    fontWeight: 'bold',
    color: '#34495e',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 5,
    padding: 10,
    backgroundColor: '#fff',
  },
  buttonContainer: {
    marginTop: 20,
  },
  error: {
    color: 'red',
    fontSize: 12,
    marginTop: 5,
  },
});
