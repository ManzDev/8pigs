export const DEFAULTS = {
  song: { bpm: 124, key: 'D', scale: 'minor', bars: 8 },
  masterVolume: 0.8,
  loop: false,
};

export const BPM_RANGE = { min: 60, max: 200 };
export const BARS_OPTIONS = [4, 8, 16];
export const PATTERN_RANGE = { min: 1, max: 16, default: 4 };
export const CHANNEL_IDS = ['drums', 'bass', 'hihat', 'synth', 'pad', 'lead', 'vocals'];
export const KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const SCALES = [
  { id: 'minor', label: 'Menor', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'major', label: 'Mayor', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'dorian', label: 'Dórico', intervals: [0, 2, 3, 5, 7, 9, 10] },
  { id: 'phrygian', label: 'Frigio', intervals: [0, 1, 3, 5, 7, 8, 10] },
  { id: 'lydian', label: 'Lidio', intervals: [0, 2, 4, 6, 7, 9, 11] },
  { id: 'mixolydian', label: 'Mixolidio', intervals: [0, 2, 4, 5, 7, 9, 10] },
];

export const SAMPLE_RATE = 44100;
export const STORAGE_KEY = '8pigs:v1';
