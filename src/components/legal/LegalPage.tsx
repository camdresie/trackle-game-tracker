import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LegalPageProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export const LegalSection = ({ heading, children }: { heading: string; children: React.ReactNode }) => (
  <section className="space-y-3">
    <h2 className="text-xl font-semibold">{heading}</h2>
    <div className="space-y-3 text-muted-foreground leading-relaxed [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_a]:underline [&_a]:text-foreground">
      {children}
    </div>
  </section>
);

// Public pages: readable signed out (the App Store links to them directly)
const LegalPage = ({ title, lastUpdated, children }: LegalPageProps) => {
  const navigate = useNavigate();
  const canGoBack = window.history.length > 1;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-3xl py-8 px-4">
        <Button
          variant="ghost"
          className="mb-4 -ml-3"
          onClick={() => (canGoBack ? navigate(-1) : navigate('/'))}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 mb-8 text-sm text-muted-foreground">Last updated {lastUpdated}</p>
        <div className="space-y-8">{children}</div>
      </div>
    </div>
  );
};

export default LegalPage;
