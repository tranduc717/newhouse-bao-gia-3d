import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { warm3D } from './three/House3D';
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
warm3D();
