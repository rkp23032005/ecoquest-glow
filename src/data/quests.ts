import { Quest, Category, QuestDifficulty } from "@/types";
import {
  TRANSPORT_FACTORS,
  ELECTRICITY_FACTORS,
  MEAT_MEAL_INCREMENT_FACTOR,
  TRAVEL_FACTORS,
} from "@/data/emissionFactors";

/**
 * Helper to compute real kg CO2e savings directly from emission factors.
 * Ensures zero hardcoded numbers.
 */

// 1. Commute: Switching 20 km daily commute from Solo Petrol Car to Metro for 3 days
// Formula: 3 days * 20 km * (petrol_car_factor - metro_factor)
const METRO_3_DAYS_SAVED_KG = Number(
  (
    3 *
    20 *
    (TRANSPORT_FACTORS.petrol_car.value - TRANSPORT_FACTORS.metro.value)
  ).toFixed(1)
); // 3 * 20 * (0.155 - 0.022) = 7.98 kg

// 2. Commute: Switching 15 km daily commute from Petrol Two-Wheeler to Bicycle for 5 days
// Formula: 5 days * 15 km * two_wheeler_petrol_factor
const CYCLE_5_DAYS_SAVED_KG = Number(
  (5 * 15 * TRANSPORT_FACTORS.two_wheeler_petrol.value).toFixed(1)
); // 5 * 15 * 0.048 = 3.6 kg

// 3. Commute: Carpooling with 2 colleagues for 5 days (20 km/day solo petrol car)
// Formula: 5 days * 20 km * (petrol_car_factor - petrol_car_factor / 3)
const CARPOOL_WEEK_SAVED_KG = Number(
  (
    5 *
    20 *
    (TRANSPORT_FACTORS.petrol_car.value - TRANSPORT_FACTORS.petrol_car.value / 3)
  ).toFixed(1)
); // 100 * (0.155 - 0.0517) = 10.3 kg

// 4. Energy: Replacing 5 standard 60W bulbs with 9W LEDs (used 4 hrs/day for 1 year)
// Formula: 5 * (60 - 9)W * 4 hrs * 365 days / 1000 * grid_factor
const LED_5_BULBS_ANNUAL_SAVED_KG = Number(
  (
    (5 * (60 - 9) * 4 * 365) /
    1000 *
    ELECTRICITY_FACTORS.gridIndia.value
  ).toFixed(1)
); // 372.3 kWh * 0.716 = 266.6 kg

// 5. Energy: Setting AC thermostat to 24°C for 14 days (saving ~1.2 kWh/day)
// Formula: 14 days * 1.2 kWh * grid_factor
const AC_24C_FORTNIGHT_SAVED_KG = Number(
  (14 * 1.2 * ELECTRICITY_FACTORS.gridIndia.value).toFixed(1)
); // 16.8 * 0.716 = 12.0 kg

// 6. Energy: Phantom standby power purge for 7 days (~0.5 kWh/day)
// Formula: 7 days * 0.5 kWh * grid_factor
const STANDBY_POWER_SAVED_KG = Number(
  (7 * 0.5 * ELECTRICITY_FACTORS.gridIndia.value).toFixed(1)
); // 3.5 * 0.716 = 2.5 kg

// 7. Diet: Go meat-free for 7 days (avoiding 4 meat meals)
// Formula: 4 meals * (MEAT_MEAL_INCREMENT_FACTOR / 52 weeks)
const MEAT_FREE_WEEK_SAVED_KG = Number(
  (4 * (MEAT_MEAL_INCREMENT_FACTOR.value / 52)).toFixed(1)
); // 4 * (110 / 52) = 8.46 ≈ 8.5 kg

// 8. Diet: Plant-Powered Lunchbox (5 plant-based lunches instead of chicken curry)
// Formula: 5 meals * (MEAT_MEAL_INCREMENT_FACTOR / 52 weeks)
const PLANT_LUNCHBOX_SAVED_KG = Number(
  (5 * (MEAT_MEAL_INCREMENT_FACTOR.value / 52)).toFixed(1)
); // 5 * 2.115 = 10.6 kg

// 9. Travel: Choose Indian Railways instead of 1 domestic flight (Delhi-Mumbai 1400 km)
// Formula: flight_factor - (1400 km * train_factor)
const TRAIN_OVER_FLIGHT_SAVED_KG = Number(
  (
    TRAVEL_FACTORS.shortHaulFlight.value -
    1400 * TRANSPORT_FACTORS.train.value
  ).toFixed(1)
); // 240 - (1400 * 0.015 = 21) = 219 kg

// 10. Travel: Combine local errands into a single multi-stop trip (avoiding 20 km auto-rickshaw)
// Formula: 20 km * auto_rickshaw_factor
const TRIP_CHAINING_SAVED_KG = Number(
  (20 * TRANSPORT_FACTORS.auto_rickshaw.value).toFixed(1)
); // 20 * 0.065 = 1.3 kg

export interface QuestTemplate {
  id: string;
  title: string;
  description: string;
  category: Category;
  kgSavedPerCompletion: number;
  durationDays: number;
  difficulty: QuestDifficulty;
  actionableTip: string;
}

export const QUEST_TEMPLATES: QuestTemplate[] = [
  {
    id: "quest_metro_commute_3days",
    title: "Metro Master: 3-Day Commute Sprint",
    description: "Take the urban Metro rail instead of a private car for 3 commute days this week.",
    category: "transport",
    kgSavedPerCompletion: METRO_3_DAYS_SAVED_KG,
    durationDays: 7,
    difficulty: "medium",
    actionableTip: "Recharge your metro smart card in advance and avoid peak-hour highway traffic.",
  },
  {
    id: "quest_cycle_short_trips",
    title: "Pedal Power: 5 Days on Two Wheels",
    description: "Cycle or walk for short neighborhood trips under 3km instead of starting a motorcycle.",
    category: "transport",
    kgSavedPerCompletion: CYCLE_5_DAYS_SAVED_KG,
    durationDays: 7,
    difficulty: "easy",
    actionableTip: "A 10-minute bicycle ride burns 60 kcal and produces zero direct exhaust emissions.",
  },
  {
    id: "quest_carpool_commute",
    title: "Rideshare Alliance: Carpool Week",
    description: "Share your commute car with at least 2 colleagues or neighbours for 5 office trips.",
    category: "transport",
    kgSavedPerCompletion: CARPOOL_WEEK_SAVED_KG,
    durationDays: 7,
    difficulty: "medium",
    actionableTip: "Use apps like Quick Ride or setup a neighborhood WhatsApp carpool pool.",
  },
  {
    id: "quest_led_home_upgrade",
    title: "UJALA Spirit: Switch 5 Bulbs to LED",
    description: "Swap 5 legacy incandescent or CFL bulbs in your home with 9W BEE 5-star LEDs.",
    category: "electricity",
    kgSavedPerCompletion: LED_5_BULBS_ANNUAL_SAVED_KG,
    durationDays: 30,
    difficulty: "medium",
    actionableTip: "Subsidized 9W LEDs are available at post offices and electricity DISCOM centres under the UJALA scheme.",
  },
  {
    id: "quest_ac_24c_challenge",
    title: "24°C Comfort: AC Efficiency Fortnight",
    description: "Keep your AC thermostat set at 24°C or above for 14 days and run a ceiling fan on low.",
    category: "electricity",
    kgSavedPerCompletion: AC_24C_FORTNIGHT_SAVED_KG,
    durationDays: 14,
    difficulty: "easy",
    actionableTip: "BEE states that every 1°C increase on your AC reduces electricity draw by 6%.",
  },
  {
    id: "quest_standby_purge",
    title: "Vampire Power Hunt: Standby Purge",
    description: "Switch off wall sockets for televisions, microwaves, and chargers when not actively in use for 7 days.",
    category: "electricity",
    kgSavedPerCompletion: STANDBY_POWER_SAVED_KG,
    durationDays: 7,
    difficulty: "easy",
    actionableTip: "Use multi-plug extension strips with master switches to cut standby power effortlessly.",
  },
  {
    id: "quest_meatless_week",
    title: "Green Plate: 7 Days Meat-Free",
    description: "Eat delicious vegetarian Indian meals (dals, paneer, rajma, seasonal sabzi) all week.",
    category: "diet",
    kgSavedPerCompletion: MEAT_FREE_WEEK_SAVED_KG,
    durationDays: 7,
    difficulty: "medium",
    actionableTip: "Traditional thalis offer complete proteins by pairing whole grains with pulses and curd.",
  },
  {
    id: "quest_plant_lunchbox",
    title: "Plant-Powered Dabba: 5 Lunches",
    description: "Pack 5 wholesome plant-based lunches for work or college instead of ordering chicken or mutton.",
    category: "diet",
    kgSavedPerCompletion: PLANT_LUNCHBOX_SAVED_KG,
    durationDays: 7,
    difficulty: "easy",
    actionableTip: "Try chana masala, dal makhani, or sprouted mung salad for sustained afternoon energy.",
  },
  {
    id: "quest_train_voyager",
    title: "Electrified Rail Voyager: Train Over Flight",
    description: "Book an interstate train (Vande Bharat / Rajdhani Express) instead of flying for your next route.",
    category: "travel",
    kgSavedPerCompletion: TRAIN_OVER_FLIGHT_SAVED_KG,
    durationDays: 30,
    difficulty: "hard",
    actionableTip: "Indian Railways is >90% electrified and produces a fraction of aviation emissions.",
  },
  {
    id: "quest_trip_chaining",
    title: "Trip Chaining: Smart Errand Batching",
    description: "Consolidate 3 separate weekly market trips into one single optimized round-trip.",
    category: "travel",
    kgSavedPerCompletion: TRIP_CHAINING_SAVED_KG,
    durationDays: 7,
    difficulty: "easy",
    actionableTip: "Plan errands sequentially along a single route to avoid unnecessary cold engine starts.",
  },
];

/**
 * Initializes default quest objects with status 'available'.
 */
export function createDefaultQuests(): Quest[] {
  return QUEST_TEMPLATES.map((tmpl) => ({
    ...tmpl,
    status: "available" as const,
  }));
}
