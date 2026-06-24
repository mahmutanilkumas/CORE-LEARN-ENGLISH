import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, TextInput } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { WORD_DATA } from '../data';

export default function LevelSelectScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const levels = Object.keys(WORD_DATA);
  
  const [p1Name, setP1Name] = useState('');
  const [p2Name, setP2Name] = useState('');
  const { mode } = route.params;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Geri</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Seviye Seçin</Text>
          <Text style={styles.subtitle}>Çalışmak veya yarışmak istediğiniz zorluğu seçin</Text>
        </View>
        
        {mode === 'two_player_battle' && (
          <View style={styles.nameInputContainer}>
            <TextInput
              style={styles.nameInput}
              placeholder="1. Oyuncu Adı (İsteğe bağlı)"
              placeholderTextColor={theme.colors.textLight}
              value={p1Name}
              onChangeText={setP1Name}
            />
            <TextInput
              style={styles.nameInput}
              placeholder="2. Oyuncu Adı (İsteğe bağlı)"
              placeholderTextColor={theme.colors.textLight}
              value={p2Name}
              onChangeText={setP2Name}
            />
          </View>
        )}

        <View style={styles.menu}>
          {levels.map(level => (
            <TouchableOpacity 
              key={level} 
              style={styles.button} 
              activeOpacity={0.8}
              onPress={() => {
                if (mode === 'single_battle') {
                  navigation.navigate('SingleBattle', { level });
                } else if (mode === 'two_player_battle') {
                  navigation.navigate('TwoPlayerBattle', { 
                    level, 
                    p1Name: p1Name.trim() || 'Oyuncu 1', 
                    p2Name: p2Name.trim() || 'Oyuncu 2' 
                  });
                } else if (mode === 'word_catch') {
                  navigation.navigate('WordCatch', { level });
                } else if (mode === 'quick_decision') {
                  navigation.navigate('QuickDecision', { level });
                } else {
                  navigation.navigate('ThemeSelect', { level, mode });
                }
              }}
            >
              <Text style={styles.buttonText}>{level}</Text>
            </TouchableOpacity>
          ))}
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
    paddingTop: theme.spacing.xl,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.l,
    marginTop: 20,
    padding: theme.spacing.s,
  },
  backText: {
    fontSize: 18,
    color: theme.colors.primary,
    fontWeight: '800',
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xl,
  },
  nameInputContainer: {
    width: '100%',
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.s,
  },
  nameInput: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.m,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    fontSize: 16,
    color: theme.colors.text,
  },
  menu: {
    gap: theme.spacing.m,
  },
  button: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.l,
    paddingHorizontal: theme.spacing.m,
    borderRadius: theme.borderRadius.m,
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  }
});
