import { useState } from 'react';
import { motion } from 'framer-motion';

interface Participant {
  id: string;
  user: {
    name: string;
  };
}

interface WheelSpinnerProps {
  participants: Participant[];
  onSpin: () => void;
  selectedParticipant?: Participant;
}

export function WheelSpinner({ participants, onSpin, selectedParticipant }: WheelSpinnerProps) {
  const [isSpinning, setIsSpinning] = useState(false);

  const handleSpin = () => {
    setIsSpinning(true);
    onSpin();
    setTimeout(() => setIsSpinning(false), 3000);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Select Discussant</h3>

      <div className="flex flex-col items-center space-y-4">
        <motion.div
          className="w-32 h-32 rounded-full border-4 border-indigo-600 flex items-center justify-center bg-indigo-50"
          animate={isSpinning ? { rotate: 360 } : {}}
          transition={isSpinning ? { duration: 2, repeat: 1, ease: "linear" } : {}}
        >
          {selectedParticipant && !isSpinning && (
            <div className="text-center">
              <div className="text-3xl mb-1">
                {selectedParticipant.user.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-xs font-medium text-indigo-600">
                {selectedParticipant.user.name.split(' ')[0]}
              </div>
            </div>
          )}
          {!selectedParticipant && !isSpinning && (
            <span className="text-4xl">🎯</span>
          )}
          {isSpinning && <span className="text-4xl">🎲</span>}
        </motion.div>

        <button
          onClick={handleSpin}
          disabled={isSpinning || participants.length === 0}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSpinning ? 'Spinning...' : 'Spin the Wheel'}
        </button>

        {selectedParticipant && !isSpinning && (
          <p className="text-sm text-gray-600">
            Selected: <span className="font-semibold">{selectedParticipant.user.name}</span>
          </p>
        )}
      </div>
    </div>
  );
}
