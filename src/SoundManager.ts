import { createAudioPlayer, AudioPlayer } from 'expo-audio';

let correctSoundPlayer: AudioPlayer | null = null;
let wrongSoundPlayer: AudioPlayer | null = null;

export let isSoundEnabled = true;

export const setSoundEnabled = (enabled: boolean) => {
  isSoundEnabled = enabled;
};

export const loadSounds = async () => {
  try {
    if (!correctSoundPlayer) {
      correctSoundPlayer = createAudioPlayer(require('../assets/sounds/correct.wav'));
    }
    if (!wrongSoundPlayer) {
      wrongSoundPlayer = createAudioPlayer(require('../assets/sounds/wrong.wav'));
    }
  } catch (error) {
    console.log('Error loading sounds', error);
  }
};

export const playCorrectSound = async () => {
  if (!isSoundEnabled) return;
  try {
    if (!correctSoundPlayer) {
      await loadSounds();
    }
    if (correctSoundPlayer) {
      correctSoundPlayer.seekTo(0);
      correctSoundPlayer.play();
    }
  } catch (error) {
    console.log('Error playing correct sound', error);
  }
};

export const playWrongSound = async () => {
  if (!isSoundEnabled) return;
  try {
    if (!wrongSoundPlayer) {
      await loadSounds();
    }
    if (wrongSoundPlayer) {
      wrongSoundPlayer.seekTo(0);
      wrongSoundPlayer.play();
    }
  } catch (error) {
    console.log('Error playing wrong sound', error);
  }
};

