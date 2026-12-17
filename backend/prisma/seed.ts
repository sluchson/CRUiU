import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/** Deterministyczny generator liczb pseudolosowych (mulberry32) — ten sam seed daje te same dane. */
const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const random = createRandom(177143);
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
const between = (min: number, max: number): number => Math.floor(random() * (max - min + 1)) + min;
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const ascii = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').toLowerCase();

const departments = [
  { name: 'IT', location: 'Piętro 3' },
  { name: 'HR', location: 'Piętro 1' },
  { name: 'Sprzedaż', location: 'Piętro 2' },
  { name: 'Marketing', location: 'Piętro 2' },
  { name: 'Logistyka', location: 'Magazyn A' },
  { name: 'Finanse', location: 'Piętro 4' },
  { name: 'Administracja', location: 'Piętro 1' },
  { name: 'R&D', location: 'Piętro 5' },
];

const firstNames = [
  'Adam',
  'Piotr',
  'Krzysztof',
  'Tomasz',
  'Paweł',
  'Michał',
  'Jakub',
  'Anna',
  'Maria',
  'Katarzyna',
  'Agnieszka',
  'Ewa',
  'Zofia',
  'Julia',
];
const lastNames = [
  'Nowak',
  'Kowalski',
  'Wiśniewski',
  'Wójcik',
  'Kowalczyk',
  'Kamiński',
  'Lewandowski',
  'Zieliński',
  'Woźniak',
  'Mazur',
];

const deviceModels = [
  { type: 'Laptop (Dell XPS 15)', price: 8999 },
  { type: 'Laptop (MacBook Pro 14)', price: 11999 },
  { type: 'Laptop (ThinkPad T14)', price: 7499 },
  { type: 'Monitor (Dell 27")', price: 1499 },
  { type: 'Monitor (LG UltraWide)', price: 2199 },
  { type: 'Telefon (iPhone 15)', price: 4499 },
  { type: 'Telefon (Samsung S24)', price: 4199 },
  { type: 'Tablet (iPad Air)', price: 2999 },
  { type: 'Drukarka (HP LaserJet)', price: 1199 },
  { type: 'Akcesoria (Mysz + klawiatura)', price: 599 },
];

/** Żeńska forma nazwiska dla imion żeńskich: Kowalski => Kowalska. */
const isFemale = (firstName: string): boolean => firstName.endsWith('a');
const surnameFor = (firstName: string, lastName: string): string =>
  isFemale(firstName) ? lastName.replace(/ski$/, 'ska').replace(/cki$/, 'cka') : lastName;

const addDays = (date: Date, days: number): Date => new Date(date.getTime() + days * 86_400_000);

async function main() {
  const force = process.env.SEED_FORCE === 'true';
  if (!force && (await prisma.department.count()) > 0) {
    console.log('Baza zawiera już dane — pomijam seed (SEED_FORCE=true wymusza ponowne wypełnienie).');
    return;
  }

  await prisma.$transaction([
    prisma.deviceAssignment.deleteMany(),
    prisma.device.deleteMany(),
    prisma.employee.deleteMany(),
    prisma.department.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  await prisma.user.create({
    data: { email: 'admin@cruiu.pl', name: 'Administrator', passwordHash: await bcrypt.hash('admin123', 10) },
  });

  await prisma.department.createMany({ data: departments });
  const departmentIds = (await prisma.department.findMany({ select: { id: true } })).map((d) => d.id);

  const employees = range(40).map((i) => {
    const firstName = pick(firstNames);
    const lastName = surnameFor(firstName, pick(lastNames));
    return {
      firstName,
      lastName,
      email: `${ascii(firstName)}.${ascii(lastName)}${i + 1}@firma.pl`,
      departmentId: pick(departmentIds),
    };
  });
  await prisma.employee.createMany({ data: employees });
  const employeeIds = (await prisma.employee.findMany({ select: { id: true } })).map((e) => e.id);

  const devices = range(90).map((i) => {
    const model = pick(deviceModels);
    const purchaseDate = new Date(Date.UTC(between(2022, 2025), between(0, 11), between(1, 28)));
    const owner = random() > 0.2 ? pick(employeeIds) : null;
    const previousOwner = owner && random() > 0.6 ? pick(employeeIds.filter((id) => id !== owner)) : null;
    const handoverDate = addDays(purchaseDate, between(30, 300));
    return {
      serialNumber: `SN-${String(1001 + i)}`,
      ...model,
      purchaseDate,
      owner,
      previousOwner,
      handoverDate,
    };
  });

  // Każde urządzenie tworzymy razem z historią przypisań (poprzedni i obecny właściciel).
  await prisma.$transaction(
    devices.map(({ owner, previousOwner, handoverDate, ...device }) =>
      prisma.device.create({
        data: {
          ...device,
          employeeId: owner,
          assignments: {
            create: [
              ...(previousOwner
                ? [{ employeeId: previousOwner, assignedAt: device.purchaseDate, returnedAt: handoverDate }]
                : []),
              ...(owner
                ? [{ employeeId: owner, assignedAt: previousOwner ? handoverDate : device.purchaseDate }]
                : []),
            ],
          },
        },
      }),
    ),
  );

  console.log(
    `Seed: ${departments.length} działów, ${employees.length} pracowników, ${devices.length} urządzeń.`,
  );
  console.log('Konto administratora: admin@cruiu.pl / admin123');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
