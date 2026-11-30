export function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Equal split: amount / members, rounded to 2 decimals.
 * Adjusts the last member so the sum equals the exact total amount.
 */
export function calculateEqualSplit(amount, memberIds) {
  const cleanAmount = round2(Math.max(0, Number.isFinite(amount) ? amount : 0));
  if (!memberIds || memberIds.length === 0) return [];

  const count = memberIds.length;
  const baseShare = round2(Math.floor((cleanAmount * 100) / count) / 100);
  const basePercent = round2(100 / count);

  const splits = [];
  let runningAmount = 0;
  let runningPercent = 0;

  for (let i = 0; i < count; i++) {
    const isLast = i === count - 1;
    const share = isLast ? round2(cleanAmount - runningAmount) : baseShare;
    const percent = isLast ? round2(100 - runningPercent) : basePercent;

    runningAmount = round2(runningAmount + share);
    runningPercent = round2(runningPercent + percent);

    splits.push({
      memberId: memberIds[i],
      amount: share,
      percent: cleanAmount === 0 ? basePercent : percent,
    });
  }

  return splits;
}

/**
 * Percentage split: amount * percent / 100.
 * Total percent across members must equal 100%.
 * Fixes rounding delta on the last member with a positive percentage.
 */
export function calculatePercentageSplit(amount, entries) {
  const cleanAmount = round2(Math.max(0, Number.isFinite(amount) ? amount : 0));
  if (!entries || entries.length === 0) {
    return {
      valid: false,
      splits: [],
      error: 'Select at least one member.',
      totalPercent: 0,
      totalAmount: 0,
      difference: cleanAmount,
    };
  }

  const sanitized = entries.map((e) => ({
    memberId: e.memberId,
    percent: round2(Number.isFinite(e.percent) ? Math.max(0, e.percent) : 0),
  }));

  const totalPercent = round2(
    sanitized.reduce((sum, item) => sum + item.percent, 0),
  );

  const rawSplits = sanitized.map((item) => ({
    memberId: item.memberId,
    percent: item.percent,
    amount: round2((cleanAmount * item.percent) / 100),
  }));

  const percentValid = Math.abs(totalPercent - 100) <= 0.01;

  if (percentValid && cleanAmount > 0) {
    const rawSum = round2(rawSplits.reduce((s, item) => s + item.amount, 0));
    const diff = round2(cleanAmount - rawSum);
    if (Math.abs(diff) > 0) {
      let adjustIdx = rawSplits.length - 1;
      for (let i = rawSplits.length - 1; i >= 0; i--) {
        if (rawSplits[i].percent > 0) {
          adjustIdx = i;
          break;
        }
      }
      rawSplits[adjustIdx] = {
        ...rawSplits[adjustIdx],
        amount: round2(rawSplits[adjustIdx].amount + diff),
      };
    }
  }

  const totalAmount = round2(rawSplits.reduce((s, item) => s + item.amount, 0));
  const percentDiff = round2(100 - totalPercent);

  if (!percentValid) {
    const error =
      percentDiff > 0
        ? `${percentDiff.toFixed(2).replace(/\.00$/, '')}% remaining to reach 100%`
        : `${Math.abs(percentDiff).toFixed(2).replace(/\.00$/, '')}% over 100%`;
    return {
      valid: false,
      splits: rawSplits,
      error,
      totalPercent,
      totalAmount,
      difference: round2(cleanAmount - totalAmount),
    };
  }

  return {
    valid: true,
    splits: rawSplits,
    totalPercent,
    totalAmount,
    difference: 0,
  };
}

/**
 * Custom amount split: sum of custom amounts must equal total amount.
 */
export function calculateCustomSplit(amount, entries) {
  const cleanAmount = round2(Math.max(0, Number.isFinite(amount) ? amount : 0));
  if (!entries || entries.length === 0) {
    return {
      valid: false,
      splits: [],
      error: 'Select at least one member.',
      totalPercent: 0,
      totalAmount: 0,
      difference: cleanAmount,
    };
  }

  const splits = entries.map((entry) => {
    const val = round2(
      Number.isFinite(entry.amount) ? Math.max(0, entry.amount) : 0,
    );
    const pct = cleanAmount > 0 ? round2((val / cleanAmount) * 100) : 0;
    return {
      memberId: entry.memberId,
      amount: val,
      percent: pct,
    };
  });

  const totalAmount = round2(splits.reduce((s, item) => s + item.amount, 0));
  const totalPercent = round2(splits.reduce((s, item) => s + item.percent, 0));
  const difference = round2(cleanAmount - totalAmount);
  const amountValid = cleanAmount > 0 && Math.abs(difference) <= 0.01;

  if (!amountValid) {
    let error = 'Enter a valid expense amount.';
    if (cleanAmount > 0) {
      error =
        difference > 0
          ? `Rs ${difference.toLocaleString('en-US')} remaining to allocate`
          : `Rs ${Math.abs(difference).toLocaleString('en-US')} over the total amount`;
    }
    return {
      valid: false,
      splits,
      error,
      totalPercent,
      totalAmount,
      difference,
    };
  }

  return {
    valid: true,
    splits,
    totalPercent,
    totalAmount,
    difference: 0,
  };
}

/**
 * Calculates per-member balances for a group.
 * Balance = (paid - share) + settlements paid - settlements received.
 */
export function calculateGroupBalances(members, expenses, settlements) {
  const result = {};

  for (const member of members) {
    result[member.id] = {
      memberId: member.id,
      paid: 0,
      share: 0,
      settledPaid: 0,
      settledReceived: 0,
      net: 0,
    };
  }

  const ensure = (id) => {
    if (!result[id]) {
      result[id] = {
        memberId: id,
        paid: 0,
        share: 0,
        settledPaid: 0,
        settledReceived: 0,
        net: 0,
      };
    }
    return result[id];
  };

  for (const exp of expenses) {
    const payer = ensure(exp.paidBy);
    payer.paid = round2(payer.paid + exp.amount);

    for (const split of exp.splits) {
      const m = ensure(split.memberId);
      m.share = round2(m.share + split.amount);
    }
  }

  for (const st of settlements) {
    const fromMember = ensure(st.from);
    const toMember = ensure(st.to);
    fromMember.settledPaid = round2(fromMember.settledPaid + st.amount);
    toMember.settledReceived = round2(toMember.settledReceived + st.amount);
  }

  for (const key of Object.keys(result)) {
    const b = result[key];
    b.net = round2(b.paid - b.share + b.settledPaid - b.settledReceived);
    if (Math.abs(b.net) < 0.01) {
      b.net = 0;
    }
  }

  return result;
}

/**
 * Simplifies group debts to the shortest set of transfers.
 * Repeatedly matches the biggest debtor with the biggest creditor until settled.
 */
export function simplifyDebts(balances) {
  const creditors = [];
  const debtors = [];

  for (const entry of Object.values(balances)) {
    if (entry.net > 0.005) {
      creditors.push({ memberId: entry.memberId, amount: round2(entry.net) });
    } else if (entry.net < -0.005) {
      debtors.push({
        memberId: entry.memberId,
        amount: round2(Math.abs(entry.net)),
      });
    }
  }

  const transfers = [];

  while (creditors.length > 0 && debtors.length > 0) {
    creditors.sort(
      (a, b) => b.amount - a.amount || a.memberId.localeCompare(b.memberId),
    );
    debtors.sort(
      (a, b) => b.amount - a.amount || a.memberId.localeCompare(b.memberId),
    );

    const creditor = creditors[0];
    const debtor = debtors[0];

    const settledAmount = round2(Math.min(creditor.amount, debtor.amount));

    if (settledAmount >= 0.01) {
      transfers.push({
        from: debtor.memberId,
        to: creditor.memberId,
        amount: settledAmount,
      });
    }

    creditor.amount = round2(creditor.amount - settledAmount);
    debtor.amount = round2(debtor.amount - settledAmount);

    if (creditor.amount < 0.01) {
      creditors.shift();
    }
    if (debtor.amount < 0.01) {
      debtors.shift();
    }
  }

  return transfers;
}
