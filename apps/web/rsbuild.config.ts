import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  html: {
    title: 'Ankkrida - Planning Poker',
    favicon: './public/favicon.ico',
  },
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      '@': './src',
    },
  },
  output: {
    assetPrefix: '/',
  },
});
