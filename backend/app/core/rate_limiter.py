"""
DocuNorm AI — Day 64: Tenant-Scoped Sliding-Window Rate Limiter.
Protects API endpoints against runaway inference loops or abusive traffic bursts
while preserving instant access to Kubernetes/Docker health and Prometheus probes.
"""

import threading
import time
from collections import defaultdict, deque


class SlidingWindowRateLimiter:
    """
    Thread-safe in-process sliding-window rate limiter partitioned by client key
    (tenant ID + client IP).
    """

    def __init__(self, window_seconds: int = 60) -> None:
        self.window_seconds = window_seconds
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str, limit_per_window: int) -> tuple[bool, int, int]:
        """
        Records a request if under limit_per_window.
        Returns (allowed, remaining, retry_after_seconds).
        """
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            bucket = self._buckets[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= limit_per_window:
                oldest = bucket[0]
                retry_after = max(1, int((oldest + self.window_seconds) - now) + 1)
                return False, 0, retry_after

            bucket.append(now)
            remaining = max(0, limit_per_window - len(bucket))
            return True, remaining, 0

    def reset(self) -> None:
        """Clears all tracked windows (used in test isolation)."""
        with self._lock:
            self._buckets.clear()


rate_limiter = SlidingWindowRateLimiter(window_seconds=60)
