import { StyleSheet, Text, View, ActivityIndicator, Alert } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
import Restaurant from './Profile';
import RestaurantDetails from './ResturantDetails';

export default function ConditionalPage() {
  const [loading, setLoading] = useState(false);
  const [restaurants, setRestaurants] = useState<any>([]);
  const fetchRestaurantDetails = async () => {
    setLoading(true);
    try {
      const Api_Token = 'a3f9b8c1d6e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8c9TGYf2';
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        Alert.alert('Error', 'User not authenticated. Please log in.');
        return;
      }
  
      const url = 'https://alwayschow.com/api/restaurant-list';
      const verb = 'POST';
  
      // Request body
      const requestBody = {empty:true};
      const jsonBody = JSON.stringify(requestBody);
  
      // Generate MD5 hash of request body
      const md5Body = CryptoJS.MD5(jsonBody).toString();
  
      // Construct the string for hashing
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(hash));
  
      console.log('Authorization Header:', `Bearer ${base64Hash}`);
  
      // API Call
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apiToken: base64Hash,
          Token: storedToken,
        },
        body: jsonBody,
      });
  
      if (!response.ok) {
        throw new Error(`Server error! Status: ${response.status}`);
      }
  
      const data = await response.json();
      if (data?.status === 'done') {
        setRestaurants(data.result);
        console.log(data,"1234567890")
        console.log('Restaurant list fetched successfully:', data.result);
      } else {
        Alert.alert('Error', 'Failed to fetch restaurant list.');
      }
    } catch (error) {
      console.error('Error fetching restaurant details:', error);
      Alert.alert('Error', 'Failed to fetch restaurant details. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      fetchRestaurantDetails();
    }, [])
  );

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  if (restaurants.length === 0) {
    return <RestaurantDetails />;
  } else {
    return <Restaurant />;
  }
}

const styles = StyleSheet.create({});
