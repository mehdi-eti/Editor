
import React from "react";
import useEditorStore from "../../store/editorStore";
import { Block } from "../../types";
import BlockWrapper from "./BlockWrapper";
import { Reorder } from "framer-motion";

const Canvas: React.FC = () => {
  const { blocks, blockSpacing, previewDevice } = useEditorStore((state) => state.present);
  const selectBlock = useEditorStore((state) => state.selectBlock);
  const setBlocks = useEditorStore((state) => state.setBlocks);

  const handleReorder = (newOrder: Block[]) => {
    setBlocks(newOrder);
  };

  const previewClasses: Record<string, string> = {
    desktop: 'max-w-4xl',
    tablet: 'max-w-[782px]',
    mobile: 'max-w-[400px]',
  };

  return (
    <div
      className={`w-full transition-all duration-300 ease-in-out mx-auto`}
      onClick={(e) => {
        // Clicks on the canvas area itself will deselect the current block.
        if (e.target === e.currentTarget) {
             selectBlock(null);
        }
      }}
    >
      <div className={`${previewClasses[previewDevice]} mx-auto bg-white rounded-lg shadow-lg min-h-full transition-all duration-300 ease-in-out`}>
          <div 
             className="p-8 md:p-12"
             onClick={(e) => e.stopPropagation()} // Prevent clicks inside the content from deselecting
          >
              <Reorder.Group
                axis="y"
                values={blocks}
                onReorder={handleReorder}
                className="flex flex-col"
                style={{ gap: `${blockSpacing}px` }}
              >
                {blocks.map((block) => (
                  <Reorder.Item key={block.id} value={block}>
                    <BlockWrapper block={block} />
                  </Reorder.Item>
                ))}
              </Reorder.Group>
          </div>
      </div>
    </div>
  );
};

export default Canvas;
