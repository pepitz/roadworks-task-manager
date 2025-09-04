import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app';

const enableMsw = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

async function start() {
  if (enableMsw) {
    const { worker } = await import('./msw/browser');
    const swUrl = new URL('mockServiceWorker.js', document.baseURI).toString();
    await worker.start({ serviceWorker: { url: swUrl }, onUnhandledRequest: 'bypass' });
  }
  await bootstrapApplication(AppComponent, appConfig);
}

start();
