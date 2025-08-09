import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useTheme } from '../context/ThemeContext';

// Import navigators and screens
import TabNavigator from './TabNavigator';
import ClubDetailScreen from '../screens/ClubDetailScreen';
import AddMoodReportScreen from '../screens/AddMoodReportScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { theme, isDark } = useTheme();

  const navigationTheme = {
    ...DefaultTheme,
    dark: isDark,
    colors: {
      ...DefaultTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.card,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.notification,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="MainTabs"
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.card,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontWeight: '600',
            fontSize: 18,
            color: theme.colors.text,
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen 
          name="MainTabs" 
          component={TabNavigator}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen 
          name="ClubDetail" 
          component={ClubDetailScreen}
          options={{
            title: 'Klubb detaljer',
            headerBackTitle: 'Tilbake',
          }}
        />
        <Stack.Screen 
          name="AddMoodReport" 
          component={AddMoodReportScreen}
          options={{
            title: 'Ny stemningsrapport',
            headerBackTitle: 'Avbryt',
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
} 