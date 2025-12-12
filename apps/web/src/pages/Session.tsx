import { useParams, useNavigate } from 'react-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';
import { useEffect } from 'react';

export function SessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated, loginAsMock } = useAuth();

  // Auto-login for demo
  useEffect(() => {
    if (!isAuthenticated) {
      loginAsMock();
    }
  }, [isAuthenticated, loginAsMock]);

  const { data: sessionData, isLoading, error } = useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => api.getSession(sessionId!),
    enabled: !!sessionId,
    retry: 1,
  });

  const joinSessionMutation = useMutation({
    mutationFn: () => api.joinSession(sessionId!, user!.id),
    onSuccess: () => {
      // Refresh session data
      window.location.reload();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading session...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load session</p>
          <button
            onClick={() => navigate('/')}
            className="text-indigo-600 hover:text-indigo-800"
          >
            ← Back to home
          </button>
        </div>
      </div>
    );
  }

  const session = sessionData?.data;
  const isParticipant = session?.participants?.some((p: any) => p.userId === user?.id);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{session?.name || 'Planning Session'}</h1>
            <p className="text-sm text-gray-500">Session ID: {sessionId}</p>
            <p className="text-xs text-gray-400 mt-1">Status: {session?.status}</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-sm text-indigo-600 hover:text-indigo-800"
          >
            ← Leave Session
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {!isParticipant && user && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 mb-3">You haven't joined this session yet.</p>
              <button
                onClick={() => joinSessionMutation.mutate()}
                disabled={joinSessionMutation.isPending}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {joinSessionMutation.isPending ? 'Joining...' : 'Join Session'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Participants */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">
                Participants ({session?.participants?.length || 0})
              </h2>
              <div className="space-y-2">
                {session?.participants?.map((participant: any) => (
                  <div key={participant.id} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                      <span className="text-sm font-medium text-indigo-600">
                        {participant.user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{participant.user.name}</p>
                      <p className="text-xs text-gray-500">{participant.role}</p>
                    </div>
                    {participant.isOnline && (
                      <span className="ml-auto w-2 h-2 bg-green-500 rounded-full" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Tickets */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">
                Tickets ({session?.tickets?.length || 0})
              </h2>
              {session?.tickets?.length > 0 ? (
                <div className="space-y-3">
                  {session.tickets.map((ticket: any) => (
                    <div
                      key={ticket.id}
                      className="p-4 border border-gray-200 rounded-lg hover:border-indigo-300"
                    >
                      <h3 className="font-medium">{ticket.title}</h3>
                      {ticket.description && (
                        <p className="text-sm text-gray-600 mt-1">{ticket.description}</p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs px-2 py-1 rounded-full bg-gray-100">
                          {ticket.status}
                        </span>
                        {ticket.finalEstimate && (
                          <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                            Estimate: {ticket.finalEstimate}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>No tickets yet</p>
                  <p className="text-sm mt-2">Add tickets to start planning</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
