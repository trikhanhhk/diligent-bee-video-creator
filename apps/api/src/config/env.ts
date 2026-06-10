import { resolve } from 'path';

/** Resolve monorepo root .env (works from apps/api/dist at runtime). */
export const ENV_FILE_PATHS = [
  resolve(__dirname, '../../../../.env'), // dist/config -> repo root
  resolve(__dirname, '../../../.env'),    // dist -> repo root
  resolve(process.cwd(), '../../.env'),   // cwd apps/api -> repo root
  resolve(process.cwd(), '.env'),
];
