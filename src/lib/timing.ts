export function startTiming(label: string) {
  const startedAt = performance.now();
  return {
    mark: (step: string) => {
      const at = performance.now();
      const elapsed = Math.round(at - startedAt);
      console.log(JSON.stringify({ label, step, elapsed_ms: elapsed }));
      return elapsed;
    },
    finish: () => {
      const total = Math.round(performance.now() - startedAt);
      console.log(JSON.stringify({ label, step: "total", elapsed_ms: total }));
      return total;
    },
  };
}
