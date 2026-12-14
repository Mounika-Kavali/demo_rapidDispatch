import { BookingEvent } from './events';

/**
 * QueueService abstraction.
 *
 * The current implementation uses an in-memory queue which is simple and has no external dependencies.
 * To replace with AWS SQS:
 * 1. Install @aws-sdk/client-sqs
 * 2. Implement SqsQueueService with the same interface
 * 3. Use SQSClient.send(new SendMessageCommand({ QueueUrl, MessageBody: JSON.stringify(event) }))
 * 4. Update the DI binding in app.ts
 *
 * Note: The in-memory queue is NOT durable. Events are lost if the process stops.
 * A production improvement is a transactional outbox: write events to a DB table in
 * the same transaction as the booking update, then poll and publish from a background job.
 */
export interface QueueService {
  publish(event: BookingEvent): Promise<void>;
}
