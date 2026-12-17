import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tela } from '../ui/componentes';
import { cores, espaco, fonte, papeis, Papel, raio, sombra } from '../ui/theme';

const destinos: Record<Papel, { rota: string; descricao: string }> = {
  ARQUITETO: { rota: '/componentes/Arquiteto/Login', descricao: 'Crie obras, materiais, cronograma e equipe' },
  MESTRE: { rota: '/componentes/MestreObras/codigoMestre', descricao: 'Entre com o código da obra e fale com a equipe' },
  CLIENTE: { rota: '/componentes/cliente/codigoCliente', descricao: 'Acompanhe o andamento da sua obra' },
};

export default function SelecionarPerfil() {
  const router = useRouter();

  return (
    <Tela>
      <View style={styles.topo}>
        <Image source={require('./page/img/logo.png')} style={styles.logo} />
        <Text style={styles.nome}>
          Obra<Text style={{ color: cores.primaria }}>Sync</Text>
        </Text>
        <Text style={[fonte.legenda, { textAlign: 'center' }]}>Quem está usando o app?</Text>
      </View>

      {(Object.keys(destinos) as Papel[]).map((papel) => {
        const info = papeis[papel];
        return (
          <Pressable
            key={papel}
            accessibilityRole="button"
            onPress={() => router.push(destinos[papel].rota as any)}
            style={({ pressed }) => [styles.opcao, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}
          >
            <View style={[styles.icone, { backgroundColor: info.corClara }]}>
              <Ionicons name={info.icone as any} size={26} color={info.cor} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={fonte.subtitulo}>{info.nome}</Text>
              <Text style={fonte.legenda}>{destinos[papel].descricao}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#9AA3AF" />
          </Pressable>
        );
      })}
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: 'center', marginTop: espaco.xl, marginBottom: espaco.xl },
  logo: { width: 96, height: 96, borderRadius: 24 },
  nome: { marginTop: espaco.md, fontSize: 30, fontWeight: '800', color: cores.grafite },
  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    backgroundColor: cores.cartao,
    borderRadius: raio.lg,
    padding: espaco.lg,
    marginBottom: espaco.md,
    ...sombra,
  },
  icone: { width: 52, height: 52, borderRadius: raio.md, alignItems: 'center', justifyContent: 'center' },
});
