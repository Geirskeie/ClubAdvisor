import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types';
import { useTheme } from '../context/ThemeContext';

// Import screens
import HomeScreen from '../screens/HomeScreen';
import ExploreScreen from '../screens/ExploreScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function TabNavigator() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          paddingBottom: 12,
          paddingTop: 12,
          height: 85,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: '600',
          marginTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Barer & Klubber',
          tabBarIcon: ({ focused, color, size }) => (
            <TabIcon icon="🍺" focused={focused} color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="ExploreTab"
        component={ExploreScreen}
        options={{
          tabBarLabel: 'Kart',
          tabBarIcon: ({ focused, color, size }) => (
            <TabIcon icon="🗺️" focused={focused} color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

interface TabIconProps {
  icon: string;
  focused: boolean;
  color: string;
  size: number;
}

function TabIcon({ icon, focused, size }: TabIconProps) {
  return (
    <Text style={{ 
      fontSize: focused ? size + 4 : size + 2, 
      opacity: focused ? 1 : 0.7 
    }}>
      {icon}
    </Text>
  );
} 