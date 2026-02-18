/**
 * Test Ollama Provider
 * Run: npx ts-node src/test-ollama.ts
 */

import { providerRegistry, getBestProvider } from './core/ai/index.js';
import { getSystemPrompt } from './core/prompts/system.js';

async function main() {
  console.log('🤖 Jarvis AI Engine Test\n');

  // Check Ollama availability
  console.log('📡 Checking Ollama...');
  const ollama = providerRegistry.get('ollama');

  if (!ollama) {
    console.error('❌ Ollama provider not registered');
    process.exit(1);
  }

  const health = await ollama.healthCheck();
  console.log(`   Status: ${health.healthy ? '✅ Online' : '❌ Offline'}`);
  console.log(`   Latency: ${health.latencyMs}ms`);

  if (!health.healthy) {
    console.error('\n❌ Ollama is not running!');
    console.log('   Start Ollama with: ollama serve');
    console.log('   Then pull a model: ollama pull llama3.2');
    process.exit(1);
  }

  // List models
  console.log('\n📋 Available models:');
  const models = await ollama.listModels();
  models.forEach((m) => console.log(`   - ${m}`));

  // Test chat
  console.log('\n💬 Testing chat...');
  const response = await ollama.chat(
    [{ role: 'user', content: 'Olá! Diga "Jarvis online" em uma frase curta.' }],
    { systemPrompt: getSystemPrompt() }
  );

  console.log(`   Response: ${response.content}`);
  console.log(`   Tokens: ${response.tokensUsed.total}`);
  console.log(`   Latency: ${response.latencyMs}ms`);

  // Test streaming
  console.log('\n🌊 Testing streaming...');
  process.stdout.write('   ');
  for await (const chunk of ollama.chatStream(
    [{ role: 'user', content: 'Conte até 5 em português, um número por linha.' }],
    { systemPrompt: getSystemPrompt() }
  )) {
    process.stdout.write(chunk.content);
  }
  console.log('\n');

  console.log('✅ All tests passed!');
}

main().catch(console.error);
