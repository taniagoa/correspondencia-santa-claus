"use client";

import { FormEvent, useEffect, useState } from "react";

interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  creadaEn: string;
}

type PestanaBuzon = "postal" | "recientes";

const MAX_CARTA_LENGTH = 500;

interface LuzNavidena {
  colorClass: string;
  delay: string;
  soloEscritorio?: boolean;
}

const LUCES_FORMULARIO: LuzNavidena[] = [
  { colorClass: "bg-[#d62828] shadow-[0_0_8px_rgba(214,40,40,0.55)]", delay: "0s" },
  { colorClass: "bg-[#e9c46a] shadow-[0_0_8px_rgba(233,196,106,0.6)]", delay: "0.7s" },
  { colorClass: "bg-[#2d6a4f] shadow-[0_0_8px_rgba(45,106,79,0.55)]", delay: "1.4s", soloEscritorio: true },
  { colorClass: "bg-[#fff3b0] shadow-[0_0_8px_rgba(255,243,176,0.7)]", delay: "0.4s" },
  { colorClass: "bg-[#d62828] shadow-[0_0_8px_rgba(214,40,40,0.55)]", delay: "1.1s", soloEscritorio: true },
  { colorClass: "bg-[#e9c46a] shadow-[0_0_8px_rgba(233,196,106,0.6)]", delay: "1.8s" },
  { colorClass: "bg-[#2d6a4f] shadow-[0_0_8px_rgba(45,106,79,0.55)]", delay: "0.2s" },
  { colorClass: "bg-[#fff3b0] shadow-[0_0_8px_rgba(255,243,176,0.7)]", delay: "0.9s", soloEscritorio: true },
  { colorClass: "bg-[#d62828] shadow-[0_0_8px_rgba(214,40,40,0.55)]", delay: "1.6s" },
  { colorClass: "bg-[#e9c46a] shadow-[0_0_8px_rgba(233,196,106,0.6)]", delay: "0.5s", soloEscritorio: true },
  { colorClass: "bg-[#2d6a4f] shadow-[0_0_8px_rgba(45,106,79,0.55)]", delay: "1.2s" },
  { colorClass: "bg-[#fff3b0] shadow-[0_0_8px_rgba(255,243,176,0.7)]", delay: "1.9s", soloEscritorio: true },
  { colorClass: "bg-[#d62828] shadow-[0_0_8px_rgba(214,40,40,0.55)]", delay: "0.3s" },
  { colorClass: "bg-[#e9c46a] shadow-[0_0_8px_rgba(233,196,106,0.6)]", delay: "1.0s" },
];

const SUGERENCIAS_RAPIDAS = [
  "Este año me esforcé mucho en casa y quiero desearte una feliz Navidad junto a los elfos y Rodolfo.",
  "Me gustaría pedir un regalo especial para compartir con mi familia en Nochebuena.",
  "Gracias por la magia de cada diciembre. Prometo portarme muy bien y ayudar a quienes me rodean.",
  "¿Cómo está Rodolfo? Aquí ya dejamos galletas y leche listas para cuando pase el trineo.",
];

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  useEffect(() => {
    let activo = true;

    async function cargarCartas() {
      try {
        const res = await fetch("/api/carta", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaRegistro[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Silencioso al iniciar; el usuario aún puede enviar su carta.
      } finally {
        if (activo) {
          setCargandoRecientes(false);
        }
      }
    }

    cargarCartas();
    return () => {
      activo = false;
    };
  }, []);

  function aplicarSugerencia(sugerencia: string) {
    setError(null);
    setCarta((prev) => {
      const base = prev.trim();
      if (!base) {
        return sugerencia.slice(0, MAX_CARTA_LENGTH);
      }
      const combinada = `${base} ${sugerencia}`;
      return combinada.slice(0, MAX_CARTA_LENGTH);
    });
  }

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta antes de enviarla."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(
        `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`
      );
      return;
    }

    setEnviando(true);

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaRegistro;
        error?: string;
      };

      const respuestaTexto = data.respuesta ?? data.carta?.respuesta;

      if (!res.ok || !respuestaTexto) {
        setError(
          data.error || "No pudimos enviar tu carta. Inténtalo de nuevo."
        );
        return;
      }

      const registroPostal: CartaRegistro = data.carta ?? {
        id: crypto.randomUUID(),
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta: respuestaTexto,
        creadaEn: new Date().toISOString(),
      };

      setPostalActual(registroPostal);
      setCartasRecientes((prev) => [
        registroPostal,
        ...prev.filter((item) => item.id !== registroPostal.id),
      ]);
      setPestanaActiva("postal");
      setCarta("");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Inténtalo nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="festive-backdrop min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        {/* Encabezado */}
        <header className="text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#d4a373]/60 bg-white/85 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#7f1d1d] uppercase shadow-xs">
            <span aria-hidden="true">✉️</span>
            Servicio Postal del Polo Norte
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#2a1e17] sm:text-5xl">
            La Correspondencia de Santa
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#5a4638] sm:text-lg">
            Escribe tus deseos navideños, envíalos al Polo Norte y recibe una
            postal llena de magia directamente en nuestro buzón.
          </p>
        </header>

        {/* Panel superior: Formulario con luces navideñas alrededor */}
        <section
          aria-labelledby="titulo-formulario"
          className="relative rounded-3xl border-2 border-[#1b4332]/25 bg-white/95 p-6 shadow-md sm:p-8"
        >
          {/* Guirnalda superior de luces navideñas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 right-6 left-6 flex items-center justify-between"
          >
            {LUCES_FORMULARIO.map((luz, idx) => (
              <span
                key={`top-${idx}`}
                style={{ animationDelay: luz.delay }}
                className={`christmas-bulb h-3 w-3 rounded-full ring-2 ring-[#1b4332]/30 ${luz.colorClass} ${
                  luz.soloEscritorio ? "hidden sm:block" : "block"
                }`}
              />
            ))}
          </div>

          {/* Guirnalda inferior de luces navideñas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-6 -bottom-2 left-6 flex items-center justify-between"
          >
            {LUCES_FORMULARIO.map((luz, idx) => (
              <span
                key={`bottom-${idx}`}
                style={{ animationDelay: luz.delay }}
                className={`christmas-bulb h-3 w-3 rounded-full ring-2 ring-[#1b4332]/30 ${luz.colorClass} ${
                  luz.soloEscritorio ? "hidden sm:block" : "block"
                }`}
              />
            ))}
          </div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#efe3d2] pb-4">
            <div>
              <h2
                id="titulo-formulario"
                className="font-display text-2xl font-bold text-[#9b2226]"
              >
                Escribe tu carta
              </h2>
              <p className="mt-1 text-sm text-[#5a4638]">
                Cuéntale a Santa quién eres y qué deseas para esta Navidad.
              </p>
            </div>
            <span className="rounded-xl bg-[#f4eadb] px-3 py-1.5 text-xs font-semibold text-[#1b4332]">
              🎄 Correo Exprés
            </span>
          </div>

          <form onSubmit={manejarEnvio} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-[#2a1e17]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  maxLength={80}
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía Martínez"
                  className="w-full rounded-xl border border-[#d8c5ae] bg-[#fdfaf5] px-4 py-2.5 text-base text-[#2a1e17] placeholder:text-[#9c8776] focus:border-[#9b2226] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9b2226]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-semibold text-[#2a1e17]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  maxLength={80}
                  required
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Bogotá"
                  className="w-full rounded-xl border border-[#d8c5ae] bg-[#fdfaf5] px-4 py-2.5 text-base text-[#2a1e17] placeholder:text-[#9c8776] focus:border-[#9b2226] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9b2226]/20"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="carta"
                  className="block text-sm font-semibold text-[#2a1e17]"
                >
                  Tu carta para Santa
                </label>
                <span
                  className={`text-xs font-medium ${
                    carta.length >= MAX_CARTA_LENGTH
                      ? "text-[#9b2226]"
                      : "text-[#6c5848]"
                  }`}
                >
                  {carta.length} / {MAX_CARTA_LENGTH}
                </span>
              </div>

              <textarea
                id="carta"
                name="carta"
                rows={4}
                maxLength={MAX_CARTA_LENGTH}
                required
                value={carta}
                onChange={(e) => setCarta(e.target.value)}
                placeholder="Querido Santa, este año..."
                className="w-full resize-y rounded-xl border border-[#d8c5ae] bg-[#fdfaf5] px-4 py-3 text-base leading-relaxed text-[#2a1e17] placeholder:text-[#9c8776] focus:border-[#9b2226] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9b2226]/20"
              />

              {/* Chips de sugerencias rápidas */}
              <div className="mt-3">
                <p className="mb-2 text-xs font-semibold tracking-wide text-[#6c5848] uppercase">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => aplicarSugerencia(sugerencia)}
                      className="rounded-full border border-[#d4a373]/70 bg-[#fbf4e9] px-3 py-1.5 text-left text-xs font-medium text-[#4a3628] transition hover:border-[#9b2226] hover:bg-[#f6e6d3] hover:text-[#7f1d1d] focus:outline-none focus:ring-2 focus:ring-[#9b2226]/30"
                    >
                      + {sugerencia.slice(0, 52)}...
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#9b2226]/30 bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#9b2226]"
              >
                {error}
              </div>
            )}

            <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#6c5848]">
                Santa y los elfos responden cada carta con una postal especial.
              </p>

              <button
                type="submit"
                disabled={enviando}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#9b2226] px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#7f1d1d] focus:outline-none focus:ring-2 focus:ring-[#9b2226] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-75"
              >
                {enviando ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                    />
                    <span>Tu carta está en camino...</span>
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">🛷</span>
                    <span>Enviar mi carta</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Panel inferior: Buzón postal navideño */}
        <section
          aria-labelledby="titulo-buzon"
          className="rounded-3xl border border-[#e5d5c0] bg-white/95 p-6 shadow-md sm:p-8"
        >
          <div className="mb-6 flex flex-col gap-4 border-b border-[#efe3d2] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="titulo-buzon"
                className="font-display text-2xl font-bold text-[#1b4332]"
              >
                Buzón Postal Navideño
              </h2>
              <p className="mt-1 text-sm text-[#5a4638]">
                Revisa la postal que Santa envió para ti o explora las cartas
                recientes.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Secciones del buzón postal"
              className="inline-flex rounded-xl bg-[#f3eadc] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={pestanaActiva === "postal"}
                onClick={() => setPestanaActiva("postal")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  pestanaActiva === "postal"
                    ? "bg-white text-[#9b2226] shadow-xs"
                    : "text-[#5a4638] hover:text-[#2a1e17]"
                }`}
              >
                Postal de Santa
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pestanaActiva === "recientes"}
                onClick={() => setPestanaActiva("recientes")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  pestanaActiva === "recientes"
                    ? "bg-white text-[#1b4332] shadow-xs"
                    : "text-[#5a4638] hover:text-[#2a1e17]"
                }`}
              >
                <span>Cartas recientes</span>
                <span className="rounded-full bg-[#e6d7c3] px-2 py-0.5 text-xs font-bold text-[#2a1e17]">
                  {cartasRecientes.length}
                </span>
              </button>
            </div>
          </div>

          {pestanaActiva === "postal" ? (
            enviando ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d4a373] bg-[#fdfaf5] px-6 py-14 text-center">
                <div className="mb-3 text-4xl" aria-hidden="true">
                  🦌
                </div>
                <p className="font-display text-xl font-semibold text-[#9b2226]">
                  Tu carta está en camino...
                </p>
                <p className="mt-2 max-w-md text-sm text-[#5a4638]">
                  Nuestro correo navideño está cruzando las nubes rumbo al
                  taller de Santa en el Polo Norte.
                </p>
              </div>
            ) : postalActual ? (
              <article className="postcard-frame shadow-md">
                <div className="relative overflow-hidden rounded-lg border border-[#e3d2bc] bg-[#fffcf7] p-6 sm:p-8">
                  <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#eadbc8] pb-5">
                    <div>
                      <p className="text-xs font-bold tracking-[0.2em] text-[#9b2226] uppercase">
                        Correo Aéreo · Polo Norte
                      </p>
                      <h3 className="font-display mt-1.5 text-xl font-bold text-[#2a1e17] sm:text-2xl">
                        Para {postalActual.nombre} en {postalActual.ciudad}
                      </h3>
                      <p className="mt-1 text-xs text-[#6c5848]">
                        Matasellos: {formatearFecha(postalActual.creadaEn)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        aria-hidden="true"
                        className="hidden h-16 w-16 -rotate-12 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#6c5848]/45 text-center text-[9px] font-bold tracking-wider text-[#6c5848]/70 uppercase sm:flex"
                      >
                        <span>Polo</span>
                        <span>Norte</span>
                        <span>★</span>
                      </div>

                      <div className="stamp-perforated shadow-xs">
                        <div className="flex flex-col items-center bg-[#fdf4f0] px-3.5 py-2 text-center">
                          <span className="text-2xl" aria-hidden="true">
                            🎅
                          </span>
                          <span className="mt-0.5 text-[10px] font-bold tracking-wider text-[#9b2226] uppercase">
                            Polo Norte
                          </span>
                          <span className="text-[9px] font-semibold text-[#1b4332]">
                            25 DIC
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="font-handwriting whitespace-pre-line text-2xl leading-relaxed text-[#2a1e17] sm:text-[26px]">
                    {postalActual.respuesta}
                  </div>

                  <p className="font-handwriting mt-4 text-3xl font-bold text-[#9b2226] sm:text-4xl">
                    Santa Claus, Polo Norte
                  </p>

                  <div className="mt-7 rounded-xl border border-[#eadbc8] bg-[#faf3e8] p-4">
                    <p className="text-xs font-semibold tracking-wide text-[#6c5848] uppercase">
                      Tu carta enviada
                    </p>
                    <p className="mt-1.5 text-sm italic leading-relaxed text-[#4a3628]">
                      &ldquo;{postalActual.carta}&rdquo;
                    </p>
                  </div>
                </div>
              </article>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8c5ae] bg-[#fdfaf5] px-6 py-14 text-center">
                <div className="mb-3 text-4xl" aria-hidden="true">
                  📮
                </div>
                <h3 className="font-display text-xl font-semibold text-[#2a1e17]">
                  Aún no hay una postal abierta
                </h3>
                <p className="mt-2 max-w-md text-sm text-[#5a4638]">
                  Completa el formulario de arriba y presiona{" "}
                  <strong>&ldquo;Enviar mi carta&rdquo;</strong> para recibir la
                  respuesta de Santa en formato de postal.
                </p>
              </div>
            )
          ) : cargandoRecientes ? (
            <div className="py-12 text-center text-sm text-[#5a4638]">
              Revisando el buzón de cartas recientes...
            </div>
          ) : cartasRecientes.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8c5ae] bg-[#fdfaf5] px-6 py-14 text-center">
              <div className="mb-3 text-4xl" aria-hidden="true">
                ❄️
              </div>
              <h3 className="font-display text-xl font-semibold text-[#2a1e17]">
                El buzón todavía está esperando la primera carta
              </h3>
              <p className="mt-2 max-w-md text-sm text-[#5a4638]">
                Sé la primera persona en escribirle a Santa hoy.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {cartasRecientes.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-[#eadbc8] bg-[#fdfaf5] p-5 transition hover:border-[#d4a373]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#2a1e17]">
                        {item.nombre}{" "}
                        <span className="font-normal text-[#6c5848]">
                          desde {item.ciudad}
                        </span>
                      </p>
                      <p className="text-xs text-[#6c5848]">
                        {formatearFecha(item.creadaEn)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPostalActual(item);
                        setPestanaActiva("postal");
                      }}
                      className="rounded-lg border border-[#1b4332]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#1b4332] transition hover:bg-[#1b4332] hover:text-white"
                    >
                      Ver postal
                    </button>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#4a3628]">
                    {item.carta}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
