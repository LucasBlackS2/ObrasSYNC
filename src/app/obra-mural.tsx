import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho } from '../ui/componentes';
import Mural from '../ui/Mural';
import { useSessao } from '../ui/sessao';
import { cores } from '../ui/theme';

// Mural aberto a partir das telas do mestre de obras e do cliente.
export default function MuralScreen() {
  const { obra } = useSessao();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right', 'bottom']}>
      <Cabecalho voltar titulo={obra ? `Mural • ${obra.nome}` : 'Mural da obra'} />
      <Mural />
    </SafeAreaView>
  );
}
