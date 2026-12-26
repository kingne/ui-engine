/// <reference types="vite/client" />

declare module 'virtual:ui-docs' {
  export const examples: Record<string, import('react').ComponentType>;
  export const props: Record<string, import('./ApiTable').ApiProp[]>;
}
