import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Construtor de sites',
  description: 'Editor visual sobre uma árvore JSON de componentes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
