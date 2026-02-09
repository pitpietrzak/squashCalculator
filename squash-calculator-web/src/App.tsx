import { useState, useMemo, useEffect } from 'react';
import { SetupForm } from './components/SetupForm';
import { PayerSelection } from './components/PayerSelection';
import { Results } from './components/Results';
import type { Person, Transfer } from './utils/calculator';

import {
  calculateTotalPrice,
  calculateIndividualCosts,
  calculateSettlements,
  getDebtors,
  getCreditors
} from './utils/calculator';
import './App.css';

function App() {
  const [courtCount, setCourtCount] = useState(2);
  const [people, setPeople] = useState<Person[]>([]);
  const [payers, setPayers] = useState<string[]>([]);
  const [manualTransferEdits, setManualTransferEdits] = useState<Map<number, Transfer>>(new Map());

  // Derived state (Calculation)
  const results = useMemo(() => {
    const multiSportCount = people.filter(p => p.hasMultiSport).length;
    const totalPrice = calculateTotalPrice(courtCount, multiSportCount);

    // First calculate costs
    const finalPeople = calculateIndividualCosts(people, courtCount, totalPrice);

    // Identify payer objects
    const payerObjects = payers
      .map(id => finalPeople.find(p => p.id === id))
      .filter((p): p is Person => p !== undefined);

    // Calculate settlements
    const { updatedPeople, transfers } = calculateSettlements(finalPeople, payerObjects, totalPrice);

    // Apply manual edits to transfers
    const finalTransfers = transfers.map((transfer, index) => {
      const manualEdit = manualTransferEdits.get(index);
      return manualEdit || transfer;
    });

    return {
      finalPeople: updatedPeople,
      transfers: finalTransfers,
      totalPrice
    };
  }, [courtCount, people, payers, manualTransferEdits]);

  // Handler to edit a transfer (change from, to, or amount)
  const handleTransferEdit = (index: number, from: string, to: string, amount: number) => {
    const editedTransfer: Transfer = {
      from,
      to,
      amount,
      isManuallyEdited: true
    };

    setManualTransferEdits(prev => {
      const newEdits = new Map(prev);
      newEdits.set(index, editedTransfer);
      return newEdits;
    });
  };

  // Reset manual edits when inputs change
  const resetManualEdits = () => {
    setManualTransferEdits(new Map());
  };

  // Clear manual edits when court count, people, or payers change
  useEffect(() => {
    resetManualEdits();
  }, [courtCount, people.length, payers.length]);

  return (
    <div className="container mx-auto px-4">
      <header className="mb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent inline-block mb-2">
          Squash Calculator
        </h1>
        <p className="text-muted text-lg">Fairly split costs with MultiSport support</p>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start pb-12">
        <div className="space-y-8">
          <SetupForm
            courtCount={courtCount}
            setCourtCount={setCourtCount}
            people={people}
            setPeople={setPeople}
          />
        </div>

        <div className="space-y-8">
          <PayerSelection
            people={people}
            payers={payers}
            setPayers={setPayers}
          />
        </div>

        <div className="lg:sticky lg:top-8">
          <Results
            finalPeople={results.finalPeople}
            transfers={results.transfers}
            totalPrice={results.totalPrice}
            debtors={getDebtors(results.finalPeople)}
            creditors={getCreditors(results.finalPeople)}
            onTransferEdit={handleTransferEdit}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
