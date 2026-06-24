import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { WORD_DATA, WordData } from '../data';
import { playCorrectSound, playWrongSound } from '../SoundManager';

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function TwoPlayerBattleScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  
  const level = route.params?.level || 'A1';
  const p1Name = route.params?.p1Name || 'Oyuncu 1';
  const p2Name = route.params?.p2Name || 'Oyuncu 2';
  const INITIAL_TIME = 60;
  
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [score1, setScore1] = useState(0); 
  const [score2, setScore2] = useState(0); 
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [gameOver, setGameOver] = useState(false);
  
  const [question, setQuestion] = useState<{eng: string, correct: string, options: string[]}>({
    eng: '', correct: '', options: []
  });
  
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Animation values
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const currentRotation = useRef(0);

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
  }, [allWords]);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  useEffect(() => {
    if (gameOver) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gameOver]);

  const handleAnswer = (opt: string) => {
    if (selectedOption !== null || gameOver) return;
    setSelectedOption(opt);
    
    if (opt === question.correct) {
      playCorrectSound();
      if (currentPlayer === 1) setScore1(s => s + 10);
      else setScore2(s => s + 10);
    } else {
      playWrongSound();
    }
    
    // Switch turn
    setTimeout(() => {
      const nextPlayer = currentPlayer === 1 ? 2 : 1;
      setCurrentPlayer(nextPlayer);
      
      // Flip animation
      const nextRotation = currentRotation.current + 180;
      currentRotation.current = nextRotation;
      
      Animated.timing(rotationAnim, {
        toValue: nextRotation,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        generateQuestion();
      });
    }, 800);
  };

  const restartGame = () => {
    setScore1(0);
    setScore2(0);
    setTimeLeft(INITIAL_TIME);
    setCurrentPlayer(1);
    setGameOver(false);
    currentRotation.current = 0;
    rotationAnim.setValue(0);
    generateQuestion();
  };

  const getWinnerMessage = () => {
    if (score1 > score2) return `${p1Name} Kazandı! 🎉`;
    if (score2 > score1) return `${p2Name} Kazandı! 🎉`;
    return 'Berabere! 🤝';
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

  const animatedStyle = {
    transform: [
      {
        rotate: rotationAnim.interpolate({
          inputRange: [0, 360],
          outputRange: ['0deg', '360deg']
        })
      }
    ]
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableOpacity style={styles.exitButton} onPress={() => navigation.goBack()}>
        <Text style={styles.exitText}>Çıkış</Text>
      </TouchableOpacity>

      <Animated.View style={[styles.container, animatedStyle]}>
        
        <View style={styles.header}>
          <Text style={styles.turnText}>Sıra: {currentPlayer === 1 ? p1Name : p2Name}</Text>
          <Text style={[styles.timerText, timeLeft <= 10 && { color: theme.colors.danger }]}>
            ⏱️ {timeLeft}s
          </Text>
        </View>

        <View style={styles.scoreBoard}>
          <Text style={styles.scoreText}>{p1Name}: {score1}</Text>
          <Text style={styles.scoreText}>{p2Name}: {score2}</Text>
        </View>

        <View style={styles.wordContainer}>
          <Text style={styles.wordText}>{question.eng}</Text>
        </View>

        <View style={styles.optionsContainer}>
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

      </Animated.View>

      {gameOver && (
        <View style={[StyleSheet.absoluteFill, styles.modalOverlay, { zIndex: 9999 }]}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Süre Doldu!</Text>
            <Text style={styles.winnerText}>{getWinnerMessage()}</Text>
            
            <View style={styles.scoreBoardModal}>
              <Text style={styles.modalScoreLabel}>{p1Name}: {score1}</Text>
              <Text style={styles.modalScoreLabel}>{p2Name}: {score2}</Text>
            </View>
            
            <TouchableOpacity style={styles.modalButtonPrimary} onPress={restartGame}>
              <Text style={styles.modalButtonText}>Rövanş!</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButtonSecondary} onPress={() => {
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
    left: 20,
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
    padding: theme.spacing.l,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.m,
  },
  turnText: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  timerText: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.text,
  },
  scoreBoard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius.m,
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  scoreText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  wordContainer: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.xxl,
    borderRadius: theme.borderRadius.l,
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  wordText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: theme.colors.text,
    textAlign: 'center',
  },
  optionsContainer: {
    gap: theme.spacing.m,
  },
  optionButton: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.l,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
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
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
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
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  winnerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.success,
    marginBottom: theme.spacing.l,
  },
  scoreBoardModal: {
    width: '100%',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.l,
    borderRadius: theme.borderRadius.m,
    marginBottom: theme.spacing.xl,
    alignItems: 'center',
  },
  modalScoreLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 4,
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
