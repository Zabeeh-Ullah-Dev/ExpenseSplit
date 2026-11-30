import {
  calculateCustomSplit,
  calculateEqualSplit,
  calculatePercentageSplit,
} from '../utils/split.js';

function isoOffsetMonths(monthsAgo, day) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const maxDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  const safeDay = Math.min(day, maxDay);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(safeDay).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createSeedData() {
  const flatMembers = [
    { id: 'mem-zabeeh', name: 'Zabeeh', avatarColour: '#4f46e5' },
    { id: 'mem-ali', name: 'Ali', avatarColour: '#059669' },
    { id: 'mem-ahmed', name: 'Ahmed', avatarColour: '#d97706' },
    { id: 'mem-usman', name: 'Usman', avatarColour: '#0284c7' },
  ];

  const murreeMembers = [
    { id: 'mem-zabeeh', name: 'Zabeeh', avatarColour: '#4f46e5' },
    { id: 'mem-ali', name: 'Ali', avatarColour: '#059669' },
    { id: 'mem-bilal', name: 'Bilal', avatarColour: '#7c3aed' },
    { id: 'mem-hamza', name: 'Hamza', avatarColour: '#e11d48' },
    { id: 'mem-saad', name: 'Saad', avatarColour: '#0d9488' },
  ];

  const flatIds = flatMembers.map((m) => m.id);
  const murreeIds = murreeMembers.map((m) => m.id);

  const dinnerCustom = calculateCustomSplit(4200, [
    { memberId: 'mem-zabeeh', amount: 1200 },
    { memberId: 'mem-ali', amount: 1100 },
    { memberId: 'mem-ahmed', amount: 950 },
    { memberId: 'mem-usman', amount: 950 },
  ]).splits;

  const hotelPercentage = calculatePercentageSplit(28000, [
    { memberId: 'mem-zabeeh', percent: 20 },
    { memberId: 'mem-ali', percent: 20 },
    { memberId: 'mem-bilal', percent: 20 },
    { memberId: 'mem-hamza', percent: 20 },
    { memberId: 'mem-saad', percent: 20 },
  ]).splits;

  return {
    currentUserName: 'Zabeeh',
    groups: [
      {
        id: 'grp-flat-4b',
        name: 'Flat 4B',
        members: flatMembers,
        colour: 'indigo',
        createdAt: isoOffsetMonths(3, 1),
      },
      {
        id: 'grp-murree-trip',
        name: 'Trip to Murree',
        members: murreeMembers,
        colour: 'emerald',
        createdAt: isoOffsetMonths(2, 10),
      },
    ],
    expenses: [
      // Current month — Flat 4B exact requested expenses
      {
        id: 'exp-flat-rent',
        groupId: 'grp-flat-4b',
        title: 'Monthly Flat Rent',
        amount: 40000,
        paidBy: 'mem-zabeeh',
        category: 'Rent',
        date: isoOffsetMonths(0, 2),
        note: 'Transferred to landlord via Raast',
        splitType: 'equal',
        splits: calculateEqualSplit(40000, flatIds),
      },
      {
        id: 'exp-flat-groceries',
        groupId: 'grp-flat-4b',
        title: 'Monthly Groceries',
        amount: 12500,
        paidBy: 'mem-ali',
        category: 'Groceries',
        date: isoOffsetMonths(0, 6),
        note: 'Imtiaz Super Market bulk run — flour, oil, meat & produce',
        splitType: 'equal',
        splits: calculateEqualSplit(12500, flatIds),
      },
      {
        id: 'exp-flat-internet',
        groupId: 'grp-flat-4b',
        title: 'Nayatel Fiber Internet',
        amount: 3000,
        paidBy: 'mem-ahmed',
        category: 'Internet',
        date: isoOffsetMonths(0, 9),
        note: '50 Mbps monthly billing cycle',
        splitType: 'equal',
        splits: calculateEqualSplit(3000, flatIds),
      },
      {
        id: 'exp-flat-dinner',
        groupId: 'grp-flat-4b',
        title: 'Friday Karahi Dinner',
        amount: 4200,
        paidBy: 'mem-usman',
        category: 'Dining',
        date: isoOffsetMonths(0, 14),
        note: 'Ordered chicken karahi, naan & cold drinks',
        splitType: 'custom',
        splits: dinnerCustom,
      },
      {
        id: 'exp-flat-electricity',
        groupId: 'grp-flat-4b',
        title: 'Electricity Bill (IESCO)',
        amount: 6800,
        paidBy: 'mem-zabeeh',
        category: 'Utilities',
        date: isoOffsetMonths(0, 18),
        note: 'Paid before due date via bank app',
        splitType: 'equal',
        splits: calculateEqualSplit(6800, flatIds),
      },

      // Trip to Murree (5 friends: fuel, hotel, food)
      {
        id: 'exp-murree-hotel',
        groupId: 'grp-murree-trip',
        title: 'Hotel Stay near Mall Road',
        amount: 28000,
        paidBy: 'mem-bilal',
        category: 'Accommodation',
        date: isoOffsetMonths(0, 11),
        note: '2 nights, two deluxe rooms with breakfast',
        splitType: 'percentage',
        splits: hotelPercentage,
      },
      {
        id: 'exp-murree-fuel',
        groupId: 'grp-murree-trip',
        title: 'Highway Fuel & Toll',
        amount: 14000,
        paidBy: 'mem-ali',
        category: 'Transport',
        date: isoOffsetMonths(0, 10),
        note: 'Full tank petrol + expressway toll receipts',
        splitType: 'equal',
        splits: calculateEqualSplit(14000, murreeIds),
      },
      {
        id: 'exp-murree-food',
        groupId: 'grp-murree-trip',
        title: 'BBQ Dinner & Patriata Food',
        amount: 11500,
        paidBy: 'mem-hamza',
        category: 'Dining',
        date: isoOffsetMonths(0, 12),
        note: 'Tikka, Seekh kabab, Kashmiri chai & snacks',
        splitType: 'equal',
        splits: calculateEqualSplit(11500, murreeIds),
      },

      // Prior months for MonthlyChart history
      {
        id: 'exp-prev1-rent',
        groupId: 'grp-flat-4b',
        title: 'Previous Month Rent',
        amount: 40000,
        paidBy: 'mem-zabeeh',
        category: 'Rent',
        date: isoOffsetMonths(1, 3),
        note: 'Last month apartment rent',
        splitType: 'equal',
        splits: calculateEqualSplit(40000, flatIds),
      },
      {
        id: 'exp-prev1-groceries',
        groupId: 'grp-flat-4b',
        title: 'Previous Month Kitchen Supplies',
        amount: 11200,
        paidBy: 'mem-ali',
        category: 'Groceries',
        date: isoOffsetMonths(1, 15),
        note: 'Shared groceries and cleaning supplies',
        splitType: 'equal',
        splits: calculateEqualSplit(11200, flatIds),
      },
      {
        id: 'exp-prev2-rent',
        groupId: 'grp-flat-4b',
        title: 'Two Months Ago Rent & Utilities',
        amount: 46500,
        paidBy: 'mem-ahmed',
        category: 'Rent',
        date: isoOffsetMonths(2, 4),
        note: 'Combined rent and gas bill',
        splitType: 'equal',
        splits: calculateEqualSplit(46500, flatIds),
      },
    ],
    settlements: [
      {
        id: 'stl-prev-1',
        groupId: 'grp-flat-4b',
        from: 'mem-ali',
        to: 'mem-zabeeh',
        amount: 20000,
        date: isoOffsetMonths(1, 20),
      },
      {
        id: 'stl-prev-2',
        groupId: 'grp-flat-4b',
        from: 'mem-usman',
        to: 'mem-ahmed',
        amount: 22000,
        date: isoOffsetMonths(1, 22),
      },
      {
        id: 'stl-prev-3',
        groupId: 'grp-flat-4b',
        from: 'mem-ahmed',
        to: 'mem-zabeeh',
        amount: 10000,
        date: isoOffsetMonths(0, 5),
      },
    ],
  };
}
