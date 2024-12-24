import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomStatusBar from '../common/component/Statusbar';
import color from '../common/consts/color';
import { fontSizes, spacingSizes } from '../common/consts/size';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { HEIGHT } from '../common/consts/config';
import { Image } from 'react-native';

export default function ResturantTwo() {
  const navigation = useNavigation<any>();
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
        setRestaurants(data.result); // Accessing the array within `result`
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
  useEffect(() => {
    if (restaurants.length === 1) {
      navigation.navigate('RestaurantDetails', { id: restaurants[0].id });
    }
  }, [restaurants, navigation]);
  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <>
 <CustomStatusBar backgroundColor={color.white} />
    <ScrollView style={styles.container}>
      <Text style={styles.resturantText}>Restaurants Menu</Text>
      {restaurants.length === 0 ? (
        <View style={styles.noDataContainer}>
          <Text style={styles.noRestaurantsText}>No Data Found</Text>
        </View>
      ) : (
        restaurants.map((restaurant: any) => (
          <View key={restaurant.id} style={styles.infoContainer}>
            {/* Displaying restaurant image */}
            {restaurant.image && (
              <Image
                source={{ uri: restaurant.image }}
                style={styles.restaurantImage}
                resizeMode="cover"
              />
            )}
            <Text style={styles.name}>{restaurant.rname}</Text>
            <Text style={styles.location}>{restaurant.city}</Text>
            <Text style={styles.location}>Phone: {restaurant.phone1}</Text>
            <Text style={styles.location}>{restaurant.address}</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Category', {
                  id: restaurant.id,
                })
              }
              style={styles.button}>
              <Text style={styles.buttonText}>View Details</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.white,
    paddingHorizontal: 20,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
    marginTop: spacingSizes.medium,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  location: {
    fontSize: 14,
    color: '#888',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#007bff',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  noRestaurantsText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#888',
    marginTop:HEIGHT/2.4
  },
  resturantText:{
    fontSize:fontSizes.large,
    textAlign:"center",
    fontWeight: 'bold',
  },
  restaurantImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 10,
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: HEIGHT / 2.4,
  },
});
