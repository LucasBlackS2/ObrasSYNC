import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho } from '../../ui/componentes';
import DiarioObra from '../../ui/Diario';
import { cores } from '../../ui/theme';

export default function DiarioTab() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right']}>
      <Cabecalho titulo="Diário de obra" />
      <DiarioObra />
    </SafeAreaView>
  );
}
