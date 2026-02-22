# Revisão de Arquitetura - Jarvis

**Revisor:** @architect (Aria)
**Data:** 2026-02-17
**Status:** Draft

---

## Estrutura Atual

```
jarvis/
├── src/
│   ├── core/
│   │   ├── ai/           # ✓ Bem estruturado
│   │   │   ├── providers/
│   │   │   │   ├── ollama.ts
│   │   │   │   └── groq.ts
│   │   │   ├── types.ts
│   │   │   └── provider-factory.ts
│   │   └── prompts/
│   │       └── system.ts
│   ├── cli/
│   │   ├── commands/
│   │   ├── ui/
│   │   └── config.ts
│   └── index.ts
├── docs/
│   ├── prd/
│   └── stories/epics/
└── bin/
```

---

## Avaliação

| Aspecto | Nota | Comentário |
|---------|------|------------|
| Separação de responsabilidades | 7/10 | Boa divisão core/cli |
| Extensibilidade | 8/10 | Provider pattern ok |
| Simplicidade | 5/10 | Over-engineered para MVP |
| Testabilidade | 4/10 | Sem testes ainda |
| Configuração | 6/10 | Funcional mas básico |

---

## Problemas Identificados

### P1: Over-engineering para MVP
- Muitas abstrações para um projeto inicial
- Provider factory complexo demais
- Deveria começar com 1 provider só

### P2: Sem testes
- Nenhum teste unitário
- Nenhum teste de integração

### P3: Falta estrutura de erros
- Erros genéricos
- Sem tipos de erro específicos

### P4: Config hardcoded
- Modelos fixos no código
- Deveria ser configurável

---

## Recomendações

### Para MVP (simplificar):
1. Remover provider factory complexo
2. Usar apenas Groq ou Ollama (não ambos)
3. Focar em funcionar, não em arquitetura perfeita

### Para Produção (futuro):
1. Adicionar testes
2. Implementar logging estruturado
3. Separar apps/ de src/
4. Adicionar error boundaries

---

## Decisão Arquitetural

**Recomendação:** Simplificar para MVP, testar, depois expandir.

O código atual funciona mas é complexo demais para a fase inicial.
