# Documentação - n8n Custom Nodes

## Visão Geral

Este repositório contém nodes customizados para n8n, demonstrando como criar, construir e fazer deploy de integrações personalizadas. O foco está no node **CapimExchangeRate** e no processo de deploy usando Docker com o self-hosted-ai-starter-kit.

---

## Estrutura do Projeto

```
n8n-nodes-capim-custom/
├── credentials/                    # Definições de credenciais
│   └── CapimExchangeRateApi.credentials.ts
├── nodes/                         # Implementações dos nodes
│   └── CapimExchangeRate/
│       ├── CapimExchangeRate.node.ts
│       └── capimlogo.svg
├── dist/                          # Arquivos compilados (gerado pelo build)
├── package.json                   # Configuração do pacote
├── tsconfig.json                  # Configuração TypeScript
└── mac_docker_deploy.sh           # Script de deploy para Docker
```

---

## Como Funciona o CapimExchangeRate Node

### Arquivo: `nodes/CapimExchangeRate/CapimExchangeRate.node.ts`

Este node demonstra o estilo **declarativo** do n8n, onde você define as operações e o n8n automaticamente faz as requisições HTTP.

#### Componentes Principais:

1. **Classe do Node**:
   ```typescript
   export class CapimExchangeRate implements INodeType {
     description: INodeTypeDescription = { ... }
   }
   ```
   - Implementa a interface `INodeType`
   - Define a descrição completa do node

2. **Configuração Básica**:
   ```typescript
   displayName: 'Capim Exchange Rate',  // Nome exibido no n8n
   name: 'capimExchangeRate',          // Nome interno (sem espaços)
   icon: 'file:capimlogo.svg',         // Ícone do node
   group: ['input'],                   // Categoria (input, transform, output)
   version: 1,                         // Versão do node
   ```

3. **Credenciais**:
   ```typescript
   credentials: [
     {
       name: 'capimExchangeRateApi',  // Nome da credencial (deve existir em credentials/)
       required: true,
     },
   ],
   ```

4. **Configuração de Requisições**:
   ```typescript
   requestDefaults: {
     baseURL: 'https://v6.exchangerate-api.com/v6',
     headers: {
       Accept: 'application/json',
       Authorization: '=Bearer {{$credentials.apiKey}}',  // Usa a credencial
     },
   },
   ```
   - Define a URL base e headers padrão
   - `{{$credentials.apiKey}}` acessa a credencial configurada

5. **Propriedades (UI do Node)**:
   ```typescript
   properties: [
     {
       displayName: 'Resource',      // Label no UI
       name: 'resource',              // Nome da propriedade
       type: 'options',               // Tipo de campo
       options: [{ name: 'Rate', value: 'rate' }],
       default: 'rate',
     },
     {
       displayName: 'Operation',
       name: 'operation',
       type: 'options',
       options: [
         {
           name: 'Get Exchange Rate',
           value: 'getExchangeRate',
           routing: {                 // A mágica acontece aqui!
             request: {
               method: 'GET',
               url: '=/latest/{{$parameter["currency"]}}',
             },
           },
         },
       ],
     },
     {
       displayName: 'Currency',
       name: 'currency',
       type: 'string',
       default: 'USD',
     },
   ],
   ```

#### Como Funciona o Routing (Declarativo):

O `routing` define como o n8n faz a requisição HTTP:

```typescript
routing: {
  request: {
    method: 'GET',                              // Método HTTP
    url: '=/latest/{{$parameter["currency"]}}', // URL com expressão
  },
}
```

- `=` no início da URL indica que é uma expressão n8n
- `{{$parameter["currency"]}}` pega o valor do campo "currency"
- O n8n automaticamente:
  1. Monta a URL completa: `https://v6.exchangerate-api.com/v6/latest/USD`
  2. Adiciona os headers de `requestDefaults`
  3. Faz a requisição HTTP
  4. Retorna os dados

**Vantagens do estilo declarativo**:
- ✅ Menos código
- ✅ n8n gerencia requisições automaticamente
- ✅ Tratamento de erros automático
- ✅ Ideal para APIs REST

---

## Credenciais

### Arquivo: `credentials/CapimExchangeRateApi.credentials.ts`

Define como o node autentica com a API:

```typescript
export class CapimExchangeRateApi implements ICredentialType {
  name = 'capimExchangeRateApi';  // Deve corresponder ao nome no node
  
  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },  // Campo de senha (oculto)
      default: '',
      required: true,
    },
  ];
  
  // Testa se a credencial funciona
  test: ICredentialTestRequest = {
    request: {
      baseURL: 'https://v6.exchangerate-api.com/v6',
      url: '/latest/EUR',
      method: 'GET',
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}',
      },
    },
  };
}
```

---

## Processo de Build

### 1. Comandos de Build

```bash
# Build uma vez
npm run build

# Build em modo watch (recompila ao salvar)
npm run build:watch

# Desenvolvimento com hot reload
npm run dev
```

### 2. O que o Build Faz

1. Compila TypeScript usando `tsconfig.json`
2. Gera arquivos `.js` e `.d.ts` em `dist/`
3. Mantém a estrutura de pastas
4. Gera source maps para debug

### 3. Registro no package.json

Os nodes e credenciais devem estar registrados:

```json
{
  "n8n": {
    "credentials": [
      "dist/credentials/CapimExchangeRateApi.credentials.js"
    ],
    "nodes": [
      "dist/nodes/CapimExchangeRate/CapimExchangeRate.node.js"
    ]
  }
}
```

---

## Por Que Criamos o mac_docker_deploy.sh?

### O Problema

Quando você roda n8n em Docker (como no self-hosted-ai-starter-kit), os nodes customizados precisam estar **dentro do container**. O processo manual seria:

1. Build do projeto
2. Copiar arquivos para o volume Docker
3. Reiniciar o container n8n
4. Verificar logs

Isso é trabalhoso e propenso a erros.

### A Solução: Script de Deploy Automatizado

## Como Fazer Deploy

### Pré-requisitos

- Docker rodando
- Container n8n ativo (do self-hosted-ai-starter-kit)
- Node.js e pnpm instalados

### Passo a Passo

1. **Certifique-se que o projeto está buildado**:
   ```bash
   npm run build
   ```

2. **Torne o script executável** (primeira vez):
   ```bash
   chmod +x mac_docker_deploy.sh
   ```

3. **Execute o script**:
   ```bash
   ./mac_docker_deploy.sh
   ```

4. **O script irá**:
   - Fazer build automaticamente
   - Copiar arquivos para o volume Docker
   - Reiniciar o container n8n
   - Mostrar logs

5. **Verifique no n8n**:
   - Abra o n8n no navegador
   - Crie um novo workflow
   - Procure por "Capim Exchange Rate" nos nodes

## Criando um Novo Node

### Estrutura Básica

1. **Crie o arquivo do node**:
   ```
   nodes/MeuNode/MeuNode.node.ts
   ```

2. **Implemente a classe**:
   ```typescript
   import type { INodeType, INodeTypeDescription } from 'n8n-workflow';
   import { NodeConnectionTypes } from 'n8n-workflow';

   export class MeuNode implements INodeType {
     description: INodeTypeDescription = {
       displayName: 'Meu Node',
       name: 'meuNode',
       group: ['input'],
       version: 1,
       inputs: [NodeConnectionTypes.Main],
       outputs: [NodeConnectionTypes.Main],
       properties: [
         // Defina suas propriedades aqui
       ],
     };
   }
   ```

3. **Adicione operações com routing**:
   ```typescript
   {
     name: 'Minha Operação',
     value: 'minhaOperacao',
     routing: {
       request: {
         method: 'GET',
         url: '=/api/endpoint',
       },
     },
   }
   ```

4. **Registre no package.json**:
   ```json
   {
     "n8n": {
       "nodes": [
         "dist/nodes/MeuNode/MeuNode.node.js"
       ]
     }
   }
   ```

5. **Build e teste**:
   ```bash
   npm run build
   npm run dev
   ```
