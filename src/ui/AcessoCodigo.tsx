import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { acessarComCodigo, ErroApi } from './api';
import { Botao, Campo, Tela } from './componentes';
import { definirSessao } from './sessao';
import { espaco, fonte, papeis, Papel, raio } from './theme';

const DESTINO: Record<Exclude<Papel, 'ARQUITETO'>, string> = {
  MESTRE: '/componentes/MestreObras/Mestre',
  CLIENTE: '/componentes/cliente/Cliente',
};

// Tela de entrada do mestre de obras e do cliente: nome + código que o arquiteto enviou.
export default function AcessoCodigo({ papel }: { papel: Exclude<Papel, 'ARQUITETO'> }) {
  const router = useRouter();
  const info = papeis[papel];
  const [nome, setNome] = useState('');
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const confirmar = async () => {
    if (!nome.trim() || !codigo.trim()) {
      setErro('Preencha seu nome e o código da obra.');
      return;
    }
    setErro('');
    setCarregando(true);
    try {
      const acesso = await acessarComCodigo(codigo);
      if (acesso.papel !== papel) {
        setErro(`Esse código é de ${papeis[acesso.papel].nome.toLowerCase()}. Volte e escolha o perfil certo.`);
        return;
      }
      definirSessao({ nome: nome.trim(), papel, obra: acesso.obra });
      router.replace(DESTINO[papel] as any);
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Código inválido.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Tela voltar>
        <View style={styles.topo}>
          <View style={[styles.icone, { backgroundColor: info.corClara }]}>
            <Ionicons name={info.icone as any} size={34} color={info.cor} />
          </View>
          <Text style={fonte.titulo}>{info.nome}</Text>
          <Text style={[fonte.legenda, { textAlign: 'center' }]}>
            Digite o código que o arquiteto enviou para você.
          </Text>
        </View>
        <Campo rotulo="Seu nome" placeholder="Como a equipe te chama" value={nome} onChangeText={setNome} />
        <Campo
          rotulo="Código da obra"
          placeholder={papel === 'MESTRE' ? 'Ex: M48213' : 'Ex: C90377'}
          autoCapitalize="characters"
          autoCorrect={false}
          value={codigo}
          onChangeText={setCodigo}
          onSubmitEditing={confirmar}
          erro={erro}
          style={{ letterSpacing: 2, fontWeight: '700' }}
        />
        <Botao titulo="Entrar na obra" icone="enter-outline" onPress={confirmar} carregando={carregando} />
      </Tela>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: 'center', gap: 6, marginBottom: espaco.xl },
  icone: { width: 72, height: 72, borderRadius: raio.lg, alignItems: 'center', justifyContent: 'center', marginBottom: espaco.sm },
});
