import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho } from '../ui/componentes';
import MateriaisObra from '../ui/Materiais';
import { cores } from '../ui/theme';

// Materiais aberto pelo mestre de obras ou pelo cliente.
export default function MateriaisScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right']}>
      <Cabecalho voltar titulo="Materiais" />
      <MateriaisObra />
    </SafeAreaView>
  );
}
