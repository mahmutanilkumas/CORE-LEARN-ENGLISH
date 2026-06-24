import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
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

export default function SingleBattleScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  
  const level = route.params?.level || 'A1';
  const INITIAL_TIME = 60;
  
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const [question, setQuestion] = useState<{eng: string, correct: string, options: string[]}>({
    eng: '', correct: '', options: []
  });
  
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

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
      setScore(s => s + 10);
      setTimeLeft(t => t + 1); // +1s Time Bonus
    } else {
      playWrongSound();
      setTimeLeft(t => Math.max(0, t - 2)); // -2s Penalty
    }
    
    setTimeout(() => {
      generateQuestion();
    }, 400);
  };

  const restartGame = () => {
    setScore(0);
    setTimeLeft(INITIAL_TIME);
    setGameOver(false);
    generateQuestion();
  };

  const getOptionStyle = (opt: string) => {
    if (selectedOption === null) return styles.optionButton;
    if (opt === question.correct) return [styles.optionButton, styles.optionCorrect];
    if (opt === selectedOption) return [styles.optionButton, styles.optionWrong];
    return styles.optionButton;
  };
  
  const getOptionTextStyle = (opt: string) => {
    if (selectedOption === null) return styles.optionText;
    if (opt === question.correct) return [styles.optionText, { color: '#121212' }]; // Ensure visibility on light green
    if (opt === selectedOption) return [styles.optionText, { color: '#fff' }]; // Visibility on red
    return styles.optionText;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableOpacity style={styles.exitButton} onPress={() => navigation.goBack()}>
        <Text style={styles.exitText}>Çıkış</Text>
      </TouchableOpacity>

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.scoreText}>Puan: {score}</Text>
          <Text style={[styles.timerText, timeLeft <= 10 && { color: theme.colors.danger }]}>
            ⏱️ {timeLeft}s
          </Text>
        </View>

        <View style={styles.wordContainer}>
          <Text style={styles.wordTitle}>KELİME SAVAŞI</Text>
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
      </View>

      {gameOver && (
        <View style={[StyleSheet.absoluteFill, styles.modalOverlay, { zIndex: 9999 }]}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Süre Doldu!</Text>
            <Text style={styles.modalScoreLabel}>Toplam Puanınız</Text>
            <Text style={styles.modalScore}>{score}</Text>
            
            <TouchableOpacity style={styles.modalButtonPrimary} onPress={restartGame}>
              <Text style={styles.modalButtonText}>Tekrar Oyna</Text>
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
  scoreText: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  timerText: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.text,
  },
  wordContainer: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.xl,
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
  wordTitle: {
    fontSize: 14,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.s,
    letterSpacing: 1,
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
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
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
    marginBottom: theme.spacing.l,
  },
  modalScoreLabel: {
    fontSize: 16,
    color: theme.colors.textLight,
  },
  modalScore: {
    fontSize: 64,
    fontWeight: 'bold',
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
