
import { Goal, ActivityLevel, UserProfile } from './types';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'User',
  age: 28,
  gender: 'male',
  weight: 75,
  goalWeight: 70,
  height: 175,
  activityLevel: ActivityLevel.Moderate,
  goal: Goal.WeightLoss,
  dailyCalorieTarget: 2000
};

export const ACTIVITY_MULTIPLIERS = {
  [ActivityLevel.Sedentary]: 1.2,
  [ActivityLevel.Light]: 1.375,
  [ActivityLevel.Moderate]: 1.55,
  [ActivityLevel.Active]: 1.725,
  [ActivityLevel.ExtraActive]: 1.9
};

export const EXERCISE_METS = {
  walking: 3.5,
  running: 8.0,
  cycling: 7.5,
  hiit: 10.0
};
