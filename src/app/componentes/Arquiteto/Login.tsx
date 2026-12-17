import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { entrar, ErroApi } from '../../../ui/api';
import { Botao, Campo, Tela } from '../../../ui/componentes';
import { definirSessao } from '../../../ui/sessao';
import { cores, espaco, fonte } from '../../../ui/theme';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const tentativasLogin = useRef(0);

  const handleLogin = async () => {
    if (!email.trim() || !senha) {
      setErro('Preencha email e senha.');
      return;
    }
    setErro('');
    setCarregando(true);
    try {
      const data = await entrar(email.trim(), senha);
      tentativasLogin.current = 0;
      definirSessao({ nome: data.nome || email.split('@')[0], papel: 'ARQUITETO', obra: null });
      router.replace('/componentes/Arquiteto/explorer');
    } catch (e) {
      tentativasLogin.current++;
      setErro(e instanceof ErroApi ? e.message : 'Não foi possível entrar.');
      if (tentativasLogin.current >= 3) {
        router.push('/componentes/Home/TelaError');
        tentativasLogin.current = 0;
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Tela voltar titulo="">
        <View style={styles.topo}>
          <Image source={require('../../page/img/logo.png')} style={styles.logo} />
          <Text style={fonte.titulo}>Entrar como arquiteto</Text>
          <Text style={fonte.legenda}>Use o email e a senha do seu cadastro</Text>
        </View>

        <Campo
          rotulo="Email"
          placeholder="voce@email.com"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />
        <Campo
          rotulo="Senha"
          placeholder="Sua senha"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          onSubmitEditing={handleLogin}
          erro={erro}
        />

        <Botao titulo="Entrar" icone="log-in-outline" onPress={handleLogin} carregando={carregando} />
        <Botao
          titulo="Criar conta"
          variante="fantasma"
          onPress={() => router.push('/componentes/cadastro')}
        />
      </Tela>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: 'center', marginBottom: espaco.xl, gap: 4 },
  logo: { width: 72, height: 72, borderRadius: 18, marginBottom: espaco.md, backgroundColor: cores.primaria },
});
