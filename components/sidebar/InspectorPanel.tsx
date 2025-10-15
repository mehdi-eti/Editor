import React, { useState, useRef, useEffect } from 'react';
import useEditorStore from '../../store/editorStore';
import { blockRegistry } from '../../blocks';
import Icon from '../ui/Icon';
import { Search } from 'lucide-react';
import StyleSelector from './StyleSelector';

const InspectorPanel: React.FC = () => {
  const selectedBlockId = useEditorStore(
    (state) => state.present.selectedBlockId
  );
  const blocks = useEditorStore((state) => state.present.blocks);
  const updateBlockAttributes = useEditorStore(
    (state) => state.updateBlockAttributes
  );

  const selectedBlock = blocks.find(b => b.id === selectedBlockId);

  const [searchTerm, setSearchTerm] = useState('');
  const [hasResults, setHasResults] = useState(true);
  const settingsContainerRef = useRef<HTMLDivElement>(null);

  // Reset search term when the selected block changes
  useEffect(() => {
    setSearchTerm('');
  }, [selectedBlockId]);

  // Effect to filter settings based on search term using DOM traversal
  useEffect(() => {
    if (!settingsContainerRef.current) return;
    
    // The settings are rendered inside a single root div by each settings component
    const settingsWrapper = settingsContainerRef.current.firstElementChild as HTMLElement;
    if (!settingsWrapper) {
        setHasResults(true); // No settings to filter
        return;
    }

    const lowerCaseSearchTerm = searchTerm.toLowerCase().trim();

    // If search is empty, show all settings
    if (!lowerCaseSearchTerm) {
        Array.from(settingsWrapper.children).forEach((child: Element) => {
            (child as HTMLElement).style.display = '';
        });
        setHasResults(true);
        return;
    }
    
    let foundMatch = false;
    const settingGroups = Array.from(settingsWrapper.children) as HTMLElement[];

    settingGroups.forEach(group => {
      const label = group.querySelector('label');
      // Always show separators
      if (group.tagName.toLowerCase() === 'hr') {
          group.style.display = '';
          return;
      }

      const labelText = label?.textContent?.toLowerCase() || '';
      
      if (labelText.includes(lowerCaseSearchTerm)) {
        group.style.display = '';
        foundMatch = true;
      } else {
        group.style.display = 'none';
      }
    });
    
    setHasResults(foundMatch);

  }, [searchTerm, selectedBlock]);

  if (!selectedBlock) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>Select a block to see its settings.</p>
      </div>
    );
  }

  const blockConfig = blockRegistry[selectedBlock.type];
  if (!blockConfig) return null;

  const handleAttributeChange = (newAttributes: Record<string, any>) => {
    updateBlockAttributes(selectedBlock.id, newAttributes);
  };
  
  const BlockSettingsComponent = blockConfig.settings;
  const availableStyles = blockConfig.styles || [];

  return (
    <div className="p-4 flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4 p-2 border-b flex-shrink-0">
          <Icon icon={blockConfig.icon} size={20} className="text-brand-blue" />
          <h2 className="text-lg font-semibold text-brand-dark">{blockConfig.name}</h2>
      </div>

      <div className="relative mb-4 flex-shrink-0">
          <Icon icon={Search} size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search settings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 pl-10 border rounded-md bg-gray-50 focus:ring-brand-blue focus:border-brand-blue"
          />
      </div>

      <div className="flex-grow overflow-y-auto pr-2">
        {availableStyles.length > 0 && (
          <>
            <StyleSelector
              styles={availableStyles}
              currentStyle={selectedBlock.attributes.style || 'Default'}
              onChange={(newStyle) => handleAttributeChange({ style: newStyle })}
            />
            <hr className="my-4" />
          </>
        )}
        
        <div ref={settingsContainerRef}>
            {BlockSettingsComponent && <BlockSettingsComponent block={selectedBlock} onChange={handleAttributeChange} />}
        </div>

        {!BlockSettingsComponent && availableStyles.length === 0 && (
            <div className="p-4 text-center text-gray-500 bg-gray-50 rounded-md mt-4">
                <p>This block has no settings.</p>
            </div>
        )}
        {!hasResults && BlockSettingsComponent && (
            <div className="p-4 text-center text-gray-500 bg-gray-50 rounded-md mt-4">
                <p>No settings found for "{searchTerm}".</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default InspectorPanel;