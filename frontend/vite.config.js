import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

// Function to parse the root app.properties
function loadProperties(filepath) {
  const props = {};
  if (fs.existsSync(filepath)) {
    const raw = fs.readFileSync(filepath, 'utf-8');
    raw.split('\n').forEach(line => {
      line = line.trim();
      if (line && !line.startsWith('#') && line.includes('=')) {
        const [key, ...rest] = line.split('=');
        props[key.trim()] = rest.join('=').trim();
      }
    });
  }
  return props;
}

const configPath = path.resolve(__dirname, '..', 'app.properties');
const configProps = loadProperties(configPath);

export default defineConfig({
  plugins: [react()],
  server: {
    port: parseInt(configProps.FRONTEND_PORT) || 5173,
    host: true
  },
  define: {
    // Expose configuration to the browser code
    '__APP_API_BASE__': JSON.stringify(configProps.VITE_API_BASE_URL || 'http://localhost:8001/api'),
    '__APP_PARENT_PIN__': JSON.stringify(configProps.PARENT_PIN || '12345678')
  }
})
