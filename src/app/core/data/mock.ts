import type { Amenity, Guest, RateEntry, Reservation, Room, RoomType } from './types';

// Curated Unsplash sets by theme (IDs verified). Hotel rooms/pool/resort +
// staff/guest portraits. Deterministic by seed.
const IMG: Record<string, string[]> = {
  hotel: ['1584132967334-10e028bd69f7', '1578683010236-d716f9a3f461', '1455587734955-081b22074882', '1611892440504-42a792e24d32', '1445019980597-93fa8acb246c', '1631049307264-da0ec9d70304', '1542314831-068cd1dbfeeb', '1568495248636-6432b97bd949', '1571003123894-1f0594d2b5d9', '1497366754035-f200968a6e72', '1618773928121-c32242e63f39', '1517825738774-7de9363ef735'],
  people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
};
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function imgCategory(seed: string): string {
  const s = seed.toLowerCase();
  if (/guest|client|user|person|team|member|author|testi|review|avatar|profile|staff/.test(s)) return 'people';
  return 'hotel';
}
function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
}
/** Photo URL for a room-type gallery image (deterministic via slug + index). */
export function photoUrl(slug: string, i: number, w = 800, h = 600): string {
  const ids = IMG[imgCategory(slug)] ?? IMG['hotel'];
  return unsplash(ids[imgHash(`${slug}-${i}`) % ids.length], w, h);
}

// Mock "today" anchor so the dataset stays meaningful regardless of clock.
// Reservations are spread around this date (arrivals / departures / in-house).
export const TODAY = '2026-05-31';

function iso(offsetDays: number): string {
  const d = new Date(TODAY + 'T00:00:00');
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

const A = {
  wifi: 'wifi', breakfast: 'breakfast', ac: 'ac', tv: 'tv', minibar: 'minibar',
  safe: 'safe', balcony: 'balcony', bathtub: 'bathtub', seaView: 'seaView',
  cityView: 'cityView', workspace: 'workspace', coffee: 'coffee', jacuzzi: 'jacuzzi',
  livingRoom: 'livingRoom', kitchenette: 'kitchenette', sofaBed: 'sofaBed',
};

// ---- Room types ---------------------------------------------------------

export const ROOM_TYPES: RoomType[] = [
  {
    id: 1, slug: 'standard-casal', name: 'Standard Casal', capacity: 2, bed: 'double', baseRate: 320, size: 22,
    description: 'Quarto aconchegante com cama de casal, ideal para uma estadia confortável a dois. Ambiente silencioso e enxoval premium.',
    amenities: [A.wifi, A.ac, A.tv, A.safe, A.coffee], photos: 5, featured: false,
  },
  {
    id: 2, slug: 'superior-twin', name: 'Superior Twin', capacity: 2, bed: 'twin', baseRate: 380, size: 26,
    description: 'Duas camas de solteiro, perfeito para amigos ou viagens a trabalho. Escrivaninha de trabalho e iluminação inteligente.',
    amenities: [A.wifi, A.ac, A.tv, A.safe, A.workspace, A.coffee], photos: 5, featured: false,
  },
  {
    id: 3, slug: 'deluxe-vista-mar', name: 'Deluxe Vista Mar', capacity: 2, bed: 'queen', baseRate: 540, size: 32,
    description: 'Ampla suíte com cama queen e varanda privativa com vista para o mar. Banheira de imersão e mimos de boas-vindas.',
    amenities: [A.wifi, A.ac, A.tv, A.minibar, A.safe, A.balcony, A.bathtub, A.seaView, A.coffee], photos: 6, featured: true,
  },
  {
    id: 4, slug: 'family-suite', name: 'Family Suite', capacity: 4, bed: 'king', baseRate: 680, size: 45,
    description: 'Suíte familiar com cama king e sofá-cama, sala de estar integrada e copa. Espaço para toda a família com conforto.',
    amenities: [A.wifi, A.ac, A.tv, A.minibar, A.safe, A.livingRoom, A.sofaBed, A.kitchenette, A.coffee], photos: 6, featured: true,
  },
  {
    id: 5, slug: 'master-suite', name: 'Master Suite', capacity: 2, bed: 'king', baseRate: 920, size: 55,
    description: 'Suíte master com cama king, sala de estar, hidromassagem e vista panorâmica da cidade. Serviço de quarto 24h incluso.',
    amenities: [A.wifi, A.ac, A.tv, A.minibar, A.safe, A.balcony, A.jacuzzi, A.cityView, A.livingRoom, A.coffee], photos: 6, featured: true,
  },
  {
    id: 6, slug: 'studio-executivo', name: 'Studio Executivo', capacity: 1, bed: 'queen', baseRate: 420, size: 28,
    description: 'Studio pensado para o viajante de negócios: estação de trabalho ergonômica, café premium e check-in expresso.',
    amenities: [A.wifi, A.ac, A.tv, A.safe, A.workspace, A.minibar, A.coffee], photos: 5, featured: false,
  },
];

// ---- Rooms (40 across 5 floors) ----------------------------------------

const ROOM_STATUS_CYCLE: Room['status'][] = ['livre', 'ocupado', 'limpeza', 'reservado', 'livre', 'ocupado', 'manutencao', 'livre'];

function buildRooms(): Room[] {
  const rooms: Room[] = [];
  let id = 1;
  // floor -> list of room-type ids placed on that floor
  const layout: Record<number, number[]> = {
    1: [1, 1, 6, 6, 2, 2, 1, 6],
    2: [1, 2, 2, 1, 3, 3, 2, 1],
    3: [3, 3, 4, 4, 2, 1, 3, 2],
    4: [4, 4, 5, 3, 3, 4, 1, 2],
    5: [5, 5, 4, 3, 5, 3, 4, 1],
  };
  let cycle = 0;
  for (const floorStr of Object.keys(layout)) {
    const floor = Number(floorStr);
    layout[floor].forEach((typeId, idx) => {
      const number = `${floor}${String(idx + 1).padStart(2, '0')}`;
      rooms.push({ id: id++, number, floor, roomTypeId: typeId, status: ROOM_STATUS_CYCLE[cycle % ROOM_STATUS_CYCLE.length] });
      cycle++;
    });
  }
  return rooms;
}

export const ROOMS: Room[] = buildRooms();

// ---- Guests (20) --------------------------------------------------------

export const GUESTS: Guest[] = [
  { id: 1, name: 'Mariana Lopes', email: 'mariana.lopes@email.com', phone: '+55 11 99100-3001', document: '123.456.789-01', country: 'BR', tier: 'ouro', stays: 12, notes: 'Prefere andar alto, longe do elevador.' },
  { id: 2, name: 'Carlos Eduardo Pinto', email: 'carlos.pinto@email.com', phone: '+55 21 99100-3002', document: '234.567.890-12', country: 'BR', tier: 'prata', stays: 6, notes: 'Alergia a penas — travesseiro anti-alérgico.' },
  { id: 3, name: 'Ana Beatriz Costa', email: 'ana.costa@email.com', phone: '+55 31 99100-3003', document: '345.678.901-23', country: 'BR', tier: 'bronze', stays: 2, notes: '' },
  { id: 4, name: 'John Miller', email: 'john.miller@email.com', phone: '+1 415 555-0104', document: 'US-PA-90381', country: 'US', tier: 'ouro', stays: 9, notes: 'Late check-out sempre que possível.' },
  { id: 5, name: 'Sofía Hernández', email: 'sofia.hernandez@email.com', phone: '+34 600 555 105', document: 'ES-PA-55210', country: 'ES', tier: 'prata', stays: 4, notes: 'Vegetariana — avisar restaurante.' },
  { id: 6, name: 'Rafael Almeida', email: 'rafael.almeida@email.com', phone: '+55 11 99100-3006', document: '456.789.012-34', country: 'BR', tier: 'bronze', stays: 1, notes: '' },
  { id: 7, name: 'Juliana Ferreira', email: 'juliana.ferreira@email.com', phone: '+55 41 99100-3007', document: '567.890.123-45', country: 'BR', tier: 'prata', stays: 5, notes: 'Lua de mel — decoração especial.' },
  { id: 8, name: 'Marco Rossi', email: 'marco.rossi@email.com', phone: '+39 320 555 0108', document: 'IT-PA-77120', country: 'IT', tier: 'bronze', stays: 1, notes: '' },
  { id: 9, name: 'Patrícia Souza', email: 'patricia.souza@email.com', phone: '+55 51 99100-3009', document: '678.901.234-56', country: 'BR', tier: 'ouro', stays: 14, notes: 'Cliente corporativo — fatura para empresa.' },
  { id: 10, name: 'Lucas Martins', email: 'lucas.martins@email.com', phone: '+55 11 99100-3010', document: '789.012.345-67', country: 'BR', tier: 'bronze', stays: 3, notes: '' },
  { id: 11, name: 'Emily Clark', email: 'emily.clark@email.com', phone: '+44 7700 900111', document: 'UK-PA-31002', country: 'GB', tier: 'prata', stays: 7, notes: 'Berço para bebê.' },
  { id: 12, name: 'Fernanda Dias', email: 'fernanda.dias@email.com', phone: '+55 81 99100-3012', document: '890.123.456-78', country: 'BR', tier: 'bronze', stays: 2, notes: '' },
  { id: 13, name: 'Diego Ramírez', email: 'diego.ramirez@email.com', phone: '+54 11 5555 0113', document: 'AR-PA-44781', country: 'AR', tier: 'prata', stays: 4, notes: '' },
  { id: 14, name: 'Beatriz Nogueira', email: 'beatriz.nogueira@email.com', phone: '+55 11 99100-3014', document: '901.234.567-89', country: 'BR', tier: 'ouro', stays: 11, notes: 'Sempre solicita quarto silencioso.' },
  { id: 15, name: 'Thiago Barbosa', email: 'thiago.barbosa@email.com', phone: '+55 62 99100-3015', document: '012.345.678-90', country: 'BR', tier: 'bronze', stays: 1, notes: '' },
  { id: 16, name: 'Hannah Schmidt', email: 'hannah.schmidt@email.com', phone: '+49 151 5550116', document: 'DE-PA-66510', country: 'DE', tier: 'prata', stays: 6, notes: 'Check-in tardio (após 22h).' },
  { id: 17, name: 'Gustavo Henrique', email: 'gustavo.henrique@email.com', phone: '+55 11 99100-3017', document: '111.222.333-44', country: 'BR', tier: 'bronze', stays: 2, notes: '' },
  { id: 18, name: 'Camila Ribeiro', email: 'camila.ribeiro@email.com', phone: '+55 71 99100-3018', document: '222.333.444-55', country: 'BR', tier: 'prata', stays: 5, notes: '' },
  { id: 19, name: 'Pedro Carvalho', email: 'pedro.carvalho@email.com', phone: '+55 11 99100-3019', document: '333.444.555-66', country: 'BR', tier: 'ouro', stays: 10, notes: 'Programa de fidelidade — upgrade cortesia.' },
  { id: 20, name: 'Laura Gómez', email: 'laura.gomez@email.com', phone: '+57 300 555 0120', document: 'CO-PA-88210', country: 'CO', tier: 'bronze', stays: 1, notes: '' },
];

// ---- Reservations (30 around TODAY) ------------------------------------
// channels weighted toward direct + OTAs; statuses cover all states.

interface ResSeed {
  guestId: number; roomTypeId: number; roomId: number | null;
  inOffset: number; nights: number; guests: number;
  status: Reservation['status']; channel: Reservation['channel']; paidPct?: number; notes?: string;
}

const RT = (id: number) => ROOM_TYPES.find((r) => r.id === id)!;

const seeds: ResSeed[] = [
  // In-house (checked in, spanning today)
  { guestId: 1, roomTypeId: 5, roomId: 33, inOffset: -2, nights: 4, guests: 2, status: 'checkin', channel: 'direto', notes: 'VIP — upgrade aplicado.' },
  { guestId: 9, roomTypeId: 2, roomId: 9, inOffset: -1, nights: 3, guests: 1, status: 'checkin', channel: 'direto' },
  { guestId: 4, roomTypeId: 3, roomId: 18, inOffset: -3, nights: 5, guests: 2, status: 'checkin', channel: 'booking' },
  { guestId: 14, roomTypeId: 1, roomId: 2, inOffset: -1, nights: 2, guests: 2, status: 'checkin', channel: 'expedia' },
  { guestId: 19, roomTypeId: 4, roomId: 26, inOffset: -2, nights: 3, guests: 4, status: 'checkin', channel: 'direto', notes: 'Família com criança.' },
  // Departures today (checked in, checkout == today)
  { guestId: 2, roomTypeId: 1, roomId: 6, inOffset: -2, nights: 2, guests: 1, status: 'checkin', channel: 'airbnb' },
  { guestId: 11, roomTypeId: 3, roomId: 19, inOffset: -1, nights: 1, guests: 2, status: 'checkin', channel: 'booking', notes: 'Berço solicitado.' },
  // Arrivals today (confirmed, check-in == today)
  { guestId: 5, roomTypeId: 3, roomId: null, inOffset: 0, nights: 3, guests: 2, status: 'confirmada', channel: 'direto', paidPct: 0.5, notes: 'Vegetariana.' },
  { guestId: 7, roomTypeId: 5, roomId: null, inOffset: 0, nights: 2, guests: 2, status: 'confirmada', channel: 'direto', notes: 'Lua de mel.' },
  { guestId: 16, roomTypeId: 2, roomId: null, inOffset: 0, nights: 4, guests: 2, status: 'confirmada', channel: 'expedia', notes: 'Check-in tardio.' },
  { guestId: 20, roomTypeId: 1, roomId: null, inOffset: 0, nights: 1, guests: 1, status: 'confirmada', channel: 'booking' },
  { guestId: 8, roomTypeId: 6, roomId: null, inOffset: 0, nights: 2, guests: 1, status: 'confirmada', channel: 'airbnb' },
  // Future confirmed
  { guestId: 3, roomTypeId: 4, roomId: null, inOffset: 2, nights: 3, guests: 3, status: 'confirmada', channel: 'direto' },
  { guestId: 6, roomTypeId: 1, roomId: null, inOffset: 3, nights: 2, guests: 2, status: 'confirmada', channel: 'booking' },
  { guestId: 10, roomTypeId: 2, roomId: null, inOffset: 1, nights: 2, guests: 2, status: 'confirmada', channel: 'expedia' },
  { guestId: 12, roomTypeId: 3, roomId: null, inOffset: 4, nights: 5, guests: 2, status: 'confirmada', channel: 'direto' },
  { guestId: 13, roomTypeId: 6, roomId: null, inOffset: 5, nights: 1, guests: 1, status: 'confirmada', channel: 'booking' },
  { guestId: 15, roomTypeId: 5, roomId: null, inOffset: 6, nights: 2, guests: 2, status: 'confirmada', channel: 'direto' },
  { guestId: 17, roomTypeId: 4, roomId: null, inOffset: 7, nights: 4, guests: 4, status: 'confirmada', channel: 'airbnb' },
  { guestId: 18, roomTypeId: 1, roomId: null, inOffset: 2, nights: 2, guests: 1, status: 'confirmada', channel: 'expedia' },
  // Checked out (past)
  { guestId: 3, roomTypeId: 2, roomId: 25, inOffset: -5, nights: 2, guests: 2, status: 'checkout', channel: 'direto' },
  { guestId: 13, roomTypeId: 1, roomId: 1, inOffset: -6, nights: 3, guests: 1, status: 'checkout', channel: 'booking' },
  { guestId: 18, roomTypeId: 3, roomId: 18, inOffset: -7, nights: 2, guests: 2, status: 'checkout', channel: 'expedia' },
  { guestId: 6, roomTypeId: 6, roomId: 3, inOffset: -4, nights: 1, guests: 1, status: 'checkout', channel: 'direto' },
  { guestId: 11, roomTypeId: 4, roomId: 26, inOffset: -8, nights: 4, guests: 3, status: 'checkout', channel: 'booking' },
  // Cancelled
  { guestId: 8, roomTypeId: 5, roomId: null, inOffset: 1, nights: 2, guests: 2, status: 'cancelada', channel: 'airbnb', paidPct: 0 },
  { guestId: 15, roomTypeId: 1, roomId: null, inOffset: -2, nights: 2, guests: 1, status: 'cancelada', channel: 'expedia', paidPct: 0 },
  // No-show
  { guestId: 20, roomTypeId: 2, roomId: null, inOffset: -1, nights: 1, guests: 1, status: 'noshow', channel: 'booking', paidPct: 0 },
  // A couple more in-house for occupancy
  { guestId: 17, roomTypeId: 3, roomId: 34, inOffset: -1, nights: 3, guests: 2, status: 'checkin', channel: 'direto' },
  { guestId: 10, roomTypeId: 6, roomId: 4, inOffset: -2, nights: 2, guests: 1, status: 'checkin', channel: 'booking' },
];

function buildReservations(): Reservation[] {
  return seeds.map((s, i) => {
    const rt = RT(s.roomTypeId);
    const total = rt.baseRate * s.nights;
    const paidPct = s.paidPct ?? 1;
    return {
      id: i + 1,
      code: `HT-${2000 + i + 1}`,
      guestId: s.guestId,
      roomTypeId: s.roomTypeId,
      roomId: s.roomId,
      checkIn: iso(s.inOffset),
      checkOut: iso(s.inOffset + s.nights),
      guests: s.guests,
      status: s.status,
      channel: s.channel,
      total,
      paid: Math.round(total * paidPct),
      notes: s.notes ?? '',
      createdAt: iso(s.inOffset - 7) + 'T10:00:00',
    };
  });
}

export const RESERVATIONS: Reservation[] = buildReservations();

// ---- Rates & availability (per type, next 14 days) ---------------------
// Weekends (Fri/Sat) get a surcharge; a few dates closed for the cheapest type.

function buildRates(): RateEntry[] {
  const out: RateEntry[] = [];
  for (const rt of ROOM_TYPES) {
    for (let d = 0; d < 14; d++) {
      const date = iso(d);
      const weekday = new Date(date + 'T00:00:00').getDay();
      const weekend = weekday === 5 || weekday === 6;
      const rate = Math.round(rt.baseRate * (weekend ? 1.25 : 1));
      // available rooms of this type minus a pseudo-random occupancy
      const totalOfType = ROOMS.filter((r) => r.roomTypeId === rt.id).length;
      const sold = (d + rt.id) % (totalOfType + 1);
      out.push({
        roomTypeId: rt.id,
        date,
        rate,
        available: Math.max(0, totalOfType - sold),
        closed: rt.id === 1 && (d === 9 || d === 10),
      });
    }
  }
  return out;
}

export const RATES: RateEntry[] = buildRates();

// ---- Hotel amenities ----------------------------------------------------

export const HOTEL_AMENITIES: Amenity[] = [
  { key: 'wifi', icon: 'wifi' },
  { key: 'pool', icon: 'wave' },
  { key: 'restaurant', icon: 'concierge-bell' },
  { key: 'gym', icon: 'dumbbell' },
  { key: 'spa', icon: 'sparkles' },
  { key: 'parking', icon: 'car' },
  { key: 'bar', icon: 'coffee' },
  { key: 'roomService', icon: 'concierge-bell' },
  { key: 'reception', icon: 'concierge-bell' },
  { key: 'laundry', icon: 'sparkles' },
  { key: 'meeting', icon: 'briefcase' },
  { key: 'petFriendly', icon: 'heart' },
];

// ---- Dashboard chart series (mock) -------------------------------------

export const OCCUPANCY_SERIES = {
  categories: ['25 mai', '26 mai', '27 mai', '28 mai', '29 mai', '30 mai', '31 mai'],
  occupancy: [62, 68, 71, 65, 78, 84, 80],
  adr: [410, 425, 440, 418, 470, 510, 495],
};

export const TESTIMONIALS = [
  { key: 't1' },
  { key: 't2' },
  { key: 't3' },
];
