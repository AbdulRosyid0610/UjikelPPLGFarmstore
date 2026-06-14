import React from 'react';

const LoadingSpinner = () => {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="relative">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-700"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-green-700 text-sm">Loading...</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;