# Lokas MC · POC

PWA responsiva em React e Vite, com Mantine e Lucide. As telas usam dados fictícios. A conta selecionada identifica uma integrante, cujo cadastro define suas permissões e sua divisão.

## Rodar localmente

Requer Node.js 22.12+ na linha 22 ou Node.js 24+.

```sh
npm ci
npm run dev
```

Para testar a versão de produção com manifesto e service worker:

```sh
npm run build
npm run preview
```

## Publicar na Vercel

Suba o conteúdo desta pasta em um repositório Git e importe-o na Vercel. O arquivo `vercel.json` define o preset Vite, o comando `npm run build` e a saída `dist`. Nenhuma variável de ambiente é necessária.

## Contas fictícias

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Integrante | integrante@lokas.demo | Lokas123! |
| Comando de Divisão | comando@lokas.demo | Lokas123! |

A tela de login oferece atalhos para preencher as credenciais. Use **Sair** para trocar de perfil.

## Fluxos da POC

- **Painel, Cadastro e Emergência:** entre como Integrante, preencha o contato de emergência e salve. Troque para Comando para conferir a contagem, a ficha e o histórico da divisão.
- **Agenda:** como Comando, publique um evento para sua divisão ou para todo o clube. Troque para Integrante e localize o evento pelos filtros.
- **Financeiro:** filtre as cobranças e abra uma mensalidade em aberto para consultar o boleto fictício.
- **Benefícios:** filtre por categoria ou localidade, abra uma oferta e simule o resgate. O cupom fica associado à conta de demonstração.
- **Restaurar demonstração:** volta ao conjunto inicial de dados no navegador.

## Código

- `src/demo.js`: contas, dados iniciais, consultas e persistência local.
- `src/main.jsx`: sessão, navegação, operações de escrita e auditoria.
- `src/screens.jsx`: telas e fluxos da POC.
- `src/ui.jsx`: login, navegação e componentes reutilizados.
- `vite.config.js`: build e configuração da PWA.

As alterações são salvas no armazenamento local do navegador e podem ser vistas pelos perfis autorizados no mesmo navegador. O login e as permissões são simulados no frontend. Use somente dados fictícios. O projeto não usa Supabase, serviços de boleto ou operadores de benefícios.
# lokas-mc
