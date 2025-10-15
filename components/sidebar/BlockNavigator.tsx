import React, { useState, useMemo } from 'react';
import { Block } from '../../types';
import useEditorStore from '../../store/editorStore';
import { blockRegistry } from '../../blocks';
import Icon from '../ui/Icon';
import { ChevronRight, ChevronDown, Search } from 'lucide-react';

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
    const node: TreeNode = {
      block,
      children: [],
    };

    if (block.attributes.innerBlocks && Array.isArray(block.attributes.innerBlocks)) {
      let inner: Block[] = [];
      if (block.type === 'core/columns' && block.attributes.innerBlocks.length > 0 && Array.isArray(block.attributes.innerBlocks[0])) {
        inner = block.attributes.innerBlocks.flat();
      } else {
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

// Recursively filters the block tree based on a search term.
// A node is kept if its name matches or if any of its descendants match.
function filterTree(nodes: TreeNode[], searchTerm: string): TreeNode[] {
    if (!searchTerm) {
        return nodes;
    }

    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    
    return nodes.reduce((acc: TreeNode[], node) => {
        const blockConfig = blockRegistry[node.block.type];
        if (!blockConfig) return acc;

        const filteredChildren = filterTree(node.children, searchTerm);

        const selfMatches = blockConfig.name.toLowerCase().includes(lowerCaseSearchTerm);

        if (selfMatches || filteredChildren.length > 0) {
            // If the node itself matches, we want to show all its children, not just the filtered ones.
            // If it doesn't match but has filtered children, we show the node with its filtered children.
            const childrenToShow = selfMatches ? node.children : filteredChildren;
            acc.push({ ...node, children: childrenToShow });
        }

        return acc;
    }, []);
}


// --- Recursive Node Renderer ---
const BlockTreeNode: React.FC<{
  node: TreeNode;
  level: number;
}> = ({ node, level }) => {
  const selectedBlockId = useEditorStore(state => state.present.selectedBlockId);
  const selectBlock = useEditorStore(state => state.selectBlock);

  const [isCollapsed, setIsCollapsed] = useState(false);

  const isParent = node.children.length > 0;
  const isSelected = selectedBlockId === node.block.id;
  const blockConfig = blockRegistry[node.block.type];

  if (!blockConfig) return null;
  
  const handleSelectBlock = () => {
    selectBlock(node.block.id);
    const blockElement = document.getElementById(node.block.id);
    if (blockElement) {
        blockElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <li
        role="treeitem"
        aria-expanded={isParent ? !isCollapsed : undefined}
    >
      <div
        onClick={handleSelectBlock}
        className={`flex items-center gap-2 p-1 rounded-md cursor-pointer transition-colors ${isSelected ? 'bg-blue-100 text-brand-blue font-semibold' : 'hover:bg-gray-100'}`}
        style={{ paddingLeft: `${level * 1.5 + 0.25}rem` }}
      >
        {isParent ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsCollapsed(!isCollapsed);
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
        <ul role="group" className="pl-4 border-l-2 border-gray-200 ml-4">
          {node.children.map(childNode => (
            <BlockTreeNode
              key={childNode.block.id}
              node={childNode}
              level={level + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

// --- Main Navigator Component ---
const BlockNavigator: React.FC = () => {
  const blocks = useEditorStore(state => state.present.blocks);
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredBlockTree = useMemo(() => {
    const fullTree = buildBlockTree(blocks);
    return filterTree(fullTree, searchTerm);
  }, [blocks, searchTerm]);

  return (
    <div className="p-2 h-full flex flex-col">
        <h2 className="text-lg font-semibold text-brand-dark mb-4 px-2">Navigator</h2>
        <div className="relative mb-4 px-2">
            <Icon icon={Search} size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
                type="text"
                placeholder="Filter blocks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 pl-10 border rounded-md bg-gray-50 focus:ring-brand-blue focus:border-brand-blue"
            />
        </div>
        <div className="flex-grow overflow-y-auto pr-2">
            {filteredBlockTree.length > 0 ? (
                <ul role="tree" className="space-y-1">
                {filteredBlockTree.map(node => (
                    <BlockTreeNode
                        key={node.block.id}
                        node={node}
                        level={0}
                    />
                ))}
                </ul>
            ) : (
                <p className="text-sm text-gray-500 text-center py-4 px-2">
                    {searchTerm ? `No blocks found for "${searchTerm}"` : "Page is empty."}
                </p>
            )}
        </div>
    </div>
  );
};

export default BlockNavigator;