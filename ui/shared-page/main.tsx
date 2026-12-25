import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FilegroveShared } from '../src/public.js';
import './shared-page.css';

// Core serves this page at `{apiUrl}/shared`. A link must never choose the
// address of core, so it comes from the page itself.
const apiUrl = new URL('.', window.location.href).href.replace(/\/$/, '');
const locale = navigator.language.startsWith('ar') ? 'ar' : 'en';

const root = document.querySelector('#root');

if (!root) {
  throw new Error('The page has no root element');
}

createRoot(root).render(
  <StrictMode>
    <FilegroveShared apiUrl={apiUrl} locale={locale} />
  </StrictMode>,
);
