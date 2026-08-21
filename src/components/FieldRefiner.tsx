import React, { useState } from 'react';
import { ExtractionSchema, FieldDefinition, DataType } from '../types';
import { Plus, Trash2, Edit2, Check, X, ShieldAlert, Sparkles, Tag, HelpCircle } from 'lucide-react';

interface FieldRefinerProps {
  schema: ExtractionSchema;
  onChange: (updatedSchema: ExtractionSchema) => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

const DATA_TYPES: { label: string; value: DataType; color: string }[] = [
  { label: 'String / Text', value: 'string', color: 'bg-blue-950/60 text-blue-300 border-blue-800/40' },
  { label: 'Numeric Value', value: 'number', color: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/40' },
  { label: 'Currency ($/€/₹/£)', value: 'currency', color: 'bg-amber-950/60 text-amber-300 border-amber-800/40' },
  { label: 'Hyperlink / URL', value: 'url', color: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/40' },
  { label: 'Image URL', value: 'image_url', color: 'bg-purple-950/60 text-purple-300 border-purple-800/40' },
  { label: 'Boolean (Yes/No)', value: 'boolean', color: 'bg-teal-950/60 text-teal-300 border-teal-800/40' },
  { label: 'Email Address', value: 'email', color: 'bg-rose-950/60 text-rose-300 border-rose-800/40' },
  { label: 'Date / Timestamp', value: 'date', color: 'bg-orange-950/60 text-orange-300 border-orange-800/40' },
];

export const FieldRefiner: React.FC<FieldRefinerProps> = ({
  schema,
  onChange,
  onConfirm,
  isLoading = false,
}) => {
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldKey, setNewFieldKey] = useState('');
  const [newFieldType, setNewFieldType] = useState<DataType>('string');
  const [newFieldDesc, setNewFieldDesc] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const handleToggleField = (id: string) => {
    // If we delete from array or disable
    const updated = schema.fields.filter((f) => f.id !== id);
    onChange({ ...schema, fields: updated });
  };

  const handleUpdateField = (id: string, updates: Partial<FieldDefinition>) => {
    const updated = schema.fields.map((f) => (f.id === id ? { ...f, ...updates } : f));
    onChange({ ...schema, fields: updated });
  };

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldName.trim()) return;

    const safeKey = (newFieldKey.trim() || newFieldName.toLowerCase().replace(/[^a-z0-9_]/g, '_')).replace(/^_+|_+$/g, '');
    const newField: FieldDefinition = {
      id: `custom_${Date.now()}`,
      name: newFieldName.trim(),
      key: safeKey || `field_${schema.fields.length + 1}`,
      type: newFieldType,
      description: newFieldDesc.trim() || `Extract ${newFieldName}`,
      attribute: newFieldType === 'image_url' ? 'src' : newFieldType === 'url' ? 'href' : 'text',
      sampleValue: 'Pending extraction',
    };

    onChange({
      ...schema,
      fields: [...schema.fields, newField],
    });

    setNewFieldName('');
    setNewFieldKey('');
    setNewFieldDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="bg-[#101014] rounded-2xl border border-[#1E1E26] shadow-xl p-5 sm:p-6 mb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1E1E26]">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-950/70 text-emerald-400 border border-emerald-800/60">
              <Sparkles className="w-4 h-4" />
            </span>
            <h3 className="text-lg font-bold text-white">
              Extraction Schema Preview ({schema.fields.length} Fields)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Target Entity: <span className="font-semibold text-slate-200">{schema.entityName || 'Item'}</span>
            {schema.containerSelector && (
              <span className="ml-2 font-mono text-[11px] bg-[#161620] px-2 py-0.5 rounded text-emerald-300 border border-[#262634]">
                Container: {schema.containerSelector}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#262634] text-xs font-semibold text-slate-300 bg-[#14141C] hover:bg-[#1C1C26] hover:text-white transition"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Add Custom Field</span>
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading || schema.fields.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold shadow-md shadow-emerald-950/50 disabled:opacity-50 transition"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            <span>Confirm & Run Extraction</span>
          </button>
        </div>
      </div>

      {/* Add Custom Field Inline Form */}
      {showAddForm && (
        <form onSubmit={handleAddField} className="mt-4 p-4 rounded-xl bg-[#0C0C10] border border-[#262634] space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">New Extraction Field</h4>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">Field Label</label>
              <input
                type="text"
                placeholder="e.g. Discount Percentage"
                value={newFieldName}
                onChange={(e) => {
                  setNewFieldName(e.target.value);
                  if (!newFieldKey) {
                    setNewFieldKey(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'));
                  }
                }}
                className="w-full text-xs px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#14141C] text-slate-100 placeholder:text-slate-500"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">JSON Key</label>
              <input
                type="text"
                placeholder="e.g. discount_pct"
                value={newFieldKey}
                onChange={(e) => setNewFieldKey(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#14141C] text-slate-100 font-mono placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">Data Type</label>
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value as DataType)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#14141C] text-slate-100"
              >
                {DATA_TYPES.map((dt) => (
                  <option key={dt.value} value={dt.value}>
                    {dt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-300 mb-1">Extraction Hint / Prompt (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Find badge with text '% off' or strike-through price"
              value={newFieldDesc}
              onChange={(e) => setNewFieldDesc(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-lg border border-[#262634] focus:outline-emerald-500 bg-[#14141C] text-slate-100 placeholder:text-slate-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-[#1E1E28] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg shadow-sm"
            >
              Add Field to Schema
            </button>
          </div>
        </form>
      )}

      {/* Field List Cards */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {schema.fields.map((field) => {
          const typeDef = DATA_TYPES.find((t) => t.value === field.type) || DATA_TYPES[0];
          const isEditing = editingFieldId === field.id;

          return (
            <div
              key={field.id}
              className={`p-3.5 rounded-xl border transition-all ${
                isEditing
                  ? 'border-emerald-500 bg-[#12181C] ring-2 ring-emerald-500/30'
                  : 'border-[#1E1E28] bg-[#0E0E14] hover:border-[#2C2C3C]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) => handleUpdateField(field.id, { name: e.target.value })}
                        className="w-full text-xs font-bold px-2 py-1 bg-[#14141C] border border-[#2A2A3A] rounded text-slate-100"
                        placeholder="Field Name"
                      />
                      <input
                        type="text"
                        value={field.key}
                        onChange={(e) => handleUpdateField(field.id, { key: e.target.value })}
                        className="w-full text-[11px] font-mono px-2 py-1 bg-[#14141C] border border-[#2A2A3A] rounded text-slate-100"
                        placeholder="json_key"
                      />
                      <select
                        value={field.type}
                        onChange={(e) => handleUpdateField(field.id, { type: e.target.value as DataType })}
                        className="w-full text-xs px-2 py-1 bg-[#14141C] border border-[#2A2A3A] rounded text-slate-100"
                      >
                        {DATA_TYPES.map((dt) => (
                          <option key={dt.value} value={dt.value}>
                            {dt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-slate-100 truncate">{field.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">({field.key})</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${typeDef.color}`}>
                          {typeDef.label}
                        </span>
                        {field.selector && (
                          <span className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]" title={field.selector}>
                            {field.selector}
                          </span>
                        )}
                      </div>
                      {field.sampleValue && (
                        <div className="mt-1.5 text-[11px] text-slate-300 bg-[#08080C] px-2 py-1 rounded border border-[#1A1A24] truncate">
                          <span className="text-slate-500 font-medium mr-1">Preview:</span>
                          <span className="font-mono text-slate-300">{String(field.sampleValue)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => setEditingFieldId(null)}
                      className="p-1 text-emerald-400 hover:bg-emerald-950/60 rounded"
                      title="Done editing"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingFieldId(field.id)}
                      className="p-1 text-slate-400 hover:text-slate-200 hover:bg-[#1C1C28] rounded"
                      title="Edit field properties"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleToggleField(field.id)}
                    className="p-1 text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 rounded"
                    title="Remove field"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
