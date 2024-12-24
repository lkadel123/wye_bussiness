import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RestaurantDetails from './ResturantDetails';
import ResturantTwo from './ResturantTwo';
import Category from './Categrory';

export default function ConditionalPageTwo() {
  const [loading, setLoading] = useState(false);
  const [restaurants, setRestaurants] = useState<any>([]);

  const fetchRestaurantDetails = async () => {
    setLoading(true);
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const response = await fetch('https://alwayschow.com/api/restaurant-list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Token: storedToken,
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === 'done') {
        setRestaurants(data.result);
      }
    } catch (error) {
      console.error('Error fetching restaurant details:', error);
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
