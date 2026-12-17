import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text } from 'react-native';
import { cadastrarFuncionario, ErroApi } from '../../../ui/api';
import { Botao, Campo, Opcoes, Tela } from '../../../ui/componentes';
import { cores, espaco, fonte } from '../../../ui/theme';

const CARGOS = ['Pedreiro', 'Servente', 'Eletricista', 'Encanador', 'Pintor', 'Carpinteiro'];

export default function Funcionario() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [cargo, setCargo] = useState('');
  const [sexo, setSexo] = useState<'MASCULINO' | 'FEMININO' | ''>('');
  const [idade, setIdade] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    const idadeNum = parseInt(idade, 10);
    if (!nome.trim() || !cargo.trim() || !sexo || !idade) {
      setErro('Preencha todos os campos.');
      return;
    }
    if (!(idadeNum >= 14 && idadeNum <= 100)) {
      setErro('Digite uma idade válida.');
      return;
    }
    setErro('');
    setSalvando(true);
    try {
      await cadastrarFuncionario({ nome: nome.trim(), cargo: cargo.trim(), sexo, idade: idadeNum });
      router.back();
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Não foi possível cadastrar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Tela voltar titulo="Novo funcionário">
        <Campo rotulo="Nome completo" placeholder="Ex: João da Silva" value={nome} onChangeText={setNome} />
        <Campo rotulo="Cargo" placeholder="Ex: Pedreiro" value={cargo} onChangeText={setCargo} />
        <Opcoes
          opcoes={CARGOS.map((c) => ({ valor: c, rotulo: c }))}
          valor={cargo}
          onChange={setCargo}
        />
        <Text style={[fonte.corpo, { fontWeight: '600', marginBottom: 6 }]}>Sexo</Text>
        <Opcoes
          opcoes={[
            { valor: 'MASCULINO', rotulo: 'Masculino' },
            { valor: 'FEMININO', rotulo: 'Feminino' },
          ]}
          valor={sexo}
          onChange={setSexo}
        />
        <Campo rotulo="Idade" placeholder="Ex: 35" keyboardType="number-pad" value={idade} onChangeText={setIdade} />
        {erro ? <Text style={{ color: cores.perigo, marginBottom: espaco.sm }}>{erro}</Text> : null}
        <Botao titulo="Cadastrar" icone="person-add-outline" onPress={salvar} carregando={salvando} />
      </Tela>
    </KeyboardAvoidingView>
  );
}
