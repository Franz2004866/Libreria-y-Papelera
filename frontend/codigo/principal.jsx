import React from 'react';
import { createRoot } from 'react-dom/client';
import Aplicacion from './aplicacion.jsx';
import './estilos.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Aplicacion />
  </React.StrictMode>,
);
