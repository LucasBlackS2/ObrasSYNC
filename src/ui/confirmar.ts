import { Alert, Platform } from 'react-native';

// Alert.alert não faz nada no navegador; lá usamos window.confirm (ou seguimos direto se ele não existir).
export function confirmar(titulo: string, mensagem: string, rotuloOk: string, acao: () => void, perigo = false) {
  if (Platform.OS === 'web') {
    let ok = true;
    try {
      ok = typeof window !== 'undefined' && typeof window.confirm === 'function' ? window.confirm(`${titulo}\n\n${mensagem}`) : true;
    } catch {
      ok = true;
    }
    if (ok) acao();
    return;
  }
  Alert.alert(titulo, mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: rotuloOk, style: perigo ? 'destructive' : 'default', onPress: acao },
  ]);
}

export function avisar(titulo: string, mensagem: string) {
  if (Platform.OS === 'web') {
    try {
      window.alert(`${titulo}\n\n${mensagem}`);
    } catch {
      console.warn(titulo, mensagem);
    }
    return;
  }
  Alert.alert(titulo, mensagem);
}
