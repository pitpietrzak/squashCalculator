export interface Person {
  id: string; // React needs keys
  name: string;
  hasMultiSport: boolean;
  finalCost: number;
  balance: number;
}

export const COURT_PRICE = 90;
export const MULTISPORT_DISCOUNT = 15;

export const calculateTotalPrice = (
  courtCount: number,
  multiSportCount: number
): number => {
  const usedMultiSport = Math.min(multiSportCount, 2 * courtCount);
  return courtCount * COURT_PRICE - usedMultiSport * MULTISPORT_DISCOUNT;
};

export const calculateIndividualCosts = (
  people: Person[],
  courtCount: number,
  totalPrice: number
): Person[] => {
  if (people.length === 0) return people;

  const peopleCount = people.length;
  // Logic from C#:
  // double allMultiSportPrice = courtCount * (CourtPrice - 2 * MultiSportDiscount);
  // double noMultiSportPrice = courtCount * CourtPrice;
  const allMultiSportPrice = courtCount * (COURT_PRICE - 2 * MULTISPORT_DISCOUNT);
  const noMultiSportPrice = courtCount * COURT_PRICE;

  const allMSShare = allMultiSportPrice / peopleCount;
  const noMSShare = noMultiSportPrice / peopleCount;

  let rawSum = 0;

  // First pass: assign base cost
  const updatedPeople = people.map((person) => {
    // Note: C# logic assigns cost based on hasMultiSport of the person?
    // Wait, let's re-read C#.
    // "person.FinalCost = person.HasMultiSport ? allMSShare : noMSShare;"
    // Yes, this assumes that if YOU have multisport, you pay the "allMSShare" ??
    // Actually, looking at C# code:
    // double allMSShare = allMultiSportPrice / peopleCount;
    // double noMSShare = noMultiSportPrice / peopleCount;
    // This seems to imply everyone pays a share dependent on whether THEY have MS.
    // But `allMultiSportPrice` is based on `CourtPrice - 2 * MultiSportDiscount` (as if everyone had MS?)
    // This logic seems specific to how they split costs. I will copy it exactly.
    const finalCost = person.hasMultiSport ? allMSShare : noMSShare;
    rawSum += finalCost;
    return { ...person, finalCost };
  });

  const correction = (rawSum - totalPrice) / peopleCount;

  // Second pass: apply correction
  return updatedPeople.map((person) => ({
    ...person,
    finalCost: person.finalCost - correction,
  }));
};

export interface Transfer {
  from: string; // Debtor Name
  to: string;   // Creditor Name
  amount: number;
  isManuallyEdited?: boolean; // Flag to track if user manually swapped this transfer
}

export const calculateSettlements = (
  people: Person[],
  payers: Person[], // In C# it's a list of payers, but we might just track who paid what.
  // C# input: List<Person> payers. 
  // "double paidPerPayer = totalPrice / payers.Count;"
  // It assumes equal split among payers.
  totalPrice: number
): { updatedPeople: Person[]; transfers: Transfer[] } => {

  if (payers.length === 0) return { updatedPeople: people, transfers: [] };

  const paidPerPayer = totalPrice / payers.length;

  // Initialize balance based on consumption cost
  let calculatedPeople = people.map(p => ({
    ...p,
    balance: -p.finalCost
  }));

  // Add payments
  payers.forEach(payer => {
    const p = calculatedPeople.find(cp => cp.name === payer.name); // utilizing name as ID for this matching as per C# logic
    if (p) {
      p.balance += paidPerPayer;
    }
  });

  const transfers: Transfer[] = [];
  const Epsilon = 0.01;

  // We need to work on a copy to mutate balances for calculation
  const workingPeople = calculatedPeople.map(p => ({ ...p }));

  const debtors = workingPeople.filter(p => p.balance < -Epsilon);
  const creditors = workingPeople.filter(p => p.balance > Epsilon);

  for (const debtor of debtors) {
    let debt = -debtor.balance;

    for (const creditor of creditors) {
      if (debt < Epsilon) break;
      if (creditor.balance < Epsilon) continue;

      const payment = Math.min(debt, creditor.balance);
      if (payment < Epsilon) continue;

      transfers.push({
        from: debtor.name,
        to: creditor.name,
        amount: payment
      });

      debt -= payment;
      creditor.balance -= payment;
      // We don't verify debtor.balance update in strict loop as 'debt' variable tracks it
    }
  }

  return { updatedPeople: calculatedPeople, transfers };
};

/**
 * Gets list of people who owe money (negative balance)
 * @param people List of people with calculated balances
 * @returns Array of people who are debtors
 */
export const getDebtors = (people: Person[]): Person[] => {
  const Epsilon = 0.01;
  return people.filter(p => p.balance < -Epsilon);
};

/**
 * Gets list of people who are owed money (positive balance)
 * @param people List of people with calculated balances
 * @returns Array of people who are creditors
 */
export const getCreditors = (people: Person[]): Person[] => {
  const Epsilon = 0.01;
  return people.filter(p => p.balance > Epsilon);
};
