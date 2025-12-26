import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchApi, postApi, putApi } from '@/services/api';
import { Card, LoadingSpinner, ErrorDisplay } from '@/components/common';
import { cn } from '@/utils/cn';
import type { GroceryItem, CreateGroceryItemRequest } from '@family-dashboard/shared';

export default function GroceryWidget() {
  const [newItem, setNewItem] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['grocery'],
    queryFn: () => fetchApi<GroceryItem[]>('/grocery/items'),
  });

  const addItemMutation = useMutation({
    mutationFn: (data: CreateGroceryItemRequest) => postApi<GroceryItem>('/grocery/items', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grocery'] });
      setNewItem('');
    },
  });

  const togglePurchasedMutation = useMutation({
    mutationFn: ({ id, purchased }: { id: number; purchased: boolean }) =>
      putApi<GroceryItem>(`/grocery/items/${id}`, { purchased }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grocery'] });
    },
  });

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.trim()) {
      addItemMutation.mutate({ name: newItem.trim() });
    }
  };

  if (isLoading) {
    return (
      <Card className="widget" title="Grocery List">
        <LoadingSpinner className="h-32" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="widget" title="Grocery List">
        <ErrorDisplay message="Failed to load groceries" onRetry={() => refetch()} />
      </Card>
    );
  }

  const items = data || [];
  const unpurchased = items.filter((item) => !item.purchased);
  const purchased = items.filter((item) => item.purchased);

  return (
    <Card
      className="widget"
      title="Grocery List"
      action={
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {unpurchased.length} items
        </span>
      }
    >
      {/* Add new item form */}
      <form onSubmit={handleAddItem} className="mb-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add item..."
            className="input flex-1"
          />
          <button
            type="submit"
            disabled={!newItem.trim() || addItemMutation.isPending}
            className="btn-primary"
          >
            Add
          </button>
        </div>
      </form>

      {/* Item list */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {unpurchased.length === 0 && purchased.length === 0 ? (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            Your grocery list is empty
          </div>
        ) : (
          <>
            {/* Unpurchased items */}
            {unpurchased.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'flex items-center space-x-3 p-3 rounded-lg',
                  'bg-gray-50 dark:bg-gray-700/50',
                  'hover:bg-gray-100 dark:hover:bg-gray-700',
                  'transition-colors'
                )}
              >
                <button
                  onClick={() => togglePurchasedMutation.mutate({ id: item.id, purchased: true })}
                  disabled={togglePurchasedMutation.isPending}
                  className={cn(
                    'w-5 h-5 rounded border-2 flex-shrink-0',
                    'border-gray-300 dark:border-gray-600',
                    'hover:border-green-500 hover:bg-green-50',
                    'dark:hover:border-green-400 dark:hover:bg-green-900/20',
                    'transition-colors'
                  )}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-gray-900 dark:text-white truncate">
                    {item.name}
                  </div>
                  {item.quantity && (
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {item.quantity}
                    </div>
                  )}
                </div>
                {item.category && (
                  <span className="px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-600 rounded">
                    {item.category}
                  </span>
                )}
              </div>
            ))}

            {/* Purchased items */}
            {purchased.length > 0 && (
              <div className="pt-2 mt-2 border-t border-gray-200 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Purchased ({purchased.length})
                </div>
                {purchased.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-center space-x-3 p-2 rounded-lg',
                      'bg-gray-100/50 dark:bg-gray-800/50',
                      'transition-colors'
                    )}
                  >
                    <button
                      onClick={() => togglePurchasedMutation.mutate({ id: item.id, purchased: false })}
                      disabled={togglePurchasedMutation.isPending}
                      className="w-5 h-5 rounded border-2 border-green-500 bg-green-500 flex-shrink-0 flex items-center justify-center"
                    >
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                    <div className="flex-1 text-gray-500 dark:text-gray-500 line-through truncate">
                      {item.name}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
