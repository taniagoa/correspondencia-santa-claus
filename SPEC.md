# Especificación del Proyecto: La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a los usuarios escribir y enviar su carta a Santa Claus, recibir una respuesta inmediata en formato de postal navideña y consultar un historial de cartas enviadas recientemente.

Está diseñada como una base limpia, responsiva y lista para producción en **Google Cloud Run**, preparada para evolucionar fácilmente hacia respuestas generadas por inteligencia artificial y almacenamiento persistente.

---

## 2. Stack técnico

- **Framework:** Next.js 15 (App Router, `output: "standalone"`)
- **Lenguaje:** TypeScript (modo estricto)
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Tipografías:** `Fraunces` (títulos), `Plus Jakarta Sans` (cuerpo y formularios) y `Caveat` (texto manuscrito de la postal y firma) vía `next/font/google`
- **Backend / API:** Route Handlers de Next.js (`src/app/api/carta/route.ts`)
- **Contenedorización y despliegue:** Docker multi-etapa (`node:20-alpine`) configurado para Google Cloud Run en el puerto `8080` (`0.0.0.0`)

---

## 3. Funcionalidades

### 3.1 Formulario de envío (Panel superior)
- Ubicado en el panel superior de `src/app/page.tsx`.
- Incluye tres campos obligatorios:
  - **Tu nombre** (máximo 80 caracteres)
  - **Tu ciudad** (máximo 80 caracteres)
  - **Tu carta para Santa** (máximo 500 caracteres, con contador en tiempo real `X / 500`)
- **Chips de sugerencias rápidas:** cuatro frases predefinidas que pueden agregarse al contenido de la carta con un clic, respetando el límite de 500 caracteres.
- **Botón `"Enviar mi carta"`:** deshabilita envíos duplicados y muestra el estado de carga `"Tu carta está en camino..."`.
- **Luces navideñas alrededor del formulario:** guirnaldas de bombillas cálidas (`.christmas-bulb` en rojo, dorado, verde pino y blanco cálido) ubicadas en los bordes superior e inferior del panel con `pointer-events-none` y `aria-hidden="true"` para no afectar la legibilidad. La animación (`@keyframes twinkle-soft`) modifica únicamente `opacity`, muestra menos bombillas en celular (`hidden sm:block`) y respeta `prefers-reduced-motion: reduce`.
- Validación tanto en cliente como en servidor con mensajes de error claros en español.

### 3.2 Postal de Santa (Panel inferior — pestaña `"Postal de Santa"`)
- Al enviarse una carta correctamente, el buzón cambia automáticamente a la pestaña **"Postal de Santa"**.
- Muestra una postal realista con borde perforado tipo sello postal (`.postcard-frame` con franjas navideñas en rojo, verde pino y crema), estampilla perforada del Polo Norte (`.stamp-perforated`), matasellos circular y fecha/hora de envío.
- El mensaje de respuesta de Santa se presenta con tipografía manuscrita (`Caveat` / `font-handwriting`) dirigido al nombre y ciudad del remitente, cerrado con la firma manuscrita **`"Santa Claus, Polo Norte"`**.
- Incluye también una cita con el texto original de la carta enviada.
- Mientras aún no se envía ninguna carta, presenta un estado inicial invitando al usuario a completar el formulario.

### 3.3 Cartas recientes (Panel inferior — pestaña `"Cartas recientes"`)
- Al cargar la aplicación se consulta `GET /api/carta` para mostrar las cartas almacenadas en la memoria del servidor (ordenadas de la más reciente a la más antigua, hasta un máximo de 50 registros).
- Cada elemento muestra el remitente, su ciudad, la fecha de envío, el texto de la carta y un botón **"Ver postal"** para abrir su respuesta en la pestaña `"Postal de Santa"`.

---

## 4. Estructura de archivos

```text
.
├── .dockerignore              # Exclusiones para builds de Docker
├── .gcloudignore              # Exclusiones para despliegues en Google Cloud
├── .gitignore                 # Exclusiones estándar de Next.js y .env*
├── Dockerfile                 # Imagen multi-etapa para Cloud Run (puerto 8080)
├── SPEC.md                    # Documentación y especificación del proyecto
├── next.config.ts             # Configuración de Next.js (output: "standalone")
├── package.json               # Dependencias y scripts (dev, build, start, lint)
├── postcss.config.mjs         # Plugin de PostCSS para Tailwind CSS v4
├── tsconfig.json              # Configuración de TypeScript y alias @/*
├── public/
│   └── favicon.svg            # Ícono navideño del sitio
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts   # Endpoints POST y GET /api/carta
    │   ├── globals.css        # Estilos globales, backdrop y marco de postal
    │   ├── layout.tsx         # Layout raíz, metadatos y fuentes de Google
    │   └── page.tsx           # Interfaz principal (panel superior e inferior)
    └── lib/
        └── santa.ts           # Plantillas de respuesta y almacén en memoria
```

---

## 5. Cómo correr en local

Requisitos previos: **Node.js 20+** y **npm**.

1. Instalar las dependencias del proyecto:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

Para probar la compilación de producción en local:
```bash
npm run build
npm run start
```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa escuchando en `0.0.0.0:8080` y los archivos `.dockerignore` / `.gcloudignore`.

### Despliegue directo desde el código fuente con `gcloud`

1. Asegúrate de tener instalado Google Cloud CLI (`gcloud`) y seleccionado tu proyecto:
   ```bash
   gcloud config set project TU_PROJECT_ID
   ```
2. Despliega el servicio en Cloud Run:
   ```bash
   gcloud run deploy la-correspondencia-de-santa \
     --source . \
     --region us-central1 \
     --platform managed \
     --allow-unauthenticated \
     --port 8080
   ```

### Construcción y prueba local con Docker (opcional)

```bash
docker build -t la-correspondencia-de-santa .
docker run -p 8080:8080 la-correspondencia-de-santa
```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora:** La función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre 4 plantillas cálidas en español que personalizan el nombre, la ciudad, agradecen la carta y mencionan a los elfos, a Rodolfo, al trineo, al Niño Jesús y al regalo para los niños buenos. Se diseñó de forma desacoplada para facilitar su reemplazo futuro.
- **Almacenamiento en memoria del servidor:** Las cartas y sus respuestas se guardan en una lista en memoria dentro de `globalThis` (con un límite de 50 entradas) en `src/lib/santa.ts`. Esto evita requerir una base de datos externa en esta primera etapa, aunque los datos se reinician si el contenedor se detiene o escala a cero en Cloud Run.
- **Disposición vertical en dos paneles:** El formulario ocupa el panel superior y el buzón postal navideño el panel inferior (`src/app/page.tsx`), priorizando la lectura cómoda tanto en escritorio como en dispositivos móviles.
- **Validación estricta en backend y frontend:** Todos los campos (`nombre`, `ciudad`, `carta`) se validan como cadenas no vacías tras `.trim()` y se limita `carta` a 500 caracteres (`MAX_CARTA_LENGTH`).
- **Salida `standalone` para Cloud Run:** Se habilitó `output: "standalone"` para reducir drásticamente el tamaño de la imagen final de Docker.

---

## 8. Pendientes

- **Conectar un modelo de IA para generar las respuestas de Santa:** Reemplazar la implementación basada en plantillas de `generarRespuesta` en `src/lib/santa.ts` por una llamada a un modelo generativo (por ejemplo, Gemini API) que responda de forma personalizada al contenido específico de cada carta.
- **Persistencia permanente de cartas:** Sustituir el almacén en memoria (`globalThis.__santaCartasStore`) por una base de datos persistente (como Cloud Firestore, Cloud SQL/PostgreSQL o Supabase) para conservar las cartas entre reinicios y múltiples instancias de Cloud Run.
- **Pruebas automatizadas y observabilidad:** Añadir pruebas unitarias para `generarRespuesta` y la validación de `/api/carta`, además de logging estructurado para producción.
