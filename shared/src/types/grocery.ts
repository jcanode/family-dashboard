export interface GroceryItem {
  id: number;
  name: string;
  quantity?: string;
  category?: string;
  purchased: boolean;
  notes?: string;
  priority: number;
  createdAt: string;
  purchasedAt?: string;
}

export interface CreateGroceryItemRequest {
  name: string;
  quantity?: string;
  category?: string;
  notes?: string;
  priority?: number;
}

export interface UpdateGroceryItemRequest {
  name?: string;
  quantity?: string;
  category?: string;
  purchased?: boolean;
  notes?: string;
  priority?: number;
}

export type GroceryCategory =
  | 'produce'
  | 'dairy'
  | 'meat'
  | 'bakery'
  | 'frozen'
  | 'pantry'
  | 'beverages'
  | 'snacks'
  | 'household'
  | 'other';
