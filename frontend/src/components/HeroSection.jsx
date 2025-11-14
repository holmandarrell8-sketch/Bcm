import React from 'react';
import { Button } from './ui/button';
import { Download, Palette } from 'lucide-react';
import CatLogo from './CatLogo';

export const HeroSection = () => {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="space-y-6">
            <div className="inline-block">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary ring-1 ring-inset ring-primary/20">
                Minimalist Logo Design
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              Chained Cat
              <span className="block text-muted-foreground mt-2">Symbol of Freedom</span>
            </h1>
            
            <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
              A powerful minimalist logo depicting a white cat with broken chains, symbolizing liberation, independence, and the breaking free from constraints. Perfect for brands representing freedom, animal rights, or transformation.
            </p>
            
            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" className="smooth-transition">
                <Download className="w-5 h-5 mr-2" />
                Download Assets
              </Button>
              <Button variant="outline" size="lg" className="smooth-transition">
                <Palette className="w-5 h-5 mr-2" />
                View Variants
              </Button>
            </div>
            
            {/* Features */}
            <div className="grid grid-cols-3 gap-4 pt-8">
              <div className="text-center">
                <div className="text-2xl font-bold">SVG</div>
                <div className="text-xs text-muted-foreground">Vector Format</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">3</div>
                <div className="text-xs text-muted-foreground">Variants</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">100%</div>
                <div className="text-xs text-muted-foreground">Scalable</div>
              </div>
            </div>
          </div>
          
          {/* Logo Display */}
          <div className="relative">
            <div className="relative z-10 bg-gradient-to-br from-muted/50 to-muted/30 rounded-3xl p-12 border shadow-xl">
              <CatLogo size={350} variant="default" className="mx-auto smooth-transition hover:scale-105" />
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-accent/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-6 -left-6 w-40 h-40 bg-accent/10 rounded-full blur-3xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;