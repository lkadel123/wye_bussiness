import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import SplashScreen from '../Components/SplashScreen';
import Onboarding from '../Components/OnBoarding';
import Login from '../Components/Login';
import OrderList from '../Components/OrderList';
import OrderDetails from '../Components/OrderDetails';
import OrderPage from '../Components/OrderPage';
import BottomNavigationTab from './BottomTabNavigator';
import RestaurantUpdate from '../Components/ResturnatUpdate';
import RestaurantDetails from '../Components/ResturantDetails';
import Resturant from '../Components/Profile';
import Category from '../Components/Categrory';
import ResturantTwo from '../Components/ResturantTwo';
import EditMainu from '../Components/EditMainu';
import ConditionalPageTwo from '../Components/ConditionlRenderTwo';


export default function AppStack() {
  const Stack = createStackNavigator();

  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{headerShown: false}}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={Onboarding} /> 
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="OrderList" component={OrderList} />
      <Stack.Screen name="OrderPage" component={OrderPage} />
      <Stack.Screen name="BottomTab" component={BottomNavigationTab} />
      <Stack.Screen name="OrderDetails" component={OrderDetails} />
      <Stack.Screen name="RestaurantUpdate" component={RestaurantUpdate} />
      <Stack.Screen name="RestaurantDetails" component={RestaurantDetails} />
      <Stack.Screen name="Resturant" component={Resturant} />
      <Stack.Screen name="Category" component={Category} />
      <Stack.Screen name="EditMainu" component={EditMainu} />
      <Stack.Screen name="ResturantTwo" component={ResturantTwo} />
      <Stack.Screen name="ConditionalPageTwo" component={ConditionalPageTwo} />

      


    </Stack.Navigator>
  );
}
