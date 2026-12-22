# Os Doces da Pati

[![CI](https://github.com/eovitu/doces-da-pati/actions/workflows/ci.yml/badge.svg)](https://github.com/eovitu/doces-da-pati/actions/workflows/ci.yml)

Loja online de uma doceria da zona sul de São Paulo, feita para uma cliente real.
O cliente escolhe os doces, monta o carrinho e envia o pedido pelo WhatsApp.
A dona da loja atualiza os produtos em uma área administrativa.

**No ar:** <https://doces-da-pati.vercel.app>

**Stack:** Next.js, React, TypeScript, Firebase (Firestore, Auth e Storage) e Vercel.

![Página inicial da loja Os Doces da Pati](public/compartilhamento-pati-v3.jpg)

## O que o site faz

- Mostra o cardápio com fotos, preços e destaques.
- Guarda o carrinho no navegador e monta a mensagem do pedido para o WhatsApp.
- Permite criar, editar, ordenar e desativar produtos em `/admin`, além de mudar os dados da loja e da entrega.
- Publica sitemap, metadados e o cardápio em dados estruturados, para o Google entender os produtos.

## Decisões técnicas

- **Pedido pelo WhatsApp.** A loja já vendia assim. O site organiza o pedido, e a conversa e o pagamento continuam lá.
- **Acesso controlado no banco.** As regras do Firestore liberam a leitura da vitrine e só aceitam escrita de contas administradoras. Elas têm testes no emulador.
- **Custo zero de infraestrutura.** O projeto usa os planos gratuitos do Firebase e da Vercel.

## Como executar

Use Node.js 24.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Para rodar sem Firebase, mude `NEXT_PUBLIC_USA_FIREBASE` para `false` no `.env.local`.
O site usa então os produtos de `src/data/produtos-seed.ts`, e o login do `/admin` não funciona.
Com `true`, preencha também as variáveis `NEXT_PUBLIC_FIREBASE_*`.

O site abre em <http://localhost:3000>.

## Testes

```bash
npm run verify       # testes unitários, lint, build e tipos
npm run test:rules   # regras do Firestore no emulador (exige Java 21)
```

O CI roda os dois em cada pull request. O `test:rules` não acessa o banco real.
Os scripts de seed escrevem no Firestore configurado, então não os use como teste.

## Estrutura

```text
src/app/          páginas, incluindo /admin, /privacidade e /termos
src/components/   vitrine, carrinho e telas administrativas
src/lib/          Firebase, produtos, carrinho, pedido, SEO e testes
src/data/         catálogo usado sem Firebase
firestore.rules   regras de acesso ao banco
storage.rules     regras de acesso às fotos
```

A configuração do Firebase e da Vercel está em [`docs/SETUP.md`](docs/SETUP.md).

## Autor

Victor Hugo Araujo: [LinkedIn](https://www.linkedin.com/in/eovitu) · [Portfólio](https://eovitu.com.br)
