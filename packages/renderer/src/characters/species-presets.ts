export interface SpeciesPreset {
  bodyColor: string;
  accentColor: string;
  features: string[];
  scale: number;
}

const PRESETS: Record<string, SpeciesPreset> = {
  tiger: {
    bodyColor: '#E67E22',
    accentColor: '#1A1A1A',
    features: ['stripes', 'long_tail'],
    scale: 1.1,
  },
  lion: {
    bodyColor: '#F1C40F',
    accentColor: '#8B6914',
    features: ['mane', 'tail_tuft'],
    scale: 1.2,
  },
  horse: {
    bodyColor: '#8B4513',
    accentColor: '#2C1810',
    features: ['long_legs', 'mane'],
    scale: 1.3,
  },
  wolf: {
    bodyColor: '#7F8C8D',
    accentColor: '#2C3E50',
    features: ['long_muzzle', 'bushy_tail'],
    scale: 1.0,
  },
  dog: {
    bodyColor: '#D4A574',
    accentColor: '#5D4037',
    features: ['floppy_ears'],
    scale: 0.9,
  },
  cat: {
    bodyColor: '#F39C12',
    accentColor: '#E74C3C',
    features: ['pointed_ears', 'long_tail'],
    scale: 0.7,
  },
  bear: {
    bodyColor: '#5D4037',
    accentColor: '#3E2723',
    features: ['round_ears', 'thick_body'],
    scale: 1.4,
  },
  rabbit: {
    bodyColor: '#ECF0F1',
    accentColor: '#BDC3C7',
    features: ['long_ears'],
    scale: 0.6,
  },
  deer: {
    bodyColor: '#C49A6C',
    accentColor: '#8B6914',
    features: ['antlers', 'spots'],
    scale: 1.1,
  },
  bird: {
    bodyColor: '#3498DB',
    accentColor: '#F1C40F',
    features: ['wings', 'beak'],
    scale: 0.8,
  },
  snake: {
    bodyColor: '#27AE60',
    accentColor: '#1E8449',
    features: ['coiled'],
    scale: 1.0,
  },
  fish: {
    bodyColor: '#1ABC9C',
    accentColor: '#16A085',
    features: ['fins', 'scales'],
    scale: 0.8,
  },
  insect: {
    bodyColor: '#2ECC71',
    accentColor: '#1A1A1A',
    features: ['antennae', 'wings'],
    scale: 0.5,
  },
  monster: {
    bodyColor: '#8E44AD',
    accentColor: '#2C3E50',
    features: ['horns', 'spikes'],
    scale: 1.3,
  },
};

export const SpeciesPresets = {
  get(species?: string): SpeciesPreset {
    if (!species) {
      return {
        bodyColor: '#95A5A6',
        accentColor: '#7F8C8D',
        features: [],
        scale: 1.0,
      };
    }
    return PRESETS[species.toLowerCase()] ?? PRESETS.dog;
  },

  list(): string[] {
    return Object.keys(PRESETS);
  },
};
