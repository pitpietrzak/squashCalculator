import { describe, it, expect } from 'vitest';
import { calculateTotalPrice, calculateIndividualCosts, calculateSettlements, getDebtors, getCreditors, type Person } from './calculator';

describe('Calculator Logic', () => {
    it('should calculate correct costs for 2 courts, 3 people (2 MS)', () => {
        // Setup
        const courtCount = 2;
        const people: Person[] = [
            { id: '1', name: 'Alice', hasMultiSport: true, finalCost: 0, balance: 0 },
            { id: '2', name: 'Bob', hasMultiSport: true, finalCost: 0, balance: 0 },
            { id: '3', name: 'Charlie', hasMultiSport: false, finalCost: 0, balance: 0 },
        ];

        const multiSportCount = people.filter(p => p.hasMultiSport).length;

        // 1. Total Price
        const totalPrice = calculateTotalPrice(courtCount, multiSportCount);
        expect(totalPrice).toBe(150); // 2*90 - 2*15

        // 2. Individual Costs
        const updatedPeople = calculateIndividualCosts(people, courtCount, totalPrice);

        // Expected:
        // Raw shares: MS=40, NoMS=60. Sum=140.
        // Correction: (140 - 150)/3 = -3.333
        // Final: MS=43.33, NoMS=63.33

        const alice = updatedPeople.find(p => p.name === 'Alice');
        const charlie = updatedPeople.find(p => p.name === 'Charlie');

        expect(alice?.finalCost).toBeCloseTo(43.333, 3);
        expect(charlie?.finalCost).toBeCloseTo(63.333, 3);

        // 3. Settlements
        // Alice paid everything
        const payers = [updatedPeople.find(p => p.name === 'Alice')!];

        const { updatedPeople: settledPeople, transfers } = calculateSettlements(updatedPeople, payers, totalPrice);

        // Alice paid 150. Her cost is 43.33. Balance +106.66.
        // Bob cost 43.33. Balance -43.33.
        // Charlie cost 63.33. Balance -63.33.

        // Transfers should be:
        // Bob -> Alice: 43.33
        // Charlie -> Alice: 63.33

        const bobTransfer = transfers.find(t => t.from === 'Bob' && t.to === 'Alice');
        const charlieTransfer = transfers.find(t => t.from === 'Charlie' && t.to === 'Alice');

        expect(bobTransfer?.amount).toBeCloseTo(43.333, 3);
        expect(charlieTransfer?.amount).toBeCloseTo(63.333, 3);

        // 4. Test getDebtors and getCreditors
        const debtors = getDebtors(settledPeople);
        const creditors = getCreditors(settledPeople);

        expect(debtors.length).toBe(2); // Bob and Charlie owe money
        expect(creditors.length).toBe(1); // Alice is owed money
        expect(creditors[0].name).toBe('Alice');
    });
});
