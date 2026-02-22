/**
 * Project Templates
 * Scaffolding for common project types
 */

import * as path from 'path';
import { writeFile, createDirectory } from './file-ops.js';

export interface TemplateConfig {
  name: string;
  description: string;
  files: { [path: string]: string };
}

/**
 * Available templates
 */
export const templates: { [key: string]: TemplateConfig } = {
  'node-basic': {
    name: 'Node.js Basic',
    description: 'Simple Node.js project with TypeScript',
    files: {
      'package.json': `{
  "name": "{{name}}",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node dist/index.js",
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "devDependencies": {
    "typescript": "^5.0.0"
  }
}`,
      'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true
  },
  "include": ["src"]
}`,
      'src/index.ts': `/**
 * {{name}}
 * Created with Jarvis
 */

console.log('Hello from {{name}}!');
`,
      '.gitignore': `node_modules/
dist/
.env
`,
    },
  },
  'node-cli': {
    name: 'Node.js CLI',
    description: 'Command-line application with Commander.js',
    files: {
      'package.json': `{
  "name": "{{name}}",
  "version": "1.0.0",
  "type": "module",
  "bin": {
    "{{name}}": "./bin/cli.js"
  },
  "scripts": {
    "start": "node bin/cli.js",
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "dependencies": {
    "commander": "^11.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0"
  }
}`,
      'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true
  },
  "include": ["src"]
}`,
      'bin/cli.js': `#!/usr/bin/env node
import('../dist/index.js');
`,
      'src/index.ts': `/**
 * {{name}} CLI
 * Created with Jarvis
 */

import { Command } from 'commander';

const program = new Command();

program
  .name('{{name}}')
  .description('CLI created with Jarvis')
  .version('1.0.0');

program
  .command('hello')
  .description('Say hello')
  .argument('[name]', 'Name to greet', 'World')
  .action((name) => {
    console.log(\`Hello, \${name}!\`);
  });

program.parse();
`,
      '.gitignore': `node_modules/
dist/
.env
`,
    },
  },
  'react-app': {
    name: 'React App',
    description: 'React application with Vite',
    files: {
      'package.json': `{
  "name": "{{name}}",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "typescript": "^5.0.0",
    "vite": "^5.0.0"
  }
}`,
      'vite.config.ts': `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`,
      'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true
  },
  "include": ["src"]
}`,
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}}</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
`,
      'src/main.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,
      'src/App.tsx': `/**
 * {{name}}
 * Created with Jarvis
 */

export default function App() {
  return (
    <div>
      <h1>{{name}}</h1>
      <p>Created with Jarvis</p>
    </div>
  );
}
`,
      '.gitignore': `node_modules/
dist/
.env
`,
    },
  },
};

/**
 * List available templates
 */
export function listTemplates(): { id: string; name: string; description: string }[] {
  return Object.entries(templates).map(([id, config]) => ({
    id,
    name: config.name,
    description: config.description,
  }));
}

/**
 * Create project from template
 */
export async function createProject(
  templateId: string,
  projectName: string,
  targetDir: string
): Promise<void> {
  const template = templates[templateId];
  if (!template) {
    throw new Error(`Template "${templateId}" not found`);
  }

  const projectDir = path.join(targetDir, projectName);
  await createDirectory(projectDir);

  for (const [filePath, content] of Object.entries(template.files)) {
    const processedContent = content.replace(/\{\{name\}\}/g, projectName);
    const fullPath = path.join(projectDir, filePath);
    await writeFile(fullPath, processedContent);
  }
}
