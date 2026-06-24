import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { WORD_DATA } from '../data';

export default function ThemeSelectScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const { level, mode } = route.params;
  const themes = Object.keys(WORD_DATA[level] || {});

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Geri</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>{level} Kategorileri</Text>
          <Text style={styles.subtitle}>Çalışmak istediğin konuyu seç</Text>
        </View>
        
        <View style={styles.menu}>
          {themes.map(themeName => (
            <TouchableOpacity 
              key={themeName} 
              style={styles.button} 
              activeOpacity={0.8}
              onPress={() => {
                if (mode === 'study') {
                  navigation.navigate('Study', { level, theme: themeName });
                } else {
                  // TODO: Other modes
                }
              }}
            >
              <Text style={styles.buttonText}>{themeName}</Text>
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
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textLight,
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
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  }
});
