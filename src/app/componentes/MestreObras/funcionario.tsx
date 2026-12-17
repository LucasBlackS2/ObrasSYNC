import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { enviarMensagem, ErroApi } from '../../../ui/api';
import { Botao, Campo, Opcoes, Tela } from '../../../ui/componentes';
import { useSessao } from '../../../ui/sessao';
import { cores, espaco, fonte } from '../../../ui/theme';

const URGENCIAS = [
  { valor: 'Normal', rotulo: 'Normal' },
  { valor: 'Para esta semana', rotulo: 'Esta semana' },
  { valor: 'URGENTE', rotulo: 'Urgente' },
];

// Pedido de material do mestre de obras: vai direto para o mural da obra.
export default function SolicitarMaterial() {
  const router = useRouter();
  const { obra, nome, papel } = useSessao();
  const [material, setMaterial] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [unidade, setUnidade] = useState('');
  const [preco, setPreco] = useState('');
  const [urgencia, setUrgencia] = useState('Normal');
  const [obs, setObs] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleEnviar = async () => {
    if (!obra || !papel) {
      setErro('Entre numa obra primeiro.');
      return;
    }
    if (!material.trim() || !quantidade.trim()) {
      setErro('Informe o material e a quantidade.');
      return;
    }
    const partes = [
      `${quantidade.trim()} ${unidade.trim()} de ${material.trim()}`.replace(/\s+/g, ' '),
      preco.trim() ? `Preço estimado: R$ ${preco.trim()} cada` : '',
      `Urgência: ${urgencia}`,
      obs.trim() ? `Obs.: ${obs.trim()}` : '',
    ].filter(Boolean);
    setErro('');
    setEnviando(true);
    try {
      await enviarMensagem({
        obraId: obra.id,
        autorNome: nome || 'Mestre de obras',
        papel,
        tipo: 'PEDIDO_MATERIAL',
        texto: partes.join('\n'),
      });
      router.replace('/obra-mural');
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Não foi possível enviar o pedido.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Tela voltar titulo="Pedir material">
        <Text style={[fonte.legenda, { marginBottom: espaco.lg }]}>
          O pedido aparece no mural da obra para o arquiteto, que pode marcar como resolvido quando comprar.
        </Text>
        <Campo rotulo="Material" placeholder="Ex: Areia fina" value={material} onChangeText={setMaterial} />
        <View style={{ flexDirection: 'row', gap: espaco.md }}>
          <View style={{ flex: 1 }}>
            <Campo rotulo="Quantidade" placeholder="10" keyboardType="decimal-pad" value={quantidade} onChangeText={setQuantidade} />
          </View>
          <View style={{ flex: 1 }}>
            <Campo rotulo="Unidade" placeholder="m³, kg, saco" value={unidade} onChangeText={setUnidade} />
          </View>
        </View>
        <Campo rotulo="Preço por unidade (opcional)" placeholder="85,00" keyboardType="decimal-pad" value={preco} onChangeText={setPreco} />
        <Text style={[fonte.corpo, { fontWeight: '600', marginBottom: 6 }]}>Urgência</Text>
        <Opcoes opcoes={URGENCIAS} valor={urgencia} onChange={setUrgencia} />
        <Campo rotulo="Observação (opcional)" placeholder="Ex: entregar pelo portão dos fundos" value={obs} onChangeText={setObs} multiline />
        {erro ? <Text style={{ color: cores.perigo, marginBottom: espaco.sm }}>{erro}</Text> : null}
        <Botao titulo="Enviar pedido" icone="send-outline" onPress={handleEnviar} carregando={enviando} />
      </Tela>
    </KeyboardAvoidingView>
  );
}
