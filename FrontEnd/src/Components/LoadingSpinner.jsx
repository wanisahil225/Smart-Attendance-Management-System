import React from 'react';

const LoadingSpinner = ({ isDarkMode }) => {
  return (
    <div className="flex flex-col items-center">
      <div className={`animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 ${
        isDarkMode ? 'border-purple-400' : 'border-purple-600'
      }`}></div>
      <p className={`mt-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        Loading students...
      </p>
    </div>
  );
};

export default LoadingSpinner;