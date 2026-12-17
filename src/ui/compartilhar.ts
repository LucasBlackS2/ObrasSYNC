import { Platform, Share } from 'react-native';
import { avisar } from './confirmar';

// Compartilha texto (WhatsApp, e-mail...). No navegador, copia para a área de transferência.
export async function compartilharTexto(titulo: string, texto: string) {
  if (Platform.OS === 'web') {
    try {
      await navigator.clipboard.writeText(texto);
      avisar('Copiado', `${titulo} foi copiado. Cole no WhatsApp, e-mail ou planilha.`);
    } catch {
      avisar(titulo, texto);
    }
    return;
  }
  try {
    await Share.share({ title: titulo, message: texto });
  } catch {
    avisar('Erro', 'Não foi possível compartilhar.');
  }
}
