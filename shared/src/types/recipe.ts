export interface Recipe {
  id: number;
  name: string;
  description?: string;
  servings: number;
  prepTime?: number;
  cookTime?: number;
  instructions?: string;
  favorite: boolean;
  createdAt: string;
  ingredients: RecipeIngredient[];
}

export interface RecipeIngredient {
  id: number;
  recipeId: number;
  ingredientName: string;
  quantity?: string;
  unit?: string;
}

export interface CreateRecipeRequest {
  name: string;
  description?: string;
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  instructions?: string;
  ingredients: CreateRecipeIngredientRequest[];
}

export interface CreateRecipeIngredientRequest {
  ingredientName: string;
  quantity?: string;
  unit?: string;
}

export interface UpdateRecipeRequest {
  name?: string;
  description?: string;
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  instructions?: string;
  favorite?: boolean;
  ingredients?: CreateRecipeIngredientRequest[];
}
