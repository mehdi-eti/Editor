import React, { useState, useEffect } from "react";
import Toolbar from "./Toolbar";
import Canvas from "./Canvas";
import BlockLibrary from "../sidebar/BlockLibrary";
import useEditorStore from "../../store/editorStore";
import { PanelLeft, PanelRight, Undo, Redo, Copy, Trash2, LucideIcon, Save, PlusCircle, ListTree } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Toast from '../ui/Toast';
import FormattingToolbar from "./FormattingToolbar";
import { savePage } from "../../services/api";
import BlockNavigator from "../sidebar/BlockNavigator";
import RightSidebar from "../sidebar/RightSidebar";

const Editor: React.FC = () => {
  const [isBlockLibraryOpen, setIsBlockLibraryOpen] = useState(true);
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  
  const { selectedBlockId, blocks } = useEditorStore((s) => s.present);
  const past = useEditorStore((s) => s.past);
  const future = useEditorStore((s) => s.future);

  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const duplicateBlock = useEditorStore((s) => s.duplicateBlock);
  const removeBlock = useEditorStore((s) => s.removeBlock);
  const addBlock = useEditorStore((s) => s.addBlock);

  const [toastInfo, setToastInfo] = useState<{
    show: boolean;
    message: string;
    icon?: LucideIcon;
  }>({ show: false, message: "" });
  
  const [toolbarRect, setToolbarRect] = useState<DOMRect | null>(null);

  const showToast = (message: string, icon: LucideIcon) => {
    setToastInfo({ show: true, message, icon });
    setTimeout(() => {
        setToastInfo(ti => ({ ...ti, show: false }));
    }, 2000);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        const target = event.target as HTMLElement;
        const isTyping = ['INPUT', 'TEXTAREA'].includes(target.tagName) || target.isContentEditable;

        const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
        const metaKey = isMac ? event.metaKey : event.ctrlKey;

        // --- Global Shortcuts (Work everywhere) ---
        if (metaKey && event.key.toLowerCase() === 's') {
            event.preventDefault();
            savePage(blocks)
                .then(() => showToast("Page saved", Save))
                .catch(err => console.error("Save failed via shortcut:", err));
            return;
        }

        if (metaKey && event.altKey && event.key.toLowerCase() === 'n') {
            event.preventDefault();
            addBlock('core/paragraph', blocks.length);
            showToast("Paragraph block added", PlusCircle);
            return;
        }

        if (metaKey && event.key === '.') {
            event.preventDefault();
            // If either panel is open, close both. If both are closed, open both.
            const shouldOpen = !isBlockLibraryOpen && !isInspectorOpen;
            setIsBlockLibraryOpen(shouldOpen);
            setIsInspectorOpen(shouldOpen);
            showToast(shouldOpen ? "Sidebars opened" : "Sidebars hidden", PanelLeft);
            return;
        }

        if (metaKey && event.key.toLowerCase() === 'z' && !event.shiftKey) {
            event.preventDefault();
            if (past.length > 0) {
                undo();
                showToast("Undo", Undo);
            }
            return;
        }

        const isRedo = isMac 
            ? event.metaKey && event.shiftKey && event.key.toLowerCase() === 'z'
            : event.ctrlKey && event.key.toLowerCase() === 'y';
        
        if (isRedo) {
            event.preventDefault();
            if (future.length > 0) {
                redo();
                showToast("Redo", Redo);
            }
            return;
        }

        // --- Contextual Shortcuts (Don't work while typing) ---
        if (isTyping) {
            return;
        }
        
        if (!selectedBlockId) return;

        if (metaKey && event.key.toLowerCase() === 'd') {
            event.preventDefault();
            duplicateBlock(selectedBlockId);
            showToast("Block duplicated", Copy);
        }

        if (event.key === 'Delete' || event.key === 'Backspace') {
            event.preventDefault();
            removeBlock(selectedBlockId);
            showToast("Block removed", Trash2);
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
}, [selectedBlockId, undo, redo, duplicateBlock, removeBlock, past, future, addBlock, blocks, isBlockLibraryOpen, isInspectorOpen]);


   useEffect(() => {
        const handleSelection = () => {
            const selection = window.getSelection();
            if (!selection || selection.rangeCount === 0) {
                setToolbarRect(null);
                return;
            }

            const range = selection.getRangeAt(0);
            const selectedNode = range.commonAncestorContainer;
            
            // Find the closest contenteditable parent
            let editableParent: HTMLElement | null = null;
            if (selectedNode.nodeType === Node.ELEMENT_NODE) {
                editableParent = (selectedNode as HTMLElement).closest('[contenteditable="true"]');
            } else if (selectedNode.parentElement) {
                editableParent = selectedNode.parentElement.closest('[contenteditable="true"]');
            }

            // Only show toolbar if selection is not collapsed and is inside a contenteditable area
            if (!selection.isCollapsed && editableParent) {
                 const rect = range.getBoundingClientRect();
                 // Don't show for empty selections that still have a rect
                 if (rect.width > 0 || rect.height > 0) {
                     setToolbarRect(rect);
                 } else {
                     setToolbarRect(null);
                 }
            } else {
                setToolbarRect(null);
            }
        };

        document.addEventListener("selectionchange", handleSelection);
        document.addEventListener("scroll", handleSelection, true); // Use capture phase for scroll

        return () => {
            document.removeEventListener("selectionchange", handleSelection);
            document.removeEventListener("scroll", handleSelection, true);
        };
    }, []);

  return (
    <div className="flex flex-col h-screen">
      <Toolbar />
      <FormattingToolbar targetRect={toolbarRect} />
      <div className="flex flex-1 overflow-hidden">
        {/* Block Navigator */}
        <AnimatePresence>
          {isNavigatorOpen && (
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-72 bg-white border-r border-gray-200 shadow-sm overflow-y-auto"
            >
              <BlockNavigator />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Block Library */}
        <AnimatePresence>
          {isBlockLibraryOpen && (
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-72 bg-white border-r border-gray-200 shadow-sm overflow-y-auto"
            >
              <BlockLibrary />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Canvas */}
        <main className="flex-1 flex flex-col items-center overflow-y-auto bg-gray-50 p-4 sm:p-8">
          <div className="fixed top-18 left-4 z-10 flex flex-col gap-2">
            <button
              onClick={() => setIsNavigatorOpen(!isNavigatorOpen)}
              className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition"
              title="Block Navigator"
            >
              <ListTree size={20} />
            </button>
            <button
              onClick={() => setIsBlockLibraryOpen(!isBlockLibraryOpen)}
              className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition"
              title="Block Library"
            >
              <PanelLeft size={20} />
            </button>
          </div>
          <div className="fixed top-18 right-4 z-10">
            <button
              onClick={() => setIsInspectorOpen(!isInspectorOpen)}
              className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition"
              title="Inspector"
            >
              <PanelRight size={20} />
            </button>
          </div>
          <Canvas />
        </main>

        {/* Inspector Panel */}
        <AnimatePresence>
          {isInspectorOpen && (
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-80 bg-white border-l border-gray-200 shadow-sm"
            >
              <RightSidebar />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Toast {...toastInfo} />
    </div>
  );
};

export default Editor;
