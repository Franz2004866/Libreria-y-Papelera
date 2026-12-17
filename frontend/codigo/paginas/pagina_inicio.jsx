import EstadoApi from '../componentes/estado_api.jsx';

export default function HomePage({ apiStatus }) {
  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Velvet Paper, inicio">
          <span className="brand-mark">V</span>
          <span>Velvet Paper</span>
        </a>
        <span className="topbar-note">Un espacio para tus ideas</span>
      </header>

      <section className="hero">
        <p className="eyebrow">LIBROS · PAPELERÍA · CREATIVIDAD</p>
        <h1>Donde las ideas<br /><em>toman forma.</em></h1>
        <p className="intro">
          Estamos preparando una nueva experiencia para descubrir libros,
          herramientas de escritura y pequeños rituales creativos.
        </p>
        <EstadoApi status={apiStatus} />
      </section>

      <footer>Velvet Paper <span>·</span> La Paz, Bolivia</footer>
    </main>
  );
}
