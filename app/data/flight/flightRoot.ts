import { AIRPORT_MAP } from "../airports";

export const TIER_1_HUBS = new Set([
    'DEL', 'BOM', 'BLR', 'HYD', 'MAA', 'CCU', 'PNQ', 'GOI', 'JAI', 'AMD'
]);

const PRIORITY_PAIRS: [string, string][] = [
    // Metro trunk routes (highest volume in India)
    ['DEL', 'BOM'], ['DEL', 'BLR'], ['DEL', 'HYD'], ['DEL', 'MAA'], ['DEL', 'CCU'],
    ['BOM', 'BLR'], ['BOM', 'HYD'], ['BOM', 'MAA'], ['BOM', 'CCU'],
    ['BLR', 'HYD'], ['BLR', 'MAA'], ['BLR', 'CCU'], ['HYD', 'MAA'], ['HYD', 'CCU'], ['MAA', 'CCU'],
    // Leisure + secondary hubs
    ['DEL', 'GOI'], ['BOM', 'GOI'], ['BLR', 'GOI'], ['HYD', 'GOI'], ['PNQ', 'GOI'], ['AMD', 'GOI'],
    ['DEL', 'PNQ'], ['BLR', 'PNQ'], ['HYD', 'PNQ'],
    ['DEL', 'AMD'], ['BOM', 'AMD'], ['BLR', 'AMD'],
    ['DEL', 'JAI'], ['BOM', 'JAI'], ['BLR', 'JAI'],
    ['DEL', 'SXR'], ['BOM', 'SXR'],
    ['DEL', 'COK'], ['BOM', 'COK'], ['BLR', 'COK'], ['MAA', 'COK'],
    ['BOM', 'TRV'], ['BLR', 'TRV'],
    ['DEL', 'JDH'],
    // Routes with measured Search Console demand (Sep 2026)
    ['BOM', 'NAG'], ['PNQ', 'NAG'], ['DEL', 'NAG'],
    ['BOM', 'IDR'], ['PNQ', 'IDR'], ['DEL', 'IDR'],
    ['HYD', 'BDQ'], ['DEL', 'BDQ'],
    ['BOM', 'PAT'], ['DEL', 'PAT'], ['BLR', 'PAT'], ['CCU', 'PAT'],
    ['MAA', 'VNS'], ['DEL', 'VNS'], ['BOM', 'VNS'], ['HYD', 'VNS'],
    ['DEL', 'GAU'], ['CCU', 'GAU'], ['BOM', 'GAU'],
    ['DEL', 'LKO'], ['BOM', 'LKO'], ['BLR', 'LKO'],
    ['MAA', 'IXZ'], ['CCU', 'IXZ'], ['DEL', 'IXZ'],
    // International (top outbound demand from India)
    ['DEL', 'DXB'], ['BOM', 'DXB'], ['BLR', 'DXB'], ['COK', 'DXB'], ['HYD', 'DXB'],
    ['DEL', 'SIN'], ['BOM', 'SIN'], ['BLR', 'SIN'], ['MAA', 'SIN'],
    ['DEL', 'BKK'], ['BOM', 'BKK'], ['BLR', 'BKK'], ['CCU', 'BKK'],
    ['DEL', 'LHR'], ['BOM', 'LHR'],
    ['DEL', 'JFK'], ['BOM', 'JFK'],
    ['BOM', 'MLE'], ['BLR', 'MLE'], ['COK', 'MLE'], ['DEL', 'MLE'],
    ['DEL', 'DPS'], ['DEL', 'HKT'], ['BOM', 'HKT'],
];

export const citySlug = (city: string) => city.toLowerCase().replace(/\s+/g, '-');
export function routeSlug(originCode: string, destCode: string): string {
    return `${citySlug(AIRPORT_MAP[originCode].city)}-to-${citySlug(AIRPORT_MAP[destCode].city)}`;
}

export function isRouteIndexable(originCode: string, destCode: string): boolean {
    return PRIORITY_PAIRS.some(([origin, destination]) =>
        (origin === originCode && destination === destCode) ||
        (destination === originCode && origin === destCode)
    );
}


export const FOOTER_ROUTES: { slug: string; name: string }[] = [
    ['DEL', 'BOM'], ['BOM', 'DEL'], ['DEL', 'BLR'], ['BOM', 'BLR'], ['DEL', 'HYD'],
    ['BOM', 'GOI'], ['DEL', 'GOI'], ['BOM', 'NAG'], ['PNQ', 'IDR'], ['PAT', 'BOM'],
    ['MAA', 'VNS'], ['LKO', 'BOM'], ['DEL', 'GAU'], ['DEL', 'DXB'], ['BOM', 'DXB'],
    ['DEL', 'SIN'], ['DEL', 'BKK'], ['DEL', 'LHR'],
].map(([o, d]) => ({ slug: routeSlug(o, d), name: `${AIRPORT_MAP[o].city} to ${AIRPORT_MAP[d].city}` }));
