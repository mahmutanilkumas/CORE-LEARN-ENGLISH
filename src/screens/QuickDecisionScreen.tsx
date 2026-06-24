import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated, Easing } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { WORD_DATA, WordData } from '../data';
import { playCorrectSound, playWrongSound } from '../SoundManager';

export default function QuickDecisionScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  
  const level = route.params?.level || 'A1';
  
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const [question, setQuestion] = useState<{eng: string, tr: string, isActuallyTrue: boolean}>({
    eng: '', tr: '', isActuallyTrue: true
  });

  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const timerAnim = useRef(new Animated.Value(1)).current;
  const timerCurrentAnim = useRef<Animated.CompositeAnimation | null>(null);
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
    
    // 50% chance to be the correct translation
    const isActuallyTrue = Math.random() > 0.5;
    let displayedTr = randomWord[1];

    if (!isActuallyTrue) {
      // Pick a random wrong translation from the pool
      let wrongPool = allWords.filter(w => w[1] !== randomWord[1]);
      if (wrongPool.length > 0) {
        displayedTr = wrongPool[Math.floor(Math.random() * wrongPool.length)][1];
      } else {
        // Fallback if there are no other words (very rare)
        displayedTr = randomWord[1] + " (Yanlış)"; 
      }
    }
    
    setQuestion({
      eng: randomWord[0],
      tr: displayedTr,
      isActuallyTrue
    });
    setFeedback(null);
  }, [allWords]);

  const startTimer = useCallback(() => {
    timerAnim.setValue(1);
    const anim = Animated.timing(timerAnim, {
      toValue: 0,
      duration: 5000,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    timerCurrentAnim.current = anim;
    
    anim.start(({ finished }) => {
      if (finished && isMounted.current) {
        handleMiss();
      }
    });
  }, [timerAnim]);

  const handleMiss = useCallback(() => {
    if (!isMounted.current) return;
    setLives(prev => {
      const newLives = prev - 1;
      if (newLives <= 0) {
        setGameOver(true);
      } else {
        setFeedback('wrong');
        playWrongSound();
        setTimeout(() => {
          if (isMounted.current) {
            generateQuestion();
            startTimer();
          }
        }, 400);
      }
      return newLives;
    });
  }, [generateQuestion, startTimer]);

  useEffect(() => {
    if (!gameOver && lives > 0 && question.eng !== '' && !isPaused && feedback === null) {
      startTimer();
    }
    return () => {
      if (timerCurrentAnim.current) timerCurrentAnim.current.stop();
    };
  }, [question, gameOver, lives, startTimer, isPaused, feedback]);

  // Initial setup
  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleAnswer = (userSaysTrue: boolean) => {
    if (gameOver || isPaused || feedback !== null) return;
    
    if (timerCurrentAnim.current) {
      timerCurrentAnim.current.stop(); 
    }
    
    const isCorrect = (userSaysTrue === question.isActuallyTrue);
    
    if (isCorrect) {
      playCorrectSound();
      setFeedback('correct');
      setScore(s => s + 10);
      setTimeout(() => {
        if (!isMounted.current || gameOver) return;
        generateQuestion();
      }, 300);
    } else {
      playWrongSound();
      setFeedback('wrong');
      // Decrement life instantly but wait a tiny bit before moving to next question
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameOver(true);
        } else {
          setTimeout(() => {
            if (!isMounted.current || gameOver) return;
            generateQuestion();
          }, 300);
        }
        return newLives;
      });
    }
  };

  const restartGame = () => {
    setScore(0);
    setLives(3);
    setGameOver(false);
    setIsPaused(false);
    setFeedback(null);
    generateQuestion();
  };

  const renderHearts = () => {
    let hearts = '';
    for (let i = 0; i < 3; i++) {
      hearts += i < lives ? '❤️ ' : '🖤 ';
    }
    return <Text style={styles.heartsText}>{hearts}</Text>;
  };

  const timerWidth = timerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%']
  });

  const timerColor = timerAnim.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [theme.colors.danger, theme.colors.warning, theme.colors.success]
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableOpacity style={styles.exitButton} onPress={() => navigation.goBack()}>
        <Text style={styles.exitText}>Çıkış</Text>
      </TouchableOpacity>

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.scoreText}>Puan: {score}</Text>
          {renderHearts()}
        </View>

        {/* Timer Bar */}
        <View style={styles.timerContainer}>
          <Animated.View style={[styles.timerFill, { width: timerWidth, backgroundColor: timerColor }]} />
        </View>

        <View style={styles.playArea}>
          <View style={[
            styles.card,
            feedback === 'correct' && { borderColor: theme.colors.success, backgroundColor: 'rgba(76, 175, 80, 0.1)' },
            feedback === 'wrong' && { borderColor: theme.colors.danger, backgroundColor: 'rgba(244, 67, 54, 0.1)' }
          ]}>
            <Text style={styles.wordEng}>{question.eng}</Text>
            <View style={styles.divider} />
            <Text style={styles.wordTr}>{question.tr}</Text>
          </View>
        </View>

        <View style={styles.actionsArea}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.wrongButton]} 
            activeOpacity={0.7}
            onPress={() => handleAnswer(false)}
          >
            <Text style={styles.actionIcon}>❌</Text>
            <Text style={styles.actionText}>YANLIŞ</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.correctButton]} 
            activeOpacity={0.7}
            onPress={() => handleAnswer(true)}
          >
            <Text style={styles.actionIcon}>✅</Text>
            <Text style={styles.actionText}>DOĞRU</Text>
          </TouchableOpacity>
        </View>
      </View>

      {gameOver && (
        <View style={[StyleSheet.absoluteFill, styles.modalOverlay, { zIndex: 9999 }]}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Oyun Bitti!</Text>
            <Text style={styles.modalScoreLabel}>Hızlı Karar Skorunuz</Text>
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
  exitButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  exitText: {
    color: '#fff',
    fontWeight: 'bold',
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
  timerContainer: {
    height: 8,
    backgroundColor: theme.colors.border,
    marginHorizontal: theme.spacing.xl,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: theme.spacing.l,
  },
  timerFill: {
    height: '100%',
    borderRadius: 4,
  },
  playArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  card: {
    backgroundColor: theme.colors.surface,
    width: '100%',
    paddingVertical: 60,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 4,
    borderColor: 'transparent',
  },
  wordEng: {
    fontSize: 48,
    fontWeight: '900',
    color: theme.colors.primary,
    textAlign: 'center',
  },
  divider: {
    height: 2,
    backgroundColor: theme.colors.border,
    width: '50%',
    marginVertical: theme.spacing.l,
  },
  wordTr: {
    fontSize: 32,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
  },
  actionsArea: {
    flexDirection: 'row',
    padding: theme.spacing.xl,
    paddingBottom: 40,
    justifyContent: 'space-between',
    gap: theme.spacing.m,
  },
  actionButton: {
    flex: 1,
    paddingVertical: theme.spacing.xl,
    borderRadius: theme.borderRadius.l,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  wrongButton: {
    backgroundColor: theme.colors.danger,
  },
  correctButton: {
    backgroundColor: theme.colors.success,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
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
