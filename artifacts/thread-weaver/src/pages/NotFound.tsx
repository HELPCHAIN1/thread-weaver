import { Link } from 'react-router-dom';
import { Zap, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center max-w-sm px-6">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Zap className="w-7 h-7 text-primary" />
        </div>
        <h1 className="text-4xl font-bold mb-2">404</h1>
        <h2 className="text-lg font-semibold mb-2">Page not found</h2>
        <p className="text-sm text-muted-foreground mb-8">
          This page doesn't exist. Let's get you back on track.
        </p>
        <div className="flex gap-2 justify-center">
          <Link to="/app">
            <Button variant="outline" className="gap-1.5 text-sm">
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Button>
          </Link>
          <Link to="/app/generate">
            <Button className="gap-1.5 text-sm">Generate thread</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
