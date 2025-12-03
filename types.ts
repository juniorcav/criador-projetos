import React from 'react';

export interface BudgetLine {
  id: string;
  item: string;
  amount: number;
  quantity: number;
  description: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  content: string; // Base64 data url
}

export interface ProjectData {
  title: string;
  proponent: string;
  category: string; // e.g., Cultural, Social, Esportivo
  location: string;
  summary: string; // Resumo Executivo
  justification: string;
  objectives_general: string;
  objectives_specific: string;
  methodology: string; // Estratégia de ação
  target_audience: string;
  budget: BudgetLine[];
  timeline: string; // Simplificado como texto para este MVP
  attachments: Attachment[];
}

export enum StepId {
  BASICS = 'basics',
  CONTEXT = 'context',
  JUSTIFICATION = 'justification',
  OBJECTIVES = 'objectives',
  METHODOLOGY = 'methodology',
  BUDGET = 'budget',
  ATTACHMENTS = 'attachments',
  REVIEW = 'review'
}

export interface WizardStep {
  id: StepId;
  label: string;
  description: string;
  icon: React.ComponentType<any>;
}

export type TextSize = 'normal' | 'large' | 'xlarge';