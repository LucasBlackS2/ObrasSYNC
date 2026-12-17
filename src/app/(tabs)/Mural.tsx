import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho } from '../../ui/componentes';
import Mural from '../../ui/Mural';
import { useSessao } from '../../ui/sessao';
import { cores } from '../../ui/theme';

export default function MuralTab() {
  const { obra } = useSessao();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right']}>
      <Cabecalho titulo={obra ? `Mural • ${obra.nome}` : 'Mural da obra'} />
      <Mural />
    </SafeAreaView>
  );
}
