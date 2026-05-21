export default function CheckoutLoading() {
  return (
    <div className="flex flex-col flex-1 pb-16 bg-zinc-50 dark:bg-black">
      {/* Stepper Header Skeleton */}
      <div className="bg-white dark:bg-zinc-950 border-b border-zinc-200/60 dark:border-zinc-800/60 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="h-6 w-36 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
          <div className="h-4 w-60 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
        </div>
      </div>

      {/* Grid Content Skeletons */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Form details skeleton: Span 3 */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 space-y-6">
              <div className="h-6 w-40 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3.5 w-24 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                    <div className="h-11 w-full bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 space-y-6">
              <div className="h-6 w-40 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
              <div className="h-44 w-72 bg-zinc-200 dark:bg-zinc-850 rounded-2xl mx-auto animate-pulse" />
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3.5 w-16 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                    <div className="h-11 w-full bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pricing Invoice card skeleton: Span 2 */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 space-y-6">
              <div className="space-y-2">
                <div className="h-3 w-16 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                <div className="h-6 w-32 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <div className="h-5 w-24 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                  <div className="h-5 w-12 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                </div>
                <div className="h-px bg-zinc-100 dark:bg-zinc-900" />
                <div className="flex justify-between">
                  <div className="h-5 w-24 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                  <div className="h-5 w-20 bg-zinc-200 dark:bg-zinc-850 rounded animate-pulse" />
                </div>
              </div>
              <div className="h-12 w-full bg-zinc-200 dark:bg-zinc-850 rounded-xl animate-pulse" />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
