const labels = {
  checking: 'Comprobando conexión con la API…',
  online: 'API en línea',
  offline: 'API desconectada; inicia el servidor backend.',
};

export default function ApiStatus({ status }) {
  return (
    <p className={`api-status api-status--${status}`} role="status">
      <span className="status-dot" aria-hidden="true" />
      {labels[status]}
    </p>
  );
}
