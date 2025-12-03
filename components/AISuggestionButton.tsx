import React, { useState } from 'react';
import { Sparkles, Loader2, X, Check } from 'lucide-react';
import { generateSuggestion } from '../services/geminiService';
import { ProjectData } from '../types';

interface AISuggestionButtonProps {
  field: string;
  fieldName: string; // Display name
  projectData: ProjectData;
  onApply: (text: string) => void;
  textSizeClass: string;
}

const AISuggestionButton: React.FC<AISuggestionButtonProps> = ({ 
  field, 
  fieldName, 
  projectData, 
  onApply,
  textSizeClass
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [instruction, setInstruction] = useState('');

  const handleGenerate = async () => {
    if (!projectData.title && field !== 'summary') {
      setSuggestion("Por favor, preencha o Título do projeto nos Dados Básicos primeiro para obter melhores sugestões.");
      return;
    }

    setLoading(true);
    setSuggestion('');
    try {
      const result = await generateSuggestion(field, projectData, instruction);
      setSuggestion(result);
    } catch (e) {
      setSuggestion("Erro ao gerar sugestão.");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    onApply(suggestion);
    setIsOpen(false);
    setSuggestion('');
    setInstruction('');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors mt-2"
        title="Usar Inteligência Artificial"
      >
        <Sparkles size={16} />
        Usar Assistente IA
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-purple-600 p-4 flex justify-between items-center text-white">
              <h3 className="font-semibold flex items-center gap-2">
                <Sparkles size={18} />
                Assistente Virtual: {fieldName}
              </h3>
              <button onClick={() => setIsOpen(false)} className="hover:bg-purple-500 rounded p-1">
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1">
              <p className={`text-gray-600 mb-4 ${textSizeClass}`}>
                Dê uma instrução curta para orientar a IA ou clique em Gerar para uma sugestão automática baseada nos dados do projeto.
              </p>

              <textarea
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="Ex: Foque na inclusão social de jovens..."
                className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-purple-500 outline-none resize-none h-20 text-sm"
              />

              <div className="flex justify-end mb-4">
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-all"
                >
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                  {loading ? 'Pensando...' : 'Gerar Sugestão'}
                </button>
              </div>

              {suggestion && (
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 animate-fade-in">
                  <h4 className="text-xs font-bold text-purple-800 uppercase mb-2 tracking-wide">Sugestão da IA:</h4>
                  <div className={`whitespace-pre-wrap text-gray-800 ${textSizeClass}`}>
                    {suggestion}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {suggestion && (
              <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleApply}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg shadow-sm"
                >
                  <Check size={18} />
                  Usar este texto
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AISuggestionButton;