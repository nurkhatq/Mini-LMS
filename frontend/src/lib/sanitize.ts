/**
 * HTML sanitization utility to prevent XSS attacks
 * Simple implementation without external dependencies
 */

/**
 * Sanitizes HTML content by removing potentially dangerous tags and attributes
 * Allows safe HTML tags for formatted text content
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';

  // Create a temporary div to parse HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;

  // Allowed tags
  const allowedTags = [
    'p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'a', 'img', 'span', 'div'
  ];

  // Allowed attributes per tag
  const allowedAttributes: Record<string, string[]> = {
    'a': ['href', 'title', 'target', 'rel'],
    'img': ['src', 'alt', 'title', 'width', 'height'],
    'span': ['class'],
    'div': ['class'],
    'code': ['class']
  };

  // Recursive function to clean nodes
  function cleanNode(node: Node): Node | null {
    if (node.nodeType === Node.TEXT_NODE) {
      return node;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      const tagName = element.tagName.toLowerCase();

      // Remove if tag not allowed
      if (!allowedTags.includes(tagName)) {
        // Return text content instead of the element
        const textNode = document.createTextNode(element.textContent || '');
        return textNode;
      }

      // Create new clean element
      const cleanElement = document.createElement(tagName);

      // Copy allowed attributes
      const allowed = allowedAttributes[tagName] || [];
      for (const attr of Array.from(element.attributes)) {
        if (allowed.includes(attr.name)) {
          // Special handling for URLs to prevent javascript: protocol
          if (attr.name === 'href' || attr.name === 'src') {
            const value = attr.value;
            if (value.startsWith('javascript:') || value.startsWith('data:') || value.startsWith('vbscript:')) {
              continue; // Skip dangerous URLs
            }
          }

          // Special handling for target="_blank" - add rel="noopener noreferrer"
          if (attr.name === 'target' && attr.value === '_blank') {
            cleanElement.setAttribute('rel', 'noopener noreferrer');
          }

          cleanElement.setAttribute(attr.name, attr.value);
        }
      }

      // Clean and append children
      for (const child of Array.from(element.childNodes)) {
        const cleanChild = cleanNode(child);
        if (cleanChild) {
          cleanElement.appendChild(cleanChild);
        }
      }

      return cleanElement;
    }

    return null;
  }

  // Clean all nodes
  const cleanDiv = document.createElement('div');
  for (const child of Array.from(tempDiv.childNodes)) {
    const cleanChild = cleanNode(child);
    if (cleanChild) {
      cleanDiv.appendChild(cleanChild);
    }
  }

  return cleanDiv.innerHTML;
}

/**
 * Converts plain text to safe HTML with line breaks
 */
export function textToHtml(text: string): string {
  if (!text) return '';

  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\n/g, '<br>');
}

/**
 * Strips all HTML tags from text
 */
export function stripHtml(html: string): string {
  if (!html) return '';

  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  return tempDiv.textContent || tempDiv.innerText || '';
}
