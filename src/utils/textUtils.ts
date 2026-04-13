export function convertCase(text: string, type: string): string {
  switch (type) {
    case 'upper': return text.toUpperCase();
    case 'lower': return text.toLowerCase();
    case 'title': return text.replace(/\w\S*/g, t => t.charAt(0).toUpperCase() + t.substr(1).toLowerCase());
    case 'sentence': return text.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase());
    case 'camel': return text.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase());
    case 'snake': return text.toLowerCase().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
    case 'kebab': return text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '');
    case 'pascal': return text.replace(/\w\S*/g, t => t.charAt(0).toUpperCase() + t.substr(1).toLowerCase()).replace(/\s+/g, '');
    default: return text;
  }
}

export function removeDuplicateLines(text: string): string {
  const lines = text.split('\n');
  const unique = [...new Set(lines)];
  return unique.join('\n');
}

export function sortLines(text: string, type: 'az' | 'za' | 'length' | 'reverse'): string {
  const lines = text.split('\n');
  switch (type) {
    case 'az': return lines.sort().join('\n');
    case 'za': return lines.sort().reverse().join('\n');
    case 'length': return lines.sort((a, b) => a.length - b.length).join('\n');
    case 'reverse': return lines.reverse().join('\n');
    default: return text;
  }
}

export function textToSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .replace(/^-|-$/g, '');
}

export function findAndReplace(text: string, searchValue: string, replaceValue: string, useRegex: boolean = false, matchCase: boolean = false): string {
  if (!searchValue) return text;

  if (useRegex) {
    const flags = matchCase ? 'g' : 'gi';
    return text.replace(new RegExp(searchValue, flags), replaceValue);
  }

  const escaped = searchValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const flags = matchCase ? 'g' : 'gi';
  return text.replace(new RegExp(escaped, flags), replaceValue);
}

export function countWords(text: string) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, '').length;
  const lines = text ? text.split('\n').length : 0;
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
  
  return { words, chars, charsNoSpaces, lines, paragraphs, sentences };
}

export function generateLoremIpsum(paragraphs: number = 3): string {
  const lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";
  
  return Array(paragraphs).fill(lorem).join('\n\n');
}

export function formatJSON(text: string, minify: boolean = false): string {
  try {
    const json = JSON.parse(text);
    return minify ? JSON.stringify(json) : JSON.stringify(json, null, 2);
  } catch {
    throw new Error('JSON inválido');
  }
}

export function formatXML(text: string, minify: boolean = false): string {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(text, 'text/xml');
    const serializer = new XMLSerializer();
    const xml = serializer.serializeToString(xmlDoc);
    return minify ? xml.replace(/\s+/g, ' ').trim() : xml;
  } catch {
    throw new Error('XML inválido');
  }
}

export function testRegex(text: string, pattern: string, flags: string = 'g') {
  try {
    const regex = new RegExp(pattern, flags);
    const matches = text.match(regex);
    return {
      valid: true,
      matches: matches || [],
      matchCount: matches?.length || 0,
    };
  } catch (e: any) {
    return { valid: false, error: e.message };
  }
}
