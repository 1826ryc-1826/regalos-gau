
"use client";

import { useState } from "react";
import {
  Gift,
  Wallet,
  ShoppingCart,
  Coins,
  Snowflake,
  TreePine,
  LockKeyhole,
  LogOut,
  Save,
  RefreshCw,
} from "lucide-react";

type Producto = {
  id: number;
  nro: number;
  producto: string;
  presupuesto: number;
  precio: number;
  tienda: string;
  estado: string;
  comentarios: string;
};

export default function Home() {
  const [pin, setPin] = useState("");
  const [autenticado, setAutenticado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [recaudado, setRecaudado] = useState(0);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [modificados, setModificados] = useState<number[]>([]);
  const [recaudadoModificado, setRecaudadoModificado] =
    useState(false);

  const pendiente =
    modificados.length > 0 || recaudadoModificado;

  const ocupado = cargando || guardando;

  const presupuesto = productos.reduce(
    (total, p) => total + Number(p.presupuesto), 0
  );

  const precioCompra = productos.reduce(
    (total, p) => total + Number(p.precio), 0
  );

  const saldo = recaudado - precioCompra;

  const comprados = productos.filter(
    (p) => p.estado === "Comprado"
  ).length;

  const moneda = (valor: number) =>
    new Intl.NumberFormat("es-BO", {
      style: "currency",
      currency: "BOB",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(valor);

  async function consultar() {
    setCargando(true);
    setError("");
    setMensaje("");

    try {
      const respuesta = await fetch("/api/regalos", {
        method: "GET",
        headers: {
          "x-regalos-pin": pin,
        },
        cache: "no-store",
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error || "No se pudo cargar la información"
        );
      }

      setProductos(
        datos.productos.map((p: Producto) => ({
          ...p,
          presupuesto: Number(p.presupuesto),
          precio: Number(p.precio),
        }))
      );

      setRecaudado(Number(datos.recaudado));
      setModificados([]);
      setRecaudadoModificado(false);
      setAutenticado(true);

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Error de conexión"
      );
    } finally {
      setCargando(false);
    }
  }

  function actualizar<K extends keyof Producto>(
    id: number,
    campo: K,
    valor: Producto[K]
  ) {
    setProductos((anteriores) =>
      anteriores.map((p) =>
        p.id === id ? { ...p, [campo]: valor } : p
      )
    );

    setModificados((anteriores) =>
      anteriores.includes(id)
        ? anteriores
        : [...anteriores, id]
    );

    setMensaje("");
    setError("");
  }

  async function enviar(datos: object) {
    const respuesta = await fetch("/api/regalos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-regalos-pin": pin,
      },
      body: JSON.stringify(datos),
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        resultado.error || "No se pudo guardar"
      );
    }
  }

  async function guardar() {
    if (ocupado || !pendiente) return;

    setGuardando(true);
    setMensaje("");
    setError("");

    try {
      for (const id of modificados) {
        const producto = productos.find(
          (p) => p.id === id
        );

        if (producto) {
          await enviar({
            tipo: "producto",
            producto,
          });

          setModificados((anteriores) =>
            anteriores.filter((n) => n !== id)
          );
        }
      }

      if (recaudadoModificado) {
        await enviar({
          tipo: "recaudado",
          recaudado,
        });

        setRecaudadoModificado(false);
      }

      setMensaje(
        "Todos los cambios se guardaron correctamente."
      );

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Error al guardar los datos"
      );
    } finally {
      setGuardando(false);
    }
  }

  function recargar() {
    if (
      pendiente &&
      !window.confirm(
        "Tienes cambios sin guardar. ¿Deseas descartarlos?"
      )
    ) {
      return;
    }

    consultar();
  }

  function cerrarSesion() {
    if (
      pendiente &&
      !window.confirm(
        "Tienes cambios sin guardar. ¿Deseas salir?"
      )
    ) {
      return;
    }

    setAutenticado(false);
    setPin("");
    setProductos([]);
    setRecaudado(0);
    setModificados([]);
    setRecaudadoModificado(false);
    setMensaje("");
    setError("");
  }

  if (!autenticado) {
    return (
      <main className="login-fondo">
        <section className="login-card">
          <div className="login-icono">
            <Gift size={52} />
          </div>

          <h1>Regalos GAU</h1>
          <p>🎄 Navidad 2026 🎄</p>

          <div className="login-separador" />

          <h2>Bienvenido</h2>

          <p>
            Ingresa el código de acceso para administrar
            las compras de fin de año.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cargando && pin) consultar();
            }}
          >
            <label htmlFor="pin">
              Código de acceso
            </label>

            <input
              id="pin"
              type="password"
              value={pin}
              placeholder="Ingresa tu código"
              autoComplete="current-password"
              required
              disabled={cargando}
              onChange={(e) => setPin(e.target.value)}
            />

            {error && (
              <div className="mensaje-error">
                {error}
              </div>
            )}

            <button
              className="boton-principal"
              type="submit"
              disabled={cargando || !pin}
            >
              <LockKeyhole size={18} />

              {cargando
                ? "Ingresando..."
                : "Ingresar"}
            </button>
          </form>

          <small>
            Gestión de compras de fin de año GAU
          </small>
        </section>
      </main>
    );
  }

  return (
    <main className="contenedor">
      <header className="cabecera">
        <div className="marca">
          <Gift size={38} />

          <div>
            <h1>Regalos GAU</h1>
            <p>Control de compras de fin de año 2026</p>
          </div>
        </div>

        <div className="decoracion">
          <Snowflake size={28} />
          <TreePine size={48} />
          <Snowflake size={20} />
        </div>
      </header>

      <section className="indicadores">
        <article className="indicador">
          <Wallet size={24} />
          <span>Presupuesto</span>
          <strong>{moneda(presupuesto)}</strong>
          <small>Total presupuestado</small>
        </article>

        <article className="indicador">
          <ShoppingCart size={24} />
          <span>Precio compra</span>
          <strong>{moneda(precioCompra)}</strong>
          <small>Total de compras realizadas</small>
        </article>

        <article className="indicador">
          <Coins size={24} />
          <span>Recaudado (Bs)</span>

          <input
            className="recaudado"
            aria-label="Monto recaudado"
            type="number"
            min="0"
            step="0.01"
            disabled={ocupado}
            value={recaudado || ""}
            placeholder="0.00"
            onChange={(e) => {
              setRecaudado(
                Math.max(0, Number(e.target.value) || 0)
              );
              setRecaudadoModificado(true);
              setMensaje("");
              setError("");
            }}
          />

          <small>Monto disponible recaudado</small>
        </article>

        <article
          className={`indicador ${
            saldo < 0
              ? "saldo-negativo"
              : "saldo-positivo"
          }`}
        >
          <Gift size={24} />
          <span>Saldo disponible</span>
          <strong>{moneda(saldo)}</strong>

          <small>
            {saldo < 0
              ? "Compras superiores a lo recaudado"
              : "Dinero restante para compras"}
          </small>
        </article>
      </section>

      <section className="progreso">
        <div className="progreso-texto">
          <strong>Avance de compras</strong>
          <span>{comprados} de 30 productos</span>
        </div>

        <div className="barra">
          <div
            className="barra-avance"
            style={{
              width: `${(comprados / 30) * 100}%`,
            }}
          />
        </div>
      </section>

      <section className="acciones">
        <button
          className="boton-principal"
          onClick={guardar}
          disabled={ocupado || !pendiente}
        >
          <Save size={18} />
          {guardando
            ? "Guardando..."
            : "Guardar cambios"}
        </button>

        <button
          className="boton-secundario"
          onClick={recargar}
          disabled={ocupado}
        >
          <RefreshCw size={18} />
          {cargando ? "Actualizando..." : "Actualizar"}
        </button>

        <button
          className="boton-salir"
          onClick={cerrarSesion}
          disabled={ocupado}
        >
          <LogOut size={18} />
          Salir
        </button>

        {pendiente && (
          <span className="cambios-pendientes">
            Cambios sin guardar
          </span>
        )}
      </section>

      {mensaje && (
        <div className="mensaje-exito" role="status">
          ✓ {mensaje}
        </div>
      )}

      {error && (
        <div className="mensaje-error" role="alert">
          {error}
        </div>
      )}

      <section className="panel-tabla">
        <div className="titulo-tabla">
          <h2>🎁 Registro de productos</h2>
          <p>
            Administra las compras y sus presupuestos.
          </p>
        </div>

        <div className="tabla-scroll">
          <table>
            <thead>
              <tr>
                <th>Nro.</th>
                <th>Producto</th>
                <th>Presupuesto (Bs)</th>
                <th>Precio compra (Bs)</th>
                <th>Tienda / Ubicación</th>
                <th>Estado</th>
                <th>Comentarios</th>
              </tr>
            </thead>

            <tbody>
              {productos.map((p) => (
                <tr
                  key={p.id}
                  className={
                    modificados.includes(p.id)
                      ? "fila-modificada"
                      : ""
                  }
                >
                  <td>
                    <input
                      className="numero-fila"
                      type="number"
                      min="1"
                      disabled={ocupado}
                      value={p.nro}
                      onChange={(e) =>
                        actualizar(
                          p.id,
                          "nro",
                          Number(e.target.value)
                        )
                      }
                    />
                  </td>

                  <td>
                    <input
                      value={p.producto}
                      disabled={ocupado}
                      placeholder="Nombre del producto"
                      onChange={(e) =>
                        actualizar(
                          p.id,
                          "producto",
                          e.target.value
                        )
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      disabled={ocupado}
                      value={p.presupuesto || ""}
                      placeholder="0.00"
                      onChange={(e) =>
                        actualizar(
                          p.id,
                          "presupuesto",
                          Math.max(
                            0,
                            Number(e.target.value) || 0
                          )
                        )
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      disabled={ocupado}
                      value={p.precio || ""}
                      placeholder="0.00"
                      onChange={(e) =>
                        actualizar(
                          p.id,
                          "precio",
                          Math.max(
                            0,
                            Number(e.target.value) || 0
                          )
                        )
                      }
                    />
                  </td>

                  <td>
                    <input
                      value={p.tienda}
                      disabled={ocupado}
                      placeholder="Tienda o ubicación"
                      onChange={(e) =>
                        actualizar(
                          p.id,
                          "tienda",
                          e.target.value
                        )
                      }
                    />
                  </td>

                  <td>
                    <select
                      disabled={ocupado}
                      className={
                        p.estado === "Comprado"
                          ? "estado-comprado"
                          : p.estado === "Cancelado"
                          ? "estado-cancelado"
                          : "estado-pendiente"
                      }
                      value={p.estado}
                      onChange={(e) =>
                        actualizar(
                          p.id,
                          "estado",
                          e.target.value
                        )
                      }
                    >
                      <option>Pendiente</option>
                      <option>Comprado</option>
                      <option>Cancelado</option>
                    </select>
                  </td>

                  <td>
                    <input
                      value={p.comentarios}
                      disabled={ocupado}
                      placeholder="Observaciones"
                      onChange={(e) =>
                        actualizar(
                          p.id,
                          "comentarios",
                          e.target.value
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <td colSpan={2}>TOTAL GENERAL</td>
                <td>{moneda(presupuesto)}</td>
                <td>{moneda(precioCompra)}</td>
                <td colSpan={3}></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <footer>
        🎄 Regalos GAU 2026 · Felices fiestas 🎄
      </footer>
    </main>
  );
}
