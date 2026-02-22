/**
 * Create Command
 * Create projects from templates
 */

import { listTemplates, createProject } from '../../core/tasks/index.js';
import { colors, successMessage, errorMessage } from '../ui/colors.js';

/**
 * List available templates
 */
export function showTemplates(): void {
  console.log(colors.primary('\n📦 Templates disponíveis:\n'));

  const templates = listTemplates();
  for (const t of templates) {
    console.log(`  ${colors.accent(t.id.padEnd(15))} ${t.name}`);
    console.log(`  ${' '.repeat(15)} ${colors.muted(t.description)}\n`);
  }

  console.log(colors.muted('Uso: jarvis create <template> <nome>'));
  console.log(colors.muted('Exemplo: jarvis create node-basic meu-projeto\n'));
}

/**
 * Create a new project from template
 */
export async function createFromTemplate(
  templateId: string,
  projectName: string
): Promise<void> {
  console.log(colors.primary(`\n🚀 Criando projeto "${projectName}"...\n`));

  try {
    await createProject(templateId, projectName, process.cwd());
    console.log(successMessage(`Projeto criado em ./${projectName}/`));
    console.log(colors.muted('\nPróximos passos:'));
    console.log(colors.muted(`  cd ${projectName}`));
    console.log(colors.muted('  npm install'));
    console.log(colors.muted('  npm run dev\n'));
  } catch (error) {
    console.log(
      errorMessage(error instanceof Error ? error.message : 'Erro ao criar projeto')
    );
  }
}
