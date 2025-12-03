import { GoogleGenAI } from "@google/genai";
import { ProjectData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSuggestion = async (
  field: string,
  projectData: ProjectData,
  userInstruction: string = ''
): Promise<string> => {
  
  const contextStr = `
    Título do Projeto: ${projectData.title}
    Categoria: ${projectData.category}
    Público Alvo: ${projectData.target_audience}
    Resumo até agora: ${projectData.summary}
  `;

  let prompt = '';

  switch (field) {
    case 'justification':
      prompt = `Atue como um especialista em editais públicos e captação de recursos no Brasil. 
      Com base nos dados abaixo, escreva um texto persuasivo e técnico para o campo "Justificativa".
      O texto deve explicar a relevância social, cultural ou econômica do projeto.
      
      Dados do Projeto:
      ${contextStr}
      
      Instrução extra do usuário: ${userInstruction || 'Foque no impacto local.'}
      
      Retorne apenas o texto da justificativa, sem introduções ou formatação markdown complexa.`;
      break;

    case 'objectives_general':
      prompt = `Atue como um consultor de projetos. Escreva um Objetivo Geral conciso e direto (verbo no infinitivo) para este projeto.
      
      Dados:
      ${contextStr}
      
      Instrução extra: ${userInstruction}
      `;
      break;

    case 'objectives_specific':
      prompt = `Atue como consultor. Liste 3 a 5 objetivos específicos (bullet points) que sejam mensuráveis e realizáveis para este projeto.
      
      Dados:
      ${contextStr}
      `;
      break;

    case 'methodology':
      prompt = `Descreva uma metodologia de execução clara para este projeto. Como ele será realizado passo a passo?
      
      Dados:
      ${contextStr}
      
      Instrução extra: ${userInstruction}
      `;
      break;
      
    case 'summary':
      prompt = `Escreva um Resumo Executivo (Sinopse) atraente para este projeto, com cerca de 1 parágrafo.
      
      Título: ${projectData.title}
      Categoria: ${projectData.category}
      Instrução extra: ${userInstruction}
      `;
      break;

    default:
      prompt = `Ajude a melhorar o texto para o campo "${field}" deste projeto: ${projectData.title}. Instrução: ${userInstruction}`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Não foi possível gerar sugestão.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao conectar com a IA. Tente novamente.";
  }
};