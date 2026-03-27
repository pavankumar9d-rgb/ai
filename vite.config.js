import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from "path";
import { fileURLToPath } from 'url';
var __dirname = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/api/tts': {
                target: 'https://translate.google.com',
                changeOrigin: true,
                rewrite: function (path) { return path.replace(/^\/api\/tts/, '/translate_tts'); }
            },
            '/hf': {
                target: 'https://api-inference.huggingface.co',
                changeOrigin: true,
                secure: false,
                rewrite: function (path) { return path.replace(/^\/hf/, ''); },
                configure: function (proxy, _options) {
                    proxy.on('error', function (err, _req, _res) {
                        console.log('proxy error', err);
                    });
                }
            }
        }
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
});
