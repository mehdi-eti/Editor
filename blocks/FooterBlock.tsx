/** @format */

import React from "react";
import { v4 as uuidv4 } from "uuid";
import { Block, BlockEditProps, BlockSettingsProps } from "../types";
import BlockWrapper from "../components/editor/BlockWrapper";
import { blockRegistry } from "./index";
import {
	PlusCircle,
	Columns,
	Palette,
	StretchHorizontal,
	CornerDownLeft,
	Pilcrow,
	Code,
	ArrowUp,
	Minimize,
	AlignCenter,
	AlignLeft,
	AlignRight,
	Maximize,
	StretchVertical,
	Frame,
} from "lucide-react";
import Icon from "../components/ui/Icon";
import ToggleControl from "@/components/ui/ToggleControl";

const MAX_COLUMNS = 4;

// --- Edit Component ---
export const FooterBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
	const {
		innerBlocks = [],
		columns = 3,
		backgroundColor = "#1E293B",
		textColor = "#F1F5F9",
		padding = 32,
		gap = 16,
		anchor,
		className,
	} = block.attributes;

	const updateInnerBlocks = (newInnerBlocks: Block[][]) => {
		onChange({ innerBlocks: newInnerBlocks });
	};

	const handleAddInnerBlock = (columnIndex: number, blockType: string) => {
		const newBlock = { id: uuidv4(), type: blockType, attributes: blockRegistry[blockType].defaultAttributes };
		const newInnerBlocks = innerBlocks.map((col: Block[], i: number) => (i === columnIndex ? [...col, newBlock] : col));
		updateInnerBlocks(newInnerBlocks);
	};

	const handleRemoveInnerBlock = (columnIndex: number, blockId: string) => {
		const newInnerBlocks = [...innerBlocks];
		newInnerBlocks[columnIndex] = newInnerBlocks[columnIndex].filter((b) => b.id !== blockId);
		updateInnerBlocks(newInnerBlocks);
	};

	const handleDuplicateInnerBlock = (columnIndex: number, blockId: string) => {
		const newInnerBlocks = [...innerBlocks];
		const column = newInnerBlocks[columnIndex];
		const blockIndex = column.findIndex((b) => b.id === blockId);
		if (blockIndex !== -1) {
			column.splice(blockIndex + 1, 0, { ...column[blockIndex], id: uuidv4() });
		}
		updateInnerBlocks(newInnerBlocks);
	};

	const footerStyle: React.CSSProperties = {
		backgroundColor,
		color: textColor,
		padding: `${padding}px`,
		gap: `${gap}px`,
	};

	const footerClasses = `wp-block-custom-footer w-full grid md:grid-cols-${columns} ${className || ""}`.trim();

	return (
		<footer id={anchor || undefined} className={footerClasses} style={footerStyle}>
			{innerBlocks.map((columnBlocks: Block[], columnIndex: number) => (
				<div key={columnIndex} className='space-y-4'>
					{(columnBlocks || []).map((innerBlock) => (
						<BlockWrapper
							key={innerBlock.id}
							block={innerBlock}
							onRemove={() => handleRemoveInnerBlock(columnIndex, innerBlock.id)}
							onDuplicate={() => handleDuplicateInnerBlock(columnIndex, innerBlock.id)}
						/>
					))}
					<button
						onClick={() => handleAddInnerBlock(columnIndex, "core/paragraph")}
						className='w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed border-white/20 rounded-md text-sm text-white/50 hover:bg-white/10 hover:border-white/40 transition'>
						<PlusCircle size={16} /> Add Block
					</button>
				</div>
			))}
		</footer>
	);
};

// --- Settings Component ---
export const FooterSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
	const { containerWidth, backgroundColor, textColor, paddingY, borderTop, alignment, showScrollTop, anchor, className } = block.attributes;

	return (
		<div className='space-y-4'>
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Layout</h3>
			<div>
				<label className='block text-sm font-medium text-gray-700 mb-1'>Container Width</label>
				<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
					<button
						onClick={() => onChange({ containerWidth: "boxed" })}
						className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
							containerWidth === "boxed" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Minimize size={16} /> Boxed
					</button>
					<button
						onClick={() => onChange({ containerWidth: "full" })}
						className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
							containerWidth === "full" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Maximize size={16} /> Full
					</button>
				</div>
			</div>

			<div>
				<label className='block text-sm font-medium text-gray-700 mb-1'>Content Alignment</label>
				<div className='flex items-center gap-2'>
					{[
						{ icon: AlignLeft, value: "left" },
						{ icon: AlignCenter, value: "center" },
						{ icon: AlignRight, value: "right" },
					].map(({ icon: IconComponent, value }) => (
						<button
							key={value}
							onClick={() => onChange({ alignment: value })}
							className={`p-2 rounded-md transition-colors flex-1 flex justify-center ${
								alignment === value ? "bg-blue-100 text-blue-600" : "hover:bg-gray-100"
							}`}>
							<IconComponent size={18} />
						</button>
					))}
				</div>
			</div>

			<hr />
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Design</h3>
			<div className='grid grid-cols-2 gap-4'>
				<div>
					<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={Palette} size={16} /> Background
					</label>
					<input
						type='color'
						value={backgroundColor}
						onChange={(e) => onChange({ backgroundColor: e.target.value })}
						className='w-full h-10 p-1 border rounded-md'
					/>
				</div>
				<div>
					<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={Palette} size={16} /> Text Color
					</label>
					<input
						type='color'
						value={textColor}
						onChange={(e) => onChange({ textColor: e.target.value })}
						className='w-full h-10 p-1 border rounded-md'
					/>
				</div>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={StretchVertical} size={16} /> Vertical Padding
				</label>
				<select value={paddingY} onChange={(e) => onChange({ paddingY: e.target.value })} className='w-full p-2 border rounded-md bg-white'>
					<option value='small'>Small</option>
					<option value='medium'>Medium</option>
					<option value='large'>Large</option>
				</select>
			</div>
			<ToggleControl id='border-top' label='Show Top Border' checked={borderTop} onChange={(c) => onChange({ borderTop: c })} icon={Frame} />

			<hr />
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Functionality</h3>
			<ToggleControl
				id='show-scroll-top'
				label="Show 'Scroll to Top' Button"
				checked={showScrollTop}
				onChange={(c) => onChange({ showScrollTop: c })}
				icon={ArrowUp}
			/>

			<hr />
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Advanced</h3>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Pilcrow} size={16} /> HTML Anchor
				</label>
				<input
					type='text'
					value={anchor || ""}
					onChange={(e) => onChange({ anchor: e.target.value })}
					className='w-full p-2 border rounded-md'
					placeholder='e.g., site-footer'
				/>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Code} size={16} /> Additional CSS Class(es)
				</label>
				<input
					type='text'
					value={className || ""}
					onChange={(e) => onChange({ className: e.target.value })}
					className='w-full p-2 border rounded-md'
					placeholder='my-custom-class'
				/>
			</div>
		</div>
	);
};
