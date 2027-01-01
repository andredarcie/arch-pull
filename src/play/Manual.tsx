import { useEffect, useRef } from "react";
import { BookOpen, X } from "lucide-react";
import { failureLimit, waves, type RequestType, type Resource } from "./engine";
import { drawPacket } from "./paint";
import { config } from "../config";

type Entry = {
  type: RequestType;
  resource?: Resource;
  title: string;
  text: string;
};
const reads: Entry[] = [
  {
    type: "GET",
    resource: "file",
    title: "Arquivo",
    text: "A API entrega o arquivo local sem ocupar o banco.",
  },
  {
    type: "GET",
    resource: "A",
    title: "Produto A ou B",
    text: `A API consulta o banco. O Cache pode servir o mesmo produto por ${config.reads.ttl} s.`,
  },
  {
    type: "GET",
    resource: "balance",
    title: "Saldo",
    text: "A API sempre consulta o banco para ler o valor atual.",
  },
];
const writes: Entry[] = [
  {
    type: "POST",
    title: "Criar pedido",
    text: "Registra a compra no banco (201).",
  },
  {
    type: "PUT",
    resource: "A",
    title: "Substituir",
    text: "Troca nome e preço (204). Se o produto sumiu, recria o registro (201).",
  },
  {
    type: "PATCH",
    resource: "B",
    title: "Editar preço",
    text: "Muda só o preço do produto e mantém o nome (204).",
  },
  {
    type: "DELETE",
    resource: "A",
    title: "Apagar",
    text: "Remove o produto do banco (204). Um novo GET desse item recebe 404.",
  },
];
const job: Entry = {
  type: "JOB",
  title: "Tarefa em segundo plano",
  text: "A Fila aceita a tarefa (202) e o Worker a executa. Sem Worker, a API pode assumir a tarefa.",
};

function Example({ entry }: { entry: Entry }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 72, 72);
    drawPacket(
      c,
      36,
      entry.type === "JOB" ? 35 : 42,
      entry.type,
      entry.resource,
    );
  }, [entry]);
  return (
    <li>
      <canvas width="144" height="144" ref={ref} aria-hidden="true" />
      <div>
        <strong>
          {entry.type} · {entry.title}
        </strong>
        <p>{entry.text}</p>
      </div>
    </li>
  );
}

export function Manual({
  onOpen,
  onClose,
}: {
  onOpen: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="manual-button"
        aria-haspopup="dialog"
        onClick={() => {
          onOpen();
          dialog.current?.showModal();
          dialog.current?.scrollTo(0, 0);
        }}
      >
        <BookOpen aria-hidden="true" />
        Manual do jogo
      </button>
      <dialog
        className="manual"
        ref={dialog}
        aria-labelledby="manual-title"
        onClose={onClose}
      >
        <div className="manual-bar">
          <BookOpen />
          <h2 id="manual-title">Manual do jogo</h2>
          <button
            aria-label="Fechar manual"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="manual-body">
          <p>
            Toque em <b>+</b>, construa uma API e sobreviva a {waves.length}{" "}
            ondas. Use as moedas para evoluir as torres e ampliar o banco.
          </p>
          <h3>Leituras</h3>
          <ul>
            {reads.map((entry) => (
              <Example key={entry.title} entry={entry} />
            ))}
          </ul>
          <h3>Gravações</h3>
          <p>
            API e Pedidos gravam no banco. Cada gravação confirmada invalida só
            o cache do produto afetado.
          </p>
          <ul>
            {writes.map((entry) => (
              <Example key={entry.title} entry={entry} />
            ))}
          </ul>
          <h3>Tarefas</h3>
          <ul>
            <Example entry={job} />
          </ul>
          <h3>Limite de erros</h3>
          <p>
            <b>404</b> indica um produto ausente. Só as recusas por sobrecarga (
            <b>503</b>) contam para o limite de {failureLimit}.
          </p>
        </div>
      </dialog>
    </>
  );
}
