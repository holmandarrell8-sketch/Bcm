import React from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Download } from 'lucide-react';
import CatLogo from './CatLogo';

export const LogoVariant = ({ variant, title, description, bgColor, size = 200 }) => {
  const handleDownload = () => {
    console.log(`Downloading ${variant} variant`);
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg smooth-transition">
      <div 
        className={`${bgColor} flex items-center justify-center p-12 border-b`}
        style={{ minHeight: '280px' }}
      >
        <CatLogo variant={variant} size={size} className="smooth-transition hover:scale-105" />
      </div>
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full smooth-transition hover:bg-primary hover:text-primary-foreground"
          onClick={handleDownload}
        >
          <Download className="w-4 h-4 mr-2" />
          Download SVG
        </Button>
      </div>
    </Card>
  );
};

export default LogoVariant;