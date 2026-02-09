import React from 'react';
import type { Person, Transfer } from '../utils/calculator';
import { Calculator, DollarSign, ArrowRightLeft, Wallet, Edit3 } from 'lucide-react';

interface ResultsProps {
    finalPeople: Person[];
    transfers: Transfer[];
    totalPrice: number;
    debtors: Person[];
    creditors: Person[];
    onTransferEdit?: (index: number, from: string, to: string, amount: number) => void;
}

export const Results: React.FC<ResultsProps> = ({
    finalPeople,
    transfers,
    totalPrice,
    debtors,
    creditors,
    onTransferEdit
}) => {
    if (finalPeople.length === 0) return null;

    return (
        <div className="card border-blue-900 bg-slate-900/50">
            <h2 className="text-xl font-bold mb-4 text-blue-400 flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Results
            </h2>

            <div className="mb-6 p-4 bg-slate-900 rounded-lg border border-slate-800">
                <div className="text-3xl font-bold text-center mb-2 flex justify-center items-center gap-2">
                    <DollarSign className="w-6 h-6 text-green-400" />
                    {totalPrice.toFixed(2)} <span className="text-lg font-normal text-muted">zł</span>
                </div>
                <div className="text-center text-muted text-sm">Total Court Price</div>
            </div>

            <h3 className="font-semibold mb-3 border-b border-slate-700 pb-2 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-slate-400" />
                Individual Costs
            </h3>
            <ul className="mb-6 space-y-2">
                {finalPeople.map((person) => (
                    <li key={person.id} className="flex justify-between items-center p-2 rounded hover:bg-slate-800/50 transition-colors">
                        <span>{person.name}</span>
                        <span className="font-mono bg-slate-800 px-2 py-1 rounded border border-slate-700">{person.finalCost.toFixed(2)} zł</span>
                    </li>
                ))}
            </ul>

            <h3 className="font-semibold mb-3 border-b border-slate-700 pb-2 flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-slate-400" />
                Settlements
            </h3>
            {transfers.length === 0 ? (
                <p className="text-muted text-sm italic">No transfers needed.</p>
            ) : (
                <ul className="space-y-4">
                    {transfers.map((transfer, idx) => (
                        <li key={idx} className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border transition-all ${transfer.isManuallyEdited
                                ? 'bg-blue-900/10 border-blue-500/40 shadow-sm shadow-blue-900/20'
                                : 'bg-slate-800/20 border-slate-700/50'
                            }`}>
                            <div className="flex flex-wrap items-center gap-2 flex-1">
                                {onTransferEdit ? (
                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        <select
                                            value={transfer.from}
                                            onChange={(e) => onTransferEdit(idx, e.target.value, transfer.to, transfer.amount)}
                                            className="bg-slate-800/50 text-red-400 font-semibold border-slate-700 focus:bg-slate-800"
                                            style={{ minWidth: '100px' }}
                                        >
                                            {debtors.map(debtor => (
                                                <option key={debtor.id} value={debtor.name}>{debtor.name}</option>
                                            ))}
                                        </select>
                                        <span className="text-slate-500">→</span>
                                        <select
                                            value={transfer.to}
                                            onChange={(e) => onTransferEdit(idx, transfer.from, e.target.value, transfer.amount)}
                                            className="bg-slate-800/50 text-green-400 font-semibold border-slate-700 focus:bg-slate-800"
                                            style={{ minWidth: '100px' }}
                                        >
                                            {creditors.map(creditor => (
                                                <option key={creditor.id} value={creditor.name}>{creditor.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-red-400">{transfer.from}</span>
                                        <span className="text-slate-500">→</span>
                                        <span className="font-semibold text-green-400">{transfer.to}</span>
                                    </div>
                                )}
                                {transfer.isManuallyEdited && (
                                    <span className="badge badge-blue">
                                        <Edit3 className="w-3 h-3" />
                                        Edited
                                    </span>
                                )}
                            </div>
                            <div className="hidden sm:block border-b border-dotted border-slate-700 flex-1 mx-2"></div>
                            <div className="flex justify-between items-center sm:block">
                                <span className="sm:hidden text-xs text-slate-500 font-medium uppercase tracking-wider">Amount</span>
                                <span className="font-mono font-bold text-yellow-500 text-lg">{transfer.amount.toFixed(2)} zł</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
