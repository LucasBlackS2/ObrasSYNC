import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho } from '../../ui/componentes';
import CronogramaObra from '../../ui/Cronograma';
import { cores } from '../../ui/theme';

export default function CronogramaScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right']}>
      <Cabecalho titulo="Cronograma" />
      <CronogramaObra />
    </SafeAreaView>
  );
}
