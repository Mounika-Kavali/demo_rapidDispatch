import app from './app';
import { env } from './config/env';
import { startNotificationConsumer } from './queue/notification.consumer';

startNotificationConsumer();

app.listen(env.PORT, () => {
  console.log(
    JSON.stringify({
      message: `RapidDispatch backend running on port ${env.PORT}`,
      env: env.NODE_ENV,
      time: new Date().toISOString(),
    }),
  );
});
