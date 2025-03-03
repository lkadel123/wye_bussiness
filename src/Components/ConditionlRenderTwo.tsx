import { StyleSheet, Text, View, ActivityIndicator, Alert } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RestaurantDetails from './ResturantDetails';
import ResturantTwo from './ResturantTwo';
import Category from './Categrory';
import CryptoJS from 'crypto-js';
export default function ConditionalPageTwo() {
  const [loading, setLoading] = useState(false);
  const [restaurants, setRestaurants] = useState<any>([]);

  const fetchRestaurantDetails = async () => {
    setLoading(true);
    try {
      const Api_Token = 'a3f9b8c1d6e7f2a4b5c6d7e8f9a1HP16c3d4e5f6a7b8c9d0e1f2';
     
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        Alert.alert('Error', 'User not authenticated. Please log in.');
        return;
      }
  
      const url = 'https://alwayschow.com/api/restaurant-list';
      const verb = 'POST';
  
      // Request body (empty in this case)
      const requestBody = {empty:true};
  
      // Convert body to JSON and generate MD5 hash
      const jsonBody = JSON.stringify(requestBody);
      const md5Body = CryptoJS.MD5(jsonBody).toString();
  
      // Construct string for hashing
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(hash));
  
      console.log('Authorization Header:', `Bearer ${base64Hash}`);
  
      // API Call
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
         Token:storedToken,
         apiToken: base64Hash,
        },
        body: jsonBody,
      });
  
      if (!response.ok) {
        throw new Error(`Server error! Status: ${response.status}`);
      }
  
      const data = await response.json();
      if (data?.status === 'done') {
        setRestaurants(data.result);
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
  if (restaurants.length === 1) {
    return <Category />;
  } else {
    return <ResturantTwo />;
  }
}

const styles = StyleSheet.create({});
