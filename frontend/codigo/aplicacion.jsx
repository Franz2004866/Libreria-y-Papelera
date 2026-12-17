import { useEffect, useState } from 'react';
import { getApiHealth } from './servicios_api/cliente_api.js';
import PaginaInicio from './paginas/pagina_inicio.jsx';

export default function App() {
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    getApiHealth()
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'));
  }, []);

  return <PaginaInicio apiStatus={apiStatus} />;
}
