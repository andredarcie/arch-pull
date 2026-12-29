# ArchPull

[Desafio diário](https://andredarcie.github.io/arch-pull/#desafio) · [Arena de arquitetura](https://andredarcie.github.io/arch-pull/#arena)

## Desafio diário

Uma rodada de três perguntas ilustradas por dia no horário de São Paulo. O navegador guarda a seleção, as respostas, os dias ativos e a agenda de revisão. Conceitos errados têm prioridade nas próximas rodadas. Dados locais da edição anterior são preservados.

## Arena de arquitetura

Defenda o sistema por oito ondas. Primeiro toque em um terreno, construa uma API e inicie a onda. Cada requisição perdida custa uma das dez vidas. Cada atendimento rende uma moeda e cada onda intermediária rende 48. Melhore as torres até o nível três ou venda por 70% do investimento.

|Torre|Comportamento na simulação|
|---|---|
|API|Processa GET, POST e JOB. Tarefas longas ocupam a API por mais tempo.|
|Cache|Acelera GET após a primeira leitura. Um POST invalida a cópia.|
|Pedidos|Microsserviço dedicado a POST.|
|Fila|Retém até seis tarefas por nível para os workers.|
|Worker|Drena primeiro as filas e depois aceita tarefas no alcance.|

A arena modela um único recurso em cache e filas compartilhadas. O tempo de recarga representa capacidade ocupada. Ao sair, a partida fica salva para retomar em pausa.

## Desenvolvimento

O ponto de entrada atual é o diretório src/play. As telas da edição anterior permanecem no código sem rotas públicas. O projeto usa React, TypeScript, Vite, SVG e Canvas.

- Execute `npm ci` e `npm run dev` para desenvolvimento.
- Execute `npm run check`, `npm run build` e `npm run portable`. A versão independente fica em portable/ArchPull.html.
- Instale o Chromium com `npx playwright install chromium` ou defina ARCHPULL_CHROMIUM para um executável local. Execute `npm run test:e2e` após os dois builds.
- A publicação usa GitHub Pages e o caminho /arch-pull/.

## License

All rights reserved. This project is not open for external contributions or redistribution at this time.
