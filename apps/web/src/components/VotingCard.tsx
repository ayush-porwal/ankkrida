import { VOTE_OPTIONS, SPECIAL_VOTES } from '@ankkrida/shared';
import { cn } from '../lib/utils';

interface VotingCardProps {
  value: number | string;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export function VotingCard({ value, selected, onClick, disabled }: VotingCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "relative w-16 h-24 rounded-lg border-2 flex items-center justify-center text-2xl font-bold transition-all",
        "hover:scale-105 hover:shadow-lg",
        selected
          ? "border-indigo-600 bg-indigo-600 text-white shadow-lg scale-105"
          : "border-gray-300 bg-white text-gray-700 hover:border-indigo-400",
        disabled && "opacity-50 cursor-not-allowed hover:scale-100"
      )}
    >
      {value}
    </button>
  );
}

interface VotingPanelProps {
  onVote: (value: string | number) => void;
  selectedVote?: string | number;
  disabled?: boolean;
}

export function VotingPanel({ onVote, selectedVote, disabled }: VotingPanelProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Cast Your Vote</h3>

      <div className="space-y-4">
        <div>
          <p className="text-sm text-gray-600 mb-3">Fibonacci Sequence</p>
          <div className="flex flex-wrap gap-3">
            {VOTE_OPTIONS.map((value) => (
              <VotingCard
                key={value}
                value={value}
                selected={selectedVote === value}
                onClick={() => onVote(value)}
                disabled={disabled}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm text-gray-600 mb-3">Special Values</p>
          <div className="flex gap-3">
            {Object.entries(SPECIAL_VOTES).map(([key, value]) => (
              <VotingCard
                key={key}
                value={value}
                selected={selectedVote === value}
                onClick={() => onVote(value)}
                disabled={disabled}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
