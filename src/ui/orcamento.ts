// Cálculos da planilha de materiais e do orçamento final da obra.
import type { Material } from './api';
import { formatarReais } from './theme';

export const FASES = [
  { valor: '1 - Base', rotulo: 'Base' },
  { valor: '2 - Estrutura', rotulo: 'Estrutura' },
  { valor: '3 - Acabamento', rotulo: 'Acabamento' },
];

export const nomeFase = (f: string) => FASES.find((x) => x.valor === f)?.rotulo ?? f;

export type LinhaPlanilha = {
  material: Material;
  quantidade: number;
  usado: number;
  saldo: number;
  preco: number;
  valorTotal: number;
  valorUsado: number;
  valorSaldo: number;
};

export function linhaDe(m: Material): LinhaPlanilha {
  const quantidade = Number(m.quantidadeTotal) || 0;
  const valorTotal = Number(m.valorTotal) || 0;
  const preco = Number(m.precoUnitario) || (quantidade ? valorTotal / quantidade : 0);
  // Material instalado sem quantidade usada informada conta como usado por inteiro.
  const usadoBruto = m.quantidadeUsada ?? (m.instalado ? quantidade : 0);
  const usado = Math.max(0, Math.min(quantidade, Number(usadoBruto) || 0));
  const saldo = quantidade - usado;
  return {
    material: m,
    quantidade,
    usado,
    saldo,
    preco,
    valorTotal,
    valorUsado: usado * preco,
    valorSaldo: saldo * preco,
  };
}

export type Orcamento = {
  linhas: LinhaPlanilha[];
  total: number;
  comprado: number;
  usado: number;
  sobra: number;
  porFase: { fase: string; rotulo: string; total: number; usado: number }[];
};

export function calcularOrcamento(materiais: Material[]): Orcamento {
  const linhas = materiais.map(linhaDe);
  const soma = (f: (l: LinhaPlanilha) => number, ls = linhas) => ls.reduce((t, l) => t + f(l), 0);
  const fases = Array.from(new Set([...FASES.map((f) => f.valor), ...materiais.map((m) => m.fase)]));
  return {
    linhas,
    total: soma((l) => l.valorTotal),
    comprado: soma((l) => (l.material.comprado || l.material.instalado ? l.valorTotal : 0)),
    usado: soma((l) => l.valorUsado),
    sobra: soma((l) => l.valorSaldo),
    porFase: fases
      .map((fase) => {
        const ls = linhas.filter((l) => l.material.fase === fase);
        return { fase, rotulo: nomeFase(fase), total: soma((l) => l.valorTotal, ls), usado: soma((l) => l.valorUsado, ls) };
      })
      .filter((f) => f.total > 0),
  };
}

const num = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

// CSV com ponto e vírgula (abre direto no Excel em português).
export function planilhaCsv(o: Orcamento) {
  const cab = ['Material', 'Fase', 'Unidade', 'Quantidade', 'Usado', 'Saldo', 'Preço unitário', 'Valor total', 'Valor usado'];
  const linhas = o.linhas.map((l) =>
    [
      l.material.nome,
      nomeFase(l.material.fase),
      l.material.unidade,
      num(l.quantidade),
      num(l.usado),
      num(l.saldo),
      num(l.preco),
      num(l.valorTotal),
      num(l.valorUsado),
    ]
      .map((c) => `"${String(c).replace(/"/g, '""')}"`)
      .join(';'),
  );
  return [cab.join(';'), ...linhas, `"TOTAL";;;;;;;"${num(o.total)}";"${num(o.usado)}"`].join('\n');
}

export function orcamentoTexto(obraNome: string, o: Orcamento, progresso: number, equipe: number) {
  const linhas = [
    `ORÇAMENTO DA OBRA – ${obraNome}`,
    `Andamento: ${progresso}%${progresso === 100 ? ' (obra concluída)' : ''}`,
    equipe ? `Equipe: ${equipe} pessoa(s)` : '',
    '',
    `Total em materiais: ${formatarReais(o.total)}`,
    `Comprado: ${formatarReais(o.comprado)}`,
    `Usado na obra: ${formatarReais(o.usado)}`,
    `Sobra (material não usado): ${formatarReais(o.sobra)}`,
    '',
    'Por fase:',
    ...o.porFase.map((f) => `• ${f.rotulo}: ${formatarReais(f.total)} (usado ${formatarReais(f.usado)})`),
    '',
    'Materiais:',
    ...o.linhas.map(
      (l) =>
        `• ${l.material.nome}: ${num(l.usado)}/${num(l.quantidade)} ${l.material.unidade} usados – ${formatarReais(l.valorTotal)}`,
    ),
    '',
    'Gerado pelo ObraSync',
  ];
  return linhas.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
}
