import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 3000,
        host: true,
    },
    build: {
        outDir: 'build',
        // names-callback.html: the hidden sign-in of src/auth/foreignNames.js
        rolldownOptions: {input: ['index.html', 'names-callback.html']},
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './tests/setup.js',
        include: ['tests/**/*.test.jsx', 'src/**/*.test.jsx'],
    },
});
