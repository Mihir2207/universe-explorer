import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import '@fontsource-variable/big-shoulders/wght.css';
import '@fontsource-variable/instrument-sans';
import './styles/index.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode><MotionConfig reducedMotion="user"><BrowserRouter basename={import.meta.env.BASE_URL}><App /></BrowserRouter></MotionConfig></StrictMode>,
);
