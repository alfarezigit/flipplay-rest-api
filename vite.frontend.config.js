import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
    base: command === 'build' ? '/flipplay/' : './',
    publicDir: false,
    build: {
        outDir: 'public/flipplay',
        rollupOptions: {
            input: [
                'index.html',
                'login.html',
                'register.html',
                'creator-studio.html',
            ],
        },
    },
}));
