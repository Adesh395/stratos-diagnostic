import React from 'react';

function SkeletonLine({ w = 'w-full', h = 'h-3' }) {
  return <div className={`${w} ${h} rounded shimmer`} />;
}

export function AnalysisSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Summary */}
      <div className="card p-6 space-y-3">
        <SkeletonLine w="w-48" h="h-5" />
        <SkeletonLine />
        <SkeletonLine w="w-5/6" />
        <SkeletonLine w="w-4/5" />
      </div>

      {/* Use Cases Grid */}
      <div>
        <SkeletonLine w="w-56" h="h-5" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <SkeletonLine w="w-40" h="h-4" />
                <SkeletonLine w="w-20" h="h-5" />
              </div>
              <SkeletonLine />
              <SkeletonLine w="w-4/5" />
              <div className="flex gap-2 pt-1">
                <SkeletonLine w="w-16" h="h-5" />
                <SkeletonLine w="w-20" h="h-5" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture */}
      <div className="card p-6 space-y-3">
        <SkeletonLine w="w-64" h="h-5" />
        <SkeletonLine h="h-32" />
      </div>
    </div>
  );
}
