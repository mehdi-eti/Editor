import React from 'react';
import { CaseSensitive } from 'lucide-react';
import Icon from '../ui/Icon';

interface FontSizeControlProps {
  value: string; // e.g. 'default', 'small', '18px'
  onChange: (newValue: string) => void;
}

const PRESET_SIZES = [
    { name: 'S', value: 'small' },
    { name: 'M', value: 'default' },
    { name: 'L', value: 'large' },
];

const isPreset = (value: string) => PRESET_SIZES.some(s => s.value === value);

const FontSizeControl: React.FC<FontSizeControlProps> = ({ value, onChange }) => {
    const customValue = isPreset(value) ? '' : value.replace(/px/g, '');

    const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const numericValue = e.target.value;
        if (numericValue === '' || parseInt(numericValue, 10) <= 0) {
            onChange('default'); // Revert to default size if input is cleared or invalid
        } else {
            onChange(`${numericValue}px`);
        }
    };

    return (
        <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                <Icon icon={CaseSensitive} size={16} />
                Font Size
            </label>
            <div className="flex items-center gap-2">
                <div className="flex items-center border rounded-md bg-white">
                    {PRESET_SIZES.map(size => (
                        <button
                            key={size.value}
                            onClick={() => onChange(size.value)}
                            className={`px-3 py-2 text-sm border-r last:border-r-0 transition-colors ${
                                value === size.value ? 'bg-blue-100 text-blue-600 font-semibold' : 'hover:bg-gray-100'
                            }`}
                        >
                            {size.name}
                        </button>
                    ))}
                </div>
                <div className="flex items-center relative flex-1">
                     <input
                        type="number"
                        min="1"
                        value={customValue}
                        onChange={handleCustomChange}
                        className="w-full p-2 border rounded-md text-left pl-3 pr-8"
                        placeholder="Custom"
                        aria-label="Custom font size"
                    />
                    {customValue && <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none">px</span>}
                </div>
            </div>
        </div>
    );
};

export default FontSizeControl;