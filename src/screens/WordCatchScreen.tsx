import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated, Dimensions, Easing } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { WORD_DATA, WordData } from '../data';
import { playCorrectSound, playWrongSound } from '../SoundManager';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function WordCatchScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  
  const level = route.params?.level || 'A1';
  
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const [question, setQuestion] = useState<{eng: string, correct: string, options: string[]}>({
    eng: '', correct: '', options: []
  });

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCrashed, setIsCrashed] = useState(false);
  const [playAreaHeight, setPlayAreaHeight] = useState(0);

  const fallAnim = useRef(new Animated.Value(0)).current;
  const fallDuration = useRef(4000);
  const currentAnim = useRef<Animated.CompositeAnimation | null>(null);
  
  // To avoid unmounted state updates
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  const allWords: WordData[] = React.useMemo(() => {
    const words: WordData[] = [];
    Object.values(WORD_DATA[level] || {}).forEach((themeWords: any) => {
      words.push(...themeWords);
    });
    return words;
  }, [level]);

  const generateQuestion = useCallback(() => {
    if (allWords.length === 0) return;
    const randomWord = allWords[Math.floor(Math.random() * allWords.length)];
    const correctTr = randomWord[1];
    
    const wrongPool = allWords.filter(w => w[1] !== correctTr).map(w => w[1]);
    const wrongAnswers = shuffleArray(wrongPool).slice(0, 3);
    
    setQuestion({
      eng: randomWord[0],
      correct: correctTr,
      options: shuffleArray([correctTr, ...wrongAnswers])
    });
    setSelectedOption(null);
    setIsCrashed(false);
  }, [allWords]);

  const handleMiss = useCallback((delay: number = 0) => {
    if (!isMounted.current) return;
    setLives(prev => {
      const newLives = prev - 1;
      if (newLives <= 0) {
        setGameOver(true);
      } else {
        if (delay > 0) {
          setTimeout(() => {
            if (isMounted.current) {
              generateQuestion();
              startFalling();
            }
          }, delay);
        } else {
          generateQuestion();
          startFalling();
        }
      }
      return newLives;
    });
  }, [generateQuestion]);

  const startFalling = useCallback(() => {
    if (playAreaHeight === 0) return;
    
    fallAnim.setValue(0);
    setIsCrashed(false);
    
    // We drop it down exactly to the bottom of the play area (minus word height approx 60)
    const dropDistance = Math.max(0, playAreaHeight - 65); 

    const anim = Animated.timing(fallAnim, {
      toValue: dropDistance, 
      duration: fallDuration.current,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    currentAnim.current = anim;
    
    anim.start(({ finished }) => {
      if (finished && isMounted.current) {
        setIsCrashed(true);
        playWrongSound();
        // Instantly take life, wait 150ms (barely noticeable flash) then spawn next
        handleMiss(150);
      }
    });
  }, [fallAnim, handleMiss, playAreaHeight]);

  useEffect(() => {
    if (playAreaHeight > 0 && !gameOver && lives > 0 && question.eng !== '' && !isPaused && selectedOption === null && !isCrashed) {
      startFalling();
    }
    return () => {
      if (currentAnim.current) currentAnim.current.stop();
    };
  }, [question, gameOver, lives, startFalling, isPaused, selectedOption, isCrashed, playAreaHeight]);

  // Initial setup
  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleAnswer = (opt: string) => {
    if (gameOver || isPaused || selectedOption !== null || isCrashed) return;
    
    if (currentAnim.current) {
      currentAnim.current.stop(); 
    }
    
    setSelectedOption(opt);
    
    if (opt !== question.correct) {
      playWrongSound();
      // Instantly deduct life for wrong answer
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) setGameOver(true);
        return newLives;
      });
    } else {
      playCorrectSound();
    }
    
    setTimeout(() => {
      if (!isMounted.current || gameOver) return;
      if (opt === question.correct) {
        setScore(s => s + 10);
        fallDuration.current = Math.max(1500, fallDuration.current - 150); // Speed up
        generateQuestion();
        startFalling();
      } else {
        generateQuestion();
        startFalling();
      }
    }, 600); // Let the green/red color sit for 600ms before changing question
  };

  const restartGame = () => {
    setScore(0);
    setLives(3);
    setGameOver(false);
    setIsPaused(false);
    setSelectedOption(null);
    setIsCrashed(false);
    fallDuration.current = 4000;
    generateQuestion();
  };

  const renderHearts = () => {
    let hearts = '';
    for (let i = 0; i < 3; i++) {
      hearts += i < lives ? '❤️ ' : '🖤 ';
    }
    return <Text style={styles.heartsText}>{hearts}</Text>;
  };

  const getOptionStyle = (opt: string) => {
    if (selectedOption === null) return styles.optionButton;
    if (opt === question.correct) return [styles.optionButton, styles.optionCorrect];
    if (opt === selectedOption) return [styles.optionButton, styles.optionWrong];
    return styles.optionButton;
  };
  
  const getOptionTextStyle = (opt: string) => {
    if (selectedOption === null) return styles.optionText;
    if (opt === question.correct) return [styles.optionText, { color: '#121212' }]; 
    if (opt === selectedOption) return [styles.optionText, { color: '#fff' }]; 
    return styles.optionText;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backText}>← Çıkış</Text>
          </TouchableOpacity>
          <Text style={styles.scoreText}>Puan: {score}</Text>
          {renderHearts()}
        </View>

        <View style={styles.playArea} onLayout={(e) => setPlayAreaHeight(e.nativeEvent.layout.height)}>
          <Animated.View style={[
            styles.fallingWordContainer, 
            { transform: [{ translateY: fallAnim }] }
          ]}>
            <Text style={[
              styles.fallingWordText,
              isCrashed && { backgroundColor: theme.colors.danger, color: '#fff' }
            ]}>
              {question.eng}
            </Text>
          </Animated.View>
        </View>

        <View style={styles.optionsArea}>
          <View style={styles.optionsGrid}>
            {question.options.map((opt, idx) => (
              <TouchableOpacity 
                key={idx} 
                style={getOptionStyle(opt)}
                activeOpacity={0.7}
                onPress={() => handleAnswer(opt)}
              >
                <Text style={getOptionTextStyle(opt)}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {gameOver && (
        <View style={[StyleSheet.absoluteFill, styles.modalOverlay, { zIndex: 9999 }]}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Oyun Bitti!</Text>
            <Text style={styles.modalScoreLabel}>Kelime Avı Skorunuz</Text>
            <Text style={styles.modalScore}>{score}</Text>
            
            <TouchableOpacity style={styles.modalButtonPrimary} activeOpacity={0.8} onPress={restartGame}>
              <Text style={styles.modalButtonText}>Yeniden Başla</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButtonSecondary} activeOpacity={0.8} onPress={() => {
              setGameOver(false);
              navigation.navigate('Home');
            }}>
              <Text style={styles.modalButtonTextSecondary}>Ana Menü</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const getStyles = (theme: Theme) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  backButton: {
    padding: theme.spacing.s,
  },
  backText: {
    fontSize: 18,
    color: theme.colors.primary,
    fontWeight: '800',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.m,
  },
  scoreText: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  heartsText: {
    fontSize: 24,
  },
  playArea: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  fallingWordContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  fallingWordText: {
    backgroundColor: theme.colors.primary,
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.m,
    borderRadius: theme.borderRadius.round,
    overflow: 'hidden',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  optionsArea: {
    padding: theme.spacing.l,
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.borderRadius.l,
    borderTopRightRadius: theme.borderRadius.l,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
    paddingBottom: 40,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionButton: {
    width: '48%',
    backgroundColor: theme.colors.background,
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.s,
    borderRadius: theme.borderRadius.m,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.m,
  },
  optionCorrect: {
    backgroundColor: theme.colors.success,
    borderColor: theme.colors.success,
  },
  optionWrong: {
    backgroundColor: theme.colors.danger,
    borderColor: theme.colors.danger,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.l,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    width: '100%',
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.l,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: theme.colors.danger,
    marginBottom: theme.spacing.s,
  },
  modalScoreLabel: {
    fontSize: 18,
    color: theme.colors.textLight,
    marginTop: theme.spacing.l,
  },
  modalScore: {
    fontSize: 64,
    fontWeight: '900',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xl,
  },
  modalButtonPrimary: {
    backgroundColor: theme.colors.primary,
    width: '100%',
    padding: theme.spacing.l,
    borderRadius: theme.borderRadius.round,
    alignItems: 'center',
    marginBottom: theme.spacing.m,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalButtonSecondary: {
    backgroundColor: 'transparent',
    width: '100%',
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius.round,
    alignItems: 'center',
  },
  modalButtonTextSecondary: {
    color: theme.colors.textLight,
    fontSize: 16,
    fontWeight: '600',
  }
});
