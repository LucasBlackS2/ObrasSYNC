import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text } from 'react-native';
import { cadastrarUsuario, entrar, ErroApi } from '../../ui/api';
import { Botao, Campo, Tela } from '../../ui/componentes';
import { definirSessao } from '../../ui/sessao';
import { espaco, fonte } from '../../ui/theme';

export default function Cadastro() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleCadastro = async () => {
    if (!nome.trim() || !email.trim() || !senha) {
      setErro('Preencha todos os campos.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErro('Digite um email válido.');
      return;
    }
    if (senha.length < 4) {
      setErro('A senha precisa ter pelo menos 4 caracteres.');
      return;
    }
    setErro('');
    setCarregando(true);
    try {
      await cadastrarUsuario(nome.trim(), email.trim(), senha);
      const login = await entrar(email.trim(), senha);
      definirSessao({ nome: login.nome || nome.trim(), papel: 'ARQUITETO', obra: null });
      router.replace('/componentes/Arquiteto/explorer');
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Não foi possível cadastrar.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Tela voltar titulo="Criar conta">
        <Text style={[fonte.legenda, { marginBottom: espaco.lg }]}>
          A conta é do arquiteto. O mestre de obras e o cliente entram depois com o código da obra.
        </Text>
        <Campo rotulo="Nome completo" placeholder="Seu nome" value={nome} onChangeText={setNome} />
        <Campo
          rotulo="Email"
          placeholder="voce@email.com"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <Campo
          rotulo="Senha"
          placeholder="Mínimo de 4 caracteres"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          erro={erro}
        />
        <Botao titulo="Criar conta" icone="person-add-outline" onPress={handleCadastro} carregando={carregando} />
      </Tela>
    </KeyboardAvoidingView>
  );
}
