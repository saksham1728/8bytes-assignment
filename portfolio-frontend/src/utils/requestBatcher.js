class RequestBatcher {
  constructor(batchDelay = 100) {
    this.batchDelay = batchDelay;
    this.batches = new Map();
  }

  // Batch multiple requests together
  batch(key, request, options = {}) {
    return new Promise((resolve, reject) => {
      if (!this.batches.has(key)) {
        this.batches.set(key, {
          requests: [],
          timeout: null
        });
      }

      const batch = this.batches.get(key);
      batch.requests.push({ request, resolve, reject, options });

      // Clear existing timeout
      if (batch.timeout) {
        clearTimeout(batch.timeout);
      }

      // Set new timeout to execute batch
      batch.timeout = setTimeout(() => {
        this.executeBatch(key);
      }, this.batchDelay);
    });
  }

  async executeBatch(key) {
    const batch = this.batches.get(key);
    if (!batch || batch.requests.length === 0) {
      return;
    }

    const requests = batch.requests;
    this.batches.delete(key);

    try {
      // Execute all requests in parallel
      const results = await Promise.allSettled(
        requests.map(({ request }) => request())
      );

      // Resolve/reject individual promises
      results.forEach((result, index) => {
        const { resolve, reject } = requests[index];
        
        if (result.status === 'fulfilled') {
          resolve(result.value);
        } else {
          reject(result.reason);
        }
      });
    } catch (error) {
      // Reject all promises if batch execution fails
      requests.forEach(({ reject }) => reject(error));
    }
  }

  // Clear all pending batches
  clear() {
    for (const batch of this.batches.values()) {
      if (batch.timeout) {
        clearTimeout(batch.timeout);
      }
    }
    this.batches.clear();
  }

  // Get batch statistics
  getStats() {
    return {
      activeBatches: this.batches.size,
      totalPendingRequests: Array.from(this.batches.values())
        .reduce((total, batch) => total + batch.requests.length, 0)
    };
  }
}

// Create singleton instance
const requestBatcher = new RequestBatcher(50); // 50ms batch delay

export default requestBatcher;