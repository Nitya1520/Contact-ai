import React from 'react';

export const CardSkeleton = ({ count = 3 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm animate-pulse-slow">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="flex-grow space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 5 }) => {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm animate-pulse-slow">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between gap-4">
        <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/3" />
        <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-24" />
      </div>
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="flex p-4 gap-4 items-center">
            {Array.from({ length: cols }).map((_, cIdx) => (
              <div
                key={cIdx}
                className={`h-4 bg-slate-200 dark:bg-slate-800 rounded ${
                  cIdx === 0 ? 'w-24' : cIdx === 1 ? 'w-36' : 'w-16'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ChartSkeleton = () => {
  return (
    <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm animate-pulse-slow h-[300px] flex flex-col justify-between">
      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4 mb-4" />
      <div className="flex-grow flex items-end gap-4 justify-around">
        <div className="bg-slate-200 dark:bg-slate-800 rounded-t w-12 h-[40%]" />
        <div className="bg-slate-200 dark:bg-slate-800 rounded-t w-12 h-[60%]" />
        <div className="bg-slate-200 dark:bg-slate-800 rounded-t w-12 h-[80%]" />
        <div className="bg-slate-200 dark:bg-slate-800 rounded-t w-12 h-[50%]" />
      </div>
    </div>
  );
};

export default CardSkeleton;
