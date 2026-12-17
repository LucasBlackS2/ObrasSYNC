import React from 'react';
import Painel from '../../../ui/Painel';

export default function PainelCliente() {
  return (
    <Painel
      atalhos={[
        { titulo: 'Falar com a equipe', icone: 'chatbubbles-outline', rota: '/obra-mural' },
        { titulo: 'Fotos da obra', icone: 'images-outline', rota: '/obra-diario' },
        { titulo: 'Cronograma', icone: 'calendar-outline', rota: '/obra-cronograma' },
        { titulo: 'Gastos com material', icone: 'cube-outline', rota: '/obra-materiais' },
        { titulo: 'Orçamento', icone: 'document-text-outline', rota: '/obra-orcamento' },
      ]}
    />
  );
}
