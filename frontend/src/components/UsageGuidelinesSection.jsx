import React from 'react';
import { Card } from './ui/card';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

export const UsageGuidelinesSection = () => {
  const dos = [
    'Maintain minimum clear space around logo',
    'Use approved color variations',
    'Scale proportionally',
    'Use on contrasting backgrounds',
    'Download high-resolution files for print',
  ];

  const donts = [
    "Don't distort or stretch the logo",
    "Don't change colors arbitrarily",
    "Don't add effects or shadows",
    "Don't place on busy backgrounds",
    "Don't recreate or modify the artwork",
  ];

  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Usage Guidelines</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Follow these guidelines to maintain logo integrity and visual consistency across all applications.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Do's */}
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold">Do's</h3>
            </div>
            <ul className="space-y-3">
              {dos.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Don'ts */}
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold">Don'ts</h3>
            </div>
            <ul className="space-y-3">
              {donts.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Additional Note */}
        <Card className="mt-6 p-6 bg-blue-500/5 border-blue-500/20">
          <div className="flex gap-4">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
            <div>
              <h4 className="font-semibold mb-2">Important Note</h4>
              <p className="text-sm text-muted-foreground">
                This logo represents powerful themes of liberation and independence. 
                Please use it respectfully and in appropriate contexts that align with 
                these values. For commercial use, please ensure proper licensing.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default UsageGuidelinesSection;