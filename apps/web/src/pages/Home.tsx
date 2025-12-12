import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export function HomePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loginAsMock } = useAuth();
  const [sessionId, setSessionId] = useState('');
  const [sessionName, setSessionName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');
      return api.createSession({
        name: sessionName || 'Planning Session',
        hostId: user.id,
      });
    },
    onSuccess: (response: any) => {
      if (response.success && response.data) {
        navigate(`/session/${response.data.id}`);
      }
    },
    onError: (error: Error) => {
      alert(`Failed to create session: ${error.message}`);
    },
  });

  const handleCreateSession = () => {
    if (!isAuthenticated) {
      loginAsMock();
      setTimeout(() => {
        createSessionMutation.mutate();
      }, 100);
    } else {
      createSessionMutation.mutate();
    }
  };

  const handleJoinSession = () => {
    if (!sessionId.trim()) {
      alert('Please enter a session ID');
      return;
    }
    if (!isAuthenticated) {
      loginAsMock();
    }
    navigate(`/session/${sessionId.trim()}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-lg">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900">Ankkrida</h1>
          <p className="mt-2 text-sm text-gray-600">
            Planning poker for agile teams
          </p>
          {isAuthenticated && (
            <p className="mt-2 text-xs text-gray-500">
              Signed in as {user?.name}
            </p>
          )}
        </div>

        <div className="mt-8 space-y-4">
          {showCreateForm ? (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Session name (optional)"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCreateSession}
                  disabled={createSessionMutation.isPending}
                  className="flex-1 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                  {createSessionMutation.isPending ? 'Creating...' : 'Create'}
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowCreateForm(true)}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Create New Session
            </button>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or</span>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="session-id" className="block text-sm font-medium text-gray-700">
              Join Existing Session
            </label>
            <input
              id="session-id"
              type="text"
              placeholder="Enter session ID"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJoinSession()}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            <button
              onClick={handleJoinSession}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Join Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
