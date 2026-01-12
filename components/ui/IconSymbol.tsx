import React from 'react';
import { Feather } from '@expo/vector-icons';

/**
 * Componente de ícone genérico baseado em Feather Icons.
 * Pode receber qualquer prop compatível com @expo/vector-icons/Feather.
 *
 * @example
 * <IconSymbol name="home" size={24} color="black" />
 */
export default function IconSymbol(props: any) {
  return <Feather {...props} />;
}
