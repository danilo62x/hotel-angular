# Hotel / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de hotel em Angular 19 + Tailwind: site de reservas (acomodações, disponibilidade, reservar) e PMS com dashboard (ocupação, ADR, RevPAR), reservas, mapa de quartos por status, check-in/check-out, hóspedes e tarifas/disponibilidade. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Mapa de quartos por status (livre/ocupado/limpeza)
- Reservas, check-in/check-out e hóspedes
- Tarifas e disponibilidade por data
- Dashboard: ocupação, ADR, RevPAR e receita
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Acomodações: Quartos e reserva
- Mapa de quartos: Status por andar
- Reservas: Check-in/out e hóspedes
- Dashboard: Ocupação, ADR, RevPAR

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `recepcao@hotel.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, hotel, layout, ui
├── core/  data, guards, lib, services
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/hotel-react
- Vue 3: https://github.com/danilo62x/hotel-vue3
- Laravel 11: https://github.com/danilo62x/hotel-laravel
- HTML estático: https://github.com/danilo62x/hotel-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
