import 'dotenv/config';
import app from './aplicacion.js';

const port = Number(process.env.PORT || 3000);

app.listen(port, () => {
  console.log(`Velvet Paper API escuchando en http://localhost:${port}`);
});
