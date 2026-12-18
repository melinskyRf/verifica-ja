# VerificaJá

Protótipo de consultas antifraude com pontuação, relatórios e planos de créditos.

## Como explorar

Entre em `/auth` e use um exemplo fictício para conferir o indicador de risco e o relatório. A página `/plans` apresenta os planos.

## Desenvolvimento local

O projeto usa React, TypeScript e TanStack Start e Nitro. Use Node.js 22.13+ e npm. Na raiz do repositório, execute

```sh
npm ci --legacy-peer-deps
cp .env.example .env
```

Preencha o arquivo local conforme o [modelo](.env.example). Mantenha chaves privadas no servidor. Variáveis com prefixo `VITE_` ficam visíveis no navegador.

Inicie com `npm run dev` e abra o endereço indicado pelo terminal.

## Onde alterar

- [Estrutura da aplicação](src/routes/__root.tsx)
- [`src/lib/search.functions.ts`](src/lib/search.functions.ts)
- [Dependências e comandos](package.json)

Os provedores em src/lib/apis/mock.server.ts são simulados. Use dados fictícios. Configure CRYPT_SECRET no servidor, aplique as migrações e habilite Google no Supabase Auth para o login social.

## Validação e publicação

Use `npm run lint` para verificar o código. Gere a versão de produção com `npm run build`. Execute `node .output/server/index.mjs` em um ambiente Node com as variáveis configuradas.
