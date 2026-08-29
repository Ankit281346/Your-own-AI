import type { CategoryType } from '../types';

export const CATEGORY_COLORS: Record<string, { hex: string; bg: string; border: string; text: string; label: string }> = {
  cs: {
    hex: '#00d9ff',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/30',
    text: 'text-cyan-400',
    label: 'CS & Algorithms',
  },
  math: {
    hex: '#b388ff',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    text: 'text-purple-400',
    label: 'Mathematics',
  },
  food: {
    hex: '#ffb74d',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-400',
    label: 'Food & Culinary',
  },
  sports: {
    hex: '#69f0ae',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
    label: 'Sports & Games',
  },
  doc: {
    hex: '#34d399',
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/30',
    text: 'text-teal-400',
    label: 'RAG Document',
  },
  default: {
    hex: '#94a3b8',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/30',
    text: 'text-slate-400',
    label: 'General Vector',
  },
};

export function getCategoryStyle(category: CategoryType) {
  return CATEGORY_COLORS[category.toLowerCase()] || CATEGORY_COLORS.default;
}

export function formatLatency(us: number): string {
  if (us < 1) return `${(us * 1000).toFixed(1)} ns`;
  if (us < 1000) return `${us} μs`;
  return `${(us / 1000).toFixed(2)} ms`;
}

export function formatDistance(distance: number): string {
  return distance.toFixed(4);
}

export function truncateText(text: string, maxLength: number = 80): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
}

export function getDimensionColor(index: number): string {
  if (index < 4) return '#00d9ff';
  if (index < 8) return '#b388ff';
  if (index < 12) return '#ffb74d';
  return '#69f0ae';
}
