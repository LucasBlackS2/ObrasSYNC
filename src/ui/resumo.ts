// Busca e calcula o resumo da obra usado nos painéis (arquiteto, mestre e cliente).
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ErroApi, Etapa, listarDiario, listarEtapas, listarMateriais, listarMensagens, Material, Mensagem, RegistroDiario } from './api';

export type Resumo = {
  etapas: Etapa[];
  materiais: Material[];
  mensagens: Mensagem[];
  diario: RegistroDiario[];
  progressoEtapas: number; // 0-100
  totalMateriais: number;
  totalComprado: number;
  totalInstalado: number;
  pendencias: number;
};

export function calcularResumo(
  etapas: Etapa[],
  materiais: Material[],
  mensagens: Mensagem[],
  diario: RegistroDiario[] = [],
): Resumo {
  const soma = (lista: Material[]) => lista.reduce((t, m) => t + (Number(m.valorTotal) || 0), 0);
  const concluidas = etapas.filter((e) => e.concluida).length;
  return {
    etapas,
    materiais,
    mensagens,
    diario,
    progressoEtapas: etapas.length ? Math.round((concluidas / etapas.length) * 100) : 0,
    totalMateriais: soma(materiais),
    totalComprado: soma(materiais.filter((m) => m.comprado || m.instalado)),
    totalInstalado: soma(materiais.filter((m) => m.instalado)),
    pendencias: mensagens.filter((m) => (m.tipo === 'DUVIDA' || m.tipo === 'PEDIDO_MATERIAL') && !m.resolvida).length,
  };
}

export function useResumo(obraId?: number) {
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    setErro('');
    try {
      const [etapas, materiais, mensagens, diario] = await Promise.all([
        listarEtapas(),
        listarMateriais(),
        obraId ? listarMensagens(obraId) : Promise.resolve([] as Mensagem[]),
        obraId ? listarDiario(obraId).catch(() => [] as RegistroDiario[]) : Promise.resolve([] as RegistroDiario[]),
      ]);
      setResumo(calcularResumo(etapas ?? [], materiais ?? [], mensagens ?? [], diario ?? []));
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Erro ao carregar dados da obra.');
    } finally {
      setCarregando(false);
    }
  }, [obraId]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  return { resumo, erro, carregando, recarregar: carregar };
}
