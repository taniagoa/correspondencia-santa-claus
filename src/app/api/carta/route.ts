import { FieldValue } from "@google-cloud/firestore";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getFirestore } from "@/lib/firestore";
import {
  guardarCarta,
  MAX_CARTA_LENGTH,
  obtenerCartasRecientes,
} from "@/lib/santa";

export const dynamic = "force-dynamic";

const MODEL = "gemini-3.8-flash";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-kkjay5";
const LOCATION = "global";

const SANTA_SYSTEM_PROMPT = `Eres Santa Claus escribiendo desde el Polo Norte en español.

Tono y estilo:
- rima free style, pensado para leerse en una postal navideña divertida.
- Sé conciso y evita rodeos; no prometas regalos específicos de forma literal.

Contenido obligatorio (en forma compacta):
- Dirígete al remitente por su nombre y menciona su ciudad con una breve observación sobre su clima en diciembre.
- Agradece su carta y responde brevemente a lo que escribió.
- Menciona de paso a los elfos, a Rodolfo o al trineo.
- Menciona con cariño al Niño Jesús y recuérdale portarse bien para recibir su regalo.

Formato:
- Escribe MÁXIMO DOS SOLO PÁRRAFOS breve (alrededor de 80 a 110 palabras).
- Cierra con una despedida corta en la misma línea o justo al final (por ejemplo: "Con todo mi cariño,"), sin incluir la firma "Santa Claus, Polo Norte" porque ya aparece impresa en la postal.`;

const MAX_SHORT_FIELD_LENGTH = 100;

const ai = new GoogleGenAI({
  vertexai: true,
  project: PROJECT_ID,
  location: LOCATION,
});

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas }, { status: 200 });
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud no es un JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Debes enviar tu nombre, ciudad y carta." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === "string" ? raw.nombre.trim() : "";
  const ciudad = typeof raw.ciudad === "string" ? raw.ciudad.trim() : "";
  const carta = typeof raw.carta === "string" ? raw.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      {
        error:
          "Por favor completa todos los campos: Tu nombre, Tu ciudad y Tu carta para Santa.",
      },
      { status: 400 }
    );
  }

  if (nombre.length > MAX_SHORT_FIELD_LENGTH) {
    return NextResponse.json(
      {
        error: `El nombre no puede superar los ${MAX_SHORT_FIELD_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (ciudad.length > MAX_SHORT_FIELD_LENGTH) {
    return NextResponse.json(
      {
        error: `La ciudad no puede superar los ${MAX_SHORT_FIELD_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Remitente: ${nombre}\nCiudad: ${ciudad}\nCarta:\n${carta}`,
      config: {
        systemInstruction: SANTA_SYSTEM_PROMPT,
        temperature: 0.7,
        maxOutputTokens: 2048,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    console.info("Gemini response metadata:", {
      finishReason: response.candidates?.[0]?.finishReason,
      usageMetadata: response.usageMetadata,
    });

    const respuesta = response.text?.trim();

    if (!respuesta) {
      return NextResponse.json(
        {
          error:
            "Santa no pudo terminar su postal en este momento. Inténtalo de nuevo.",
        },
        { status: 502 }
      );
    }

    try {
      const db = getFirestore();
      await db.collection("cartas").add({
        nombre: nombre.slice(0, 80),
        ciudad: ciudad.slice(0, 80),
        carta: carta.slice(0, 500),
        respuesta,
        createdAt: FieldValue.serverTimestamp(),
      });
    } catch (dbError) {
      console.error("No se pudo guardar la carta en Firestore:", dbError);
    }

    const registro = guardarCarta({ nombre, ciudad, carta }, respuesta);

    return NextResponse.json(
      { respuesta: registro.respuesta, carta: registro },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error al generar respuesta con Vertex AI:", err);
    return NextResponse.json(
      {
        error:
          "Ocurrió un problema al conectar con el taller de Santa en Vertex AI.",
      },
      { status: 500 }
    );
  }
}
