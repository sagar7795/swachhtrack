import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Using relative base './' so the app works on any GitHub Pages repo URL
export default defineConfig({
  plugins: [react()],
  base: './',
});
