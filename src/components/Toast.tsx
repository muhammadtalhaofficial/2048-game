import React from 'react';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      id="toast-notification"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#1e2738] border border-[#2d3a52] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-2xl transition-all duration-300 pointer-events-none"
    >
      {message}
    </div>
  );
};
