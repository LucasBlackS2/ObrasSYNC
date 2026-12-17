import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErroApi, listarEtapas, listarFuncionarios, listarMateriais } from '../ui/api';
import { BarraProgresso, Botao, Cabecalho, Cartao, Secao, Vazio } from '../ui/componentes';
import { compartilharTexto } from '../ui/compartilhar';
import { calcularOrcamento, nomeFase, Orcamento, orcamentoTexto, planilhaCsv } from '../ui/orcamento';
import { useSessao } from '../ui/sessao';
import { cores, espaco, fonte, formatarReais, raio } from '../ui/theme';

// Orçamento da obra: resumo do que foi gasto e usado. Quando a obra chega a 100%, vira o orçamento final.
export default function OrcamentoObra() {
  const { obra } = useSessao();
  const [dados, setDados] = useState<{ o: Orcamento; progresso: number; equipe: number } | null>(null);
  const [erro, setErro] = useState('');

  useFocusEffect(
    useCallback(() => {
      Promise.all([listarMateriais(), listarEtapas(), listarFuncionarios().catch(() => [])])
        .then(([m, e, f]) => {
          const feitas = (e ?? []).filter((x) => x.concluida).length;
          setDados({
            o: calcularOrcamento(m ?? []),
            progresso: e?.length ? Math.round((feitas / e.length) * 100) : 0,
            equipe: (f ?? []).length,
          });
        })
        .catch((x) => setErro(x instanceof ErroApi ? x.message : 'Erro ao montar o orçamento.'));
    }, []),
  );

  const concluida = dados?.progresso === 100;
  const nome = obra?.nome ?? 'Obra';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right']}>
      <Cabecalho voltar titulo={concluida ? 'Orçamento final' : 'Orçamento da obra'} />
      {erro ? (
        <Vazio icone="cloud-offline-outline" titulo="Não deu para carregar" texto={erro} />
      ) : !dados ? (
        <ActivityIndicator color={cores.primaria} style={{ marginTop: espaco.xl }} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: espaco.lg, paddingBottom: espaco.xxl }}>
          <View style={[styles.faixa, { backgroundColor: concluida ? cores.sucessoClaro : cores.avisoClaro }]}>
            <Ionicons
              name={concluida ? 'checkmark-circle' : 'time-outline'}
              size={22}
              color={concluida ? cores.sucesso : cores.aviso}
            />
            <Text style={[fonte.corpo, { flex: 1, fontWeight: '600' }]}>
              {concluida
                ? 'Obra concluída. Este é o orçamento final.'
                : `Obra em ${dados.progresso}%. Os valores ainda podem mudar até o fim.`}
            </Text>
          </View>

          <Text style={[fonte.titulo, { marginTop: espaco.md }]}>{nome}</Text>
          {obra ? (
            <Text style={fonte.legenda}>
              {obra.metragem} m² • prazo de {obra.dias} dias
              {dados.equipe ? ` • equipe de ${dados.equipe}` : ''}
            </Text>
          ) : null}

          <Cartao estilo={{ marginTop: espaco.lg }}>
            <Text style={fonte.legenda}>Total em materiais</Text>
            <Text style={styles.total}>{formatarReais(dados.o.total)}</Text>
            {obra?.metragem ? (
              <Text style={fonte.legenda}>{formatarReais(dados.o.total / obra.metragem)} por m²</Text>
            ) : null}
            <View style={styles.grade}>
              <Valor rotulo="Comprado" valor={dados.o.comprado} />
              <Valor rotulo="Usado na obra" valor={dados.o.usado} cor={cores.primaria} />
              <Valor rotulo="Sobra" valor={dados.o.sobra} cor={cores.sucesso} />
            </View>
          </Cartao>

          <Secao titulo="Por fase" />
          {dados.o.porFase.length === 0 ? (
            <Text style={fonte.legenda}>Nenhum material cadastrado.</Text>
          ) : (
            dados.o.porFase.map((f) => (
              <Cartao key={f.fase} estilo={{ padding: espaco.md }}>
                <View style={styles.linha}>
                  <Text style={[fonte.corpo, { fontWeight: '700' }]}>{f.rotulo}</Text>
                  <Text style={[fonte.corpo, { fontWeight: '800' }]}>{formatarReais(f.total)}</Text>
                </View>
                <BarraProgresso valor={dados.o.total ? (f.total / dados.o.total) * 100 : 0} />
                <Text style={[fonte.legenda, { marginTop: 4 }]}>
                  {dados.o.total ? Math.round((f.total / dados.o.total) * 100) : 0}% do total • usado {formatarReais(f.usado)}
                </Text>
              </Cartao>
            ))
          )}

          <Secao titulo="Materiais" />
          <Cartao estilo={{ padding: 0 }}>
            {dados.o.linhas.map((l, i) => (
              <View key={l.material.id} style={[styles.item, i > 0 && { borderTopWidth: 1, borderTopColor: cores.borda }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[fonte.corpo, { fontWeight: '600' }]}>{l.material.nome}</Text>
                  <Text style={fonte.legenda}>
                    {nomeFase(l.material.fase)} • usado {l.usado.toLocaleString('pt-BR')} de{' '}
                    {l.quantidade.toLocaleString('pt-BR')} {l.material.unidade}
                  </Text>
                </View>
                <Text style={{ fontWeight: '700', color: cores.texto }}>{formatarReais(l.valorTotal)}</Text>
              </View>
            ))}
          </Cartao>

          <Botao
            titulo="Compartilhar orçamento"
            icone="share-social-outline"
            estilo={{ marginTop: espaco.lg }}
            onPress={() =>
              compartilharTexto('Orçamento da obra', orcamentoTexto(nome, dados.o, dados.progresso, dados.equipe))
            }
          />
          <Botao
            titulo="Exportar planilha (CSV)"
            icone="download-outline"
            variante="secundario"
            onPress={() => compartilharTexto('Planilha de materiais', planilhaCsv(dados.o))}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function Valor({ rotulo, valor, cor = cores.texto }: { rotulo: string; valor: number; cor?: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={fonte.legenda}>{rotulo}</Text>
      <Text style={{ fontWeight: '800', fontSize: 15, color: cor }} numberOfLines={1}>
        {formatarReais(valor)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  faixa: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm, padding: espaco.md, borderRadius: raio.md },
  total: { fontSize: 32, fontWeight: '800', color: cores.texto, marginVertical: 2 },
  grade: { flexDirection: 'row', gap: espaco.sm, marginTop: espaco.md, flexWrap: 'wrap' },
  linha: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: espaco.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, padding: espaco.md },
});
