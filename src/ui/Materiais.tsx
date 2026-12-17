import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { avisar, confirmar } from './confirmar';
import { atualizarMaterial, cadastrarMaterial, ErroApi, excluirMaterial, listarMateriais, Material } from './api';
import { Botao, Campo, Cartao, Indicador, Opcoes, Secao, Vazio } from './componentes';
import { compartilharTexto } from './compartilhar';
import { calcularOrcamento, FASES, planilhaCsv } from './orcamento';
import Planilha from './Planilha';
import { useSessao } from './sessao';
import { cores, espaco, fonte, formatarReais, formatarReaisCurto, raio } from './theme';

const UNIDADES = ['unid', 'saco', 'm²', 'm³', 'kg', 'm', 'L'].map((u) => ({ valor: u, rotulo: u }));
type FiltroFase = 'TODAS' | string;

// Lista de materiais com valores. Arquiteto e mestre cadastram e marcam comprado/instalado.
export default function MateriaisObra() {
  const router = useRouter();
  const { papel } = useSessao();
  const [modo, setModo] = useState<'LISTA' | 'PLANILHA'>('LISTA');
  const podeEditar = papel === 'ARQUITETO' || papel === 'MESTRE';
  const [materiais, setMateriais] = useState<Material[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [filtro, setFiltro] = useState<FiltroFase>('TODAS');

  const [nome, setNome] = useState('');
  const [fase, setFase] = useState('1 - Base');
  const [unidade, setUnidade] = useState('unid');
  const [quantidade, setQuantidade] = useState('');
  const [valor, setValor] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setErroLista('');
    try {
      setMateriais((await listarMateriais()) ?? []);
    } catch (e) {
      setErroLista(e instanceof ErroApi ? e.message : 'Erro ao carregar materiais.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const adicionar = async () => {
    const q = Number(quantidade.replace(',', '.'));
    const v = Number(valor.replace(',', '.'));
    if (!nome.trim() || !quantidade || !valor) {
      setErro('Preencha nome, quantidade e valor total.');
      return;
    }
    if (!(q > 0) || !(v >= 0)) {
      setErro('Quantidade e valor precisam ser números válidos.');
      return;
    }
    setErro('');
    setSalvando(true);
    try {
      const novo = await cadastrarMaterial({
        nome: nome.trim(),
        fase,
        unidade,
        quantidadeTotal: q,
        valorTotal: v,
        precoUnitario: Math.round((v / q) * 100) / 100,
        comprado: false,
        instalado: false,
      });
      setMateriais((l) => [...l, novo]);
      setNome('');
      setQuantidade('');
      setValor('');
      setMostrarForm(false);
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  const marcar = async (m: Material, campo: 'comprado' | 'instalado') => {
    const novoValor = !m[campo];
    // Instalado implica comprado.
    const dados: Partial<Material> =
      campo === 'instalado' && novoValor ? { instalado: true, comprado: true } : { [campo]: novoValor };
    setMateriais((l) => l.map((x) => (x.id === m.id ? { ...x, ...dados } : x)));
    try {
      const atualizado = await atualizarMaterial(m.id, dados);
      setMateriais((l) => l.map((x) => (x.id === m.id ? atualizado : x)));
    } catch (e) {
      setMateriais((l) => l.map((x) => (x.id === m.id ? m : x)));
      avisar('Erro', e instanceof ErroApi ? e.message : 'Não foi possível atualizar.');
    }
  };

  const remover = (m: Material) =>
    confirmar('Excluir material?', m.nome, 'Excluir', async () => {
      try {
        await excluirMaterial(m.id);
        setMateriais((l) => l.filter((x) => x.id !== m.id));
      } catch (e) {
        avisar('Erro', e instanceof ErroApi ? e.message : 'Não foi possível excluir.');
      }
    }, true);

  const soma = (l: Material[]) => l.reduce((t, m) => t + (Number(m.valorTotal) || 0), 0);
  const visiveis = filtro === 'TODAS' ? materiais : materiais.filter((m) => m.fase === filtro);

  return (
    <ScrollView
      contentContainerStyle={{ padding: espaco.lg, paddingBottom: espaco.xxl }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={false} onRefresh={carregar} />}
    >
      <View style={{ flexDirection: 'row', gap: espaco.sm }}>
        <Indicador rotulo="Total" valor={formatarReaisCurto(soma(materiais))} icone="wallet-outline" />
        <Indicador
          rotulo="Comprado"
          valor={formatarReaisCurto(soma(materiais.filter((m) => m.comprado || m.instalado)))}
          icone="cart-outline"
        />
        <Indicador rotulo="Instalado" valor={formatarReaisCurto(soma(materiais.filter((m) => m.instalado)))} icone="hammer-outline" />
      </View>

      {podeEditar &&
        (mostrarForm ? (
          <Cartao>
            <Text style={[fonte.subtitulo, { marginBottom: espaco.md }]}>Novo material</Text>
            <Campo rotulo="Material" placeholder="Ex: Cimento CP-II 50kg" value={nome} onChangeText={setNome} />
            <Text style={styles.rotulo}>Fase</Text>
            <Opcoes opcoes={FASES} valor={fase} onChange={setFase} />
            <Text style={styles.rotulo}>Unidade</Text>
            <Opcoes opcoes={UNIDADES} valor={unidade} onChange={setUnidade} />
            <View style={{ flexDirection: 'row', gap: espaco.md }}>
              <View style={{ flex: 1 }}>
                <Campo rotulo="Quantidade" placeholder="10" keyboardType="decimal-pad" value={quantidade} onChangeText={setQuantidade} />
              </View>
              <View style={{ flex: 1 }}>
                <Campo rotulo="Valor total (R$)" placeholder="350,00" keyboardType="decimal-pad" value={valor} onChangeText={setValor} />
              </View>
            </View>
            {erro ? <Text style={{ color: cores.perigo, marginBottom: espaco.sm }}>{erro}</Text> : null}
            <View style={{ flexDirection: 'row', gap: espaco.sm }}>
              <Botao titulo="Cancelar" variante="secundario" onPress={() => setMostrarForm(false)} estilo={{ flex: 1 }} />
              <Botao titulo="Salvar" onPress={adicionar} carregando={salvando} estilo={{ flex: 1 }} />
            </View>
          </Cartao>
        ) : (
          <Botao titulo="Adicionar material" icone="add-circle-outline" onPress={() => setMostrarForm(true)} estilo={{ marginTop: espaco.sm }} />
        ))}

      <Secao
        titulo={`Materiais (${visiveis.length})`}
        acao={
          <Opcoes
            opcoes={[
              { valor: 'LISTA', rotulo: 'Lista' },
              { valor: 'PLANILHA', rotulo: 'Planilha' },
            ]}
            valor={modo}
            onChange={setModo}
          />
        }
      />
      <Opcoes
        opcoes={[{ valor: 'TODAS', rotulo: 'Todas' }, ...FASES]}
        valor={filtro}
        onChange={setFiltro}
      />

      {carregando ? (
        <ActivityIndicator color={cores.primaria} style={{ marginTop: espaco.xl }} />
      ) : erroLista ? (
        <Vazio icone="cloud-offline-outline" titulo="Não deu para carregar" texto={erroLista} />
      ) : visiveis.length === 0 ? (
        <Vazio icone="cube-outline" titulo="Nenhum material" texto="Adicione materiais com valores para acompanhar os gastos." />
      ) : modo === 'PLANILHA' ? (
        <>
          <Text style={[fonte.legenda, { marginBottom: espaco.sm }]}>
            {podeEditar ? 'Ajuste quanto já foi usado de cada material. Arraste para o lado para ver todas as colunas.' : 'Arraste para o lado para ver todas as colunas.'}
          </Text>
          <Planilha
            materiais={visiveis}
            podeEditar={podeEditar}
            onAtualizar={(m) => setMateriais((l) => l.map((x) => (x.id === m.id ? m : x)))}
          />
          <View style={{ flexDirection: 'row', gap: espaco.sm, marginTop: espaco.md }}>
            <Botao
              titulo="Exportar CSV"
              icone="download-outline"
              variante="secundario"
              estilo={{ flex: 1 }}
              onPress={() => compartilharTexto('Planilha de materiais', planilhaCsv(calcularOrcamento(visiveis)))}
            />
            <Botao titulo="Orçamento" icone="document-text-outline" estilo={{ flex: 1 }} onPress={() => router.push('/obra-orcamento' as any)} />
          </View>
        </>
      ) : (
        visiveis.map((m) => (
          <Cartao key={m.id} estilo={{ padding: espaco.md }}>
            <View style={styles.linha}>
              <View style={{ flex: 1 }}>
                <Text style={[fonte.corpo, { fontWeight: '700' }]}>{m.nome}</Text>
                <Text style={fonte.legenda}>
                  {m.quantidadeTotal} {m.unidade} • {formatarReais(Number(m.precoUnitario) || 0)}/{m.unidade} •{' '}
                  {FASES.find((f) => f.valor === m.fase)?.rotulo ?? m.fase}
                </Text>
              </View>
              <Text style={styles.valor}>{formatarReais(Number(m.valorTotal) || 0)}</Text>
            </View>
            <View style={[styles.linha, { marginTop: espaco.sm }]}>
              <Selo ativo={!!(m.comprado || m.instalado)} rotulo="Comprado" icone="cart" onPress={podeEditar ? () => marcar(m, 'comprado') : undefined} />
              <Selo ativo={!!m.instalado} rotulo="Instalado" icone="hammer" onPress={podeEditar ? () => marcar(m, 'instalado') : undefined} />
              <View style={{ flex: 1 }} />
              {papel === 'ARQUITETO' && (
                <Pressable accessibilityLabel="Excluir material" hitSlop={10} onPress={() => remover(m)}>
                  <Ionicons name="trash-outline" size={20} color={cores.perigo} />
                </Pressable>
              )}
            </View>
          </Cartao>
        ))
      )}
    </ScrollView>
  );
}

function Selo({ ativo, rotulo, icone, onPress }: { ativo: boolean; rotulo: string; icone: 'cart' | 'hammer'; onPress?: () => void }) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={[styles.selo, ativo && { backgroundColor: cores.sucessoClaro, borderColor: cores.sucesso }]}
    >
      <Ionicons name={ativo ? icone : (`${icone}-outline` as any)} size={14} color={ativo ? cores.sucesso : cores.textoSuave} />
      <Text style={[styles.seloTexto, ativo && { color: cores.sucesso }]}>{rotulo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  valor: { fontWeight: '800', color: cores.texto },
  selo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: raio.pill,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  seloTexto: { fontSize: 12, fontWeight: '600', color: cores.textoSuave },
});
