// Todas as chamadas ao back-end do ObraSync num só lugar.
// O endereço do servidor fica em src/config.js.
import { API_BASE_URL } from '../config';
import type { Obra } from './sessao';
import type { Papel } from './theme';

export class ErroApi extends Error {}

async function req<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`${API_BASE_URL}${caminho}`, {
      ...opcoes,
      headers: { 'Content-Type': 'application/json', ...(opcoes.headers || {}) },
    });
  } catch {
    throw new ErroApi('Sem conexão com o servidor. Confira se o back-end está ligado e o IP em config.js.');
  }
  const texto = await resposta.text();
  const dados = texto ? safeJson(texto) : null;
  if (!resposta.ok) {
    const msg = (dados && typeof dados === 'object' && 'message' in dados && (dados as any).message) || `Erro ${resposta.status}`;
    throw new ErroApi(String(msg));
  }
  return dados as T;
}

function safeJson(t: string) {
  try {
    return JSON.parse(t);
  } catch {
    return t;
  }
}

const corpo = (d: unknown) => JSON.stringify(d);

// ---------- Usuários ----------
export type RespostaLogin = { success: boolean; message: string; id?: number; nome?: string };

export async function entrar(email: string, senha: string) {
  return req<RespostaLogin>('/api/loginUser', { method: 'POST', body: corpo({ email, senha }) });
}

export async function cadastrarUsuario(nome: string, email: string, senha: string) {
  return req<RespostaLogin>('/cadastro/cadastro/cadastroUser', {
    method: 'POST',
    body: corpo({ nome, email, senha }),
  });
}

// ---------- Obras ----------
export async function listarObras() {
  return req<Obra[]>('/NewObras');
}

export async function criarObra(obra: { nome: string; metragem: number; dias: number; tipoProjeto: string }) {
  return req<Obra>('/NewObras', { method: 'POST', body: corpo(obra) });
}

export async function excluirObra(id: number) {
  return req<void>(`/NewObras/${id}`, { method: 'DELETE' });
}

export async function acessarComCodigo(codigo: string) {
  return req<{ papel: Papel; obra: Obra }>(`/NewObras/acesso/${encodeURIComponent(codigo.trim().toUpperCase())}`);
}

// ---------- Funcionários ----------
export type Funcionario = { id: number; nome: string; cargo: string; sexo: string; idade: number };

export async function listarFuncionarios() {
  return req<Funcionario[]>('/funcionarios');
}

export async function cadastrarFuncionario(f: Omit<Funcionario, 'id'>) {
  return req<Funcionario>('/funcionarios/cadastro', { method: 'POST', body: corpo(f) });
}

export async function excluirFuncionario(id: number) {
  return req<void>(`/funcionarios/${id}`, { method: 'DELETE' });
}

// ---------- Materiais ----------
export type Material = {
  id: number;
  nome: string;
  fase: string;
  unidade: string;
  quantidadeTotal: number;
  valorTotal: number;
  precoUnitario: number;
  comprado?: boolean | null;
  instalado?: boolean | null;
  quantidadeUsada?: number | null;
};

export async function listarMateriais() {
  return req<Material[]>('/materiais');
}

export async function cadastrarMaterial(m: Omit<Material, 'id'>) {
  return req<Material>('/materiais', { method: 'POST', body: corpo(m) });
}

export async function atualizarMaterial(id: number, m: Partial<Material>) {
  return req<Material>(`/materiais/${id}`, { method: 'PUT', body: corpo(m) });
}

export async function excluirMaterial(id: number) {
  return req<void>(`/materiais/${id}`, { method: 'DELETE' });
}

// ---------- Cronograma ----------
export type Etapa = { id: number; etapa: number; nomeEtapa: string; concluida: boolean };

export async function listarEtapas() {
  return req<Etapa[]>('/cronograma');
}

export async function atualizarEtapa(e: Etapa) {
  return req<Etapa>(`/cronograma/${e.id}`, { method: 'PUT', body: corpo(e) });
}

// ---------- Mural da obra ----------
export type TipoMensagem = 'MENSAGEM' | 'AVISO' | 'DUVIDA' | 'PEDIDO_MATERIAL';

export type Mensagem = {
  id: number;
  obraId: number;
  autorNome: string;
  papel: Papel;
  tipo: TipoMensagem;
  texto: string;
  criadaEm: string;
  resolvida: boolean;
};

export async function listarMensagens(obraId: number, depoisDe?: number) {
  const extra = depoisDe ? `&depoisDe=${depoisDe}` : '';
  return req<Mensagem[]>(`/mensagens?obraId=${obraId}${extra}`);
}

export async function enviarMensagem(m: Pick<Mensagem, 'obraId' | 'autorNome' | 'papel' | 'tipo' | 'texto'>) {
  return req<Mensagem>('/mensagens', { method: 'POST', body: corpo(m) });
}

export async function marcarResolvida(id: number, resolvida: boolean) {
  return req<Mensagem>(`/mensagens/${id}/resolvida`, { method: 'PUT', body: corpo({ resolvida }) });
}

// ---------- Diário de obra ----------
export type RegistroDiario = {
  id: number;
  obraId: number;
  autorNome: string;
  papel: Papel;
  texto: string;
  etapa?: string | null;
  foto?: string | null; // data URI
  criadoEm: string;
};

export async function listarDiario(obraId: number) {
  return req<RegistroDiario[]>(`/diario?obraId=${obraId}`);
}

export async function criarRegistroDiario(r: Omit<RegistroDiario, 'id' | 'criadoEm'>) {
  return req<RegistroDiario>('/diario', { method: 'POST', body: corpo(r) });
}

export async function excluirRegistroDiario(id: number) {
  return req<void>(`/diario/${id}`, { method: 'DELETE' });
}
