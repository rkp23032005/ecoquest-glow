import { BenchmarkTarget } from '@/types';

/**
 * Key comparative benchmarks for carbon footprint analysis.
 * Explicitly cited with year and source publication.
 */
export const BENCHMARKS = {
  indiaAverage: {
    id: 'benchmark_india_average',
    label: 'India Per-Capita Average',
    valueKgPerYear: 1900, // 1.9 tonnes CO2e
    source: 'Our World in Data / Global Carbon Project & MoEFCC 3rd National Communication',
    year: 2023,
    notes: 'National average across all socio-economic demographics. Urban middle-class footprints are frequently 2-4x higher.',
  },
  globalAverage: {
    id: 'benchmark_global_average',
    label: 'Global Per-Capita Average',
    valueKgPerYear: 4700, // 4.7 tonnes CO2e
    source: 'Global Carbon Project / International Energy Agency (IEA) Energy Outlook',
    year: 2023,
    notes: 'Worldwide mean carbon footprint per person per year.',
  },
  parisTarget: {
    id: 'benchmark_paris_target',
    label: 'Paris Agreement 1.5°C Target (2030)',
    valueKgPerYear: 2000, // 2.0 tonnes CO2e
    source: 'UNEP Emissions Gap Report & IPCC 6th Assessment Report (AR6 Working Group III)',
    year: 2023,
    notes: 'Target per-capita ceiling required to stabilize atmospheric warming within 1.5°C above pre-industrial levels.',
  },
} as const satisfies Record<string, BenchmarkTarget>;
