import sanitizeHtml from 'sanitize-html';

export function createSanitizedSandboxHtml(rawHtml: string, targetUrl: string, riskLevel: string, findings: string[] = []): string {
  const sanitizedContent = sanitizeHtml(rawHtml, {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'p', 'a', 'ul', 'ol',
      'nl', 'li', 'b', 'i', 'strong', 'em', 'strike', 'code', 'hr', 'br', 'div',
      'table', 'thead', 'caption', 'tbody', 'tr', 'th', 'td', 'pre', 'img',
      'span', 'header', 'footer', 'main', 'section', 'article', 'form', 'input', 'button', 'label'
    ],
    allowedAttributes: {
      'a': ['href', 'title', 'target'],
      'img': ['src', 'alt', 'title', 'width', 'height'],
      'input': ['type', 'name', 'value', 'placeholder', 'disabled', 'readonly'],
      'div': ['class', 'style', 'id'],
      'span': ['class', 'style', 'id'],
      'p': ['class', 'style'],
      'h1': ['class', 'style'],
      'h2': ['class', 'style'],
      'h3': ['class', 'style']
    },
    transformTags: {
      // Disable form submit actions
      'form': (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          action: '#',
          onsubmit: 'return false;',
          method: 'get'
        }
      }),
      // Disable inputs
      'input': (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          disabled: 'true',
          readonly: 'true'
        }
      }),
      // Neutralize hyperlinks
      'a': (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          href: '#',
          onclick: 'alert("Navigation disabled inside Mr. Shield Safe Sandbox Preview."); return false;'
        }
      })
    }
  });

  const bannerColor = riskLevel === 'critical' ? '#ef4444' : riskLevel === 'high_risk' ? '#f59e0b' : '#10b981';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Mr. Shield — Safe Isolated Preview Sandbox</title>
        <style>
          body { margin: 0; padding: 0; background: #0B0F19; color: #f3f4f6; font-family: system-ui, sans-serif; }
          #mr-shield-sandbox-banner {
            background: #111827;
            border-bottom: 3px solid ${bannerColor};
            padding: 16px 24px;
            font-size: 14px;
            position: sticky;
            top: 0;
            z-index: 99999;
            box-shadow: 0 4px 20px rgba(0,0,0,0.5);
          }
          .shield-banner-title { font-weight: 700; font-size: 16px; color: ${bannerColor}; display: flex; align-items: center; gap: 8px; }
          .shield-url-badge { font-family: monospace; background: #1f2937; padding: 4px 8px; border-radius: 4px; color: #38bdf8; word-break: break-all; }
          .shield-warning-pill { background: rgba(239, 68, 68, 0.2); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.4); padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; }
          #mr-shield-preview-container { padding: 24px; background: #0f172a; border-radius: 8px; margin: 16px; min-height: 400px; }
        </style>
      </head>
      <body>
        <div id="mr-shield-sandbox-banner">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
            <div class="shield-banner-title">
              🛡 MR. SHIELD SAFE PREVIEW SANDBOX (READ-ONLY)
            </div>
            <div>
              <span class="shield-warning-pill">Forms & Scripts Neutralized</span>
            </div>
          </div>
          <div style="margin-top: 8px; color: #9ca3af; font-size: 13px;">
            Inspecting URL: <span class="shield-url-badge">${targetUrl}</span>
          </div>
        </div>
        <div id="mr-shield-preview-container">
          ${sanitizedContent || '<div style="padding: 40px; text-align: center; color: #94a3b8;">Static page content extracted safely. Interactive scripts and external resources were removed for protection.</div>'}
        </div>
      </body>
    </html>
  `;
}
