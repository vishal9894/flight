export interface FlightSearchParams {
  from: string;
  to: string;
  departure: string;
  returnDate?: string;
  multiCity?: string;
  tripType: string;
  passengers: number;
  children?: number;
  infants?: number;
  travelClass: string;
  fareType: string;
}

export interface FlightSegment {
  airlineCode: string;
  flightNumber: string;
  origin: string;
  originCity: string;
  destination: string;
  destinationCity: string;
  depTime: string;
  arrTime: string;
  duration: number;
  baggage: string | null;
  cabinBaggage: string | null;
  noOfSeatAvailable: number;
  cabinClass: number;
  craft: string;
  layoverTime: number;
}

export interface FlightFare {
  resultIndex: string;
  source: number;
  isRefundable: boolean;
  isLCC: boolean;
  price: {
    currency: string;
    total: number;
    base: number;
    tax: number;
  };
  baggage: string | null;
  cabinBaggage: string | null;
  cabinClass: number;
  seatsAvailable: number;
}

export interface FlightJourney {
  duration: number;
  stops: number;
  airlineName: string;
  segments: FlightSegment[];
}

export interface FlightOption {
  searchId?: string;
  traceId?: string;
  flights: {
    outbound: FlightJourney;
    inbound?: FlightJourney;
  };
  fares: FlightFare[];
}

export interface ProcessedFlight {
  id: string;
  traceId: string;
  airlineCode: string;
  airlineName: string;
  outbound: FlightJourney;
  inbound?: FlightJourney;
  fare: FlightFare;
  fares: FlightFare[];
  price: number;
}

export interface FlightResultCardProps {
  flight: ProcessedFlight;
  searchInfo?: Pick<FlightSearchParams, "passengers" | "children" | "infants">;
}

export interface SearchParams {
  from?: string;
  to?: string;
  departure?: string;
  returnDate?: string;
  multiCity?: string;
  tripType?: string;
  passengers?: string;
  children?: string;
  infants?: string;
  travelClass?: string;
  fareType?: string;
}

export type SortType =
  | "recommended"
  | "price-low"
  | "price-high"
  | "departure"
  | "duration";

export interface Airport {
  code: string;
  city: string;
  name: string;
  country: string;
}

export interface FlightSearchFormValues {
  from: string;
  to: string;
  departure: string;
  returnDate?: string;
  multiCity?: string;
  tripType: string;
  passengers: number;
  children?: number;
  infants?: number;
  travelClass: string;
  fareType: string;
}

export interface FlightCardProps {
  initialSearch?: FlightSearchFormValues;
  onSearch?: (query: string) => void;
}

export interface FlightSearchRequest {
  from: string;
  to: string;
  departure: string;
  multiCity?: string;
  passengers: number;
  travelClass: string;
  tripType: string;
  children?: number;
  infants?: number;
}

export interface FareQuoteRequest {
  traceId: string;
  resultIndex: string;
}

export type Passenger = {
  title: string;
  firstName: string;
  lastName: string;
  gender: string;
  dob: string;
  passport: string;
  pan: string;
  passportExpiry: string;
  passportCountry: string;
};

export type BookingDetails = {
  traceId: string;
  resultIndex: string;
  passengers: Passenger[];
  phone: string;
  email: string;
};

export interface FlightsDetailsProps {
  traceId?: string;
  resultIndex?: string;
  passengerCount?: number;
  passportRequired?: boolean;
  onContinue?: (details: BookingDetails) => Promise<void> | void;
  onAddOn?: (type: "seats" | "meals" | "baggage") => void;
}

export type Segment = {
  airlineCode?: string;
  flightNumber?: string;
  origin?: string;
  originCity?: string;
  destination?: string;
  destinationCity?: string;
  depTime?: string;
  arrTime?: string;
  departureTerminal?: string;
  arrivalTerminal?: string;
  cabinBaggage?: string;
  baggage?: string;
};

export type Journey = {
  airlineName?: string;
  duration?: number;
  stops?: number;
  segments?: Segment[];
};

export type Fare = {
  resultIndex?: string;
  isRefundable?: boolean;
  baggage?: string;
  cabinBaggage?: string;
  price?: { currency?: string; total?: number; base?: number; tax?: number };
};

export type Quote = {
  flights?: { outbound?: Journey; inbound?: Journey };
  fares?: Fare[];
  fare?: Fare;
  price?: Fare["price"];
  baggage?: string;
  cabinBaggage?: string;
  isRefundable?: boolean;
  cancellationPolicy?: string;
  dateChangePolicy?: string;
  passengerTypes?: number[];
  passportRequired?: boolean;
  panRequired?: boolean;
  fullPassportRequired?: boolean;
  priceChanged?: boolean;
  baggageChanged?: boolean;
  fareClass?: string;
  traceId?: string;
  gstMandatory?: boolean;
};

export interface TermsField {
  label: string;
  value: string;
}

export interface TboAirport {
  AirportCode?: string;
  CityName?: string;
  Terminal?: string;
}

export interface TboSegment {
  Airline?: {
    AirlineCode?: string;
    AirlineName?: string;
    FlightNumber?: string;
  };
  Origin?: { Airport?: TboAirport; DepTime?: string };
  Destination?: { Airport?: TboAirport; ArrTime?: string };
  Duration?: number;
  AccumulatedDuration?: number;
  GroundTime?: number;
  Baggage?: string | null;
  CabinBaggage?: string;
}

export interface FareQuoteResponse {
  success?: boolean;
  message?: string;
  data?: {
    airline?: string;
    stops?: number;
    price?: { total?: number; base?: number; taxes?: number };
    baggage?: { checkin?: string; cabin?: string };
  };
  rawTboResponse?: {
    ResponseStatus?: number;
    Error?: { ErrorCode?: number; ErrorMessage?: string };
    TraceId?: string;
    IsPriceChanged?: boolean;
    FlightDetailChangeInfo?: string;
    Results?: {
      ResultIndex?: string;
      IsRefundable?: boolean;
      IsPanRequiredAtBook?: boolean;
      IsPanRequiredAtTicket?: boolean;
      IsPassportRequiredAtBook?: boolean;
      IsPassportRequiredAtTicket?: boolean;
      IsPassportFullDetailRequiredAtBook?: boolean;
      IsGSTMandatory?: boolean;
      FareClassification?: { Type?: string };
      Fare?: {
        Currency?: string;
        PublishedFare?: number;
        BaseFare?: number;
        Tax?: number;
      };
      FareBreakdown?: { PassengerType: number; PassengerCount: number }[];
      Segments?: TboSegment[][];
    };
  };
}

export type ReviewSearchParams = {
  traceId?: string | string[];
  resultIndex?: string | string[];
  passengers?: string | string[];
  children?: string | string[];
  infants?: string | string[];
};

export type MultiCitySegment = {
  from: Airport;
  to: Airport;
  date: string;
};
