import React from 'react';
import Icon from './Icon';

interface ToggleControlProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  icon: React.ElementType;
}

const ToggleControl: React.FC<ToggleControlProps> = ({ id, label, checked, onChange, icon: IconComponent }) => (
  <div className="flex items-center justify-between">
    <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-gray-700">
      <Icon icon={IconComponent} size={16} /> {label}
    </label>
    <label className="relative inline-flex items-center cursor-pointer">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-blue"></div>
    </label>
  </div>
);

export default ToggleControl;