import type { TyzenStore } from "@/lib/data/types";

export const DEFAULT_STORE: TyzenStore = {
  settings: {
    companyName: "Your Company Ltd",
    companyAddressLine1: "",
    companyCity: "",
    companyPostcode: "",
    companyPhone: "",
    companyEmail: "",
    vatNumber: "",
    quoteTerms:
      "This quotation is valid for the period stated. Prices are subject to VAT at the prevailing rate. Work will commence upon written acceptance.",
    defaultHourlyRate: 65,
    vatRatePercent: 20,
    quoteValidityDays: 30,
  },
  sites: [
    {
      id: "site-demo-1",
      name: "City Centre Kitchen",
      clientName: "Metro Dining Ltd",
      addressLine1: "42 High Street",
      city: "Manchester",
      postcode: "M1 1AA",
      country: "GB",
      contactName: "Site Manager",
      contactPhone: "0161 000 0000",
      accessNotes: "Out-of-hours access required. Report to reception.",
    },
  ],
  quotes: [],
  plans: [],
  certificates: [],
  quoteSequence: 1,
  planSequence: 1,
  certificateSequence: 1,
};

export const STORAGE_KEY = "tyzen-store-v1";
