import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cores, espaco, fonte, raio, sombra } from './theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function Tela({
  children,
  rolar = true,
  titulo,
  voltar,
  acaoDireita,
}: {
  children: React.ReactNode;
  rolar?: boolean;
  titulo?: string;
  voltar?: boolean;
  acaoDireita?: React.ReactNode;
}) {
  const conteudo = rolar ? (
    <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.conteudo, { flex: 1 }]}>{children}</View>
  );
  return (
    <SafeAreaView style={styles.tela} edges={['top', 'left', 'right']}>
      {(titulo || voltar) && <Cabecalho titulo={titulo} voltar={voltar} acaoDireita={acaoDireita} />}
      {conteudo}
    </SafeAreaView>
  );
}

export function Cabecalho({
  titulo,
  voltar,
  acaoDireita,
}: {
  titulo?: string;
  voltar?: boolean;
  acaoDireita?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <View style={styles.cabecalho}>
      {voltar ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          hitSlop={12}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/tela'))}
          style={styles.botaoIcone}
        >
          <Ionicons name="chevron-back" size={24} color={cores.texto} />
        </Pressable>
      ) : (
        <View style={styles.botaoIcone} />
      )}
      <Text style={styles.cabecalhoTitulo} numberOfLines={1}>
        {titulo}
      </Text>
      <View style={styles.botaoIcone}>{acaoDireita}</View>
    </View>
  );
}

type Variante = 'primario' | 'secundario' | 'perigo' | 'fantasma';

export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  icone,
  carregando,
  desabilitado,
  estilo,
}: {
  titulo: string;
  onPress?: () => void;
  variante?: Variante;
  icone?: IconName;
  carregando?: boolean;
  desabilitado?: boolean;
  estilo?: ViewStyle;
}) {
  const v = variantes[variante];
  const off = desabilitado || carregando;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={off ? undefined : onPress}
      style={({ pressed }) => [
        styles.botao,
        { backgroundColor: v.fundo, borderColor: v.borda },
        pressed && !off && { opacity: 0.85 },
        off && { opacity: 0.5 },
        estilo,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={v.texto} />
      ) : (
        <>
          {icone && <Ionicons name={icone} size={20} color={v.texto} style={{ marginRight: 8 }} />}
          <Text style={[styles.botaoTexto, { color: v.texto }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

const variantes: Record<Variante, { fundo: string; texto: string; borda: string }> = {
  primario: { fundo: cores.primaria, texto: cores.branco, borda: cores.primaria },
  secundario: { fundo: cores.cartao, texto: cores.texto, borda: cores.borda },
  perigo: { fundo: cores.perigoClaro, texto: cores.perigo, borda: cores.perigoClaro },
  fantasma: { fundo: 'transparent', texto: cores.primaria, borda: 'transparent' },
};

export function Campo({ rotulo, erro, ...props }: TextInputProps & { rotulo?: string; erro?: string }) {
  return (
    <View style={{ marginBottom: espaco.md }}>
      {rotulo && <Text style={styles.rotulo}>{rotulo}</Text>}
      <TextInput
        placeholderTextColor="#9AA3AF"
        {...props}
        style={[styles.campo, erro ? { borderColor: cores.perigo } : null, props.style]}
      />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  );
}

export function Cartao({ children, estilo }: { children: React.ReactNode; estilo?: ViewStyle }) {
  return <View style={[styles.cartao, estilo]}>{children}</View>;
}

export function Opcoes<T extends string>({
  opcoes,
  valor,
  onChange,
}: {
  opcoes: { valor: T; rotulo: string }[];
  valor: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.opcoes}>
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            onPress={() => onChange(o.valor)}
            style={[styles.chip, ativo && styles.chipAtivo]}
          >
            <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>{o.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function BarraProgresso({ valor, cor = cores.primaria }: { valor: number; cor?: string }) {
  const pct = Math.max(0, Math.min(100, valor));
  return (
    <View style={styles.barra}>
      <View style={[styles.barraCheia, { width: `${pct}%`, backgroundColor: cor }]} />
    </View>
  );
}

export function Indicador({ rotulo, valor, icone }: { rotulo: string; valor: string; icone?: IconName }) {
  return (
    <View style={[styles.cartao, styles.indicador]}>
      {icone && <Ionicons name={icone} size={18} color={cores.primaria} />}
      <Text style={styles.indicadorValor} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
      <Text style={fonte.legenda}>{rotulo}</Text>
    </View>
  );
}

export function Vazio({ icone, titulo, texto }: { icone: IconName; titulo: string; texto?: string }) {
  return (
    <View style={styles.vazio}>
      <Ionicons name={icone} size={40} color="#B8C0CC" />
      <Text style={[fonte.subtitulo, { marginTop: espaco.sm, textAlign: 'center' }]}>{titulo}</Text>
      {texto && <Text style={[fonte.legenda, { textAlign: 'center', marginTop: 4 }]}>{texto}</Text>}
    </View>
  );
}

export function Secao({ titulo, acao }: { titulo: string; acao?: React.ReactNode }) {
  return (
    <View style={styles.secao}>
      <Text style={fonte.subtitulo}>{titulo}</Text>
      {acao}
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xxl },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: espaco.sm,
    paddingVertical: espaco.sm,
  },
  cabecalhoTitulo: { flex: 1, textAlign: 'center', ...fonte.subtitulo },
  botaoIcone: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  botao: {
    minHeight: 50,
    borderRadius: raio.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: espaco.lg,
    marginVertical: espaco.xs,
  },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  campo: {
    minHeight: 50,
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.md,
    paddingHorizontal: espaco.md,
    fontSize: 16,
    color: cores.texto,
  },
  erro: { color: cores.perigo, fontSize: 13, marginTop: 4 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: raio.lg,
    padding: espaco.lg,
    marginBottom: espaco.md,
    ...sombra,
  },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm, marginBottom: espaco.md },
  chip: {
    paddingHorizontal: espaco.md,
    paddingVertical: espaco.sm,
    borderRadius: raio.pill,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  chipTexto: { color: cores.texto, fontWeight: '600' },
  chipTextoAtivo: { color: cores.branco },
  barra: { height: 10, backgroundColor: cores.borda, borderRadius: raio.pill, overflow: 'hidden' },
  barraCheia: { height: '100%', borderRadius: raio.pill },
  indicador: { flex: 1, padding: espaco.md, alignItems: 'flex-start', gap: 2 },
  indicadorValor: { fontSize: 15, fontWeight: '800', color: cores.texto },
  vazio: { alignItems: 'center', padding: espaco.xl },
  secao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: espaco.lg,
    marginBottom: espaco.sm,
  },
});
