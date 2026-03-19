import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, BarChart3, FileText, Sparkles, ArrowRight, TrendingUp, Shield, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FEATURES = [
  { icon: BarChart3, title: 'On-Chain Analytics', desc: 'Live token, wallet, and protocol data from multiple providers, normalized and charted automatically.' },
  { icon: FileText, title: 'Thread Generation', desc: 'Multiple hook variants, tone controls, CTA styles — publish-ready X threads from data, not fluff.' },
  { icon: Sparkles, title: 'Creator Presets', desc: 'Save your writing voice. Control emoji density, punchiness, risk appetite, and formatting style.' },
  { icon: TrendingUp, title: 'Insight Engine', desc: 'Growth signals, concentration risk, volume spikes — extracted from real metrics, tagged with confidence.' },
  { icon: Shield, title: 'Source Tracing', desc: 'Every metric links back to its data source. Know exactly where your numbers come from.' },
  { icon: Layers, title: 'Multi-Provider', desc: 'Birdeye, Helius, Alchemy, DefiLlama, Dune — plug in what you need, fall back gracefully.' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.45, ease: 'easeOut' } }),
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center glow-primary">
              <Zap className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm">ThreadGen</span>
          </div>
          <Link to="/app">
            <Button size="sm" className="gap-1.5 text-xs">
              Open App <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.1),transparent_70%)]" />
        <div className="max-w-4xl mx-auto px-6 pt-24 pb-20 text-center relative">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20 mb-6">
              Web3 Creator Intelligence
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight mb-6">
              Turn on-chain data into{' '}
              <span className="text-gradient-primary">publish-ready threads</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Paste a contract, wallet, or protocol. Get live analytics, auto-generated insights, and multiple thread drafts — ready for X in seconds.
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Link to="/app/generate">
                <Button size="lg" className="gap-2 shadow-lg shadow-primary/20">
                  <Sparkles className="w-4 h-4" /> Start Generating
                </Button>
              </Link>
              <Link to="/app">
                <Button size="lg" variant="outline" className="gap-2">
                  View Dashboard
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              variants={fadeUp}
              className="panel p-5 hover:border-primary/30 transition-all duration-200 group hover:shadow-md"
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <f.icon className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-semibold text-sm mb-1.5">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between gap-4 text-xs text-muted-foreground flex-wrap">
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3" />
            <span>ThreadGen — Web3 Content Intelligence</span>
          </div>
          <span>Demo mode active · Configure integrations for live data</span>
        </div>
      </footer>
    </div>
  );
}
