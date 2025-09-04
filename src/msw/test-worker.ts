import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

let started = false;

export async function startTestWorker() {
  if (started) return;
  const worker = setupWorker(...handlers);
  const swUrl = new URL('mockServiceWorker.js', document.baseURI).toString();
  await worker.start({ serviceWorker: { url: swUrl }, onUnhandledRequest: 'error' });
  started = true;
}
