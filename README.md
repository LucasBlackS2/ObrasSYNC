<p align="center"><img src="assets/images/logo-horizontal.png" alt="ObraSync" width="520"></p>

# ObraSync

App (Expo / React Native) que junta **arquiteto**, **mestre de obras** e **cliente** na mesma obra.

## O que o app faz

- **Arquiteto** entra com email e senha, cria obras e recebe dois códigos de acesso: um para o mestre de obras e outro para o cliente.
- **Mestre de obras** e **cliente** entram só com o nome e o código da obra, sem precisar de conta.
- **Mural da obra**: mensagens, avisos, dúvidas e pedidos de material. Dúvidas e pedidos podem ser marcados como resolvidos.
- **Materiais**: valores por fase, com marcação de comprado e instalado e totais da obra.
- **Cronograma**: 9 etapas em linha do tempo. Arquiteto e mestre marcam, cliente acompanha.
- **Equipe**: cadastro de funcionários.

## Como rodar

1. Suba o back-end (repositório `Back-End`, pasta `cadastro`) na porta 8080.
2. Ajuste o IP do back-end em `src/config.js` (IP do computador na rede Wi-Fi, ou `http://10.0.2.2:8080` no emulador Android).
3. Instale e rode:

```bash
npm install
npx expo start
```

## Estrutura

- `src/app/` – telas (rotas do expo-router)
- `src/ui/` – tema, componentes visuais, API, sessão, mural, materiais, cronograma e painel
- `assets/` – logo e ícones (`assets/logo/*.svg` são os originais)

## Atalho do app (Android, iOS e computador)

- **App nativo:** `npx expo run:android` ou um build do EAS instala o ObraSync com o ícone novo (ícone adaptável no Android).
- **Versão web como atalho:** rode `npx expo start --web` (ou publique com `npx expo export --platform web`) e abra no navegador:
  - **Android (Chrome):** menu ⋮ → *Instalar app* / *Adicionar à tela inicial*.
  - **iPhone (Safari):** botão Compartilhar → *Adicionar à Tela de Início*.
  - **Computador (Chrome/Edge):** ícone de instalar na barra de endereço → *Instalar ObraSync*. Abre em janela própria, com atalhos para o Mural e o Diário.
