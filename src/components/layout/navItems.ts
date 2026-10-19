import React from "react";
import { Leaf, Calculator, BarChart3, Sliders, CheckSquare, BookOpen } from "lucide-react";

export interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const navItems: NavItem[] = [
  { name: "Home", href: "/", icon: Leaf },
  { name: "Calculator", href: "/calculator", icon: Calculator },
  { name: "Results", href: "/results", icon: BarChart3 },
  { name: "Simulator", href: "/simulator", icon: Sliders },
  { name: "Quests", href: "/quests", icon: CheckSquare },
  { name: "Methodology", href: "/methodology", icon: BookOpen },
];
