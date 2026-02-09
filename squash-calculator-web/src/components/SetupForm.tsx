import React, { useState } from 'react';
import { Settings, Hash, Users, User, Plus, Trash2 } from 'lucide-react';
import type { Person } from '../utils/calculator';

interface SetupFormProps {
    courtCount: number;
    setCourtCount: (count: number) => void;
    people: Person[];
    setPeople: (people: Person[]) => void;
}

export const SetupForm: React.FC<SetupFormProps> = ({
    courtCount,
    setCourtCount,
    people,
    setPeople,
}) => {
    const [newName, setNewName] = useState('');
    const [newHasMultiSport, setNewHasMultiSport] = useState(false);

    const addPerson = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newName.trim()) return;

        const newPerson: Person = {
            id: crypto.randomUUID(),
            name: newName,
            hasMultiSport: newHasMultiSport,
            finalCost: 0,
            balance: 0,
        };

        setPeople([...people, newPerson]);
        setNewName('');
        setNewHasMultiSport(false);
    };

    const removePerson = (id: string) => {
        setPeople(people.filter((p) => p.id !== id));
    };

    const toggleMultiSport = (id: string) => {
        setPeople(people.map(p =>
            p.id === id ? { ...p, hasMultiSport: !p.hasMultiSport } : p
        ));
    };

    return (
        <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-400" />
                Setup
            </h2>

            <div className="mb-8">
                <label htmlFor="courtCount" className="font-semibold text-slate-300 flex items-center gap-2 mb-3">
                    <Hash className="w-5 h-5 text-blue-400" />
                    Number of Courts
                </label>
                <div className="relative">
                    <input
                        id="courtCount"
                        type="number"
                        min="1"
                        value={courtCount}
                        onChange={(e) => setCourtCount(Math.max(1, parseInt(e.target.value) || 0))}
                        className="w-full text-lg py-3"
                    />
                </div>
            </div>

            <div className="mb-4">
                <h3 className="font-semibold text-slate-300 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    Players
                </h3>
                <form onSubmit={addPerson} className="flex gap-2 items-center mb-6">
                    <div className="relative flex-1">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Name"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            className="w-full pl-9 py-2 text-sm"
                        />
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer select-none border border-slate-700 bg-slate-800/40 rounded-xl px-3 py-2 hover:bg-slate-800 transition-colors flex-shrink-0">
                        <input
                            type="checkbox"
                            checked={newHasMultiSport}
                            onChange={(e) => setNewHasMultiSport(e.target.checked)}
                            className="accent-blue-500 w-3.5 h-3.5"
                        />
                        <span className="text-xs font-semibold text-slate-300">MS</span>
                    </label>
                    <button type="submit" className="py-2 px-4 text-sm flex-shrink-0">
                        <Plus className="w-4 h-4" />
                        Add
                    </button>
                </form>

                <ul className="grid grid-cols-1 gap-2">
                    {people.map((person) => (
                        <li key={person.id} className="flex justify-between items-center p-3 bg-slate-800/20 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-all">
                            <div className="flex items-center gap-3 overflow-hidden">
                                <span className="font-semibold text-slate-200 truncate">{person.name}</span>
                                <label className="flex items-center gap-1.5 cursor-pointer bg-slate-900/40 px-2.5 py-1 rounded-lg border border-slate-700/50 hover:border-blue-500/30 transition-colors ml-2 flex-shrink-0">
                                    <input
                                        type="checkbox"
                                        checked={person.hasMultiSport}
                                        onChange={() => toggleMultiSport(person.id)}
                                        className="w-3.5 h-3.5 accent-blue-500 rounded"
                                    />
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${person.hasMultiSport ? 'text-blue-400' : 'text-slate-500'}`}>
                                        MultiSport
                                    </span>
                                </label>
                            </div>
                            <button
                                onClick={() => removePerson(person.id)}
                                className="text-slate-500 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition-colors ml-2"
                                type="button"
                                title="Remove player"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </li>
                    ))}
                    {people.length === 0 && (
                        <li className="text-muted text-center text-sm italic py-8 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center gap-3">
                            <Users className="w-10 h-10 opacity-10" />
                            No players added yet.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
};
