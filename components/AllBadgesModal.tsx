import React from 'react';
import { allBadges } from './rewardManager';

interface AllBadgesModalProps {
  onClose: () => void;
}

const AllBadgesModal = ({ onClose }: AllBadgesModalProps) => {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 text-center max-w-2xl w-full transform transition-all animate-jump-in relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Kapat"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <header className="mb-6">
          <h2 className="text-3xl font-bold text-slate-800">Kazanılacak Rozetler</h2>
          <p className="text-slate-500 mt-2">Bu hedeflere ulaşarak koleksiyonunu tamamla!</p>
        </header>

        <div className="max-h-[60vh] overflow-y-auto pr-4 -mr-4 text-left space-y-4">
          {allBadges.map(badge => (
            <div key={badge.id} className="flex items-center gap-4 bg-slate-50 p-4 rounded-lg">
              <div className="text-5xl">{badge.icon}</div>
              <div>
                <h3 className="text-lg font-bold text-purple-700">{badge.name}</h3>
                <p className="text-slate-600">{badge.description}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
       <style>{`
        @keyframes jump-in {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-jump-in {
          animation: jump-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
      `}</style>
    </div>
  );
};

export default AllBadgesModal;
