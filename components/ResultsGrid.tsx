import React from 'react';
import { ImageResult } from '../types';

interface ResultsGridProps {
  results: ImageResult[];
  isLoading: boolean;
}

const ResultsGrid: React.FC<ResultsGridProps> = ({ results, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="aspect-[4/3] bg-slate-200 rounded-xl"></div>
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
          <svg className="text-slate-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path>
          </svg>
        </div>
        <h3 className="text-lg font-medium text-slate-900">No results found</h3>
        <p className="text-slate-500 mt-1">Try a different search term or upload a different image.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {results.map((result) => (
        <div key={result.id} className="group relative break-inside-avoid">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-200 relative">
            <img
              src={result.url}
              alt={result.title}
              className="h-full w-full object-cover object-center group-hover:opacity-90 group-hover:scale-105 transition-all duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
              <h3 className="text-white font-semibold text-sm truncate">{result.title}</h3>
              <p className="text-slate-200 text-xs truncate">{result.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ResultsGrid;
