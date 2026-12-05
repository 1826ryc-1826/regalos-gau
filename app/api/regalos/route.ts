
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function conectar() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Configuración de Supabase incompleta");
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function autorizado(request: NextRequest) {
  const pin = process.env.REGALOS_PIN;
  const recibido = request.headers.get("x-regalos-pin");

  if (!pin || !recibido) return false;

  const a = Buffer.from(pin);
  const b = Buffer.from(recibido);

  return a.length === b.length && timingSafeEqual(a, b);
}

function responder(datos: unknown, status = 200) {
  return NextResponse.json(datos, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function montoValido(valor: unknown): valor is number {
  return (
    typeof valor === "number" &&
    Number.isFinite(valor) &&
    valor >= 0 &&
    valor <= 9999999999.99
  );
}

export async function GET(request: NextRequest) {
  if (!autorizado(request)) {
    return responder(
      { error: "Código de acceso incorrecto" },
      401
    );
  }

  try {
    const supabase = conectar();

    const [productos, configuracion] = await Promise.all([
      supabase
        .from("regalos_productos")
        .select("*")
        .order("id", { ascending: true }),

      supabase
        .from("regalos_configuracion")
        .select("recaudado")
        .eq("id", 1)
        .single(),
    ]);

    if (productos.error || configuracion.error) {
      throw new Error("Error al consultar los datos");
    }

    return responder({
      productos: productos.data,
      recaudado: Number(configuracion.data.recaudado),
    });

  } catch (error) {
    console.error("Error de consulta:", error);

    return responder(
      { error: "No se pudo cargar la información" },
      500
    );
  }
}

export async function POST(request: NextRequest) {
  if (!autorizado(request)) {
    return responder(
      { error: "Código de acceso incorrecto" },
      401
    );
  }

  try {
    const body = await request.json();
    const supabase = conectar();

    // Actualizar un producto

    if (body.tipo === "producto") {
      const p = body.producto;

      if (
        !p ||
        !Number.isInteger(p.id) ||
        p.id < 1 ||
        p.id > 30 ||
        !Number.isInteger(p.nro) ||
        p.nro < 1 ||
        p.nro > 2147483647 ||
        !montoValido(p.presupuesto) ||
        !montoValido(p.precio) ||
        typeof p.producto !== "string" ||
        typeof p.tienda !== "string" ||
        typeof p.comentarios !== "string" ||
        !["Pendiente", "Comprado", "Cancelado"].includes(
          p.estado
        )
      ) {
        return responder(
          { error: "Datos del producto incorrectos" },
          400
        );
      }

      const { error } = await supabase
        .from("regalos_productos")
        .update({
          nro: p.nro,
          producto: p.producto,
          presupuesto: p.presupuesto,
          precio: p.precio,
          tienda: p.tienda,
          estado: p.estado,
          comentarios: p.comentarios,
          actualizado_en: new Date().toISOString(),
        })
        .eq("id", p.id);

      if (error) throw error;

      return responder({ ok: true });
    }

    // Actualizar el monto recaudado

    if (body.tipo === "recaudado") {
      if (!montoValido(body.recaudado)) {
        return responder(
          { error: "Monto recaudado incorrecto" },
          400
        );
      }

      const { error } = await supabase
        .from("regalos_configuracion")
        .update({
          recaudado: body.recaudado,
          actualizado_en: new Date().toISOString(),
        })
        .eq("id", 1);

      if (error) throw error;

      return responder({ ok: true });
    }

    return responder(
      { error: "Operación no válida" },
      400
    );

  } catch (error) {
    console.error("Error al guardar:", error);

    return responder(
      { error: "No se pudo guardar la información" },
      500
    );
  }
}
