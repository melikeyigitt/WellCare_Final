import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { MonotoneHome, MonotoneChart, MonotoneFlag, MonotoneBrain, MonotoneUser } from '../components/icons/MonotoneIcons';
import { useTheme } from '../theme/ThemeContext';

import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import HomeScreen from '../screens/home/HomeScreen';
import ProgressScreen from '../screens/progress/ProgressScreen';
import GoalsScreen from '../screens/goals/GoalsScreen';
import LearnScreen from '../screens/learn/LearnScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import PrivacyScreen from '../screens/settings/PrivacyScreen';
import SupportScreen from '../screens/settings/SupportScreen';
import AuthChoiceScreen from '../screens/auth/AuthChoiceScreen';
import EmailEntryScreen from '../screens/auth/EmailEntryScreen';
import CheckEmailScreen from '../screens/auth/CheckEmailScreen';
import AccountScreen from '../screens/settings/AccountScreen';
import NotificationsScreen from '../screens/settings/NotificationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function BottomTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 24,
          left: 20,
          right: 20,
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          borderRadius: 40,
          height: 70,
          paddingBottom: 0,
          elevation: 10,
          shadowColor: colors.text,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.08,
          shadowRadius: 20,
        },
        tabBarItemStyle: {
          paddingVertical: 10,
        },
        tabBarIcon: ({ focused }) => {
          let IconComp = null;
          if (route.name === 'Home') IconComp = MonotoneHome;
          else if (route.name === 'Progress') IconComp = MonotoneChart;
          else if (route.name === 'Goals') IconComp = MonotoneFlag;
          else if (route.name === 'Learn') IconComp = MonotoneBrain;
          else if (route.name === 'Settings') IconComp = MonotoneUser;

          if (!IconComp) return null;

          return (
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: focused ? colors.primaryDark : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconComp size={20} color={focused ? '#FFF' : colors.textLight} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Goals" component={GoalsScreen} />
      <Tab.Screen name="Learn" component={LearnScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ onboardingDone }) {
  const initialRouteName = onboardingDone ? 'MainTabs' : 'Onboarding';

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={initialRouteName}
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="AuthChoice" component={AuthChoiceScreen} />
        <Stack.Screen name="EmailEntry" component={EmailEntryScreen} />
        <Stack.Screen name="CheckEmail" component={CheckEmailScreen} />
        <Stack.Screen name="MainTabs" component={BottomTabs} />
        <Stack.Screen name="Account" component={AccountScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Privacy" component={PrivacyScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Support" component={SupportScreen} options={{ presentation: 'modal' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
