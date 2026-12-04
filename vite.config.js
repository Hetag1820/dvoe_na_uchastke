import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes the build work from any folder or hosting (GitHub Pages included)
export default defineConfig({
  plugins: [react()],
  base: '/dvoe_na_uchastke/',
});
