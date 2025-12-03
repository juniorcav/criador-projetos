import { StepId, WizardStep, ProjectData } from './types';
import { 
  FileText, 
  Target, 
  Users, 
  DollarSign, 
  Calendar, 
  CheckCircle,
  Lightbulb,
  Paperclip
} from 'lucide-react';

export const INITIAL_PROJECT_DATA: ProjectData = {
  title: '',
  proponent: '',
  category: 'Cultura e Artes',
  location: '',
  summary: '',
  justification: '',
  objectives_general: '',
  objectives_specific: '',
  methodology: '',
  target_audience: '',
  budget: [],
  timeline: '',
  attachments: []
};

export const DEMO_PROJECT_DATA: ProjectData = {
  title: 'Festival de Cultura Caiçara: Raízes e Mar',
  proponent: 'Associação Cultural Mar Azul',
  category: 'Cultura e Artes',
  location: 'Ubatuba, SP - Praça da Baleia',
  summary: 'Um festival de 3 dias celebrando a cultura caiçara com música tradicional, apresentações de fandango, oficinas de artesanato e feira gastronômica. O evento visa fortalecer a identidade local, promover o turismo cultural sustentável e gerar renda para a comunidade.',
  justification: 'A cultura caiçara, patrimônio imaterial do litoral brasileiro, enfrenta desafios de preservação diante da urbanização acelerada. Este projeto é vital para manter vivas as tradições, gerando renda para artistas e artesãos locais e educando as novas gerações e turistas sobre a importância da preservação ambiental e cultural da região. Além disso, fomenta a economia criativa local em período de baixa sazonalidade.',
  objectives_general: 'Promover a valorização e difusão da cultura caiçara através de um evento multicultural gratuito, integrando comunidade local e turistas, incentivando a preservação das tradições.',
  objectives_specific: '- Realizar 12 apresentações musicais de artistas locais e regionais.\n- Oferecer 4 oficinas gratuitas de artesanato tradicional (cestaria e redes).\n- Organizar uma feira gastronômica com 10 expositores de culinária típica.\n- Alcançar um público estimado de 5.000 pessoas nos três dias de evento.\n- Produzir um documentário curto sobre o evento para registro histórico.',
  methodology: '1. Pré-produção (Mês 1-2): Contratação de fornecedores, curadoria artística, obtenção de alvarás e início da divulgação nas redes sociais e rádio local.\n2. Produção (Mês 3): Montagem de infraestrutura na praça, recepção dos artistas, realização do evento (3 dias) e gestão de público/segurança.\n3. Pós-produção (Mês 4): Desmontagem, pagamentos finais, clipping de mídia e elaboração de relatório de prestação de contas.',
  target_audience: 'Moradores de Ubatuba e litoral norte, turistas (nacionais e internacionais), estudantes da rede pública e famílias interessadas em cultura popular e meio ambiente.',
  budget: [
    { id: '1', item: 'Locação de Palco e Tenda', amount: 4500, quantity: 3, description: 'Estrutura 8x6m com cobertura' },
    { id: '2', item: 'Sonorização e Iluminação', amount: 3000, quantity: 3, description: 'PA completo, microfones, luzes LED' },
    { id: '3', item: 'Cachês Artísticos (Locais)', amount: 1200, quantity: 10, description: 'Grupos de fandango e música regional' },
    { id: '4', item: 'Cachê Atração Principal', amount: 5000, quantity: 1, description: 'Show de encerramento' },
    { id: '5', item: 'Produção Executiva', amount: 4000, quantity: 2, description: 'Coordenação geral por 2 meses' },
    { id: '6', item: 'Marketing e Mídias Sociais', amount: 2500, quantity: 1, description: 'Gestão de tráfego e design' },
    { id: '7', item: 'Segurança e Limpeza', amount: 200, quantity: 10, description: 'Diárias de equipe de apoio' }
  ],
  timeline: '4 meses',
  attachments: []
};

export const STEPS: WizardStep[] = [
  { 
    id: StepId.BASICS, 
    label: 'Dados Básicos', 
    description: 'Identificação do projeto',
    icon: FileText
  },
  { 
    id: StepId.CONTEXT, 
    label: 'Resumo', 
    description: 'O que é o projeto',
    icon: Lightbulb
  },
  { 
    id: StepId.JUSTIFICATION, 
    label: 'Justificativa', 
    description: 'Por que o projeto importa',
    icon: CheckCircle
  },
  { 
    id: StepId.OBJECTIVES, 
    label: 'Objetivos', 
    description: 'Onde queremos chegar',
    icon: Target
  },
  { 
    id: StepId.METHODOLOGY, 
    label: 'Metodologia', 
    description: 'Como e para quem',
    icon: Users
  },
  { 
    id: StepId.BUDGET, 
    label: 'Orçamento', 
    description: 'Previsão de custos',
    icon: DollarSign
  },
  {
    id: StepId.ATTACHMENTS,
    label: 'Anexos',
    description: 'Imagens e Docs',
    icon: Paperclip
  },
  { 
    id: StepId.REVIEW, 
    label: 'Revisão', 
    description: 'Exportar projeto',
    icon: Calendar // Using calendar as a placeholder icon for final step logic
  },
];

export const CATEGORIES = [
  'Cultura e Artes',
  'Esporte e Lazer',
  'Educação',
  'Saúde',
  'Meio Ambiente',
  'Tecnologia e Inovação',
  'Assistência Social',
  'Turismo'
];