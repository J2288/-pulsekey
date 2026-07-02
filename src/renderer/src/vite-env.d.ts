/// <reference types="vite/client" />

import type { PulseKeyApi } from '../../preload/index'

declare global {
  interface Window {
    pulsekey: PulseKeyApi
  }
}
