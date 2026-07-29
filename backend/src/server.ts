import app from './app';
import { env } from './config/env';
import { connectDB } from './config/db';

async function startServer() {
  await connectDB();

  const server = app.listen(env.port, () => {
    console.log(`[server] Running in ${env.nodeEnv} mode on port ${env.port}`);
    console.log(`[server] API docs available at http://localhost:${env.port}/api-docs`);
  });

  process.on('unhandledRejection', (reason) => {
    console.error('[server] Unhandled Rejection:', reason);
    server.close(() => process.exit(1));
  });
}

startServer();
