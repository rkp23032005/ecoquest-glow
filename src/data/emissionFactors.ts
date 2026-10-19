import { EmissionFactor, TransportMode, DietType } from '@/types';

/**
 * Transport emission factors in kg CO2e per passenger-kilometer (pkm).
 * Calibrated specifically for Indian vehicular operating profiles and occupancy.
 */
export const TRANSPORT_FACTORS: Record<TransportMode, EmissionFactor> = {
  petrol_car: {
    id: 'transport_petrol_car',
    label: 'Petrol Car (Solo)',
    value: 0.155,
    unit: 'kg CO2e / km',
    source: 'ICCT (International Council on Clean Transportation) India & ARAI',
    sourceUrl: 'https://theicct.org/publication/fuel-consumption-standards-for-cars-in-india/',
    year: 2022,
    notes: 'Assumes average BS-VI 1.2L petrol engine consuming 6.7 L/100km with single occupant.',
  },
  diesel_car: {
    id: 'transport_diesel_car',
    label: 'Diesel Car (Solo)',
    value: 0.140,
    unit: 'kg CO2e / km',
    source: 'ICCT India & ARAI Passenger Car Benchmark',
    sourceUrl: 'https://theicct.org',
    year: 2022,
    notes: 'Assumes 1.5L diesel engine consuming 5.2 L/100km with single occupant.',
  },
  cng_car: {
    id: 'transport_cng_car',
    label: 'CNG Car',
    value: 0.105,
    unit: 'kg CO2e / km',
    source: 'ARAI / CPCB (Central Pollution Control Board) Vehicle Testing Database',
    year: 2021,
    notes: 'Lower carbon density than liquid fuels; assumes 1-2 passengers.',
  },
  ev_car: {
    id: 'transport_ev_car',
    label: 'Electric Car (Grid Charged)',
    value: 0.108,
    unit: 'kg CO2e / km',
    source: 'BEE (Bureau of Energy Efficiency) & CEA Grid Baseline Database v19',
    year: 2023,
    // TODO_VERIFY: CEA grid factor varies from 0.716 to 0.82 depending on inclusion of T&D losses. EV efficiency assumed 15 kWh/100km.
    notes: 'Based on 15 kWh/100km consumption and national average grid intensity (0.72 kg CO2e/kWh).',
  },
  two_wheeler_petrol: {
    id: 'transport_two_wheeler_petrol',
    label: 'Two-Wheeler (Petrol, 100-150cc)',
    value: 0.048,
    unit: 'kg CO2e / km',
    source: 'ARAI Indian Drive Cycle Emissions Report',
    year: 2022,
    notes: 'Assumes 45-50 km/L real-world fuel economy for typical Indian commuter motorcycle/scooter.',
  },
  two_wheeler_ev: {
    id: 'transport_two_wheeler_ev',
    label: 'Electric Two-Wheeler',
    value: 0.018,
    unit: 'kg CO2e / km',
    source: 'BEE India E-Mobility Technical Evaluation',
    year: 2023,
    notes: 'Assumes ~2.5 kWh/100km charged on national grid.',
  },
  bus: {
    id: 'transport_bus',
    label: 'City Bus Transit',
    value: 0.035,
    unit: 'kg CO2e / passenger-km',
    source: 'Ministry of Housing and Urban Affairs (MoHUA) / CMPDI Urban Transport Evaluation',
    year: 2020,
    notes: 'Average fleet mix (CNG/Diesel) with average Indian city bus occupancy load factor (~65%).',
  },
  metro: {
    id: 'transport_metro',
    label: 'Urban Metro Rail',
    value: 0.022,
    unit: 'kg CO2e / passenger-km',
    source: 'Delhi Metro Rail Corporation (DMRC) Annual Sustainability Report',
    sourceUrl: 'https://www.delhimetrorail.com',
    year: 2022,
    notes: 'High-efficiency electrified mass rapid transit system per passenger-km.',
  },
  train: {
    id: 'transport_train',
    label: 'Intercity Train (Indian Railways)',
    value: 0.015,
    unit: 'kg CO2e / passenger-km',
    source: 'Indian Railways Mission 41K & TERI Energy Data Directory',
    year: 2021,
    notes: 'Weighted average of Indian Railways electrified network and diesel routes.',
  },
  auto_rickshaw: {
    id: 'transport_auto_rickshaw',
    label: 'Auto-Rickshaw (CNG / LPG)',
    value: 0.065,
    unit: 'kg CO2e / passenger-km',
    source: 'TERI (The Energy and Resources Institute) Urban Mobility Study',
    year: 2021,
    // TODO_VERIFY: Real-world shared auto occupancy vs solo ride-hail auto occupancy in Indian tier-1 vs tier-2 cities.
    notes: 'Based on 4-stroke CNG auto with average occupancy of 1.5 passengers.',
  },
  walking: {
    id: 'transport_walking',
    label: 'Walking',
    value: 0,
    unit: 'kg CO2e / km',
    source: 'IPCC Guidelines for National Greenhouse Gas Inventories',
    year: 2006,
    notes: 'Zero direct tailpipe emissions.',
  },
  cycling: {
    id: 'transport_cycling',
    label: 'Bicycle / Non-motorized',
    value: 0,
    unit: 'kg CO2e / km',
    source: 'IPCC Guidelines for National Greenhouse Gas Inventories',
    year: 2006,
    notes: 'Zero direct tailpipe emissions.',
  },
} as const;

/**
 * Electricity emission factors in kg CO2e per kWh.
 * India power grid is heavily coal-dominated (~70% generation mix).
 */
export const ELECTRICITY_FACTORS = {
  gridIndia: {
    id: 'electricity_grid_india',
    label: 'Indian National Electricity Grid Average',
    value: 0.716, // kg CO2e per kWh delivered
    unit: 'kg CO2e / kWh',
    source: 'Central Electricity Authority (CEA), CO2 Baseline Database for the Indian Power Sector, User Guide Version 19.0',
    sourceUrl: 'https://cea.nic.in/cdm-co2-baseline-database/',
    year: 2023,
    // TODO_VERIFY: CEA weighted average margin vs combined margin (operating margin ~0.82 kg/kWh vs combined margin ~0.716 kg/kWh).
    notes: 'Weighted average emission factor of all grid generation connected to the national grid in FY 2022-23.',
  },
  rooftopSolarOffset: {
    id: 'electricity_solar_offset',
    label: 'Rooftop Solar PV Grid Displacement',
    value: -0.671, // Net avoided emissions factoring in 0.045 lifecycle solar footprint
    unit: 'kg CO2e / kWh offset',
    source: 'NREL (National Renewable Energy Laboratory) / CEA Lifecycle Assessment',
    year: 2022,
    notes: 'Avoids 0.716 kg CO2e grid generation minus ~0.045 kg CO2e amortized lifecycle solar panel production emissions.',
  },
  ledLightingReductionFactor: {
    id: 'electricity_led_reduction',
    label: 'LED Efficiency Improvement over Incandescent/CFL',
    value: 0.15, // Lighting constitutes ~15-20% of domestic power; 100% LED saves ~60% of lighting energy = ~10% total bill
    unit: 'fractional savings',
    source: 'Bureau of Energy Efficiency (BEE) UJALA Scheme Evaluation',
    year: 2021,
    // TODO_VERIFY: Empirical domestic lighting fraction across Indian climatic zones (cooling heavy vs lighting heavy).
    notes: 'Used to scale domestic baseline based on user reported LED penetration.',
  },
} as const;

/**
 * Diet emission factors in kg CO2e per year.
 * Grounded in global meta-analyses (Poore & Nemecek, Science) calibrated to ICMR Indian food consumption data.
 */
export const DIET_FACTORS: Record<DietType, EmissionFactor> = {
  vegan: {
    id: 'diet_vegan',
    label: 'Plant-Based Vegan Diet',
    value: 1050,
    unit: 'kg CO2e / year',
    source: 'Poore & Nemecek (Science 2018), Our World in Data',
    sourceUrl: 'https://ourworldindata.org/carbon-footprint-food-methane',
    year: 2023,
    notes: 'Excludes all animal products, dairy, and eggs. Pulses, cereals, legumes, seasonal vegetables.',
  },
  vegetarian: {
    id: 'diet_vegetarian',
    label: 'Lacto-Vegetarian (Dairy-inclusive)',
    value: 1420,
    unit: 'kg CO2e / year',
    source: 'Poore & Nemecek (Science 2018) & ICMR-NIN Dietary Intake Baseline',
    year: 2023,
    notes: 'Includes milk, ghee, paneer, and curd. Indian cattle methane and dairy lifecycle adds ~370 kg CO2e/year over vegan.',
  },
  eggetarian: {
    id: 'diet_eggetarian',
    label: 'Eggetarian (Vegetarian + Eggs)',
    value: 1580,
    unit: 'kg CO2e / year',
    source: 'Poore & Nemecek (Science 2018) & Our World in Data',
    year: 2023,
    notes: 'Includes dairy and poultry eggs, but excludes meat and fish.',
  },
  non_vegetarian: {
    id: 'diet_non_vegetarian_base',
    label: 'Non-Vegetarian Baseline (1-2 meat meals/week)',
    value: 1950,
    unit: 'kg CO2e / year',
    source: 'Poore & Nemecek (Science 2018) & NSSO Household Consumption Survey',
    year: 2022,
    notes: 'Baseline for moderate Indian meat consumption (primarily poultry and fish, occasional mutton).',
  },
} as const;

/**
 * Incremental meat meal factor for non-vegetarian diet.
 * Each additional meat meal per week adds ~110 kg CO2e per year.
 */
export const MEAT_MEAL_INCREMENT_FACTOR: EmissionFactor = {
  id: 'diet_meat_meal_increment',
  label: 'Additional Meat Meal per Week',
  value: 110, // kg CO2e / year per weekly meal
  unit: 'kg CO2e / year / weekly meal',
  source: 'Our World in Data Food Emissions Database & ICMR portion sizes',
  year: 2023,
  // TODO_VERIFY: Breakdown between chicken (~6 kg CO2e/kg meat) and mutton/buff (~25-35 kg CO2e/kg meat) in average Indian diet.
  notes: 'Assumes average 150g portion of mixed poultry (75%) and red meat/mutton (25%).',
};

/**
 * Aviation emission factors in kg CO2e per passenger flight.
 * Includes radiative forcing index (RFI ~1.9x) for high-altitude non-CO2 climate impacts.
 */
export const TRAVEL_FACTORS = {
  shortHaulFlight: {
    id: 'travel_flight_short_haul',
    label: 'Domestic / Short-Haul Flight (< 1500 km)',
    value: 240, // kg CO2e per passenger one-way trip (e.g. BOM - DEL ~1150 km)
    unit: 'kg CO2e / flight',
    source: 'DGCA India & ICAO Carbon Emissions Calculator (with RFI multiplier)',
    sourceUrl: 'https://www.icao.int/environmental-protection/CarbonOffset/Pages/default.aspx',
    year: 2023,
    notes: 'Typical domestic sector (e.g., Delhi-Mumbai or Bangalore-Delhi) including high-altitude contrail multiplier.',
  },
  longHaulFlight: {
    id: 'travel_flight_long_haul',
    label: 'International / Long-Haul Flight (> 1500 km)',
    value: 1150, // kg CO2e per passenger one-way trip (average ~4500-6000 km)
    unit: 'kg CO2e / flight',
    source: 'ICAO / UK DEFRA Greenhouse Gas Reporting: Conversion Factors',
    year: 2023,
    notes: 'Average international haul departing from India (e.g., India-Europe, India-SE Asia, India-Gulf).',
  },
  intercityTrainPerKm: {
    id: 'travel_train_intercity',
    label: 'Intercity Train Travel',
    value: 0.015,
    unit: 'kg CO2e / km',
    source: 'Indian Railways Mission 41K',
    year: 2021,
    notes: 'Electrified trunk routes with high load capacity per passenger-km.',
  },
} as const;
