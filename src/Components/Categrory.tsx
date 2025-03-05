import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import CustomStatusBar from '../common/component/Statusbar';
import color from '../common/consts/color';
import {spacingSizes} from '../common/consts/size';
import {useNavigation, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import EvilIcons from 'react-native-vector-icons/EvilIcons';
import CryptoJS from 'crypto-js';
const {width} = Dimensions.get('window');

interface Item {
  item_id: string;
  item_name: string;
  price: string;
  item_status: string;
}

interface Category {
  category_id: string;
  category_name: string;
  items: Item[];
}

interface Menu {
  menu_id: string;
  menu_name: string;
  categories: Category[];
}

export default function Category() {
  const route = useRoute<any>();
  const {id, name} = route.params || {};
  const Navigation = useNavigation<any>();
  const [menus, setMenus] = useState<Menu[]>([]);
  const [expandedMenus, setExpandedMenus] = useState<{[key: string]: boolean}>(
    {},
  );
  const [expandedCategories, setExpandedCategories] = useState<{
    [key: string]: boolean;
  }>({});
  const [loading, setLoading] = useState(false);

  const fetchMenus = async (): Promise<void> => {
    setLoading(true);
    try {
      const Api_Token = 'a3f*b8c1d$e7f2a!@5c@#6d7e8f#1HP16c&WR3d4&%fGB7b8!9TGYf2';


      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        Alert.alert('Error', 'User not authenticated. Please log in.');
        return;
      }
  
      const url = 'https://orderingspace.com/api/get-menu';
      const verb = 'POST';
      // Request body
      const requestBody = { rid: id };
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
          Authorization: `Bearer ${storedToken}`,
        },
        body: jsonBody,
      });
      if (!response.ok) {
        throw new Error(`Server error! Status: ${response.status}`);
      }
      const data = await response.json();
      if (data?.status === 'done' && data?.result) {
        setMenus(data.result);
        console.log(menus, '&&&&&&&&&&&&&&&&&');
        console.log(menus, 'this is menu');
      } else {
        // Alert.alert('Error', 'No restaurant details found.');
      }
    } catch (error) {
      console.error('Error fetching menus:', error);
      Alert.alert('Error', 'Unable to fetch menu data.');
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchMenus();
  }, []);

  const toggleMenuVisibility = (menuId: string): void => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId],
    }));
  };

  const toggleCategoryVisibility = (categoryId: string): void => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const renderItem = ({item}: {item: Item}) => (
    <TouchableOpacity
      onPress={() => {
        Navigation.navigate('EditMainu', {
          rid: item.rid,
          id: item.item_id,
          statuss: item.item_status,
          avilable: item.item_availability,
          update_type: 'update_item',
          startDate: item.start_date,
          endDate: item.end_date,
          days: item.days,
        });
      }}
      style={styles.itemContainer}>
      <Text style={styles.itemText}>{item.item_name}</Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacingSizes.medium,
        }}>
        <TouchableOpacity
          onPress={() => {
            Navigation.navigate('EditMainu', {
              rid: item.rid,
              id: item.item_id,
              statuss: item.item_status,
              avilable: item.item_availability,
              update_type: 'update_item',
              startDate: item.start_date,
              endDate: item.end_date,
              days: item.days,
            });
          }}>
          {/* <Text>Edit</Text> */}
          <EvilIcons name="pencil" size={spacingSizes.large} />
        </TouchableOpacity>
        <Text style={styles.itemPrice}>${item.price}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderCategory = ({item}: {item: Category}) => (
    <View style={styles.categoryContainer}>
      <View style={styles.categoryHeader}>
        <Text style={styles.categoryText}>{item.category_name}</Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacingSizes.medium,
          }}>
          <TouchableOpacity
            onPress={() => {
              Navigation.navigate('EditMainu', {
                rid: item.rid,
                id: item.category_id,
                statuss: item.category_status,
                avilable: item.category_available,
                update_type: 'update_category',
                startDate: item.start_date,
                endDate: item.end_date,
                days: item.days,
              });
            }}>
            {/* <Text>Edit</Text> */}
            <EvilIcons name="pencil" size={spacingSizes.large} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => toggleCategoryVisibility(item.category_id)}
            style={styles.plusButton}>
            <Text style={styles.plusIcon}>
              {expandedCategories[item.category_id] ? '-' : '+'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      {expandedCategories[item.category_id] && (
        <FlatList
          data={item.items}
          keyExtractor={item => item.item_id}
          renderItem={renderItem}
        />
      )}
    </View>
  );

  const renderMenu = ({item}: {item: Menu}) => (
    <View style={styles.menuContainer}>
      <View style={styles.menuHeader}>
        <Text style={styles.menuText}>{item.menu_name}</Text>
        <View
          style={{
            flexDirection: 'row',
            gap: spacingSizes.mediumLarge,
            alignItems: 'center',
          }}>
          <TouchableOpacity
            onPress={() => {
              Navigation.navigate('EditMainu', {
                rid: item.rid,
                id: item.menu_id,
                statuss: item.menu_status,
                avilable: item.menu_available,
                update_type: 'update_menu',
                startDate: item.start_date,
                endDate: item.end_date,
                days: item.days,
              });
            }}>
            {/* <Text>Edit</Text> */}
            <EvilIcons name="pencil" size={spacingSizes.large} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => toggleMenuVisibility(item.menu_id)}
            style={styles.plusButton}>
            <Text style={styles.plusIcon}>
              {expandedMenus[item.menu_id] ? '-' : '+'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      {expandedMenus[item.menu_id] && (
        <FlatList
          data={item.categories}
          keyExtractor={category => category.category_id}
          renderItem={renderCategory}
        />
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <CustomStatusBar backgroundColor={color.white} />
      <View
        style={{
          flexDirection: 'row',
          marginVertical: 10,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <TouchableOpacity onPress={() => Navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={color.black} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Restaurant Menu</Text>
        {/* <Text style={styles.header}>{name}</Text> */}
        <Text style={styles.header}></Text>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : menus.length === 0 ? (
        <Text style={styles.errorText}>No menus available.</Text>
      ) : (
        <FlatList
          data={menus}
          keyExtractor={menu => menu.menu_id}
          renderItem={renderMenu}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 'black',
  },
  menuContainer: {
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 5,
    backgroundColor: '#E0F7FA',
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
  },
  menuText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  plusButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 15,
  },
  plusIcon: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  categoryContainer: {
    paddingHorizontal: 10,
    backgroundColor: '#f0f0f0',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  categoryText: {
    fontSize: 16,
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  itemText: {
    fontSize: 14,
    padding: spacingSizes.medium,
  },
  itemPrice: {
    fontSize: 14,
    color: '#007AFF',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});
