import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import LevelSelectScreen from './src/screens/LevelSelectScreen';
import ThemeSelectScreen from './src/screens/ThemeSelectScreen';
import StudyScreen from './src/screens/StudyScreen';
import SingleBattleScreen from './src/screens/SingleBattleScreen';
import TwoPlayerBattleScreen from './src/screens/TwoPlayerBattleScreen';
import WordCatchScreen from './src/screens/WordCatchScreen';
import QuickDecisionScreen from './src/screens/QuickDecisionScreen';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from './src/ThemeContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const Stack = createNativeStackNavigator();

function NavigationWrapper() {
  const { isDarkMode, theme } = useTheme();
  return (
    <NavigationContainer>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ animation: 'fade' }} />
        <Stack.Screen name="LevelSelect" component={LevelSelectScreen} />
        <Stack.Screen name="ThemeSelect" component={ThemeSelectScreen} />
        <Stack.Screen name="Study" component={StudyScreen} />
        <Stack.Screen name="SingleBattle" component={SingleBattleScreen} />
        <Stack.Screen name="TwoPlayerBattle" component={TwoPlayerBattleScreen} />
        <Stack.Screen name="WordCatch" component={WordCatchScreen} />
        <Stack.Screen name="QuickDecision" component={QuickDecisionScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

import React from 'react';
import { View, Text, ScrollView } from 'react-native';

class ErrorBoundary extends React.Component<any, { hasError: boolean, error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.log('App Crashed!', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#fff' }}>
          <Text style={{ fontSize: 24, color: 'red', marginBottom: 10, fontWeight: 'bold' }}>Startup Error</Text>
          <ScrollView>
            <Text style={{ color: 'black' }}>{this.state.error?.toString()}</Text>
            <Text style={{ color: 'gray', marginTop: 10 }}>{this.state.error?.stack}</Text>
          </ScrollView>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <NavigationWrapper />
        </ThemeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

