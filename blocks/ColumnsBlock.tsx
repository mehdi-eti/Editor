/** @format */

import React, { useRef, useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { BlockEditProps, Block, BlockSettingsProps } from "../types";
import BlockWrapper from "../components/editor/BlockWrapper";
import { blockRegistry } from "./index";
// Fix: Added framer-motion import for AnimatePresence and motion components to enable animations.
import { AnimatePresence, motion } from "framer-motion";
import {
	AlignStartVertical,
	AlignCenterVertical,
	AlignEndVertical,
	PlusCircle,
	Layout,
	StretchHorizontal,
	Smartphone,
	Frame,
	Palette,
	CornerDownLeft,
	MoveVertical,
	Pilcrow,
	Code,
	CaseSensitive,
	Image as ImageIcon,
	Monitor,
	Tablet,
} from "lucide-react";
import Icon from "../components/ui/Icon";
import FontSizeControl from "../components/sidebar/FontSizeControl";
import useEditorStore from "../store/editorStore";

type Breakpoint = "lg" | "md" | "sm";

const getWidthsForLayout = (layout: string, numColumns: number): number[] => {
	if (layout && layout.includes("/")) {
		const parts = layout.split("/");
		if (parts.length === numColumns) {
			return parts.map((p) => parseFloat(p));
		}
	}
	// Fallback to equal widths
	const equalWidth = 100 / numColumns;
	return Array(numColumns).fill(equalWidth);
};

const layoutToGridTemplateColumns = (layout: string, numColumns: number): string => {
	const widths = getWidthsForLayout(layout, numColumns);
	return widths.map((w) => `${w.toFixed(2)}%`).join(" ");
};

const MIN_COLUMN_WIDTH_PERCENT = 10;
const MAX_COLUMNS = 6;

const LAYOUT_PRESETS: Record<number, { layout: string; label: string }[]> = {
	2: [
		{ layout: "50/50", label: "50 / 50" },
		{ layout: "33.33/66.67", label: "33 / 67" },
		{ layout: "66.67/33.33", label: "67 / 33" },
	],
	3: [
		{ layout: "33.33/33.33/33.33", label: "33 / 33 / 33" },
		{ layout: "50/25/25", label: "50 / 25 / 25" },
		{ layout: "25/50/25", label: "25 / 50 / 25" },
	],
	4: [{ layout: "25/25/25/25", label: "25 / 25 / 25 / 25" }],
};

export const ColumnsBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
	const {
		innerBlocks = [],
		layouts = { lg: "50/50", md: "50/50", sm: "100" },
		verticalAlignments = { lg: "top", md: "top", sm: "top" },
		gaps = { lg: 16, md: 12, sm: 8 },
		backgroundType,
		backgroundColor,
		gradient,
		backgroundImageUrl,
		padding,
		margin,
		borderColor,
		borderWidth,
		borderRadius,
		textColor,
		fontSize,
		anchor,
		className,
	} = block.attributes;

	const previewDevice = useEditorStore((s) => s.present.previewDevice);
	const containerRef = useRef<HTMLDivElement>(null);
	const [liveWidths, setLiveWidths] = useState<number[] | null>(null);
	const [inserterOpenForColumn, setInserterOpenForColumn] = useState<number | null>(null);
	const inserterRef = useRef<HTMLDivElement>(null);

	const columns = innerBlocks.length;
	const currentBreakpoint: Breakpoint = previewDevice === "desktop" ? "lg" : previewDevice === "tablet" ? "md" : "sm";
	const currentLayout = layouts[currentBreakpoint];
	const currentGap = gaps[currentBreakpoint];
	const currentVerticalAlignment = verticalAlignments[currentBreakpoint];

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (inserterRef.current && !inserterRef.current.contains(event.target as Node)) {
				setInserterOpenForColumn(null);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const handleDragStart = (e: React.PointerEvent, dragIndex: number) => {
		e.preventDefault();
		const startX = e.clientX;
		const containerWidth = containerRef.current?.offsetWidth;
		if (!containerWidth) return;

		const initialWidths = getWidthsForLayout(currentLayout, columns);

		const handleDragMove = (moveEvent: PointerEvent) => {
			const deltaX = moveEvent.clientX - startX;
			const deltaPercent = (deltaX / containerWidth) * 100;
			const originalSum = initialWidths[dragIndex] + initialWidths[dragIndex + 1];

			let newLeftWidth = initialWidths[dragIndex] + deltaPercent;
			newLeftWidth = Math.max(MIN_COLUMN_WIDTH_PERCENT, newLeftWidth);
			newLeftWidth = Math.min(originalSum - MIN_COLUMN_WIDTH_PERCENT, newLeftWidth);

			const newRightWidth = originalSum - newLeftWidth;
			const nextWidths = [...initialWidths];
			nextWidths[dragIndex] = newLeftWidth;
			nextWidths[dragIndex + 1] = newRightWidth;
			setLiveWidths(nextWidths);
		};

		const handleDragEnd = () => {
			document.removeEventListener("pointermove", handleDragMove);
			document.removeEventListener("pointerup", handleDragEnd);
			setLiveWidths((currentLiveWidths) => {
				if (currentLiveWidths) {
					const newLayout = currentLiveWidths.map((w) => w.toFixed(2)).join("/");
					onChange({ layouts: { ...layouts, [currentBreakpoint]: newLayout } });
				}
				return null;
			});
		};

		document.addEventListener("pointermove", handleDragMove);
		document.addEventListener("pointerup", handleDragEnd, { once: true });
	};

	const handleAddColumn = () => {
		const newCount = columns + 1;
		if (newCount > MAX_COLUMNS) return;
		const newInnerBlocks = [...innerBlocks, []];

		const newLayouts = { ...layouts };
		const newGaps = { ...gaps };
		const newVerticalAlignments = { ...verticalAlignments };

		["lg", "md", "sm"].forEach((bp) => {
			const key = bp as Breakpoint;
			newLayouts[key] =
				LAYOUT_PRESETS[newCount]?.[0]?.layout ||
				Array(newCount)
					.fill(100 / newCount)
					.join("/");
		});

		onChange({ columns: newCount, innerBlocks: newInnerBlocks, layouts: newLayouts });
	};

	const handleAddInnerBlock = (columnIndex: number, blockType: string) => {
		const newBlock = { id: uuidv4(), type: blockType, attributes: blockRegistry[blockType].defaultAttributes };
		const newInnerBlocks = innerBlocks.map((col: Block[], i: number) => (i === columnIndex ? [...col, newBlock] : col));
		onChange({ innerBlocks: newInnerBlocks });
	};

	const handleRemoveInnerBlock = (columnIndex: number, blockId: string) => {
		const newInnerBlocks = [...innerBlocks];
		newInnerBlocks[columnIndex] = newInnerBlocks[columnIndex].filter((b) => b.id !== blockId);
		onChange({ innerBlocks: newInnerBlocks });
	};

	const handleDuplicateInnerBlock = (columnIndex: number, blockId: string) => {
		const newInnerBlocks = [...innerBlocks];
		const column = newInnerBlocks[columnIndex];
		const blockIndex = column.findIndex((b) => b.id === blockId);
		if (blockIndex !== -1) {
			const newBlock = { ...column[blockIndex], id: uuidv4() };
			column.splice(blockIndex + 1, 0, newBlock);
		}
		onChange({ innerBlocks: newInnerBlocks });
	};

	const responsiveStyles = `
      @media (max-width: 781px) {
        #${block.id} {
          grid-template-columns: ${layoutToGridTemplateColumns(layouts.sm, columns)};
          gap: ${gaps.sm}px;
          align-items: ${verticalAlignments.sm};
        }
      }
      @media (min-width: 782px) {
        #${block.id} {
          grid-template-columns: ${layoutToGridTemplateColumns(layouts.md, columns)};
          gap: ${gaps.md}px;
          align-items: ${verticalAlignments.md};
        }
      }
      @media (min-width: 1024px) {
        #${block.id} {
          grid-template-columns: ${layoutToGridTemplateColumns(layouts.lg, columns)};
          gap: ${gaps.lg}px;
          align-items: ${verticalAlignments.lg};
        }
      }
    `;

	const containerStyle: React.CSSProperties = {
		padding: `${padding}px`,
		margin: `${margin}px`,
		borderColor,
		borderWidth: `${borderWidth}px`,
		borderStyle: borderWidth > 0 ? "solid" : "none",
		borderRadius: `${borderRadius}px`,
		color: textColor || undefined,
	};

	if (backgroundType === "image" && backgroundImageUrl) {
		containerStyle.backgroundImage = `url('${backgroundImageUrl}')`;
		containerStyle.backgroundSize = "cover";
		containerStyle.backgroundPosition = "center";
	} else if (backgroundType === "gradient" && gradient) {
		containerStyle.backgroundImage = gradient;
	} else {
		containerStyle.backgroundColor = backgroundColor;
	}

	const currentWidths = liveWidths
		? liveWidths.map((w) => `${w.toFixed(2)}%`)
		: getWidthsForLayout(currentLayout, columns).map((w) => `${w.toFixed(2)}%`);

	return (
		<>
			<style>{responsiveStyles}</style>
			<div id={anchor || undefined} className={`group ${className || ""}`} style={containerStyle}>
				<div ref={containerRef} id={block.id} className='grid w-full'>
					{innerBlocks.map((columnBlocks: Block[], columnIndex: number) => (
						<React.Fragment key={columnIndex}>
							<div className='flex-grow min-w-0' style={{ width: liveWidths ? currentWidths[columnIndex] : "auto" }}>
								<div
									className={`w-full h-full bg-gray-50/50 border-2 border-dashed rounded-lg p-4 space-y-2 ${
										columnBlocks.length > 0 ? "border-transparent hover:border-gray-200" : "border-gray-300"
									}`}>
									{columnBlocks.length === 0 && (
										<div className='text-center text-gray-400 text-sm py-4'>Click to add blocks</div>
									)}
									{columnBlocks.map((innerBlock) => (
										<BlockWrapper
											key={innerBlock.id}
											block={innerBlock}
											onRemove={() => handleRemoveInnerBlock(columnIndex, innerBlock.id)}
											onDuplicate={() => handleDuplicateInnerBlock(columnIndex, innerBlock.id)}
										/>
									))}
									<div className='relative' ref={inserterRef}>
										<button
											onClick={() => setInserterOpenForColumn(inserterOpenForColumn === columnIndex ? null : columnIndex)}
											className='w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed rounded-md text-sm text-gray-500 hover:bg-gray-100 hover:border-gray-400 transition'
											aria-label={`Add block to column ${columnIndex + 1}`}>
											<PlusCircle size={16} /> Add Block
										</button>
										<AnimatePresence>
											{inserterOpenForColumn === columnIndex && (
												<motion.div
													initial={{ opacity: 0, y: 10 }}
													animate={{ opacity: 1, y: 0 }}
													exit={{ opacity: 0, y: 10 }}
													className='absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-white rounded-md shadow-lg border p-2'>
													<div className='max-h-60 overflow-y-auto'>
														{Object.values(blockRegistry).map((blockConfig) => (
															<button
																key={blockConfig.type}
																onClick={() => {
																	handleAddInnerBlock(columnIndex, blockConfig.type);
																	setInserterOpenForColumn(null);
																}}
																className='flex items-center gap-3 w-full p-2 text-left hover:bg-gray-100 rounded-md transition-colors'>
																<Icon icon={blockConfig.icon} size={18} className='text-brand-gray' />
																<span className='text-sm font-medium text-brand-dark'>
																	{blockConfig.name}
																</span>
															</button>
														))}
													</div>
												</motion.div>
											)}
										</AnimatePresence>
									</div>
								</div>
							</div>
							{columnIndex < innerBlocks.length - 1 && (
								<div
									onPointerDown={(e) => handleDragStart(e, columnIndex)}
									className='w-1.5 -ml-0.5 -mr-0.5 flex items-center justify-center cursor-col-resize opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10'>
									<div className='w-full h-8 bg-brand-blue rounded-full' />
								</div>
							)}
						</React.Fragment>
					))}
				</div>
				{columns < MAX_COLUMNS && (
					<div className='flex items-center justify-center p-4'>
						<button
							onClick={handleAddColumn}
							className='p-2 bg-white rounded-full shadow-md border border-gray-200 text-brand-gray hover:text-brand-blue hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 active:bg-gray-100 transition-all'
							title='Add column'
							aria-label='Add a new column'>
							<PlusCircle size={24} />
						</button>
					</div>
				)}
			</div>
		</>
	);
};

export const ColumnsSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
	// Fix: Safely destructure innerBlocks with a default value to prevent crashes.
	const {
		columns,
		innerBlocks = [],
		layouts = { lg: "50/50", md: "50/50", sm: "100" },
		verticalAlignments = { lg: "top", md: "top", sm: "top" },
		gaps = { lg: 16, md: 12, sm: 8 },
		backgroundType,
		backgroundColor,
		gradient,
		backgroundImageUrl,
		padding,
		margin,
		borderColor,
		borderWidth,
		borderRadius,
		textColor,
		fontSize,
		anchor,
		className,
	} = block.attributes;

	const [activeBreakpoint, setActiveBreakpoint] = useState<Breakpoint>("lg");

	const handleColumnCountChange = (newCount: number) => {
		// Use the safely-destructured innerBlocks variable.
		const currentCount = innerBlocks.length;
		let newInnerBlocks = [...innerBlocks];

		if (newCount > currentCount) {
			for (let i = currentCount; i < newCount; i++) {
				newInnerBlocks.push([]);
			}
		} else if (newCount < currentCount) {
			const removedBlocks = newInnerBlocks.slice(newCount).flat();
			newInnerBlocks = newInnerBlocks.slice(0, newCount);
			if (newInnerBlocks.length > 0 && removedBlocks.length > 0) {
				newInnerBlocks[newInnerBlocks.length - 1].push(...removedBlocks);
			}
		}

		const newLayouts = { ...layouts };
		["lg", "md", "sm"].forEach((bp) => {
			const key = bp as Breakpoint;
			newLayouts[key] =
				LAYOUT_PRESETS[newCount]?.[0]?.layout ||
				Array(newCount)
					.fill(100 / newCount)
					.join("/");
		});

		onChange({ columns: newCount, innerBlocks: newInnerBlocks, layouts: newLayouts });
	};

	const handleAttributeChange = (key: "layouts" | "verticalAlignments" | "gaps", value: any) => {
		const attributeGroup = block.attributes[key] || {};
		onChange({ [key]: { ...attributeGroup, [activeBreakpoint]: value } });
	};

	const currentLayout = layouts[activeBreakpoint];
	const currentVerticalAlignment = verticalAlignments[activeBreakpoint];
	const currentGap = gaps[activeBreakpoint];
	const availableLayouts = LAYOUT_PRESETS[columns] || [];
	const currentWidths = getWidthsForLayout(currentLayout, columns);

	return (
		<div className='space-y-4'>
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Layout</h3>
			<div>
				<label htmlFor='column-count' className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Layout} size={16} /> Columns
				</label>
				<input
					id='column-count'
					type='range'
					min='1'
					max={MAX_COLUMNS}
					value={columns}
					onChange={(e) => handleColumnCountChange(parseInt(e.target.value, 10))}
					className='w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue'
				/>
				<div className='text-center text-sm text-gray-500'>{columns}</div>
			</div>

			<div className='p-2 border rounded-md space-y-3'>
				<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
					<button
						onClick={() => setActiveBreakpoint("lg")}
						className={`flex-1 p-1.5 rounded text-xs flex items-center justify-center gap-1.5 ${
							activeBreakpoint === "lg" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Monitor size={14} /> Desktop
					</button>
					<button
						onClick={() => setActiveBreakpoint("md")}
						className={`flex-1 p-1.5 rounded text-xs flex items-center justify-center gap-1.5 ${
							activeBreakpoint === "md" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Tablet size={14} /> Tablet
					</button>
					<button
						onClick={() => setActiveBreakpoint("sm")}
						className={`flex-1 p-1.5 rounded text-xs flex items-center justify-center gap-1.5 ${
							activeBreakpoint === "sm" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Smartphone size={14} /> Mobile
					</button>
				</div>

				{availableLayouts.length > 0 && activeBreakpoint !== "sm" && (
					<div>
						<label className='block text-xs font-medium text-gray-700 mb-1'>Presets</label>
						<div className='grid grid-cols-3 gap-1'>
							{availableLayouts.map((preset) => (
								<button
									key={preset.layout}
									onClick={() => handleAttributeChange("layouts", preset.layout)}
									className={`p-1.5 rounded text-[11px] text-center border ${
										currentLayout === preset.layout
											? "bg-blue-100 text-blue-600 border-blue-300 font-semibold"
											: "bg-white hover:bg-gray-100"
									}`}>
									{preset.label}
								</button>
							))}
						</div>
					</div>
				)}

				<div>
					<label className='block text-xs font-medium text-gray-700 mb-1'>Column Widths</label>
					<div className='flex items-center gap-2'>
						{currentWidths.map((width, index) => (
							<div key={index} className='relative flex-1'>
								<input type='number' value={width.toFixed(0)} className='w-full p-2 border rounded-md text-center' readOnly />
								<span className='absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none'>%</span>
							</div>
						))}
					</div>
				</div>

				<div>
					<label className='block text-xs font-medium text-gray-700 mb-1'>Vertical Alignment</label>
					<div className='flex items-center gap-2'>
						{[
							{ icon: AlignStartVertical, value: "start" },
							{ icon: AlignCenterVertical, value: "center" },
							{ icon: AlignEndVertical, value: "end" },
						].map(({ icon: IconComponent, value }) => (
							<button
								key={value}
								title={`Align ${value}`}
								onClick={() => handleAttributeChange("verticalAlignments", value)}
								className={`p-2 rounded-md transition-colors flex-1 justify-center flex ${
									currentVerticalAlignment === value ? "bg-blue-100 text-blue-600" : "hover:bg-gray-100"
								}`}>
								<IconComponent size={18} />
							</button>
						))}
					</div>
				</div>
				<div>
					<label htmlFor='column-gap' className='flex items-center gap-2 text-xs font-medium text-gray-700 mb-1'>
						<Icon icon={StretchHorizontal} size={14} /> Gap
					</label>
					<input
						id='column-gap'
						type='range'
						min='0'
						max='64'
						value={currentGap}
						onChange={(e) => handleAttributeChange("gaps", parseInt(e.target.value, 10))}
						className='w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue'
					/>
					<div className='text-center text-xs text-gray-500'>{currentGap}px</div>
				</div>
			</div>

			<hr />
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Design</h3>
			{/* Other design settings remain unchanged */}
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Pilcrow} size={16} /> HTML Anchor
				</label>
				<input
					type='text'
					value={anchor || ""}
					onChange={(e) => onChange({ anchor: e.target.value })}
					className='w-full p-2 border rounded-md'
					placeholder='e.g., my-columns'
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
