# PulseKey

App de escritorio para DJs, construida con Electron + React + TypeScript.

## Acceso con usuario y contraseña

Al abrir la app por primera vez se te pide **crear una cuenta local** (usuario + contraseña). La contraseña nunca se guarda en texto plano: se almacena como hash `scrypt` con salt aleatorio, en un archivo separado en el equipo del usuario. En los siguientes inicios se pide iniciar sesión con esas credenciales. Si olvidas la contraseña, la opción "Olvidé mi contraseña" borra la cuenta local para crear una nueva (no hay recuperación remota: todo vive en tu propio equipo).

## Qué hace

1. **Mi biblioteca** — apunta a las carpetas donde ya tienes tu música y PulseKey:
   - Escanea los archivos de audio (mp3, wav, flac, m4a, aac, ogg) y lee su metadata (título, artista, álbum, duración).
   - Detecta **BPM** (autocorrelación sobre la envolvente de energía) y **tonalidad** (vector de croma vía FFT + perfiles de Krumhansl-Schmuckler, con notación Camelot para mixing armónico) directamente en el navegador integrado, sin subir nada a internet.
   - Permite editar tags ID3 y exportar tu selección como playlist `.m3u8` compatible con Serato, rekordbox, Traktor, etc.

2. **Música libre de derechos (CC)** — busca y descarga pistas con licencia Creative Commons desde [Jamendo](https://www.jamendo.com/), respetando siempre lo que el artista autorizó:
   - Solo se pueden descargar pistas que el propio artista marcó como descargables en Jamendo.
   - Cada archivo descargado incluye automáticamente en sus metadatos la licencia y el enlace de origen, para que cumplas con la atribución exigida por Creative Commons.

## Por qué no incluye descarga desde YouTube/Spotify/SoundCloud

Extraer audio de esas plataformas para cualquier canción sin autorización del titular de derechos normalmente viola sus Términos de Servicio y la ley de derechos de autor. Esta app se limita a fuentes legales: tu propia biblioteca y catálogos con licencia Creative Commons/descarga explícitamente habilitada.

## Requisitos

- Node.js 18+
- Una cuenta gratuita en [Jamendo Developer Portal](https://devportal.jamendo.com) para obtener tu `Client ID` (se configura dentro de la app, en Ajustes).

## Desarrollo

```bash
npm install
npm run dev        # levanta la app en modo desarrollo
npm run typecheck  # chequeo de tipos
npm run build      # build de producción (main + preload + renderer)
npm run dist        # empaqueta el instalador con electron-builder
```

## Estructura

```
src/
  main/          # proceso principal de Electron (fs, IPC, Jamendo API)
  preload/       # puente seguro (contextBridge) entre main y renderer
  renderer/      # UI en React
    src/audio/   # detección de BPM y tonalidad (Web Audio API + FFT)
    src/pages/   # Biblioteca, Descargas CC, Ajustes
  shared/        # tipos compartidos entre main y renderer
```
