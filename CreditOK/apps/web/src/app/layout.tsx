import type { ReactNode } from 'react';
import '@creditok/ui/styles/globals.css';

export const metadata = {
  title: 'NestJS Auth — Web',
  description: 'Cookie-based auth client for the NestJS auth service',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="mx-auto max-w-md px-4 py-10">{children}</div>
      </body>
    </html>
  );
}
