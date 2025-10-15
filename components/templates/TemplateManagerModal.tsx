import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import useEditorStore from '../../store/editorStore';
import useTemplateStore from '../../store/templateStore';
import { prebuiltTemplates } from '../../data/prebuiltTemplates';
import { Block, Template } from '../../types';
import { Download, Upload, Trash2, PlusCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import TemplatePreview from './TemplatePreview';

interface TemplateManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TemplateManagerModal: React.FC<TemplateManagerModalProps> = ({ isOpen, onClose }) => {
  const currentBlocks = useEditorStore(state => state.present.blocks);
  const setBlocks = useEditorStore(state => state.setBlocks);
  const { templates, addTemplate, removeTemplate, importTemplates } = useTemplateStore();

  const handleSaveCurrentPage = () => {
    const templateName = prompt("Enter a name for your template:", "My Custom Template");
    if (templateName) {
      addTemplate(templateName, currentBlocks);
    }
  };

  const handleInsertTemplate = (templateBlocks: Block[]) => {
    if (confirm("This will add the template blocks to the end of your page. Continue?")) {
        const newBlocksWithUniqueIds = templateBlocks.map(block => ({
            ...block,
            id: uuidv4(),
        }));
        setBlocks([...currentBlocks, ...newBlocksWithUniqueIds]);
        onClose();
    }
  };

  const handleExportTemplate = (template: Template) => {
    const jsonString = JSON.stringify([template], null, 2); // Export as an array for consistency
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleImportTemplate = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const jsonContent = event.target?.result as string;
                const parsed = JSON.parse(jsonContent);
                // Expect an array of templates
                if (Array.isArray(parsed) && parsed.every(item => item.name && Array.isArray(item.blocks))) {
                    importTemplates(parsed);
                } else {
                    alert('Invalid template file. It should be a JSON array of templates.');
                }
            } catch (error) {
                alert('Error reading or parsing template file.');
                console.error("Template import error:", error);
            }
        };
        reader.readAsText(file);
    };
    input.click();
  };

  const renderTemplateGrid = (templateList: Template[], isPrebuilt = false) => (
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templateList.map(template => (
            <div key={template.id} className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col">
                <TemplatePreview blocks={template.blocks} />
                <div className="p-3 flex-grow flex flex-col">
                    <h4 className="font-semibold text-brand-dark mb-4 flex-grow">{template.name}</h4>
                    <div className="flex items-center gap-2">
                        <Button variant="primary" size="sm" onClick={() => handleInsertTemplate(template.blocks)} className="flex-1">
                            Insert
                        </Button>
                        {!isPrebuilt && (
                             <>
                             <Button variant="ghost" size="sm" onClick={() => handleExportTemplate(template)} title="Export Template">
                                <Download size={16} />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => removeTemplate(template.id)} title="Delete Template">
                                <Trash2 size={16} />
                            </Button>
                             </>
                        )}
                    </div>
                </div>
            </div>
        ))}
     </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Template Manager">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
            <h3 className="text-lg font-semibold text-brand-dark">Manage Templates</h3>
            <div className="flex gap-2">
                <Button onClick={handleSaveCurrentPage} size="md" variant="secondary">
                    <PlusCircle size={16} className="mr-2" />
                    Save Current Page
                </Button>
                <Button onClick={handleImportTemplate} size="md">
                     <Upload size={16} className="mr-2" />
                    Import Template
                </Button>
            </div>
        </div>

        <div>
            <h3 className="text-lg font-semibold text-brand-dark mb-3">My Templates</h3>
            {templates.length > 0 ? (
                renderTemplateGrid(templates)
            ) : (
                <p className="text-brand-gray text-center p-6 bg-gray-50 rounded-md">You haven't saved any templates yet. Click "Save Current Page" to create one.</p>
            )}
        </div>
        <div>
            <h3 className="text-lg font-semibold text-brand-dark mb-3">Pre-built Templates</h3>
            {renderTemplateGrid(prebuiltTemplates, true)}
        </div>
      </div>
    </Modal>
  );
};

export default TemplateManagerModal;