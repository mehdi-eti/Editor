/** @format */

import React from "react";
import { Reorder } from "framer-motion";

import { Block } from "@/types";
import BlockWrapper from "./BlockWrapper";
import useEditorStore from "@/store/editorStore";

const Canvas: React.FC = () => {
	const { blocks, blockSpacing, previewDevice } = useEditorStore((state) => state.present);
	const selectBlock = useEditorStore((state) => state.selectBlock);
	const setBlocks = useEditorStore((state) => state.setBlocks);

	const handleReorder = (newOrder: Block[]) => {
		setBlocks(newOrder);
	};

	const previewClasses: Record<string, string> = {
		desktop: "w-full",
		tablet: "max-w-[782px]",
		mobile: "max-w-[400px]",
	};

	return (
		<div className='w-full h-full transition-all duration-300 ease-in-out' onClick={(e) => e.target === e.currentTarget && selectBlock(null)}>
			<div
				className={`${previewClasses[previewDevice]} bg-white rounded-lg shadow-lg min-h-full transition-all duration-300 ease-in-out mx-auto`}>
				<div className='p-4 md:p-10' onClick={(e) => e.stopPropagation()}>
					<Reorder.Group axis='y' values={blocks} onReorder={handleReorder} className='flex flex-col' style={{ gap: `${blockSpacing}px` }}>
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
