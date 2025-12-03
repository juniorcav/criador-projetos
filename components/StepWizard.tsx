import React, { useEffect, useRef, useState } from 'react';
import { STEPS, CATEGORIES } from '../constants';
import { ProjectData, StepId, TextSize, BudgetLine, Attachment } from '../types';
import AISuggestionButton from './AISuggestionButton';
import { Trash2, Plus, Download, Save, CheckCircle, Printer, FileDown, Loader2, Upload, File, Image as ImageIcon, X } from 'lucide-react';

// Declare html2pdf for TypeScript since we are loading it via CDN
declare var html2pdf: any;

interface StepWizardProps {
  currentStepIndex: number;
  projectData: ProjectData;
  setProjectData: React.Dispatch<React.SetStateAction<ProjectData>>;
  textSize: TextSize;
}

const StepWizard: React.FC<StepWizardProps> = ({
  currentStepIndex,
  projectData,
  setProjectData,
  textSize
}) => {
  const currentStep = STEPS[currentStepIndex];
  const topRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Scroll to top on step change
  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentStepIndex]);

  // Helper for text size classes
  const getTextClass = () => {
    switch (textSize) {
      case 'large': return 'text-lg';
      case 'xlarge': return 'text-xl';
      default: return 'text-base';
    }
  };

  const getLabelClass = () => {
    switch (textSize) {
      case 'large': return 'text-base';
      case 'xlarge': return 'text-lg';
      default: return 'text-sm';
    }
  };

  const handleInputChange = (field: keyof ProjectData, value: any) => {
    setProjectData(prev => ({ ...prev, [field]: value }));
  };

  // Budget Helpers
  const addBudgetLine = () => {
    const newLine: BudgetLine = {
      id: Math.random().toString(36).substr(2, 9),
      item: '',
      quantity: 1,
      amount: 0,
      description: ''
    };
    setProjectData(prev => ({ ...prev, budget: [...prev.budget, newLine] }));
  };

  const removeBudgetLine = (id: string) => {
    setProjectData(prev => ({
      ...prev,
      budget: prev.budget.filter(line => line.id !== id)
    }));
  };

  const updateBudgetLine = (id: string, field: keyof BudgetLine, value: any) => {
    setProjectData(prev => ({
      ...prev,
      budget: prev.budget.map(line => line.id === id ? { ...line, [field]: value } : line)
    }));
  };

  const getTotalBudget = () => {
    return projectData.budget.reduce((acc, curr) => acc + (curr.amount * curr.quantity), 0);
  };

  // Attachment Helpers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Limit file size to 500KB to prevent localStorage issues
    if (file.size > 500 * 1024) {
      alert("O arquivo é muito grande. Por favor, selecione arquivos menores que 500KB para evitar problemas de salvamento.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      const newAttachment: Attachment = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.type,
        size: file.size,
        content: base64
      };
      
      setProjectData(prev => ({
        ...prev,
        attachments: [...(prev.attachments || []), newAttachment]
      }));
    };
    reader.readAsDataURL(file);
    
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    setProjectData(prev => ({
      ...prev,
      attachments: prev.attachments.filter(att => att.id !== id)
    }));
  };

  const handleExportJson = () => {
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(projectData, null, 2)], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${projectData.title || 'projeto'}_export.json`;
    document.body.appendChild(element); 
    element.click();
  };

  const handleGeneratePDF = () => {
    const element = document.getElementById('project-document');
    if (!element) return;

    setIsGeneratingPdf(true);

    const opt = {
      margin:       [10, 10, 10, 10], // top, left, bottom, right in mm
      filename:     `${projectData.title ? projectData.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() : 'meu_projeto'}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // Use the library from window scope
    if (typeof html2pdf !== 'undefined') {
      html2pdf().set(opt).from(element).save().then(() => {
        setIsGeneratingPdf(false);
      }).catch((err: any) => {
        console.error("PDF Generation Error", err);
        setIsGeneratingPdf(false);
        alert("Houve um erro ao gerar o PDF. Tente usar a opção de impressão do navegador.");
      });
    } else {
      // Fallback if library didn't load
      window.print();
      setIsGeneratingPdf(false);
    }
  };

  const renderContent = () => {
    const baseInputClass = `w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all ${getTextClass()}`;
    const baseLabelClass = `block font-semibold text-gray-700 mb-2 ${getLabelClass()}`;

    switch (currentStep.id) {
      case StepId.BASICS:
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className={baseLabelClass}>Título do Projeto</label>
              <input
                type="text"
                value={projectData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Ex: Festival de Música na Praça"
                className={baseInputClass}
              />
            </div>
            <div>
              <label className={baseLabelClass}>Proponente (Você ou Organização)</label>
              <input
                type="text"
                value={projectData.proponent}
                onChange={(e) => handleInputChange('proponent', e.target.value)}
                placeholder="Nome completo ou Razão Social"
                className={baseInputClass}
              />
            </div>
            <div>
              <label className={baseLabelClass}>Área / Categoria</label>
              <select
                value={projectData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className={baseInputClass}
              >
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className={baseLabelClass}>Local de Realização</label>
              <input
                type="text"
                value={projectData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Cidade, Estado, Bairro..."
                className={baseInputClass}
              />
            </div>
          </div>
        );

      case StepId.CONTEXT:
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className={baseLabelClass}>Resumo Executivo</label>
              <p className={`text-gray-500 mb-2 ${getLabelClass()}`}>Uma visão geral rápida do que é o projeto.</p>
              <textarea
                value={projectData.summary}
                onChange={(e) => handleInputChange('summary', e.target.value)}
                className={`${baseInputClass} min-h-[150px]`}
                placeholder="Descreva o projeto em poucas linhas..."
              />
              <AISuggestionButton 
                field="summary" 
                fieldName="Resumo" 
                projectData={projectData} 
                onApply={(text) => handleInputChange('summary', text)}
                textSizeClass={getTextClass()}
              />
            </div>
          </div>
        );

      case StepId.JUSTIFICATION:
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-blue-800 text-sm mb-4">
                <strong>Dica:</strong> A justificativa é a parte mais importante para convencer o avaliador. Explique o "Porquê" e o impacto social.
             </div>
            <div>
              <label className={baseLabelClass}>Justificativa</label>
              <textarea
                value={projectData.justification}
                onChange={(e) => handleInputChange('justification', e.target.value)}
                className={`${baseInputClass} min-h-[300px]`}
                placeholder="Por que este projeto deve ser realizado? Qual problema ele resolve?"
              />
               <AISuggestionButton 
                field="justification" 
                fieldName="Justificativa" 
                projectData={projectData} 
                onApply={(text) => handleInputChange('justification', text)}
                textSizeClass={getTextClass()}
              />
            </div>
          </div>
        );

      case StepId.OBJECTIVES:
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className={baseLabelClass}>Objetivo Geral</label>
              <textarea
                value={projectData.objectives_general}
                onChange={(e) => handleInputChange('objectives_general', e.target.value)}
                className={`${baseInputClass} min-h-[100px]`}
                placeholder="O objetivo principal a ser alcançado..."
              />
              <AISuggestionButton 
                field="objectives_general" 
                fieldName="Objetivo Geral" 
                projectData={projectData} 
                onApply={(text) => handleInputChange('objectives_general', text)}
                textSizeClass={getTextClass()}
              />
            </div>
            <div>
              <label className={baseLabelClass}>Objetivos Específicos</label>
              <textarea
                value={projectData.objectives_specific}
                onChange={(e) => handleInputChange('objectives_specific', e.target.value)}
                className={`${baseInputClass} min-h-[150px]`}
                placeholder="Metas pontuais e mensuráveis..."
              />
               <AISuggestionButton 
                field="objectives_specific" 
                fieldName="Objetivos Específicos" 
                projectData={projectData} 
                onApply={(text) => handleInputChange('objectives_specific', text)}
                textSizeClass={getTextClass()}
              />
            </div>
          </div>
        );

      case StepId.METHODOLOGY:
        return (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className={baseLabelClass}>Público Alvo</label>
              <input
                type="text"
                value={projectData.target_audience}
                onChange={(e) => handleInputChange('target_audience', e.target.value)}
                placeholder="Quem será beneficiado?"
                className={baseInputClass}
              />
            </div>
            <div>
              <label className={baseLabelClass}>Metodologia / Estratégia de Ação</label>
              <textarea
                value={projectData.methodology}
                onChange={(e) => handleInputChange('methodology', e.target.value)}
                className={`${baseInputClass} min-h-[200px]`}
                placeholder="Como as etapas serão executadas? Qual a logística?"
              />
               <AISuggestionButton 
                field="methodology" 
                fieldName="Metodologia" 
                projectData={projectData} 
                onApply={(text) => handleInputChange('methodology', text)}
                textSizeClass={getTextClass()}
              />
            </div>
          </div>
        );
      
      case StepId.BUDGET:
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg">
                <span className={`font-bold text-gray-700 ${getTextClass()}`}>Total Estimado:</span>
                <span className={`font-bold text-green-600 ${getTextClass()}`}>
                  R$ {getTotalBudget().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
             </div>

             <div className="space-y-4">
               {projectData.budget.map((line, index) => (
                 <div key={line.id} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm relative group">
                    <button 
                      onClick={() => removeBudgetLine(line.id)}
                      className="absolute top-2 right-2 text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 size={18} />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-6">
                        <label className="text-xs text-gray-500 uppercase font-bold">Item</label>
                        <input 
                          type="text" 
                          value={line.item}
                          onChange={(e) => updateBudgetLine(line.id, 'item', e.target.value)}
                          placeholder="Ex: Sonorização"
                          className="w-full p-2 border rounded mt-1"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs text-gray-500 uppercase font-bold">Qtd</label>
                        <input 
                          type="number" 
                          value={line.quantity}
                          onChange={(e) => updateBudgetLine(line.id, 'quantity', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded mt-1"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <label className="text-xs text-gray-500 uppercase font-bold">Valor Unit. (R$)</label>
                        <input 
                          type="number" 
                          value={line.amount}
                          onChange={(e) => updateBudgetLine(line.id, 'amount', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 border rounded mt-1"
                        />
                      </div>
                    </div>
                 </div>
               ))}
               
               <button 
                onClick={addBudgetLine}
                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-primary-500 hover:text-primary-500 transition-colors flex items-center justify-center gap-2 font-medium"
               >
                 <Plus size={20} />
                 Adicionar Item
               </button>
             </div>
          </div>
        );

      case StepId.ATTACHMENTS:
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-blue-800 text-sm mb-4">
                <strong>Informação:</strong> Adicione imagens de referência, plantas ou documentos complementares. 
                <br/>Devido a limitações do navegador, recomendamos arquivos pequenos (máx 500kb).
             </div>

             <input 
               type="file" 
               ref={fileInputRef} 
               onChange={handleFileUpload} 
               className="hidden" 
               accept="image/*,application/pdf"
             />

             <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-8 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-primary-500 hover:bg-primary-50 hover:text-primary-600 transition-colors flex flex-col items-center justify-center gap-3 font-medium cursor-pointer"
             >
               <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                  <Upload size={24} />
               </div>
               <span>Clique para fazer upload de um arquivo</span>
               <span className="text-xs text-gray-400">Suporta Imagens e PDF</span>
             </button>

             {projectData.attachments && projectData.attachments.length > 0 && (
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                 {projectData.attachments.map((att) => (
                   <div key={att.id} className="relative flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                      <button 
                        onClick={() => removeAttachment(att.id)}
                        className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 bg-white rounded-full shadow-sm hover:bg-red-50 transition-colors"
                      >
                        <X size={16} />
                      </button>
                      
                      <div className="w-12 h-12 flex-shrink-0 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                        {att.type.startsWith('image/') ? (
                          <img src={att.content} alt={att.name} className="w-full h-full object-cover" />
                        ) : (
                          <File size={24} className="text-gray-500" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-800 truncate" title={att.name}>{att.name}</p>
                        <p className="text-xs text-gray-500">{(att.size / 1024).toFixed(1)} KB</p>
                      </div>
                   </div>
                 ))}
               </div>
             )}
          </div>
        );

      case StepId.REVIEW:
        return (
          <div className="space-y-8 animate-fade-in">
             <div className="bg-green-50 p-6 rounded-xl border border-green-100 text-center no-print">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-4">
                  <CheckCircle size={32} />
                </div>
                <h3 className="text-2xl font-bold text-green-800 mb-2">Projeto Finalizado!</h3>
                <p className="text-green-700">Revise os dados abaixo antes de exportar.</p>
             </div>

             <div className="flex flex-col sm:flex-row gap-4 justify-center no-print mb-8">
                <button 
                  onClick={handleExportJson}
                  className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 font-semibold shadow-sm border border-gray-200 transition-colors"
                >
                  <Download size={20} />
                  Backup (JSON)
                </button>
                 <button 
                  className="flex items-center justify-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 font-semibold shadow-md transition-colors disabled:opacity-75 disabled:cursor-not-allowed"
                  onClick={handleGeneratePDF}
                  disabled={isGeneratingPdf}
                >
                  {isGeneratingPdf ? <Loader2 className="animate-spin" size={20} /> : <FileDown size={20} />}
                  {isGeneratingPdf ? 'Gerando PDF...' : 'Baixar PDF'}
                </button>
                <button 
                  onClick={() => window.print()}
                  className="flex items-center justify-center p-3 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Imprimir (Nativo)"
                >
                  <Printer size={20} />
                </button>
             </div>

             {/* Document Preview Area - This is what gets printed */}
             <div id="project-document" className="bg-white p-8 md:p-12 rounded-xl shadow-lg border border-gray-200 max-w-4xl mx-auto print:shadow-none print:border-none print:p-0">
                
                {/* Header/Cover */}
                <div className="border-b-2 border-gray-800 pb-6 mb-8 text-center">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{projectData.title || '[Sem Título]'}</h1>
                  <p className="text-gray-500 text-lg uppercase tracking-wide">{projectData.category}</p>
                </div>

                {/* Basics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 bg-gray-50 p-6 rounded-lg print:bg-transparent print:p-0 print:border print:border-gray-200">
                   <div>
                      <h4 className="text-xs font-bold text-gray-500 uppercase">Proponente</h4>
                      <p className="text-gray-900 font-medium text-lg">{projectData.proponent || '-'}</p>
                   </div>
                   <div>
                      <h4 className="text-xs font-bold text-gray-500 uppercase">Localização</h4>
                      <p className="text-gray-900 font-medium text-lg">{projectData.location || '-'}</p>
                   </div>
                </div>

                {/* Sections */}
                <div className="space-y-8">
                  <section>
                    <h2 className="text-xl font-bold text-gray-800 border-l-4 border-primary-500 pl-3 mb-3">1. Resumo Executivo</h2>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{projectData.summary || 'Não preenchido.'}</p>
                  </section>

                  <section>
                    <h2 className="text-xl font-bold text-gray-800 border-l-4 border-primary-500 pl-3 mb-3">2. Justificativa</h2>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{projectData.justification || 'Não preenchido.'}</p>
                  </section>

                  <section>
                    <h2 className="text-xl font-bold text-gray-800 border-l-4 border-primary-500 pl-3 mb-3">3. Objetivos</h2>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-bold text-gray-900 mb-1">Objetivo Geral:</h3>
                        <p className="text-gray-700 whitespace-pre-wrap">{projectData.objectives_general || 'Não preenchido.'}</p>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 mb-1">Objetivos Específicos:</h3>
                        <p className="text-gray-700 whitespace-pre-wrap">{projectData.objectives_specific || 'Não preenchido.'}</p>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-xl font-bold text-gray-800 border-l-4 border-primary-500 pl-3 mb-3">4. Metodologia e Público</h2>
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed mb-4">{projectData.methodology || 'Não preenchido.'}</p>
                    <p className="text-gray-700"><strong>Público Alvo:</strong> {projectData.target_audience}</p>
                  </section>

                  <section className="print:break-before-auto">
                    <h2 className="text-xl font-bold text-gray-800 border-l-4 border-primary-500 pl-3 mb-3">5. Orçamento Detalhado</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left text-gray-600 border border-gray-200">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                          <tr>
                            <th className="px-4 py-3">Item / Descrição</th>
                            <th className="px-4 py-3 text-center">Qtd</th>
                            <th className="px-4 py-3 text-right">Valor Unit.</th>
                            <th className="px-4 py-3 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {projectData.budget.length > 0 ? (
                            projectData.budget.map((line) => (
                              <tr key={line.id} className="bg-white border-b hover:bg-gray-50 print:hover:bg-transparent">
                                <td className="px-4 py-3 font-medium text-gray-900">
                                  {line.item}
                                  {line.description && <div className="text-xs text-gray-500 font-normal">{line.description}</div>}
                                </td>
                                <td className="px-4 py-3 text-center">{line.quantity}</td>
                                <td className="px-4 py-3 text-right">R$ {line.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                                <td className="px-4 py-3 text-right font-bold">R$ {(line.amount * line.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4} className="px-4 py-3 text-center italic">Nenhum item adicionado.</td>
                            </tr>
                          )}
                        </tbody>
                        <tfoot>
                          <tr className="bg-gray-100 font-bold text-gray-900">
                            <td colSpan={3} className="px-4 py-3 text-right uppercase">Total Geral</td>
                            <td className="px-4 py-3 text-right">R$ {getTotalBudget().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </section>

                  {projectData.attachments && projectData.attachments.length > 0 && (
                    <section className="print:break-before-always mt-8">
                       <h2 className="text-xl font-bold text-gray-800 border-l-4 border-primary-500 pl-3 mb-3">6. Anexos e Referências</h2>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {projectData.attachments.map(att => (
                            <div key={att.id} className="break-inside-avoid">
                              {att.type.startsWith('image/') ? (
                                <div className="border border-gray-200 rounded-lg p-2">
                                  <img src={att.content} alt={att.name} className="w-full h-auto object-contain max-h-[300px]" />
                                  <p className="text-xs text-center mt-2 text-gray-500">{att.name}</p>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg bg-gray-50">
                                  <File size={20} />
                                  <span className="text-sm">{att.name} (Documento anexado)</span>
                                </div>
                              )}
                            </div>
                          ))}
                       </div>
                    </section>
                  )}
                </div>
                
                <div className="mt-12 pt-8 border-t border-gray-200 text-center text-xs text-gray-400 print:block">
                  <p>Documento gerado via Trilha de Recursos Públicos</p>
                  <p>{new Date().toLocaleDateString()}</p>
                </div>
             </div>

          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto pb-24 print:pb-0 print:max-w-none print:w-full" ref={topRef}>
      <div className="mb-6 flex items-center gap-3 no-print">
         <div className="p-3 bg-primary-100 text-primary-600 rounded-xl">
           <currentStep.icon size={28} />
         </div>
         <div>
            <h2 className={`font-bold text-gray-900 ${textSize === 'xlarge' ? 'text-3xl' : textSize === 'large' ? 'text-2xl' : 'text-xl'}`}>
              {currentStep.label}
            </h2>
            <p className="text-gray-500 text-sm">{currentStep.description}</p>
         </div>
      </div>
      
      {renderContent()}
    </div>
  );
};

export default StepWizard;