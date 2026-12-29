import {
  ShoppingBag,
  MessageCircle,
  Ticket,
  Radio,
  Link2,
  Truck,
} from "lucide-react";

export interface Step {
  skill: string;
  prompt: string;
  options: string[];
  correct: number;
  why: string;
}

const step = (
  skill: string,
  prompt: string,
  options: string[],
  correct: number,
  why: string,
): Step => ({ skill, prompt, options, correct, why });

export const cases = [
  {
    id: "pedidos",
    title: "Checkout sem duplicatas",
    icon: ShoppingBag,
    level: "Intermediário",
    brief:
      "Um pedido foi salvo, mas a conexão caiu antes da confirmação. O cliente tenta de novo. Como evitar uma cobrança dupla?",
    theme: "Apache Kafka",
    steps: [
      step(
        "Idempotência",
        "O mesmo cliente pode comprar a mesma cesta duas vezes. Como distinguir uma nova compra de uma tentativa repetida?",
        [
          "Comparar os itens comprados no último minuto",
          "Gerar uma chave no cliente por intenção de compra e reutilizá-la nas tentativas",
          "Atribuir um ID aleatório a cada requisição no servidor",
        ],
        1,
        "A chave representa uma intenção. Combine-a com o identificador da conta. O conteúdo sozinho confundiria duas compras legítimas.",
      ),
      step(
        "Concorrência",
        "Duas cópias chegam a réplicas diferentes no mesmo instante. Qual é a garantia decisiva?",
        [
          "Impor unicidade de conta e chave no banco, gravando o pedido na mesma transação",
          "Consultar o banco antes de inserir em cada réplica",
          "Manter um conjunto local de chaves recentes no servidor",
        ],
        0,
        "Duas consultas podem ver ausência ao mesmo tempo. A restrição única arbitra a disputa. A tentativa perdedora pode consultar o resultado persistido.",
      ),
      step(
        "Contratos",
        "A mesma chave volta com outro valor total. Como a API deve reagir?",
        [
          "Retornar o recibo anterior sem verificar o valor",
          "Sobrescrever o pedido com o novo total",
          "Comparar o conteúdo normalizado e sinalizar conflito",
        ],
        2,
        "Guarde a representação dos campos relevantes. Só devolva a resposta anterior para uma repetição equivalente.",
      ),
      step(
        "Confiabilidade",
        "O provedor de pagamento aceitou a cobrança, mas houve timeout. Como retomar?",
        [
          "Criar outra cobrança com uma chave nova",
          "Consultar o estado no provedor e reutilizar a chave original nas retentativas suportadas",
          "Marcar a compra como cancelada assim que o prazo expirar",
        ],
        1,
        "Timeout deixa o resultado incerto. Persista a operação pendente, reconcilie o estado e respeite a janela de idempotência do provedor.",
      ),
    ],
  },
  {
    id: "links",
    title: "Encurtador de links",
    icon: Link2,
    level: "Essencial",
    theme: "Single Responsibility Principle",
    brief:
      "Você recebe 50 mil redirecionamentos por segundo. Links podem expirar e o destino pode mudar em até um minuto.",
    steps: [
      step(
        "Persistência",
        "Como localizar um destino pelo código curto?",
        [
          "Indexar a URL de destino",
          "Ordenar por data de criação",
          "Usar o código curto como chave única indexada",
        ],
        2,
        "A leitura é por código. A unicidade também permite detectar colisões e gerar outro código.",
      ),
      step(
        "Cache",
        "Um único link viral domina as leituras. Qual política respeita a janela de atualização?",
        [
          "Cache com TTL de até um minuto, limitado também pela expiração do link",
          "Cache permanente no navegador",
          "Recarregar todos os links na memória a cada leitura",
        ],
        0,
        "Limite a vida da entrada ao menor prazo entre tolerância a mudanças e tempo restante. Invalide na alteração para reduzir a defasagem.",
      ),
      step(
        "Contratos",
        "O destino é editável. Como responder ao navegador?",
        [
          "301 com validade de um ano",
          "302 com política explícita de cache curto",
          "200 com o destino em JSON",
        ],
        1,
        "Um redirecionamento temporário evita fixar o destino. Um 200 exige que o cliente implemente o redirecionamento.",
      ),
      step(
        "Observabilidade",
        "A equipe quer tendências aproximadas de cliques sem bloquear a resposta. O que separar?",
        [
          "A consulta do destino para depois da resposta",
          "O controle de validade para um lote diário",
          "A agregação de eventos de acesso em um consumidor assíncrono",
        ],
        2,
        "O caminho crítico resolve e valida o destino. Na coleta assíncrona, monitore perda, atraso e possíveis duplicatas.",
      ),
    ],
  },
  {
    id: "chat",
    title: "Chat em tempo real",
    icon: MessageCircle,
    level: "Intermediário",
    theme: "Apache Kafka",
    brief:
      "Uma conversa precisa manter a ordem das mensagens mesmo quando usuários trocam de dispositivo e ficam offline.",
    steps: [
      step(
        "Particionamento",
        "Qual chave mantém a conversa no mesmo fluxo ordenado de um log particionado?",
        ["ID da conversa", "ID do remetente", "UUID aleatório da mensagem"],
        0,
        "Mensagens de participantes diferentes devem compartilhar a partição. Conversas muito ativas podem exigir tratamento próprio.",
      ),
      step(
        "Persistência",
        "Quando confirmar ao autor que a mensagem foi salva mesmo se o gateway cair?",
        [
          "Na abertura do WebSocket",
          "Após gravar no log durável com a política de replicação exigida",
          "Quando a mensagem entrar no buffer de memória",
        ],
        1,
        "A conexão não garante durabilidade. Separe a confirmação de gravação da confirmação de leitura pelo destinatário.",
      ),
      step(
        "Confiabilidade",
        "Um celular perdeu a conexão por uma hora. Como recuperar a lacuna?",
        [
          "Ler só a última mensagem",
          "Comparar o relógio local com o do servidor",
          "Buscar mensagens após o último cursor confirmado da conversa",
        ],
        2,
        "Um cursor sequencial do servidor evita depender de relógios divergentes. Paginar permite retomar lacunas grandes.",
      ),
      step(
        "Idempotência",
        "A recuperação por cursor pode se sobrepor ao fluxo ao vivo. Como tratar duplicatas?",
        [
          "Mesclar pelo identificador estável da mensagem",
          "Descartar textos idênticos",
          "Ignorar eventos vindos do mesmo usuário",
        ],
        0,
        "O texto pode se repetir legitimamente. IDs estáveis preservam mensagens distintas e simplificam a reconciliação.",
      ),
    ],
  },
  {
    id: "ingressos",
    title: "Venda de ingressos",
    icon: Ticket,
    level: "Avançado",
    theme: "Test Doubles",
    brief:
      "Cem mil fãs disputam cinco mil lugares. Cada pessoa tem cinco minutos para pagar a reserva.",
    steps: [
      step(
        "Capacidade",
        "Como impedir que o pico derrube o serviço de reservas?",
        [
          "Aumentar o timeout de todos os clientes",
          "Admitir sessões por uma fila com vazão limitada à capacidade medida",
          "Disparar tentativas paralelas para a mesma vaga",
        ],
        1,
        "Uma fila controla a admissão. Monitore tempo de espera e rejeite novas entradas quando a fila atingir o limite.",
      ),
      step(
        "Concorrência",
        "Como conceder o último lugar a um único comprador?",
        [
          "Ler a disponibilidade em réplica e depois escrever",
          "Confiar no botão desabilitado no navegador",
          "Fazer uma atualização condicional atômica do assento disponível e verificar as linhas alteradas",
        ],
        2,
        "O próprio armazenamento decide o vencedor. Uma leitura anterior isolada pode ficar obsoleta antes da escrita.",
      ),
      step(
        "Contratos",
        "O pagamento chega depois que a reserva expirou e outro fã ocupou o lugar. O que fazer?",
        [
          "Conferir versão e titular da reserva e compensar o pagamento tardio",
          "Restaurar a primeira reserva sem conferir o estado atual",
          "Emitir os dois bilhetes com horários diferentes",
        ],
        0,
        "A confirmação precisa referenciar a reserva válida. Um pagamento tardio exige conciliação e compensação rastreável.",
      ),
      step(
        "Observabilidade",
        "Qual teste detecta violação da regra de exclusividade?",
        [
          "Medir a média de latência da página",
          "Disputar o mesmo assento em paralelo e verificar que só existe um bilhete válido",
          "Verificar se o catálogo responde 200",
        ],
        1,
        "O teste exercita a disputa real e verifica a invariante final, inclusive após reprocessar eventos.",
      ),
    ],
  },
  {
    id: "video",
    title: "Streaming de vídeo",
    icon: Radio,
    level: "Avançado",
    theme: "Dependency Inversion Principle",
    brief:
      "Criadores enviam arquivos de vários gigabytes. O público assiste pelo celular em redes instáveis.",
    steps: [
      step(
        "Capacidade",
        "Como impedir que uploads longos ocupem os servidores da API?",
        [
          "Converter os vídeos em base64",
          "Armazenar o arquivo inteiro na sessão",
          "Autorizar upload multipartes direto no armazenamento de objetos",
        ],
        2,
        "A API controla o acesso e o estado. O cliente pode retomar partes sem retransmitir o arquivo inteiro.",
      ),
      step(
        "Confiabilidade",
        "Converter um vídeo demora oito minutos. Como tratar uma falha do conversor?",
        [
          "Reexecutar um trabalho idempotente por vídeo e perfil em fila durável",
          "Exigir que o usuário envie o arquivo novamente",
          "Manter a requisição HTTP aberta e guardar o estado na memória",
        ],
        0,
        "A fila absorve picos. Identificar a saída por vídeo, versão e perfil permite repetir o trabalho sem publicar duas cópias.",
      ),
      step(
        "Cache",
        "Como distribuir os segmentos populares globalmente?",
        [
          "Recarregar todos a partir do servidor de origem",
          "Servir segmentos versionados por CDN e atualizar o manifesto separadamente",
          "Enviar o arquivo original a cada celular",
        ],
        1,
        "Segmentos imutáveis permitem cache longo. O manifesto precisa apontar apenas para versões já disponíveis.",
      ),
      step(
        "Observabilidade",
        "Como verificar a experiência em redes instáveis?",
        [
          "Contar uploads concluídos",
          "Medir só a CPU dos conversores",
          "Medir tempo até o primeiro quadro e proporção de tempo em rebuffering por rede",
        ],
        2,
        "Métricas do player capturam o que o usuário percebe. Segmentar por conexão ajuda a identificar regressões ocultas na média.",
      ),
    ],
  },
  {
    id: "entregas",
    title: "Rastreamento de entregas",
    icon: Truck,
    level: "Intermediário",
    theme: "Apache Kafka",
    brief:
      "Uma frota de 30 mil entregadores envia a localização a cada três segundos. O mapa mostra a última posição conhecida.",
    steps: [
      step(
        "Capacidade",
        "Qual a taxa média de entrada antes de retentativas?",
        [
          "10 mil eventos por segundo",
          "90 mil eventos por segundo",
          "30 mil eventos por segundo",
        ],
        0,
        "Divida 30 mil dispositivos pelo intervalo de três segundos. Planeje margem para reconexões simultâneas.",
      ),
      step(
        "Particionamento",
        "Como distribuir o processamento mantendo o fluxo de cada entregador junto?",
        [
          "Por cidade apenas",
          "Por identificador do entregador",
          "Por minuto de chegada",
        ],
        1,
        "Uma chave de alta cardinalidade distribui o volume sem dividir os eventos de um mesmo entregador entre consumidores.",
      ),
      step(
        "Concorrência",
        "Um evento atrasado chega após uma posição mais recente. Como evitar que o mapa volte no tempo?",
        [
          "Sobrescrever sempre pela ordem de chegada",
          "Ignorar todas as mensagens após uma desconexão",
          "Atualizar somente se a sequência da sessão ativa avançou",
        ],
        2,
        "Compare a versão de forma atômica. Ao trocar de sessão, garanta uma nova geração para invalidar mensagens antigas.",
      ),
      step(
        "Persistência",
        "O mapa consulta a última posição. Auditorias consultam o histórico por período. Como otimizar as duas leituras?",
        [
          "Manter uma projeção da última posição e um histórico particionado por tempo",
          "Percorrer o histórico inteiro a cada atualização do mapa",
          "Sobrescrever o histórico com a última posição",
        ],
        0,
        "A projeção reduz o custo de leitura. O histórico precisa de retenção definida e acesso restrito. Monitore o atraso da projeção.",
      ),
    ],
  },
];
export type Scenario = (typeof cases)[number];
