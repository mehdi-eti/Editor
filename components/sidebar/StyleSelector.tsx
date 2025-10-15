import React from 'react';
import { BlockStyle } from '../../types';

interface StyleSelectorProps {
  styles: BlockStyle[];
  currentStyle: string;
  onChange: (styleName: string) => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ styles, currentStyle, onChange }) => {
  if (!styles || styles.length === 0) {
    return null;
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Style</label>
      <div className="grid grid-cols-2 gap-2">
        {styles.map((style) => (
          <button
            key={style.name}
            onClick={() => onChange(style.name)}
            className={`p-2 rounded-md text-sm text-center border transition-colors ${
              currentStyle === style.name
                ? 'bg-blue-100 text-blue-600 border-blue-300 font-semibold'
                : 'bg-white hover:bg-gray-100 border-gray-300'
            }`}
          >
            {style.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default StyleSelector;
