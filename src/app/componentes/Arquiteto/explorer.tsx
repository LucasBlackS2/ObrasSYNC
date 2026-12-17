import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErroApi, listarObras } from '../../../ui/api';
import { Botao, Vazio } from '../../../ui/componentes';
import { definirSessao, Obra, sair, useSessao } from '../../../ui/sessao';
import { cores, espaco, fonte, raio, sombra } from '../../../ui/theme';

export default function MinhasObrasScreen() {
  const router = useRouter();
  const { nome } = useSessao();
  const [obras, setObras] = useState<Obra[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setErro('');
    try {
      setObras(await listarObras());
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Erro ao carregar obras.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const abrir = (obra: Obra) => {
    definirSessao({ obra });
    router.push('/ArquitetoHome');
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={{ padding: espaco.lg }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={carregar} />}
      >
        <View style={styles.topo}>
          <View style={{ flex: 1 }}>
            <Text style={fonte.legenda}>Olá{nome ? `, ${nome}` : ''}</Text>
            <Text style={fonte.titulo}>Minhas obras</Text>
          </View>
          <Pressable
            accessibilityLabel="Sair"
            hitSlop={12}
            onPress={() => {
              sair();
              router.replace('/tela');
            }}
          >
            <Ionicons name="log-out-outline" size={26} color={cores.textoSuave} />
          </Pressable>
        </View>

        <Botao
          titulo="Nova obra"
          icone="add-circle-outline"
          onPress={() => router.push('/componentes/Arquiteto/nova_obra')}
        />

        {carregando ? (
          <ActivityIndicator color={cores.primaria} style={{ marginTop: espaco.xl }} />
        ) : erro ? (
          <Vazio icone="cloud-offline-outline" titulo="Não deu para carregar" texto={erro} />
        ) : obras.length === 0 ? (
          <Vazio
            icone="business-outline"
            titulo="Nenhuma obra ainda"
            texto="Crie a primeira obra e compartilhe o código com o mestre de obras e o cliente."
          />
        ) : (
          obras.map((obra) => (
            <Pressable
              key={obra.id}
              onPress={() => abrir(obra)}
              style={({ pressed }) => [styles.obra, pressed && { opacity: 0.9 }]}
            >
              <View style={styles.obraIcone}>
                <Ionicons
                  name={obra.tipoProjeto === 'Edifício' ? 'business-outline' : 'home-outline'}
                  size={24}
                  color={cores.primaria}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={fonte.subtitulo} numberOfLines={1}>
                  {obra.nome}
                </Text>
                <Text style={fonte.legenda}>
                  {obra.metragem} m² • {obra.dias} dias{obra.tipoProjeto ? ` • ${obra.tipoProjeto}` : ''}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="#9AA3AF" />
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  topo: { flexDirection: 'row', alignItems: 'center', marginBottom: espaco.lg },
  obra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    backgroundColor: cores.cartao,
    borderRadius: raio.lg,
    padding: espaco.lg,
    marginTop: espaco.md,
    ...sombra,
  },
  obraIcone: {
    width: 48,
    height: 48,
    borderRadius: raio.md,
    backgroundColor: cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
