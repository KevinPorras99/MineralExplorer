import React from 'react';

interface SuggestedMineralCardProps {
  name: string;
  onClick: () => void;
}

const MineralIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-purple-400 dark:text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" transform="rotate(45 12 12) scale(0.8)" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" transform="scale(0.8) translate(0 1)" />
    </svg>
)


export const SuggestedMineralCard: React.FC<SuggestedMineralCardProps> = ({ name, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-full shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900 focus:ring-purple-500 transition-all duration-200 transform hover:scale-105"
    >
      <MineralIcon />
      {name}
    </button>
  );
};
