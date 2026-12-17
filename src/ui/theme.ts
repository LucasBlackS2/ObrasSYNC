// Tema único do ObraSync: cores da logo (laranja de obra + grafite).
export const cores = {
  primaria: '#F26B1D',
  primariaEscura: '#C9500C',
  primariaClara: '#FFE8DA',
  grafite: '#1F2A37',
  texto: '#1F2A37',
  textoSuave: '#5B6675',
  borda: '#E3E7ED',
  fundo: '#F5F6F8',
  cartao: '#FFFFFF',
  branco: '#FFFFFF',
  sucesso: '#1E9E62',
  sucessoClaro: '#DDF5E9',
  perigo: '#D93B3B',
  perigoClaro: '#FCE3E3',
  aviso: '#E8A400',
  avisoClaro: '#FFF4D6',
  info: '#2F6FDE',
  infoClaro: '#E1EBFC',
};

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const raio = { sm: 8, md: 12, lg: 16, pill: 999 };

export const fonte = {
  titulo: { fontSize: 24, fontWeight: '800' as const, color: cores.texto },
  subtitulo: { fontSize: 18, fontWeight: '700' as const, color: cores.texto },
  corpo: { fontSize: 15, color: cores.texto },
  legenda: { fontSize: 13, color: cores.textoSuave },
};

export const sombra = {
  shadowColor: '#1F2A37',
  shadowOpacity: 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

export type Papel = 'ARQUITETO' | 'MESTRE' | 'CLIENTE';

export const papeis: Record<Papel, { nome: string; cor: string; corClara: string; icone: string }> = {
  ARQUITETO: { nome: 'Arquiteto', cor: cores.info, corClara: cores.infoClaro, icone: 'easel-outline' },
  MESTRE: { nome: 'Mestre de Obras', cor: cores.primaria, corClara: cores.primariaClara, icone: 'construct-outline' },
  CLIENTE: { nome: 'Cliente', cor: cores.sucesso, corClara: cores.sucessoClaro, icone: 'home-outline' },
};

export function formatarReais(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Valor curto para cartões pequenos: R$ 950, R$ 4,9 mil, R$ 1,2 mi.
export function formatarReaisCurto(valor: number) {
  const abs = Math.abs(valor);
  const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  if (abs >= 1_000_000) return `R$ ${fmt(valor / 1_000_000)} mi`;
  if (abs >= 10_000) return `R$ ${fmt(valor / 1_000)} mil`;
  return formatarReais(valor).replace(/,00$/, '');
}
