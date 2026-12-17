import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { enviarMensagem, ErroApi, listarMensagens, marcarResolvida, Mensagem, TipoMensagem } from './api';
import { Vazio } from './componentes';
import ResumoObra from './ResumoObra';
import { useSessao } from './sessao';
import { cores, espaco, fonte, papeis, raio } from './theme';

const INTERVALO_MS = 5000;

const TIPOS: Record<TipoMensagem, { rotulo: string; icone: string; cor: string; fundo: string }> = {
  MENSAGEM: { rotulo: 'Mensagem', icone: 'chatbubble-outline', cor: cores.textoSuave, fundo: cores.cartao },
  AVISO: { rotulo: 'Aviso', icone: 'megaphone-outline', cor: cores.aviso, fundo: cores.avisoClaro },
  DUVIDA: { rotulo: 'Dúvida', icone: 'help-circle-outline', cor: cores.info, fundo: cores.infoClaro },
  PEDIDO_MATERIAL: { rotulo: 'Pedido de material', icone: 'cube-outline', cor: cores.primaria, fundo: cores.primariaClara },
};

type Filtro = 'TODAS' | 'PENDENTES';

// Mural da obra: conversa entre arquiteto, mestre de obras e cliente, atualizada a cada 5 segundos.
export default function Mural() {
  const { obra, nome, papel } = useSessao();
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState<TipoMensagem>('MENSAGEM');
  const [filtro, setFiltro] = useState<Filtro>('TODAS');
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const lista = useRef<FlatList<Mensagem>>(null);
  const ultimoId = useRef(0);

  const buscar = useCallback(
    async (completo = false) => {
      if (!obra) return;
      try {
        const novas = await listarMensagens(obra.id, completo ? undefined : ultimoId.current || undefined);
        if (completo) {
          setMensagens(novas);
        } else if (novas.length) {
          setMensagens((atual) => {
            const ids = new Set(atual.map((m) => m.id));
            return [...atual, ...novas.filter((m) => !ids.has(m.id))];
          });
        }
        if (novas.length) ultimoId.current = Math.max(ultimoId.current, ...novas.map((m) => m.id));
        setErro('');
      } catch (e) {
        setErro(e instanceof ErroApi ? e.message : 'Erro ao carregar o mural.');
      } finally {
        setCarregando(false);
      }
    },
    [obra],
  );

  useEffect(() => {
    ultimoId.current = 0;
    setCarregando(true);
    buscar(true);
    // Atualiza também o status "resolvida" a cada 6 ciclos recarregando tudo.
    let ciclo = 0;
    const timer = setInterval(() => {
      ciclo++;
      buscar(ciclo % 6 === 0);
    }, INTERVALO_MS);
    return () => clearInterval(timer);
  }, [buscar]);

  const enviar = async () => {
    if (!obra || !papel || !texto.trim() || enviando) return;
    setEnviando(true);
    try {
      const nova = await enviarMensagem({ obraId: obra.id, autorNome: nome || papeis[papel].nome, papel, tipo, texto: texto.trim() });
      setMensagens((atual) => (atual.some((m) => m.id === nova.id) ? atual : [...atual, nova]));
      ultimoId.current = Math.max(ultimoId.current, nova.id);
      setTexto('');
      setTipo('MENSAGEM');
      setTimeout(() => lista.current?.scrollToEnd({ animated: true }), 100);
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Não foi possível enviar.');
    } finally {
      setEnviando(false);
    }
  };

  const alternarResolvida = async (m: Mensagem) => {
    try {
      const atualizada = await marcarResolvida(m.id, !m.resolvida);
      setMensagens((atual) => atual.map((x) => (x.id === m.id ? atualizada : x)));
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Não foi possível atualizar.');
    }
  };

  if (!obra || !papel) {
    return <Vazio icone="chatbubbles-outline" titulo="Nenhuma obra aberta" texto="Abra uma obra para ver o mural." />;
  }

  const pendentes = mensagens.filter((m) => (m.tipo === 'DUVIDA' || m.tipo === 'PEDIDO_MATERIAL') && !m.resolvida);
  const visiveis = filtro === 'PENDENTES' ? pendentes : mensagens;
  const tiposPermitidos: TipoMensagem[] =
    papel === 'CLIENTE' ? ['MENSAGEM', 'DUVIDA'] : ['MENSAGEM', 'AVISO', 'DUVIDA', 'PEDIDO_MATERIAL'];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.filtros}>
        {(['TODAS', 'PENDENTES'] as Filtro[]).map((f) => (
          <Pressable key={f} onPress={() => setFiltro(f)} style={[styles.filtro, filtro === f && styles.filtroAtivo]}>
            <Text style={[styles.filtroTexto, filtro === f && { color: cores.branco }]}>
              {f === 'TODAS' ? 'Todas' : `Pendentes (${pendentes.length})`}
            </Text>
          </Pressable>
        ))}
      </View>

      {papel === 'CLIENTE' && <ResumoObra />}

      {erro ? <Text style={styles.erro}>{erro}</Text> : null}

      {carregando ? (
        <ActivityIndicator color={cores.primaria} style={{ marginTop: espaco.xl }} />
      ) : (
        <FlatList
          ref={lista}
          data={visiveis}
          keyExtractor={(m) => String(m.id)}
          contentContainerStyle={{ padding: espaco.lg, flexGrow: 1 }}
          onContentSizeChange={() => filtro === 'TODAS' && lista.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <Vazio
              icone="chatbubbles-outline"
              titulo={filtro === 'TODAS' ? 'Mural vazio' : 'Nada pendente'}
              texto={
                filtro === 'TODAS'
                  ? 'Mande a primeira mensagem para a equipe da obra.'
                  : 'Dúvidas e pedidos de material em aberto aparecem aqui.'
              }
            />
          }
          renderItem={({ item }) => (
            <Balao
              m={item}
              minha={item.papel === papel && item.autorNome === (nome || papeis[papel].nome)}
              podeResolver={papel !== 'CLIENTE' || item.papel === 'CLIENTE'}
              onResolver={() => alternarResolvida(item)}
            />
          )}
        />
      )}

      <View style={styles.rodape}>
        <View style={styles.tipos}>
          {tiposPermitidos.map((t) => {
            const ativo = t === tipo;
            return (
              <Pressable
                key={t}
                onPress={() => setTipo(t)}
                accessibilityLabel={TIPOS[t].rotulo}
                style={[styles.tipo, ativo && { backgroundColor: TIPOS[t].fundo, borderColor: TIPOS[t].cor }]}
              >
                <Ionicons name={TIPOS[t].icone as any} size={16} color={ativo ? TIPOS[t].cor : cores.textoSuave} />
                {ativo && <Text style={[styles.tipoTexto, { color: TIPOS[t].cor }]}>{TIPOS[t].rotulo}</Text>}
              </Pressable>
            );
          })}
        </View>
        <View style={styles.entrada}>
          <TextInput
            style={styles.campo}
            placeholder={tipo === 'PEDIDO_MATERIAL' ? 'Ex: 20 sacos de cimento até sexta' : 'Escreva para a equipe...'}
            placeholderTextColor="#9AA3AF"
            value={texto}
            onChangeText={setTexto}
            multiline
          />
          <Pressable
            accessibilityLabel="Enviar"
            onPress={enviar}
            disabled={!texto.trim() || enviando}
            style={[styles.enviar, (!texto.trim() || enviando) && { opacity: 0.4 }]}
          >
            {enviando ? <ActivityIndicator color={cores.branco} /> : <Ionicons name="send" size={20} color={cores.branco} />}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function Balao({
  m,
  minha,
  podeResolver,
  onResolver,
}: {
  m: Mensagem;
  minha: boolean;
  podeResolver: boolean;
  onResolver: () => void;
}) {
  const t = TIPOS[m.tipo] ?? TIPOS.MENSAGEM;
  const p = papeis[m.papel] ?? papeis.ARQUITETO;
  const acompanha = m.tipo === 'DUVIDA' || m.tipo === 'PEDIDO_MATERIAL';
  const fundo = m.tipo === 'MENSAGEM' ? (minha ? cores.primariaClara : cores.cartao) : t.fundo;
  return (
    <View style={[styles.balao, { backgroundColor: fundo, alignSelf: minha ? 'flex-end' : 'flex-start' }]}>
      <View style={styles.balaoTopo}>
        <Text style={[styles.autor, { color: p.cor }]}>{m.autorNome}</Text>
        <Text style={styles.papel}>{p.nome}</Text>
      </View>
      {m.tipo !== 'MENSAGEM' && (
        <View style={styles.etiqueta}>
          <Ionicons name={t.icone as any} size={14} color={t.cor} />
          <Text style={[styles.etiquetaTexto, { color: t.cor }]}>{t.rotulo}</Text>
        </View>
      )}
      <Text style={[fonte.corpo, m.resolvida && { color: cores.textoSuave }]}>{m.texto}</Text>
      <View style={styles.balaoRodape}>
        {acompanha && (
          <Pressable disabled={!podeResolver} onPress={onResolver} hitSlop={8} style={styles.resolver}>
            <Ionicons
              name={m.resolvida ? 'checkmark-circle' : 'ellipse-outline'}
              size={16}
              color={m.resolvida ? cores.sucesso : cores.textoSuave}
            />
            <Text style={[styles.hora, m.resolvida && { color: cores.sucesso }]}>
              {m.resolvida ? 'Resolvido' : podeResolver ? 'Marcar resolvido' : 'Em aberto'}
            </Text>
          </Pressable>
        )}
        <Text style={styles.hora}>{formatarHora(m.criadaEm)}</Text>
      </View>
    </View>
  );
}

function formatarHora(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hoje = new Date();
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === hoje.toDateString() ? hora : `${d.toLocaleDateString('pt-BR')} ${hora}`;
}

const styles = StyleSheet.create({
  filtros: { flexDirection: 'row', gap: espaco.sm, paddingHorizontal: espaco.lg, paddingTop: espaco.sm },
  filtro: {
    paddingHorizontal: espaco.md,
    paddingVertical: 6,
    borderRadius: raio.pill,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  filtroAtivo: { backgroundColor: cores.grafite, borderColor: cores.grafite },
  filtroTexto: { fontWeight: '600', color: cores.texto },
  erro: { color: cores.perigo, paddingHorizontal: espaco.lg, paddingTop: espaco.sm },
  balao: {
    maxWidth: '86%',
    borderRadius: raio.lg,
    padding: espaco.md,
    marginBottom: espaco.sm,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  balaoTopo: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 2 },
  autor: { fontWeight: '700', fontSize: 14 },
  papel: { fontSize: 12, color: cores.textoSuave },
  etiqueta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  etiquetaTexto: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  balaoRodape: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, gap: espaco.md },
  resolver: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hora: { fontSize: 11, color: cores.textoSuave, marginLeft: 'auto' },
  rodape: {
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    backgroundColor: cores.cartao,
    padding: espaco.sm,
    paddingBottom: espaco.md,
  },
  tipos: { flexDirection: 'row', gap: 6, marginBottom: espaco.sm },
  tipo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: raio.pill,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  tipoTexto: { fontSize: 12, fontWeight: '700' },
  entrada: { flexDirection: 'row', alignItems: 'flex-end', gap: espaco.sm },
  campo: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: cores.fundo,
    borderRadius: 22,
    paddingHorizontal: espaco.lg,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 15,
    color: cores.texto,
  },
  enviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
