
export enum Goal {
  WeightLoss = 'Weight Loss',
  Maintenance = 'Maintenance',
  MuscleGain = 'Muscle Gain'
}

export enum ActivityLevel {
  Sedentary = 'Sedentary',
  Light = 'Lightly Active',
  Moderate = 'Moderately Active',
  Active = 'Very Active',
  ExtraActive = 'Extra Active'
}

export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  weight: number; // in kg
  goalWeight: number; // in kg
  height: number; // in cm
  activityLevel: ActivityLevel;
  goal: Goal;
  dailyCalorieTarget: number;
}

export interface FoodItem {
  name: string;
  myanmarName: string;
  calories: number;
  portionSize: string;
  cookingMethod: string;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface Meal {
  id: string;
  timestamp: number;
  mealName: string;
  myanmarMealName: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  items: FoodItem[];
  totalCalories: number;
  imageUrl?: string;
}

export interface AnalyzeResult {
  isFood: boolean;
  message: string;
  myanmarMessage: string;
  mealName?: string;
  myanmarMealName?: string;
  items?: FoodItem[];
  totalCalories?: number;
}

export interface MealPlanDay {
  breakfast: string;
  myanmarBreakfast: string;
  lunch: string;
  myanmarLunch: string;
  dinner: string;
  myanmarDinner: string;
  snacks: string;
  myanmarSnacks: string;
  calorieTargets: {
    breakfast: number;
    lunch: number;
    dinner: number;
    snacks: number;
  };
}
