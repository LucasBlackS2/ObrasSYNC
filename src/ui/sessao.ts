// Sessão simples em memória: quem está usando o app e qual obra está aberta.
import { useSyncExternalStore } from 'react';
import type { Papel } from './theme';

export type Obra = {
  id: number;
  nome: string;
  metragem: number;
  dias: number;
  tipoProjeto?: string;
  codigoMestre?: string;
  codigoCliente?: string;
};

type Estado = {
  nome: string;
  papel: Papel | null;
  obra: Obra | null;
};

let estado: Estado = { nome: '', papel: null, obra: null };
const ouvintes = new Set<() => void>();

export function definirSessao(parcial: Partial<Estado>) {
  estado = { ...estado, ...parcial };
  ouvintes.forEach((f) => f());
}

export function sair() {
  definirSessao({ nome: '', papel: null, obra: null });
}

export function lerSessao() {
  return estado;
}

export function useSessao() {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => estado,
  );
}
