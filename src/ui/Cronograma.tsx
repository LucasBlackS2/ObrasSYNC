import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { atualizarEtapa, ErroApi, Etapa, listarEtapas } from './api';
import { BarraProgresso, Cartao, Vazio } from './componentes';
import { useSessao } from './sessao';
import { cores, espaco, fonte, raio } from './theme';

const DESCRICOES: Record<string, string> = {
  'Planejamento Inicial': 'Definir escopo, aprovar projetos, elaborar orçamento e obter licenças.',
  'Preparação do Terreno': 'Limpeza, nivelamento, demarcação e instalação de tapumes.',
  Fundação: 'Escavação, sondagem, construção de sapatas/estacas e impermeabilização.',
  Estrutura: 'Levantamento de pilares, vigas e montagem da laje.',
  Alvenaria: 'Construção das paredes, aberturas para portas/janelas e revestimento inicial.',
  Instalações: 'Execução elétrica, hidráulica, gás e telecomunicações.',
  Cobertura: 'Estrutura do telhado, colocação de telhas e instalação de calhas.',
  Acabamentos: 'Reboco, pintura, pisos, portas, janelas e metais.',
  Finalização: 'Revisão geral, limpeza da obra, vistoria técnica e entrega.',
};

// Linha do tempo das 9 etapas. Arquiteto e mestre marcam; cliente só acompanha.
export default function CronogramaObra() {
  const { papel } = useSessao();
  const podeEditar = papel === 'ARQUITETO' || papel === 'MESTRE';
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState<number | null>(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setErro('');
    try {
      const lista = await listarEtapas();
      setEtapas([...(lista ?? [])].sort((a, b) => a.etapa - b.etapa));
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Erro ao carregar o cronograma.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const alternar = (e: Etapa) => {
    if (!podeEditar) return;
    Alert.alert(
      e.concluida ? 'Reabrir etapa?' : 'Concluir etapa?',
      `"${e.nomeEtapa}" ficará como ${e.concluida ? 'não concluída' : 'concluída'}.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            setSalvando(e.id);
            try {
              const nova = await atualizarEtapa({ ...e, concluida: !e.concluida });
              setEtapas((lista) => lista.map((x) => (x.id === e.id ? nova : x)));
            } catch (err) {
              Alert.alert('Erro', err instanceof ErroApi ? err.message : 'Não foi possível atualizar a etapa.');
            } finally {
              setSalvando(null);
            }
          },
        },
      ],
    );
  };

  const concluidas = etapas.filter((e) => e.concluida).length;
  const pct = etapas.length ? Math.round((concluidas / etapas.length) * 100) : 0;
  const proxima = etapas.find((e) => !e.concluida);

  return (
    <ScrollView
      contentContainerStyle={{ padding: espaco.lg, paddingBottom: espaco.xxl }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={carregar} />}
    >
      <Cartao>
        <View style={styles.linha}>
          <Text style={fonte.subtitulo}>Progresso da obra</Text>
          <Text style={styles.pct}>{pct}%</Text>
        </View>
        <BarraProgresso valor={pct} />
        <Text style={[fonte.legenda, { marginTop: espaco.sm }]}>
          {concluidas} de {etapas.length} etapas concluídas
          {proxima ? ` • Próxima: ${proxima.nomeEtapa}` : etapas.length ? ' • Obra finalizada!' : ''}
        </Text>
      </Cartao>

      {!podeEditar && (
        <Text style={[fonte.legenda, { marginBottom: espaco.md }]}>
          Você acompanha o cronograma. Quem marca as etapas é o arquiteto ou o mestre de obras.
        </Text>
      )}

      {carregando ? (
        <ActivityIndicator color={cores.primaria} style={{ marginTop: espaco.xl }} />
      ) : erro ? (
        <Vazio icone="cloud-offline-outline" titulo="Não deu para carregar" texto={erro} />
      ) : etapas.length === 0 ? (
        <Vazio icone="calendar-outline" titulo="Cronograma vazio" texto="Reinicie o back-end para criar as etapas." />
      ) : (
        etapas.map((e, i) => {
          const ultima = i === etapas.length - 1;
          return (
            <Pressable key={e.id} onPress={() => alternar(e)} disabled={!podeEditar} style={styles.item}>
              <View style={styles.trilha}>
                <View style={[styles.bolinha, e.concluida && styles.bolinhaFeita, proxima?.id === e.id && styles.bolinhaAtual]}>
                  {salvando === e.id ? (
                    <ActivityIndicator size="small" color={cores.branco} />
                  ) : e.concluida ? (
                    <Ionicons name="checkmark" size={16} color={cores.branco} />
                  ) : (
                    <Text style={[styles.numero, proxima?.id === e.id && { color: cores.primaria }]}>{e.etapa}</Text>
                  )}
                </View>
                {!ultima && <View style={[styles.linhaVertical, e.concluida && { backgroundColor: cores.sucesso }]} />}
              </View>
              <View style={[styles.conteudo, proxima?.id === e.id && styles.conteudoAtual]}>
                <Text style={[fonte.corpo, { fontWeight: '700' }, e.concluida && { color: cores.textoSuave }]}>
                  {e.nomeEtapa}
                </Text>
                <Text style={fonte.legenda}>{DESCRICOES[e.nomeEtapa] ?? ''}</Text>
              </View>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: espaco.sm },
  pct: { fontSize: 22, fontWeight: '800', color: cores.primaria },
  item: { flexDirection: 'row', gap: espaco.md },
  trilha: { alignItems: 'center', width: 32 },
  bolinha: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bolinhaFeita: { backgroundColor: cores.sucesso, borderColor: cores.sucesso },
  bolinhaAtual: { borderColor: cores.primaria },
  numero: { fontWeight: '700', color: cores.textoSuave },
  linhaVertical: { flex: 1, width: 2, backgroundColor: cores.borda, marginVertical: 2 },
  conteudo: {
    flex: 1,
    backgroundColor: cores.cartao,
    borderRadius: raio.md,
    padding: espaco.md,
    marginBottom: espaco.md,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  conteudoAtual: { borderColor: cores.primaria },
});
