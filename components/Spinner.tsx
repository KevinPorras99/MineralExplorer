import React from 'react';

const messages = [
  "Polishing gemstones...",
  "Consulting the geologists...",
  "Generating crystal structures...",
  "Digging for data...",
  "Analyzing mineral composition...",
];

export const Spinner: React.FC = () => {
  const [message, setMessage] = React.useState(messages[0]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setMessage(messages[Math.floor(Math.random() * messages.length)]);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="w-16 h-16 border-4 border-t-4 border-gray-300 dark:border-gray-600 border-t-purple-500 rounded-full animate-spin"></div>
      <p className="text-lg text-gray-500 dark:text-gray-400">{message}</p>
    </div>
  );
};