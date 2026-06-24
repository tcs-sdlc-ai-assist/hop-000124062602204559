import { LRUCache } from "lru-cache";
import config from "../config";

class LRUCacheService {
  private cache: LRUCache<string, string>;

  constructor() {
    this.cache = new LRUCache<string, string>({
      max: config.lruCacheMax,
      ttl: config.lruCacheTtl,
    });
  }

  get(slug: string): string | undefined {
    return this.cache.get(slug);
  }

  set(slug: string, longUrl: string): void {
    this.cache.set(slug, longUrl);
  }

  invalidate(slug: string): void {
    this.cache.delete(slug);
  }
}

export const lruCacheService = new LRUCacheService();
