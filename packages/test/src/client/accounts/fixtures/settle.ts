/**
 * Lets every promise already in flight run to the end, for asserting that something did NOT happen.
 *
 * Microtask turns, not a timer: every fake in these suites answers from a resolved promise, so a few hundred turns drain any chain
 * they start, and the helper behaves the same under real and fake timers.
 */
export async function settle(): Promise<void> {
  for (let turn = 0; turn < 400; turn += 1) await Promise.resolve();
}
