import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCustomSplit,
  calculateEqualSplit,
  calculateGroupBalances,
  calculatePercentageSplit,
  round2,
  simplifyDebts,
} from './split.js';

test('calculateEqualSplit divides cleanly and fixes rounding on last member', () => {
  const splits = calculateEqualSplit(100, ['a', 'b', 'c']);
  assert.equal(splits.length, 3);
  assert.equal(splits[0].amount, 33.33);
  assert.equal(splits[1].amount, 33.33);
  assert.equal(splits[2].amount, 33.34);

  const total = round2(splits.reduce((s, x) => s + x.amount, 0));
  assert.equal(total, 100);
});

test('calculateEqualSplit handles exact even divisions', () => {
  const splits = calculateEqualSplit(40000, ['zabeeh', 'ali', 'ahmed', 'usman']);
  assert.deepEqual(
    splits.map((s) => s.amount),
    [10000, 10000, 10000, 10000],
  );
  assert.deepEqual(
    splits.map((s) => s.percent),
    [25, 25, 25, 25],
  );
});

test('calculatePercentageSplit validates total equals 100% and adjusts rounding', () => {
  const invalid = calculatePercentageSplit(1000, [
    { memberId: 'a', percent: 50 },
    { memberId: 'b', percent: 30 },
  ]);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.error?.includes('20% remaining'));

  const valid = calculatePercentageSplit(100, [
    { memberId: 'a', percent: 33.33 },
    { memberId: 'b', percent: 33.33 },
    { memberId: 'c', percent: 33.34 },
  ]);
  assert.equal(valid.valid, true);
  assert.equal(
    round2(valid.splits.reduce((s, x) => s + x.amount, 0)),
    100,
  );
});

test('calculateCustomSplit validates sum matches total amount', () => {
  const invalid = calculateCustomSplit(5000, [
    { memberId: 'a', amount: 2000 },
    { memberId: 'b', amount: 2500 },
  ]);
  assert.equal(invalid.valid, false);
  assert.equal(invalid.difference, 500);

  const valid = calculateCustomSplit(5000, [
    { memberId: 'a', amount: 2000 },
    { memberId: 'b', amount: 3000 },
  ]);
  assert.equal(valid.valid, true);
  assert.equal(valid.splits[0].percent, 40);
  assert.equal(valid.splits[1].percent, 60);
});

test('calculateGroupBalances computes paid minus share and applies settlements', () => {
  const members = [
    { id: 'zabeeh', name: 'Zabeeh', avatarColour: '#4f46e5' },
    { id: 'ali', name: 'Ali', avatarColour: '#059669' },
    { id: 'ahmed', name: 'Ahmed', avatarColour: '#d97706' },
  ];

  const expenses = [
    {
      id: 'e1',
      groupId: 'g1',
      title: 'Rent',
      amount: 30000,
      paidBy: 'zabeeh',
      category: 'Rent',
      date: '2026-11-01',
      splitType: 'equal',
      splits: calculateEqualSplit(30000, ['zabeeh', 'ali', 'ahmed']),
    },
    {
      id: 'e2',
      groupId: 'g1',
      title: 'Groceries',
      amount: 6000,
      paidBy: 'ali',
      category: 'Groceries',
      date: '2026-11-05',
      splitType: 'equal',
      splits: calculateEqualSplit(6000, ['zabeeh', 'ali', 'ahmed']),
    },
  ];

  const balancesBefore = calculateGroupBalances(members, expenses, []);
  assert.equal(balancesBefore.zabeeh.net, 18000);
  assert.equal(balancesBefore.ali.net, -6000);
  assert.equal(balancesBefore.ahmed.net, -12000);

  const debtsBefore = simplifyDebts(balancesBefore);
  assert.deepEqual(debtsBefore, [
    { from: 'ahmed', to: 'zabeeh', amount: 12000 },
    { from: 'ali', to: 'zabeeh', amount: 6000 },
  ]);

  const settlements = [
    {
      id: 's1',
      groupId: 'g1',
      from: 'ahmed',
      to: 'zabeeh',
      amount: 12000,
      date: '2026-11-10',
    },
  ];
  const balancesAfter = calculateGroupBalances(members, expenses, settlements);
  assert.equal(balancesAfter.zabeeh.net, 6000);
  assert.equal(balancesAfter.ali.net, -6000);
  assert.equal(balancesAfter.ahmed.net, 0);

  const debtsAfter = simplifyDebts(balancesAfter);
  assert.deepEqual(debtsAfter, [{ from: 'ali', to: 'zabeeh', amount: 6000 }]);
});

test('simplifyDebts minimizes chained debts across 4 roommates', () => {
  const balances = {
    a: { memberId: 'a', paid: 0, share: 1000, settledPaid: 0, settledReceived: 0, net: -1000 },
    b: { memberId: 'b', paid: 1000, share: 1000, settledPaid: 0, settledReceived: 0, net: 0 },
    c: { memberId: 'c', paid: 1000, share: 1000, settledPaid: 0, settledReceived: 0, net: 0 },
    d: { memberId: 'd', paid: 1000, share: 0, settledPaid: 0, settledReceived: 0, net: 1000 },
  };
  const simplified = simplifyDebts(balances);
  assert.deepEqual(simplified, [{ from: 'a', to: 'd', amount: 1000 }]);
});
