export type LocationPin = {
  id: string;
  city: string;
  country: string;
  address: string;
  hours: string;
  lat: number;
  lng: number;
  services: string[];
  serviceTypes: ("Air" | "Ocean" | "Ground" | "Customs" | "Warehouse")[];
};

export const locationPins: LocationPin[] = [
  {
    id: "lhr",
    city: "London",
    country: "United Kingdom",
    address: "Heathrow Cargo Centre, Hounslow TW6 3SH",
    hours: "Mon–Sun 06:00–22:00",
    lat: 51.47,
    lng: -0.4543,
    services: ["UK & Europe hub", "Air freight", "Customs", "Last-mile"],
    serviceTypes: ["Air", "Ground", "Customs"]
  },
  {
    id: "fra",
    city: "Frankfurt",
    country: "Germany",
    address: "Cargo City Süd, 60549 Frankfurt",
    hours: "Mon–Fri 07:00–20:00",
    lat: 50.0379,
    lng: 8.5622,
    services: ["European hub", "Air freight", "Customs brokerage", "Warehousing"],
    serviceTypes: ["Air", "Customs", "Warehouse"]
  },
  {
    id: "rtm",
    city: "Rotterdam",
    country: "Netherlands",
    address: "Maasvlakte Distribution Park, 3199 Rotterdam",
    hours: "Mon–Sat 06:00–21:00",
    lat: 51.9244,
    lng: 4.4777,
    services: ["Ocean FCL/LCL", "European road linehaul", "Customs"],
    serviceTypes: ["Ocean", "Ground", "Customs"]
  },
  {
    id: "lax",
    city: "Los Angeles",
    country: "USA",
    address: "1 World Way, Los Angeles, CA",
    hours: "Mon–Sun 06:00–22:00",
    lat: 33.9416,
    lng: -118.4085,
    services: ["Express air", "Customs", "Last-mile"],
    serviceTypes: ["Air", "Ground", "Customs"]
  },
  {
    id: "dxb",
    city: "Dubai",
    country: "UAE",
    address: "Dubai Logistics City",
    hours: "24/7 operations desk",
    lat: 24.8964,
    lng: 55.1614,
    services: ["Ocean FCL", "Air express", "Bonded storage"],
    serviceTypes: ["Ocean", "Air", "Warehouse"]
  },
  {
    id: "sin",
    city: "Singapore",
    country: "Singapore",
    address: "Airline House, Changi",
    hours: "Mon–Sun 05:00–23:00",
    lat: 1.3644,
    lng: 103.9915,
    services: ["Regional hub", "Customs", "Fulfillment"],
    serviceTypes: ["Air", "Customs", "Warehouse"]
  },
  {
    id: "ord",
    city: "Chicago",
    country: "USA",
    address: "O'Hare Cargo Campus",
    hours: "Mon–Sun 05:00–21:00",
    lat: 41.9742,
    lng: -87.9073,
    services: ["Ground linehaul", "Air", "Cross-dock"],
    serviceTypes: ["Ground", "Air"]
  }
];
