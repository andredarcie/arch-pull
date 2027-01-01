# ArchPull

[Desafio diário](https://andredarcie.github.io/arch-pull/#desafio) · [Arena de arquitetura](https://andredarcie.github.io/arch-pull/#arena)

## Desafio diário

Uma rodada de três perguntas ilustradas por dia no horário de São Paulo. O navegador guarda a seleção, as respostas, os dias ativos e a agenda de revisão. Conceitos errados têm prioridade nas próximas rodadas. Dados locais da edição anterior são preservados.

## Arena de arquitetura

Defenda o sistema por oito ondas. Primeiro toque em um terreno, construa uma API e inicie a onda. Cada requisição recusada por sobrecarga gera [HTTP 503](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.4). A décima recusa encerra a partida. Esse limite é uma regra do jogo. Uma perda de pacote pode ocorrer sem resposta HTTP. Cada atendimento rende uma moeda e cada onda intermediária rende 48. Melhore as torres até o nível três ou venda por 70% do investimento.

|Torre|Comportamento na simulação|
|---|---|
|Banco de dados|Já instalado. Toque no BD para conferir leituras, gravações e acessos ao cache. Aumente de uma para três conexões por 35 e 65 moedas.|
|API|Processa todos os métodos HTTP e JOB. Tarefas longas ocupam a API por mais tempo.|
|Cache|Responde a GETs de A e B dentro do alcance enquanto a cópia está válida.|
|Pedidos|Processa POST, PUT, PATCH e DELETE.|
|Fila|Retém até seis tarefas por nível para os workers.|
|Worker|Drena primeiro as filas e depois aceita tarefas no alcance.|

GET devolve 200 na leitura. POST cria um pedido com 201. JOB representa a submissão de uma tarefa assíncrona aceita com 202. Música e efeitos podem ser silenciados separadamente.

### Escritas no catálogo

A partir da onda 5, a letra no ícone indica o produto. Toque no BD para acompanhar os registros. Os valores enviados são fixos para facilitar a comparação entre operações repetidas.

|Método|Efeito no banco simulado|Resultado|
|---|---|---|
|[PUT](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.4) · 0,76 s|Substitui nome e preço ou cria o produto ausente.|204 ao substituir, 201 ao criar|
|[PATCH](https://www.rfc-editor.org/rfc/rfc5789.html#section-2) · 0,52 s|Altera só o preço de um produto existente.|204 ou 404|
|[DELETE](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.5) · 0,58 s|Remove o produto. Repetir a exclusão mantém o item ausente.|204 ou 404|

Cada escrita concluída com sucesso invalida apenas a chave afetada. A próxima leitura do produto volta ao banco. Uma leitura iniciada antes da mudança não pode restaurar o valor antigo no cache. O jogo responde 404 a GET, POST de pedido, PATCH e DELETE para um produto ausente. A requisição conta como atendida, sem gravação nem perda no limite de 503.

### Três caminhos para o mesmo método GET

|Recurso|Caminho na arena|
|---|---|
|Arquivo estático|A API serve o arquivo local e fica ocupada por 0,14 s, mesmo com o banco cheio.|
|Produto A ou B|Com a torre Cache instalada, uma consulta concluída guarda o produto por 8 s. Um acerto dispensa API e banco. Uma compra confirmada invalida apenas o produto vendido.|
|Saldo|A API consulta o banco em toda leitura para buscar o valor atual.|

Uma leitura ocupa uma conexão por 0,42 s e um POST por 0,68 s. Com o banco ocupado, até dois GETs podem aguardar conexão por ordem de chegada. Se a espera atingir 1 s, o serviço responde 503. Quando não há vaga na espera, a requisição segue pela rota. A torre Fila continua dedicada a JOBs.

Os tempos e limites são escolhas da simulação. O [método GET](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.1) é o mesmo nos três casos. A e B representam URLs distintas na [chave de cache](https://www.rfc-editor.org/rfc/rfc9111.html#section-2). Ao sair, a partida fica salva para retomar em pausa.

## Desenvolvimento

O ponto de entrada atual é o diretório src/play. As telas da edição anterior permanecem no código sem rotas públicas. O projeto usa React, TypeScript, Vite, SVG e Canvas.

- Execute `npm ci` e `npm run dev` para desenvolvimento.
- Execute `npm run check`, `npm run build` e `npm run portable`. A versão independente fica em portable/ArchPull.html.
- Instale o Chromium com `npx playwright install chromium` ou defina ARCHPULL_CHROMIUM para um executável local. Execute `npm run test:e2e` após os dois builds.
- A publicação usa GitHub Pages e o caminho /arch-pull/.

## License

All rights reserved. This project is not open for external contributions or redistribution at this time.
