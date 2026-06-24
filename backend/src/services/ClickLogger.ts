import { Click } from "../models/Click";
import config from "../config";
import { IClick } from "../types";

class ClickLoggerService {
  private batch: Partial<IClick>[] = [];
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.intervalId = setInterval(() => {
      this.flush();
    }, config.clickFlushInterval);
  }

  log(click: Partial<IClick>): void {
    this.batch.push(click);
  }

  async flush(): Promise<void> {
    if (this.batch.length === 0) {
      return;
    }

    const items = this.batch.splice(0, this.batch.length);

    try {
      await Click.insertMany(items, { ordered: false });
    } catch {
      // Silently ignore individual insert failures.
      // ordered:false ensures remaining docs are still inserted.
    }
  }

  async stop(): Promise<void> {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    await this.flush();
  }
}

export const clickLogger = new ClickLoggerService();
