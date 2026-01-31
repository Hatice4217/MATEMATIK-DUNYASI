import { resetRewards } from './rewardManager';

export interface LevelUpInfo {
  leveledUp: true;
  newLevel: number;
  moduleName: string;
}

export interface ModuleStats {
  id: string;
  name: string;
  plays: number;
  correct: number;
  incorrect: number;
  history: ('correct' | 'incorrect')[];
  level: number;
}

const STATS_KEY = 'mathAppStats';

// Initialize with default data for available modules
const getDefaultStats = (): ModuleStats[] => {
  const modules: ModuleStats[] = [];
  for (let i = 1; i <= 75; i++) {
    let questionNumber;
    if (i <= 15) {
      questionNumber = i;
    } else if (i <= 30) {
      questionNumber = i - 15;
    } else if (i <= 45) {
      questionNumber = i - 30;
    } else if (i <= 60) {
      questionNumber = i - 45;
    } else {
      questionNumber = i - 60;
    }
    modules.push({
      id: `module${i}`,
      name: `Soru ${questionNumber}`,
      plays: 0,
      correct: 0,
      incorrect: 0,
      history: [],
      level: 0,
    });
  }
  return modules;
};


export const getStats = (): ModuleStats[] => {
  try {
    const statsJSON = localStorage.getItem(STATS_KEY);
    if (statsJSON) {
      const storedStats: ModuleStats[] = JSON.parse(statsJSON);
      const defaultModules = getDefaultStats();
      // Ensure stats are up-to-date with modules in the app
      const finalStats = defaultModules.map(defaultModule => {
        const storedModule = storedStats.find(s => s.id === defaultModule.id);
        // Combine stored data with default values to ensure names and history property are always up-to-date
        return {
          ...defaultModule,
          ...storedModule,
          name: defaultModule.name,
          history: storedModule?.history || [], // Ensure history exists
          level: storedModule?.level || 0,
        };
      });
      return finalStats;
    }
    return getDefaultStats();
  } catch (error) {
    console.error("Error reading stats from localStorage", error);
    return getDefaultStats();
  }
};

export const updateStats = (moduleId: string, isSuccess: boolean): LevelUpInfo | null => {
  try {
    const currentStats = getStats();
    const moduleIndex = currentStats.findIndex(stat => stat.id === moduleId);

    if (moduleIndex !== -1) {
      const moduleStat = currentStats[moduleIndex];
      moduleStat.plays += 1;

      if (!moduleStat.history) {
        moduleStat.history = [];
      }
      moduleStat.history.push(isSuccess ? 'correct' : 'incorrect');

      if (isSuccess) {
        const oldLevel = moduleStat.level || 0;
        moduleStat.correct += 1;
        const newLevel = Math.floor(moduleStat.correct / 5);
        moduleStat.level = newLevel;

        localStorage.setItem(STATS_KEY, JSON.stringify(currentStats));

        if (newLevel > oldLevel) {
          return {
            leveledUp: true,
            newLevel: newLevel,
            moduleName: moduleStat.name,
          };
        }

      } else {
        moduleStat.incorrect += 1;
        localStorage.setItem(STATS_KEY, JSON.stringify(currentStats));
      }
    }
    return null;
  } catch (error) {
    console.error("Error updating stats in localStorage", error);
    return null;
  }
};

export const resetStats = () => {
  try {
    localStorage.removeItem(STATS_KEY);
    resetRewards(); // Also reset rewards
  } catch (error) {
    console.error("Error resetting stats in localStorage", error);
  }
};