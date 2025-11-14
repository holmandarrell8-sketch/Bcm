import React from 'react';
import { Github, Mail, Twitter } from 'lucide-react';
import { Button } from './ui/button';

export const Footer = () => {
  return (
    <footer className="border-t bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">C</span>
              </div>
              <span className="font-bold text-lg">Chained Cat</span>
            </div>
            <p className="text-sm text-muted-foreground">
              A minimalist logo symbolizing freedom, independence, and liberation.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#variants" className="hover:text-foreground smooth-transition">Variants</a></li>
              <li><a href="#specs" className="hover:text-foreground smooth-transition">Specifications</a></li>
              <li><a href="#guidelines" className="hover:text-foreground smooth-transition">Guidelines</a></li>
              <li><a href="#download" className="hover:text-foreground smooth-transition">Download</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Connect</h4>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" className="smooth-transition">
                <Github className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" className="smooth-transition">
                <Twitter className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" className="smooth-transition">
                <Mail className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t pt-8">
          <p className="text-center text-sm text-muted-foreground">
            © 2024 Chained Cat Logo. All rights reserved. Use responsibly.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;