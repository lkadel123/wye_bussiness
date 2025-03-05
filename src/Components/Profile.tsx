import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import CustomStatusBar from '../common/component/Statusbar';
import color from '../common/consts/color';
import {fontSizes, spacingSizes} from '../common/consts/size';
import {HEIGHT} from '../common/consts/config';
import RestaurantDetails from './ResturantDetails';
import CryptoJS from 'crypto-js';

export default function Resturant() {
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);
  const [restaurants, setRestaurants] = useState<any>([]);

  const fetchRestaurantDetails = async () => {
    setLoading(true);
    try {
      const Api_Token = 'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';


      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        throw new Error('Token not found');
      }
      const url = 'https://orderingspace.com/api/restaurant-list';
      const verb = 'POST';
  
      // Empty body but still generate MD5 hash
      const jsonBody = JSON.stringify({empty:true});
      console.log("📌 JSON Body:", jsonBody);
  
      const md5Body = CryptoJS.MD5(jsonBody).toString();
      console.log("🔢 MD5 Hash of Body:", md5Body);
  
      // Construct string for hashing
      const stringToHash = `${verb}\n${url}\n${md5Body}`;
      console.log("🔗 String to Hash:", stringToHash);
  
      // Generate HMAC-SHA256 hash and encode in Base64
      const hash = CryptoJS.HmacSHA256(stringToHash, Api_Token).toString();
      const base64Hash = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(hash));
      console.log("📡 Authorization Header:", `Bearer ${base64Hash}`);
  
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
  
      const data = await response.json();
      console.log('📦 API Response:', data);
  
      if (data?.status === 'done') {
        setRestaurants(data.result);
        console.log(restaurants, 'this is response');
      } else {
        throw new Error(data?.message || 'Failed to fetch restaurant details');
      }
    } catch (error) {
      console.error('❌ Error fetching restaurant details:', error);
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

  return (

    <>

      <CustomStatusBar backgroundColor={color.white} />
      <ScrollView style={styles.container}>
        <Text style={styles.resturantText}>Restaurants</Text>
        {restaurants.length === 0 ? (
          <View style={styles.noDataContainer}>
            <Text style={styles.noRestaurantsText}>No Data Found</Text>
          </View>
        ) : (
          restaurants.map((restaurant: any) => (
            <View key={restaurant.id} style={styles.infoContainer}>
              {restaurant.image && (
                <Image
                  source={{uri: restaurant.image}}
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
                  navigation.navigate('RestaurantDetails', {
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
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
    marginTop: spacingSizes.medium,
  },
  restaurantImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 10,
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
  },
  resturantText: {
    fontSize: fontSizes.large,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: HEIGHT / 2.4,
  },
});
