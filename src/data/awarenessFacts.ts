export interface AwarenessFact {
  id: string;
  category: "transport" | "electricity" | "diet" | "travel" | "general";
  headline: string;
  fact: string;
  source: string;
  sourceUrl?: string;
  year: number;
}

export const AWARENESS_FACTS: AwarenessFact[] = [
  {
    id: "fact_coal_grid",
    category: "electricity",
    headline: "India's Coal-Heavy Power Grid",
    fact: "Over 70% of electricity in India is generated from thermal coal plants, emitting ~0.716 kg of CO₂ per kWh consumed. This makes domestic electricity efficiency one of the highest-leverage actions in India.",
    source: "Central Electricity Authority (CEA) CO₂ Baseline Database v19",
    sourceUrl: "https://cea.nic.in/cdm-co2-baseline-database/",
    year: 2023,
  },
  {
    id: "fact_metro_efficiency",
    category: "transport",
    headline: "Metro vs Solo Petrol Cars",
    fact: "Urban metro rail systems like Delhi Metro or Bangalore Metro produce approximately 0.022 kg CO₂e per passenger-km — nearly 7× less than driving a solo petrol car (0.155 kg CO₂e/km).",
    source: "Delhi Metro Rail Corporation (DMRC) Sustainability Report",
    sourceUrl: "https://www.delhimetrorail.com",
    year: 2022,
  },
  {
    id: "fact_rail_electrification",
    category: "travel",
    headline: "Indian Railways Electrification",
    fact: "Indian Railways has electrified over 94% of its broad-gauge network under Mission 41K, making interstate train travel emit 90% less CO₂ than flying the same domestic route.",
    source: "Ministry of Railways & TERI Energy Data Directory",
    year: 2023,
  },
  {
    id: "fact_plant_protein",
    category: "diet",
    headline: "The Power of Indian Pulses",
    fact: "Traditional Indian vegetarian meals centered around lentils (dals), chickpeas, and rajma emit less than half the greenhouse gases of meat-heavy diets, according to the largest global food meta-analysis.",
    source: "Poore & Nemecek, Science Journal / Our World in Data",
    sourceUrl: "https://ourworldindata.org/carbon-footprint-food-methane",
    year: 2018,
  },
  {
    id: "fact_solar_rooftop",
    category: "electricity",
    headline: "PM Surya Ghar Muft Bijli Yojana",
    fact: "A typical 3kW rooftop solar PV system in India generates ~4,000 kWh of clean power annually, preventing ~2.8 tonnes of CO₂ emissions each year while qualifying for up to ₹78,000 in central subsidies.",
    source: "Ministry of New and Renewable Energy (MNRE)",
    sourceUrl: "https://pmsuryaghar.gov.in",
    year: 2024,
  },
  {
    id: "fact_two_wheeler_mobility",
    category: "transport",
    headline: "Two-Wheelers in Urban Commuting",
    fact: "Two-wheelers account for over 70% of vehicular trips in Indian cities. Switching from a BS-VI petrol scooter (0.048 kg/km) to an electric two-wheeler (0.018 kg/km) cuts commuting footprint by 62%.",
    source: "ARAI Indian Drive Cycle & ICCT India Mobility Study",
    year: 2022,
  },
];
