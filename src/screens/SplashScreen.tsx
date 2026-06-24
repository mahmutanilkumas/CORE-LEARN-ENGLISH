import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, SafeAreaView } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';

export default function SplashScreen({ navigation }: any) {
  const { theme, isDarkMode } = useTheme();
  const styles = getStyles(theme, isDarkMode);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: false,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 20,
        useNativeDriver: false,
      }),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: false,
      })
    ]).start();

    // Navigate to Home after 2.5 seconds to enjoy the logo
    const timer = setTimeout(() => {
      navigation.replace('Home');
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigation, fadeAnim, scaleAnim, rotateAnim]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-45deg', '0deg']
  });

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View 
        style={[
          styles.logoContainer, 
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }, { rotate: spin }] }
        ]}
      >
        <View style={styles.logoOuter}>
          <View style={styles.logoInner}>
            <Text style={styles.logoLetter}>C</Text>
          </View>
        </View>
      </Animated.View>
      
      <Animated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
        <Text style={styles.title}>CORE</Text>
        <Text style={styles.subtitle}>İngilizce Öğrenmenin Eğlenceli Yolu</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const getStyles = (theme: Theme, isDarkMode: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  logoOuter: {
    width: 140,
    height: 140,
    backgroundColor: theme.colors.primary,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 15,
  },
  logoInner: {
    width: 80,
    height: 80,
    backgroundColor: isDarkMode ? theme.colors.background : '#fff',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '45deg' }],
  },
  logoLetter: {
    fontSize: 54,
    fontWeight: '900',
    color: theme.colors.primary,
    transform: [{ rotate: '-45deg' }],
    includeFontPadding: false,
  },
  title: {
    fontSize: 52,
    fontWeight: '900',
    color: theme.colors.primary,
    letterSpacing: 6,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textLight,
    fontWeight: '600',
    letterSpacing: 1,
  }
});
