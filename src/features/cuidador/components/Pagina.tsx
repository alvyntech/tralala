/**
 * Casca das telas do cuidador: rolagem, respiro lateral e ritmo vertical
 * iguais em todas. Nenhuma tela define margem própria. No tablet, a coluna para de
 * crescer: linha de texto comprida demais é difícil de acompanhar.
 */

import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

export interface PaginaProps {
  readonly children: ReactNode;
  /** Some com o respiro extra no rodapé quando a tela tem barra de ação fixa. */
  readonly rodapeCompacto?: boolean;
}

export function Pagina({ children, rodapeCompacto = false }: PaginaProps) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName={`w-full max-w-[850px] gap-7 self-center px-4 pt-5 ${rodapeCompacto ? 'pb-4' : 'pb-16'}`}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
