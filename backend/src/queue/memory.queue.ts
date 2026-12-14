import { BookingEvent } from './events';
import { QueueService } from './queue.interface';

type EventHandler = (event: BookingEvent) => Promise<void>;

class InMemoryQueue implements QueueService {
  private handlers: EventHandler[] = [];

  async publish(event: BookingEvent): Promise<void> {
    // Process asynchronously so it doesn't block the response
    setImmediate(() => {
      this.handlers.forEach((handler) => {
        handler(event).catch((err) => {
          console.error('Queue handler error:', err);
        });
      });
    });
  }

  subscribe(handler: EventHandler): void {
    this.handlers.push(handler);
  }
}

// Singleton instance
export const queue = new InMemoryQueue();
export { InMemoryQueue };
