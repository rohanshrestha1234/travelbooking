export default function TrekDetailLoading() {
  return (
    <div className="flex flex-col flex-1 pb-16 bg-zinc-50 dark:bg-black">
      {/* 1. Breadcrumbs Skeleton */}
      <div className="bg-white dark:bg-zinc-950 border-b border-zinc-200/60 dark:border-zinc-800/60 py-3.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-4 w-48 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
        </div>
      </div>

      {/* 2. Hero Visual Banner Skeleton */}
      <section className="relative w-full aspect-[21/9] md:aspect-[3/1] min-h-[300px] bg-zinc-200 dark:bg-zinc-900 animate-pulse flex items-end pb-10">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="flex gap-2">
            <div className="h-5 w-20 bg-zinc-300 dark:bg-zinc-800 rounded-full" />
            <div className="h-5 w-36 bg-zinc-300 dark:bg-zinc-800 rounded-full" />
          </div>
          <div className="h-10 w-96 bg-zinc-300 dark:bg-zinc-800 rounded-lg" />
        </div>
      </section>

      {/* 3. Detail Columns Skeleton */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column Skeleton */}
          <div className="lg:col-span-2 space-y-8">
            {/* About Card skeleton */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 md:p-8 space-y-6">
              <div className="h-6 w-48 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                <div className="h-4 w-3/4 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
              </div>
              <div className="grid grid-cols-4 gap-4 pt-6 border-t border-zinc-100 dark:border-zinc-900">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-1">
                    <div className="h-3 w-12 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                    <div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </div>

            {/* Highlights Card skeleton */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 md:p-8 space-y-4">
              <div className="h-6 w-48 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex gap-2">
                    <div className="h-5 w-5 bg-zinc-200 dark:bg-zinc-850 rounded-full animate-pulse" />
                    <div className="h-4 w-36 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column Sidebar skeleton */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 space-y-6">
              <div className="space-y-2">
                <div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                <div className="h-8 w-36 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-36 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                <div className="h-10 w-full bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                <div className="h-10 w-full bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
              </div>
              <div className="h-12 w-full bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
