/** Simple in-process sliding window — single-instance MVP (no Redis). */

type Bucket = { timestamps: number[] }

export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, Bucket>()

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Returns true if request is allowed. */
  allow(key: string, now = Date.now()): boolean {
    const cut = now - this.windowMs
    let bucket = this.buckets.get(key)
    if (!bucket) {
      bucket = { timestamps: [] }
      this.buckets.set(key, bucket)
    }
    bucket.timestamps = bucket.timestamps.filter((t) => t > cut)
    if (bucket.timestamps.length >= this.limit) return false
    bucket.timestamps.push(now)
    return true
  }

  /** Test helper */
  reset() {
    this.buckets.clear()
  }
}
