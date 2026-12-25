import { useEffect, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import './legacy.css';

const queryClient = new QueryClient();

/** What the chat widget and the older pages need. The main pages never load it before they are ready. */
export default function LegacyShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (document.querySelector('link[href="/fonts/fonts.css"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/fonts/fonts.css';
    document.head.append(link);
  }, []);
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <HelmetProvider>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              {children}
            </TooltipProvider>
          </QueryClientProvider>
        </HelmetProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
