/** @format */

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Undo, Redo, Save, Code, Workflow, Check, Layers, StretchHorizontal, LayoutTemplate, Monitor, Tablet, Smartphone } from "lucide-react";

import Icon from "../ui/Icon";
import Modal from "../ui/Modal";
import { Block } from "@/types";
import Button from "../ui/Button";
import { savePage } from "@/services/api";
import useEditorStore from "@/store/editorStore";
import TemplateManagerModal from "../templates/TemplateManagerModal";
import TemplatePreview from "../templates/TemplatePreview";

// Validates that the imported data is a proper array of Block objects.
const isValidBlockArray = (data: any): data is Block[] => {
	if (!Array.isArray(data)) {
		return false;
	}
	return data.every(
		(item) =>
			typeof item === "object" &&
			item !== null &&
			typeof item.id === "string" &&
			typeof item.type === "string" &&
			typeof item.attributes === "object" &&
			item.attributes !== null
	);
};

const Toolbar: React.FC = () => {
	const { blocks, blockSpacing, previewDevice } = useEditorStore((state) => state.present);
	const past = useEditorStore((state) => state.past);
	const future = useEditorStore((state) => state.future);
	const undo = useEditorStore((state) => state.undo);
	const redo = useEditorStore((state) => state.redo);
	const setBlocks = useEditorStore((state) => state.setBlocks);
	const setBlockSpacing = useEditorStore((state) => state.setBlockSpacing);
	const setPreviewDevice = useEditorStore((state) => state.setPreviewDevice);

	const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
	const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
	const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
	const [jsonContent, setJsonContent] = useState("");
	const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

	const handleSave = async () => {
		setSaveStatus("saving");
		try {
			await savePage(blocks);
			setSaveStatus("saved");
			setTimeout(() => setSaveStatus("idle"), 2000);
		} catch (error) {
			console.error("Failed to save:", error);
			setSaveStatus("idle"); // Or 'error' state
		}
	};

	const handleOpenJsonModal = () => {
		setJsonContent(JSON.stringify(blocks, null, 2));
		setIsJsonModalOpen(true);
	};

	const handleImportJson = () => {
		try {
			const parsedBlocks = JSON.parse(jsonContent);
			if (isValidBlockArray(parsedBlocks)) {
				setBlocks(parsedBlocks);
				setIsJsonModalOpen(false);
			} else {
				alert("Invalid JSON format for blocks.");
			}
		} catch (error) {
			alert("Error parsing JSON.");
		}
	};

	const SaveButtonContent = () => {
		switch (saveStatus) {
			case "saving":
				return (
					<>
						<Layers size={16} className='animate-spin mr-2' /> Saving...
					</>
				);
			case "saved":
				return (
					<>
						<Check size={16} className='mr-2' /> Saved
					</>
				);
			default:
				return (
					<>
						<Save size={16} className='mr-2' /> Save
					</>
				);
		}
	};

	return (
		<>
			<header className='sticky bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between z-10 shadow-sm'>
				<div className='flex items-center gap-4'>
					<div className='flex items-center gap-1 text-brand-dark'>
						<Workflow size={24} className='text-brand-blue' />
						<span className='font-bold text-lg'>Editor</span>
					</div>
					<div className='h-6 w-px bg-gray-200'></div>
					<div className='flex items-center gap-1'>
						<Button variant='ghost' size='sm' onClick={undo} disabled={past.length === 0} aria-label='Undo'>
							<Icon icon={Undo} size={16} />
						</Button>
						<Button variant='ghost' size='sm' onClick={redo} disabled={future.length === 0} aria-label='Redo'>
							<Icon icon={Redo} size={16} />
						</Button>
					</div>
					<div className='h-6 w-px bg-gray-200'></div>
					<div className='flex items-center gap-2'>
						<Icon icon={StretchHorizontal} size={16} className='text-brand-gray' />
						<label htmlFor='block-spacing' className='text-sm font-medium text-brand-dark'>
							Spacing
						</label>
						<input
							id='block-spacing'
							type='range'
							min='0'
							max='48'
							value={blockSpacing}
							onChange={(e) => setBlockSpacing(parseInt(e.target.value, 10))}
							className='w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue'
						/>
						<span className='text-sm text-brand-gray w-8 text-right font-mono'>{blockSpacing}px</span>
					</div>
				</div>

				<div className='absolute left-1/2 -translate-x-1/2 flex items-center gap-1 bg-gray-100 p-1 rounded-xl'>
					<Button
						variant={previewDevice === "desktop" ? "secondary" : "ghost"}
						size='sm'
						onClick={() => setPreviewDevice("desktop")}
						title='Desktop Preview'>
						<Icon icon={Monitor} size={16} />
					</Button>
					<Button
						variant={previewDevice === "tablet" ? "secondary" : "ghost"}
						size='sm'
						onClick={() => setPreviewDevice("tablet")}
						title='Tablet Preview'>
						<Icon icon={Tablet} size={16} />
					</Button>
					<Button
						variant={previewDevice === "mobile" ? "secondary" : "ghost"}
						size='sm'
						onClick={() => setPreviewDevice("mobile")}
						title='Mobile Preview'>
						<Icon icon={Smartphone} size={16} />
					</Button>
				</div>

				<div className='flex items-center gap-2'>
					<AnimatePresence mode='wait'>
						<motion.div
							key={saveStatus}
							initial={{ opacity: 0, y: -10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: 10 }}
							className='text-sm text-gray-500'>
							{saveStatus === "saved" ? "All changes saved" : ""}
						</motion.div>
					</AnimatePresence>

					<Button variant='ghost' size='md' onClick={() => setIsTemplateModalOpen(true)}>
						<Icon icon={LayoutTemplate} size={16} className='mr-2' />
						Templates
					</Button>
					<Button variant='ghost' size='md' onClick={handleOpenJsonModal}>
						<Icon icon={Code} size={16} className='mr-2' /> JSON
					</Button>
					<Button variant='secondary' size='md' onClick={() => setIsPreviewModalOpen(true)}>
						Preview
					</Button>
					<Button variant='primary' size='md' onClick={handleSave} disabled={saveStatus === "saving"}>
						<SaveButtonContent />
					</Button>
				</div>
				<Modal isOpen={isJsonModalOpen} onClose={() => setIsJsonModalOpen(false)} title='Import/Export JSON'>
					<div className='z-50'>
						<h3 className='font-semibold mb-2'>Export</h3>
						<p className='text-sm text-gray-500 mb-2'>Copy the JSON below to back up your page structure.</p>
						<textarea readOnly value={jsonContent} className='w-full h-40 p-2 border rounded-md font-mono text-xs bg-gray-50' />
						<hr className='my-6' />
						<h3 className='font-semibold mb-2'>Import</h3>
						<p className='text-sm text-gray-500 mb-2'>Paste your page structure JSON here to import it.</p>
						<textarea
							value={jsonContent}
							onChange={(e) => setJsonContent(e.target.value)}
							className='w-full h-40 p-2 border rounded-md font-mono text-xs'
							placeholder='Paste JSON here...'
						/>
						<div className='mt-4 flex justify-end'>
							<Button onClick={handleImportJson}>Import</Button>
						</div>
					</div>
				</Modal>
				<Modal isOpen={isPreviewModalOpen} onClose={() => setIsPreviewModalOpen(false)} title='Site Preview'>
					<TemplatePreview blocks={blocks} />
				</Modal>
			</header>
			<TemplateManagerModal isOpen={isTemplateModalOpen} onClose={() => setIsTemplateModalOpen(false)} />
		</>
	);
};

export default Toolbar;
