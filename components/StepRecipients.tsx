
import React, { useState } from 'react';
import { Users, Trash2, Plus, ArrowRight, ArrowLeft, AlignLeft } from 'lucide-react';
import { Recipient } from '../types';

interface StepRecipientsProps {
  recipients: Recipient[];
  setRecipients: React.Dispatch<React.SetStateAction<Recipient[]>>;
  onNext: () => void;
  onBack: () => void;
}

export const StepRecipients: React.FC<StepRecipientsProps> = ({ recipients, setRecipients, onNext, onBack }) => {
  const [bulkText, setBulkText] = useState('');
  const [newName, setNewName] = useState('');

  const handleBulkAdd = () => {
    if (!bulkText.trim()) return;
    
    const names = bulkText.split('\n').map(n => n.trim()).filter(n => n.length > 0);
    const newRecipients = names.map(name => ({
      id: crypto.randomUUID(),
      name
    }));

    setRecipients(prev => [...prev, ...newRecipients]);
    setBulkText('');
  };

  const handleAddManual = () => {
    if (newName.trim()) {
      setRecipients(prev => [...prev, { id: crypto.randomUUID(), name: newName.trim() }]);
      setNewName('');
    }
  };

  const removeRecipient = (id: string) => {
    setRecipients(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-6">
           {/* Bulk Input */}
           <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
             <div className="flex items-center gap-2 mb-3">
               <AlignLeft className="w-5 h-5 text-brand-600" />
               <h3 className="font-bold text-gray-900">Bulk Add Names</h3>
             </div>
             <p className="text-sm text-gray-500 mb-3">Paste a list of names, one per line.</p>
             <textarea 
               value={bulkText}
               onChange={(e) => setBulkText(e.target.value)}
               placeholder={"Alice Johnson\nBob Smith\nCharlie Brown"}
               className="w-full h-40 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 font-mono text-sm bg-white text-gray-900"
             />
             <button 
               onClick={handleBulkAdd}
               disabled={!bulkText.trim()}
               className="mt-3 w-full bg-brand-100 text-brand-700 hover:bg-brand-200 px-4 py-2 rounded-lg font-medium transition"
             >
               Add Bulk List
             </button>
           </div>

           {/* Manual Single Input */}
           <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
             <h3 className="font-bold text-gray-900 mb-3">Add Single Name</h3>
             <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. John Doe"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddManual()}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-brand-500 focus:border-brand-500 bg-white text-gray-900"
                />
                <button 
                  onClick={handleAddManual}
                  disabled={!newName.trim()}
                  className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 disabled:opacity-50 transition"
                >
                  <Plus className="w-5 h-5" />
                </button>
             </div>
           </div>
        </div>

        {/* List Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-full max-h-[600px]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-600" />
              Recipients ({recipients.length})
            </h2>
            {recipients.length > 0 && (
              <button onClick={() => setRecipients([])} className="text-xs text-red-500 hover:underline">Clear All</button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-2">
            {recipients.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center p-8">
                <Users className="w-12 h-12 mb-3 opacity-20" />
                <p>No recipients added yet.</p>
              </div>
            ) : (
              recipients.map((r, i) => (
                <div key={r.id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-lg hover:border-brand-200 transition group">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-white border border-gray-200 text-gray-500 text-xs flex items-center justify-center font-mono">
                      {i + 1}
                    </span>
                    <p className="font-medium text-gray-900">{r.name}</p>
                  </div>
                  <button 
                    onClick={() => removeRecipient(r.id)}
                    className="text-gray-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          onClick={onBack}
          className="text-gray-500 hover:text-gray-800 font-medium flex items-center gap-2 px-4 py-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onNext}
          disabled={recipients.length === 0}
          className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-lg font-medium shadow-lg shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
        >
          Generate Certificates
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
