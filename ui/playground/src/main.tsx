import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Playground } from './playground.component.js';
import './playground.css';

const root = document.querySelector('#root');

if (!root) {
  throw new Error('The page has no root element');
}

createRoot(root).render(
  <StrictMode>
    <Playground />
  </StrictMode>,
);
