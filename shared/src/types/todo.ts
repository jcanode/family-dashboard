export type TodoPriority = 'high' | 'medium' | 'low';
export type TodoStatus = 'active' | 'completed' | 'archived';

export interface Todo {
  id: number;
  title: string;
  description?: string;
  priority: TodoPriority;
  status: TodoStatus;
  dueDate?: string;
  assignedTo?: number;
  category?: string;
  listId: number;
  createdAt: string;
  completedAt?: string;
}

export interface CreateTodoRequest {
  title: string;
  description?: string;
  priority?: TodoPriority;
  dueDate?: string;
  assignedTo?: number;
  category?: string;
  listId?: number;
}

export interface UpdateTodoRequest {
  title?: string;
  description?: string;
  priority?: TodoPriority;
  status?: TodoStatus;
  dueDate?: string;
  assignedTo?: number;
  category?: string;
}

export interface TodoList {
  id: number;
  name: string;
  todos: Todo[];
}
