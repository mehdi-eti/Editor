import React from 'react';
import { Block } from '../../types';
import { blockRegistry } from '../../blocks';

interface TemplatePreviewProps {
  blocks: Block[];
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({ blocks }) => {
  return (
    <div className="h-48 bg-gray-50 p-4 flex items-center justify-center overflow-hidden pointer-events-none rounded-t-lg border-b">
      <div className="w-full transform scale-50 origin-center space-y-2">
        {blocks.map(block => {
          const blockConfig = blockRegistry[block.type];
          if (!blockConfig) return null;
          const BlockEditComponent = blockConfig.edit;
          return <BlockEditComponent key={block.id} block={block} onChange={() => {}} />;
        })}
      </div>
    </div>
  );
};

export default TemplatePreview;