import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho } from '../ui/componentes';
import CronogramaObra from '../ui/Cronograma';
import { cores } from '../ui/theme';

// Cronograma aberto pelo mestre de obras ou pelo cliente.
export default function CronogramaPilha() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right']}>
      <Cabecalho voltar titulo="Cronograma" />
      <CronogramaObra />
    </SafeAreaView>
  );
}
