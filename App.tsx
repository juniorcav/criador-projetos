import React, { useState, useEffect, useRef } from 'react';
import { STEPS, INITIAL_PROJECT_DATA, DEMO_PROJECT_DATA } from './constants';
import { ProjectData, TextSize } from './types';
import StepWizard from './components/StepWizard';
import { ChevronRight, ChevronLeft, Type, Menu, X, PlayCircle, Upload } from 'lucide-react';

const App: React.FC = () => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [projectData, setProjectData] = useState<ProjectData>(INITIAL_PROJECT_DATA);
  const [textSize, setTextSize] = useState<TextSize>('normal');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('project_draft');
    if (saved) {
      try {
        setProjectData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load draft");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('project_draft', JSON.stringify(projectData));
  }, [projectData]);

  const toggleTextSize = () => {
    setTextSize(prev => 
      prev === 'normal' ? 'large' : prev === 'large' ? 'xlarge' : 'normal'
    );
  };

  const loadDemoData = () => {
    if (window.confirm("Carregar dados de demonstração? Isso substituirá seus dados atuais e levará à tela de revisão.")) {
      setProjectData(DEMO_PROJECT_DATA);
      setCurrentStepIndex(STEPS.length - 1); // Jump to review
      window.scrollTo(0, 0);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        // Basic validation check
        if (json && typeof json === 'object') {
          setProjectData(prev => ({ ...prev, ...json }));
          alert("Projeto importado com sucesso!");
          setCurrentStepIndex(STEPS.length - 1); // Go to review to check imported data
          window.scrollTo(0, 0);
        } else {
          alert("O arquivo selecionado não parece ser um projeto válido.");
        }
      } catch (err) {
        console.error(err);
        alert("Erro ao ler o arquivo. Verifique se é um JSON válido.");
      }
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const nextStep = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
      window.scrollTo(0, 0);
    }
  };

  const progressPercentage = ((currentStepIndex + 1) / STEPS.length) * 100;

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col font-sans transition-all duration-300`}>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".json" 
        className="hidden" 
      />
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm no-print">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center text-white font-bold">
              T
            </div>
            <h1 className="font-bold text-gray-800 text-lg hidden sm:block">Trilha de Projetos</h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
             {/* Import Button */}
             <button 
              onClick={handleImportClick}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
              title="Importar arquivo JSON"
            >
              <Upload size={16} />
              <span className="hidden xs:inline">Importar</span>
            </button>

             {/* Demo Button */}
             <button 
              onClick={loadDemoData}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors border border-indigo-100"
              title="Preencher com dados de exemplo"
            >
              <PlayCircle size={16} />
              <span className="hidden xs:inline">Demo</span>
            </button>

             {/* Accessibility Control */}
            <button 
              onClick={toggleTextSize}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-600 flex items-center gap-1 transition-colors"
              title="Aumentar Fonte"
            >
              <Type size={20} />
              <span className="text-xs font-bold w-4">{textSize === 'normal' ? '1x' : textSize === 'large' ? '2x' : '3x'}</span>
            </button>
            
            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden p-2 text-gray-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="h-1 bg-gray-100 w-full">
          <div 
            className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row max-w-5xl mx-auto w-full pt-6 px-4 gap-8">
        
        {/* Sidebar Navigation (Desktop) / Drawer (Mobile) */}
        <aside className={`
          fixed md:sticky md:top-24 md:block md:w-64 h-full md:h-auto z-20 bg-white md:bg-transparent shadow-2xl md:shadow-none top-16 left-0 w-64 transform transition-transform duration-300 ease-in-out no-print
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <nav className="p-4 md:p-0 space-y-1 h-[calc(100vh-4rem)] md:h-auto overflow-y-auto">
            {STEPS.map((step, index) => {
              const isActive = index === currentStepIndex;
              const isCompleted = index < currentStepIndex;
              return (
                <button
                  key={step.id}
                  onClick={() => {
                    setCurrentStepIndex(index);
                    setMobileMenuOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all
                    ${isActive ? 'bg-white shadow-md border-l-4 border-primary-500 text-primary-700' : 'hover:bg-gray-100 text-gray-500'}
                    ${isCompleted ? 'text-green-600' : ''}
                  `}
                >
                  <div className={`
                    w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border
                    ${isActive ? 'bg-primary-500 text-white border-primary-500' : isCompleted ? 'bg-green-100 text-green-600 border-green-200' : 'bg-gray-50 text-gray-400 border-gray-200'}
                  `}>
                    {index + 1}
                  </div>
                  <span className={`font-medium text-sm ${isActive ? 'font-bold' : ''}`}>
                    {step.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Overlay for mobile menu */}
        {mobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/20 z-10 md:hidden no-print"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
        )}

        {/* Wizard Content */}
        <section className="flex-1 min-w-0">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8 mb-20 print:border-none print:shadow-none print:p-0 print:mb-0">
            <StepWizard 
              currentStepIndex={currentStepIndex}
              projectData={projectData}
              setProjectData={setProjectData}
              textSize={textSize}
            />
          </div>
        </section>
      </main>

      {/* Floating Action Buttons for Navigation */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 z-40 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] bottom-nav no-print">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <button
            onClick={prevStep}
            disabled={currentStepIndex === 0}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all
              ${currentStepIndex === 0 
                ? 'text-gray-300 cursor-not-allowed' 
                : 'text-gray-600 hover:bg-gray-100 active:scale-95'}
            `}
          >
            <ChevronLeft size={20} />
            <span className="hidden sm:inline">Anterior</span>
          </button>

          <span className="text-gray-400 text-sm font-medium">
             Passo {currentStepIndex + 1} de {STEPS.length}
          </span>

          <button
            onClick={nextStep}
            disabled={currentStepIndex === STEPS.length - 1}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all shadow-md
              ${currentStepIndex === STEPS.length - 1
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-primary-600 text-white hover:bg-primary-700 active:scale-95 hover:shadow-lg'}
            `}
          >
            <span className="hidden sm:inline">Próximo</span>
            <span className="sm:hidden">Próx</span>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;