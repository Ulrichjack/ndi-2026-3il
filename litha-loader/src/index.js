const LITHA_CSS = `
.litha-overlay{--litha-cafe:#4B2E1F;--litha-crema:#C88A4B;--litha-machine:#1C2331;--litha-machine-clair:#2B3548;--litha-accent:#C9A227;--litha-fond-modal:#111622;--litha-texte:#EDE4D3;--litha-texte-leger:#9AA4B5;--litha-duree:3000ms;position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:1.25rem;background:rgba(8,11,18,.72);backdrop-filter:blur(6px);opacity:0;transition:opacity .25s ease}
.litha-overlay.litha-visible{opacity:1}
.litha-overlay.litha-clair{--litha-fond-modal:#FAF8F5;--litha-texte:#1A1D24;--litha-texte-leger:#525B6C}
.litha-modal{width:100%;max-width:360px;background:var(--litha-fond-modal);color:var(--litha-texte);border:1px solid rgba(201,162,39,.35);border-radius:16px;padding:1.75rem 1.5rem 1.5rem;box-shadow:0 24px 60px rgba(0,0,0,.45);text-align:center;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;transform:translateY(8px) scale(.97);transition:transform .25s ease;outline:none}
.litha-overlay.litha-visible .litha-modal{transform:translateY(0) scale(1)}
.litha-svg{width:210px;height:auto;margin:0 auto .75rem;display:block}
.litha-liquide{transform:translateY(62px);animation:litha-remplir var(--litha-duree) cubic-bezier(.25,.46,.45,.94) forwards}
.litha-overlay.litha-manuel .litha-liquide{animation:none;transition:transform .25s ease}
.litha-overlay.litha-pret .litha-liquide{animation:none;transform:translateY(4px);transition:transform .22s ease}
.litha-jet{opacity:0;animation:litha-couler var(--litha-duree) linear forwards}
.litha-overlay.litha-pret .litha-jet{animation:none;opacity:0}
.litha-goutte{opacity:0;animation:litha-goutte .9s ease-in infinite}
.litha-overlay.litha-pret .litha-goutte{animation:none;opacity:0}
.litha-vapeur{opacity:0;animation:litha-vapeur 2.2s ease-in-out infinite}
.litha-vapeur-2{animation-delay:.6s}
.litha-vapeur-3{animation-delay:1.2s}
.litha-led{animation:litha-pulse 1.1s ease-in-out infinite}
.litha-aiguille{transform-origin:72px 64px;animation:litha-pression 1.6s ease-in-out infinite alternate}
.litha-message{margin:.25rem 0 .35rem;font-size:1.05rem;font-weight:600;color:var(--litha-texte)}
.litha-sous-message{margin:0;font-size:.85rem;color:var(--litha-texte-leger)}
.litha-barre{margin-top:1rem;height:4px;border-radius:999px;background:rgba(142,151,168,.22);overflow:hidden}
.litha-barre-progres{height:100%;width:0%;background:linear-gradient(90deg,var(--litha-cafe),var(--litha-accent));animation:litha-barre var(--litha-duree) linear forwards}
.litha-overlay.litha-pret .litha-barre-progres{animation:none;width:100%;transition:width .2s ease}
@keyframes litha-remplir{0%{transform:translateY(62px)}85%{transform:translateY(6px)}100%{transform:translateY(4px)}}
@keyframes litha-couler{0%{opacity:0}8%{opacity:.95}88%{opacity:.95}100%{opacity:0}}
@keyframes litha-goutte{0%{transform:translateY(0);opacity:0}25%{opacity:.9}100%{transform:translateY(38px);opacity:0}}
@keyframes litha-vapeur{0%{transform:translateY(4px);opacity:0}45%{opacity:.55}100%{transform:translateY(-14px);opacity:0}}
@keyframes litha-pulse{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes litha-pression{0%{transform:rotate(-28deg)}100%{transform:rotate(22deg)}}
@keyframes litha-barre{0%{width:0%}100%{width:100%}}
@media (prefers-reduced-motion:reduce){.litha-liquide{animation:none!important;transform:translateY(18px)}.litha-jet,.litha-goutte,.litha-vapeur,.litha-led,.litha-aiguille{animation:none!important}.litha-barre-progres{animation:none!important;width:70%}.litha-overlay,.litha-modal{transition:none!important}}
`;

let compteurInstances = 0;

function injecterStylesSiAbsents() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('litha-loader-styles')) return;
  const style = document.createElement('style');
  style.id = 'litha-loader-styles';
  style.textContent = LITHA_CSS;
  document.head.appendChild(style);
}

export class LithaLoader {
  constructor(options = {}) {
    this.options = {
      message: 'Votre café coule…',
      sousMessage: 'Litha Espresso · Préparation en cours',
      messagePret: 'Votre café est prêt !',
      couleurCafe: '#4B2E1F',
      couleurCrema: '#C88A4B',
      couleurMachine: '#1C2331',
      couleurAccent: '#C9A227',
      duree: 3000,
      dureeMin: 900,
      theme: 'sombre',
      ...options,
    };

    this.uid = ++compteurInstances;
    this.overlay = null;
    this.elementPrecedent = null;
    this.timerMasquage = null;
  }

  _creerDOM() {
    injecterStylesSiAbsents();
    const clipId = `litha-verre-clip-${this.uid}`;
    const titreId = `litha-titre-${this.uid}`;

    const overlay = document.createElement('div');
    overlay.className = `litha-overlay${this.options.theme === 'clair' ? ' litha-clair' : ''}`;
    overlay.style.setProperty('--litha-cafe', this.options.couleurCafe);
    overlay.style.setProperty('--litha-crema', this.options.couleurCrema);
    overlay.style.setProperty('--litha-machine', this.options.couleurMachine);
    overlay.style.setProperty('--litha-accent', this.options.couleurAccent);
    overlay.style.setProperty('--litha-duree', `${this.options.duree}ms`);

    overlay.innerHTML = `
      <div class="litha-modal" role="dialog" aria-modal="true" aria-labelledby="${titreId}" aria-live="polite" tabindex="-1">
        <svg class="litha-svg" viewBox="0 0 240 245" aria-hidden="true">
          <defs>
            <clipPath id="${clipId}">
              <path d="M 92 146 L 154 146 L 147 200 Q 146 205 141 205 L 105 205 Q 100 205 99 200 Z" />
            </clipPath>
          </defs>

          <!-- Corps arrière machine Litha Espresso -->
          <rect x="44" y="20" width="28" height="192" rx="6" fill="var(--litha-machine)" />
          <rect x="40" y="208" width="160" height="18" rx="6" fill="var(--litha-machine)" />
          <rect x="82" y="206" width="84" height="5" rx="2" fill="var(--litha-accent)" opacity="0.85" />

          <!-- Tête d'extraction -->
          <rect x="44" y="16" width="152" height="68" rx="12" fill="var(--litha-machine)" stroke="var(--litha-accent)" stroke-opacity="0.4" stroke-width="1.5" />
          <rect x="64" y="26" width="114" height="22" rx="4" fill="var(--litha-machine-clair)" stroke="var(--litha-accent)" stroke-opacity="0.6" stroke-width="1" />
          <text x="121" y="41" text-anchor="middle" fill="var(--litha-accent)" font-size="11" font-weight="700" letter-spacing="2.5" font-family="Georgia, serif">LITHA</text>

          <!-- Manomètre & LED -->
          <circle cx="72" cy="64" r="10" fill="#0E1420" stroke="var(--litha-accent)" stroke-width="1.4" />
          <line class="litha-aiguille" x1="72" y1="64" x2="72" y2="56" stroke="var(--litha-accent)" stroke-width="1.6" stroke-linecap="round" />
          <circle cx="72" cy="64" r="2" fill="var(--litha-accent)" />
          <circle class="litha-led" cx="170" cy="64" r="4.5" fill="var(--litha-accent)" />

          <!-- Porte-filtre & becs verseurs -->
          <rect x="98" y="84" width="50" height="15" rx="4" fill="var(--litha-machine-clair)" stroke="var(--litha-accent)" stroke-opacity="0.5" stroke-width="1" />
          <rect x="148" y="87" width="48" height="8" rx="4" fill="var(--litha-machine-clair)" />
          <circle cx="195" cy="91" r="4" fill="var(--litha-accent)" />
          <rect x="112" y="99" width="5" height="9" rx="1.5" fill="var(--litha-accent)" />
          <rect x="129" y="99" width="5" height="9" rx="1.5" fill="var(--litha-accent)" />

          <!-- Filets & gouttes de café -->
          <rect class="litha-jet" x="113" y="108" width="3" height="92" rx="1.5" fill="var(--litha-cafe)" />
          <rect class="litha-jet" x="130" y="108" width="3" height="92" rx="1.5" fill="var(--litha-cafe)" />
          <circle class="litha-goutte" cx="123" cy="112" r="2.2" fill="var(--litha-crema)" />

          <!-- Vapeur -->
          <path class="litha-vapeur" d="M 108 136 Q 103 128 109 120" fill="none" stroke="var(--litha-texte)" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round" />
          <path class="litha-vapeur litha-vapeur-2" d="M 123 134 Q 128 125 122 116" fill="none" stroke="var(--litha-texte)" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round" />
          <path class="litha-vapeur litha-vapeur-3" d="M 138 136 Q 133 128 139 120" fill="none" stroke="var(--litha-texte)" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round" />

          <!-- Liquide dans le verre (masqué au contour intérieur) -->
          <g clip-path="url(#${clipId})">
            <g class="litha-liquide">
              <rect x="88" y="145" width="70" height="64" fill="var(--litha-cafe)" />
              <rect x="88" y="145" width="70" height="7" fill="var(--litha-crema)" />
            </g>
          </g>

          <!-- Contour du verre transparent + anse -->
          <path d="M 89 143 L 157 143 L 149 201 Q 148 207 142 207 L 104 207 Q 98 207 97 201 Z" fill="rgba(255,255,255,0.06)" stroke="var(--litha-texte)" stroke-opacity="0.78" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M 155 155 C 174 155, 174 189, 151 189" fill="none" stroke="var(--litha-texte)" stroke-opacity="0.78" stroke-width="2.2" stroke-linecap="round" />
          <line x1="97" y1="152" x2="103" y2="195" stroke="#FFFFFF" stroke-opacity="0.24" stroke-width="2.5" stroke-linecap="round" />
        </svg>

        <p id="${titreId}" class="litha-message"></p>
        <p class="litha-sous-message"></p>

        <div class="litha-barre" aria-hidden="true">
          <div class="litha-barre-progres"></div>
        </div>
      </div>
    `;

    overlay.querySelector('.litha-message').textContent = this.options.message;
    overlay.querySelector('.litha-sous-message').textContent = this.options.sousMessage;
    return overlay;
  }

  show() {
    if (typeof document === 'undefined') return this;
    clearTimeout(this.timerMasquage);

    if (this.overlay) {
      this.overlay.remove();
    }

    this.elementPrecedent = document.activeElement;
    this.overlay = this._creerDOM();
    document.body.appendChild(this.overlay);

    requestAnimationFrame(() => {
      if (!this.overlay) return;
      this.overlay.classList.add('litha-visible');
      const modal = this.overlay.querySelector('.litha-modal');
      modal?.focus();
    });

    return this;
  }

  setMessage(message, sousMessage) {
    if (!this.overlay) return this;
    const msgEl = this.overlay.querySelector('.litha-message');
    const sousEl = this.overlay.querySelector('.litha-sous-message');
    if (msgEl && message !== undefined) msgEl.textContent = message;
    if (sousEl && sousMessage !== undefined) sousEl.textContent = sousMessage;
    return this;
  }

  setProgress(pourcentage) {
    if (!this.overlay) return this;
    const p = Math.max(0, Math.min(100, Number(pourcentage) || 0));
    this.overlay.classList.add('litha-manuel');
    const liquide = this.overlay.querySelector('.litha-liquide');
    const barre = this.overlay.querySelector('.litha-barre-progres');
    if (liquide) {
      const y = 62 - (p / 100) * 58;
      liquide.style.transform = `translateY(${y}px)`;
    }
    if (barre) {
      barre.style.animation = 'none';
      barre.style.width = `${p}%`;
    }
    return this;
  }

  hide() {
    if (!this.overlay) return Promise.resolve();

    const el = this.overlay;
    el.classList.add('litha-pret');
    if (this.options.messagePret) {
      this.setMessage(this.options.messagePret);
    }

    return new Promise((resolve) => {
      this.timerMasquage = setTimeout(() => {
        el.classList.remove('litha-visible');
        setTimeout(() => {
          el.remove();
          if (this.overlay === el) this.overlay = null;
          if (this.elementPrecedent && typeof this.elementPrecedent.focus === 'function') {
            this.elementPrecedent.focus();
          }
          resolve();
        }, 250);
      }, 260);
    });
  }

  async pendant(promesse) {
    const debut = Date.now();
    this.show();

    try {
      const resultat = await promesse;
      const ecoule = Date.now() - debut;
      if (ecoule < this.options.dureeMin) {
        await new Promise((r) => setTimeout(r, this.options.dureeMin - ecoule));
      }
      return resultat;
    } finally {
      await this.hide();
    }
  }
}

export default LithaLoader;