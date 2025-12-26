import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchApi, postApi, putApi } from '@/services/api';
import { Card, LoadingSpinner, ErrorDisplay } from '@/components/common';
import { cn } from '@/utils/cn';
import type { Todo, CreateTodoRequest } from '@family-dashboard/shared';

export default function TodoWidget() {
  const [newTodo, setNewTodo] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['todos'],
    queryFn: () => fetchApi<Todo[]>('/todos?status=active'),
  });

  const addTodoMutation = useMutation({
    mutationFn: (data: CreateTodoRequest) => postApi<Todo>('/todos', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      setNewTodo('');
    },
  });

  const completeTodoMutation = useMutation({
    mutationFn: (id: number) => putApi<Todo>(`/todos/${id}`, { status: 'completed' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim()) {
      addTodoMutation.mutate({ title: newTodo.trim() });
    }
  };

  if (isLoading) {
    return (
      <Card className="widget" title="To-Do List">
        <LoadingSpinner className="h-32" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="widget" title="To-Do List">
        <ErrorDisplay message="Failed to load todos" onRetry={() => refetch()} />
      </Card>
    );
  }

  const todos = data || [];

  return (
    <Card
      className="widget"
      title="To-Do List"
      action={
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {todos.length} items
        </span>
      }
    >
      {/* Add new todo form */}
      <form onSubmit={handleAddTodo} className="mb-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new task..."
            className="input flex-1"
          />
          <button
            type="submit"
            disabled={!newTodo.trim() || addTodoMutation.isPending}
            className="btn-primary"
          >
            Add
          </button>
        </div>
      </form>

      {/* Todo list */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {todos.length === 0 ? (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            No active tasks
          </div>
        ) : (
          todos.map((todo) => (
            <div
              key={todo.id}
              className={cn(
                'flex items-center space-x-3 p-3 rounded-lg',
                'bg-gray-50 dark:bg-gray-700/50',
                'hover:bg-gray-100 dark:hover:bg-gray-700',
                'transition-colors'
              )}
            >
              <button
                onClick={() => completeTodoMutation.mutate(todo.id)}
                disabled={completeTodoMutation.isPending}
                className={cn(
                  'w-5 h-5 rounded-full border-2 flex-shrink-0',
                  'border-gray-300 dark:border-gray-600',
                  'hover:border-primary-500 hover:bg-primary-50',
                  'dark:hover:border-primary-400 dark:hover:bg-primary-900/20',
                  'transition-colors'
                )}
              />
              <div className="flex-1 min-w-0">
                <div className="text-gray-900 dark:text-white truncate">
                  {todo.title}
                </div>
                {todo.dueDate && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Due: {new Date(todo.dueDate).toLocaleDateString()}
                  </div>
                )}
              </div>
              {todo.priority === 'high' && (
                <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded">
                  High
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
