import React from 'react';
import Painel from '../../../ui/Painel';

export default function PainelMestre() {
  return (
    <Painel
      atalhos={[
        { titulo: 'Mural da obra', icone: 'chatbubbles-outline', rota: '/obra-mural' },
        { titulo: 'Pedir material', icone: 'cart-outline', rota: '/componentes/MestreObras/funcionario' },
        { titulo: 'Cronograma', icone: 'calendar-outline', rota: '/obra-cronograma', destaque: 'Marque as etapas feitas' },
        { titulo: 'Materiais', icone: 'cube-outline', rota: '/obra-materiais' },
      ]}
    />
  );
}
