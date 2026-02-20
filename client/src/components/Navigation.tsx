import { Link, useLocation } from "wouter";
import { Activity, Camera, Utensils, Heart, Menu, X, LogOut, Users } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";

export function Navigation() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { logout } = useAuth();

  const links = [
    { href: "/", label: "Dashboard", icon: Activity },
    { href: "/food", label: "Scan Food", icon: Camera },
    { href: "/plans", label: "My Plans", icon: Utensils },
    { href: "/family", label: "Family", icon: Users },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0 flex items-center gap-2">
            <div className="bg-gradient-to-tr from-primary to-secondary p-2 rounded-xl text-white">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-foreground">
              Nutri Vitals
            </span>
          </div>
          
          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {links.map((link) => {
              const isActive = location === link.href;
              return (
                <Link key={link.href} href={link.href} className={`
                  flex items-center gap-2 text-sm font-medium transition-colors duration-200
                  ${isActive ? "text-primary" : "text-muted-foreground hover:text-primary"}
                `}>
                  <link.icon className={`w-4 h-4 ${isActive ? "fill-current" : ""}`} />
                  {link.label}
                </Link>
              );
            })}
            <Button variant="ghost" size="sm" onClick={() => logout()} className="text-muted-foreground hover:text-destructive">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-muted-foreground">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-border overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {links.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href} 
                  className={`block px-3 py-3 rounded-md text-base font-medium ${
                    location === link.href ? "bg-primary/10 text-primary" : "text-muted-foreground"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center gap-3">
                    <link.icon className="w-5 h-5" />
                    {link.label}
                  </div>
                </Link>
              ))}
              <div className="pt-4 mt-4 border-t border-border">
                <Button variant="ghost" onClick={() => logout()} className="w-full justify-start text-destructive">
                  <LogOut className="w-5 h-5 mr-3" />
                  Sign Out
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
