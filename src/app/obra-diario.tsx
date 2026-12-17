import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho } from '../ui/componentes';
import DiarioObra from '../ui/Diario';
import { cores } from '../ui/theme';

// Diário aberto pelo mestre de obras ou pelo cliente.
export default function DiarioPilha() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right']}>
      <Cabecalho voltar titulo="Diário de obra" />
      <DiarioObra />
    </SafeAreaView>
  );
}
