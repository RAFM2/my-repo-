import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

/**
 * Hook auxiliar para obter o espaço inferior da Tab Bar.
 * Retorna a altura em pixels (number), usada em scroll views.
 */
export default function useBottomTabOverflow(): number {
  try {
    const height = useBottomTabBarHeight?.();
    return typeof height === 'number' ? height : 0;
  } catch {
    // fallback seguro (por exemplo, fora de um NavigationContainer)
    return 0;
  }
}
