import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { atualizarMaterial, ErroApi, Material } from './api';
import { avisar } from './confirmar';
import { linhaDe, nomeFase } from './orcamento';
import { cores, espaco, formatarReais, raio } from './theme';

const COLUNAS = [
  { titulo: 'Material', largura: 170 },
  { titulo: 'Fase', largura: 90 },
  { titulo: 'Qtd.', largura: 70 },
  { titulo: 'Usado', largura: 118 },
  { titulo: 'Saldo', largura: 70 },
  { titulo: 'Preço un.', largura: 90 },
  { titulo: 'Valor usado', largura: 110 },
  { titulo: 'Total', largura: 110 },
];

const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

// Planilha de materiais usados: quanto foi comprado, quanto já foi usado e quanto sobrou.
export default function Planilha({
  materiais,
  podeEditar,
  onAtualizar,
}: {
  materiais: Material[];
  podeEditar: boolean;
  onAtualizar: (m: Material) => void;
}) {
  const linhas = materiais.map(linhaDe);
  const total = linhas.reduce((t, l) => t + l.valorTotal, 0);
  const totalUsado = linhas.reduce((t, l) => t + l.valorUsado, 0);

  return (
    <View style={styles.caixa}>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          <View style={[styles.linha, styles.cabecalho]}>
            {COLUNAS.map((c) => (
              <Text key={c.titulo} style={[styles.celula, styles.cabTexto, { width: c.largura }]}>
                {c.titulo}
              </Text>
            ))}
          </View>
          {linhas.map((l, i) => (
            <View key={l.material.id} style={[styles.linha, i % 2 === 1 && { backgroundColor: cores.fundo }]}>
              <Text style={[styles.celula, { width: COLUNAS[0].largura, fontWeight: '600' }]} numberOfLines={2}>
                {l.material.nome}
              </Text>
              <Text style={[styles.celula, { width: COLUNAS[1].largura }]}>{nomeFase(l.material.fase)}</Text>
              <Text style={[styles.celula, styles.num, { width: COLUNAS[2].largura }]}>
                {fmt(l.quantidade)} {l.material.unidade}
              </Text>
              <View style={[styles.celula, { width: COLUNAS[3].largura }]}>
                {podeEditar ? (
                  <Usado material={l.material} usado={l.usado} max={l.quantidade} onAtualizar={onAtualizar} />
                ) : (
                  <Text style={styles.num}>{fmt(l.usado)}</Text>
                )}
              </View>
              <Text
                style={[
                  styles.celula,
                  styles.num,
                  { width: COLUNAS[4].largura, color: l.saldo === 0 ? cores.textoSuave : cores.texto },
                ]}
              >
                {fmt(l.saldo)}
              </Text>
              <Text style={[styles.celula, styles.num, { width: COLUNAS[5].largura }]}>{formatarReais(l.preco)}</Text>
              <Text style={[styles.celula, styles.num, { width: COLUNAS[6].largura, color: cores.primaria, fontWeight: '700' }]}>
                {formatarReais(l.valorUsado)}
              </Text>
              <Text style={[styles.celula, styles.num, { width: COLUNAS[7].largura, fontWeight: '700' }]}>
                {formatarReais(l.valorTotal)}
              </Text>
            </View>
          ))}
          <View style={[styles.linha, styles.rodape]}>
            <Text style={[styles.celula, { width: COLUNAS.slice(0, 6).reduce((t, c) => t + c.largura, 0), fontWeight: '800' }]}>
              Total ({linhas.length} materiais)
            </Text>
            <Text style={[styles.celula, styles.num, { width: COLUNAS[6].largura, fontWeight: '800', color: cores.primaria }]}>
              {formatarReais(totalUsado)}
            </Text>
            <Text style={[styles.celula, styles.num, { width: COLUNAS[7].largura, fontWeight: '800' }]}>{formatarReais(total)}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Usado({
  material,
  usado,
  max,
  onAtualizar,
}: {
  material: Material;
  usado: number;
  max: number;
  onAtualizar: (m: Material) => void;
}) {
  const [texto, setTexto] = useState(fmt(usado));
  const [editando, setEditando] = useState(false);

  const salvar = async (valor: number) => {
    const v = Math.max(0, Math.min(max, Math.round(valor * 100) / 100));
    setTexto(fmt(v));
    if (v === usado) return;
    const dados: Partial<Material> = { quantidadeUsada: v, ...(v > 0 ? { comprado: true } : {}), instalado: v >= max && max > 0 };
    onAtualizar({ ...material, ...dados });
    try {
      onAtualizar(await atualizarMaterial(material.id, dados));
    } catch (e) {
      onAtualizar(material);
      setTexto(fmt(usado));
      avisar('Erro', e instanceof ErroApi ? e.message : 'Não foi possível salvar.');
    }
  };

  const passo = max >= 100 ? 10 : 1;
  return (
    <View style={styles.usado}>
      <Pressable accessibilityLabel="Diminuir" hitSlop={6} onPress={() => salvar(usado - passo)} style={styles.passo}>
        <Ionicons name="remove" size={14} color={cores.texto} />
      </Pressable>
      <TextInput
        style={styles.entrada}
        value={editando ? texto : fmt(usado)}
        keyboardType="decimal-pad"
        onFocus={() => {
          setEditando(true);
          setTexto(fmt(usado));
        }}
        onChangeText={setTexto}
        onEndEditing={() => {
          setEditando(false);
          salvar(Number(texto.replace(/\./g, '').replace(',', '.')) || 0);
        }}
        onBlur={() => {
          if (editando) {
            setEditando(false);
            salvar(Number(texto.replace(/\./g, '').replace(',', '.')) || 0);
          }
        }}
      />
      <Pressable accessibilityLabel="Aumentar" hitSlop={6} onPress={() => salvar(usado + passo)} style={styles.passo}>
        <Ionicons name="add" size={14} color={cores.texto} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: { backgroundColor: cores.cartao, borderRadius: raio.lg, borderWidth: 1, borderColor: cores.borda, overflow: 'hidden' },
  linha: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: cores.borda },
  cabecalho: { backgroundColor: cores.grafite },
  cabTexto: { color: cores.branco, fontWeight: '700', fontSize: 12 },
  rodape: { backgroundColor: cores.primariaClara, borderBottomWidth: 0 },
  celula: { paddingHorizontal: 8, paddingVertical: 10, fontSize: 13, color: cores.texto },
  num: { textAlign: 'right', fontVariant: ['tabular-nums'] },
  usado: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  passo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entrada: {
    width: 46,
    height: 28,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 6,
    textAlign: 'center',
    fontSize: 13,
    color: cores.texto,
    padding: 0,
  },
});
