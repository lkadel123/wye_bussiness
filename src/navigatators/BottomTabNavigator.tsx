import {StyleSheet, View, Text, Image} from 'react-native';
import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import color from '../common/consts/color';
import {fontFamily, spacingSizes} from '../common/consts/size';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import OrderPage from '../Components/OrderPage';
import OrderList from '../Components/OrderList';
import Profile from '../Components/Profile';
import Resturant from '../Components/Profile';
import Menu from '../Components/Menu';
import Entypo from "react-native-vector-icons/Entypo"
import ResturantTwo from '../Components/ResturantTwo';
import ConditionalPage from '../Components/ConditionalPage';
import ConditionalPageTwo from '../Components/ConditionlRenderTwo';
const BottomTab = createBottomTabNavigator();
export default function BottomNavigationTab() {
  
  return (
    <>
      <BottomTab.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          tabBarLabelStyle: {
            fontFamily: fontFamily.regular,
            marginBottom: spacingSizes.smallMedium,
          },
          tabBarStyle: {
            // backgroundColor: '#1977A7',
            height: 60,
            borderWidth: 1,
            borderTopLeftRadius: spacingSizes.mediumLarge,
            borderTopRightRadius: spacingSizes.mediumLarge,
            borderColor:color.mahndi
          },
        }}>
       
        <BottomTab.Screen
          name="OrderPage"
          component={OrderList}
          options={{
            tabBarLabel: 'Pending order',
            tabBarActiveTintColor: color.black,
            tabBarIcon: ({color, focused}) => {
              return (
                <FontAwesome6
                  name="clipboard-list"
                  color={focused ? '#9DAD5A' : 'grey'}
                  size={spacingSizes.large}
                />
              );
            },
          }}
        />
         <BottomTab.Screen
          name="Order Pending"
          component={OrderPage}
          options={{
            tabBarLabel: 'Order List',
            tabBarActiveTintColor: color.black,
            tabBarIcon: ({color, focused}) => {
              return (
                <MaterialIcons
                  name="dashboard"
                  color={focused ? '#9DAD5A' : 'grey'}
                  size={spacingSizes.large}
                />
              );
            },
          }}
        />
        <BottomTab.Screen
          name="ConditionalPage"
          component={ConditionalPage}
          options={{
            tabBarLabel: ' Restaurants',
            tabBarActiveTintColor: color.black,
            tabBarIcon: ({color, focused}) => {
              return (
                <FontAwesome5
                  name="hotel"
                  color={focused ? '#9DAD5A' : 'grey'}
                  size={spacingSizes.large}
                />
              );
            },
          }}
        />
        <BottomTab.Screen
          name="ConditionalPageTwo"
          component={ConditionalPageTwo}
          options={{
            tabBarLabel: 'Menu',
            tabBarActiveTintColor: color.black,
            tabBarIcon: ({color, focused}) => {
              return (
                <Entypo
                  name="menu"
                  color={focused ? '#9DAD5A' : 'grey'}
                  size={spacingSizes.large}
                />
              );
            },
          }}
        />
      </BottomTab.Navigator>
    </>
  );
}
const styles = StyleSheet.create({
  logo: {
    height: 20,
    width: 20,
  },
});
