import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Switch, Platform, StatusBar } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { isSoundEnabled, setSoundEnabled } from '../SoundManager';

export default function HomeScreen({ navigation }: any) {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const [soundEnabled, setSoundEnabledLocal] = useState(isSoundEnabled);

  const toggleSound = () => {
    const newValue = !soundEnabled;
    setSoundEnabledLocal(newValue);
    setSoundEnabled(newValue);
  };
  const styles = getStyles(theme);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topControls}>
          <View style={styles.controlToggle}>
            <Text style={styles.toggleText}>{soundEnabled ? '🔊' : '🔇'}</Text>
            <Switch 
              value={soundEnabled} 
              onValueChange={toggleSound}
              trackColor={{ false: '#767577', true: theme.colors.primary }}
              thumbColor={'#f4f3f4'}
            />
          </View>
          <View style={styles.controlToggle}>
            <Text style={styles.toggleText}>{isDarkMode ? '🌙' : '☀️'}</Text>
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: theme.colors.primary }}
              thumbColor={'#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.header}>
          <Text style={styles.title}>CORE</Text>
          <Text style={styles.subtitle}>İngilizce Öğrenmenin Eğlenceli Yolu</Text>
        </View>
        
        <View style={styles.menu}>
          <TouchableOpacity 
            style={styles.button} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('LevelSelect', { mode: 'study' })}
          >
            <Text style={styles.buttonText}>📚 Kelimeler</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.button} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('LevelSelect', { mode: 'quick_decision' })}
          >
            <Text style={styles.buttonText}>⚡ Hızlı Karar (Doğru/Yanlış)</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.button} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('LevelSelect', { mode: 'single_battle' })}
          >
            <Text style={styles.buttonText}>⏱️ Tek Kişilik Savaş</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.button} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('LevelSelect', { mode: 'two_player_battle' })}
          >
            <Text style={styles.buttonText}>⚔️ İki Kişilik Savaş</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.button} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('LevelSelect', { mode: 'word_catch' })}
          >
            <Text style={styles.buttonText}>☄️ Kelime Avı (Düşen Kelimeler)</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (theme: Theme) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing.l,
    justifyContent: 'center',
  },
  topControls: {
    position: 'absolute',
    top: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 16 : 48,
    right: theme.spacing.l,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  controlToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleText: {
    fontSize: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxl,
    marginTop: theme.spacing.xxl,
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: theme.colors.primary,
    marginBottom: theme.spacing.s,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textLight,
    fontWeight: '500',
  },
  menu: {
    gap: theme.spacing.m,
  },
  button: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.l,
    paddingHorizontal: theme.spacing.m,
    borderRadius: theme.borderRadius.l,
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  }
});
