import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import catalogoRoutes from './modulos/catalogo/rutas.js';
import inventarioRoutes from './modulos/inventario/rutas.js';
import pedidosRoutes from './modulos/pedidos/rutas.js';
import accountsRoutes from './modulos/cuentas/rutas.js';
import { notFound, errorHandler } from './intermediarios/manejador_errores.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', service: 'velvet-paper-api' });
});

app.use('/api/v1/catalogo', catalogoRoutes);
app.use('/api/v1/inventario', inventarioRoutes);
app.use('/api/v1/pedidos', pedidosRoutes);
app.use('/api/v1/cuentas', accountsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
