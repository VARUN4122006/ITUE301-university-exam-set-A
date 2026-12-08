import parcelEvents from '../events/parcelEvents.js';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export function registerNotificationListener() {
  if (parcelEvents.listenerCount('parcel-booked') > 0) return;

  parcelEvents.on('parcel-booked', async payload => {
    try {
      const start = new Date().toISOString();
      console.log(`[NOTIFY] start ${start} ${payload.trackingId} ${payload.customerEmail}`);
      await delay(2000);
      const done = new Date().toISOString();
      console.log(`[NOTIFY] done ${done} ${payload.trackingId}`);
    } catch (error) {
      console.error('[NOTIFY] listener error', error.message);
    }
  });
}
