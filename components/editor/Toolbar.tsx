
import React, { useState } from "react";
import useEditorStore from "../../store/editorStore";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import { Undo, Redo, Save, Code, Workflow, Check, Layers, StretchVertical, LayoutTemplate, SquareDashedTopSolid, Monitor, Tablet, Smartphone } from "lucide-react";
import Modal from "../ui/Modal";
import { savePage } from "../../services/api";
import { AnimatePresence, motion } from "framer-motion";
import { Block } from "../../types";
import { blockRegistry } from "../../blocks";
import TemplateManagerModal from "../templates/TemplateManagerModal";

// Validates that the imported data is a proper array of Block objects.
const isValidBlockArray = (data: any): data is Block[] => {
    if (!Array.isArray(data)) {
        return false;
    }
    return data.every(item =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.type === 'string' &&
        typeof item.attributes === 'object' &&
        item.attributes !== null
    );
};

const Toolbar: React.FC = () => {
  const past = useEditorStore((state) => state.past);
  const future = useEditorStore((state) => state.future);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const present = useEditorStore((state) => state.present);
  const setBlocks = useEditorStore((state) => state.setBlocks);
  const { blockSpacing, previewDevice } = useEditorStore((state) => state.present);
  const setBlockSpacing = useEditorStore((state) => state.setBlockSpacing);
  const setPreviewDevice = useEditorStore((state) => state.setPreviewDevice);

  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [jsonContent, setJsonContent] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
    "idle"
  );

  const handleSave = async () => {
    setSaveStatus("saving");
    try {
      await savePage(present.blocks);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (error) {
      console.error("Failed to save:", error);
      setSaveStatus("idle"); // Or 'error' state
    }
  };

  const handleOpenJsonModal = () => {
    setJsonContent(JSON.stringify(present.blocks, null, 2));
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

  const handleApplyOutlineStyle = () => {
    const newBlocks = present.blocks.map(block => {
        const blockConfig = blockRegistry[block.type];
        const hasOutlineStyle = blockConfig?.styles?.some(s => s.name === 'Outline');
        if (hasOutlineStyle) {
            return {
                ...block,
                attributes: {
                    ...block.attributes,
                    style: 'Outline',
                },
            };
        }
        return block;
    });
    setBlocks(newBlocks);
  };

  const SaveButtonContent = () => {
    switch (saveStatus) {
      case "saving":
        return (
          <>
            <Layers size={16} className="animate-spin mr-2" /> Saving...
          </>
        );
      case "saved":
        return (
          <>
            <Check size={16} className="mr-2" /> Saved
          </>
        );
      default:
        return (
          <>
            <Save size={16} className="mr-2" /> Save
          </>
        );
    }
  };

  return (
    <>
    <header className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between z-10 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 text-brand-dark">
          <Workflow size={24} className="text-brand-blue" />
          <span className="font-bold text-lg">Editor</span>
        </div>
        <div className="h-6 w-px bg-gray-200"></div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={undo}
            disabled={past.length === 0}
            aria-label="Undo"
          >
            <Icon icon={Undo} size={16} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={redo}
            disabled={future.length === 0}
            aria-label="Redo"
          >
            <Icon icon={Redo} size={16} />
          </Button>
        </div>
        <div className="h-6 w-px bg-gray-200"></div>
         <div className="flex items-center gap-2">
           <Icon icon={StretchVertical} size={16} className="text-brand-gray" />
            <label htmlFor="block-spacing" className="text-sm font-medium text-brand-dark">Spacing</label>
            <input
                id="block-spacing"
                type="range"
                min="0"
                max="48"
                value={blockSpacing}
                onChange={(e) => setBlockSpacing(parseInt(e.target.value, 10))}
                className="w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
            />
            <span className="text-sm text-brand-gray w-8 text-right font-mono">{blockSpacing}px</span>
          </div>
          <div className="h-6 w-px bg-gray-200"></div>
          <Button variant="ghost" size="sm" onClick={handleApplyOutlineStyle} title="Apply Outline Style to all applicable blocks">
              <Icon icon={SquareDashedTopSolid} size={16} />
          </Button>
      </div>
      
      <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1 bg-gray-100 p-1 rounded-full">
        <Button variant={previewDevice === 'desktop' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPreviewDevice('desktop')} title="Desktop Preview">
            <Icon icon={Monitor} size={16} />
        </Button>
        <Button variant={previewDevice === 'tablet' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPreviewDevice('tablet')} title="Tablet Preview">
            <Icon icon={Tablet} size={16} />
        </Button>
        <Button variant={previewDevice === 'mobile' ? 'secondary' : 'ghost'} size="sm" onClick={() => setPreviewDevice('mobile')} title="Mobile Preview">
            <Icon icon={Smartphone} size={16} />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={saveStatus}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="text-sm text-gray-500"
          >
            {saveStatus === "saved" ? "All changes saved" : ""}
          </motion.div>
        </AnimatePresence>

        <Button variant="ghost" size="md" onClick={() => setIsTemplateModalOpen(true)}>
            <Icon icon={LayoutTemplate} size={16} className="mr-2" />
            Templates
        </Button>
        <Button variant="ghost" size="md" onClick={handleOpenJsonModal}>
          <Icon icon={Code} size={16} className="mr-2" /> JSON
        </Button>
        <Button variant="secondary" size="md">
          Preview
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={handleSave}
          disabled={saveStatus === "saving"}
        >
          <SaveButtonContent />
        </Button>
      </div>
      <Modal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        title="Import/Export JSON"
      >
        <div>
          <h3 className="font-semibold mb-2">Export</h3>
          <p className="text-sm text-gray-500 mb-2">
            Copy the JSON below to back up your page structure.
          </p>
          <textarea
            readOnly
            value={jsonContent}
            className="w-full h-40 p-2 border rounded-md font-mono text-xs bg-gray-50"
          />
          <hr className="my-6" />
          <h3 className="font-semibold mb-2">Import</h3>
          <p className="text-sm text-gray-500 mb-2">
            Paste your page structure JSON here to import it.
          </p>
          <textarea
            value={jsonContent}
            onChange={(e) => setJsonContent(e.target.value)}
            className="w-full h-40 p-2 border rounded-md font-mono text-xs"
            placeholder="Paste JSON here..."
          />
          <div className="mt-4 flex justify-end">
            <Button onClick={handleImportJson}>Import</Button>
          </div>
        </div>
      </Modal>
    </header>
    <TemplateManagerModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
    />
    </>
  );
};

export default Toolbar;
