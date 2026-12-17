import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarraProgresso } from './componentes';
import { formatarData } from './Diario';
import { useResumo } from './resumo';
import { useSessao } from './sessao';
import { cores, espaco, fonte, raio } from './theme';

// Fotos recentes do diário em faixa horizontal.
export function FotosRecentes({ fotos, rota }: { fotos: { id: number; foto?: string | null; criadoEm: string; texto: string }[]; rota: string }) {
  const router = useRouter();
  const comFoto = fotos.filter((f) => f.foto).slice(0, 8);
  if (!comFoto.length) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: espaco.sm }}>
      {comFoto.map((f) => (
        <Pressable key={f.id} onPress={() => router.push(rota as any)} style={styles.foto}>
          <Image source={{ uri: f.foto! }} style={StyleSheet.absoluteFill} />
          <View style={styles.legendaFoto}>
            <Text style={styles.legendaTexto} numberOfLines={1}>
              {formatarData(f.criadoEm)}
            </Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

// Cartão "Sua obra hoje" no topo do mural do cliente: etapa atual, andamento e últimas fotos.
export default function ResumoObra() {
  const { obra } = useSessao();
  const { resumo } = useResumo(obra?.id);
  const [aberto, setAberto] = useState(true);
  if (!obra || !resumo) return null;

  const atual = resumo.etapas.find((e) => !e.concluida);
  const ultimo = resumo.diario[0];

  return (
    <View style={styles.caixa}>
      <Pressable style={styles.topo} onPress={() => setAberto((a) => !a)} accessibilityRole="button">
        <Ionicons name="home-outline" size={18} color={cores.primaria} />
        <Text style={[fonte.corpo, { fontWeight: '700', flex: 1 }]}>Sua obra hoje • {resumo.progressoEtapas}%</Text>
        <Ionicons name={aberto ? 'chevron-up' : 'chevron-down'} size={18} color={cores.textoSuave} />
      </Pressable>
      {aberto && (
        <View style={{ gap: espaco.sm }}>
          <BarraProgresso valor={resumo.progressoEtapas} />
          <Text style={fonte.legenda}>
            {atual ? `Etapa atual: ${atual.nomeEtapa}` : 'Todas as etapas concluídas'} •{' '}
            {resumo.etapas.filter((e) => e.concluida).length}/{resumo.etapas.length} etapas
          </Text>
          {ultimo ? (
            <Text style={fonte.corpo} numberOfLines={2}>
              <Text style={{ fontWeight: '700' }}>Último registro: </Text>
              {ultimo.texto}
            </Text>
          ) : null}
          <FotosRecentes fotos={resumo.diario} rota="/obra-diario" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: {
    marginHorizontal: espaco.lg,
    marginTop: espaco.sm,
    padding: espaco.md,
    borderRadius: raio.lg,
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    gap: espaco.sm,
  },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  foto: { width: 120, height: 90, borderRadius: raio.md, overflow: 'hidden', backgroundColor: cores.borda },
  legendaFoto: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 6, paddingVertical: 2 },
  legendaTexto: { color: cores.branco, fontSize: 11 },
});
