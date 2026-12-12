import React from 'react';

export const SkeletonCard: React.FC = () => (
  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 animate-pulse">
    <div className="aspect-square w-full rounded-xl bg-[#F8FAFC] mb-4" />
    <div className="h-3 w-20 bg-[#E5E7EB] rounded mb-2" />
    <div className="h-4 w-3/4 bg-[#E5E7EB] rounded mb-3" />
    <div className="h-3 w-24 bg-[#F8FAFC] rounded mb-4" />
    <div className="flex items-center justify-between">
      <div className="h-5 w-16 bg-[#E5E7EB] rounded" />
      <div className="h-9 w-24 bg-[#E5E7EB] rounded-xl" />
    </div>
  </div>
);
