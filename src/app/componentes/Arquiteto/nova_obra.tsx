import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Share, StyleSheet, Text, View } from 'react-native';
import { criarObra, ErroApi } from '../../../ui/api';
import { Botao, Campo, Cartao, Opcoes, Tela } from '../../../ui/componentes';
import { definirSessao, Obra } from '../../../ui/sessao';
import { cores, espaco, fonte, raio } from '../../../ui/theme';

const TIPOS = [
  { valor: 'Casa', rotulo: 'Casa' },
  { valor: 'Edifício', rotulo: 'Edifício' },
  { valor: 'Projeto Diferente', rotulo: 'Outro projeto' },
];

export default function NovaObra() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [area, setArea] = useState('');
  const [dias, setDias] = useState('');
  const [tipo, setTipo] = useState('Casa');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [criada, setCriada] = useState<Obra | null>(null);

  const handleCriarObra = async () => {
    const areaNum = Number(area.replace(',', '.'));
    const diasNum = Number(dias);
    if (!nome.trim() || !area || !dias) {
      setErro('Preencha nome, área e prazo.');
      return;
    }
    if (!(areaNum > 0) || !Number.isInteger(diasNum) || diasNum <= 0) {
      setErro('Área e prazo devem ser números maiores que zero.');
      return;
    }
    setErro('');
    setCarregando(true);
    try {
      const obra = await criarObra({
        nome: nome.trim(),
        metragem: Math.round(areaNum),
        dias: diasNum,
        tipoProjeto: tipo,
      });
      definirSessao({ obra });
      setCriada(obra);
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Erro ao salvar a obra.');
    } finally {
      setCarregando(false);
    }
  };

  if (criada) {
    const compartilhar = () =>
      Share.share({
        message:
          `Obra "${criada.nome}" no ObraSync\n\n` +
          `Mestre de obras: use o código ${criada.codigoMestre}\n` +
          `Cliente: use o código ${criada.codigoCliente}`,
      });
    return (
      <Tela titulo="Obra criada">
        <Text style={[fonte.titulo, { marginBottom: espaco.sm }]}>{criada.nome}</Text>
        <Text style={[fonte.legenda, { marginBottom: espaco.lg }]}>
          Envie estes códigos para quem vai participar da obra. Eles entram no app com o código, sem precisar de conta.
        </Text>
        <Codigo rotulo="Mestre de obras" codigo={criada.codigoMestre} cor={cores.primaria} />
        <Codigo rotulo="Cliente" codigo={criada.codigoCliente} cor={cores.sucesso} />
        <Botao titulo="Compartilhar códigos" icone="share-social-outline" variante="secundario" onPress={compartilhar} />
        <Botao titulo="Ir para a obra" icone="arrow-forward" onPress={() => router.replace('/ArquitetoHome')} />
      </Tela>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Tela voltar titulo="Nova obra">
        <Campo rotulo="Nome da obra" placeholder="Ex: Casa da Praia" value={nome} onChangeText={setNome} />
        <View style={{ flexDirection: 'row', gap: espaco.md }}>
          <View style={{ flex: 1 }}>
            <Campo rotulo="Área (m²)" placeholder="120" keyboardType="numeric" value={area} onChangeText={setArea} />
          </View>
          <View style={{ flex: 1 }}>
            <Campo rotulo="Prazo (dias)" placeholder="180" keyboardType="number-pad" value={dias} onChangeText={setDias} />
          </View>
        </View>
        <Text style={[fonte.corpo, { fontWeight: '600', marginBottom: 6 }]}>Tipo de projeto</Text>
        <Opcoes opcoes={TIPOS} valor={tipo} onChange={setTipo} />
        {erro ? <Text style={{ color: cores.perigo, marginBottom: espaco.sm }}>{erro}</Text> : null}
        <Botao titulo="Criar obra" icone="checkmark-circle-outline" onPress={handleCriarObra} carregando={carregando} />
      </Tela>
    </KeyboardAvoidingView>
  );
}

function Codigo({ rotulo, codigo, cor }: { rotulo: string; codigo?: string; cor: string }) {
  return (
    <Cartao estilo={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text style={fonte.corpo}>{rotulo}</Text>
      <View style={[styles.codigo, { borderColor: cor }]}>
        <Text selectable style={[styles.codigoTexto, { color: cor }]}>
          {codigo ?? '—'}
        </Text>
      </View>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  codigo: { borderWidth: 2, borderRadius: raio.sm, paddingHorizontal: espaco.md, paddingVertical: 6 },
  codigoTexto: { fontSize: 20, fontWeight: '800', letterSpacing: 2 },
});
