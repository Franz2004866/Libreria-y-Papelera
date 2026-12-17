import { Link } from "react-router-dom";

export function PrivacyPage() {
  return (
    <div className="card card-velvet p-4">
      <h1>Política de privacidad</h1>
      <p className="text-muted">Velvet Paper — Librería y papelería virtual</p>
      <p>
        Recopilamos únicamente los datos necesarios para gestionar tu cuenta, procesar entregas,
        validar pagos y enviarte notificaciones transaccionales sobre tus pedidos.
      </p>
      <p>
        Las contraseñas se almacenan cifradas con hash seguro, las sesiones usan cookies HttpOnly y
        no compartimos tus datos con terceros con fines publicitarios.
      </p>
      <Link to="/registro" className="btn btn-outline-velvet align-self-start">
        Volver al registro
      </Link>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="card card-velvet p-4">
      <h1>Términos de venta</h1>
      <p className="text-muted">Velvet Paper — Condiciones comerciales</p>
      <p>
        Todos los precios están expresados en bolivianos (Bs). El costo de envío se calcula y
        muestra de forma transparente antes de confirmar el pedido.
      </p>
      <p>
        Puedes cancelar un pedido mientras permanezca en estado Pendiente o Confirmado, restituyendo
        automáticamente el inventario disponible.
      </p>
      <Link to="/registro" className="btn btn-outline-velvet align-self-start">
        Volver al registro
      </Link>
    </div>
  );
}
