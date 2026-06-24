import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { WORD_DATA, WordData } from '../data';

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function StudyScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const { level, theme: themeName } = route.params;
  
  const words: WordData[] = React.useMemo(() => {
    const rawWords = WORD_DATA[level]?.[themeName] || [];
    return shuffleArray(rawWords);
  }, [level, themeName]);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const flipAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setIsFlipped(false);
    flipAnim.setValue(0);
  }, [currentIndex]);

  const flipCard = () => {
    if (isFlipped) {
      Animated.timing(flipAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
      setIsFlipped(false);
    } else {
      Animated.timing(flipAnim, {
        toValue: 180,
        duration: 300,
        useNativeDriver: true,
      }).start();
      setIsFlipped(true);
    }
  };

  const nextWord = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevWord = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontAnimatedStyle = {
    transform: [{ perspective: 1000 }, { rotateY: frontInterpolate }]
  };
  const backAnimatedStyle = {
    transform: [{ perspective: 1000 }, { rotateY: backInterpolate }]
  };

  if (words.length === 0) return null;

  const [engWord, trWord] = words[currentIndex];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.progressText}>{currentIndex + 1} / {words.length}</Text>
      </View>

      <View style={styles.container}>
        <TouchableOpacity activeOpacity={1} onPress={flipCard} style={styles.cardContainer}>
          <Animated.View style={[styles.card, styles.cardFront, frontAnimatedStyle]}>
            <Text style={styles.wordText}>{engWord}</Text>

            <Text style={styles.hintText}>Çeviriyi görmek için dokun</Text>
          </Animated.View>
          <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
            <Text style={styles.translatedText}>{trWord}</Text>
            <Text style={[styles.hintText, { color: '#fff' }]}>Geri dönmek için dokun</Text>
          </Animated.View>
        </TouchableOpacity>

        <View style={styles.controls}>
          <TouchableOpacity 
            style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]} 
            onPress={prevWord}
            disabled={currentIndex === 0}
          >
            <Text style={styles.navButtonText}>Önceki</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.navButton, currentIndex === words.length - 1 && styles.navButtonDisabled]} 
            onPress={nextWord}
            disabled={currentIndex === words.length - 1}
          >
            <Text style={styles.navButtonText}>Sonraki</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const getStyles = (theme: Theme) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.m,
    paddingTop: 30,
  },
  backButton: {
    padding: theme.spacing.s,
  },
  backText: {
    fontSize: 18,
    color: theme.colors.primary,
    fontWeight: '800',
  },
  progressText: {
    fontSize: 16,
    color: theme.colors.textLight,
    fontWeight: '500',
  },
  container: {
    flex: 1,
    padding: theme.spacing.l,
    justifyContent: 'center',
  },
  cardContainer: {
    height: 400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    borderRadius: theme.borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    backfaceVisibility: 'hidden',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 5,
    padding: theme.spacing.l,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardFront: {
    backgroundColor: theme.colors.surface,
  },
  cardBack: {
    backgroundColor: theme.colors.primary,
    borderWidth: 0,
  },
  wordText: {
    fontSize: 42,
    fontWeight: 'bold',
    color: theme.colors.text,
    textAlign: 'center',
  },
  translatedText: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  speakerButton: {
    marginTop: theme.spacing.l,
    paddingVertical: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
    backgroundColor: isDarkMode(theme) ? 'rgba(140, 133, 255, 0.2)' : 'rgba(108, 99, 255, 0.1)',
    borderRadius: theme.borderRadius.round,
  },
  speakerIcon: {
    fontSize: 16,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  hintText: {
    position: 'absolute',
    bottom: theme.spacing.l,
    fontSize: 14,
    color: theme.colors.textLight,
    opacity: 0.7,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.xl,
  },
  navButton: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.m,
    paddingHorizontal: theme.spacing.l,
    borderRadius: theme.borderRadius.round,
    minWidth: 120,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  }
});

// Helper for dynamic coloring
function isDarkMode(theme: Theme) {
  return theme.colors.background === '#121212';
}
