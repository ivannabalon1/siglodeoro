/* Siglo de Oro — Contextual Feedback Widget v2
   Select any text → comment → sends to Supabase with full context path */
(function(){
const SUPABASE_URL = 'https://vaxidquzijxpkgsnewbv.supabase.co';
const SUPABASE_KEY = 'sb_publishable_OfyHIhuyFyLJgLn6F9ns-w_51hM5ufI';

const style = document.createElement('style');
style.textContent = `
#ctx-fb-tooltip{display:none;position:fixed;z-index:10000;background:#0A5FD1;color:#FFFFFF;font-family:Inter,sans-serif;font-size:.78rem;padding:6px 14px;cursor:pointer;white-space:nowrap;border:1px solid rgba(255,255,255,.25);transition:opacity .15s}
#ctx-fb-tooltip:hover{background:#084FB0}
#ctx-fb-overlay{display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.88);z-index:10001;align-items:center;justify-content:center;padding:1rem}
#ctx-fb-overlay.open{display:flex}
#ctx-fb-dialog{background:#FFFFFF;border:1px solid #D2D2D7;width:100%;max-width:480px;padding:0;font-family:Inter,sans-serif}
.ctx-fb-head{padding:12px 16px;border-bottom:1px solid #D2D2D7;display:flex;justify-content:space-between;align-items:center}
.ctx-fb-head h3{font-family:Inter,-apple-system,BlinkMacSystemFont,system-ui,sans-serif;font-size:1rem;color:#1D1D1F;margin:0;font-weight:600}
.ctx-fb-close{background:none;border:1px solid #D2D2D7;color:#6E6E73;width:36px;height:36px;font-size:1.1rem;cursor:pointer;display:flex;align-items:center;justify-content:center}
.ctx-fb-close:hover{color:#1D1D1F;border-color:#0A5FD1}
.ctx-fb-body{padding:16px}
.ctx-fb-path{font-size:.7rem;color:#6E6E73;margin-bottom:8px;line-height:1.4;word-break:break-all}
.ctx-fb-selected{font-size:.82rem;color:#0A5FD1;font-style:italic;padding:8px 12px;border-left:2px solid #0A5FD1;margin-bottom:12px;max-height:80px;overflow:hidden}
.ctx-fb-textarea{width:100%;height:70px;background:#F5F5F7;border:1px solid #D2D2D7;color:#1D1D1F;font-family:Inter,sans-serif;font-size:.85rem;padding:8px;resize:vertical}
.ctx-fb-textarea:focus{outline:none;border-color:#0A5FD1}
.ctx-fb-send{background:#0A5FD1;border:none;color:#FFFFFF;font-family:Inter,sans-serif;font-size:.85rem;font-weight:600;padding:10px 16px;cursor:pointer;margin-top:8px;width:100%;min-height:44px}
.ctx-fb-send:hover{background:#084FB0}
.ctx-fb-send:disabled{opacity:.5;cursor:not-allowed}
.ctx-fb-thanks{text-align:center;padding:16px 0}
.ctx-fb-thanks .check{color:#0A5FD1;font-size:2rem}
.ctx-fb-thanks p{color:#1D1D1F;font-size:.9rem;margin:8px 0}
.ctx-fb-email-row{display:flex;gap:6px;margin-top:10px}
.ctx-fb-email-row input{flex:1;background:#F5F5F7;border:1px solid #D2D2D7;color:#1D1D1F;font-family:Inter,sans-serif;font-size:.82rem;padding:8px}
.ctx-fb-email-row input:focus{outline:none;border-color:#0A5FD1}
.ctx-fb-email-row button{background:#F5F5F7;border:1px solid #D2D2D7;color:#1D1D1F;font-size:.78rem;padding:8px 14px;cursor:pointer;white-space:nowrap;min-height:44px}
.ctx-fb-email-row button:hover{background:#0A5FD1;color:#FFFFFF}
.ctx-fb-skip{background:none;border:none;color:#6E6E73;font-size:.75rem;cursor:pointer;margin-top:8px;text-decoration:underline}
.ctx-fb-skip:hover{color:#1D1D1F}
.ctx-fb-hint{font-size:.68rem;color:#6E6E73;text-align:center;margin-top:6px}
/* Floating button for general feedback */
#ctx-fb-btn{position:fixed;bottom:20px;right:20px;z-index:9000;height:48px;width:48px;padding:0;background:#0A5FD1;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:background .2s,transform .2s,width .18s,padding .18s,border-radius .18s;border-radius:50%;box-shadow:0 4px 16px rgba(0,0,0,.18);overflow:hidden}
#ctx-fb-btn:hover,#ctx-fb-btn:focus-visible{background:#084FB0;transform:translateY(-1px);width:146px;padding:0 18px 0 14px;justify-content:flex-start;border-radius:999px}
#ctx-fb-btn svg{width:22px;height:22px;fill:#FFFFFF;flex-shrink:0}
#ctx-fb-btn span{color:#FFFFFF;font-family:Inter,sans-serif;font-size:.82rem;font-weight:600;white-space:nowrap;opacity:0;transition:opacity .12s}
#ctx-fb-btn:hover span,#ctx-fb-btn:focus-visible span{opacity:1}
@media(max-width:480px){#ctx-fb-btn:hover,#ctx-fb-btn:focus-visible{width:48px;padding:0;justify-content:center;border-radius:50%}#ctx-fb-btn:hover span,#ctx-fb-btn:focus-visible span{opacity:0}}
#ctx-fb-coach{position:fixed;bottom:78px;right:20px;z-index:8999;max-width:220px;background:#1D1D1F;color:#FFFFFF;font-family:Inter,sans-serif;font-size:.76rem;line-height:1.4;padding:10px 12px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.22);opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s;pointer-events:none}
#ctx-fb-coach.show{opacity:1;transform:translateY(0);pointer-events:auto}
#ctx-fb-coach::after{content:'';position:absolute;bottom:-6px;right:20px;width:12px;height:12px;background:#1D1D1F;transform:rotate(45deg)}
#ctx-fb-coach button{display:block;margin-top:6px;background:none;border:none;color:#9bb8e8;font-family:Inter,sans-serif;font-size:.72rem;cursor:pointer;padding:0;text-decoration:underline}
@media(max-width:480px){#ctx-fb-coach{right:16px;bottom:74px;max-width:190px}}
#ctx-fb-tooltip{font-weight:600;border-radius:4px;box-shadow:0 4px 12px rgba(0,0,0,.4)}
`;
document.head.appendChild(style);

// Build context path from selected element
function getContextPath(el) {
  const parts = [];
  const pageName = document.title.split('—')[0]?.trim() || location.pathname.replace(/\//g,'') || 'Inicio';
  parts.push(pageName);
  
  // Walk up the DOM to find meaningful containers
  let node = el;
  const meaningful = [];
  while (node && node !== document.body) {
    // Check for author name (modal)
    const modalTitle = node.querySelector && node.querySelector('.modal-name, h2, h3');
    if (node.id && node.id.startsWith('innovacion-')) {
      const num = node.id.replace('innovacion-','');
      const h2 = node.querySelector('h2');
      meaningful.unshift(h2 ? h2.textContent.trim() : 'Innovación ' + num);
    }
    if (node.classList && node.classList.contains('innovation')) {
      // already handled above
    }
    if (node.id === 'modal-content') {
      const name = node.querySelector('h2');
      if (name) meaningful.unshift(name.textContent.trim());
    }
    // Tab panel
    if (node.classList && node.classList.contains('tabpanel') && node.dataset.panel) {
      meaningful.unshift(node.dataset.panel === 'bio' ? 'Biografía' : node.dataset.panel === 'innov' ? 'Innovación' : node.dataset.panel === 'obras' ? 'Obras' : node.dataset.panel);
    }
    // Card
    if (node.classList && node.classList.contains('card')) {
      const h3 = node.querySelector('h3');
      if (h3) meaningful.unshift(h3.textContent.trim());
    }
    // Sections
    if (node.classList && (node.classList.contains('inn-chain') || node.classList.contains('inn-hoy') || node.classList.contains('inn-narrativo') || node.classList.contains('en-coleccion'))) {
      const h3 = node.querySelector('h3');
      if (h3) meaningful.unshift(h3.textContent.trim());
    }
    // Era in timeline
    if (node.classList && node.classList.contains('era')) {
      const label = node.querySelector('.era-label');
      if (label) meaningful.unshift(label.textContent.trim());
    }
    node = node.parentElement;
  }
  
  // Deduplicate
  const seen = new Set();
  const unique = meaningful.filter(m => { if (seen.has(m)) return false; seen.add(m); return true; });
  return parts.concat(unique).join(' / ');
}

// Tooltip for text selection
const tooltip = document.createElement('div');
tooltip.id = 'ctx-fb-tooltip';
tooltip.textContent = '💬 Comentar selección';
document.body.appendChild(tooltip);

// Overlay dialog
const overlay = document.createElement('div');
overlay.id = 'ctx-fb-overlay';
overlay.addEventListener('click', e => { if (e.target === overlay) closeDialog(); });
document.body.appendChild(overlay);

let selectedText = '';
let contextPath = '';
let currentFeedbackId = null;

function closeDialog() {
  overlay.classList.remove('open');
}

function showDialog(text, path) {
  selectedText = text;
  contextPath = path;
  currentFeedbackId = null;
  overlay.innerHTML = `<div id="ctx-fb-dialog">
    <div class="ctx-fb-head"><h3>💬 Feedback</h3><button class="ctx-fb-close" onclick="document.getElementById('ctx-fb-overlay').classList.remove('open')">✕</button></div>
    <div class="ctx-fb-body" id="ctx-fb-form">
      <div class="ctx-fb-path">${path}</div>
      ${text ? `<div class="ctx-fb-selected">"${text.substring(0,200)}${text.length>200?'...':''}"</div>` : ''}
      <textarea class="ctx-fb-textarea" id="ctx-fb-comment" placeholder="Escribe tu comentario, corrección o sugerencia..."></textarea>
      <button class="ctx-fb-send" id="ctx-fb-submit">Enviar</button>
    </div>
  </div>`;
  overlay.classList.add('open');
  
  document.getElementById('ctx-fb-submit').addEventListener('click', submitFeedback);
  setTimeout(() => document.getElementById('ctx-fb-comment').focus(), 100);
}

async function submitFeedback() {
  const btn = document.getElementById('ctx-fb-submit');
  const comment = document.getElementById('ctx-fb-comment').value.trim();
  if (!comment) return;
  btn.disabled = true;
  btn.textContent = 'Enviando...';
  try {
    const fullComment = selectedText
      ? `Sobre: "${selectedText.substring(0, 500)}"\n\n${comment}`
      : comment;
    const resp = await fetch(SUPABASE_URL + '/rest/v1/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        page: location.pathname,
        context: contextPath,
        comment: fullComment,
        user_agent: navigator.userAgent.substring(0, 200)
      })
    });
    if (resp.ok) {
      const data = await resp.json();
      currentFeedbackId = data[0]?.id;
      document.getElementById('ctx-fb-form').innerHTML = `
        <div class="ctx-fb-thanks">
          <div class="check">✓</div>
          <p>¡Gracias por tu comentario!</p>
        </div>
        <div style="font-size:.78rem;color:#6E6E73;text-align:center;line-height:1.5">Si quieres que te informemos, déjanos tu email:</div>
        <div class="ctx-fb-email-row">
          <input type="email" id="ctx-fb-email" placeholder="tu@email.com">
          <button id="ctx-fb-email-send">Enviar</button>
        </div>
        <div style="text-align:center"><button class="ctx-fb-skip" onclick="document.getElementById('ctx-fb-overlay').classList.remove('open')">No, gracias</button></div>
      `;
      document.getElementById('ctx-fb-email-send').addEventListener('click', submitEmail);
    } else {
      btn.textContent = 'Error — reintentar';
      btn.disabled = false;
    }
  } catch(e) {
    btn.textContent = 'Error — reintentar';
    btn.disabled = false;
  }
}

async function submitEmail() {
  const email = document.getElementById('ctx-fb-email').value.trim();
  if (!email || !currentFeedbackId) return;
  try {
    await fetch(SUPABASE_URL + '/rest/v1/feedback?id=eq.' + currentFeedbackId, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY
      },
      body: JSON.stringify({ email: email })
    });
    document.getElementById('ctx-fb-form').innerHTML = '<div class="ctx-fb-thanks"><div class="check">✓</div><p>Email guardado. ¡Gracias!</p></div>';
    setTimeout(closeDialog, 1500);
  } catch(e) {}
}

function placeTooltipForSelection(sel) {
  const text = sel.toString().trim();
  if (text.length > 2 && text.length < 1000) {
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) return false;
    const left = Math.min(Math.max(rect.left, 8), window.innerWidth - 200);
    const top = Math.min(rect.bottom + 6, window.innerHeight - 50);
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
    tooltip.style.display = 'block';
    tooltip.onclick = () => {
      const path = getContextPath(range.startContainer.parentElement || range.startContainer);
      tooltip.style.display = 'none';
      showDialog(text, path);
      sel.removeAllRanges();
    };
    return true;
  }
  return false;
}

// Desktop: mouse selection
document.addEventListener('mouseup', (e) => {
  if (e.target === tooltip) return;
  const sel = window.getSelection();
  if (!placeTooltipForSelection(sel)) tooltip.style.display = 'none';
});

// Mobile/touch: selection via long-press doesn't fire mouseup reliably,
// so react to selectionchange (debounced) and touchend as a fallback.
let selDebounce = null;
document.addEventListener('selectionchange', () => {
  clearTimeout(selDebounce);
  selDebounce = setTimeout(() => {
    const sel = window.getSelection();
    const text = sel.toString().trim();
    if (text.length < 3) { tooltip.style.display = 'none'; return; }
    placeTooltipForSelection(sel);
  }, 250);
});
document.addEventListener('touchend', (e) => {
  if (e.target === tooltip) return;
  setTimeout(() => {
    const sel = window.getSelection();
    if (!placeTooltipForSelection(sel)) tooltip.style.display = 'none';
  }, 150);
});

// Hide tooltip on scroll/click elsewhere (but not on the tooltip itself)
document.addEventListener('mousedown', (e) => {
  if (e.target !== tooltip) tooltip.style.display = 'none';
});
window.addEventListener('scroll', () => { tooltip.style.display = 'none'; }, {passive:true});

// Floating button for general (non-selection) feedback — always visible, clearly labeled
const btn = document.createElement('button');
btn.id = 'ctx-fb-btn';
btn.title = 'Dejar un comentario';
btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12zM7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z"/></svg><span>Comentar</span>';
btn.addEventListener('click', () => {
  const page = document.title.split('—')[0]?.trim() || 'Página';
  showDialog('', page);
});
document.body.appendChild(btn);

// One-time coachmark explaining both ways to leave feedback (shown once per browser)
try {
  if (!localStorage.getItem('ctx-fb-coach-seen')) {
    const coach = document.createElement('div');
    coach.id = 'ctx-fb-coach';
    coach.innerHTML = 'Selecciona cualquier texto de la página para comentarlo, o pulsa aquí para dejar un comentario general.<button type="button">Entendido</button>';
    document.body.appendChild(coach);
    const dismissCoach = () => {
      coach.classList.remove('show');
      localStorage.setItem('ctx-fb-coach-seen', '1');
      setTimeout(() => coach.remove(), 300);
    };
    setTimeout(() => coach.classList.add('show'), 1200);
    coach.querySelector('button').addEventListener('click', dismissCoach);
    setTimeout(dismissCoach, 9000);
    btn.addEventListener('click', dismissCoach, {once:true});
    document.addEventListener('mouseup', function onFirstSelection(){
      if (document.getSelection().toString().trim().length > 2) {
        dismissCoach();
        document.removeEventListener('mouseup', onFirstSelection);
      }
    });
  }
} catch(e) {}

})();
