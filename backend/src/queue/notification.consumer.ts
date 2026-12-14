import { queue } from './memory.queue';
import { BookingEvent } from './events';

function handleEvent(event: BookingEvent): Promise<void> {
  if (event.type === 'BOOKING_ASSIGNED') {
    console.log(
      `[SMS] Hello ${event.patientName}, your ambulance ${event.vehicleNumber} has been assigned. RapidDispatch.`,
    );
  } else if (event.type === 'BOOKING_COMPLETED') {
    console.log(
      `[SMS] Hello ${event.patientName}, your ambulance trip has been completed. Thank you.`,
    );
  }

  return Promise.resolve();
}

export function startNotificationConsumer(): void {
  queue.subscribe(handleEvent);
  console.log('Notification consumer started');
}
