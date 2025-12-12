import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

interface TicketManagerProps {
  sessionId: string;
}

export function TicketManager({ sessionId }: TicketManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const queryClient = useQueryClient();

  const createTicketMutation = useMutation({
    mutationFn: () =>
      api.createTicket({
        sessionId,
        title,
        description: description || undefined,
      }),
    onSuccess: () => {
      setTitle('');
      setDescription('');
      setShowForm(false);
      queryClient.invalidateQueries({ queryKey: ['session', sessionId] });
    },
  });

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="w-full py-3 px-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
      >
        + Add Ticket
      </button>
    );
  }

  return (
    <div className="bg-white rounded-lg border-2 border-indigo-200 p-4">
      <h3 className="font-medium mb-3">Add New Ticket</h3>
      <div className="space-y-3">
        <input
          type="text"
          placeholder="Ticket title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <div className="flex gap-2">
          <button
            onClick={() => createTicketMutation.mutate()}
            disabled={!title.trim() || createTicketMutation.isPending}
            className="flex-1 py-2 px-4 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            {createTicketMutation.isPending ? 'Adding...' : 'Add Ticket'}
          </button>
          <button
            onClick={() => {
              setShowForm(false);
              setTitle('');
              setDescription('');
            }}
            className="px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
