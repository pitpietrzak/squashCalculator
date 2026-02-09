import React from 'react';
import type { Person } from '../utils/calculator';
import { CreditCard, CheckCircle2, Circle } from 'lucide-react';

interface PayerSelectionProps {
    people: Person[];
    payers: string[]; // List of IDs who paid
    setPayers: (ids: string[]) => void;
}

export const PayerSelection: React.FC<PayerSelectionProps> = ({
    people,
    payers,
    setPayers,
}) => {
    const togglePayer = (id: string) => {
        if (payers.includes(id)) {
            setPayers(payers.filter((pId) => pId !== id));
        } else {
            setPayers([...payers, id]);
        }
    };

    if (people.length === 0) return null;

    return (
        <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-green-400" />
                Who Paid?
            </h2>
            <p className="text-muted text-sm mb-4">Select one or more people who paid for the courts.</p>

            <div className="flex flex-wrap gap-2">
                {people.map((person) => {
                    const isPayer = payers.includes(person.id);
                    return (
                        <button
                            key={person.id}
                            onClick={() => togglePayer(person.id)}
                            className={`px-3 py-2 rounded-lg border transition-all text-xs font-semibold ${isPayer
                                ? 'bg-green-600/10 border-green-500/50 text-green-400 shadow-sm shadow-green-900/20'
                                : 'bg-slate-800/20 border-slate-700/50 hover:border-slate-600 text-slate-400'
                                }`}
                        >
                            <div className="flex items-center gap-2">
                                {isPayer ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                                ) : (
                                    <Circle className="w-3.5 h-3.5 text-slate-700" />
                                )}
                                <span className="truncate max-w-[80px] sm:max-w-none">{person.name}</span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
