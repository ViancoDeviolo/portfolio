export type Theme = 'light' | 'dark';

/** Tema ao abrir: a escolha salva (se válida), depois o sistema, depois escuro. O script do <head> (Base.astro) repete esta regra. */
export const initialTheme = (saved: string | null, prefersLight: boolean): Theme =>
  saved === 'light' || saved === 'dark' ? saved : prefersLight ? 'light' : 'dark';
