// Builds the 3D invitation-video scene (video.html) — rendered to MP4 by scripts/render-video.mjs.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], base: './', build: { outDir: 'video-build', rollupOptions: { input: 'video.html' } } });
