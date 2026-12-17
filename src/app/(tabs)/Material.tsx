import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cabecalho } from '../../ui/componentes';
import MateriaisObra from '../../ui/Materiais';
import { cores } from '../../ui/theme';

export default function GerenciarMateriais() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.fundo }} edges={['top', 'left', 'right']}>
      <Cabecalho titulo="Materiais" />
      <MateriaisObra />
    </SafeAreaView>
  );
}
