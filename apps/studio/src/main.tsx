import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './editor/editor.css';
import './studio/studio.css';
import Studio from './studio/Studio';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Studio />
  </StrictMode>
);
