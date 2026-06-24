import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated } from 'react-native';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { SENTENCE_DATA, SentenceData } from '../data';

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

const HERO_MAX_HP = 100;
const BOSS_MAX_HP = 300;
const HERO_DAMAGE = 20;
const BOSS_DAMAGE = 25;
const CRIT_DAMAGE = 40;
const COMBO_FOR_CRIT = 3;

export default function BossFightScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  
  const level = route.params?.level || 'A1';
  
  const [heroHP, setHeroHP] = useState(HERO_MAX_HP);
  const [bossHP, setBossHP] = useState(BOSS_MAX_HP);
  const [combo, setCombo] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<'win'|'loss'|null>(null);
  
  const [question, setQuestion] = useState<{sentence: string, correct: string, options: string[]}>({
    sentence: '', correct: '', options: []
  });
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // For visual effects
  const flashAnim = useRef(new Animated.Value(0)).current;
  const [flashColor, setFlashColor] = useState('white');
  const heroHPAnim = useRef(new Animated.Value(HERO_MAX_HP)).current;
  const bossHPAnim = useRef(new Animated.Value(BOSS_MAX_HP)).current;

  const allSentences: SentenceData[] = React.useMemo(() => {
    return SENTENCE_DATA[level] || [];
  }, [level]);

  const generateQuestion = useCallback(() => {
    if (allSentences.length === 0) return;
    const randomSentence = allSentences[Math.floor(Math.random() * allSentences.length)];
    const options = shuffleArray([randomSentence[1], randomSentence[2], randomSentence[3], randomSentence[4]]);
    
    setQuestion({
      sentence: randomSentence[0],
      correct: randomSentence[1],
      options
    });
    setSelectedOption(null);
  }, [allSentences]);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const triggerFlash = (color: string) => {
    setFlashColor(color);
    flashAnim.setValue(1);
    Animated.timing(flashAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const updateHPUI = (hero: number, boss: number) => {
    Animated.timing(heroHPAnim, {
      toValue: hero,
      duration: 300,
      useNativeDriver: false,
    }).start();
    Animated.timing(bossHPAnim, {
      toValue: boss,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const handleAnswer = (opt: string) => {
    if (gameOver || selectedOption !== null) return;
    
    setSelectedOption(opt);
    
    let isWin = false;
    let isLoss = false;

    if (opt === question.correct) {
      // Hero attacks
      const newCombo = combo + 1;
      setCombo(newCombo);
      const isCrit = newCombo >= COMBO_FOR_CRIT;
      const damage = isCrit ? CRIT_DAMAGE : HERO_DAMAGE;
      
      const newBossHP = Math.max(0, bossHP - damage);
      setBossHP(newBossHP);
      updateHPUI(heroHP, newBossHP);
      triggerFlash(isCrit ? '#ffea00' : '#ffffff'); 
      
      if (isCrit) {
        setCombo(0); 
      }

      if (newBossHP === 0) {
        isWin = true;
      }
    } else {
      // Boss attacks
      setCombo(0);
      const newHeroHP = Math.max(0, heroHP - BOSS_DAMAGE);
      setHeroHP(newHeroHP);
      updateHPUI(newHeroHP, bossHP);
      triggerFlash('#ff0000'); 
      
      if (newHeroHP === 0) {
        isLoss = true;
      }
    }

    setTimeout(() => {
      if (isWin) {
        setGameResult('win');
        setGameOver(true);
      } else if (isLoss) {
        setGameResult('loss');
        setGameOver(true);
      } else {
        generateQuestion();
      }
    }, 800);
  };

  const restartGame = () => {
    setHeroHP(HERO_MAX_HP);
    setBossHP(BOSS_MAX_HP);
    setCombo(0);
    setGameOver(false);
    setGameResult(null);
    heroHPAnim.setValue(HERO_MAX_HP);
    bossHPAnim.setValue(BOSS_MAX_HP);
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
    if (opt === question.correct) return [styles.optionText, { color: '#121212' }]; 
    if (opt === selectedOption) return [styles.optionText, { color: '#fff' }]; 
    return styles.optionText;
  };

  const heroHPWidth = heroHPAnim.interpolate({
    inputRange: [0, HERO_MAX_HP],
    outputRange: ['0%', '100%'],
  });

  const bossHPWidth = bossHPAnim.interpolate({
    inputRange: [0, BOSS_MAX_HP],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[
        StyleSheet.absoluteFill, 
        { backgroundColor: flashColor, opacity: flashAnim, zIndex: 900, pointerEvents: 'none' }
      ]} />
      
      <TouchableOpacity style={styles.exitButton} onPress={() => navigation.goBack()}>
        <Text style={styles.exitText}>Çıkış</Text>
      </TouchableOpacity>

      <View style={styles.container}>
        <View style={styles.battleArena}>
          
          <View style={styles.characterRow}>
            <Text style={styles.emojiIcon}>🐉</Text>
            <View style={styles.healthBarContainer}>
              <Text style={styles.hpLabel}>Ejderha Boss</Text>
              <View style={styles.barBackground}>
                <Animated.View style={[styles.bossHealthFill, { width: bossHPWidth }]} />
              </View>
              <Text style={styles.hpNumber}>{bossHP} / {BOSS_MAX_HP}</Text>
            </View>
          </View>

          <Text style={styles.vsText}>VS</Text>

          <View style={[styles.characterRow, styles.heroRow]}>
            <View style={[styles.healthBarContainer, { alignItems: 'flex-end' }]}>
              <Text style={styles.hpLabel}>Sen (Kahraman)</Text>
              <View style={[styles.barBackground, { justifyContent: 'flex-end' }]}>
                <Animated.View style={[styles.heroHealthFill, { width: heroHPWidth }]} />
              </View>
              <Text style={styles.hpNumber}>{heroHP} / {HERO_MAX_HP}</Text>
            </View>
            <Text style={styles.emojiIcon}>🧙‍♂️</Text>
          </View>

          {combo > 0 && (
            <View style={styles.comboContainer}>
              <Text style={styles.comboText}>🔥 {combo} Kombo! {combo === 2 ? '(Kritik Vuruş Geliyor!)' : ''}</Text>
            </View>
          )}

        </View>

        <View style={styles.questionArea}>
          <Text style={styles.sentenceText}>
            {question.sentence.split('___').map((part, index, array) => (
              <React.Fragment key={index}>
                {part}
                {index < array.length - 1 && (
                  <Text style={styles.blankText}>
                     {selectedOption && selectedOption === question.correct ? question.correct : '_____'} 
                  </Text>
                )}
              </React.Fragment>
            ))}
          </Text>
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
            <Text style={[styles.modalTitle, { color: gameResult === 'win' ? theme.colors.success : theme.colors.danger }]}>
              {gameResult === 'win' ? 'ZAFER!' : 'YENİLDİN!'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {gameResult === 'win' ? 'Canavarı alt etmeyi başardın!' : 'Karanlığa yenik düştün...'}
            </Text>
            
            <TouchableOpacity style={styles.modalButtonPrimary} activeOpacity={0.8} onPress={restartGame}>
              <Text style={styles.modalButtonText}>Yeniden Savaş</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButtonSecondary} activeOpacity={0.8} onPress={() => {
              setGameOver(false);
              navigation.navigate('Home');
            }}>
              <Text style={styles.modalButtonTextSecondary}>Ana Menüye Dön</Text>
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
    justifyContent: 'space-between',
  },
  battleArena: {
    padding: theme.spacing.xl,
    paddingTop: theme.spacing.xxl + 20,
    flex: 1,
    justifyContent: 'flex-start',
  },
  characterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.m,
  },
  heroRow: {
    justifyContent: 'flex-end',
  },
  emojiIcon: {
    fontSize: 48,
    marginHorizontal: theme.spacing.m,
  },
  healthBarContainer: {
    flex: 1,
  },
  hpLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  barBackground: {
    height: 20,
    backgroundColor: '#333',
    borderRadius: 10,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  bossHealthFill: {
    height: '100%',
    backgroundColor: theme.colors.danger,
    borderRadius: 10,
  },
  heroHealthFill: {
    height: '100%',
    backgroundColor: theme.colors.success,
    borderRadius: 10,
  },
  hpNumber: {
    fontSize: 12,
    color: theme.colors.textLight,
    marginTop: 4,
  },
  vsText: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.border,
    textAlign: 'center',
    marginVertical: theme.spacing.m,
    fontStyle: 'italic',
  },
  comboContainer: {
    marginTop: theme.spacing.l,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 165, 0, 0.2)',
    padding: theme.spacing.s,
    borderRadius: theme.borderRadius.s,
  },
  comboText: {
    color: '#ffa500',
    fontWeight: 'bold',
    fontSize: 16,
  },
  questionArea: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: theme.spacing.l,
    borderRadius: theme.borderRadius.l,
    marginBottom: theme.spacing.xl,
  },
  sentenceText: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
    lineHeight: 36,
  },
  blankText: {
    color: theme.colors.primary,
    fontWeight: '900',
    textDecorationLine: 'underline',
  },
  optionsArea: {
    padding: theme.spacing.l,
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.borderRadius.l,
    borderTopRightRadius: theme.borderRadius.l,
    paddingBottom: 40,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.m,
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
    backgroundColor: 'rgba(0,0,0,0.85)',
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
    fontSize: 40,
    fontWeight: '900',
    marginBottom: theme.spacing.m,
  },
  modalSubtitle: {
    fontSize: 18,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xl,
    textAlign: 'center',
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
