import { Link } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { type ComponentProps } from 'react';
import { Platform } from 'react-native';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      testID="external-link"
      target="_blank"
      {...rest}
      // 👇 força o TS a aceitar URL externa sem erro
      href={href as unknown as import('expo-router').RelativePathString}
      onPress={async (event) => {
        if (Platform.OS !== 'web') {
          // ✅ garante que não falha no Jest
          if (event?.preventDefault) event.preventDefault();
          await openBrowserAsync(href);
        }
      }}
    />
  );
}
