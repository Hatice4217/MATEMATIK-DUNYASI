// components/BadgeNotification.tsx
import React, { useEffect } from 'react';
import type { Badge } from './rewardManager';

interface BadgeNotificationProps {
  badge: Badge;
  onClose: () => void;
}

const BadgeNotification = ({ badge, onClose }: BadgeNotificationProps) => {

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000); // Auto-close after 4 seconds

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-sm mx-4 transform transition-all animate-jump-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-6xl mb-4 animate-tada">{badge.icon}</div>
        <h2 className="text-2xl font-bold text-slate-800">Rozet Kazanıldı!</h2>
        <h3 className="text-xl font-semibold text-purple-600 mt-2">{badge.name}</h3>
        <p className="text-slate-500 mt-2">{badge.description}</p>
        <button
          onClick={onClose}
          className="mt-6 w-full bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300"
        >
          Harika!
        </button>
      </div>
      <style>{`
        @keyframes tada {
          0% {transform: scale(1);}
          10%, 20% {transform: scale(0.9) rotate(-3deg);}
          30%, 50%, 70%, 90% {transform: scale(1.1) rotate(3deg);}
          40%, 60%, 80% {transform: scale(1.1) rotate(-3deg);}
          100% {transform: scale(1) rotate(0);}
        }
        .animate-tada {
          animation: tada 1s ease-in-out;
        }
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

export default BadgeNotification;
