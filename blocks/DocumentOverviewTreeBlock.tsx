import React, { useState, useMemo } from 'react';
import { Block, BlockEditProps, BlockSettingsProps } from '../types';
import useEditorStore from '../store/editorStore';
import { blockRegistry } from './index';
import Icon from '../components/ui/Icon';
import { ChevronRight, ChevronDown, Palette, Type } from 'lucide-react';
import ContentEditable from 'react-contenteditable';

interface TreeNode {
  block: Block;
  children: TreeNode[];
}

// Recursively builds a tree structure from the flat list of blocks.
function buildBlockTree(blocks: Block[]): TreeNode[] {
  if (!blocks || !Array.isArray(blocks)) {
    return [];
  }

  const tree: TreeNode[] = [];

  for (const block of blocks) {
    // We don't want the outline to show itself in the tree.
    if (block.type === 'custom/document-overview-tree') continue;

    const node: TreeNode = {
      block,
      children: [],
    };

    if (block.attributes.innerBlocks && Array.isArray(block.attributes.innerBlocks)) {
      let inner: Block[] = [];
      // Columns block has a nested array structure: Block[][]
      if (block.type === 'core/columns' && block.attributes.innerBlocks.length > 0 && Array.isArray(block.attributes.innerBlocks[0])) {
        inner = block.attributes.innerBlocks.flat();
      } else { // Other group-like blocks have a flat structure: Block[]
        inner = block.attributes.innerBlocks;
      }
      
      if (inner.length > 0) {
        node.children = buildBlockTree(inner);
      }
    }
    tree.push(node);
  }
  return tree;
}

// --- Recursive Node Renderer ---
const BlockTreeNode: React.FC<{
  node: TreeNode;
  level: number;
  selectedBlockId: string | null;
  collapsedNodes: Set<string>;
  onToggleCollapse: (blockId: string) => void;
  onSelectBlock: (blockId: string) => void;
}> = ({ node, level, selectedBlockId, collapsedNodes, onToggleCollapse, onSelectBlock }) => {
  const isParent = node.children.length > 0;
  const isCollapsed = collapsedNodes.has(node.block.id);
  const isSelected = selectedBlockId === node.block.id;
  const blockConfig = blockRegistry[node.block.type];

  if (!blockConfig) return null;

  return (
    <li role="treeitem" aria-expanded={isParent ? !isCollapsed : undefined}>
      <div
        onClick={() => onSelectBlock(node.block.id)}
        className={`flex items-center gap-2 p-1 rounded-md cursor-pointer transition-colors ${isSelected ? 'bg-blue-100 text-brand-blue font-semibold' : 'hover:bg-gray-100'}`}
        style={{ paddingLeft: `${level * 1.5 + 0.25}rem` }}
      >
        {isParent ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse(node.block.id);
            }}
            className="p-1 rounded-full hover:bg-gray-200"
            aria-label={isCollapsed ? 'Expand' : 'Collapse'}
          >
            <Icon icon={isCollapsed ? ChevronRight : ChevronDown} size={14} />
          </button>
        ) : (
          <span className="w-6 h-6 inline-block" /> // Spacer for alignment
        )}
        <Icon icon={blockConfig.icon} size={16} className="flex-shrink-0 text-brand-gray" />
        <span className="truncate text-sm">{blockConfig.name}</span>
      </div>
      {isParent && !isCollapsed && (
        <ul role="group">
          {node.children.map(childNode => (
            <BlockTreeNode
              key={childNode.block.id}
              node={childNode}
              level={level + 1}
              selectedBlockId={selectedBlockId}
              collapsedNodes={collapsedNodes}
              onToggleCollapse={onToggleCollapse}
              onSelectBlock={onSelectBlock}
            />
          ))}
        </ul>
      )}
    </li>
  );
};


// --- Edit Component ---
export const DocumentOverviewTreeBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
  const { title, backgroundColor, textColor } = block.attributes;
  const allBlocks = useEditorStore(state => state.present.blocks);
  const selectedBlockId = useEditorStore(state => state.present.selectedBlockId);
  const selectBlock = useEditorStore(state => state.selectBlock);

  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set());

  const blockTree = useMemo(() => buildBlockTree(allBlocks), [allBlocks]);

  const toggleCollapse = (blockId: string) => {
    setCollapsedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(blockId)) {
        newSet.delete(blockId);
      } else {
        newSet.add(blockId);
      }
      return newSet;
    });
  };
  
  const handleSelectBlock = (blockId: string) => {
    selectBlock(blockId);
    const blockElement = document.getElementById(blockId);
    if (blockElement) {
      blockElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Add highlight animation
      const highlightClass = 'highlight-section-on-scroll';
      blockElement.classList.remove(highlightClass);
      setTimeout(() => blockElement.classList.add(highlightClass), 10);
      setTimeout(() => blockElement.classList.remove(highlightClass), 1510);
    }
  };

  const dynamicStyles: React.CSSProperties = {
    backgroundColor: backgroundColor || 'transparent',
    color: textColor || 'inherit',
  };

  return (
    <div style={dynamicStyles} className="p-4 rounded-lg border">
      <ContentEditable
        tagName="h3"
        html={title || ''}
        onChange={(e) => onChange({ title: e.target.value })}
        className="text-lg font-bold mb-3 outline-none focus:outline-brand-blue"
        data-placeholder="Document Outline"
      />
      {blockTree.length > 0 ? (
        <ul role="tree" className="space-y-1">
          {blockTree.map(node => (
            <BlockTreeNode
              key={node.block.id}
              node={node}
              level={0}
              selectedBlockId={selectedBlockId}
              collapsedNodes={collapsedNodes}
              onToggleCollapse={toggleCollapse}
              onSelectBlock={handleSelectBlock}
            />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500 text-center py-4">No other blocks on the page.</p>
      )}
    </div>
  );
};

// --- Settings Component ---
export const DocumentOverviewTreeSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
  const { title, backgroundColor, textColor } = block.attributes;

  return (
    <div className="space-y-4">
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
          <Icon icon={Type} size={16} /> Title
        </label>
        <input
          type="text"
          value={title || ''}
          onChange={(e) => onChange({ title: e.target.value })}
          className="w-full p-2 border rounded-md"
          placeholder="Document Outline"
        />
      </div>
      <hr />
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
            <Icon icon={Palette} size={16} /> Text Color
          </label>
          <input
            type="color"
            value={textColor || '#334152'}
            onChange={(e) => onChange({ textColor: e.target.value })}
            className="w-full h-10 p-1 border rounded-md"
          />
        </div>
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
            <Icon icon={Palette} size={16} /> Background
          </label>
          <input
            type="color"
            value={backgroundColor || '#FFFFFF'}
            onChange={(e) => onChange({ backgroundColor: e.target.value })}
            className="w-full h-10 p-1 border rounded-md"
          />
        </div>
      </div>
    </div>
  );
};
