export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealPlanEntry {
  id: number;
  recipeId?: number;
  mealName?: string;
  mealDate: string;
  mealType: MealType;
  notes?: string;
  recipe?: {
    id: number;
    name: string;
  };
}

export interface CreateMealPlanRequest {
  recipeId?: number;
  mealName?: string;
  mealDate: string;
  mealType: MealType;
  notes?: string;
}

export interface UpdateMealPlanRequest {
  recipeId?: number;
  mealName?: string;
  mealDate?: string;
  mealType?: MealType;
  notes?: string;
}

export interface WeeklyMealPlan {
  weekStart: string;
  weekEnd: string;
  meals: MealPlanEntry[];
}
