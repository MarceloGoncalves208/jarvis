import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { ServiceWorkerRegistration } from '@/components/ServiceWorker';

export const metadata: Metadata = {
  title: 'Jarvis - Personal AI Assistant',
  description: 'Your personal AI assistant with voice and visual interface',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#0A1628',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-jarvis-bg text-white antialiased">
        <div className="flex flex-col min-h-screen">
          <ServiceWorkerRegistration />
          <Header />

          {/* Main content */}
          <main className="flex-1 flex flex-col">
            {children}
          </main>

          {/* Footer */}
          <footer className="px-6 py-2 border-t border-jarvis-ring/20 text-center text-sm text-jarvis-ring/60">
            Jarvis v0.1.0 • Powered by AI
          </footer>
        </div>
      </body>
    </html>
  );
}
