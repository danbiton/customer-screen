/**
 * Local development entry point.
 * Run with: pnpm --filter bff dev
 */
import 'dotenv/config';


import { createApp } from './app';

const PORT = process.env.PORT ?? 3001;
const app = createApp();

app.listen(PORT, () => {
  console.log(`BFF running on http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
});
