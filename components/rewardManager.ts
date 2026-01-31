// components/rewardManager.ts

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface ModuleRewards {
  moduleId: string;
  earnedBadges: Set<string>; // Set of badge ids
  correctStreak: number;
  // For 'Şimşek' badge
  correctTimestamps: number[]; 
}

const REWARDS_KEY = 'mathAppRewards';

export const allBadges: Badge[] = [
  { id: 'streak5', name: 'Doğru Yolda', description: 'Bir modülde 5 soruyu üst üste doğru yaptın.', icon: '🥉' },
  { id: 'streak10', name: 'Kesintisiz Doğru', description: 'Bir modülde 10 soruyu üst üste doğru yaptın.', icon: '🥈' },
  { id: 'streak20', name: 'Tam İsabet', description: 'Bir modülde 20 soruyu üst üste doğru yaptın.', icon: '🥇' },
  { id: 'persistent', name: 'İnatçı Öğrenci', description: 'Bir modülde 3 kez yanlış yapıp sonunda doğru yaptın.', icon: '💪' },
  { id: 'quickLearner', name: 'Hızlı Öğrenci', description: 'Bir soruyu 8 saniyenin altında doğru yaptın.', icon: '⚡️' },
  { id: 'lightning', name: 'Şimşek', description: 'Bir modülde 6 doğruyu 1 dakikanın altında yaptın.', icon: '🌪️' },
];

const getDefaultRewards = (): Record<string, ModuleRewards> => ({});

export const getRewards = (): Record<string, ModuleRewards> => {
  try {
    const rewardsJSON = localStorage.getItem(REWARDS_KEY);
    const stored = rewardsJSON ? JSON.parse(rewardsJSON) : {};
    // Re-hydrate Sets
    for (const key in stored) {
        if (stored[key].earnedBadges && !(stored[key].earnedBadges instanceof Set)) {
            stored[key].earnedBadges = new Set(stored[key].earnedBadges);
        }
    }
    return stored;
  } catch (error) {
    console.error("Error reading rewards from localStorage", error);
    return getDefaultRewards();
  }
};

const saveRewards = (rewards: Record<string, ModuleRewards>) => {
  try {
     // De-hydrate Sets to arrays for JSON serialization
     const serializableRewards: any = {};
     for (const key in rewards) {
         serializableRewards[key] = {
             ...rewards[key],
             earnedBadges: Array.from(rewards[key].earnedBadges),
         };
     }
    localStorage.setItem(REWARDS_KEY, JSON.stringify(serializableRewards));
  } catch (error) {
    console.error("Error saving rewards to localStorage", error);
  }
};


export const processAnswer = (
    moduleId: string, 
    isCorrect: boolean, 
    attempts: number, 
    startTime: number, 
    endTime: number
): Badge[] => {
    const rewards = getRewards();
    let moduleData = rewards[moduleId];
    
    if (!moduleData) {
        moduleData = {
            moduleId,
            earnedBadges: new Set(),
            correctStreak: 0,
            correctTimestamps: [],
        };
    }

    const newlyEarned: Badge[] = [];
    const checkAndAddBadge = (badgeId: string) => {
        if (!moduleData.earnedBadges.has(badgeId)) {
            const badge = allBadges.find(b => b.id === badgeId);
            if (badge) {
                moduleData.earnedBadges.add(badgeId);
                newlyEarned.push(badge);
            }
        }
    };

    if (isCorrect) {
        moduleData.correctStreak++;
        moduleData.correctTimestamps.push(endTime);

        // Check streak badges
        if (moduleData.correctStreak >= 5) checkAndAddBadge('streak5');
        if (moduleData.correctStreak >= 10) checkAndAddBadge('streak10');
        if (moduleData.correctStreak >= 20) checkAndAddBadge('streak20');
        
        // Check persistent learner badge
        if (attempts >= 3) {
            checkAndAddBadge('persistent');
        }

        // Check quick learner badge
        const durationSeconds = (endTime - startTime) / 1000;
        if (durationSeconds < 8) {
            checkAndAddBadge('quickLearner');
        }

        // Check lightning badge (6 correct in under 60s)
        if (moduleData.correctTimestamps.length >= 6) {
            const lastSix = moduleData.correctTimestamps.slice(-6);
            const timeForLastSix = lastSix[5] - lastSix[0];
            if (timeForLastSix < 60000) { // 60 seconds
                checkAndAddBadge('lightning');
            }
        }
        
    } else {
        // Reset streak on incorrect answer
        moduleData.correctStreak = 0;
    }

    rewards[moduleId] = moduleData;
    saveRewards(rewards);
    
    return newlyEarned;
}

export const resetRewards = () => {
  try {
    localStorage.removeItem(REWARDS_KEY);
  } catch (error) {
     console.error("Error resetting rewards in localStorage", error);
  }
};
