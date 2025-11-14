import React from 'react';
import { Card } from './ui/card';
import { Check, Palette, Maximize, FileCode } from 'lucide-react';

export const SpecificationsSection = () => {
  const specs = [
    {
      icon: FileCode,
      title: 'Format',
      items: ['SVG Vector', 'PNG Export', 'React Component'],
    },
    {
      icon: Maximize,
      title: 'Scalability',
      items: ['Infinite scaling', 'No quality loss', 'Responsive sizing'],
    },
    {
      icon: Palette,
      title: 'Color Options',
      items: ['Full color', 'Monochrome', 'Customizable'],
    },
  ];

  const symbolism = [
    {
      element: 'White Cat',
      meaning: 'Purity, independence, and grace',
    },
    {
      element: 'Broken Chains',
      meaning: 'Liberation from oppression and constraints',
    },
    {
      element: 'Minimalist Style',
      meaning: 'Clarity, modern sophistication, timeless appeal',
    },
    {
      element: 'Monochromatic Palette',
      meaning: 'Versatility, elegance, professional application',
    },
  ];

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Technical Specifications */}
        <div className="mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-8 text-center">Technical Specifications</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {specs.map((spec, index) => {
              const Icon = spec.icon;
              return (
                <Card key={index} className="p-6 hover:shadow-lg smooth-transition">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg">{spec.title}</h3>
                  </div>
                  <ul className="space-y-2">
                    {spec.items.map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="w-4 h-4 text-primary flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Symbolism */}
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-8 text-center">Symbolism & Meaning</h2>
          <Card className="p-8">
            <div className="grid md:grid-cols-2 gap-6">
              {symbolism.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex-shrink-0 w-2 h-2 rounded-full bg-primary mt-2"></div>
                  <div>
                    <h4 className="font-semibold mb-1">{item.element}</h4>
                    <p className="text-sm text-muted-foreground">{item.meaning}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default SpecificationsSection;