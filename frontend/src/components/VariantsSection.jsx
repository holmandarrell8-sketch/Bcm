import React from 'react';
import LogoVariant from './LogoVariant';

export const VariantsSection = () => {
  const variants = [
    {
      variant: 'default',
      title: 'Default White Cat',
      description: 'Classic white cat with gray chains on light background',
      bgColor: 'bg-gradient-to-br from-muted/30 to-muted/50',
      size: 200,
    },
    {
      variant: 'dark',
      title: 'Dark Background',
      description: 'High contrast version for dark backgrounds',
      bgColor: 'bg-gradient-to-br from-gray-800 to-gray-900',
      size: 200,
    },
    {
      variant: 'minimal',
      title: 'Minimal Line Art',
      description: 'Simplified version for small sizes and monochrome use',
      bgColor: 'bg-gradient-to-br from-white to-gray-50',
      size: 200,
    },
  ];

  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Logo Variants</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Multiple variations optimized for different use cases and backgrounds.
            Download the perfect version for your needs.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {variants.map((variant, index) => (
            <LogoVariant key={index} {...variant} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default VariantsSection;