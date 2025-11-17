import { useState } from 'react';
import axios from 'axios';

interface Props {
  worldId: string;
  onClose: () => void;
  onAgentCreated: () => void;
}

const ROLES = [
  'researcher',
  'developer',
  'strategist',
  'designer',
  'analyst',
  'manager',
  'tester',
  'architect'
];

const PERSONALITY_TRAITS = [
  { key: 'curious', label: 'Curious' },
  { key: 'methodical', label: 'Methodical' },
  { key: 'creative', label: 'Creative' },
  { key: 'analytical', label: 'Analytical' },
  { key: 'collaborative', label: 'Collaborative' },
  { key: 'detail_oriented', label: 'Detail Oriented' },
  { key: 'big_picture', label: 'Big Picture Thinker' },
  { key: 'practical', label: 'Practical' },
  { key: 'innovative', label: 'Innovative' },
  { key: 'patient', label: 'Patient' },
  { key: 'proactive', label: 'Proactive' },
  { key: 'systematic', label: 'Systematic' }
];

function ConfigModal({ worldId, onClose, onAgentCreated }: Props) {
  const [formData, setFormData] = useState({
    name: '',
    role: 'researcher',
    description: '',
    tile_x: Math.floor(Math.random() * 20) + 2,
    tile_y: Math.floor(Math.random() * 14) + 2
  });

  const [selectedTraits, setSelectedTraits] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleTrait = (trait: string) => {
    const newTraits = new Set(selectedTraits);
    if (newTraits.has(trait)) {
      newTraits.delete(trait);
    } else {
      newTraits.add(trait);
    }
    setSelectedTraits(newTraits);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Agent name is required');
      return;
    }

    setIsSubmitting(true);

    try {
      const personality: Record<string, boolean> = {};
      selectedTraits.forEach(trait => {
        personality[trait] = true;
      });

      // Add description as a personality trait if provided
      if (formData.description.trim()) {
        personality['description'] = formData.description.trim();
      }

      await axios.post('http://localhost:3001/api/agents', {
        world_id: worldId,
        name: formData.name.trim(),
        role: formData.role,
        personality,
        tile_x: formData.tile_x,
        tile_y: formData.tile_y
      });

      onAgentCreated();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create agent');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gray-800 border-b border-gray-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Create New Agent</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Agent Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500"
              placeholder="e.g., Emma, David, Sarah..."
              required
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Role *
            </label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500"
            >
              {ROLES.map(role => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500 h-24"
              placeholder="Describe this agent's goals, expertise, or special characteristics..."
            />
          </div>

          {/* Personality Traits */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Personality Traits
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PERSONALITY_TRAITS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleTrait(key)}
                  className={`px-3 py-2 rounded text-sm transition-colors ${
                    selectedTraits.has(key)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Position */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Starting Position X
              </label>
              <input
                type="number"
                min="1"
                max="23"
                value={formData.tile_x}
                onChange={(e) => setFormData({ ...formData, tile_x: parseInt(e.target.value) })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Starting Position Y
              </label>
              <input
                type="number"
                min="1"
                max="16"
                value={formData.tile_y}
                onChange={(e) => setFormData({ ...formData, tile_y: parseInt(e.target.value) })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded transition-colors"
            >
              {isSubmitting ? 'Creating Agent...' : 'Create Agent'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-600 disabled:cursor-not-allowed rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ConfigModal;
