import serverless from 'serverless-http';
import { createApiApp } from '../../server/app.ts';

const app = createApiApp();
const serverlessHandler = serverless(app);

interface NetlifyEvent {
  path?: string;
  rawUrl?: string;
  [key: string]: unknown;
}

export const handler = async (
  event: NetlifyEvent,
  context: Record<string, unknown>
) => {
  const normalizedPath =
    typeof event.path === 'string'
      ? event.path.replace(/^\/\.netlify\/functions\/api(?:\/api)?(?=\/|$)/, '/api')
      : event.path;

  return serverlessHandler(
    {
      ...event,
      path: normalizedPath,
    },
    context
  );
};
