export interface BusCity {
    code: number;
    name: string;
    state?: string;
}


export interface BusSearchRequest {
  FromCityCode: number;
  ToCityCode: number;
  DepartDate: string;
}

export interface BusSearchResult {
  ResultIndex: number | string;
  RouteId?: number | string;
  SrdvIndex?: number | string;
  DepartureTime: string;
  ArrivalTime: string;
  Duration: number;
  AvailableSeats: number;
  Bookable: boolean;
  BusType: string;
  TravelsName: string;
  IsArrivingNextDay: boolean;
  IsAC: boolean;
  Seater: boolean;
  Sleeper: boolean;
  MTicketEnabled?: boolean;
  MaxSeatsPerTicket?: number;
  DisplayFare: number | string;
  Amenities?: Array<{ Name: string }>;
  CancellationPolicies?: Array<{ PolicyString: string }>;
  BoardingPoints?: BusPoint[];
  DroppingPoints?: BusPoint[];
}

export interface BusPoint {
  Id: number | string;
  Name: string;
  Address?: string;
  Location?: string;
  Landmark?: string;
  Time: string;
  IsPrime?: boolean;
}

export interface BusSearchResponse {
  success: boolean;
  traceId: number | string;
  resultCount: number;
  data: {
    TraceId: number | string;
    Error?: {
      ErrorCode: number;
      ErrorMessage?: string;
    } | null;
    Result?: BusSearchResult[] | null;
  };
}


export interface BusSeatLayoutRequest {
  TraceId: number | string;
  ResultIndex: number | string;
  SrdvIndex: number | string;
}

export interface BusSeat {
  ColumnNo: number;
  RowNo: number;
  IsLadiesSeat: boolean | string;
  IsMalesSeat: boolean | string;
  IsUpper: boolean;
  SeatName: string;
  SeatStatus: boolean | string;
  DoubleBirth: boolean | string;
  Width: number | string;
  SeatFare: number;
  SeatType: string;
}

export type BusSeatRow = Record<string, BusSeat>;

export interface BusSeatLayoutResponse {
  success: boolean;
  data: {
    Error?: {
      ErrorCode: number;
      ErrorMessage?: string;
    } | null;
    TraceId: number | string;
    SrdvIndex: number | string;
    ResultIndex: number | string;
    AvailableSeats: number;
    PaxIdRequired: string;
    FromCityId: number;
    ToCityId: number;
    Seater: boolean;
    Sleeper: boolean;
    Result: BusSeatRow[];
    ResultUpperSeat?: Record<string, BusSeatRow> | false | null;
  };
}
