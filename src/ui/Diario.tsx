import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { criarRegistroDiario, ErroApi, excluirRegistroDiario, listarDiario, listarEtapas, RegistroDiario } from './api';
import { Botao, Campo, Cartao, Opcoes, Vazio } from './componentes';
import { avisar, confirmar } from './confirmar';
import { useSessao } from './sessao';
import { cores, espaco, fonte, papeis, raio } from './theme';

// Diário de obra: o mestre (ou o arquiteto) registra o que foi feito no dia, com foto.
// O cliente acompanha as fotos sem precisar ir até a obra.
export default function DiarioObra() {
  const { obra, nome, papel } = useSessao();
  const podeEscrever = papel === 'ARQUITETO' || papel === 'MESTRE';
  const [registros, setRegistros] = useState<RegistroDiario[]>([]);
  const [etapas, setEtapas] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [abrirForm, setAbrirForm] = useState(false);
  const [texto, setTexto] = useState('');
  const [etapa, setEtapa] = useState('');
  const [foto, setFoto] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [ampliada, setAmpliada] = useState<string | null>(null);
  const [soFotos, setSoFotos] = useState<'TODOS' | 'FOTOS'>('TODOS');

  const carregar = useCallback(async () => {
    if (!obra) return;
    setErro('');
    try {
      const [lista, etps] = await Promise.all([listarDiario(obra.id), listarEtapas().catch(() => [])]);
      setRegistros(lista ?? []);
      const nomes = (etps ?? []).sort((a, b) => a.etapa - b.etapa).map((e) => e.nomeEtapa);
      setEtapas(nomes);
      const atual = (etps ?? []).find((e) => !e.concluida);
      setEtapa((x) => x || atual?.nomeEtapa || '');
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Erro ao carregar o diário.');
    } finally {
      setCarregando(false);
    }
  }, [obra]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const escolherFoto = async (camera: boolean) => {
    try {
      if (camera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          avisar('Sem permissão', 'Libere o acesso à câmera para tirar a foto.');
          return;
        }
      }
      const opcoes: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        quality: 0.35,
        base64: true,
        allowsEditing: true,
        aspect: [4, 3],
      };
      const r = camera ? await ImagePicker.launchCameraAsync(opcoes) : await ImagePicker.launchImageLibraryAsync(opcoes);
      if (r.canceled || !r.assets?.length) return;
      const a = r.assets[0];
      if (a.base64) {
        setFoto(`data:${a.mimeType || 'image/jpeg'};base64,${a.base64}`);
      } else if (a.uri?.startsWith('data:image/')) {
        setFoto(a.uri);
      }
    } catch {
      avisar('Erro', 'Não foi possível abrir as fotos.');
    }
  };

  const salvar = async () => {
    if (!obra || !papel) return;
    if (!texto.trim()) {
      avisar('Falta o texto', 'Escreva o que foi feito hoje.');
      return;
    }
    setSalvando(true);
    try {
      const novo = await criarRegistroDiario({
        obraId: obra.id,
        autorNome: nome || papeis[papel].nome,
        papel,
        texto: texto.trim(),
        etapa: etapa || null,
        foto,
      });
      setRegistros((l) => [novo, ...l]);
      setTexto('');
      setFoto(null);
      setAbrirForm(false);
    } catch (e) {
      avisar('Erro', e instanceof ErroApi ? e.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  const remover = (r: RegistroDiario) =>
    confirmar('Apagar registro?', r.texto.slice(0, 80), 'Apagar', async () => {
      try {
        await excluirRegistroDiario(r.id);
        setRegistros((l) => l.filter((x) => x.id !== r.id));
      } catch (e) {
        avisar('Erro', e instanceof ErroApi ? e.message : 'Não foi possível apagar.');
      }
    }, true);

  if (!obra) return <Vazio icone="images-outline" titulo="Nenhuma obra aberta" />;

  const visiveis = soFotos === 'FOTOS' ? registros.filter((r) => r.foto) : registros;

  return (
    <>
      <ScrollView
        contentContainerStyle={{ padding: espaco.lg, paddingBottom: espaco.xxl }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={false} onRefresh={carregar} />}
      >
        {podeEscrever &&
          (abrirForm ? (
            <Cartao>
              <Text style={[fonte.subtitulo, { marginBottom: espaco.md }]}>Registro de hoje</Text>
              <Campo
                rotulo="O que foi feito"
                placeholder="Ex: Terminamos o reboco da sala e começamos a cozinha."
                value={texto}
                onChangeText={setTexto}
                multiline
                style={{ minHeight: 90, paddingTop: 12, textAlignVertical: 'top' }}
              />
              {etapas.length > 0 && (
                <>
                  <Text style={styles.rotulo}>Etapa</Text>
                  <Opcoes opcoes={etapas.map((e) => ({ valor: e, rotulo: e }))} valor={etapa} onChange={setEtapa} />
                </>
              )}
              {foto ? (
                <View>
                  <Image source={{ uri: foto }} style={styles.previa} />
                  <Pressable onPress={() => setFoto(null)} style={styles.tirarFoto} accessibilityLabel="Remover foto">
                    <Ionicons name="close" size={18} color={cores.branco} />
                  </Pressable>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', gap: espaco.sm }}>
                  <Botao titulo="Câmera" icone="camera-outline" variante="secundario" onPress={() => escolherFoto(true)} estilo={{ flex: 1 }} />
                  <Botao titulo="Galeria" icone="image-outline" variante="secundario" onPress={() => escolherFoto(false)} estilo={{ flex: 1 }} />
                </View>
              )}
              <View style={{ flexDirection: 'row', gap: espaco.sm, marginTop: espaco.sm }}>
                <Botao titulo="Cancelar" variante="fantasma" onPress={() => setAbrirForm(false)} estilo={{ flex: 1 }} />
                <Botao titulo="Salvar" icone="checkmark" onPress={salvar} carregando={salvando} estilo={{ flex: 1 }} />
              </View>
            </Cartao>
          ) : (
            <Botao titulo="Novo registro com foto" icone="camera-outline" onPress={() => setAbrirForm(true)} />
          ))}

        <View style={{ marginTop: espaco.md }}>
          <Opcoes
            opcoes={[
              { valor: 'TODOS', rotulo: `Tudo (${registros.length})` },
              { valor: 'FOTOS', rotulo: `Só fotos (${registros.filter((r) => r.foto).length})` },
            ]}
            valor={soFotos}
            onChange={setSoFotos}
          />
        </View>

        {carregando ? (
          <ActivityIndicator color={cores.primaria} style={{ marginTop: espaco.xl }} />
        ) : erro ? (
          <Vazio icone="cloud-offline-outline" titulo="Não deu para carregar" texto={erro} />
        ) : visiveis.length === 0 ? (
          <Vazio
            icone="images-outline"
            titulo="Diário vazio"
            texto={podeEscrever ? 'Registre o dia com uma foto. A equipe e o cliente acompanham por aqui.' : 'Quando a equipe registrar o dia, as fotos aparecem aqui.'}
          />
        ) : soFotos === 'FOTOS' ? (
          <View style={styles.grade}>
            {visiveis.map((r) => (
              <Pressable key={r.id} onPress={() => setAmpliada(r.foto!)} style={styles.miniatura}>
                <Image source={{ uri: r.foto! }} style={StyleSheet.absoluteFill} />
              </Pressable>
            ))}
          </View>
        ) : (
          visiveis.map((r) => (
            <Cartao key={r.id} estilo={{ padding: 0, overflow: 'hidden' }}>
              {r.foto ? (
                <Pressable onPress={() => setAmpliada(r.foto!)}>
                  <Image source={{ uri: r.foto }} style={styles.foto} />
                </Pressable>
              ) : null}
              <View style={{ padding: espaco.md }}>
                <View style={styles.linha}>
                  <Text style={[styles.autor, { color: papeis[r.papel]?.cor ?? cores.texto }]}>{r.autorNome}</Text>
                  <Text style={fonte.legenda}>{formatarData(r.criadoEm)}</Text>
                </View>
                {r.etapa ? <Text style={styles.etapa}>{r.etapa}</Text> : null}
                <Text style={fonte.corpo}>{r.texto}</Text>
                {papel === 'ARQUITETO' && (
                  <Pressable onPress={() => remover(r)} hitSlop={8} style={{ alignSelf: 'flex-end', marginTop: 6 }}>
                    <Ionicons name="trash-outline" size={18} color={cores.perigo} />
                  </Pressable>
                )}
              </View>
            </Cartao>
          ))
        )}
      </ScrollView>

      <Modal visible={!!ampliada} transparent animationType="fade" onRequestClose={() => setAmpliada(null)}>
        <Pressable style={styles.fundoModal} onPress={() => setAmpliada(null)}>
          {ampliada ? <Image source={{ uri: ampliada }} style={styles.ampliada} resizeMode="contain" /> : null}
          <Text style={{ color: cores.branco, marginTop: espaco.md }}>Toque para fechar</Text>
        </Pressable>
      </Modal>
    </>
  );
}

export function formatarData(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

const styles = StyleSheet.create({
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  previa: { width: '100%', aspectRatio: 4 / 3, borderRadius: raio.md, marginBottom: espaco.sm },
  tirarFoto: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  foto: { width: '100%', aspectRatio: 4 / 3, backgroundColor: cores.borda },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  autor: { fontWeight: '700' },
  etapa: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '700',
    color: cores.primaria,
    backgroundColor: cores.primariaClara,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: raio.pill,
    marginBottom: 6,
    overflow: 'hidden',
  },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  miniatura: { width: '32%', aspectRatio: 1, borderRadius: raio.sm, overflow: 'hidden', backgroundColor: cores.borda },
  fundoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', alignItems: 'center', justifyContent: 'center', padding: espaco.lg },
  ampliada: { width: '100%', height: '75%' },
});
