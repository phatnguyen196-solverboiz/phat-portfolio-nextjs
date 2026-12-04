import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';

const resolve = createRequire(import.meta.url).resolve;

async function waitUntilReady(baseURL, signal) {
  while (!signal.aborted) {
    try {
      const response = await fetch(baseURL, { signal: AbortSignal.any([signal, AbortSignal.timeout(1000)]) });
      await response.body?.cancel();
      if (response.ok) return;
    } catch {
      // The port may still be closed while Next.js starts.
    }
    await delay(200, undefined, { signal });
  }
}

export default async function startProductionServer(config) {
  const baseURL = new URL(config.projects[0].use.baseURL);
  const startup = new AbortController();
  // A direct child lets Node stop Next.js even on Windows hosts without taskkill access.
  const server = spawn(process.execPath, [
    resolve('next/dist/bin/next'), 'start', '--hostname', baseURL.hostname, '--port', baseURL.port,
  ], { stdio: ['ignore', 'inherit', 'inherit'], windowsHide: true });

  const closed = new Promise((resolveClose) => { server.once('close', resolveClose); });
  const startupFailure = new Promise((_, reject) => {
    server.once('error', reject);
    server.once('exit', (code, signal) => reject(new Error(`Next.js exited before startup (${code ?? signal}).`)));
  });

  async function stop() {
    if (server.pid && server.exitCode === null && server.signalCode === null) server.kill();
    const forceExit = setTimeout(() => server.kill('SIGKILL'), 5000);
    try {
      await closed;
    } finally {
      clearTimeout(forceExit);
    }
  }

  try {
    const signal = AbortSignal.any([startup.signal, AbortSignal.timeout(30_000)]);
    await Promise.race([waitUntilReady(baseURL, signal), startupFailure]);
  } catch (error) {
    await stop();
    throw new Error(`Cannot start the Next.js production server on ${baseURL.origin}. Run npm run build first.`, { cause: error });
  } finally {
    startup.abort();
  }

  return stop;
}
