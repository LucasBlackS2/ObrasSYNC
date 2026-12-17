import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { ErroApi, excluirFuncionario, Funcionario, listarFuncionarios } from '../../ui/api';
import { Cartao, Secao } from '../../ui/componentes';
import Painel from '../../ui/Painel';
import { cores, espaco, fonte } from '../../ui/theme';

export default function GerenciarObra() {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);

  useFocusEffect(
    useCallback(() => {
      listarFuncionarios()
        .then((l) => setFuncionarios(l ?? []))
        .catch(() => setFuncionarios([]));
    }, []),
  );

  const remover = (f: Funcionario) =>
    Alert.alert('Remover funcionário?', f.nome, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await excluirFuncionario(f.id);
            setFuncionarios((l) => l.filter((x) => x.id !== f.id));
          } catch (e) {
            Alert.alert('Erro', e instanceof ErroApi ? e.message : 'Não foi possível remover.');
          }
        },
      },
    ]);

  return (
    <Painel
      atalhos={[
        { titulo: 'Mural da obra', icone: 'chatbubbles-outline', rota: '/Mural' },
        { titulo: 'Materiais', icone: 'cube-outline', rota: '/Material' },
        { titulo: 'Cronograma', icone: 'calendar-outline', rota: '/Cronograma' },
        { titulo: 'Novo funcionário', icone: 'person-add-outline', rota: '/componentes/Arquiteto/CadastroFuncionatio' },
      ]}
      extra={
        <>
          <Secao titulo={`Equipe (${funcionarios.length})`} />
          {funcionarios.length === 0 ? (
            <Text style={fonte.legenda}>Nenhum funcionário cadastrado ainda.</Text>
          ) : (
            funcionarios.map((f) => (
              <Cartao key={f.id} estilo={styles.func}>
                <View style={styles.avatar}>
                  <Text style={styles.inicial}>{f.nome.trim().charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[fonte.corpo, { fontWeight: '700' }]}>{f.nome}</Text>
                  <Text style={fonte.legenda}>
                    {f.cargo}
                    {f.idade ? ` • ${f.idade} anos` : ''}
                  </Text>
                </View>
                <Pressable accessibilityLabel={`Remover ${f.nome}`} hitSlop={10} onPress={() => remover(f)}>
                  <Ionicons name="trash-outline" size={20} color={cores.perigo} />
                </Pressable>
              </Cartao>
            ))
          )}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  func: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, padding: espaco.md },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inicial: { fontSize: 18, fontWeight: '800', color: cores.primaria },
});
