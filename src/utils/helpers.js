/**
 * utils/helpers.js
 * Contiene funciones de utilidad para la aplicación.
 */

/**
 * Procesa el contenido de una lección para:
 * 1. Eliminar las etiquetas [cite_start] y [/cite_end]
 * 2. Convertir el contenido de las citas en referencias numeradas al final de cada frase
 * @param {string} content - La cadena de texto HTML con los marcadores de cita.
 * @returns {string} El contenido HTML formateado correctamente.
 */
export function formatLessonContent(content) {
  if (!content || typeof content !== 'string') return '';
  
  let formattedContent = content;
  
  // Paso 1: Encontrar y procesar todas las citas
  const citeRegex = /\[cite_start\](.*?)\[\/cite_end\]/g;
  const citations = [];
  let match;
  
  // Primero, recolectamos todas las citas
  while ((match = citeRegex.exec(content)) !== null) {
    citations.push(match[1]);
  }
  
  // Paso 2: Reemplazar las etiquetas de cita con marcadores temporales
  formattedContent = formattedContent.replace(citeRegex, '___CITE_PLACEHOLDER___');
  
  // Paso 3: Reemplazar los marcadores con las referencias numeradas
  let citationIndex = 0;
  formattedContent = formattedContent.replace(/___CITE_PLACEHOLDER___/g, () => {
    if (citationIndex < citations.length) {
      return `<sup class="citation">[${citations[citationIndex++]}]</sup>`;
    }
    return '';
  });
  
  return formattedContent;
}

/**
 * Alternativa: Si prefieres mantener el formato [cite: número] en lugar de superíndices
 */
export function formatLessonContentWithCiteTag(content) {
  if (!content || typeof content !== 'string') return '';
  
  let formattedContent = content;
  
  // Reemplazar directamente las etiquetas con el formato deseado
  formattedContent = formattedContent.replace(
    /\[cite_start\](.*?)\[\/cite_end\]/g, 
    '[cite: $1]'
  );
  
  return formattedContent;
}