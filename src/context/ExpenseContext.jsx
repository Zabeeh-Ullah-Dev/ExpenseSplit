import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createSeedData } from '../data/seed.js';
import { AVATAR_PALETTE } from '../utils/format.js';
import { calculateGroupBalances, round2, simplifyDebts } from '../utils/split.js';

const STORAGE_KEY = 'expensesplit_data_v1';

function loadInitialData() {
  if (typeof window === 'undefined') return createSeedData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Array.isArray(parsed.groups) &&
      Array.isArray(parsed.expenses) &&
      Array.isArray(parsed.settlements)
    ) {
      return {
        groups: parsed.groups,
        expenses: parsed.expenses,
        settlements: parsed.settlements,
        currentUserName:
          typeof parsed.currentUserName === 'string' &&
          parsed.currentUserName.trim()
            ? parsed.currentUserName
            : 'Zabeeh',
      };
    }
  } catch {
    // Fallback to seed data if localStorage is unavailable
  }
  return createSeedData();
}

const ExpenseContext = createContext(null);

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ExpenseProvider({ children }) {
  const [data, setData] = useState(loadInitialData);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const setCurrentUserName = useCallback((name) => {
    setData((prev) => ({ ...prev, currentUserName: name }));
  }, []);

  const addGroup = useCallback(({ name, colour, memberNames }) => {
    const uniqueNames = [];
    const seen = new Set();
    for (const raw of memberNames) {
      const clean = String(raw || '').trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        uniqueNames.push(clean);
      }
    }

    const members = uniqueNames.map((memberName, idx) => ({
      id: createId('mem'),
      name: memberName,
      avatarColour: AVATAR_PALETTE[idx % AVATAR_PALETTE.length],
    }));

    const newGroup = {
      id: createId('grp'),
      name: name.trim(),
      colour,
      members,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setData((prev) => ({
      ...prev,
      groups: [newGroup, ...prev.groups],
    }));

    return newGroup;
  }, []);

  const deleteGroup = useCallback((groupId) => {
    setData((prev) => ({
      ...prev,
      groups: prev.groups.filter((g) => g.id !== groupId),
      expenses: prev.expenses.filter((e) => e.groupId !== groupId),
      settlements: prev.settlements.filter((s) => s.groupId !== groupId),
    }));
  }, []);

  const addExpense = useCallback((expense) => {
    const created = { ...expense, id: createId('exp') };
    setData((prev) => ({
      ...prev,
      expenses: [created, ...prev.expenses],
    }));
    return created;
  }, []);

  const deleteExpense = useCallback((expenseId) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== expenseId),
    }));
  }, []);

  const addSettlement = useCallback((settlement) => {
    const created = { ...settlement, id: createId('stl') };
    setData((prev) => ({
      ...prev,
      settlements: [created, ...prev.settlements],
    }));
    return created;
  }, []);

  const deleteSettlement = useCallback((settlementId) => {
    setData((prev) => ({
      ...prev,
      settlements: prev.settlements.filter((s) => s.id !== settlementId),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setData(createSeedData());
  }, []);

  const balancesByGroup = useMemo(() => {
    const map = {};
    for (const group of data.groups) {
      const gExpenses = data.expenses.filter((e) => e.groupId === group.id);
      const gSettlements = data.settlements.filter((s) => s.groupId === group.id);
      map[group.id] = calculateGroupBalances(group.members, gExpenses, gSettlements);
    }
    return map;
  }, [data.groups, data.expenses, data.settlements]);

  const simplifiedDebtsByGroup = useMemo(() => {
    const map = {};
    for (const group of data.groups) {
      map[group.id] = simplifyDebts(balancesByGroup[group.id] ?? {});
    }
    return map;
  }, [data.groups, balancesByGroup]);

  const getGroupBalances = useCallback(
    (groupId) => balancesByGroup[groupId] ?? {},
    [balancesByGroup],
  );

  const getGroupSimplifiedDebts = useCallback(
    (groupId) => simplifiedDebtsByGroup[groupId] ?? [],
    [simplifiedDebtsByGroup],
  );

  const getCurrentUserMemberInGroup = useCallback(
    (group) => {
      const target = data.currentUserName.trim().toLowerCase();
      return group.members.find((m) => m.name.trim().toLowerCase() === target);
    },
    [data.currentUserName],
  );

  const allMemberNames = useMemo(() => {
    const names = new Map();
    for (const group of data.groups) {
      for (const m of group.members) {
        const key = m.name.trim().toLowerCase();
        if (!names.has(key)) {
          names.set(key, m.name.trim());
        }
      }
    }
    return Array.from(names.values());
  }, [data.groups]);

  const userSummary = useMemo(() => {
    let totalOwedToYou = 0;
    let totalYouOwe = 0;
    const personMap = new Map();

    for (const group of data.groups) {
      const me = getCurrentUserMemberInGroup(group);
      if (!me) continue;

      const debts = simplifiedDebtsByGroup[group.id] ?? [];
      const memberLookup = new Map(group.members.map((m) => [m.id, m]));

      for (const debt of debts) {
        if (debt.to === me.id) {
          const other = memberLookup.get(debt.from);
          if (!other) continue;
          totalOwedToYou = round2(totalOwedToYou + debt.amount);
          const key = other.name.toLowerCase();
          const existing = personMap.get(key) ?? {
            personName: other.name,
            avatarColour: other.avatarColour,
            net: 0,
            groupBreakdown: [],
          };
          existing.net = round2(existing.net + debt.amount);
          existing.groupBreakdown.push({
            groupId: group.id,
            groupName: group.name,
            amount: debt.amount,
            fromMemberId: debt.from,
            toMemberId: debt.to,
          });
          personMap.set(key, existing);
        } else if (debt.from === me.id) {
          const other = memberLookup.get(debt.to);
          if (!other) continue;
          totalYouOwe = round2(totalYouOwe + debt.amount);
          const key = other.name.toLowerCase();
          const existing = personMap.get(key) ?? {
            personName: other.name,
            avatarColour: other.avatarColour,
            net: 0,
            groupBreakdown: [],
          };
          existing.net = round2(existing.net - debt.amount);
          existing.groupBreakdown.push({
            groupId: group.id,
            groupName: group.name,
            amount: -debt.amount,
            fromMemberId: debt.from,
            toMemberId: debt.to,
          });
          personMap.set(key, existing);
        }
      }
    }

    const perPerson = Array.from(personMap.values())
      .filter((p) => Math.abs(p.net) >= 0.01)
      .sort((a, b) => Math.abs(b.net) - Math.abs(a.net));

    return {
      totalOwedToYou,
      totalYouOwe,
      netBalance: round2(totalOwedToYou - totalYouOwe),
      perPerson,
    };
  }, [data.groups, getCurrentUserMemberInGroup, simplifiedDebtsByGroup]);

  const value = useMemo(
    () => ({
      groups: data.groups,
      expenses: data.expenses,
      settlements: data.settlements,
      currentUserName: data.currentUserName,
      allMemberNames,
      setCurrentUserName,
      addGroup,
      deleteGroup,
      addExpense,
      deleteExpense,
      addSettlement,
      deleteSettlement,
      resetDemoData,
      getGroupBalances,
      getGroupSimplifiedDebts,
      getCurrentUserMemberInGroup,
      userSummary,
    }),
    [
      data.groups,
      data.expenses,
      data.settlements,
      data.currentUserName,
      allMemberNames,
      setCurrentUserName,
      addGroup,
      deleteGroup,
      addExpense,
      deleteExpense,
      addSettlement,
      deleteSettlement,
      resetDemoData,
      getGroupBalances,
      getGroupSimplifiedDebts,
      getCurrentUserMemberInGroup,
      userSummary,
    ],
  );

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return ctx;
}
