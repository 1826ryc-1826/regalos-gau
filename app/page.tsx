
"use client";

import { useState } from "react";
import {
  Gift,
  Wallet,
  ShoppingCart,
  Coins,
  Snowflake,
  TreePine,
} from "lucide-react";

type Producto = {
  nro: number;
  producto: string;
  presupuesto: number;
  precio: number;
  tienda: string;
  estado: string;
  comentarios: string;
};

export default function Home() {
  const [recaudado, setRecaudado] = useState(0);

  const [productos, setProductos] = useState<Producto[]>(
    Array.from({ length: 30 }, (_, i) => ({
      nro: i + 1,
      producto: "",
      presupuesto: 0,
      precio: 0,
      tienda: "",
      estado: "Pendiente",
      comentarios: "",
    }))
  );

  const presupuesto = productos.reduce(
    (total, p) => total + p.presupuesto, 0
  );

  const precioCompra = productos.reduce(
    (total, p) => total + p.precio, 0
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
    }).format(valor);

  function actualizar<K extends keyof Producto>(
    indice: number,
    campo: K,
    valor: Producto[K]
  ) {
    setProductos((anteriores) =>
      anteriores.map((p, i) =>
        i === indice ? { ...p, [campo]: valor } : p
      )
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
            value={recaudado || ""}
            placeholder="0.00"
            onChange={(e) =>
              setRecaudado(
                Math.max(0, Number(e.target.value) || 0)
              )
            }
          />
          <small>Monto disponible recaudado</small>
        </article>

        <article
          className={`indicador ${
            saldo < 0 ? "saldo-negativo" : "saldo-positivo"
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
            style={{ width: `${(comprados / 30) * 100}%` }}
          />
        </div>
      </section>

      <section className="panel-tabla">
        <div className="titulo-tabla">
          <h2>🎁 Registro de productos</h2>
          <p>Administra las compras y sus presupuestos.</p>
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
              {productos.map((p, i) => (
                <tr key={i}>
                  <td>
                    <input
                      className="numero-fila"
                      type="number"
                      min="1"
                      value={p.nro}
                      onChange={(e) =>
                        actualizar(i, "nro", Number(e.target.value))
                      }
                    />
                  </td>

                  <td>
                    <input
                      value={p.producto}
                      placeholder="Nombre del producto"
                      onChange={(e) =>
                        actualizar(i, "producto", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={p.presupuesto || ""}
                      placeholder="0.00"
                      onChange={(e) =>
                        actualizar(
                          i,
                          "presupuesto",
                          Math.max(0, Number(e.target.value) || 0)
                        )
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={p.precio || ""}
                      placeholder="0.00"
                      onChange={(e) =>
                        actualizar(
                          i,
                          "precio",
                          Math.max(0, Number(e.target.value) || 0)
                        )
                      }
                    />
                  </td>

                  <td>
                    <input
                      value={p.tienda}
                      placeholder="Tienda o ubicación"
                      onChange={(e) =>
                        actualizar(i, "tienda", e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <select
                      className={
                        p.estado === "Comprado"
                          ? "estado-comprado"
                          : p.estado === "Cancelado"
                          ? "estado-cancelado"
                          : "estado-pendiente"
                      }
                      value={p.estado}
                      onChange={(e) =>
                        actualizar(i, "estado", e.target.value)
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
                      placeholder="Observaciones"
                      onChange={(e) =>
                        actualizar(i, "comentarios", e.target.value)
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
