import React from 'react';
import { TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import PurchaseScreen from '../screens/PurchaseScreen';
import { COLORS } from '../theme/colors';

const Stack = createStackNavigator();

const AppNavigator = ({ user, onLogout }) => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.PRIMARY,
          },
          headerTintColor: COLORS.TEXT_ON_PRIMARY,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          options={{
            title: 'SOTRAL - Transport Togo',
            headerRight: () => (
              <TouchableOpacity
                style={{ marginRight: 15 }}
                onPress={onLogout}
              >
                <Ionicons name="log-out-outline" size={24} color={COLORS.TEXT_ON_PRIMARY} />
              </TouchableOpacity>
            ),
          }}
        >
          {(props) => <HomeScreen {...props} user={user} onLogout={onLogout} />}
        </Stack.Screen>
        
        <Stack.Screen 
          name="Purchase" 
          component={PurchaseScreen}
          options={{
            title: 'Acheter un ticket',
            headerBackTitle: 'Retour'
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
