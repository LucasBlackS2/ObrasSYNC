import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarraProgresso, Botao, Cartao, Indicador, Secao, Vazio } from './componentes';
import { FotosRecentes } from './ResumoObra';
import { useResumo } from './resumo';
import { sair, useSessao } from './sessao';
import { cores, espaco, fonte, formatarReaisCurto, papeis, raio, sombra } from './theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
export type Atalho = { titulo: string; icone: IconName; rota: string; destaque?: string };

// Painel da obra, usado pelo arquiteto, mestre de obras e cliente.
export default function Painel({ atalhos, extra }: { atalhos: Atalho[]; extra?: React.ReactNode }) {
  const router = useRouter();
  const { obra, nome, papel } = useSessao();
  const { resumo, erro, carregando, recarregar } = useResumo(obra?.id);

  if (!obra || !papel) {
    return (
      <SafeAreaView style={styles.tela}>
        <Vazio icone="business-outline" titulo="Nenhuma obra aberta" texto="Escolha uma obra para ver o painel." />
        <View style={{ padding: espaco.lg }}>
          <Botao titulo="Voltar ao início" onPress={() => router.replace('/tela')} />
        </View>
      </SafeAreaView>
    );
  }

  const info = papeis[papel];
  const ultimosAvisos = (resumo?.mensagens ?? []).filter((m) => m.tipo === 'AVISO').slice(-2).reverse();

  const trocar = () => {
    if (papel === 'ARQUITETO') {
      router.replace('/componentes/Arquiteto/explorer');
    } else {
      sair();
      router.replace('/tela');
    }
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={{ padding: espaco.lg, paddingBottom: espaco.xxl }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={recarregar} />}
      >
        <View style={styles.topo}>
          <View style={{ flex: 1 }}>
            <View style={[styles.papel, { backgroundColor: info.corClara }]}>
              <Ionicons name={info.icone as any} size={14} color={info.cor} />
              <Text style={[styles.papelTexto, { color: info.cor }]}>
                {info.nome}
                {nome ? ` • ${nome}` : ''}
              </Text>
            </View>
            <Text style={fonte.titulo} numberOfLines={2}>
              {obra.nome}
            </Text>
            <Text style={fonte.legenda}>
              {obra.metragem} m² • prazo de {obra.dias} dias{obra.tipoProjeto ? ` • ${obra.tipoProjeto}` : ''}
            </Text>
          </View>
          <Pressable accessibilityLabel={papel === 'ARQUITETO' ? 'Trocar de obra' : 'Sair'} hitSlop={12} onPress={trocar}>
            <Ionicons name={papel === 'ARQUITETO' ? 'swap-horizontal' : 'log-out-outline'} size={26} color={cores.textoSuave} />
          </Pressable>
        </View>

        {carregando && !resumo ? (
          <ActivityIndicator color={cores.primaria} style={{ marginVertical: espaco.xl }} />
        ) : erro ? (
          <Cartao>
            <Text style={{ color: cores.perigo }}>{erro}</Text>
          </Cartao>
        ) : resumo ? (
          <>
            <Cartao>
              <View style={styles.linha}>
                <Text style={fonte.subtitulo}>Andamento</Text>
                <Text style={styles.pct}>{resumo.progressoEtapas}%</Text>
              </View>
              <BarraProgresso valor={resumo.progressoEtapas} />
              <Text style={[fonte.legenda, { marginTop: espaco.sm }]}>
                {resumo.etapas.filter((e) => e.concluida).length} de {resumo.etapas.length} etapas concluídas
              </Text>
            </Cartao>
            {resumo.progressoEtapas === 100 && (
              <Pressable onPress={() => router.push('/obra-orcamento' as any)} style={styles.concluida}>
                <Ionicons name="trophy-outline" size={22} color={cores.sucesso} />
                <View style={{ flex: 1 }}>
                  <Text style={[fonte.corpo, { fontWeight: '800' }]}>Obra concluída!</Text>
                  <Text style={fonte.legenda}>Toque para ver o orçamento final</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={cores.sucesso} />
              </Pressable>
            )}
            <View style={{ flexDirection: 'row', gap: espaco.sm }}>
              <Indicador rotulo="Orçado" valor={formatarReaisCurto(resumo.totalMateriais)} icone="wallet-outline" />
              <Indicador rotulo="Comprado" valor={formatarReaisCurto(resumo.totalComprado)} icone="cart-outline" />
              <Indicador rotulo="Pendências" valor={String(resumo.pendencias)} icone="alert-circle-outline" />
            </View>
          </>
        ) : null}

        <Secao titulo="Atalhos" />
        <View style={styles.grade}>
          {atalhos.map((a) => (
            <Pressable
              key={a.titulo}
              onPress={() => router.push(a.rota as any)}
              style={({ pressed }) => [styles.atalho, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.atalhoIcone}>
                <Ionicons name={a.icone} size={24} color={cores.primaria} />
              </View>
              <Text style={styles.atalhoTexto}>{a.titulo}</Text>
              {a.destaque ? <Text style={fonte.legenda}>{a.destaque}</Text> : null}
            </Pressable>
          ))}
        </View>

        {resumo && resumo.diario.some((d) => d.foto) && (
          <>
            <Secao titulo="Fotos recentes da obra" />
            <FotosRecentes fotos={resumo.diario} rota={papel === 'ARQUITETO' ? '/Diario' : '/obra-diario'} />
          </>
        )}

        {ultimosAvisos.length > 0 && (
          <>
            <Secao titulo="Últimos avisos" />
            {ultimosAvisos.map((m) => (
              <Cartao key={m.id} estilo={{ backgroundColor: cores.avisoClaro }}>
                <Text style={[fonte.legenda, { fontWeight: '700', color: cores.aviso }]}>
                  {m.autorNome} • {papeis[m.papel]?.nome}
                </Text>
                <Text style={fonte.corpo}>{m.texto}</Text>
              </Cartao>
            ))}
          </>
        )}

        {papel === 'ARQUITETO' && (obra.codigoMestre || obra.codigoCliente) && (
          <>
            <Secao titulo="Códigos de acesso" />
            <Cartao>
              <Codigo rotulo="Mestre de obras" codigo={obra.codigoMestre} cor={cores.primaria} />
              <Codigo rotulo="Cliente" codigo={obra.codigoCliente} cor={cores.sucesso} />
              <Botao
                titulo="Compartilhar códigos"
                icone="share-social-outline"
                variante="secundario"
                onPress={() =>
                  Share.share({
                    message:
                      `Obra "${obra.nome}" no ObraSync\n\n` +
                      `Mestre de obras: código ${obra.codigoMestre}\nCliente: código ${obra.codigoCliente}`,
                  })
                }
              />
            </Cartao>
          </>
        )}

        {extra}
      </ScrollView>
    </SafeAreaView>
  );
}

function Codigo({ rotulo, codigo, cor }: { rotulo: string; codigo?: string; cor: string }) {
  return (
    <View style={[styles.linha, { marginBottom: espaco.sm }]}>
      <Text style={fonte.corpo}>{rotulo}</Text>
      <Text selectable style={{ fontSize: 18, fontWeight: '800', letterSpacing: 2, color: cor }}>
        {codigo ?? '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  topo: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco.md, marginBottom: espaco.lg },
  papel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: raio.pill,
    marginBottom: espaco.sm,
  },
  papelTexto: { fontSize: 12, fontWeight: '700' },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pct: { fontSize: 22, fontWeight: '800', color: cores.primaria },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm },
  atalho: {
    width: '48.5%',
    backgroundColor: cores.cartao,
    borderRadius: raio.lg,
    padding: espaco.lg,
    gap: 6,
    ...sombra,
  },
  atalhoIcone: {
    width: 44,
    height: 44,
    borderRadius: raio.md,
    backgroundColor: cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  concluida: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    backgroundColor: cores.sucessoClaro,
    borderRadius: raio.lg,
    padding: espaco.lg,
    marginBottom: espaco.md,
  },
  atalhoTexto: { fontSize: 15, fontWeight: '700', color: cores.texto },
});
