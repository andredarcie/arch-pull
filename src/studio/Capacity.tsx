import { Calculator, RotateCcw, Plus } from "lucide-react";
import { useStored } from "./storage";
import { config } from "../config";

const labels = [
  "Eventos por dia",
  "Fator de pico",
  "Tamanho por evento (KB)",
  "Retenção (dias)",
  "Cópias totais",
];
const fmt = new Intl.NumberFormat("pt-BR", { maximumSignificantDigits: 6 });
export function Capacity({
  id,
  append,
}: {
  id: string;
  append?: (text: string) => void;
}) {
  const [inputs, set] = useStored("capacity-" + id, config.capacity);
  const [events, peak, kb, days, copies] = inputs.map(Number);
  const valid =
    inputs.every(
      (v, i) =>
        Number.isFinite(Number(v)) &&
        Number(v) > 0 &&
        Number(v) <= 1e12 &&
        (![0, 4].includes(i) || Number.isInteger(Number(v))),
    ) && peak >= 1;
  const rate = events / 86400;
  const storage = (events * kb * days * copies) / 1e6;
  const rows = [
    ["Média", fmt.format(rate) + " eventos/s"],
    ["Pico", fmt.format(rate * peak) + " eventos/s"],
    ["Entrada no pico", fmt.format((rate * peak * kb * 8) / 1000) + " Mbit/s"],
    ["Armazenamento", fmt.format(storage) + " GB"],
  ];
  const summary = [...labels.map((name, i) => [name, inputs[i]]), ...rows]
    .map(([name, v]) => name + " = " + v)
    .join("\n");
  return (
    <details className="ap-panel ap-calc">
      <summary>
        <Calculator size={19} /> Estimar capacidade
      </summary>
      <p>Altere as hipóteses de carga. Os valores iniciais são exemplos.</p>
      <div className="ap-params">
        {labels.map((name, i) => (
          <label key={name}>
            {name}
            <input
              type="number"
              min={i === 2 || i === 3 ? 0 : 1}
              step={[0, 4].includes(i) ? 1 : "any"}
              value={inputs[i]}
              onChange={(e) =>
                set(inputs.map((v, j) => (i === j ? e.target.value : v)))
              }
            />
          </label>
        ))}
      </div>
      {valid ? (
        <>
          <dl aria-live="polite">
            {rows.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>
            Média = eventos diários ÷ 86.400. Multiplique pelo fator de pico
            para dimensionar a entrada. O volume armazenado usa a média, a
            retenção e todas as cópias, incluindo a original. Unidades decimais,
            sem índices ou compressão.
          </p>
        </>
      ) : (
        <p role="alert">
          Informe valores positivos de até 10¹². Use números inteiros para
          eventos e cópias e um fator de pico de pelo menos 1.
        </p>
      )}
      <div className="ap-actions">
        {append && (
          <button
            className="ap-btn blue"
            disabled={!valid}
            onClick={() => append(summary)}
          >
            <Plus />
            Inserir nas notas
          </button>
        )}
        <button className="ap-btn" onClick={() => set(config.capacity)}>
          <RotateCcw />
          Restaurar exemplo
        </button>
      </div>
    </details>
  );
}
