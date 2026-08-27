import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Universal Polyfills for older TV WebViews (Chromium 50-75)
if (typeof window !== 'undefined') {
  // globalThis polyfill
  if (typeof (window as any).globalThis === 'undefined') {
    (window as any).globalThis = window;
  }

  // Object.fromEntries polyfill
  if (!Object.fromEntries) {
    Object.fromEntries = function (entries: any) {
      if (!entries || !entries[Symbol.iterator]) {
        throw new TypeError('Object.fromEntries requires an iterable object');
      }
      const obj: Record<string, any> = {};
      for (const [key, val] of entries) {
        obj[key] = val;
      }
      return obj;
    };
  }

  // queueMicrotask polyfill
  if (typeof window.queueMicrotask !== 'function') {
    window.queueMicrotask = function (callback: () => void) {
      Promise.resolve().then(callback).catch(err => setTimeout(() => { throw err; }, 0));
    };
  }
}

// Mark application initialization
try {
  const container = document.getElementById('root');
  if (container) {
    // Avoid double mounting if both module and fallback script trigger
    if (!(window as any).__NEXA_INITIALIZED__) {
      (window as any).__NEXA_INITIALIZED__ = true;
      const root = createRoot(container);
      root.render(
        <StrictMode>
          <App />
        </StrictMode>
      );
    }
  }
} catch (err: any) {
  console.error('[NEXA MUSIC Fatal Mount Error]:', err);
  const container = document.getElementById('root');
  if (container) {
    container.innerHTML = `
      <div style="width:100vw; height:100vh; background-color:#0b0f17; color:#f1f5f9; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:24px; font-family:sans-serif; text-align:center;">
        <div style="background:#131d2e; border:2px solid #ef4444; border-radius:16px; padding:24px; max-width:480px; width:90%;">
          <div style="font-size:24px; font-weight:800; color:#38bdf8; margin-bottom:8px;">NEXA MUSIC</div>
          <div style="font-size:14px; color:#94a3b8; margin-bottom:16px;">Application Startup Warning</div>
          <div style="background:#0b0f17; color:#f87171; font-family:monospace; font-size:12px; padding:12px; border-radius:8px; text-align:left; word-break:break-all; margin-bottom:16px;">
            ${String(err?.message || err)}
          </div>
          <button onclick="window.location.reload()" style="background:#38bdf8; color:#0b0f17; border:none; padding:10px 20px; border-radius:10px; font-weight:bold; font-size:14px; cursor:pointer;">
            Reload Application
          </button>
        </div>
      </div>
    `;
  }
}
