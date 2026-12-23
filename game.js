    /**
     * ============================================================================
     * NIÑOS ALIMAÑA EN VILLA CHORIZO — MOTOR ISOMÉTRICO 2.5D VOXEL MULTI-ESCENA
     * Paletas cromáticas dedicadas:
     *  - Menú y Modal: Tonos Rosas con contornos Burdeos/Magenta Oscuro (#4a1230)
     *  - Escena 1 (Dormitorio): Gamas Azules Claros con contorno Azul Oscuro (#0d264c)
     *  - Escena 2 (Exterior): Gamas Naranjas Cálidas con contorno Naranja Oscuro (#5c1d05)
     *  - Escena 3 (Colegio): Gamas Esmeralda / Pizarra y Crema Escolar (#113226)
     * ============================================================================
     */

    // ==================== 1. GESTOR PERSISTENTE MULTI-HTML ====================
    const VillaChorizoStorage = {
      STORAGE_KEY: 'villa_chorizo_save_v1',

      encodePayload(dataObj) {
        const json = JSON.stringify(dataObj);
        const bytes = new TextEncoder().encode(json);
        let binString = '';
        for (let i = 0; i < bytes.length; i++) {
          binString += String.fromCharCode(bytes[i]);
        }
        return btoa(binString)
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/, '');
      },

      decodePayload(encodedStr) {
        try {
          let b64 = encodedStr.replace(/-/g, '+').replace(/_/g, '/');
          while (b64.length % 4) b64 += '=';
          const binString = atob(b64);
          const bytes = new Uint8Array(binString.length);
          for (let i = 0; i < binString.length; i++) {
            bytes[i] = binString.charCodeAt(i);
          }
          const json = new TextDecoder().decode(bytes);
          return JSON.parse(json);
        } catch (err) {
          return null;
        }
      },

      save(stateData) {
        const payload = {
          version: 4,
          nombre: stateData.nombre,
          custom: {
            skin: stateData.custom.skin,
            head: stateData.custom.head,
            face: stateData.custom.face,
            hairColor: stateData.custom.hairColor,
            hairLength: stateData.custom.hairLength
          },
          inventario: stateData.inventario || [],
          estadoMisiones: stateData.estadoMisiones || {
            dormitorioCompletado: false,
            angustiasAsustada: false,
            tobyDistraido: false,
            pepitoHablado: false,
            colegioAlcanzado: false,
            pizarraBorrada: false,
            taquillaAbierta: false,
            recreoAlcanzado: false
          },
          escenaActual: stateData.escenaActual || 'dormitorio',
          timestamp: new Date().toISOString()
        };

        try {
          localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
        } catch (e) {}

        const encodedToken = this.encodePayload(payload);
        try {
          window.history.replaceState(payload, '', `?save=${encodedToken}`);
        } catch (e) {}

        return { payload, encodedToken };
      },

      load() {
        try {
          const params = new URLSearchParams(window.location.search);
          const urlSave = params.get('save');
          if (urlSave) {
            const decoded = this.decodePayload(urlSave);
            if (decoded && decoded.nombre) {
              try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(decoded)); } catch (e) {}
              return decoded;
            }
          }
        } catch (e) {}

        try {
          const raw = localStorage.getItem(this.STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.nombre) return parsed;
          }
        } catch (e) {}

        return null;
      }
    };

    // ==================== 2. CATÁLOGO DE PERSONALIZACIÓN Y OBJETOS ====================
    const SKIN_TONES = [
      { id: 'classic', name: 'Clásico', top: '#f5cfa8', left: '#e0b489', right: '#bd9066' },
      { id: 'light',   name: 'Pálido',  top: '#ffe8d6', left: '#f2d0b6', right: '#cfa88c' },
      { id: 'tanned',  name: 'Moreno',  top: '#d49a6a', left: '#b87f50', right: '#946137' },
      { id: 'dark',    name: 'Oscuro',  top: '#8c583a', left: '#734429', right: '#54301b' },
      { id: 'zombie',  name: 'Zombi',   top: '#78b865', left: '#5e994d', right: '#447536' },
      { id: 'alien',   name: 'Marciano',top: '#60c5f2', left: '#45a6d4', right: '#2f82ab' }
    ];

    const FACE_STYLES = [
      { id: 'boy_happy',   name: 'Niño Pícaro',   gender: 'boy',  eyelashes: false, freckles: false, blush: false, browTilt: 0 },
      { id: 'girl_lashes', name: 'Niña Pestañas', gender: 'girl', eyelashes: true,  freckles: false, blush: true,  browTilt: 0 },
      { id: 'girl_freckle',name: 'Niña Pecas',    gender: 'girl', eyelashes: true,  freckles: true,  blush: true,  browTilt: 0 },
      { id: 'rascal_brow', name: 'Alimaña Serio', gender: 'boy',  eyelashes: false, freckles: false, blush: false, browTilt: 1 }
    ];

    const HAIR_COLORS = [
      { id: 'brown',   name: 'Castaño', top: '#6e4226', left: '#543019', right: '#3b200f' },
      { id: 'blonde',  name: 'Rubio',   top: '#fde047', left: '#eab308', right: '#ca8a04' },
      { id: 'black',   name: 'Negro',   top: '#334155', left: '#1e293b', right: '#0f172a' },
      { id: 'redhead', name: 'Pelirrojo',top: '#ea580c', left: '#c2410c', right: '#9a3412' },
      { id: 'pink',    name: 'Chicle',  top: '#f472b6', left: '#db2777', right: '#9d174d' },
      { id: 'blue',    name: 'Azulón',  top: '#38bdf8', left: '#0284c7', right: '#0369a1' },
      { id: 'green',   name: 'Verde',   top: '#4ade80', left: '#16a34a', right: '#15803d' },
      { id: 'white',   name: 'Blanco',  top: '#f8fafc', left: '#cbd5e1', right: '#94a3b8' }
    ];

    const HAIR_STYLES = [
      { id: 'short',    name: 'Corto' },
      { id: 'medium',   name: 'Media Melena' },
      { id: 'long',     name: 'Pelo Largo' },
      { id: 'pigtails', name: 'Coletas' }
    ];

    const CRAZY_HEADS = [
      { id: 'normal',   name: 'Tu Pelo' },
      { id: 'chorizo',  name: 'Chorizo' },
      { id: 'tnt',      name: 'Bloque TNT' },
      { id: 'tv',       name: 'Tele Retro' },
      { id: 'pumpkin',  name: 'Calabaza' },
      { id: 'fishbowl', name: 'Pecera' }
    ];

    const MASTER_ITEMS = [
      {
        id: 'duck',
        name: 'Pato de Goma',
        desc: 'Pato de Goma amarillo (chirría fuerte)',
        gx: 5.5, gy: 1.75,
        pickupLine: '¡Un pato de goma amarillo! Ideal para distraer perros hambrientos.'
      },
      {
        id: 'screw',
        name: 'Tornillo Gigante',
        desc: 'Tornillo oxidado ideal para hacer palanca en puertas',
        gx: 6.45, gy: 1.75,
        pickupLine: '¡Un tornillo gigante! Con esto hago palanca hasta en la puerta de un castillo.'
      },
      {
        id: 'sponge',
        name: 'Esponja Multiusos',
        desc: 'Esponja amarilla capaz de borrar pizarras enteras',
        gx: 5.5, gy: 2.35,
        pickupLine: '¡Una esponja amarilla! Borra hasta los castigos de la pizarra.'
      },
      {
        id: 'poop',
        name: 'Caca de Broma',
        desc: 'Caca de goma ultrarrealista de tienda de bromas',
        gx: 6.45, gy: 2.35,
        pickupLine: '¡La legendaria caca de broma! A Doña Angustias le va a dar un patatús.'
      }
    ];

    // Estado global
    const gameState = {
      phase: 'menu',
      currentScene: 'dormitorio',
      playerName: 'Jaimito',
      faceId: 'boy_happy',
      skinId: 'classic',
      hairColorId: 'brown',
      hairStyleId: 'short',
      headId: 'normal',
      soundEnabled: true,
      inventory: [],
      selectedSlot: 0,
      missionFlags: {
        dormitorioCompletado: false,
        angustiasAsustada: false,
        tobyDistraido: false,
        pepitoHablado: false,
        aulaAbsurdaCompletada: false,
        colegioAlcanzado: false,
        pizarraBorrada: false,
        taquillaAbierta: false,
        recreoAlcanzado: false,
        puertaPatioAbierta: false,
        campanaTocada: false,
        misionFuetsAceptada: false,
        fuetsEncontrados: 0
      },
      player: {
        gx: 2.5,
        gy: 5.5,
        speed: 4.0,
        walkCycle: 0,
        facingAngle: 0,
        isMoving: false
      },
      camera: { x: 0, y: 0 },
      preview: { angle: 0.45, autoRotate: true }
    };

    
// ==================== 3. SINTETIZADOR DE AUDIO RETRO ====================
    class RetroSound {
      constructor() { this.ctx = null; }
      init() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      }
      playTone(freq, type = 'square', duration = 0.1, vol = 0.1, slideFreq = null) {
        if (!gameState.soundEnabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideFreq) osc.frequency.exponentialRampToValueAtTime(slideFreq, now + duration);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
      }
      click() { this.playTone(540, 'square', 0.06, 0.08); }
      step()  { this.playTone(135 + Math.random() * 25, 'triangle', 0.045, 0.035); }
      pickup() {
        this.playTone(523.25, 'square', 0.08, 0.11);
        setTimeout(() => this.playTone(659.25, 'square', 0.08, 0.11), 65);
        setTimeout(() => this.playTone(783.99, 'square', 0.13, 0.11), 130);
      }
      squeak() {
        this.playTone(720, 'sine', 0.14, 0.16, 1280);
        setTimeout(() => this.playTone(980, 'triangle', 0.18, 0.15, 580), 110);
      }
      splat() {
        this.playTone(190, 'sawtooth', 0.18, 0.15, 65);
        setTimeout(() => this.playTone(660, 'square', 0.12, 0.12, 990), 180);
        setTimeout(() => this.playTone(880, 'square', 0.16, 0.12, 1180), 300);
      }
      bark() {
        this.playTone(260, 'sawtooth', 0.09, 0.12, 180);
        setTimeout(() => this.playTone(310, 'sawtooth', 0.11, 0.12, 200), 110);
      }
      wipe() {
        this.playTone(380, 'triangle', 0.12, 0.12, 620);
        setTimeout(() => this.playTone(620, 'triangle', 0.12, 0.12, 340), 110);
        setTimeout(() => this.playTone(440, 'triangle', 0.14, 0.12, 740), 220);
      }
      wrench() {
        this.playTone(310, 'sawtooth', 0.08, 0.12, 480);
        setTimeout(() => this.playTone(480, 'square', 0.1, 0.12, 620), 90);
        setTimeout(() => this.playTone(760, 'triangle', 0.18, 0.13), 180);
      }
      schoolBell() {
        for (let i = 0; i < 6; i++) {
          setTimeout(() => this.playTone(i % 2 === 0 ? 1174.66 : 987.77, 'square', 0.09, 0.12), i * 75);
        }
      }
      fanfare() {
        [523.25, 659.25, 783.99, 1046.50].forEach((n, idx) => {
          setTimeout(() => this.playTone(n, 'square', 0.14, 0.11), idx * 95);
        });
      }
      doorOpen() {
        this.playTone(220, 'sawtooth', 0.15, 0.1);
        setTimeout(() => this.playTone(330, 'triangle', 0.2, 0.1), 110);
      }
      locked() {
        this.playTone(150, 'sawtooth', 0.12, 0.1);
        setTimeout(() => this.playTone(120, 'sawtooth', 0.14, 0.1), 110);
      }
    
      clank() {
        this.playTone(320, 'sawtooth', 0.09, 0.14, 140);
        setTimeout(() => this.playTone(680, 'square', 0.14, 0.13, 980), 110);
      }

      zeldaFanfare() {
        // Musiquilla cutre tipo Zelda al conseguir el Fuet (Da-da-da-DAAA!)
        if (!gameState.soundEnabled) return;
        this.init();
        const notes = [
          { f: 523.25, t: 0,    d: 0.12 },
          { f: 554.37, t: 130,  d: 0.12 },
          { f: 587.33, t: 260,  d: 0.12 },
          { f: 659.25, t: 400,  d: 0.68 }
        ];
        notes.forEach(n => {
          setTimeout(() => this.playTone(n.f, 'sawtooth', n.d, 0.14), n.t);
        });
      }

      bell() {
        this.playTone(987.77, 'sine', 0.35, 0.18);
        setTimeout(() => this.playTone(1318.51, 'sine', 0.45, 0.16), 90);
        setTimeout(() => this.playTone(987.77, 'sine', 0.40, 0.14), 260);
        setTimeout(() => this.playTone(1318.51, 'sine', 0.55, 0.14), 350);
      }
    }

    const sfx = new RetroSound();

    
// ==================== 3B. CONSTRUCTOR DE ICONOS PIXEL-ART (CERO EMOJIS) ====================
    const PIXEL_ICON_MATRICES = {
      play: {
        w: 8, h: 8,
        pal: { W: '#ffffff', K: '#1e1b2e' },
        rows: [
          'KK......',
          'KWKK....',
          'KWWWK...',
          'KWWWWKK.',
          'KWWWWKK.',
          'KWWWK...',
          'KWKK....',
          'KK......'
        ]
      },
      arrow_right: {
        w: 8, h: 8,
        pal: { Y: '#fde047', O: '#ea580c', K: '#431407' },
        rows: [
          '...KK...',
          '...KYK..',
          'KKKKYYK.',
          'KYYYYYYK',
          'KOOOOOOK',
          'KKKKOOK.',
          '...KOK..',
          '...KK...'
        ]
      },
      arrow_left: {
        w: 8, h: 8,
        pal: { W: '#ffffff', K: '#1e1b2e' },
        rows: [
          '...KK...',
          '..KWK...',
          '.KWWKKKK',
          'KWWWWWWK',
          'KWWWWWWK',
          '.KWWKKKK',
          '..KWK...',
          '...KK...'
        ]
      },
      arrow_up: {
        w: 8, h: 8,
        pal: { W: '#ffffff', K: '#1e1b2e' },
        rows: [
          '...KK...',
          '..KWWK..',
          '.KWWWWK.',
          'KWWWWWWK',
          'KKKWWKKK',
          '..KWWK..',
          '..KWWK..',
          '..KKKK..'
        ]
      },
      arrow_down: {
        w: 8, h: 8,
        pal: { W: '#ffffff', K: '#1e1b2e' },
        rows: [
          '..KKKK..',
          '..KWWK..',
          '..KWWK..',
          'KKKWWKKK',
          'KWWWWWWK',
          '.KWWWWK.',
          '..KWWK..',
          '...KK...'
        ]
      },
      rotate_left: {
        w: 10, h: 10,
        pal: { W: '#ffffff', K: '#1e1b2e' },
        rows: [
          '..KKKKKK..',
          '.KWWWWWWK.',
          'KWKK..KKWK',
          'KWK....KWK',
          'KWK..KKKK.',
          'KWK..KWWK.',
          'KWKK..KWK.',
          '.KWWKKKWK.',
          '..KKKKKK..',
          '..........'
        ]
      },
      rotate_right: {
        w: 10, h: 10,
        pal: { W: '#ffffff', K: '#1e1b2e' },
        rows: [
          '..KKKKKK..',
          '.KWWWWWWK.',
          'KWKK..KKWK',
          'KWK....KWK',
          '.KKKK..KWK',
          '.KWWK..KWK',
          '.KWK..KKWK',
          '.KWKKKWWK.',
          '..KKKKKK..',
          '..........'
        ]
      },
      dice: {
        w: 10, h: 10,
        pal: { W: '#ffffff', S: '#fbcfe8', K: '#4a1230', D: '#e11d74' },
        rows: [
          '.KKKKKKKK.',
          'KWWWWWWWWK',
          'KWDDWWDDWK',
          'KWDDWWDDWK',
          'KWWWDDWWWK',
          'KWWWDDWWWK',
          'KWDDWWDDWK',
          'KWDDWWDDWK',
          'KSSSSSSSSK',
          '.KKKKKKKK.'
        ]
      },
      boy: {
        w: 10, h: 10,
        pal: { H: '#543019', S: '#f5cfa8', E: '#1d4ed8', B: '#3b82f6', K: '#4a1230' },
        rows: [
          '.KKKKKKKK.',
          'KHHHHHHHHK',
          'KHHHHHHHHK',
          'KSSSSSSSSK',
          'KSEESSESSK',
          'KSSSSSSSSK',
          '.KSSSSSSK.',
          '.KKKKKKKK.',
          'KBBBBBBBBK',
          'KKKKKKKKKK'
        ]
      },
      girl: {
        w: 10, h: 10,
        pal: { H: '#ea580c', R: '#e11d74', S: '#ffe8d6', E: '#1d4ed8', P: '#f43f8e', K: '#4a1230' },
        rows: [
          '.KKKKKKKK.',
          'KHHHHHHHHK',
          'KRHHHHHHRK',
          'KHSSSSSSHK',
          'KHSEESESHK',
          'KHSSSSSSHK',
          'KHKSSSSKHK',
          '.KKKKKKKK.',
          'KPPPPPPPPK',
          'KKKKKKKKKK'
        ]
      },
      house: {
        w: 12, h: 12,
        pal: { R: '#e11d74', L: '#ff85b8', W: '#fff7ed', D: '#9a3412', B: '#38bdf8', K: '#0f172a' },
        rows: [
          '.....KK.....',
          '....KRRK....',
          '...KRRRRK...',
          '..KRRRRRRK..',
          '.KRRRRRRRRK.',
          'KLLLLLLLLLLK',
          '.KWWWWWWWWK.',
          '.KWBBWWDDWK.',
          '.KWBBWWDDWK.',
          '.KWWWWWDDWK.',
          '.KWWWWWDDWK.',
          '.KKKKKKKKKK.'
        ]
      },
      town: {
        w: 12, h: 12,
        pal: { R: '#ea580c', Y: '#fde047', W: '#ffedd5', D: '#7c2d12', K: '#431407' },
        rows: [
          '..KKKK......',
          '.KRRRRK.KKKK',
          'KRRRRRRKYYYY',
          '.KWWWWKYYYYY',
          '.KWDDWK.KWWK',
          '.KWWWWK.KDDK',
          'KKKKKKKKKKKK',
          'KDDDDDDDDDDK',
          'KDDYYDDYYDDK',
          'KDDDDDDDDDDK',
          'KKKKKKKKKKKK',
          '............'
        ]
      },
      school: {
        w: 12, h: 12,
        pal: { Y: '#fde047', R: '#dc2626', W: '#fed7aa', B: '#38bdf8', D: '#7c2d12', K: '#431407' },
        rows: [
          '....KKKK....',
          '....KYYK....',
          '....KYYK....',
          '.KKKKKKKKKK.',
          'KRRRRRRRRRRK',
          'KWWWWWWWWWWK',
          'KWBBWDDWBBWK',
          'KWBBWDDWBBWK',
          'KWWWWDDWWWWK',
          'KWWWWDDWWWWK',
          'KKKKKKKKKKKK',
          '............'
        ]
      },
      churro: {
        w: 12, h: 12,
        pal: { Y: '#facc15', O: '#ea580c', B: '#7c2d12', W: '#ffffff', K: '#431407' },
        rows: [
          '..KKKKKKKK..',
          '.KYYYYYYYYK.',
          'KYOOOOOOOOYK',
          'KYOOKKKKOOYK',
          'KYOKWWWWKOYK',
          'KYOKWWWWKOYK',
          'KYOOKKKKOOYK',
          'KYOOOOOOOOYK',
          '.KBBBBBBBBK.',
          '..KKKKKKKK..',
          '............',
          '............'
        ]
      },
      candy: {
        w: 12, h: 12,
        pal: { P: '#f43f8e', Y: '#fde047', W: '#ffffff', K: '#4a1230' },
        rows: [
          'KK........KK',
          'KPK..KK..KPK',
          'KPPKKYYKKPPK',
          '.KPPYYYYPPK.',
          '.KPYYWWYYPK.',
          '.KPYYWWYYPK.',
          '.KPPYYYYPPK.',
          'KPPKKYYKKPPK',
          'KPK..KK..KPK',
          'KK........KK',
          '............',
          '............'
        ]
      },
      fountain: {
        w: 12, h: 12,
        pal: { B: '#38bdf8', L: '#bae6fd', S: '#fed7aa', D: '#ea580c', K: '#431407' },
        rows: [
          '....KLLK....',
          '..KLKBBKLK..',
          '.KL.KSSK.LK.',
          '....KSSK....',
          '..KKKKKKKK..',
          '.KBBBBBBBBK.',
          'KSSSSSSSSSSK',
          'KDDDDDDDDDDK',
          '.KKKKKKKKKK.',
          '............',
          '............',
          '............'
        ]
      },
      backpack: {
        w: 12, h: 12,
        pal: { Y: '#fbbf24', O: '#d97706', R: '#e11d74', K: '#0d264c' },
        rows: [
          '...KKKKKK...',
          '..KYYYYYYK..',
          '.KYYYYYYYYK.',
          '.KYRRRRRRYK.',
          '.KYYYYYYYYK.',
          '.KYKKKKKKYK.',
          '.KYKYYYYKYK.',
          '.KYKYYYYKYK.',
          '.KYKKKKKKYK.',
          '.KOOOOOOOOK.',
          '..KKKKKKKK..',
          '............'
        ]
      },
      door: {
        w: 12, h: 12,
        pal: { B: '#7dd3fc', D: '#0284c7', Y: '#fde047', K: '#0d264c' },
        rows: [
          '..KKKKKKKK..',
          '..KBBBBBBK..',
          '..KBDDDDDK..',
          '..KBDDDDDK..',
          '..KBBBBBBK..',
          '..KBBBBYYK..',
          '..KBBBBYYK..',
          '..KBBBBBBK..',
          '..KBDDDDDK..',
          '..KBDDDDDK..',
          '..KKKKKKKK..',
          '............'
        ]
      },
      lock: {
        w: 12, h: 12,
        pal: { S: '#cbd5e1', Y: '#fbbf24', O: '#d97706', K: '#0f172a' },
        rows: [
          '...KKKKKK...',
          '..KSSSSSSK..',
          '..KSKKKKISK.'.replace('I','S'),
          '..KSK..KSK..',
          '.KKKKKKKKKK.',
          '.KYYYYYYYYK.',
          '.KYYYKKYYYK.',
          '.KYYYKKYYYK.',
          '.KYYYYYYYYK.',
          '.KOOOOOOOOK.',
          '.KKKKKKKKKK.',
          '............'
        ]
      },
      bed: {
        w: 12, h: 12,
        pal: { W: '#ffffff', B: '#38bdf8', D: '#0284c7', K: '#0d264c' },
        rows: [
          '............',
          'KK..........',
          'KWK.........',
          'KWWKKKKKKK..',
          'KWWWBBBBBBK.',
          'KWWWBBBBBBBK',
          'KDDDDDDDDDDK',
          'KKKKKKKKKKKK',
          'KK........KK',
          'KK........KK',
          '............',
          '............'
        ]
      },
      hand: {
        w: 12, h: 12,
        pal: { S: '#f5cfa8', D: '#bd9066', K: '#0f172a' },
        rows: [
          '....KKKK....',
          '...KSSSSK...',
          '..KSSSSSSK..',
          '.KKSSSSSSKK.',
          'KSSSSSSSSSSK',
          'KSSSSSSSSSSK',
          'KSSSSSSSSSSK',
          '.KSSSSSSSSK.',
          '.KDDDDDDDDK.',
          '..KKKKKKKK..',
          '............',
          '............'
        ]
      },
      poop: {
        w: 12, h: 12,
        pal: { B: '#92400e', D: '#78350f', W: '#ffffff', K: '#451a03' },
        rows: [
          '.....KK.....',
          '....KBBK....',
          '...KBBBBK...',
          '..KBBBBBBK..',
          '.KBBBBBBBBK.',
          '.KBWKBWBBBK.',
          'KBBBBBBBBBBK',
          'KDDDDDDDDDDK',
          '.KKKKKKKKKK.',
          '............',
          '............',
          '............'
        ]
      },
      duck: {
        w: 12, h: 12,
        pal: { Y: '#fde047', O: '#fb923c', B: '#0f172a', K: '#431407' },
        rows: [
          '....KKKK....',
          '...KYYYYK...',
          '..KYYBYYKK..',
          '..KYYYYYOOK.',
          '...KYYYYKK..',
          '.KKKKKKKK...',
          'KYYYYYYYYK..',
          'KYYYYYYYYK..',
          '.KKKKKKKK...',
          '............',
          '............',
          '............'
        ]
      },
      sponge: {
        w: 12, h: 12,
        pal: { Y: '#fef08a', O: '#eab308', H: '#a16207', K: '#113226' },
        rows: [
          '............',
          '.KKKKKKKKKK.',
          'KYYYYYYYYYYK',
          'KYYHYYYYHYYK',
          'KYYYYYHYYYYK',
          'KYYHYYYYHYYK',
          'KOOOOOOOOOOK',
          'KOOOOOOOOOOK',
          '.KKKKKKKKKK.',
          '............',
          '............',
          '............'
        ]
      },
      screw: {
        w: 12, h: 12,
        pal: { W: '#ffffff', B: '#bae6fd', S: '#60a5fa', K: '#113226' },
        rows: [
          '..KKKKKKKK..',
          '.KWWWWWWWWK.',
          '.KBBBBBBBBK.',
          '..KKKKKKKK..',
          '....KBBK....',
          '....KSSK....',
          '....KBBK....',
          '....KSSK....',
          '....KBBK....',
          '.....KK.....',
          '............',
          '............'
        ]
      },
      bell: {
        w: 12, h: 12,
        pal: { Y: '#fde047', O: '#f59e0b', R: '#ef4444', K: '#113226' },
        rows: [
          '....KKKK....',
          '...KYYYYK...',
          '..KYYYYYYK..',
          '..KYYYYYYK..',
          '.KYYYYYYYYK.',
          '.KOOOOOOOOK.',
          'KOOOOOOOOOOK',
          'KKKKKKKKKKKK',
          '....KRRK....',
          '.....KK.....',
          '............',
          '............'
        ]
      },
      dog: {
        w: 12, h: 12,
        pal: { O: '#ea580c', D: '#9a3412', Y: '#fde047', W: '#ffffff', K: '#431407' },
        rows: [
          '.KK......KK.',
          'KDDK....KDDK',
          'KDDKKKKKKDDK',
          '.KOOOOOOOOO.',
          '.KOWKOOOWKO.',
          '.KOOOOOOOOO.',
          '.KOOOKKKOOO.',
          '..KYYYYYYK..',
          '..KDDDDDDK..',
          '...KKKKKK...',
          '............',
          '............'
        ]
      },
      kid: {
        w: 12, h: 12,
        pal: { H: '#1e293b', S: '#f5cfa8', W: '#ffffff', Y: '#fde047', K: '#431407' },
        rows: [
          '..KKKKKKKK..',
          '.KHHHHHHHHK.',
          '.KSSSSSSSSK.',
          '.KSWWKSWWKK.',
          '.KSSSSSSSSK.',
          '.KSSKKKKSSK.',
          '..KKKKKKKK..',
          '.KYYYYYYYYK.',
          '.KYYYYYYYYK.',
          '.KKKKKKKKKK.',
          '............',
          '............'
        ]
      },
      chat: {
        w: 12, h: 12,
        pal: { W: '#ffffff', P: '#e11d74', K: '#0f172a' },
        rows: [
          '.KKKKKKKKKK.',
          'KWWWWWWWWWWK',
          'KWWWWWWWWWWK',
          'KWPPWPPWPPWK',
          'KWWWWWWWWWWK',
          'KWWWWWWWWWWK',
          'KWWWWWWWWWWK',
          '.KKKWWWWKKK.',
          '...KWWKK....',
          '...KKK......',
          '............',
          '............'
        ]
      },
      sound_on: {
        w: 12, h: 12,
        pal: { W: '#ffffff', B: '#7dd3fc', K: '#0f172a' },
        rows: [
          '....KK..KK..',
          '...KWK.KBBK.',
          '.KKWWK.K..K.',
          'KWWWWK.K.KBK',
          'KWWWWK.K.KBK',
          'KWWWWK.K.KBK',
          '.KKWWK.K..K.',
          '...KWK.KBBK.',
          '....KK..KK..',
          '............',
          '............',
          '............'
        ]
      },
      sound_off: {
        w: 12, h: 12,
        pal: { W: '#ffffff', R: '#f43f5e', K: '#0f172a' },
        rows: [
          '....KK......',
          '...KWK.KK.KK',
          '.KKWWK.KRRRK',
          'KWWWWK..KRK.',
          'KWWWWK..KRK.',
          'KWWWWK.KRRRK',
          '.KKWWK.KK.KK',
          '...KWK......',
          '....KK......',
          '............',
          '............',
          '............'
        ]
      },
      gear: {
        w: 12, h: 12,
        pal: { W: '#ffffff', S: '#cbd5e1', K: '#0f172a' },
        rows: [
          '....KKKK....',
          '..KKWWWWKK..',
          '.KWWWWWWWWK.',
          '.KWWKKKKWWK.',
          'KWWK....KWWK',
          'KWWK....KWWK',
          '.KWWKKKKWWK.',
          '.KWWWWWWWWK.',
          '..KKSSSSKK..',
          '....KKKK....',
          '............',
          '............'
        ]
      },
      joystick: {
        w: 12, h: 12,
        pal: { R: '#e11d74', P: '#ff94c3', S: '#cbd5e1', D: '#334155', K: '#0f172a' },
        rows: [
          '....KKKK....',
          '...KRRRRK...',
          '...KRPPPK...',
          '...KRRRRK...',
          '....KSSK....',
          '....KSSK....',
          '..KKKKKKKK..',
          '.KDDDDDDDDK.',
          'KDDDDDDDDDDK',
          'KKKKKKKKKKKK',
          '............',
          '............'
        ]
      }
    };

    function buildPixelIcon(name, sizeClass = '') {
      const spec = PIXEL_ICON_MATRICES[name] || PIXEL_ICON_MATRICES.hand;
      let rects = '';
      for (let y = 0; y < spec.rows.length; y++) {
        const row = spec.rows[y];
        for (let x = 0; x < row.length; x++) {
          const ch = row[x];
          if (ch !== '.' && spec.pal[ch]) {
            rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${spec.pal[ch]}"/>`;
          }
        }
      }
      return `<svg class="px-icon ${sizeClass}" viewBox="0 0 ${spec.w} ${spec.h}" aria-hidden="true">${rects}</svg>`;
    }

    
// ==================== 4. MOTOR ISOMÉTRICO 2.5D CON CONTORNOS TEMÁTICOS ====================
    const ISO_TILE_W = 68;
    const ISO_TILE_H = 34;
    const ISO_Z_UNIT = 34;

    function isoProject(gx, gy, gz, originX, originY, scale = 1) {
      const sx = originX + (gx - gy) * (ISO_TILE_W * 0.5) * scale;
      const sy = originY + (gx + gy) * (ISO_TILE_H * 0.5) * scale - gz * ISO_Z_UNIT * scale;
      return { x: sx, y: sy };
    }

    function screenToGrid(sx, sy, originX, originY, scale = 1) {
      const dx = (sx - originX) / ((ISO_TILE_W * 0.5) * scale);
      const dy = (sy - originY) / ((ISO_TILE_H * 0.5) * scale);
      return {
        gx: (dx + dy) * 0.5,
        gy: (dy - dx) * 0.5
      };
    }

    function drawIsoTile(ctx, gx, gy, gz, originX, originY, scale, fillColor, strokeColor = '#0d264c') {
      const p0 = isoProject(gx, gy, gz, originX, originY, scale);
      const p1 = isoProject(gx + 1, gy, gz, originX, originY, scale);
      const p2 = isoProject(gx + 1, gy + 1, gz, originX, originY, scale);
      const p3 = isoProject(gx, gy + 1, gz, originX, originY, scale);

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      if (strokeColor) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = Math.max(1.1, 1.3 * scale);
        ctx.stroke();
      }
    }

    function drawIsoBox(ctx, gx, gy, gz, sx, sy, sz, originX, originY, scale, colors, strokeColor = '#0d264c') {
      if (ISO.rec === ctx) {
        const flat = gz < 0.1 && sz <= 0.16;
        if (!flat) {
          isoItem(gx, gx + sx, gy, gy + sy, gz, gz + sz,
            () => drawIsoBox(ctx, gx, gy, gz, sx, sy, sz, originX, originY, scale, colors, strokeColor));
          return;
        }
      }
      const p001 = isoProject(gx,      gy,      gz + sz, originX, originY, scale);
      const p101 = isoProject(gx + sx, gy,      gz + sz, originX, originY, scale);
      const p111 = isoProject(gx + sx, gy + sy, gz + sz, originX, originY, scale);
      const p011 = isoProject(gx,      gy + sy, gz + sz, originX, originY, scale);

      const p100 = isoProject(gx + sx, gy,      gz, originX, originY, scale);
      const p110 = isoProject(gx + sx, gy + sy, gz, originX, originY, scale);
      const p010 = isoProject(gx,      gy + sy, gz, originX, originY, scale);

      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1.2, 1.45 * scale);

      // Cara Izquierda (+Y)
      ctx.beginPath();
      ctx.moveTo(p011.x, p011.y);
      ctx.lineTo(p111.x, p111.y);
      ctx.lineTo(p110.x, p110.y);
      ctx.lineTo(p010.x, p010.y);
      ctx.closePath();
      ctx.fillStyle = colors.left;
      ctx.fill();
      if (strokeColor) { ctx.strokeStyle = strokeColor; ctx.stroke(); }

      // Cara Derecha (+X)
      ctx.beginPath();
      ctx.moveTo(p111.x, p111.y);
      ctx.lineTo(p101.x, p101.y);
      ctx.lineTo(p100.x, p100.y);
      ctx.lineTo(p110.x, p110.y);
      ctx.closePath();
      ctx.fillStyle = colors.right;
      ctx.fill();
      if (strokeColor) { ctx.strokeStyle = strokeColor; ctx.stroke(); }

      if (sz > 0.45) {
        const shade = ctx.createLinearGradient(0, p011.y, 0, p110.y);
        shade.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
        shade.addColorStop(1, 'rgba(50, 10, 50, 0.20)');
        ctx.fillStyle = shade;
        ctx.beginPath();
        [p011, p111, p101, p100, p110, p010].forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
        ctx.closePath();
        ctx.fill();
      }

      // Cara Superior (+Z)
      ctx.beginPath();
      ctx.moveTo(p001.x, p001.y);
      ctx.lineTo(p101.x, p101.y);
      ctx.lineTo(p111.x, p111.y);
      ctx.lineTo(p011.x, p011.y);
      ctx.closePath();
      ctx.fillStyle = colors.top;
      ctx.fill();
      if (strokeColor) { ctx.strokeStyle = strokeColor; ctx.stroke(); }
    }

    function drawIsoRotatedBox(ctx, cx, cy, gz, sx, sy, sz, angle, originX, originY, scale, colors, strokeColor = '#1e293b') {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const hx = sx * 0.5;
      const hy = sy * 0.5;

      function rotPt(lx, ly, lz) {
        const rx = cx + lx * cos - ly * sin;
        const ry = cy + lx * sin + ly * cos;
        return isoProject(rx, ry, lz, originX, originY, scale);
      }

      const v = [
        rotPt(-hx, -hy, gz),
        rotPt( hx, -hy, gz),
        rotPt( hx,  hy, gz),
        rotPt(-hx,  hy, gz),
        rotPt(-hx, -hy, gz + sz),
        rotPt( hx, -hy, gz + sz),
        rotPt( hx,  hy, gz + sz),
        rotPt(-hx,  hy, gz + sz)
      ];

      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1.2, 1.45 * scale);

      const faces = [
        { id: 'right', idx: [0, 1, 5, 4], nx:  sin, ny: -cos, color: colors.right },
        { id: 'front', idx: [1, 2, 6, 5], nx:  cos, ny:  sin, color: colors.right },
        { id: 'left',  idx: [2, 3, 7, 6], nx: -sin, ny:  cos, color: colors.left  },
        { id: 'back',  idx: [3, 0, 4, 7], nx: -cos, ny: -sin, color: colors.left  }
      ];

      const visibleFaces = faces
        .map(f => ({ ...f, facing: f.nx + f.ny }))
        .filter(f => f.facing > 0.001)
        .sort((a, b) => a.facing - b.facing);

      visibleFaces.forEach(f => {
        ctx.beginPath();
        ctx.moveTo(v[f.idx[0]].x, v[f.idx[0]].y);
        ctx.lineTo(v[f.idx[1]].x, v[f.idx[1]].y);
        ctx.lineTo(v[f.idx[2]].x, v[f.idx[2]].y);
        ctx.lineTo(v[f.idx[3]].x, v[f.idx[3]].y);
        ctx.closePath();
        ctx.fillStyle = f.color;
        ctx.fill();
        if (strokeColor) {
          ctx.strokeStyle = strokeColor;
          ctx.stroke();
        }
      });

      ctx.beginPath();
      ctx.moveTo(v[4].x, v[4].y);
      ctx.lineTo(v[5].x, v[5].y);
      ctx.lineTo(v[6].x, v[6].y);
      ctx.lineTo(v[7].x, v[7].y);
      ctx.closePath();
      ctx.fillStyle = colors.top;
      ctx.fill();
      if (strokeColor) {
        ctx.strokeStyle = strokeColor;
        ctx.stroke();
      }

      return { v, rotPt, visibleFaces };
    }

    function drawOrientedFaceDetails(ctx, rotPt, hx, hy, gz, sz, faceStyle, hairColor, headId, scale) {
      function mapUV(u, v) {
        return rotPt(hx + 0.014, u * hy * 0.78, gz + sz * v);
      }

      const eyes = [
        { u0: -0.68, u1: -0.18 },
        { u0:  0.18, u1:  0.68 }
      ];

      eyes.forEach((eye, idx) => {
        const pBL = mapUV(eye.u0, 0.42);
        const pBR = mapUV(eye.u1, 0.42);
        const pTR = mapUV(eye.u1, 0.56);
        const pTL = mapUV(eye.u0, 0.56);

        ctx.beginPath();
        ctx.moveTo(pBL.x, pBL.y);
        ctx.lineTo(pBR.x, pBR.y);
        ctx.lineTo(pTR.x, pTR.y);
        ctx.lineTo(pTL.x, pTL.y);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        const qBL = mapUV(eye.u0 + 0.14, 0.42);
        const qBR = mapUV(eye.u1 - 0.06, 0.42);
        const qTR = mapUV(eye.u1 - 0.06, 0.55);
        const qTL = mapUV(eye.u0 + 0.14, 0.55);

        ctx.beginPath();
        ctx.moveTo(qBL.x, qBL.y);
        ctx.lineTo(qBR.x, qBR.y);
        ctx.lineTo(qTR.x, qTR.y);
        ctx.lineTo(qTL.x, qTL.y);
        ctx.closePath();
        ctx.fillStyle = idx === 0 ? '#1d4ed8' : '#0f172a';
        ctx.fill();

        if (faceStyle.eyelashes) {
          const lashA = mapUV(idx === 0 ? eye.u0 - 0.14 : eye.u1 + 0.14, 0.58);
          const lashB = mapUV(idx === 0 ? eye.u0 : eye.u1, 0.54);
          ctx.beginPath();
          ctx.moveTo(lashA.x, lashA.y);
          ctx.lineTo(lashB.x, lashB.y);
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = Math.max(1.5, 2 * scale);
          ctx.stroke();
        }
      });

      const b1L = mapUV(-0.72, faceStyle.browTilt ? 0.60 : 0.63);
      const b1R = mapUV(-0.16, faceStyle.browTilt ? 0.55 : 0.63);
      const b2L = mapUV( 0.16, faceStyle.browTilt ? 0.55 : 0.63);
      const b2R = mapUV( 0.72, faceStyle.browTilt ? 0.60 : 0.63);
      ctx.beginPath();
      ctx.moveTo(b1L.x, b1L.y); ctx.lineTo(b1R.x, b1R.y);
      ctx.moveTo(b2L.x, b2L.y); ctx.lineTo(b2R.x, b2R.y);
      ctx.strokeStyle = hairColor.right;
      ctx.lineWidth = Math.max(1.5, 2.1 * scale);
      ctx.stroke();

      if (faceStyle.blush) {
        [-0.58, 0.58].forEach(cu => {
          const cPt = mapUV(cu, 0.32);
          ctx.fillStyle = 'rgba(244, 63, 94, 0.48)';
          ctx.beginPath();
          ctx.arc(cPt.x, cPt.y, 2.6 * scale, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (faceStyle.freckles) {
        [-0.64, -0.44, 0.44, 0.64].forEach((fu, i) => {
          const fPt = mapUV(fu, i % 2 === 0 ? 0.34 : 0.28);
          ctx.fillStyle = '#9a3412';
          ctx.fillRect(fPt.x - 1, fPt.y - 1, 2 * scale, 2 * scale);
        });
      }

      const m1 = mapUV(-0.32, 0.22);
      const m2 = mapUV( 0.00, 0.17);
      const m3 = mapUV( 0.34, 0.23);
      ctx.beginPath();
      ctx.moveTo(m1.x, m1.y);
      ctx.lineTo(m2.x, m2.y);
      ctx.lineTo(m3.x, m3.y);
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = Math.max(1.6, 2.2 * scale);
      ctx.stroke();

      if (headId === 'normal') {
        const fBL = mapUV(-0.98, 0.76);
        const fBR = mapUV( 0.98, 0.76);
        const fTR = mapUV( 0.98, 0.99);
        const fTL = mapUV(-0.98, 0.99);
        ctx.beginPath();
        ctx.moveTo(fBL.x, fBL.y);
        ctx.lineTo(fBR.x, fBR.y);
        ctx.lineTo(fTR.x, fTR.y);
        ctx.lineTo(fTL.x, fTL.y);
        ctx.closePath();
        ctx.fillStyle = hairColor.left;
        ctx.fill();
      }
    }

    function drawIsoItem(ctx, itemId, gx, gy, gz, originX, originY, scale, bobOffset = 0, strokeColor = '#0d264c') {
      const z = gz + bobOffset;
      if (itemId === 'duck') {
        drawIsoBox(ctx, gx - 0.16, gy - 0.16, z, 0.32, 0.32, 0.22, originX, originY, scale, {
          top: '#fde047', left: '#eab308', right: '#ca8a04'
        }, strokeColor);
        drawIsoBox(ctx, gx - 0.12, gy - 0.04, z + 0.22, 0.22, 0.22, 0.20, originX, originY, scale, {
          top: '#fef08a', left: '#facc15', right: '#ca8a04'
        }, strokeColor);
        drawIsoBox(ctx, gx - 0.07, gy + 0.16, z + 0.25, 0.14, 0.12, 0.08, originX, originY, scale, {
          top: '#fb923c', left: '#ea580c', right: '#c2410c'
        }, strokeColor);
      } else if (itemId === 'screw') {
        drawIsoBox(ctx, gx - 0.09, gy - 0.09, z, 0.18, 0.18, 0.36, originX, originY, scale, {
          top: '#e0f2fe', left: '#93c5fd', right: '#60a5fa'
        }, strokeColor);
        drawIsoBox(ctx, gx - 0.20, gy - 0.20, z + 0.34, 0.40, 0.40, 0.12, originX, originY, scale, {
          top: '#ffffff', left: '#bae6fd', right: '#7dd3fc'
        }, strokeColor);
      } else if (itemId === 'sponge') {
        drawIsoBox(ctx, gx - 0.22, gy - 0.16, z, 0.44, 0.32, 0.22, originX, originY, scale, {
          top: '#fef08a', left: '#eab308', right: '#ca8a04'
        }, strokeColor);
        const pHole = isoProject(gx, gy, z + 0.22, originX, originY, scale);
        ctx.fillStyle = '#a16207';
        ctx.beginPath();
        ctx.arc(pHole.x - 4 * scale, pHole.y, 2.5 * scale, 0, Math.PI * 2);
        ctx.arc(pHole.x + 5 * scale, pHole.y + 1 * scale, 2 * scale, 0, Math.PI * 2);
        ctx.fill();
      } else if (itemId === 'poop') {
        drawIsoBox(ctx, gx - 0.22, gy - 0.22, z, 0.44, 0.44, 0.13, originX, originY, scale, {
          top: '#92400e', left: '#78350f', right: '#451a03'
        }, strokeColor);
        drawIsoBox(ctx, gx - 0.15, gy - 0.15, z + 0.13, 0.30, 0.30, 0.12, originX, originY, scale, {
          top: '#a16207', left: '#78350f', right: '#451a03'
        }, strokeColor);
        drawIsoBox(ctx, gx - 0.08, gy - 0.08, z + 0.25, 0.16, 0.16, 0.11, originX, originY, scale, {
          top: '#b45309', left: '#92400e', right: '#78350f'
        }, strokeColor);
      } else if (itemId === 'fuet') {
        drawIsoBox(ctx, gx - 0.26, gy - 0.08, z + 0.06, 0.52, 0.16, 0.16, originX, originY, scale, {
          top: '#f8fafc', left: '#cbd5e1', right: '#94a3b8'
        }, strokeColor);
        drawIsoBox(ctx, gx - 0.22, gy - 0.06, z + 0.08, 0.44, 0.12, 0.12, originX, originY, scale, {
          top: '#b91c1c', left: '#991b1b', right: '#7f1d1d'
        }, strokeColor);
        drawIsoBox(ctx, gx + 0.24, gy - 0.05, z + 0.10, 0.08, 0.10, 0.08, originX, originY, scale, {
          top: '#fde047', left: '#eab308', right: '#ca8a04'
        }, strokeColor);
      } else if (itemId === 'worm') {
        drawIsoBox(ctx, gx - 0.18, gy - 0.06, z + 0.04, 0.16, 0.12, 0.10, originX, originY, scale, {
          top: '#f9a8d4', left: '#f472b6', right: '#db2777'
        }, strokeColor);
        drawIsoBox(ctx, gx - 0.02, gy - 0.04, z + 0.08, 0.16, 0.12, 0.10, originX, originY, scale, {
          top: '#fbcfe8', left: '#f472b6', right: '#db2777'
        }, strokeColor);
        drawIsoBox(ctx, gx + 0.12, gy - 0.06, z + 0.04, 0.12, 0.12, 0.10, originX, originY, scale, {
          top: '#f9a8d4', left: '#ec4899', right: '#be185d'
        }, strokeColor);
      }
    }

    /**
     * Dibuja al Profesor Don Escobón: una escoba voxel auténtica (palo de madera, cabezal y cerdas,
     * sin ojos ni cara ni extremidades) que se balancea suavemente al hablar
     */
    function drawIsoBroomProfessor(ctx, gx, gy, gz, originX, originY, scale, animTime, strokeColor = '#064e3b') {
      const pShadow = isoProject(gx, gy, gz + 0.01, originX, originY, scale);
      ctx.fillStyle = 'rgba(6, 78, 59, 0.30)';
      ctx.beginPath();
      ctx.ellipse(pShadow.x, pShadow.y, 17 * scale, 8.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      const tilt = Math.sin(animTime * 4.5) * 0.07;
      const hop = Math.abs(Math.sin(animTime * 4.5)) * 0.04;

      // Cerdas de barrer (base apoyada en el suelo)
      drawIsoBox(ctx, gx - 0.24 + tilt * 0.3, gy - 0.13, gz + hop, 0.48, 0.26, 0.34, originX, originY, scale, {
        top: '#fde047', left: '#eab308', right: '#ca8a04'
      }, strokeColor);

      // Surcos verticales de las cerdas en la cara frontal
      const bristleL = isoProject(gx - 0.14 + tilt * 0.3, gy + 0.13, gz + 0.02 + hop, originX, originY, scale);
      const bristleLTop = isoProject(gx - 0.14 + tilt * 0.3, gy + 0.13, gz + 0.31 + hop, originX, originY, scale);
      const bristleR = isoProject(gx + 0.06 + tilt * 0.3, gy + 0.13, gz + 0.02 + hop, originX, originY, scale);
      const bristleRTop = isoProject(gx + 0.06 + tilt * 0.3, gy + 0.13, gz + 0.31 + hop, originX, originY, scale);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = Math.max(1.1, 1.3 * scale);
      ctx.beginPath();
      ctx.moveTo(bristleL.x, bristleL.y); ctx.lineTo(bristleLTop.x, bristleLTop.y);
      ctx.moveTo(bristleR.x, bristleR.y); ctx.lineTo(bristleRTop.x, bristleRTop.y);
      ctx.stroke();

      // Cabezal de madera de la escoba
      drawIsoBox(ctx, gx - 0.26 + tilt * 0.45, gy - 0.15, gz + 0.34 + hop, 0.52, 0.30, 0.14, originX, originY, scale, {
        top: '#f97316', left: '#ea580c', right: '#c2410c'
      }, strokeColor);

      // Palo largo de madera (segmentado en 3 tramos para simular inclinación al hablar)
      drawIsoBox(ctx, gx - 0.05 + tilt * 0.65, gy - 0.05, gz + 0.48 + hop, 0.10, 0.10, 0.52, originX, originY, scale, {
        top: '#fed7aa', left: '#fdba74', right: '#fb923c'
      }, strokeColor);
      drawIsoBox(ctx, gx - 0.05 + tilt * 0.95, gy - 0.05, gz + 1.00 + hop, 0.10, 0.10, 0.52, originX, originY, scale, {
        top: '#fed7aa', left: '#fdba74', right: '#fb923c'
      }, strokeColor);
      drawIsoBox(ctx, gx - 0.05 + tilt * 1.25, gy - 0.05, gz + 1.52 + hop, 0.10, 0.10, 0.46, originX, originY, scale, {
        top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
      }, strokeColor);

      // Capuchón rojo para colgar en la punta superior del palo
      drawIsoBox(ctx, gx - 0.06 + tilt * 1.4, gy - 0.06, gz + 1.98 + hop, 0.12, 0.12, 0.10, originX, originY, scale, {
        top: '#f43f5e', left: '#e11d48', right: '#be123c'
      }, strokeColor);
    }

    function drawIsoCharacter(ctx, options) {
      if (ISO.rec === ctx) {
        const { gx, gy, gz, hero } = options;
        isoItem(gx - 0.29, gx + 0.29, gy - 0.29, gy + 0.29, gz, gz + 1.6,
          () => drawIsoCharacter(ctx, options), { group: true, hero });
        return;
      }
      const {
        gx, gy, gz,
        originX, originY,
        scale = 1,
        skinId = 'classic',
        faceId = 'boy_happy',
        hairColorId = 'brown',
        hairStyleId = 'short',
        headId = 'normal',
        angle = 0,
        walkCycle = 0,
        showShadow = true,
        strokeColor = '#0d264c',
        customOutfit = null
      } = options;

      const skin = SKIN_TONES.find(s => s.id === skinId) || SKIN_TONES[0];
      const faceStyle = FACE_STYLES.find(f => f.id === faceId) || FACE_STYLES[0];
      const hairColor = HAIR_COLORS.find(h => h.id === hairColorId) || HAIR_COLORS[0];

      const swing = Math.sin(walkCycle) * 0.11;
      const bob = Math.abs(Math.sin(walkCycle)) * 0.06;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      function localOffset(lx, ly) {
        return {
          x: gx + lx * cos - ly * sin,
          y: gy + lx * sin + ly * cos
        };
      }

      if (showShadow) {
        const pShadow = isoProject(gx, gy, gz + 0.01, originX, originY, scale);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(pShadow.x, pShadow.y, 18 * scale, 9 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const pantsColors = customOutfit ? customOutfit.pants : { top: '#3b82f6', left: '#2563eb', right: '#1d4ed8' };
      const legPosL = localOffset(swing, -0.11);
      const legPosR = localOffset(-swing, 0.11);
      const legs = [
        { pos: legPosL, depth: legPosL.x + legPosL.y },
        { pos: legPosR, depth: legPosR.x + legPosR.y }
      ].sort((a, b) => a.depth - b.depth);

      legs.forEach(leg => {
        drawIsoRotatedBox(ctx, leg.pos.x, leg.pos.y, gz, 0.18, 0.18, 0.42, angle, originX, originY, scale, pantsColors, strokeColor);
      });

      const shirtColors = customOutfit ? customOutfit.shirt : { top: '#f43f5e', left: '#e11d48', right: '#be123c' };
      const torsoZ = gz + 0.42 + bob;
      const bodyParts = [];

      bodyParts.push({
        depth: gx + gy,
        draw: () => drawIsoRotatedBox(ctx, gx, gy, torsoZ, 0.28, 0.42, 0.50, angle, originX, originY, scale, shirtColors, strokeColor)
      });

      if (!customOutfit || customOutfit.hasBackpack) {
        const bpColors = customOutfit && customOutfit.backpack ? customOutfit.backpack : { top: '#fbbf24', left: '#f59e0b', right: '#d97706' };
        const bpPos = localOffset(-0.21, 0);
        bodyParts.push({
          depth: bpPos.x + bpPos.y,
          draw: () => drawIsoRotatedBox(ctx, bpPos.x, bpPos.y, torsoZ + 0.08, 0.14, 0.30, 0.36, angle, originX, originY, scale, bpColors, strokeColor)
        });
      }

      const armPosL = localOffset(-swing, -0.29);
      const armPosR = localOffset(swing, 0.29);
      bodyParts.push({
        depth: armPosL.x + armPosL.y,
        draw: () => drawIsoRotatedBox(ctx, armPosL.x, armPosL.y, torsoZ + 0.04, 0.16, 0.15, 0.44, angle, originX, originY, scale, skin, strokeColor)
      });
      bodyParts.push({
        depth: armPosR.x + armPosR.y,
        draw: () => drawIsoRotatedBox(ctx, armPosR.x, armPosR.y, torsoZ + 0.04, 0.16, 0.15, 0.44, angle, originX, originY, scale, skin, strokeColor)
      });

      bodyParts.sort((a, b) => a.depth - b.depth);
      bodyParts.forEach(bp => bp.draw());

      const headZ = torsoZ + 0.50;
      const headSize = 0.48;
      const halfH = headSize * 0.5;
      const isFacingCamera = (cos + sin) > -0.18;

      if (headId === 'chorizo') {
        const tie1 = localOffset(0, -0.29);
        const tie2 = localOffset(0,  0.29);
        const headParts = [
          { depth: gx + gy, draw: () => drawIsoRotatedBox(ctx, gx, gy, headZ, 0.48, 0.48, 0.52, angle, originX, originY, scale, { top: '#dc2626', left: '#b91c1c', right: '#991b1b' }, strokeColor) },
          { depth: tie1.x + tie1.y, draw: () => drawIsoRotatedBox(ctx, tie1.x, tie1.y, headZ + 0.16, 0.14, 0.10, 0.18, angle, originX, originY, scale, { top: '#fef08a', left: '#eab308', right: '#ca8a04' }, strokeColor) },
          { depth: tie2.x + tie2.y, draw: () => drawIsoRotatedBox(ctx, tie2.x, tie2.y, headZ + 0.16, 0.14, 0.10, 0.18, angle, originX, originY, scale, { top: '#fef08a', left: '#eab308', right: '#ca8a04' }, strokeColor) }
        ];
        headParts.sort((a, b) => a.depth - b.depth).forEach(p => p.draw());
        const fatPt = localOffset(0.08, 0.06);
        const pFat = isoProject(fatPt.x, fatPt.y, headZ + 0.53, originX, originY, scale);
        ctx.fillStyle = '#fecaca';
        ctx.beginPath();
        ctx.arc(pFat.x, pFat.y, 4 * scale, 0, Math.PI * 2);
        ctx.fill();
      } else if (headId === 'tnt') {
        drawIsoRotatedBox(ctx, gx, gy, headZ, 0.48, 0.48, 0.48, angle, originX, originY, scale, {
          top: '#ef4444', left: '#dc2626', right: '#b91c1c'
        }, strokeColor);
        drawIsoRotatedBox(ctx, gx, gy, headZ + 0.15, 0.50, 0.50, 0.18, angle, originX, originY, scale, {
          top: '#ffffff', left: '#f1f5f9', right: '#cbd5e1'
        }, strokeColor);
        const pTnt = isoProject(gx, gy, headZ + 0.24, originX, originY, scale);
        ctx.fillStyle = '#000';
        ctx.font = `bold ${Math.max(8, Math.round(10 * scale))}px "Press Start 2P", monospace`;
        ctx.textAlign = 'center';
        ctx.fillText('TNT', pTnt.x, pTnt.y + 4 * scale);
      } else if (headId === 'tv') {
        const scrPos = localOffset(0.05, 0);
        const ant1 = localOffset(-0.05, -0.10);
        const ant2 = localOffset(-0.05,  0.10);
        const tvParts = [
          { depth: gx + gy, draw: () => drawIsoRotatedBox(ctx, gx, gy, headZ, 0.50, 0.54, 0.48, angle, originX, originY, scale, { top: '#64748b', left: '#475569', right: '#334155' }, strokeColor) }
        ];
        if (isFacingCamera) {
          tvParts.push({
            depth: scrPos.x + scrPos.y + 0.1,
            draw: () => drawIsoRotatedBox(ctx, scrPos.x, scrPos.y, headZ + 0.08, 0.44, 0.40, 0.32, angle, originX, originY, scale, { top: '#7dd3fc', left: '#38bdf8', right: '#0284c7' }, strokeColor)
          });
        }
        tvParts.sort((a, b) => a.depth - b.depth).forEach(p => p.draw());
        drawIsoRotatedBox(ctx, ant1.x, ant1.y, headZ + 0.48, 0.05, 0.05, 0.20, angle, originX, originY, scale, { top: '#cbd5e1', left: '#94a3b8', right: '#64748b' }, strokeColor);
        drawIsoRotatedBox(ctx, ant2.x, ant2.y, headZ + 0.48, 0.05, 0.05, 0.20, angle, originX, originY, scale, { top: '#cbd5e1', left: '#94a3b8', right: '#64748b' }, strokeColor);
      } else if (headId === 'pumpkin') {
        drawIsoRotatedBox(ctx, gx, gy, headZ, 0.50, 0.50, 0.48, angle, originX, originY, scale, {
          top: '#fb923c', left: '#f97316', right: '#ea580c'
        }, strokeColor);
        drawIsoRotatedBox(ctx, gx, gy, headZ + 0.48, 0.12, 0.12, 0.12, angle, originX, originY, scale, {
          top: '#65a30d', left: '#4d7c0f', right: '#3f6212'
        }, strokeColor);
      } else if (headId === 'fishbowl') {
        drawIsoRotatedBox(ctx, gx, gy, headZ, 0.50, 0.50, 0.48, angle, originX, originY, scale, {
          top: 'rgba(224, 242, 254, 0.85)', left: 'rgba(186, 230, 253, 0.8)', right: 'rgba(125, 211, 252, 0.8)'
        }, strokeColor);
        const fishPos = localOffset(Math.sin(walkCycle * 0.5) * 0.06, Math.cos(walkCycle * 0.5) * 0.06);
        drawIsoRotatedBox(ctx, fishPos.x, fishPos.y, headZ + 0.18, 0.16, 0.12, 0.12, angle, originX, originY, scale, {
          top: '#fb923c', left: '#f97316', right: '#ea580c'
        }, strokeColor);
      } else {
        const headItems = [];

        headItems.push({
          depth: gx + gy,
          draw: () => {
            const headBox = drawIsoRotatedBox(ctx, gx, gy, headZ, headSize, headSize, headSize, angle, originX, originY, scale, skin, strokeColor);
            if (isFacingCamera) {
              drawOrientedFaceDetails(ctx, headBox.rotPt, halfH, halfH, headZ, headSize, faceStyle, hairColor, headId, scale);
            }
          }
        });

        if (hairStyleId === 'short') {
          const backHair = localOffset(-0.23, 0);
          headItems.push({
            depth: backHair.x + backHair.y,
            draw: () => drawIsoRotatedBox(ctx, backHair.x, backHair.y, headZ + 0.12, 0.10, headSize + 0.03, 0.36, angle, originX, originY, scale, hairColor, strokeColor)
          });
        } else if (hairStyleId === 'medium') {
          const backHair = localOffset(-0.23, 0);
          const sideL = localOffset(-0.04, -0.26);
          const sideR = localOffset(-0.04,  0.26);
          headItems.push({
            depth: backHair.x + backHair.y,
            draw: () => drawIsoRotatedBox(ctx, backHair.x, backHair.y, headZ - 0.06, 0.12, headSize + 0.06, 0.54, angle, originX, originY, scale, hairColor, strokeColor)
          });
          headItems.push({
            depth: sideL.x + sideL.y,
            draw: () => drawIsoRotatedBox(ctx, sideL.x, sideL.y, headZ - 0.04, 0.28, 0.08, 0.50, angle, originX, originY, scale, hairColor, strokeColor)
          });
          headItems.push({
            depth: sideR.x + sideR.y,
            draw: () => drawIsoRotatedBox(ctx, sideR.x, sideR.y, headZ - 0.04, 0.28, 0.08, 0.50, angle, originX, originY, scale, hairColor, strokeColor)
          });
        } else if (hairStyleId === 'long') {
          const backHair = localOffset(-0.24, 0);
          const sideL = localOffset(-0.02, -0.26);
          const sideR = localOffset(-0.02,  0.26);
          headItems.push({
            depth: backHair.x + backHair.y,
            draw: () => drawIsoRotatedBox(ctx, backHair.x, backHair.y, headZ - 0.28, 0.13, headSize + 0.08, 0.76, angle, originX, originY, scale, hairColor, strokeColor)
          });
          headItems.push({
            depth: sideL.x + sideL.y,
            draw: () => drawIsoRotatedBox(ctx, sideL.x, sideL.y, headZ - 0.22, 0.32, 0.08, 0.68, angle, originX, originY, scale, hairColor, strokeColor)
          });
          headItems.push({
            depth: sideR.x + sideR.y,
            draw: () => drawIsoRotatedBox(ctx, sideR.x, sideR.y, headZ - 0.22, 0.32, 0.08, 0.68, angle, originX, originY, scale, hairColor, strokeColor)
          });
        } else if (hairStyleId === 'pigtails') {
          const backHair = localOffset(-0.23, 0);
          const pigL = localOffset(-0.08, -0.33);
          const pigR = localOffset(-0.08,  0.33);
          headItems.push({
            depth: backHair.x + backHair.y,
            draw: () => drawIsoRotatedBox(ctx, backHair.x, backHair.y, headZ + 0.12, 0.10, headSize + 0.03, 0.36, angle, originX, originY, scale, hairColor, strokeColor)
          });
          headItems.push({
            depth: pigL.x + pigL.y,
            draw: () => {
              drawIsoRotatedBox(ctx, pigL.x, pigL.y, headZ - 0.08, 0.15, 0.15, 0.44, angle, originX, originY, scale, hairColor, strokeColor);
              drawIsoRotatedBox(ctx, pigL.x, pigL.y, headZ + 0.34, 0.17, 0.17, 0.08, angle, originX, originY, scale, { top: '#f43f5e', left: '#e11d48', right: '#be123c' }, strokeColor);
            }
          });
          headItems.push({
            depth: pigR.x + pigR.y,
            draw: () => {
              drawIsoRotatedBox(ctx, pigR.x, pigR.y, headZ - 0.08, 0.15, 0.15, 0.44, angle, originX, originY, scale, hairColor, strokeColor);
              drawIsoRotatedBox(ctx, pigR.x, pigR.y, headZ + 0.34, 0.17, 0.17, 0.08, angle, originX, originY, scale, { top: '#f43f5e', left: '#e11d48', right: '#be123c' }, strokeColor);
            }
          });
        }

        headItems.sort((a, b) => a.depth - b.depth);
        headItems.forEach(item => item.draw());

        drawIsoRotatedBox(ctx, gx, gy, headZ + headSize - 0.02, headSize + 0.04, headSize + 0.04, 0.12, angle, originX, originY, scale, hairColor, strokeColor);
      }
    }

    function drawPortraitHead2D(ctx, w, h, skinId, faceId, hairColorId, hairStyleId, headId) {
      ctx.clearRect(0, 0, w, h);
      const skin = SKIN_TONES.find(s => s.id === skinId) || SKIN_TONES[0];
      const face = FACE_STYLES.find(f => f.id === faceId) || FACE_STYLES[0];
      const hair = HAIR_COLORS.find(c => c.id === hairColorId) || HAIR_COLORS[0];

      ctx.fillStyle = '#2b091b';
      ctx.fillRect(0, 0, w, h);

      const m = 10;
      const bw = w - m * 2;
      const bh = h - m * 2;

      if (headId === 'chorizo') {
        ctx.fillStyle = '#dc2626'; ctx.fillRect(m, m + 4, bw, bh - 8);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(4, h / 2 - 6, 8, 12); ctx.fillRect(w - 12, h / 2 - 6, 8, 12);
        ctx.fillStyle = '#fecaca'; ctx.fillRect(m + 8, m + 12, 8, 8); ctx.fillRect(m + 24, m + 22, 10, 8);
      } else if (headId === 'tnt') {
        ctx.fillStyle = '#ef4444'; ctx.fillRect(m, m, bw, bh);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(m, m + 12, bw, 18);
        ctx.fillStyle = '#000'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
        ctx.fillText('TNT', w / 2, m + 25);
      } else if (headId === 'tv') {
        ctx.fillStyle = '#475569'; ctx.fillRect(m - 2, m + 2, bw + 4, bh - 2);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(m + 4, m + 8, bw - 8, bh - 16);
      } else if (headId === 'pumpkin') {
        ctx.fillStyle = '#f97316'; ctx.fillRect(m, m + 2, bw, bh - 2);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(m + 8, m + 16, 8, 8); ctx.fillRect(m + 26, m + 16, 8, 8);
      } else if (headId === 'fishbowl') {
        ctx.fillStyle = '#bae6fd'; ctx.fillRect(m, m, bw, bh);
        ctx.fillStyle = '#f97316'; ctx.fillRect(m + 14, m + 20, 14, 10);
      } else {
        if (hairStyleId === 'pigtails') {
          ctx.fillStyle = hair.left;
          ctx.fillRect(m - 6, m + 14, 8, 26);
          ctx.fillRect(w - m - 2, m + 14, 8, 26);
        } else if (hairStyleId === 'long' || hairStyleId === 'medium') {
          ctx.fillStyle = hair.left;
          ctx.fillRect(m - 3, m + 10, bw + 6, hairStyleId === 'long' ? bh : bh - 6);
        }
        ctx.fillStyle = skin.top;
        ctx.fillRect(m, m, bw, bh);
        ctx.fillStyle = hair.top;
        ctx.fillRect(m, m, bw, 11);
        ctx.fillRect(m + 6, m + 11, 10, 5);
        ctx.fillStyle = '#fff';
        ctx.fillRect(m + 7, m + 19, 10, 8);
        ctx.fillRect(m + 27, m + 19, 10, 8);
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(m + 11, m + 19, 6, 8);
        ctx.fillRect(m + 31, m + 19, 6, 8);
        if (face.blush) {
          ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
          ctx.fillRect(m + 6, m + 28, 7, 4);
          ctx.fillRect(m + 31, m + 28, 7, 4);
        }
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(m + 15, m + 34, 14, 4);
      }
    }

    
// ==================== 4B. ORDEN ISOMÉTRICO POR VOLUMEN, SOMBRAS, ETIQUETAS Y COLISIÓN ====================
    const PLAYER_R = 0.3;
    const ISO = { rec: null, queue: [], labels: [], solids: [], alpha: new Map(), origin: null, viewW: 0, viewH: 0, fillText: null, overlaps: [] };

    function isoItem(x0, x1, y0, y1, z0, z1, draw, extra) {
      ISO.queue.push({ x0, x1, y0, y1, z0, z1, draw, ...extra });
    }

    function isoGroup(ctx, x0, x1, y0, y1, z0, z1, fn, extra) {
      if (ISO.rec !== ctx) return fn();
      isoItem(x0, x1, y0, y1, z0, z1, fn, extra);
    }

    function isoBegin(ctx, originX, originY, scale, viewW, viewH) {
      ISO.rec = ctx;
      ISO.queue = [];
      ISO.labels = [];
      ISO.origin = { originX, originY, scale };
      ISO.viewW = viewW;
      ISO.viewH = viewH;
      ctx.fillText = (text, x, y) => {
        const last = ISO.labels[ISO.labels.length - 1];
        const label = { text, x, y, font: ctx.font, color: ctx.fillStyle };
        if (last && last.text === text && Math.abs(last.x - x) < 4 && Math.abs(last.y - y) < 4) ISO.labels[ISO.labels.length - 1] = label;
        else ISO.labels.push(label);
      };
    }

    function screenHit(a, b) {
      const e = 0.002;
      return a.x0 - a.y1 < b.x1 - b.y0 - e && b.x0 - b.y1 < a.x1 - a.y0 - e &&
             a.x0 - a.z1 < b.x1 - b.z0 - e && b.x0 - b.z1 < a.x1 - a.z0 - e &&
             a.y0 - a.z1 < b.y1 - b.z0 - e && b.y0 - b.z1 < a.y1 - a.z0 - e;
    }

    const depthSum = (a) => a.x0 + a.x1 + a.y0 + a.y1 + a.z0 + a.z1;

    function isBehind(a, b) {
      const e = 0.002;
      if (a.x1 <= b.x0 + e) return true;
      if (b.x1 <= a.x0 + e) return false;
      if (a.y1 <= b.y0 + e) return true;
      if (b.y1 <= a.y0 + e) return false;
      if (a.z1 <= b.z0 + e) return true;
      if (b.z1 <= a.z0 + e) return false;
      ISO.overlaps.push([a, b]);
      return depthSum(a) < depthSum(b);
    }

    function isoSort(items) {
      const n = items.length;
      const after = items.map(() => []);
      const pending = new Array(n).fill(0);
      ISO.overlaps = [];
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (!screenHit(items[i], items[j])) continue;
          const [f, s] = isBehind(items[i], items[j]) ? [i, j] : [j, i];
          after[f].push(s);
          pending[s]++;
        }
      }
      const left = new Set(items.map((_, i) => i));
      const order = [];
      while (left.size) {
        let best = -1, bestKey = Infinity;
        for (const i of left) {
          const key = depthSum(items[i]) + pending[i] * 1000;
          if (key < bestKey) { bestKey = key; best = i; }
        }
        left.delete(best);
        order.push(items[best]);
        after[best].forEach(j => pending[j]--);
      }
      return order;
    }

    function groundShadow(ctx, q) {
      const { originX, originY, scale } = ISO.origin;
      const d = Math.min(0.45, q.z1 * 0.2);
      const pts = [[q.x0, q.y1], [q.x0 + d, q.y1 + d], [q.x1 + d, q.y1 + d], [q.x1 + d, q.y0 + d], [q.x1, q.y0], [q.x1, q.y1]];
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        const p = isoProject(x, y, 0.01, originX, originY, scale);
        i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fill();
    }

    function isoFlush(ctx) {
      if (ISO.rec !== ctx) return;
      ISO.rec = null;
      delete ctx.fillText;

      ISO.solids = ISO.queue.filter(q => !q.group && q.z0 < 1.5 && q.z1 > 0.14);

      ctx.fillStyle = 'rgba(20, 8, 30, 0.16)';
      ISO.solids.forEach(q => { if (q.z0 < 0.05 && q.z1 > 0.4 && q.x0 >= 0 && q.y0 >= 0) groundShadow(ctx, q); });
      drawPuffs(ctx);

      const order = isoSort(ISO.queue);
      const hero = order.find(q => q.hero);
      order.forEach(q => {
        let alpha = 1;
        if (!q.group) {
          const hides = hero && q.z1 > 0.9 && screenHit(hero, q) && isBehind(hero, q);
          const key = `${q.x0},${q.y0},${q.z0},${q.x1},${q.y1}`;
          const cur = ISO.alpha.has(key) ? ISO.alpha.get(key) : 1;
          alpha = cur + ((hides ? 0.3 : 1) - cur) * 0.18;
          ISO.alpha.set(key, alpha);
        }
        ctx.globalAlpha = alpha;
        q.draw();
        ctx.globalAlpha = 1;
      });
    }

    function isoDrawLabels(ctx) {
      const placed = [];
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ISO.labels.sort((a, b) => b.y - a.y).forEach(l => {
        const size = Math.max(9, parseFloat((l.font.match(/([\d.]+)px/) || [0, 10])[1]));
        ctx.font = `bold ${size}px "Press Start 2P", monospace`;
        const w = ctx.measureText(l.text).width + 10;
        const h = size + 8;
        if (l.x + w / 2 < 0 || l.x - w / 2 > ISO.viewW || l.y < -h || l.y > ISO.viewH + h) return;
        const x = Math.max(w / 2 + 3, Math.min(ISO.viewW - w / 2 - 3, l.x));
        let y = l.y - size / 2;
        for (let i = 0; i < 6 && placed.some(p => Math.abs(p.x - x) < (p.w + w) / 2 && Math.abs(p.y - y) < (p.h + h) / 2); i++) y -= h;
        placed.push({ x, y, w, h });
        ctx.fillStyle = 'rgba(22, 8, 20, 0.82)';
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.fillStyle = l.color;
        ctx.fillText(l.text, x, y + 1);
      });
      ctx.restore();
    }

    function hitsSolid(gx, gy) {
      return ISO.solids.some(q => gx > q.x0 - PLAYER_R && gx < q.x1 + PLAYER_R && gy > q.y0 - PLAYER_R && gy < q.y1 + PLAYER_R);
    }
    function hitsNpc(gx, gy, npc, r) {
      const p = gameState.player;
      const d = Math.hypot(gx - npc.gx, gy - npc.gy);
      return d < r + PLAYER_R && d < Math.hypot(p.gx - npc.gx, p.gy - npc.gy) + 0.001;
    }

    // ---------- Partículas ----------
    const puffs = [];
    const sparks = [];
    function drawPuffs(ctx) {
      const { originX, originY, scale } = ISO.origin;
      puffs.forEach(d => {
        const p = isoProject(d.gx, d.gy, 0.05 + (0.5 - d.life) * 0.3, originX, originY, scale);
        ctx.fillStyle = `rgba(255, 255, 255, ${(d.life * 0.9).toFixed(2)})`;
        const s = (3 + (0.5 - d.life) * 8) * scale;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      });
    }
    function burst(gx, gy, gz, color) {
      for (let i = 0; i < 22; i++) {
        const a = Math.random() * Math.PI * 2;
        sparks.push({ gx, gy, gz, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, vz: 1.5 + Math.random() * 2.5, life: 0.6 + Math.random() * 0.4, color });
      }
    }
    function updateParticles(dt) {
      for (let i = puffs.length - 1; i >= 0; i--) if ((puffs[i].life -= dt) <= 0) puffs.splice(i, 1);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.gx += s.vx * dt; s.gy += s.vy * dt; s.gz += s.vz * dt; s.vz -= 7 * dt;
        if ((s.life -= dt) <= 0) sparks.splice(i, 1);
      }
    }
    function drawSparks(ctx) {
      const { originX, originY, scale } = ISO.origin;
      sparks.forEach(s => {
        const p = isoProject(s.gx, s.gy, s.gz, originX, originY, scale);
        ctx.fillStyle = s.color;
        ctx.fillRect(p.x - 2, p.y - 2, 5 * scale, 5 * scale);
      });
    }

    // ---------- Objetivo actual: flecha sobre él, o en el borde si está fuera de pantalla ----------
    function currentObjective() {
      const scene = SceneManager.getActiveScene();
      if (scene.id === 'dormitorio') {
        return gameState.inventory.length < 4 ? { gx: 6, gy: 2.05, gz: 2.1 } : { gx: 4, gy: 7.8, gz: 2.7 };
      }
      if (scene.id === 'exterior_villa_chorizo') {
        const n = scene.npcs;
        if (!n.angustias.scared) return { gx: n.angustias.gx, gy: n.angustias.gy, gz: 2.5 };
        if (!n.toby.distracted) return { gx: n.toby.gx, gy: n.toby.gy, gz: 1.9 };
        return { gx: 15.95, gy: 14.8, gz: 2.8 };
      }
      if (scene.id === 'aula_absurda') {
        if (!scene.quizDone) return { gx: 7.4, gy: 5.5, gz: 1.7 };
        return { gx: 6.9, gy: 0.4, gz: 2.4 };
      }
      if (scene.id === 'colegio_villa_chorizo') {
        // Escena 4: Colegio Público Villa Chorizo
        const n = scene.npcs;
        if (!n.severo.boardCleaned) return { gx: n.severo.gx, gy: n.severo.gy, gz: 2.5 };
        if (!n.anselmo.lockerOpened) return { gx: n.anselmo.gx, gy: n.anselmo.gy, gz: 2.5 };
        return { gx: 15.5, gy: 11.2, gz: 2.6 };
      }
      if (scene.id === 'servicio_ninos' && !scene.fuetClaimed && scene.fuetPos) {
        return { gx: scene.fuetPos.gx, gy: scene.fuetPos.gy, gz: 1.5 };
      }
      return null;
    }

    function drawObjective(ctx, t) {
      const o = currentObjective();
      if (!o) return;
      const { originX, originY, scale } = ISO.origin;
      const p = isoProject(o.gx, o.gy, o.gz, originX, originY, scale);
      const W = ISO.viewW, H = ISO.viewH;
      const inside = p.x > 30 && p.x < W - 30 && p.y > 40 && p.y < H - 30;
      let x = p.x, y = p.y - 14 + Math.sin(t * 5) * 5, rot = 0;
      if (!inside) {
        const dx = p.x - W / 2, dy = p.y - H / 2;
        const k = Math.min((W / 2 - 34) / Math.max(1, Math.abs(dx)), (H / 2 - 40) / Math.max(1, Math.abs(dy)));
        x = W / 2 + dx * k; y = H / 2 + dy * k;
        rot = Math.atan2(dy, dx) - Math.PI / 2;
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      [[-6, -16], [6, -16], [6, -5], [12, -5], [0, 9], [-12, -5], [-6, -5]].forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b));
      ctx.closePath();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#3d0c26';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }

    // ---------- Tocar para caminar (A* sobre la misma colisión) ----------
    const walk = { path: [], act: false, mark: null };
    function lineFree(scene, ax, ay, bx, by) {
      const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.1);
      for (let i = 1; i <= steps; i++) {
        if (scene.isBlocked(ax + (bx - ax) * i / steps, ay + (by - ay) * i / steps)) return false;
      }
      return true;
    }
    function findPath(scene, sx, sy, tx, ty) {
      const R = 0.2, cols = Math.ceil(scene.gridCols / R) + 1, rows = Math.ceil(scene.gridRows / R) + 1;
      const id = (i, j) => j * cols + i;
      const start = id(Math.round(sx / R), Math.round(sy / R));
      const g = new Map([[start, 0]]), from = new Map(), open = [[0, start]], closed = new Set();
      let best = start, bestD = Math.hypot(sx - tx, sy - ty);
      while (open.length) {
        let k = 0;
        for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i;
        const cur = open.splice(k, 1)[0][1];
        if (closed.has(cur)) continue;
        closed.add(cur);
        const ci = cur % cols, cj = (cur / cols) | 0;
        const d = Math.hypot(ci * R - tx, cj * R - ty);
        if (d < bestD) { bestD = d; best = cur; }
        if (d < R) break;
        for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
          if (!di && !dj) continue;
          const i = ci + di, j = cj + dj;
          if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
          const nid = id(i, j);
          if (closed.has(nid) || scene.isBlocked(i * R, j * R)) continue;
          if (di && dj && (scene.isBlocked(ci * R, j * R) || scene.isBlocked(i * R, cj * R))) continue;
          const cost = g.get(cur) + Math.hypot(di, dj) * R;
          if (cost < (g.has(nid) ? g.get(nid) : Infinity)) {
            g.set(nid, cost);
            from.set(nid, cur);
            open.push([cost + Math.hypot(i * R - tx, j * R - ty), nid]);
          }
        }
      }
      const path = [];
      for (let c = best; c !== start && c !== undefined; c = from.get(c)) path.unshift({ x: (c % cols) * R, y: ((c / cols) | 0) * R });
      const smooth = [];
      let ax = sx, ay = sy, i = 0;
      while (i < path.length) {
        let j = path.length - 1;
        while (j > i && !lineFree(scene, ax, ay, path[j].x, path[j].y)) j--;
        smooth.push(path[j]);
        ax = path[j].x; ay = path[j].y;
        i = j + 1;
      }
      return smooth;
    }

    function hotspots(scene) {
      if (scene.id === 'dormitorio') {
        return [
          { gx: 6, gy: 2.05, gz: 0.9, tx: 5.6, ty: 3.4 },
          { gx: 4, gy: 7.75, gz: 0.9, tx: 4, ty: 7.3 },
          { gx: 1.1, gy: 1.7, gz: 0.5, tx: 2.4, ty: 2.2 }
        ];
      }
      if (scene.id === 'exterior_villa_chorizo') {
        const n = scene.npcs;
        return [n.angustias, n.toby, n.pepito].map(c => ({ gx: c.gx, gy: c.gy, gz: 0.8, tx: c.gx, ty: c.gy }))
          .concat([
            { gx: 2.1, gy: 2.35, gz: 0.7, tx: 2.1, ty: 2.7 },
            { gx: 2.7, gy: 7.8, gz: 1, tx: 4.9, ty: 7.8 },
            { gx: 15.95, gy: 14.5, gz: 1.0, tx: 15.95, ty: 13.0 }
          ]);
      }
      if (scene.id === 'aula_absurda') {
        return [
          { gx: 7.4, gy: 5.5, gz: 0.7, tx: 7.4, ty: 6.3 },
          { gx: 6.85, gy: 0.2, gz: 1.0, tx: 6.85, ty: 0.9 }
        ];
      }

      if (scene.id === 'colegio_villa_chorizo') {
        const n = scene.npcs;
        return [
          { gx: n.severo.gx, gy: n.severo.gy, gz: 0.9, tx: 6.4, ty: 4.2 },
          { gx: n.anselmo.gx, gy: n.anselmo.gy, gz: 0.9, tx: 12.6, ty: 4.5 },
          { gx: n.pepitoCole.gx, gy: n.pepitoCole.gy, gz: 0.9, tx: 14.8, ty: 11.4 },
          { gx: 15.5, gy: 11.2, gz: 1.0, tx: 15.5, ty: 11.2 },
          { gx: 2.5, gy: 11.4, gz: 0.9, tx: 2.5, ty: 10.6 }
        ];
      }
      if (scene.id === 'patio_infantil') {
        return [
          { gx: 2.5, gy: 5.1, gz: 0.8, tx: 2.5, ty: 5.6 },
          { gx: 7.2, gy: 3.0, gz: 0.8, tx: 7.2, ty: 3.8 }
        ];
      }
      if (scene.id === 'servicio_ninos' && scene.fuetPos && !scene.fuetClaimed) {
        return [
          { gx: scene.fuetPos.gx, gy: scene.fuetPos.gy, gz: 0.8, tx: scene.fuetPos.gx, ty: scene.fuetPos.gy }
        ];
      }
      return [];
    }

// ==================== 5. MODAL DE PERSONALIZACIÓN (ROSA) ====================
    function applySavedDataToGameState(saved) {
      if (!saved) return;
      gameState.playerName = saved.nombre || 'Jaimito';
      if (saved.custom) {
        gameState.faceId = saved.custom.face || 'boy_happy';
        gameState.skinId = saved.custom.skin || 'classic';
        gameState.hairColorId = saved.custom.hairColor || 'brown';
        gameState.hairStyleId = saved.custom.hairLength || 'short';
        gameState.headId = saved.custom.head || 'normal';
      }
      if (Array.isArray(saved.inventario) && saved.inventario.length > 0) {
        gameState.inventory = saved.inventario
          .map(it => MASTER_ITEMS.find(m => m.id === (it.id || it)))
          .filter(Boolean);
      }
      if (saved.estadoMisiones) {
        gameState.missionFlags = { ...gameState.missionFlags, ...saved.estadoMisiones };
      }
    }

    function refreshSavedMenuButton() {
      const saved = VillaChorizoStorage.load();
      const continueBtn = document.getElementById('btn-continue-saved');
      if (saved && saved.nombre && continueBtn) {
        continueBtn.style.display = 'inline-flex';
        continueBtn.innerHTML = `${buildPixelIcon('rotate_right')} CONTINUAR COMO ${saved.nombre.toUpperCase()}`;
      }
    }

    function getDirectionNameFromAngle(ang) {
      const deg = ((ang * 180 / Math.PI) % 360 + 360) % 360;
      if (deg >= 337.5 || deg < 22.5) return 'Frente-Derecha';
      if (deg >= 22.5 && deg < 67.5) return 'Frente';
      if (deg >= 67.5 && deg < 112.5) return 'Frente-Izquierda';
      if (deg >= 112.5 && deg < 157.5) return 'Perfil Izquierdo';
      if (deg >= 157.5 && deg < 202.5) return 'Espaldas-Izquierda';
      if (deg >= 202.5 && deg < 247.5) return 'De Espaldas';
      if (deg >= 247.5 && deg < 292.5) return 'Espaldas-Derecha';
      return 'Perfil Derecho';
    }

    function initCustomizerUI() {
      const faceContainer = document.getElementById('face-selector');
      const skinContainer = document.getElementById('skin-selector');
      const hairColorContainer = document.getElementById('hair-color-selector');
      const hairStyleContainer = document.getElementById('hair-style-selector');
      const headContainer = document.getElementById('head-selector');
      const nameInput = document.getElementById('player-name-input');
      const previewName = document.getElementById('preview-name-label');

      const saved = VillaChorizoStorage.load();
      if (saved) {
        gameState.playerName = saved.nombre || 'Jaimito';
        if (saved.custom) {
          gameState.faceId = saved.custom.face || 'boy_happy';
          gameState.skinId = saved.custom.skin || 'classic';
          gameState.hairColorId = saved.custom.hairColor || 'brown';
          gameState.hairStyleId = saved.custom.hairLength || 'short';
          gameState.headId = saved.custom.head || 'normal';
        }
        nameInput.value = gameState.playerName;
        previewName.textContent = gameState.playerName;
      }
      refreshSavedMenuButton();

      FACE_STYLES.forEach(face => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-option' + (face.id === gameState.faceId ? ' selected' : '');
        btn.dataset.face = face.id;
        btn.innerHTML = `${buildPixelIcon(face.gender === 'girl' ? 'girl' : 'boy')}<span>${face.name}</span>`;
        btn.addEventListener('click', () => {
          sfx.click();
          gameState.faceId = face.id;
          gameState.headId = 'normal';
          updateCustomizerSelections();
        });
        faceContainer.appendChild(btn);
      });

      SKIN_TONES.forEach(skin => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'skin-option' + (skin.id === gameState.skinId ? ' selected' : '');
        btn.dataset.skin = skin.id;
        btn.innerHTML = `<span class="skin-swatch" style="background:${skin.top};"></span><span>${skin.name}</span>`;
        btn.addEventListener('click', () => {
          sfx.click();
          gameState.skinId = skin.id;
          updateCustomizerSelections();
        });
        skinContainer.appendChild(btn);
      });

      HAIR_COLORS.forEach(hc => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-option' + (hc.id === gameState.hairColorId ? ' selected' : '');
        btn.dataset.hairColor = hc.id;
        btn.innerHTML = `<span class="skin-swatch" style="background:${hc.top};"></span><span>${hc.name}</span>`;
        btn.addEventListener('click', () => {
          sfx.click();
          gameState.hairColorId = hc.id;
          gameState.headId = 'normal';
          updateCustomizerSelections();
        });
        hairColorContainer.appendChild(btn);
      });

      HAIR_STYLES.forEach(hs => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-option' + (hs.id === gameState.hairStyleId ? ' selected' : '');
        btn.dataset.hairStyle = hs.id;
        btn.textContent = hs.name;
        btn.addEventListener('click', () => {
          sfx.click();
          gameState.hairStyleId = hs.id;
          gameState.headId = 'normal';
          updateCustomizerSelections();
        });
        hairStyleContainer.appendChild(btn);
      });

      CRAZY_HEADS.forEach(head => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'head-option' + (head.id === gameState.headId ? ' selected' : '');
        btn.dataset.head = head.id;

        const mini = document.createElement('canvas');
        mini.width = 60;
        mini.height = 60;
        mini.className = 'head-mini-canvas';
        const mctx = mini.getContext('2d');
        drawIsoCharacter(mctx, {
          gx: 0, gy: 0, gz: -0.78,
          originX: 30, originY: 42,
          scale: 0.92,
          skinId: gameState.skinId,
          faceId: gameState.faceId,
          hairColorId: gameState.hairColorId,
          hairStyleId: gameState.hairStyleId,
          headId: head.id,
          angle: Math.PI * 0.25,
          showShadow: false,
          strokeColor: '#4a1230'
        });

        const label = document.createElement('span');
        label.textContent = head.name;
        btn.appendChild(mini);
        btn.appendChild(label);

        btn.addEventListener('click', () => {
          sfx.click();
          gameState.headId = head.id;
          updateCustomizerSelections();
        });
        headContainer.appendChild(btn);
      });

      nameInput.addEventListener('input', () => {
        const val = nameInput.value.trim();
        gameState.playerName = val.length > 0 ? val : 'Alimaña';
        previewName.textContent = gameState.playerName;
      });

      document.getElementById('btn-rot-left').addEventListener('click', () => {
        sfx.click();
        gameState.preview.autoRotate = false;
        document.getElementById('btn-rot-auto').textContent = '360° OFF';
        gameState.preview.angle -= Math.PI / 4;
      });

      document.getElementById('btn-rot-right').addEventListener('click', () => {
        sfx.click();
        gameState.preview.autoRotate = false;
        document.getElementById('btn-rot-auto').textContent = '360° OFF';
        gameState.preview.angle += Math.PI / 4;
      });

      document.getElementById('btn-rot-auto').addEventListener('click', (e) => {
        sfx.click();
        gameState.preview.autoRotate = !gameState.preview.autoRotate;
        e.target.textContent = gameState.preview.autoRotate ? '360° ON' : '360° OFF';
      });
    }

    function updateCustomizerSelections() {
      document.querySelectorAll('.pill-option[data-face]').forEach(el => {
        el.classList.toggle('selected', el.dataset.face === gameState.faceId);
      });
      document.querySelectorAll('.skin-option').forEach(el => {
        el.classList.toggle('selected', el.dataset.skin === gameState.skinId);
      });
      document.querySelectorAll('.pill-option[data-hair-color]').forEach(el => {
        el.classList.toggle('selected', el.dataset.hairColor === gameState.hairColorId);
      });
      document.querySelectorAll('.pill-option[data-hair-style]').forEach(el => {
        el.classList.toggle('selected', el.dataset.hairStyle === gameState.hairStyleId);
      });
      document.querySelectorAll('.head-option').forEach(el => {
        el.classList.toggle('selected', el.dataset.head === gameState.headId);
      });
    }

    let previewWalk = 0;
    function renderPreviewLoop() {
      const modal = document.getElementById('customizer-lightbox');
      if (modal.classList.contains('active')) {
        const canvas = document.getElementById('preview-canvas');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        previewWalk += 0.06;
        if (gameState.preview.autoRotate) {
          gameState.preview.angle += 0.022;
        }

        drawIsoBox(ctx, -0.75, -0.75, -0.25, 1.5, 1.5, 0.25, 110, 168, 1.25, {
          top: '#ff94c3', left: '#e11d74', right: '#9d174d'
        }, '#4a1230');

        drawIsoCharacter(ctx, {
          gx: 0, gy: 0, gz: 0,
          originX: 110, originY: 168,
          scale: 1.52,
          skinId: gameState.skinId,
          faceId: gameState.faceId,
          hairColorId: gameState.hairColorId,
          hairStyleId: gameState.hairStyleId,
          headId: gameState.headId,
          angle: gameState.preview.angle,
          walkCycle: previewWalk,
          showShadow: true,
          strokeColor: '#4a1230'
        });

        document.getElementById('preview-dir-label').textContent =
          'Vista: ' + getDirectionNameFromAngle(gameState.preview.angle);
      }
      requestAnimationFrame(renderPreviewLoop);
    }

    // ==================== 6. FONDO ISOMÉTRICO DEL MENÚ INICIAL (TONOS ROSAS) ====================
    let menuTime = 0;
    function renderMenuBgLoop() {
      if (gameState.phase === 'menu') {
        const canvas = document.getElementById('menu-bg-canvas');
        if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        menuTime += 0.02;

        const cx = canvas.width * 0.5;
        const cy = canvas.height * 0.62;
        const s = Math.min(1.15, canvas.width / 800);

        for (let gx = -2; gx <= 2; gx++) {
          for (let gy = -2; gy <= 2; gy++) {
            const floatZ = Math.sin(menuTime + gx * 0.8 + gy * 0.6) * 0.14;
            const isPath = (gx === 0 || gy === 0);
            drawIsoBox(ctx, gx - 0.5, gy - 0.5, floatZ - 0.5, 1, 1, 0.5, cx, cy, s,
              isPath
                ? { top: '#fff0f6', left: '#f9a8d4', right: '#f472b6' }
                : { top: '#ff85b8', left: '#e11d74', right: '#9d174d' },
              '#4a1230'
            );
          }
        }
      }
      requestAnimationFrame(renderMenuBgLoop);
    }

    
// ==================== 7. SISTEMAS ATMOSFÉRICOS (LUZ Y PARTÍCULAS DE POLVO) ====================
    const dustParticles = Array.from({ length: 46 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() * 2.8,
      vx: 0.012 + Math.random() * 0.025,
      vy: -0.008 + Math.random() * 0.022,
      phase: Math.random() * Math.PI * 2
    }));

    function renderWindowSunbeamAndDust(ctx, originX, originY, scale, animTime, tint = 'blue') {
      const wTopL = isoProject(2.0, -0.35, 2.15, originX, originY, scale);
      const wTopR = isoProject(4.0, -0.35, 2.15, originX, originY, scale);
      const wBotL = isoProject(2.0, -0.35, 1.0, originX, originY, scale);

      const fNearL = isoProject(1.8, 1.2, 0.02, originX, originY, scale);
      const fNearR = isoProject(3.8, 1.2, 0.02, originX, originY, scale);
      const fFarL  = isoProject(1.3, 4.3, 0.02, originX, originY, scale);
      const fFarR  = isoProject(3.3, 4.3, 0.02, originX, originY, scale);

      ctx.save();
      const floorGrad = ctx.createLinearGradient(fNearL.x, fNearL.y, fFarR.x, fFarR.y);
      floorGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
      floorGrad.addColorStop(1, tint === 'green' ? 'rgba(167, 243, 208, 0.05)' : 'rgba(224, 242, 254, 0.06)');

      ctx.beginPath();
      ctx.moveTo(fNearL.x, fNearL.y);
      ctx.lineTo(fNearR.x, fNearR.y);
      ctx.lineTo(fFarR.x, fFarR.y);
      ctx.lineTo(fFarL.x, fFarL.y);
      ctx.closePath();
      ctx.fillStyle = floorGrad;
      ctx.fill();

      const beamGrad = ctx.createLinearGradient(wTopL.x, wTopL.y, fFarR.x, fFarR.y);
      beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
      beamGrad.addColorStop(0.65, tint === 'green' ? 'rgba(167, 243, 208, 0.14)' : 'rgba(186, 230, 253, 0.14)');
      beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

      ctx.beginPath();
      ctx.moveTo(wTopL.x, wTopL.y);
      ctx.lineTo(wTopR.x, wTopR.y);
      ctx.lineTo(fFarR.x, fFarR.y);
      ctx.lineTo(fFarL.x, fFarL.y);
      ctx.lineTo(wBotL.x, wBotL.y);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();

      for (let i = 0; i < 18; i++) {
        const t = ((animTime * 0.14 + i * 0.17) % 1);
        const u = ((i * 0.37) % 1);
        const topX = wBotL.x + (wTopR.x - wBotL.x) * u;
        const topY = wBotL.y + (wTopR.y - wBotL.y) * u;
        const botX = fFarL.x + (fFarR.x - fFarL.x) * u;
        const botY = fFarL.y + (fFarR.y - fFarL.y) * u;

        const px = topX + (botX - topX) * t + Math.sin(animTime * 2 + i) * 7 * scale;
        const py = topY + (botY - topY) * t + Math.cos(animTime * 1.7 + i) * 5 * scale;
        const alpha = Math.sin(t * Math.PI) * 0.85;

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(px, py, 3 * scale, 3 * scale);
      }
      ctx.restore();
    }

    function renderExteriorSunlightAndDust(ctx, width, height, animTime) {
      ctx.save();

      const sunGrad = ctx.createRadialGradient(width * 0.15, height * 0.12, 10, width * 0.15, height * 0.12, width * 0.65);
      sunGrad.addColorStop(0, 'rgba(255, 247, 237, 0.45)');
      sunGrad.addColorStop(0.45, 'rgba(253, 186, 116, 0.16)');
      sunGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);

      const rayGrad = ctx.createLinearGradient(0, 0, width * 0.75, height * 0.85);
      rayGrad.addColorStop(0, 'rgba(255, 237, 213, 0.24)');
      rayGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');

      for (let r = 0; r < 3; r++) {
        const offset = r * width * 0.22 + Math.sin(animTime * 0.6 + r) * 18;
        ctx.beginPath();
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset + width * 0.12, 0);
        ctx.lineTo(offset + width * 0.45, height);
        ctx.lineTo(offset + width * 0.26, height);
        ctx.closePath();
        ctx.fillStyle = rayGrad;
        ctx.fill();
      }

      dustParticles.forEach((p, idx) => {
        const px = ((p.x + animTime * p.vx) % 1) * width;
        const py = ((p.y + Math.sin(animTime * 1.2 + p.phase) * 0.04 + animTime * p.vy + 10) % 1) * height;
        const pulse = 0.45 + 0.45 * Math.sin(animTime * 3 + idx);

        ctx.fillStyle = idx % 2 === 0
          ? `rgba(255, 247, 237, ${pulse.toFixed(2)})`
          : `rgba(254, 215, 170, ${pulse.toFixed(2)})`;
        ctx.fillRect(px, py, p.r * 1.6, p.r * 1.6);
      });

      ctx.restore();
    }

    function renderSchoolChalkDustAndSunbeams(ctx, width, height, animTime) {
      ctx.save();
      const rayGrad = ctx.createLinearGradient(0, 0, width * 0.7, height * 0.85);
      rayGrad.addColorStop(0, 'rgba(254, 249, 195, 0.26)');
      rayGrad.addColorStop(0.6, 'rgba(167, 243, 208, 0.10)');
      rayGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');

      for (let r = 0; r < 3; r++) {
        const offset = r * width * 0.24 + Math.cos(animTime * 0.5 + r) * 14;
        ctx.beginPath();
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset + width * 0.11, 0);
        ctx.lineTo(offset + width * 0.42, height);
        ctx.lineTo(offset + width * 0.24, height);
        ctx.closePath();
        ctx.fillStyle = rayGrad;
        ctx.fill();
      }

      // Motas de tiza blanca flotando en el aula y el pasillo
      dustParticles.forEach((p, idx) => {
        const px = ((p.x + animTime * p.vx * 0.7) % 1) * width;
        const py = ((p.y + Math.sin(animTime * 1.4 + p.phase) * 0.03 + animTime * p.vy * 0.7 + 10) % 1) * height;
        const pulse = 0.35 + 0.4 * Math.sin(animTime * 2.5 + idx);
        ctx.fillStyle = idx % 2 === 0
          ? `rgba(255, 255, 255, ${pulse.toFixed(2)})`
          : `rgba(209, 250, 229, ${pulse.toFixed(2)})`;
        ctx.fillRect(px, py, p.r * 1.4, p.r * 1.4);
      });
      ctx.restore();
    }

    
// ==================== 8. ARQUITECTURA MODULAR DE ESCENAS (7 ESCENAS FUSIONADAS) ====================
    const SceneDefinitions = {
      /**
       * ESCENA 1: Dormitorio en gamas azules claros + contorno azul oscuro (#0d264c) + luz por ventana
       */
      dormitorio: {
        id: 'dormitorio',
        themeClass: 'theme-blue',
        strokeColor: '#0d264c',
        badgeText: `${buildPixelIcon('house')} Dormitorio <small>(Escena 1)</small>`,

        gridCols: 8,
        gridRows: 8,
        spawn: { gx: 2.5, gy: 5.5, angle: Math.PI * 0.25 },
        cameraFollow: false,

        onEnter() {
          this.items = MASTER_ITEMS.map(item => ({
            ...item,
            collected: gameState.inventory.some(inv => inv.id === item.id)
          }));
          this.door = { gx: 3.4, gy: 7.45, unlocked: this.items.every(i => i.collected) };

          updateQuestAndHotbarUI();
          if (this.door.unlocked) {
            showDialogue(
              gameState.playerName,
              'Preparados, vamos para allá. ¡La puerta de la calle está abierta!'
            );
          } else {
            showDialogue(
              gameState.playerName,
              'Un nuevo día en Villa Chorizo. Un nuevo día de cole, mecachis, tendré que preparar la mochila.'
            );
          }
        },

        isBlocked(gx, gy) {
          if (gx < 0.45 || gx > 7.55 || gy < 0.45 || gy > 7.35) return true;
          return hitsSolid(gx, gy);
        },

        getContextualTarget() {
          const p = gameState.player;
          const distTable = Math.hypot(p.gx - 5.9, p.gy - 3.3);
          const remaining = this.items.filter(it => !it.collected);

          if (remaining.length > 0 && distTable < 1.85) {
            return { type: 'table', icon: 'backpack', label: `COGER (${remaining.length})`, cssClass: 'ready' };
          }

          const distDoor = Math.hypot(p.gx - 4.0, p.gy - 6.9);
          if (distDoor < 1.85) {
            if (this.door.unlocked) {
              return { type: 'door_open', icon: 'door', label: 'SALIR A CALLE', cssClass: 'ready-door' };
            }
            return { type: 'door_locked', icon: 'lock', label: 'PUERTA', cssClass: '' };
          }

          const distBed = Math.hypot(p.gx - 2.4, p.gy - 2.2);
          if (distBed < 1.6) {
            return { type: 'bed', icon: 'bed', label: 'MIRAR CAMA', cssClass: '' };
          }

          return { type: 'none', icon: 'hand', label: 'USAR / COGER', cssClass: '' };
        },

        interact(ctxTarget) {
          if (ctxTarget.type === 'table') {
            const nextItem = this.items.find(it => !it.collected);
            if (!nextItem) return;

            nextItem.collected = true;
            if (!gameState.inventory.some(i => i.id === nextItem.id)) {
              gameState.inventory.push({ id: nextItem.id, name: nextItem.name });
            }
            gameState.selectedSlot = gameState.inventory.length - 1;
            sfx.pickup();
            burst(nextItem.gx, nextItem.gy, 1.0, '#fde047');
            updateQuestAndHotbarUI();
            VillaChorizoStorage.save({
              nombre: gameState.playerName,
              custom: { skin: gameState.skinId, head: gameState.headId, face: gameState.faceId, hairColor: gameState.hairColorId, hairLength: gameState.hairStyleId },
              inventario: gameState.inventory,
              estadoMisiones: gameState.missionFlags,
              escenaActual: 'dormitorio'
            });

            const rem = this.items.filter(it => !it.collected).length;
            if (rem > 0) {
              showDialogue(gameState.playerName, `${nextItem.pickupLine} (Quedan ${rem})`);
            } else {
              this.door.unlocked = true;
              gameState.missionFlags.dormitorioCompletado = true;
              setTimeout(() => sfx.fanfare(), 160);
              updateQuestAndHotbarUI();
              showDialogue(gameState.playerName, 'Preparados, vamos para allá.');
            }
          } else if (ctxTarget.type === 'door_open') {
            SceneManager.transitionTo('exterior_villa_chorizo', {
              heading: 'Saliendo a las calles de Villa Chorizo...',
              subtext: 'Cargando Escena 2: exterior_villa_chorizo'
            });
          } else if (ctxTarget.type === 'door_locked') {
            sfx.locked();
            const rem = this.items.filter(it => !it.collected).length;
            showDialogue(gameState.playerName, `¡Quieto parado! Aún me faltan ${rem} trastos de la mesa antes de salir al cole.`);
          } else if (ctxTarget.type === 'bed') {
            sfx.click();
            showDialogue(gameState.playerName, '¡Ni hablar de volver a la cama! Si llego tarde al cole me castigan sin recreo.');
          } else {
            sfx.click();
            const rem = this.items.filter(it => !it.collected).length;
            if (rem > 0) {
              showDialogue(gameState.playerName, 'Acércate a la mesa de la derecha y pulsa COGER para meter los trastos en la mochila.');
            } else {
              showDialogue(gameState.playerName, '¡Ya lo tengo todo! Acércate a la puerta iluminada de abajo y pulsa SALIR A CALLE.');
            }
          }
        },

        render(ctx, originX, originY, scale, animTime) {
          const COLS = this.gridCols;
          const ROWS = this.gridRows;
          const OUTLINE = this.strokeColor;

          for (let gx = 0; gx < COLS; gx++) {
            for (let gy = 0; gy < ROWS; gy++) {
              const isAlt = (gx + gy) % 2 === 0;
              drawIsoTile(ctx, gx, gy, 0, originX, originY, scale, isAlt ? '#bae6fd' : '#93c5fd', OUTLINE);
            }
          }

          for (let gx = 3; gx <= 5; gx++) {
            for (let gy = 4; gy <= 6; gy++) {
              const isBorder = (gx === 3 || gx === 5 || gy === 4 || gy === 6);
              drawIsoTile(ctx, gx, gy, 0.01, originX, originY, scale, isBorder ? '#38bdf8' : '#60a5fa', OUTLINE);
            }
          }

          for (let gx = 0; gx < COLS; gx++) {
            drawIsoBox(ctx, gx, -0.35, 0, 1, 0.35, 1.0, originX, originY, scale, { top: '#e0f2fe', left: '#bae6fd', right: '#7dd3fc' }, OUTLINE);
            if (gx === 2 || gx === 3) {
              drawIsoBox(ctx, gx, -0.35, 1.0, 1, 0.35, 1.15, originX, originY, scale, { top: '#ffffff', left: '#f0f9ff', right: '#e0f2fe' }, OUTLINE);
              drawIsoBox(ctx, gx, -0.35, 2.15, 1, 0.35, 0.35, originX, originY, scale, { top: '#f0f9ff', left: '#dbeafe', right: '#bfdbfe' }, OUTLINE);
            } else {
              drawIsoBox(ctx, gx, -0.35, 1.0, 1, 0.35, 1.5, originX, originY, scale, { top: '#f0f9ff', left: '#dbeafe', right: '#bfdbfe' }, OUTLINE);
            }
          }

          for (let gy = 0; gy < ROWS; gy++) {
            drawIsoBox(ctx, -0.35, gy, 0, 0.35, 1, 1.0, originX, originY, scale, { top: '#e0f2fe', left: '#bae6fd', right: '#7dd3fc' }, OUTLINE);
            drawIsoBox(ctx, -0.35, gy, 1.0, 0.35, 1, 1.5, originX, originY, scale, { top: '#f0f9ff', left: '#dbeafe', right: '#bfdbfe' }, OUTLINE);
          }

          const renderables = [];

          renderables.push({
            depth: 1.1 + 1.6,
            draw: () => {
              drawIsoBox(ctx, 0.2, 0.2, 0, 1.7, 2.9, 0.35, originX, originY, scale, { top: '#7dd3fc', left: '#38bdf8', right: '#0284c7' }, OUTLINE);
              drawIsoBox(ctx, 0.28, 0.28, 0.35, 1.54, 0.85, 0.26, originX, originY, scale, { top: '#ffffff', left: '#f0f9ff', right: '#e0f2fe' }, OUTLINE);
              drawIsoBox(ctx, 0.28, 1.13, 0.35, 1.54, 1.9, 0.24, originX, originY, scale, { top: '#60a5fa', left: '#3b82f6', right: '#2563eb' }, OUTLINE);
            }
          });

          renderables.push({
            depth: 4.0 + 0.4,
            draw: () => {
              drawIsoBox(ctx, 3.3, 0.1, 0, 1.4, 0.6, 1.55, originX, originY, scale, { top: '#bae6fd', left: '#7dd3fc', right: '#38bdf8' }, OUTLINE);
              drawIsoBox(ctx, 3.5, 0.2, 1.55, 0.4, 0.4, 0.4, originX, originY, scale, { top: '#e0f2fe', left: '#93c5fd', right: '#60a5fa' }, OUTLINE);
              drawIsoBox(ctx, 4.1, 0.2, 1.55, 0.35, 0.35, 0.35, originX, originY, scale, { top: '#38bdf8', left: '#0284c7', right: '#0369a1' }, OUTLINE);
            }
          });

          renderables.push({
            depth: 6.0 + 2.05,
            draw: () => {
              const legs = [[5.1, 1.4], [6.7, 1.4], [5.1, 2.55], [6.7, 2.55]];
              legs.forEach(([lx, ly]) => {
                drawIsoBox(ctx, lx, ly, 0, 0.2, 0.2, 0.65, originX, originY, scale, { top: '#7dd3fc', left: '#38bdf8', right: '#0284c7' }, OUTLINE);
              });
              drawIsoBox(ctx, 5.0, 1.3, 0.65, 2.0, 1.55, 0.16, originX, originY, scale, { top: '#e0f2fe', left: '#bae6fd', right: '#7dd3fc' }, OUTLINE);

              this.items.forEach((item, idx) => {
                if (!item.collected) {
                  const bob = Math.sin(animTime * 4 + idx) * 0.05;
                  drawIsoItem(ctx, item.id, item.gx, item.gy, 0.83, originX, originY, scale, bob, OUTLINE);
                }
              });

              const rem = this.items.filter(it => !it.collected).length;
              if (rem > 0) {
                const pPrompt = isoProject(6.0, 2.05, 1.55 + Math.sin(animTime * 5) * 0.1, originX, originY, scale);
                ctx.fillStyle = '#0d264c';
                ctx.font = `bold ${Math.round(12 * scale)}px "Press Start 2P", monospace`;
                ctx.textAlign = 'center';
                ctx.fillText(`¡COGER! (${rem})`, pPrompt.x + 2, pPrompt.y + 2);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(`¡COGER! (${rem})`, pPrompt.x, pPrompt.y);
              }
            }
          });

          renderables.push({
            depth: gameState.player.gx + gameState.player.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: gameState.player.gx,
                gy: gameState.player.gy,
                gz: 0,
                originX, originY, scale,
                skinId: gameState.skinId,
                faceId: gameState.faceId,
                hairColorId: gameState.hairColorId,
                hairStyleId: gameState.hairStyleId,
                headId: gameState.headId,
                angle: gameState.player.facingAngle,
                walkCycle: gameState.player.walkCycle,
                showShadow: true,
                strokeColor: OUTLINE,
                hero: true
              });
            }
          });

          renderables.push({
            depth: 3.4 + 7.75,
            draw: () => {
              const doorX = 3.4;
              const doorY = 7.72;
              drawIsoBox(ctx, doorX - 0.18, doorY, 0, 0.20, 0.28, 1.72, originX, originY, scale, {
                top: '#bae6fd', left: '#7dd3fc', right: '#38bdf8'
              }, OUTLINE);
              drawIsoBox(ctx, doorX + 1.18, doorY, 0, 0.20, 0.28, 1.72, originX, originY, scale, {
                top: '#bae6fd', left: '#7dd3fc', right: '#38bdf8'
              }, OUTLINE);
              drawIsoBox(ctx, doorX - 0.18, doorY, 1.72, 1.56, 0.28, 0.16, originX, originY, scale, {
                top: '#e0f2fe', left: '#bae6fd', right: '#7dd3fc'
              }, OUTLINE);

              if (this.door.unlocked) {
                drawIsoBox(ctx, doorX + 1.02, doorY - 0.65, 0.02, 0.16, 0.65, 1.68, originX, originY, scale, {
                  top: '#7dd3fc', left: '#38bdf8', right: '#0284c7'
                }, OUTLINE);
                const pArrow = isoProject(doorX + 0.6, doorY, 2.15 + Math.sin(animTime * 5) * 0.12, originX, originY, scale);
                ctx.fillStyle = '#0d264c';
                ctx.font = `bold ${Math.round(13 * scale)}px "Press Start 2P", monospace`;
                ctx.textAlign = 'center';
                ctx.fillText('SALIR', pArrow.x + 2, pArrow.y + 2);
                ctx.fillStyle = '#ffffff';
                ctx.fillText('SALIR', pArrow.x, pArrow.y);
              } else {
                drawIsoBox(ctx, doorX + 0.02, doorY + 0.02, 0.02, 1.16, 0.22, 1.70, originX, originY, scale, {
                  top: '#93c5fd', left: '#60a5fa', right: '#3b82f6'
                }, OUTLINE);
              }
            }
          });

          renderables.sort((a, b) => a.depth - b.depth);
          renderables.forEach(r => r.draw());
          isoFlush(ctx);

          renderWindowSunbeamAndDust(ctx, originX, originY, scale, animTime);
        }
      },

      /**
       * ESCENA 2: Exterior de Villa Chorizo en gamas naranjas + contorno naranja oscuro (#5c1d05) + polvo y luz
       */
      exterior_villa_chorizo: {
        id: 'exterior_villa_chorizo',
        themeClass: 'theme-orange',
        strokeColor: '#5c1d05',
        badgeText: `${buildPixelIcon('town')} Calle Villa Chorizo <small>(Escena 2)</small>`,

        gridCols: 20,
        gridRows: 20,
        spawn: { gx: 2.2, gy: 3.1, angle: Math.PI * 0.25 },
        cameraFollow: true,

        onEnter() {
          if (gameState.inventory.length < 4) {
            gameState.inventory = MASTER_ITEMS.map(m => ({ id: m.id, name: m.name }));
            gameState.missionFlags.dormitorioCompletado = true;
          }

          this.npcs = {
            angustias: {
              id: 'angustias',
              name: 'Doña Angustias',
              gx: 5.8,
              gy: 5.6,
              angle: Math.PI,
              scared: gameState.missionFlags.angustiasAsustada,
              fleeTimer: 0,
              propPoopPlaced: gameState.missionFlags.angustiasAsustada
            },
            toby: {
              id: 'toby',
              name: 'Toby el Perro Chorizo',
              gx: 9.8,
              gy: 9.8,
              angle: -Math.PI * 0.5,
              distracted: gameState.missionFlags.tobyDistraido,
              chaseTimer: 0,
              propDuckPlaced: gameState.missionFlags.tobyDistraido
            },
            pepito: {
              id: 'pepito',
              name: 'Pepito el Chivato',
              gx: 14.35,
              gy: 15.35,
              angle: Math.PI,
              talked: gameState.missionFlags.pepitoHablado
            }
          };

          updateQuestAndHotbarUI();
          if (!this.npcs.angustias.scared) {
            showDialogue(
              gameState.playerName,
              '¡Menudo solazo en Villa Chorizo! Tengo que llegar al Colegio, pero Doña Angustias corta el paso de la plaza. ¡A ver qué llevo en la mochila!'
            );
          } else if (!this.npcs.toby.distracted) {
            showDialogue(
              gameState.playerName,
              'Doña Angustias ya se ha ido a por lejía. Ahora Toby el perro corta toda la avenida hacia el Colegio...'
            );
          } else {
            showDialogue(
              gameState.playerName,
              '¡Camino libre hasta la puerta sur del Colegio Público Villa Chorizo! Entra y pulsa IR A CLASE.'
            );
          }
        },

        update(dt) {
          const ang = this.npcs.angustias;
          if (ang.scared && ang.gx > 1.3) {
            ang.gx = Math.max(1.3, ang.gx - dt * 5.0);
            ang.gy = Math.max(5.0, ang.gy - dt * 1.1);
            ang.angle = Math.PI;
            ang.fleeTimer += dt * 18;
          }

          const toby = this.npcs.toby;
          if (toby.distracted && toby.gx > 2.6) {
            toby.gx = Math.max(2.6, toby.gx - dt * 5.2);
            toby.gy = Math.min(12.2, toby.gy + dt * 1.8);
            toby.angle = Math.PI;
            toby.chaseTimer += dt * 20;
          }
        },

        isBlocked(gx, gy) {
          if (gx < 0.5 || gx > 19.4 || gy < 0.5 || gy > 19.4) return true;
          if (gx >= 0.5 && gx <= 4.4 && gy >= 6.2 && gy <= 9.3) return true;
          if (hitsSolid(gx, gy)) return true;
          const n = this.npcs;
          if (hitsNpc(gx, gy, n.angustias, 0.33) || hitsNpc(gx, gy, n.toby, 0.45) || hitsNpc(gx, gy, n.pepito, 0.3)) return true;

          if (!this.npcs.angustias.scared) {
            if (gx >= 4.3 && gx <= 12.2 && gy >= 5.2 && gy <= 6.3) return true;
          }
          if (!this.npcs.toby.distracted) {
            if (gx >= 7.6 && gx <= 12.3 && gy >= 9.1 && gy <= 10.6) return true;
          }
          return false;
        },

        getContextualTarget() {
          const p = gameState.player;
          const activeItem = gameState.inventory[gameState.selectedSlot];

          if (Math.hypot(p.gx - 2.1, p.gy - 2.6) < 1.45) {
            return { type: 'home_door', icon: 'house', label: 'ENTRAR A CASA', cssClass: 'ready-door' };
          }
          if (p.gx >= 4.0 && p.gx <= 7.5 && p.gy >= 0.5 && p.gy <= 2.0) {
            return { type: 'churreria_counter', icon: 'churro', label: 'PEDIR CHURRO', cssClass: 'ready' };
          }
          if (p.gx >= 4.0 && p.gx <= 7.5 && p.gy > 2.0 && p.gy <= 4.1) {
            return { type: 'churreria_salon', icon: 'churro', label: 'SALÓN CHURROS', cssClass: '' };
          }
          if (p.gx >= 12.5 && p.gx <= 15.6 && p.gy >= 0.5 && p.gy <= 3.5) {
            return { type: 'kiosk', icon: 'candy', label: 'MIRAR CHUCHES', cssClass: 'ready' };
          }
          if (p.gx > 15.6 && p.gx <= 19.0 && p.gy >= 0.5 && p.gy <= 3.5) {
            return { type: 'arcade', icon: 'joystick', label: 'JUGAR ARCADE', cssClass: 'ready' };
          }

          const ang = this.npcs.angustias;
          if (!ang.scared && Math.hypot(p.gx - ang.gx, p.gy - ang.gy) < 2.5) {
            if (activeItem && activeItem.id === 'poop') {
              return { type: 'use_poop_angustias', icon: 'poop', label: 'USAR CACA', cssClass: 'ready-item' };
            }
            return { type: 'talk_angustias', icon: 'chat', label: 'HABLAR', cssClass: 'ready' };
          }

          const toby = this.npcs.toby;
          if (!toby.distracted && Math.hypot(p.gx - toby.gx, p.gy - toby.gy) < 2.6) {
            if (activeItem && activeItem.id === 'duck') {
              return { type: 'use_duck_toby', icon: 'duck', label: 'USAR PATO', cssClass: 'ready-item' };
            }
            return { type: 'talk_toby', icon: 'dog', label: 'MIRAR PERRO', cssClass: 'ready' };
          }

          const pep = this.npcs.pepito;
          if (Math.hypot(p.gx - pep.gx, p.gy - pep.gy) < 2.2) {
            return { type: 'talk_pepito', icon: 'kid', label: 'HABLAR PEPITO', cssClass: 'ready' };
          }

          if (p.gx >= 13.0 && p.gx <= 18.9 && p.gy >= 9.6 && p.gy <= 14.4) {
            return { type: 'school_door', icon: 'school', label: 'IR A CLASE', cssClass: 'ready-door' };
          }

          if (Math.hypot(p.gx - 2.6, p.gy - 7.7) < 2.5) {
            return { type: 'fountain', icon: 'fountain', label: 'FUENTE CHORIZO', cssClass: '' };
          }

          return { type: 'none', icon: 'hand', label: 'USAR / HABLAR', cssClass: '' };
        },

        interact(ctxTarget) {
          const ang = this.npcs.angustias;
          const toby = this.npcs.toby;
          const pep = this.npcs.pepito;

          if (ctxTarget.type === 'home_door') {
            SceneManager.transitionTo('dormitorio', {
              heading: 'Volviendo a casa...',
              subtext: 'Entrando de nuevo en tu dormitorio...'
            });
          } else if (ctxTarget.type === 'churreria_counter') {
            sfx.pickup();
            showDialogue('Maestro Churrero', `¡Marchando una rueda de churros calentitos para ${gameState.playerName}! ¡Invita la casa para que llegues con energía al cole!`);
          } else if (ctxTarget.type === 'churreria_salon') {
            sfx.click();
            showDialogue(gameState.playerName, '¡Qué bien huele a chocolate caliente aquí dentro! Si cruzo el arco interior llego directo al mostrador del obrador.');
          } else if (ctxTarget.type === 'kiosk') {
            sfx.pickup();
            showDialogue('Doña Paca', `¡Hola ${gameState.playerName}! Hoy tenemos petazetas explosivos y cromos brillantes. Pasa por el arco interior si quieres echar una partida al futbolín.`);
          } else if (ctxTarget.type === 'arcade') {
            sfx.fanfare();
            showDialogue(gameState.playerName, '¡La recreativa "Super Chorizo Bros"! Marca récord: 99.990 puntos.');
          } else if (ctxTarget.type === 'use_poop_angustias') {
            sfx.splat();
            burst(ang.gx, ang.gy, 1.2, '#a16207');
            ang.scared = true;
            ang.propPoopPlaced = true;
            gameState.missionFlags.angustiasAsustada = true;
            updateQuestAndHotbarUI();
            VillaChorizoStorage.save({
              nombre: gameState.playerName,
              custom: { skin: gameState.skinId, head: gameState.headId, face: gameState.faceId, hairColor: gameState.hairColorId, hairLength: gameState.hairStyleId },
              inventario: gameState.inventory,
              estadoMisiones: gameState.missionFlags,
              escenaActual: 'exterior_villa_chorizo'
            });
            showDialogue(
              'Doña Angustias',
              '¡¡AAAY MI MADRE DEL AMOR HERMOSO!! ¡¿Quién ha dejado ese pastel en mi acera recién barrida?! ¡Voy a por la lejía!'
            );
          } else if (ctxTarget.type === 'talk_angustias') {
            sfx.click();
            const hasPoop = gameState.inventory.some(i => i.id === 'poop');
            showDialogue(
              'Doña Angustias',
              hasPoop
                ? '¡Alto ahí, alimaña! Acabo de barrer esta acera y no pasa ni una mosca. (Selecciona la CACA DE BROMA en el slot 4 abajo y pulsa USAR CACA)'
                : '¡Aquí no pasa nadie! Tengo el día cruzado.'
            );
          } else if (ctxTarget.type === 'use_duck_toby') {
            sfx.squeak();
            burst(toby.gx, toby.gy, 1.0, '#fef08a');
            setTimeout(() => sfx.bark(), 260);
            toby.distracted = true;
            toby.propDuckPlaced = true;
            gameState.missionFlags.tobyDistraido = true;
            updateQuestAndHotbarUI();
            VillaChorizoStorage.save({
              nombre: gameState.playerName,
              custom: { skin: gameState.skinId, head: gameState.headId, face: gameState.faceId, hairColor: gameState.hairColorId, hairLength: gameState.hairStyleId },
              inventario: gameState.inventory,
              estadoMisiones: gameState.missionFlags,
              escenaActual: 'exterior_villa_chorizo'
            });
            showDialogue(
              'Toby el Perro Chorizo',
              '¡CUIIIIC-CUIIIIC! ¡GUAU, GUAU! ¡Un pato amarillo que pita! ¡Mío, mío, mío!'
            );
          } else if (ctxTarget.type === 'talk_toby') {
            sfx.bark();
            showDialogue(
              'Toby el Perro Chorizo',
              '¡GRRR-GUAU! Toby bloquea toda la avenida y no deja pasar a nadie... (Selecciona el PATO DE GOMA en el slot 1 abajo y pulsa USAR PATO)'
            );
          } else if (ctxTarget.type === 'talk_pepito') {
            sfx.click();
            pep.talked = true;
            gameState.missionFlags.pepitoHablado = true;
            const headObj = CRAZY_HEADS.find(h => h.id === gameState.headId);
            const hairObj = HAIR_COLORS.find(h => h.id === gameState.hairColorId);
            const styleObj = HAIR_STYLES.find(s => s.id === gameState.hairStyleId);
            const lookComment = gameState.headId !== 'normal'
              ? `¡Vaya pinta traes con esa cabeza de ${headObj.name.toUpperCase()}, ${gameState.playerName}!`
              : `¡Menudo pelazo ${hairObj.name.toLowerCase()} estilo ${styleObj.name.toLowerCase()} traes hoy, ${gameState.playerName}!`;

            showDialogue(
              'Pepito el Chivato',
              `${lookComment} ¡Has burlado a Doña Angustias y a Toby! Entra por la puerta de abajo del Colegio aquí a mi lado y pulsa IR A CLASE.`
            );
          } else if (ctxTarget.type === 'school_door') {
            if (!ang.scared || !toby.distracted) {
              sfx.locked();
              showDialogue(gameState.playerName, '¡No puedo entrar aún! Primero tengo que superar los obstáculos de la calle.');
              return;
            }
            gameState.missionFlags.colegioAlcanzado = true;
            SceneManager.transitionTo('aula_absurda', {
              heading: 'Entrando al Aula de 1º de Alimañas...',
              subtext: 'Cargando Escena 3: aula_absurda (Prof. Barropiso)'
            });
          } else if (ctxTarget.type === 'fountain') {
            sfx.click();
            showDialogue(gameState.playerName, 'La gloriosa Fuente del Chorizo Ibérico, bañada por el sol naranja de Villa Chorizo.');
          } else {
            sfx.click();
            const activeItem = gameState.inventory[gameState.selectedSlot];
            if (!ang.scared) {
              showDialogue(gameState.playerName, `Llevo equipado: ${activeItem ? activeItem.name : 'nada'}. Doña Angustias corta el paso; prueba con la Caca de Broma (slot 4).`);
            } else if (!toby.distracted) {
              showDialogue(gameState.playerName, `¡Bien! Ahora Toby el perro corta toda la avenida. Acércate a él y usa el Pato de Goma (slot 1).`);
            } else {
              showDialogue(gameState.playerName, '¡Camino despejado! Baja por la avenida y gira a la derecha hacia la puerta visible del Colegio.');
            }
          }
        },

        render(ctx, originX, originY, scale, animTime) {
          const COLS = this.gridCols;
          const ROWS = this.gridRows;
          const OUTLINE = this.strokeColor;

          for (let gx = -9; gx < COLS + 9; gx++) {
            for (let gy = -9; gy < ROWS + 9; gy++) {
              const inBounds = gx >= 0 && gx < COLS && gy >= 0 && gy < ROWS;
              let color = (gx + gy) % 2 === 0 ? '#fdba74' : '#fb923c';

              if (inBounds) {
                if (gx >= 8 && gx <= 11) {
                  color = '#9a3412';
                  if ((gy === 5 || gy === 15) && (gx === 9 || gx === 10)) {
                    color = '#fff7ed';
                  }
                } else if (gy >= 15 && gy <= 17 && gx >= 8) {
                  color = '#9a3412';
                  if (gx === 15 && (gy === 15 || gy === 17)) {
                    color = '#fff7ed';
                  }
                } else if (gx >= 1 && gx <= 7 && gy >= 5 && gy <= 10) {
                  color = (gx + gy) % 2 === 0 ? '#fde68a' : '#fcd34d';
                } else {
                  color = (gx + gy) % 2 === 0 ? '#ffedd5' : '#fed7aa';
                }
              } else {
                color = (gx + gy) % 2 === 0 ? '#fb923c' : '#f97316';
              }

              drawIsoTile(ctx, gx, gy, 0, originX, originY, scale, color, OUTLINE);
            }
          }

          for (let ay = 14.5; ay <= 15.8; ay += 0.6) {
            drawIsoBox(ctx, 15.45, ay, 0, 1.0, 0.58, 0.04, originX, originY, scale, {
              top: '#dc2626', left: '#b91c1c', right: '#991b1b'
            }, OUTLINE);
          }

          for (let gy = 0; gy < ROWS; gy++) {
            if (gy < 15 || gy > 17) {
              drawIsoBox(ctx, 7.85, gy, 0, 0.15, 1, 0.10, originX, originY, scale, {
                top: '#fff7ed', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
              drawIsoBox(ctx, 12.0, gy, 0, 0.15, 1, 0.10, originX, originY, scale, {
                top: '#fff7ed', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
            }
          }

          const renderables = [];

          // Casa del protagonista
          renderables.push({
            depth: 1.8 + 1.3,
            draw: () => {
              drawIsoBox(ctx, 0.3, 0.3, 0, 3.0, 2.0, 1.9, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
              drawIsoBox(ctx, 0.15, 0.15, 1.9, 3.3, 2.3, 0.45, originX, originY, scale, {
                top: '#ea580c', left: '#c2410c', right: '#9a3412'
              }, OUTLINE);
              drawIsoBox(ctx, 0.55, 0.55, 2.35, 2.5, 1.5, 0.4, originX, originY, scale, {
                top: '#f97316', left: '#ea580c', right: '#c2410c'
              }, OUTLINE);
              drawIsoBox(ctx, 1.75, 2.30, 0, 0.75, 0.14, 1.3, originX, originY, scale, {
                top: '#9a3412', left: '#7c2d12', right: '#5c1d05'
              }, OUTLINE);
              drawIsoBox(ctx, 0.7, 2.30, 0.65, 0.65, 0.1, 0.65, originX, originY, scale, {
                top: '#fef08a', left: '#fde047', right: '#facc15'
              }, OUTLINE);
              const pHome = isoProject(1.8, 1.3, 3.0, originX, originY, scale);
              ctx.fillStyle = '#5c1d05';
              ctx.font = `bold ${Math.round(8 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillText('TU CASA', pHome.x + 1, pHome.y + 1);
              ctx.fillStyle = '#fff7ed';
              ctx.fillText('TU CASA', pHome.x, pHome.y);
            }
          });

          // Gran Churrería & Obrador
          const isInsideChurreria = (
            gameState.player.gx >= 3.8 && gameState.player.gx <= 7.75 &&
            gameState.player.gy >= 0.2 && gameState.player.gy <= 4.45
          );

          for (let ix = 3.95; ix < 7.55; ix += 0.6) {
            for (let iy = 0.45; iy < 4.15; iy += 0.6) {
              const chk = (Math.round(ix * 1.7) + Math.round(iy * 1.7)) % 2 === 0;
              drawIsoBox(ctx, ix, iy, 0, 0.6, 0.6, 0.03, originX, originY, scale, {
                top: chk ? '#fff7ed' : '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
            }
          }
          drawIsoBox(ctx, 5.3, 3.95, 0, 1.0, 0.55, 0.04, originX, originY, scale, {
            top: '#dc2626', left: '#b91c1c', right: '#991b1b'
          }, OUTLINE);

          renderables.push({
            depth: 3.8 + 0.35,
            draw: () => {
              drawIsoBox(ctx, 3.8, 0.25, 0, 3.95, 0.22, 2.05, originX, originY, scale, {
                top: '#fef08a', left: '#fde047', right: '#facc15'
              }, OUTLINE);
              drawIsoBox(ctx, 3.8, 0.47, 0, 0.22, 3.68, 2.05, originX, originY, scale, {
                top: '#fef08a', left: '#fde047', right: '#facc15'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 5.2 + 0.85,
            draw: () => {
              drawIsoBox(ctx, 4.15, 0.58, 0, 2.05, 0.55, 0.76, originX, originY, scale, {
                top: '#ffedd5', left: '#ea580c', right: '#c2410c'
              }, OUTLINE);
              drawIsoBox(ctx, 4.35, 0.68, 0.76, 0.65, 0.35, 0.24, originX, originY, scale, {
                top: '#facc15', left: '#eab308', right: '#ca8a04'
              }, OUTLINE);
              drawIsoBox(ctx, 5.3, 0.66, 0.76, 0.48, 0.36, 0.46, originX, originY, scale, {
                top: '#9a3412', left: '#7c2d12', right: '#5c1d05'
              }, OUTLINE);
              drawIsoBox(ctx, 6.82, 0.65, 0, 0.58, 0.68, 0.52, originX, originY, scale, {
                top: '#fff7ed', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 5.75 + 2.15,
            draw: () => {
              const partH = isInsideChurreria ? 0.95 : 2.05;
              drawIsoBox(ctx, 4.02, 2.05, 0, 1.33, 0.20, partH, originX, originY, scale, {
                top: '#fde047', left: '#facc15', right: '#eab308'
              }, OUTLINE);
              drawIsoBox(ctx, 6.35, 2.05, 0, 1.18, 0.20, partH, originX, originY, scale, {
                top: '#fde047', left: '#facc15', right: '#eab308'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 4.6 + 3.15,
            draw: () => {
              drawIsoBox(ctx, 4.28, 2.82, 0, 0.72, 0.72, 0.62, originX, originY, scale, {
                top: '#ffedd5', left: '#fb923c', right: '#ea580c'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 6.95 + 3.15,
            draw: () => {
              drawIsoBox(ctx, 6.62, 2.82, 0, 0.72, 0.72, 0.62, originX, originY, scale, {
                top: '#ffedd5', left: '#fb923c', right: '#ea580c'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 7.65 + 2.3,
            draw: () => {
              drawIsoBox(ctx, 7.53, 0.47, 0, 0.22, 3.68, 2.05, originX, originY, scale, {
                top: '#fef08a', left: '#fde047', right: '#facc15'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 5.8 + 4.25,
            draw: () => {
              const wallH = isInsideChurreria ? 0.55 : 2.05;
              drawIsoBox(ctx, 3.8, 4.15, 0, 1.45, 0.22, wallH, originX, originY, scale, {
                top: '#fef08a', left: '#fde047', right: '#facc15'
              }, OUTLINE);
              drawIsoBox(ctx, 6.35, 4.15, 0, 1.40, 0.22, wallH, originX, originY, scale, {
                top: '#fef08a', left: '#fde047', right: '#facc15'
              }, OUTLINE);

              if (!isInsideChurreria) {
                drawIsoBox(ctx, 5.25, 4.15, 1.62, 1.10, 0.22, 0.43, originX, originY, scale, {
                  top: '#fef08a', left: '#fde047', right: '#facc15'
                }, OUTLINE);
                drawIsoBox(ctx, 4.05, 4.37, 1.62, 3.20, 0.55, 0.22, originX, originY, scale, {
                  top: '#ef4444', left: '#dc2626', right: '#b91c1c'
                }, OUTLINE);
                drawIsoBox(ctx, 3.68, 0.14, 2.05, 4.20, 4.30, 0.42, originX, originY, scale, {
                  top: '#b91c1c', left: '#991b1b', right: '#7f1d1d'
                }, OUTLINE);
                const pChur = isoProject(5.8, 2.25, 2.85, originX, originY, scale);
                ctx.fillStyle = '#5c1d05';
                ctx.font = `bold ${Math.round(8 * scale)}px "Press Start 2P", monospace`;
                ctx.textAlign = 'center';
                ctx.fillText('GRAN CHURRERÍA', pChur.x + 1, pChur.y + 1);
                ctx.fillStyle = '#fff7ed';
                ctx.fillText('GRAN CHURRERÍA', pChur.x, pChur.y);
              }
            }
          });

          // Galería Bazar & Recreativos
          const isInsideGallery = (
            gameState.player.gx >= 12.3 && gameState.player.gx <= 19.3 &&
            gameState.player.gy >= 0.2 && gameState.player.gy <= 3.85
          );

          for (let ix = 12.45; ix < 19.15; ix += 0.65) {
            for (let iy = 0.45; iy < 3.6; iy += 0.6) {
              const chk = (Math.round(ix * 1.6) + Math.round(iy * 1.6)) % 2 === 0;
              drawIsoBox(ctx, ix, iy, 0, 0.65, 0.6, 0.03, originX, originY, scale, {
                top: chk ? '#fff7ed' : '#fde68a', left: '#fcd34d', right: '#fbbf24'
              }, OUTLINE);
            }
          }

          renderables.push({
            depth: 12.3 + 0.35,
            draw: () => {
              drawIsoBox(ctx, 12.3, 0.25, 0, 7.0, 0.22, 2.1, originX, originY, scale, {
                top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
              drawIsoBox(ctx, 12.3, 0.47, 0, 0.22, 3.08, 2.1, originX, originY, scale, {
                top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 13.8 + 0.85,
            draw: () => {
              drawIsoBox(ctx, 12.72, 0.58, 0, 2.0, 0.55, 0.78, originX, originY, scale, {
                top: '#fff7ed', left: '#fb923c', right: '#f97316'
              }, OUTLINE);
              drawIsoBox(ctx, 12.9, 0.68, 0.78, 0.42, 0.34, 0.30, originX, originY, scale, {
                top: '#f43f5e', left: '#e11d48', right: '#be123c'
              }, OUTLINE);
              drawIsoBox(ctx, 13.5, 0.68, 0.78, 0.42, 0.34, 0.30, originX, originY, scale, {
                top: '#facc15', left: '#eab308', right: '#ca8a04'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 15.8 + 1.9,
            draw: () => {
              const partH = isInsideGallery ? 0.95 : 2.1;
              drawIsoBox(ctx, 15.68, 0.47, 0, 0.22, 0.95, partH, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
              drawIsoBox(ctx, 15.68, 2.40, 0, 0.22, 1.15, partH, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 17.5 + 0.9,
            draw: () => {
              [
                { top: '#ef4444', left: '#dc2626', right: '#b91c1c' },
                { top: '#f59e0b', left: '#d97706', right: '#b45309' },
                { top: '#3b82f6', left: '#2563eb', right: '#1d4ed8' }
              ].forEach((col, idx) => {
                const ax = 16.35 + idx * 0.85;
                drawIsoBox(ctx, ax, 0.58, 0, 0.62, 0.56, 1.48, originX, originY, scale, col, OUTLINE);
              });
            }
          });

          renderables.push({
            depth: 16.95 + 2.45,
            draw: () => {
              drawIsoBox(ctx, 16.55, 2.15, 0, 0.82, 0.62, 0.66, originX, originY, scale, {
                top: '#16a34a', left: '#9a3412', right: '#7c2d12'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 19.2 + 2.0,
            draw: () => {
              drawIsoBox(ctx, 19.08, 0.47, 0, 0.22, 3.08, 2.1, originX, originY, scale, {
                top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 15.8 + 3.65,
            draw: () => {
              const wallH = isInsideGallery ? 0.55 : 2.1;
              drawIsoBox(ctx, 12.3, 3.55, 0, 1.3, 0.22, wallH, originX, originY, scale, {
                top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
              drawIsoBox(ctx, 14.6, 3.55, 0, 2.4, 0.22, wallH, originX, originY, scale, {
                top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
              drawIsoBox(ctx, 18.0, 3.55, 0, 1.3, 0.22, wallH, originX, originY, scale, {
                top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);

              if (!isInsideGallery) {
                drawIsoBox(ctx, 13.6, 3.55, 1.55, 1.0, 0.22, 0.55, originX, originY, scale, {
                  top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
                }, OUTLINE);
                drawIsoBox(ctx, 17.0, 3.55, 1.55, 1.0, 0.22, 0.55, originX, originY, scale, {
                  top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
                }, OUTLINE);
                drawIsoBox(ctx, 12.15, 0.14, 2.1, 7.3, 3.75, 0.45, originX, originY, scale, {
                  top: '#9a3412', left: '#7c2d12', right: '#5c1d05'
                }, OUTLINE);
                const pGal = isoProject(15.8, 1.9, 2.85, originX, originY, scale);
                ctx.fillStyle = '#5c1d05';
                ctx.font = `bold ${Math.round(8 * scale)}px "Press Start 2P", monospace`;
                ctx.textAlign = 'center';
                ctx.fillText('BAZAR Y RECREATIVOS', pGal.x + 1, pGal.y + 1);
                ctx.fillStyle = '#fff7ed';
                ctx.fillText('BAZAR Y RECREATIVOS', pGal.x, pGal.y);
              }
            }
          });

          // Murete jardinera este
          renderables.push({
            depth: 15.8 + 6.8,
            draw: () => {
              drawIsoBox(ctx, 12.15, 5.25, 0, 7.25, 3.1, 0.65, originX, originY, scale, {
                top: '#fb923c', left: '#ea580c', right: '#c2410c'
              }, OUTLINE);
              drawIsoBox(ctx, 12.35, 5.5, 0.65, 6.8, 2.6, 0.35, originX, originY, scale, {
                top: '#fde047', left: '#facc15', right: '#eab308'
              }, OUTLINE);
            }
          });

          // Colegio Público Villa Chorizo (exterior + vestíbulo)
          const isInsideSchool = (
            gameState.player.gx >= 12.8 && gameState.player.gx <= 19.2 &&
            gameState.player.gy >= 9.4 && gameState.player.gy <= 14.65
          );

          for (let ix = 13.05; ix < 18.95; ix += 0.6) {
            for (let iy = 9.7; iy < 14.4; iy += 0.6) {
              const chk = (Math.round(ix * 1.7) + Math.round(iy * 1.7)) % 2 === 0;
              drawIsoBox(ctx, ix, iy, 0, 0.6, 0.6, 0.03, originX, originY, scale, {
                top: chk ? '#fff7ed' : '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
            }
          }
          for (let ay = 10.6; ay <= 14.2; ay += 0.6) {
            drawIsoBox(ctx, 15.45, ay, 0.03, 1.0, 0.58, 0.03, originX, originY, scale, {
              top: '#dc2626', left: '#b91c1c', right: '#991b1b'
            }, OUTLINE);
          }

          renderables.push({
            depth: 16.0 + 9.5,
            draw: () => {
              drawIsoBox(ctx, 12.8, 9.4, 0, 6.4, 0.25, 2.35, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
              drawIsoBox(ctx, 15.35, 9.65, 0, 1.2, 0.12, 1.65, originX, originY, scale, {
                top: '#fde047', left: '#facc15', right: '#eab308'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 12.9 + 12.0,
            draw: () => {
              drawIsoBox(ctx, 12.8, 9.65, 0, 0.25, 4.73, 2.35, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
              drawIsoBox(ctx, 13.15, 10.2, 0, 0.55, 3.2, 1.45, originX, originY, scale, {
                top: '#ea580c', left: '#c2410c', right: '#9a3412'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 19.1 + 12.0,
            draw: () => {
              drawIsoBox(ctx, 18.95, 9.65, 0, 0.25, 4.73, 2.35, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
              drawIsoBox(ctx, 18.3, 10.2, 0, 0.55, 3.2, 1.45, originX, originY, scale, {
                top: '#ea580c', left: '#c2410c', right: '#9a3412'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 16.0 + 14.55,
            draw: () => {
              const southH = isInsideSchool ? 0.60 : 2.35;
              drawIsoBox(ctx, 12.8, 14.38, 0, 2.4, 0.25, southH, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
              drawIsoBox(ctx, 16.7, 14.38, 0, 2.5, 0.25, southH, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);

              drawIsoBox(ctx, 15.2, 14.38, 0, 0.16, 0.29, isInsideSchool ? 0.75 : 1.65, originX, originY, scale, {
                top: '#fde047', left: '#facc15', right: '#eab308'
              }, OUTLINE);
              drawIsoBox(ctx, 16.54, 14.38, 0, 0.16, 0.29, isInsideSchool ? 0.75 : 1.65, originX, originY, scale, {
                top: '#fde047', left: '#facc15', right: '#eab308'
              }, OUTLINE);

              if (!isInsideSchool) {
                drawIsoBox(ctx, 15.2, 14.38, 1.65, 1.5, 0.29, 0.70, originX, originY, scale, {
                  top: '#fed7aa', left: '#fdba74', right: '#fb923c'
                }, OUTLINE);
                drawIsoBox(ctx, 15.0, 14.67, 1.65, 1.9, 0.50, 0.22, originX, originY, scale, {
                  top: '#f97316', left: '#ea580c', right: '#c2410c'
                }, OUTLINE);
                drawIsoBox(ctx, 13.4, 14.63, 0.75, 1.1, 0.08, 0.75, originX, originY, scale, {
                  top: '#fef08a', left: '#fde047', right: '#facc15'
                }, OUTLINE);
                drawIsoBox(ctx, 17.3, 14.63, 0.75, 1.1, 0.08, 0.75, originX, originY, scale, {
                  top: '#fef08a', left: '#fde047', right: '#facc15'
                }, OUTLINE);

                drawIsoBox(ctx, 12.65, 9.25, 2.35, 6.7, 5.55, 0.45, originX, originY, scale, {
                  top: '#c2410c', left: '#9a3412', right: '#7c2d12'
                }, OUTLINE);
                drawIsoBox(ctx, 15.25, 11.2, 2.80, 1.5, 1.5, 0.95, originX, originY, scale, {
                  top: '#fde047', left: '#facc15', right: '#eab308'
                }, OUTLINE);

                const pSchool = isoProject(16.0, 12.0, 4.10 + Math.sin(animTime * 4) * 0.08, originX, originY, scale);
                ctx.fillStyle = '#5c1d05';
                ctx.font = `bold ${Math.round(10 * scale)}px "Press Start 2P", monospace`;
                ctx.textAlign = 'center';
                ctx.fillText('COLEGIO VILLA CHORIZO', pSchool.x + 1, pSchool.y + 1);
                ctx.fillStyle = '#fff7ed';
                ctx.fillText('COLEGIO VILLA CHORIZO', pSchool.x, pSchool.y);

                const pDoorSign = isoProject(15.95, 14.85, 2.05 + Math.sin(animTime * 5) * 0.08, originX, originY, scale);
                ctx.fillStyle = '#5c1d05';
                ctx.font = `bold ${Math.round(8 * scale)}px "Press Start 2P", monospace`;
                ctx.fillText('ENTRADA AL COLE', pDoorSign.x + 1, pDoorSign.y + 1);
                ctx.fillStyle = '#fde047';
                ctx.fillText('ENTRADA AL COLE', pDoorSign.x, pDoorSign.y);
              } else {
                const pInSchool = isoProject(16.0, 11.8, 1.75 + Math.sin(animTime * 4) * 0.08, originX, originY, scale);
                ctx.fillStyle = '#5c1d05';
                ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
                ctx.textAlign = 'center';
                ctx.fillText('VESTÍBULO DEL COLE — PULSA IR A CLASE', pInSchool.x + 1, pInSchool.y + 1);
                ctx.fillStyle = '#fde047';
                ctx.fillText('VESTÍBULO DEL COLE — PULSA IR A CLASE', pInSchool.x, pInSchool.y);
              }
            }
          });

          // Casas del barrio sur-oeste
          renderables.push({
            depth: 2.6 + 17.8,
            draw: () => {
              drawIsoBox(ctx, 1.0, 16.4, 0, 3.2, 2.8, 2.1, originX, originY, scale, {
                top: '#fed7aa', left: '#fdba74', right: '#fb923c'
              }, OUTLINE);
              drawIsoBox(ctx, 0.85, 16.25, 2.1, 3.5, 3.1, 0.45, originX, originY, scale, {
                top: '#c2410c', left: '#9a3412', right: '#7c2d12'
              }, OUTLINE);
            }
          });

          renderables.push({
            depth: 6.5 + 17.8,
            draw: () => {
              drawIsoBox(ctx, 5.2, 16.4, 0, 2.6, 2.8, 2.3, originX, originY, scale, {
                top: '#fde68a', left: '#fcd34d', right: '#fbbf24'
              }, OUTLINE);
              drawIsoBox(ctx, 5.05, 16.25, 2.3, 2.9, 3.1, 0.45, originX, originY, scale, {
                top: '#ea580c', left: '#c2410c', right: '#9a3412'
              }, OUTLINE);
            }
          });

          // Fuente del Chorizo
          renderables.push({
            depth: 2.7 + 7.8,
            draw: () => {
              drawIsoBox(ctx, 1.2, 6.4, 0, 3.0, 2.8, 0.42, originX, originY, scale, {
                top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
              const wave = Math.sin(animTime * 4) * 0.03;
              drawIsoBox(ctx, 1.4, 6.6, 0.42, 2.6, 2.4, 0.14 + wave, originX, originY, scale, {
                top: '#fde047', left: '#facc15', right: '#eab308'
              }, OUTLINE);
              drawIsoBox(ctx, 2.35, 7.45, 0.59, 0.7, 0.7, 0.56, originX, originY, scale, {
                top: '#ffedd5', left: '#fed7aa', right: '#fdba74'
              }, OUTLINE);
              drawIsoBox(ctx, 2.4, 7.5, 1.15, 0.6, 0.6, 0.65, originX, originY, scale, {
                top: '#dc2626', left: '#b91c1c', right: '#991b1b'
              }, OUTLINE);
              const pSign = isoProject(2.7, 7.8, 2.15, originX, originY, scale);
              ctx.fillStyle = '#5c1d05';
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillText('FUENTE CHORIZO', pSign.x + 1, pSign.y + 1);
              ctx.fillStyle = '#fff7ed';
              ctx.fillText('FUENTE CHORIZO', pSign.x, pSign.y);
            }
          });

          [[7.5, 4.7], [7.5, 11.4], [12.3, 15.0]].forEach(([lx, ly]) => {
            renderables.push({
              depth: lx + ly,
              draw: () => {
                drawIsoBox(ctx, lx - 0.08, ly - 0.08, 0, 0.16, 0.16, 1.75, originX, originY, scale, {
                  top: '#7c2d12', left: '#5c1d05', right: '#431407'
                }, OUTLINE);
                drawIsoBox(ctx, lx - 0.18, ly - 0.18, 1.75, 0.36, 0.36, 0.32, originX, originY, scale, {
                  top: '#fef08a', left: '#fde047', right: '#facc15'
                }, OUTLINE);
              }
            });
          });

          [[1.5, 11.8], [11.2, 13.2], [10.5, 18.2]].forEach(([tx, ty]) => {
            renderables.push({
              depth: tx + ty,
              draw: () => {
                drawIsoBox(ctx, tx - 0.2, ty - 0.2, 0, 0.4, 0.4, 1.2, originX, originY, scale, {
                  top: '#9a3412', left: '#7c2d12', right: '#5c1d05'
                }, OUTLINE);
                drawIsoBox(ctx, tx - 0.75, ty - 0.75, 1.2, 1.5, 1.5, 1.1, originX, originY, scale, {
                  top: '#fb923c', left: '#f97316', right: '#ea580c'
                }, OUTLINE);
              }
            });
          });

          if (this.npcs.angustias.propPoopPlaced) {
            renderables.push({
              depth: 6.6 + 5.9,
              draw: () => drawIsoItem(ctx, 'poop', 6.6, 5.9, 0, originX, originY, scale, 0, OUTLINE)
            });
          }

          if (this.npcs.toby.propDuckPlaced) {
            renderables.push({
              depth: this.npcs.toby.gx - 0.85 + this.npcs.toby.gy + 0.35,
              draw: () => drawIsoItem(ctx, 'duck', this.npcs.toby.gx - 0.85, this.npcs.toby.gy + 0.35, 0, originX, originY, scale, Math.abs(Math.sin(animTime * 8)) * 0.15, OUTLINE)
            });
          }

          const ang = this.npcs.angustias;
          renderables.push({
            depth: ang.gx + ang.gy,
            draw: () => {
              isoGroup(ctx, ang.gx - 0.33, ang.gx + 0.29, ang.gy - 0.29, ang.gy + 0.33, 0, 1.6, () => {
                drawIsoCharacter(ctx, {
                  gx: ang.gx, gy: ang.gy, gz: 0,
                  originX, originY, scale,
                  skinId: 'light', faceId: 'girl_lashes', hairColorId: 'white', hairStyleId: 'short', headId: 'normal',
                  angle: ang.angle,
                  walkCycle: ang.scared ? ang.fleeTimer : animTime * 3,
                  strokeColor: OUTLINE,
                  customOutfit: {
                    shirt: { top: '#fb923c', left: '#f97316', right: '#ea580c' },
                    pants: { top: '#9a3412', left: '#7c2d12', right: '#5c1d05' },
                    hasBackpack: false
                  }
                });
                const broomX = ang.gx - 0.25;
                const broomY = ang.gy + 0.25;
                drawIsoBox(ctx, broomX, broomY, 0.15, 0.08, 0.08, 1.15, originX, originY, scale, { top: '#fdba74', left: '#fb923c', right: '#f97316' }, OUTLINE);
                drawIsoBox(ctx, broomX - 0.1, broomY - 0.1, 0, 0.28, 0.28, 0.2, originX, originY, scale, { top: '#fde047', left: '#eab308', right: '#ca8a04' }, OUTLINE);
              }, { group: true });

              const pTag = isoProject(ang.gx, ang.gy, 1.95 + Math.sin(animTime * 5) * 0.06, originX, originY, scale);
              ctx.fillStyle = '#5c1d05';
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              const angLabel = ang.scared ? '¡AAAY QUÉ ASCO!' : 'Doña Angustias (!)';
              ctx.fillText(angLabel, pTag.x + 1, pTag.y + 1);
              ctx.fillStyle = ang.scared ? '#fecaca' : '#fde047';
              ctx.fillText(angLabel, pTag.x, pTag.y);
            }
          });

          const toby = this.npcs.toby;
          renderables.push({
            depth: toby.gx + toby.gy,
            draw: () => {
              isoGroup(ctx, toby.gx - 0.55, toby.gx + 0.55, toby.gy - 0.55, toby.gy + 0.55, 0, 1.1, () => {
                const pSh = isoProject(toby.gx, toby.gy, 0.01, originX, originY, scale);
                ctx.fillStyle = 'rgba(92, 29, 5, 0.28)';
                ctx.beginPath();
                ctx.ellipse(pSh.x, pSh.y, 21 * scale, 11 * scale, 0, 0, Math.PI * 2);
                ctx.fill();

                const hop = toby.distracted ? Math.abs(Math.sin(toby.chaseTimer)) * 0.22 : Math.abs(Math.sin(animTime * 5)) * 0.06;
                drawIsoRotatedBox(ctx, toby.gx, toby.gy, 0.24 + hop, 0.85, 0.42, 0.42, toby.angle, originX, originY, scale, {
                  top: '#ea580c', left: '#c2410c', right: '#9a3412'
                }, OUTLINE);
                const headOffX = toby.gx + Math.cos(toby.angle) * 0.38;
                const headOffY = toby.gy + Math.sin(toby.angle) * 0.38;
                drawIsoRotatedBox(ctx, headOffX, headOffY, 0.48 + hop, 0.42, 0.42, 0.38, toby.angle, originX, originY, scale, {
                  top: '#fb923c', left: '#f97316', right: '#ea580c'
                }, OUTLINE);
                drawIsoRotatedBox(ctx, toby.gx + Math.cos(toby.angle) * 0.25, toby.gy + Math.sin(toby.angle) * 0.25, 0.44 + hop, 0.14, 0.44, 0.16, toby.angle, originX, originY, scale, {
                  top: '#fef08a', left: '#facc15', right: '#eab308'
                }, OUTLINE);
              }, { group: true });

              const pTag = isoProject(toby.gx, toby.gy, 1.35 + Math.sin(animTime * 5) * 0.06, originX, originY, scale);
              ctx.fillStyle = '#5c1d05';
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              const tobyLabel = toby.distracted ? '¡GUAU! ¡PATO!' : 'Toby el Perro (!)';
              ctx.fillText(tobyLabel, pTag.x + 1, pTag.y + 1);
              ctx.fillStyle = toby.distracted ? '#fef08a' : '#fde047';
              ctx.fillText(tobyLabel, pTag.x, pTag.y);
            }
          });

          const pep = this.npcs.pepito;
          renderables.push({
            depth: pep.gx + pep.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: pep.gx, gy: pep.gy, gz: 0,
                originX, originY, scale,
                skinId: 'tanned', faceId: 'rascal_brow', hairColorId: 'black', hairStyleId: 'short', headId: 'normal',
                angle: pep.angle,
                walkCycle: Math.sin(animTime * 2) * 0.2,
                strokeColor: OUTLINE,
                customOutfit: {
                  shirt: { top: '#fde047', left: '#eab308', right: '#ca8a04' },
                  pants: { top: '#7c2d12', left: '#5c1d05', right: '#431407' },
                  hasBackpack: true,
                  backpack: { top: '#ef4444', left: '#dc2626', right: '#b91c1c' }
                }
              });

              const pTag = isoProject(pep.gx, pep.gy, 1.9 + Math.sin(animTime * 4) * 0.05, originX, originY, scale);
              ctx.fillStyle = '#5c1d05';
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillText('Pepito el Chivato', pTag.x + 1, pTag.y + 1);
              ctx.fillStyle = '#fff7ed';
              ctx.fillText('Pepito el Chivato', pTag.x, pTag.y);
            }
          });

          renderables.push({
            depth: gameState.player.gx + gameState.player.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: gameState.player.gx,
                gy: gameState.player.gy,
                gz: 0,
                originX, originY, scale,
                skinId: gameState.skinId,
                faceId: gameState.faceId,
                hairColorId: gameState.hairColorId,
                hairStyleId: gameState.hairStyleId,
                headId: gameState.headId,
                angle: gameState.player.facingAngle,
                walkCycle: gameState.player.walkCycle,
                showShadow: true,
                strokeColor: OUTLINE,
                hero: true
              });
            }
          });

          renderables.sort((a, b) => a.depth - b.depth);
          renderables.forEach(r => r.draw());
          isoFlush(ctx);

          renderExteriorSunlightAndDust(ctx, ctx.canvas.width, ctx.canvas.height, animTime);
        }
      },

      /**
       * ========================================================================
       * ESCENA 3: INTERIOR DEL COLEGIO PÚBLICO VILLA CHORIZO
       * Paleta escolar esmeralda/pizarra + crema cálido (#113226)
       * Recorrido narrativo:
       *  1. Vestíbulo Principal (izquierda) -> Aula 1º de Alimañas (arriba-izquierda)
       *     Reto 1: Don Severo corta el paso con una pizarra llena de ecuaciones
       *             imposibles. Usar la ESPONJA MULTIUSOS (slot 3) para borrarla.
       *  2. Pasillo Central de Taquillas -> Ala de Conserjería (arriba-derecha)
       *     Reto 2: El Conserje Anselmo bloquea el acceso a la campana/patio por
       *             una taquilla atascada. Usar el TORNILLO GIGANTE (slot 2) para
       *             desatornillarla.
       *  3. Campana del Recreo y Puerta Doble al Patio (derecha-abajo) -> ¡Final!
       * ========================================================================
       */
      /**
       * ========================================================================
       * ESCENA 3: EL AULA ABSURDA (Prof. Barropiso — Escoba y Examen Absurdo)
       * ========================================================================
       */
      aula_absurda: {
        id: 'aula_absurda',
        themeClass: 'theme-school',
        strokeColor: '#113226',
        badgeText: `${buildPixelIcon('school')} El Aula Absurda <small>(Escena 3)</small>`,

        gridCols: 10,
        gridRows: 9,
        spawn: { gx: 5.0, gy: 7.7, angle: -Math.PI * 0.5 },
        cameraFollow: false,

        problems: [
          {
            question: "Problema 1: Si un tren eléctrico viaja hacia el norte a 120 km/h y el viento sopla hacia el sur a 40 km/h, ¿de qué color son las mangas de mi chaleco?",
            options: [
              { text: "A) Transparentes, porque los chalecos no tienen mangas.", reply: "¡Ja! ¡Demasiado lógico! Pero aceptable para alguien que llega tarde." },
              { text: "B) Miércoles por la tarde con sabor a menta.", reply: "¡Brillante! Veo que estudiaste el temario de física cuántica aplicada a la carpintería." },
              { text: "C) El humo va hacia abajo porque el tren es submarino.", reply: "¡Exacto! Aunque yo soy una escoba y no sé leer relojes de arena." }
            ]
          },
          {
            question: "Problema 2: Tienes 3 manzanas en una mano y 4 peras en la otra. Si un ornitorrinco te pide la hora, ¿cuántos ladrillos hacen falta para pintar una jirafa?",
            options: [
              { text: "A) Ninguno, las jirafas ya vienen pintadas de fábrica.", reply: "¡Correcto! Y además tienen garantía de dos años contra manchas de humedad." },
              { text: "B) 42, pero solo si los ladrillos son zurdos.", reply: "¡Magistral! Me dan ganas de barrer el techo de pura emoción." },
              { text: "C) Depende de si el ornitorrinco lleva corbata.", reply: "Un detalle crucial que el 90% de los alumnos olvida. ¡Bien visto!" }
            ]
          },
          {
            question: "Problema 3 (Final): Si yo soy una escoba y tú llegaste tarde, ¿qué ocurre si divides un bocadillo de calamares entre cero?",
            options: [
              { text: "A) Aparece un agujero negro con olor a fritura.", reply: "¡Soberbio! Esa es la causa principal del Big Bang en la cafetería." },
              { text: "B) Se invoca al sindicato de fregonas enfadadas.", reply: "¡No nombres a las fregonas en mi clase! Tienes un 10, pero no vuelvas a decir esa palabra." },
              { text: "C) El bocadillo se come a sí mismo y apruebas el curso.", reply: "¡Lógica aplastante! Qué astucia, qué elegancia, qué desperdicio de calamares." }
            ]
          }
        ],

        onEnter() {
          if (gameState.inventory.length < 4) {
            gameState.inventory = MASTER_ITEMS.map(m => ({ id: m.id, name: m.name }));
          }
          gameState.missionFlags.dormitorioCompletado = true;
          gameState.missionFlags.colegioAlcanzado = true;

          this.seated = false;
          this.quizStep = 0;
          this.quizDone = Boolean(gameState.missionFlags.aulaAbsurdaCompletada);

          this.desks = [
            { gx: 2.2, gy: 3.4, occupied: true,  shirt: '#ef4444', hair: 'brown' },
            { gx: 4.8, gy: 3.4, occupied: true,  shirt: '#10b981', hair: 'blonde' },
            { gx: 7.4, gy: 3.4, occupied: true,  shirt: '#8b5cf6', hair: 'black' },
            { gx: 2.2, gy: 5.5, occupied: true,  shirt: '#f97316', hair: 'redhead' },
            { gx: 4.8, gy: 5.5, occupied: true,  shirt: '#ec4899', hair: 'black' },
            { gx: 7.4, gy: 5.5, occupied: false, isPlayerDesk: true }
          ];

          const modal = document.getElementById('absurd-quiz-modal');
          if (modal) modal.style.display = 'none';

          updateQuestAndHotbarUI();
          if (!this.quizDone) {
            showDialogue(
              'Prof. Barropiso (Escoba)',
              '¡Vaya, vaya! Miren quién decide aparecer. Llegas tan tarde que hasta el polvo ya se ha asentado. ¡Siéntate en tu pupitre vacío de la derecha (Fila 2) antes de que te barra!'
            );
          } else {
            showDialogue(
              'Prof. Barropiso (Escoba)',
              '¡Ya aprobaste mi examen absurdo! Sal por la puerta verde del fondo hacia el pasillo del colegio.'
            );
          }
        },

        isBlocked(gx, gy) {
          if (this.seated) return true;
          const enZonaPuerta = (gx >= 6.0 && gx <= 7.8 && gy >= 0.35 && gy < 1.75);
          if (!enZonaPuerta && (gx < 0.65 || gx > 9.25 || gy < 1.75 || gy > 8.25)) return true;
          return hitsSolid(gx, gy);
        },

        getContextualTarget() {
          const p = gameState.player;
          const myDesk = this.desks[5];
          if (!this.seated && !this.quizDone && Math.hypot(p.gx - myDesk.gx, p.gy - (myDesk.gy + 0.6)) < 1.75) {
            return { type: 'sit_desk', icon: 'school', label: 'SENTARSE', cssClass: 'ready' };
          }
          if (this.quizDone && Math.hypot(p.gx - 6.85, p.gy - 0.8) < 2.3) {
            return { type: 'go_hallway', icon: 'door', label: 'IR AL PASILLO', cssClass: 'ready-door' };
          }
          return { type: 'none', icon: 'hand', label: 'USAR / SENTAR', cssClass: '' };
        },

        openQuiz() {
          const modal = document.getElementById('absurd-quiz-modal');
          if (this.quizStep >= this.problems.length) {
            modal.style.display = 'none';
            this.seated = false;
            this.quizDone = true;
            gameState.missionFlags.aulaAbsurdaCompletada = true;
            gameState.player.gx = 8.5;
            gameState.player.gy = 6.2;
            sfx.fanfare();
            burst(7.4, 5.5, 1.5, '#6ee7b7');
            updateQuestAndHotbarUI();
            showDialogue(
              'Prof. Barropiso',
              '¡Ala! Ya os he dado la lección de hoy. Iros afuera que me dejáis todo lleno de miguitas.'
            );
            return;
          }

          const q = this.problems[this.quizStep];
          document.getElementById('absurd-step-badge').textContent = `${this.quizStep + 1}/${this.problems.length}`;
          document.getElementById('absurd-question-text').textContent = q.question;
          const list = document.getElementById('absurd-options-list');
          list.innerHTML = '';

          q.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mc-btn mc-btn-small';
            btn.style.justifyContent = 'flex-start';
            btn.style.textAlign = 'left';
            btn.style.lineHeight = '1.35';
            btn.style.padding = '10px 12px';
            btn.textContent = opt.text;
            btn.onclick = () => {
              sfx.pickup();
              modal.style.display = 'none';
              this.quizStep++;
              showDialogue('Prof. Barropiso (Escoba)', opt.reply);
              setTimeout(() => {
                if (SceneManager.getActiveScene().id === 'aula_absurda') {
                  this.openQuiz();
                }
              }, 1700);
            };
            list.appendChild(btn);
          });

          modal.style.display = 'flex';
        },

        interact(ctxTarget) {
          if (ctxTarget.type === 'sit_desk') {
            const myDesk = this.desks[5];
            this.seated = true;
            gameState.player.gx = myDesk.gx;
            gameState.player.gy = myDesk.gy + 0.52;
            gameState.player.facingAngle = -Math.PI * 0.5;
            walk.path = [];
            walk.act = false;
            sfx.click();
            showDialogue('Prof. Barropiso (Escoba)', '¡Ya has calentado la silla! Vamos con el examen sorpresa de lógica absurda.');
            setTimeout(() => {
              if (SceneManager.getActiveScene().id === 'aula_absurda' && this.seated) {
                this.openQuiz();
              }
            }, 1350);
          } else if (ctxTarget.type === 'go_hallway') {
            SceneManager.transitionTo('colegio_villa_chorizo', {
              heading: 'Saliendo al Pasillo Principal del Colegio...',
              subtext: 'Cargando Escena 4: colegio_villa_chorizo'
            });
          } else {
            sfx.click();
            if (this.quizDone) {
              showDialogue(gameState.playerName, '¡Examen aprobado! Acércate a la puerta verde del fondo junto a la pizarra y pulsa IR AL PASILLO.');
            } else {
              showDialogue(gameState.playerName, 'Tengo que ir a mi pupitre vacío de la derecha (Fila 2) y pulsar SENTARSE.');
            }
          }
        },

        render(ctx, originX, originY, scale, animTime) {
          const COLS = this.gridCols;
          const ROWS = this.gridRows;
          const OUTLINE = this.strokeColor;

          // Suelo de tarima cálida del aula
          for (let gx = 0; gx < COLS; gx++) {
            for (let gy = 0; gy < ROWS; gy++) {
              const isDoorMat = (gx >= 4 && gx <= 5 && gy === ROWS - 1);
              const isSeatZone = (!this.quizDone && !this.seated && gx >= 7 && gx <= 8 && gy === 6);
              const col = isDoorMat
                ? '#b45309'
                : (isSeatZone
                    ? (Math.sin(animTime * 6) > 0 ? '#7dd3fc' : '#bae6fd')
                    : ((gx + gy) % 2 === 0 ? '#fde68a' : '#fcd34d'));
              drawIsoTile(ctx, gx, gy, 0, originX, originY, scale, col, OUTLINE);
            }
          }

          // Paredes norte y oeste
          for (let gx = 0; gx < COLS; gx++) {
            drawIsoBox(ctx, gx, -0.35, 0, 1, 0.35, 2.35, originX, originY, scale,
              { top: '#ecfdf5', left: '#d1fae5', right: '#a7f3d0' }, OUTLINE);
          }
          for (let gy = 0; gy < ROWS; gy++) {
            drawIsoBox(ctx, -0.35, gy, 0, 0.35, 1, 2.35, originX, originY, scale,
              { top: '#ecfdf5', left: '#d1fae5', right: '#a7f3d0' }, OUTLINE);
          }

          // Ventanas en pared izquierda
          [2.0, 5.2].forEach(wy => {
            drawIsoBox(ctx, -0.05, wy, 0.85, 0.08, 1.3, 1.0, originX, originY, scale,
              { top: '#e0f2fe', left: '#bae6fd', right: '#7dd3fc' }, OUTLINE);
          });

          // Pizarra verde con ecuaciones absurdas
          drawIsoBox(ctx, 1.6, 0.02, 0.82, 3.6, 0.14, 1.3, originX, originY, scale,
            { top: '#14532d', left: '#166534', right: '#052e16' }, OUTLINE);
          const pBoard = isoProject(3.4, 0.1, 1.48, originX, originY, scale);
          ctx.save();
          ctx.fillStyle = '#ecfdf5';
          ctx.font = `bold ${Math.max(8, Math.round(scale * 0.24))}px monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('2 + 2 = PEZ', pBoard.x, pBoard.y - 3);
          ctx.fillText('E = ESCOBA x CERDAS²', pBoard.x, pBoard.y + 8);
          ctx.restore();

          // Puerta verde de salida al pasillo
          const doorOpen = this.quizDone;
          drawIsoBox(ctx, 6.2, 0.02, 0, 1.35, 0.16, 1.9, originX, originY, scale,
            doorOpen
              ? { top: '#6ee7b7', left: '#34d399', right: '#10b981' }
              : { top: '#a7f3d0', left: '#6ee7b7', right: '#059669' }, OUTLINE);

          // Mesa del profesor y manzana
          drawIsoBox(ctx, 3.7, 1.15, 0, 2.3, 0.85, 0.72, originX, originY, scale,
            { top: '#b45309', left: '#92400e', right: '#78350f' }, OUTLINE);
          drawIsoBox(ctx, 5.4, 1.4, 0.72, 0.24, 0.24, 0.22, originX, originY, scale,
            { top: '#f87171', left: '#ef4444', right: '#dc2626' }, OUTLINE);

          // Prof. Barropiso (Escoba isométrica animada con gafas)
          const bounce = Math.abs(Math.sin(animTime * 4.2)) * 0.08;
          drawIsoBox(ctx, 4.65, 0.72, bounce, 0.48, 0.34, 0.28, originX, originY, scale,
            { top: '#fde047', left: '#eab308', right: '#ca8a04' }, OUTLINE);
          drawIsoBox(ctx, 4.63, 0.70, 0.28 + bounce, 0.52, 0.38, 0.14, originX, originY, scale,
            { top: '#ef4444', left: '#dc2626', right: '#b91c1c' }, OUTLINE);
          drawIsoBox(ctx, 4.82, 0.82, 0.42 + bounce, 0.14, 0.14, 1.18, originX, originY, scale,
            { top: '#f59e0b', left: '#d97706', right: '#b45309' }, OUTLINE);
          // Gafas en el palo
          drawIsoBox(ctx, 4.74, 0.94, 1.18 + bounce, 0.30, 0.08, 0.14, originX, originY, scale,
            { top: '#ffffff', left: '#e2e8f0', right: '#cbd5e1' }, OUTLINE);

          const pProf = isoProject(4.88, 0.88, 1.85 + bounce, originX, originY, scale);
          ctx.save();
          ctx.fillStyle = '#065f46';
          ctx.font = `bold ${Math.max(9, Math.round(scale * 0.26))}px monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('PROF. BARROPISO', pProf.x, pProf.y);
          ctx.restore();

          // 6 Pupitres + compañeros + protagonista
          this.desks.forEach(d => {
            // Silla
            drawIsoBox(ctx, d.gx - 0.32, d.gy + 0.36, 0, 0.64, 0.45, 0.34, originX, originY, scale,
              { top: '#64748b', left: '#475569', right: '#334155' }, OUTLINE);

            // Alumno sentado (o jugador si ya está sentado)
            if (d.occupied) {
              drawIsoCharacter(ctx, {
                gx: d.gx, gy: d.gy + 0.52, gz: 0, originX, originY, scale,
                hairColorId: d.hair, angle: -Math.PI * 0.5, strokeColor: OUTLINE,
                customOutfit: {
                  shirt: { top: d.shirt, left: d.shirt, right: d.shirt },
                  pants: { top: '#1e293b', left: '#0f172a', right: '#020617' },
                  hasBackpack: false
                }
              });
            } else if (this.seated && d.isPlayerDesk) {
              drawIsoCharacter(ctx, {
                gx: gameState.player.gx, gy: gameState.player.gy, gz: 0, originX, originY, scale,
                skinId: gameState.skinId, faceId: gameState.faceId, hairColorId: gameState.hairColorId,
                hairStyleId: gameState.hairStyleId, headId: gameState.headId,
                angle: -Math.PI * 0.5, walkCycle: 0,
                strokeColor: OUTLINE, hero: true
              });
            }

            // Tablero del pupitre (en azul cielo si es tu pupitre)
            drawIsoBox(ctx, d.gx - 0.68, d.gy - 0.42, 0, 1.36, 0.82, 0.62, originX, originY, scale,
              d.isPlayerDesk
                ? { top: '#38bdf8', left: '#0284c7', right: '#0369a1' }
                : { top: '#d97706', left: '#b45309', right: '#92400e' }, OUTLINE);
            // Cuaderno sobre el pupitre
            drawIsoBox(ctx, d.gx - 0.25, d.gy - 0.18, 0.62, 0.42, 0.34, 0.05, originX, originY, scale,
              { top: '#ffffff', left: '#f1f5f9', right: '#e2e8f0' }, OUTLINE);

            if (d.isPlayerDesk && !this.seated && !this.quizDone) {
              const pTag = isoProject(d.gx, d.gy, 1.15, originX, originY, scale);
              ctx.save();
              ctx.fillStyle = '#0369a1';
              ctx.font = `bold ${Math.max(9, Math.round(scale * 0.26))}px monospace`;
              ctx.textAlign = 'center';
              ctx.fillText('TU PUPITRE', pTag.x, pTag.y);
              ctx.restore();
            }
          });

          // Protagonista caminando libremente si no está sentado
          if (!this.seated) {
            drawIsoCharacter(ctx, {
              gx: gameState.player.gx, gy: gameState.player.gy, gz: 0, originX, originY, scale,
              skinId: gameState.skinId, faceId: gameState.faceId, hairColorId: gameState.hairColorId,
              hairStyleId: gameState.hairStyleId, headId: gameState.headId,
              angle: gameState.player.facingAngle, walkCycle: gameState.player.walkCycle,
              strokeColor: OUTLINE, hero: true
            });
          }

          isoFlush(ctx);
        }
      },

      colegio_villa_chorizo: {
        id: 'colegio_villa_chorizo',
        themeClass: 'theme-school',
        strokeColor: '#113226',
        badgeText: `${buildPixelIcon('school')} Colegio Villa Chorizo <small>(Escena 4)</small>`,

        gridCols: 18,
        gridRows: 16,
        spawn: { gx: 2.5, gy: 11.4, angle: -Math.PI * 0.5 },
        cameraFollow: true,

        onEnter() {
          if (gameState.inventory.length < 4) {
            gameState.inventory = MASTER_ITEMS.map(m => ({ id: m.id, name: m.name }));
          }
          gameState.missionFlags.dormitorioCompletado = true;
          gameState.missionFlags.colegioAlcanzado = true;

          this.npcs = {
            severo: {
              id: 'severo',
              name: 'Don Severo (Mates)',
              gx: 6.8,
              gy: 3.6,
              angle: Math.PI * 0.5,
              boardCleaned: gameState.missionFlags.pizarraBorrada,
              stepAsideTimer: 0
            },
            anselmo: {
              id: 'anselmo',
              name: 'Conserje Anselmo',
              gx: 12.6,
              gy: 4.4,
              angle: Math.PI * 0.5,
              lockerOpened: gameState.missionFlags.taquillaAbierta,
              moveTimer: 0
            },
            pepitoCole: {
              id: 'pepitoCole',
              name: 'Pepito el Chivato',
              gx: 14.3,
              gy: 11.8,
              angle: Math.PI
            }
          };

          updateQuestAndHotbarUI();
          if (!this.npcs.severo.boardCleaned) {
            showDialogue(
              gameState.playerName,
              '¡Ya estamos dentro del Colegio Público Villa Chorizo! Don Severo vigila el pasillo con esa pizarra monstruosa... ¡A ver qué llevo en la mochila!'
            );
          } else if (!this.npcs.anselmo.lockerOpened) {
            showDialogue(
              gameState.playerName,
              '¡Pizarra limpia! Ahora el Conserje Anselmo bloquea el ala este por una taquilla atascada con bisagras oxidadas.'
            );
          } else {
            showDialogue(
              gameState.playerName,
              '¡Todo despejado! Ve hasta la Campana Dorada y la Puerta del Recreo a la derecha para tocar el timbre.'
            );
          }
        },

        update(dt) {
          // Don Severo se aparta hacia el pupitre del profesor cuando se borra la pizarra
          const sev = this.npcs.severo;
          if (sev.boardCleaned && sev.gx > 2.4) {
            sev.gx = Math.max(2.4, sev.gx - dt * 4.2);
            sev.gy = Math.max(2.1, sev.gy - dt * 1.4);
            sev.angle = Math.PI * 0.25;
            sev.stepAsideTimer += dt * 16;
          }

          // Conserje Anselmo se retira al cuarto de escobas cuando se abre la taquilla
          const ans = this.npcs.anselmo;
          if (ans.lockerOpened && ans.gx > 10.6) {
            ans.gx = Math.max(10.6, ans.gx - dt * 4.2);
            ans.gy = Math.max(2.2, ans.gy - dt * 2.0);
            ans.angle = Math.PI;
            ans.moveTimer += dt * 16;
          }
        },

        isBlocked(gx, gy) {
          // Límites exteriores del edificio escolar 18x16
          if (gx < 0.6 || gx > 17.3 || gy < 0.6 || gy > 14.8) return true;

          // Sólidos registrados por el renderizador (muros, pupitres, taquillas, fuentes, etc.)
          if (hitsSolid(gx, gy)) return true;

          const n = this.npcs;
          if (hitsNpc(gx, gy, n.severo, 0.34) || hitsNpc(gx, gy, n.anselmo, 0.34) || hitsNpc(gx, gy, n.pepitoCole, 0.30)) {
            return true;
          }

          // BLOQUEO NARRATIVO 1: Don Severo corta el paso entre el Aula y el Pasillo Central (gx: 6.2..7.5, gy: 1.0..6.4)
          if (!this.npcs.severo.boardCleaned) {
            if (gx >= 6.2 && gx <= 7.5 && gy >= 1.0 && gy <= 6.4) return true;
          }

          // BLOQUEO NARRATIVO 2: Conserje Anselmo corta el paso hacia el Ala del Recreo (gx: 11.8..13.4, gy: 1.0..6.4)
          if (!this.npcs.anselmo.lockerOpened) {
            if (gx >= 11.8 && gx <= 13.4 && gy >= 1.0 && gy <= 6.4) return true;
          }

          return false;
        },

        getContextualTarget() {
          const p = gameState.player;
          const activeItem = gameState.inventory[gameState.selectedSlot];

          // Puerta de salida a la calle (vestíbulo abajo-izquierda)
          if (Math.hypot(p.gx - 2.5, p.gy - 12.1) < 1.55) {
            return { type: 'exit_to_street', icon: 'town', label: 'SALIR A CALLE', cssClass: 'ready-door' };
          }

          // 1) Don Severo y la Pizarra de Mates (gx ~ 5.5..6.8, gy ~ 2.0..4.5)
          const sev = this.npcs.severo;
          if (!sev.boardCleaned && Math.hypot(p.gx - sev.gx, p.gy - sev.gy) < 2.5) {
            if (activeItem && activeItem.id === 'sponge') {
              return { type: 'use_sponge_board', icon: 'sponge', label: 'USAR ESPONJA', cssClass: 'ready-item' };
            }
            return { type: 'talk_severo', icon: 'chat', label: 'HABLAR PROFE', cssClass: 'ready' };
          }

          // 2) Conserje Anselmo y la Taquilla Atascada (gx ~ 12.6, gy ~ 3.2..5.0)
          const ans = this.npcs.anselmo;
          if (!ans.lockerOpened && Math.hypot(p.gx - ans.gx, p.gy - ans.gy) < 2.5) {
            if (activeItem && activeItem.id === 'screw') {
              return { type: 'use_screw_locker', icon: 'screw', label: 'USAR TORNILLO', cssClass: 'ready-item' };
            }
            return { type: 'talk_anselmo', icon: 'chat', label: 'CONSERJE', cssClass: 'ready' };
          }

          // 3) Pepito el Chivato junto al Patio del Recreo
          const pep = this.npcs.pepitoCole;
          if (Math.hypot(p.gx - pep.gx, p.gy - pep.gy) < 2.1) {
            return { type: 'talk_pepito_cole', icon: 'kid', label: 'HABLAR PEPITO', cssClass: 'ready' };
          }

          // 4) Campana del Recreo y Puerta Doble del Patio (gx ~ 15.5, gy ~ 11.2)
          if (Math.hypot(p.gx - 15.5, p.gy - 11.2) < 2.3) {
            return { type: 'ring_recess_bell', icon: 'bell', label: 'TOCAR TIMBRE', cssClass: 'ready-door' };
          }

          // Trofeos del Vestíbulo
          if (Math.hypot(p.gx - 4.2, p.gy - 8.5) < 1.8) {
            return { type: 'trophy_case', icon: 'school', label: 'VITRINA TROFEOS', cssClass: '' };
          }

          return { type: 'none', icon: 'hand', label: 'USAR / HABLAR', cssClass: '' };
        },

        interact(ctxTarget) {
          const sev = this.npcs.severo;
          const ans = this.npcs.anselmo;

          if (ctxTarget.type === 'exit_to_street') {
            SceneManager.transitionTo('exterior_villa_chorizo', {
              heading: 'Saliendo al patio exterior de Villa Chorizo...',
              subtext: 'Volviendo a Escena 2: exterior_villa_chorizo'
            });
          } else if (ctxTarget.type === 'use_sponge_board') {
            sfx.wipe();
            burst(4.6, 1.3, 1.5, '#fef08a');
            burst(sev.gx, sev.gy, 1.2, '#ffffff');
            sev.boardCleaned = true;
            gameState.missionFlags.pizarraBorrada = true;
            updateQuestAndHotbarUI();
            VillaChorizoStorage.save({
              nombre: gameState.playerName,
              custom: { skin: gameState.skinId, head: gameState.headId, face: gameState.faceId, hairColor: gameState.hairColorId, hairLength: gameState.hairStyleId },
              inventario: gameState.inventory,
              estadoMisiones: gameState.missionFlags,
              escenaActual: 'colegio_villa_chorizo'
            });
            showDialogue(
              'Don Severo (Mates)',
              '¡¿PERO QUÉ HACES CON ESA ESPONJA?! ¡Has borrado la raíz cuadrada de chorizo al cubo! ¡Tendré que volver a escribirla desde cero!'
            );
          } else if (ctxTarget.type === 'talk_severo') {
            sfx.click();
            showDialogue(
              'Don Severo (Mates)',
              '¡Nadie avanza por el pasillo hasta resolver la pizarra! (Selecciona la ESPONJA MULTIUSOS en el slot 3 abajo y pulsa USAR ESPONJA)'
            );
          } else if (ctxTarget.type === 'use_screw_locker') {
            sfx.wrench();
            burst(12.2, 1.5, 1.3, '#bae6fd');
            burst(ans.gx, ans.gy, 1.1, '#fde047');
            ans.lockerOpened = true;
            gameState.missionFlags.taquillaAbierta = true;
            updateQuestAndHotbarUI();
            VillaChorizoStorage.save({
              nombre: gameState.playerName,
              custom: { skin: gameState.skinId, head: gameState.headId, face: gameState.faceId, hairColor: gameState.hairColorId, hairLength: gameState.hairStyleId },
              inventario: gameState.inventory,
              estadoMisiones: gameState.missionFlags,
              escenaActual: 'colegio_villa_chorizo'
            });
            showDialogue(
              'Conserje Anselmo',
              '¡CLACK-CRAC! ¡Ostras, ese tornillo gigante encaja al milímetro en la bisagra! ¡Ya puedo abrir mi cuarto de fregonas, pasa!'
            );
          } else if (ctxTarget.type === 'talk_anselmo') {
            sfx.click();
            showDialogue(
              'Conserje Anselmo',
              '¡Cuidado chaval! La taquilla maestra está bloqueada sin perno y no deja pasar. (Selecciona el TORNILLO GIGANTE en el slot 2 abajo y pulsa USAR TORNILLO)'
            );
          } else if (ctxTarget.type === 'talk_pepito_cole') {
            sfx.click();
            showDialogue(
              'Pepito el Chivato',
              `¡Eres un crack, ${gameState.playerName}! Toca la Campana Dorada junto a la puerta verde del patio y nos vamos todos al recreo.`
            );
          } else if (ctxTarget.type === 'ring_recess_bell') {
            if (!sev.boardCleaned || !ans.lockerOpened) {
              sfx.locked();
              showDialogue(gameState.playerName, '¡Aún no puedo llegar al timbre del recreo!');
              return;
            }
            sfx.schoolBell();
            burst(15.6, 10.6, 1.8, '#fde047');
            gameState.missionFlags.recreoAlcanzado = true;
            updateQuestAndHotbarUI();
            const saveInfo = VillaChorizoStorage.save({
              nombre: gameState.playerName,
              custom: { skin: gameState.skinId, head: gameState.headId, face: gameState.faceId, hairColor: gameState.hairColorId, hairLength: gameState.hairStyleId },
              inventario: gameState.inventory,
              estadoMisiones: gameState.missionFlags,
              escenaActual: 'colegio_villa_chorizo'
            });
            setTimeout(() => sfx.fanfare(), 350);
            SceneManager.transitionTo('despacho_director', {
              heading: '¡Al Despacho del Director Sobrasado!',
              subtext: 'Cargando Escena 5: despacho_director'
            });
          } else if (ctxTarget.type === 'trophy_case') {
            sfx.click();
            showDialogue(gameState.playerName, '«Copa Regional de Lanzamiento de Bocadillo de Chorizo — Colegio Público Villa Chorizo».');
          } else {
            sfx.click();
            if (!sev.boardCleaned) {
              showDialogue(gameState.playerName, 'Acércate a Don Severo en el aula y usa la Esponja Multiusos (slot 3) para borrar su pizarra.');
            } else if (!ans.lockerOpened) {
              showDialogue(gameState.playerName, 'Sigue por el pasillo superior hasta el Conserje Anselmo y usa el Tornillo Gigante (slot 2).');
            } else {
              showDialogue(gameState.playerName, '¡Baja por el ala derecha hasta la Campana Dorada del Recreo y pulsa TOCAR TIMBRE!');
            }
          }
        },

        render(ctx, originX, originY, scale, animTime) {
          const COLS = this.gridCols;
          const ROWS = this.gridRows;
          const OUTLINE = this.strokeColor; // #113226

          // 1. Suelo de baldosas escolares en crema / menta suave
          for (let gx = 0; gx < COLS; gx++) {
            for (let gy = 0; gy < ROWS; gy++) {
              // El hueco inferior izquierdo (gx: 6..11, gy: 7..15) forma un patio interior cerrado con muros
              if (gx >= 6 && gx <= 11 && gy >= 7) {
                drawIsoTile(ctx, gx, gy, 0, originX, originY, scale, (gx + gy) % 2 === 0 ? '#6ee7b7' : '#34d399', OUTLINE);
                continue;
              }
              let tileCol = (gx + gy) % 2 === 0 ? '#fefce8' : '#ecfdf5';
              // Pasillo superior conector (gy: 1..5)
              if (gy >= 1 && gy <= 5 && gx >= 5 && gx <= 13) {
                tileCol = (gx + gy) % 2 === 0 ? '#d1fae5' : '#a7f3d0';
              }
              // Alfombra roja en la entrada del vestíbulo y salida al recreo
              if ((gx >= 2 && gx <= 3 && gy >= 11 && gy <= 12) || (gx >= 15 && gx <= 16 && gy >= 11 && gy <= 12)) {
                tileCol = '#fca5a5';
              }
              drawIsoTile(ctx, gx, gy, 0, originX, originY, scale, tileCol, OUTLINE);
            }
          }

          // 2. Muros perimetrales traseros (norte gy=0 y oeste gx=0) con ventanas escolares luminosas
          for (let gx = 0; gx < COLS; gx++) {
            drawIsoBox(ctx, gx, -0.35, 0, 1, 0.35, 1.0, originX, originY, scale, {
              top: '#6ee7b7', left: '#10b981', right: '#059669'
            }, OUTLINE);
            const isWin = (gx === 1 || gx === 2 || gx === 8 || gx === 9 || gx === 15 || gx === 16);
            if (isWin) {
              drawIsoBox(ctx, gx, -0.35, 1.0, 1, 0.35, 1.15, originX, originY, scale, {
                top: '#ffffff', left: '#fef9c3', right: '#fef08a'
              }, OUTLINE);
              drawIsoBox(ctx, gx, -0.35, 2.15, 1, 0.35, 0.35, originX, originY, scale, {
                top: '#ecfdf5', left: '#d1fae5', right: '#a7f3d0'
              }, OUTLINE);
            } else {
              drawIsoBox(ctx, gx, -0.35, 1.0, 1, 0.35, 1.5, originX, originY, scale, {
                top: '#ecfdf5', left: '#d1fae5', right: '#a7f3d0'
              }, OUTLINE);
            }
          }

          for (let gy = 0; gy < 13; gy++) {
            drawIsoBox(ctx, -0.35, gy, 0, 0.35, 1, 1.0, originX, originY, scale, {
              top: '#6ee7b7', left: '#10b981', right: '#059669'
            }, OUTLINE);
            drawIsoBox(ctx, -0.35, gy, 1.0, 0.35, 1, 1.5, originX, originY, scale, {
              top: '#ecfdf5', left: '#d1fae5', right: '#a7f3d0'
            }, OUTLINE);
          }

          // 3. Objetos, tabiques interiores, mobiliario y personajes
          const renderables = [];

          // Tabique central en forma de U que separa el Vestíbulo (izq), Pasillo (arriba) y Ala Recreo (der)
          renderables.push({
            depth: 8.8 + 9.5,
            draw: () => {
              // Muro oeste del patio interior (gx = 5.65, gy = 6.5..12.8)
              drawIsoBox(ctx, 5.65, 6.5, 0, 0.35, 6.3, 2.15, originX, originY, scale, {
                top: '#d1fae5', left: '#6ee7b7', right: '#34d399'
              }, OUTLINE);
              // Muro norte del patio interior (gx = 6.0..12.0, gy = 6.5)
              drawIsoBox(ctx, 6.0, 6.5, 0, 6.0, 0.35, 2.15, originX, originY, scale, {
                top: '#d1fae5', left: '#6ee7b7', right: '#34d399'
              }, OUTLINE);
              // Muro este del patio interior (gx = 12.0, gy = 6.5..12.8)
              drawIsoBox(ctx, 12.0, 6.5, 0, 0.35, 6.3, 2.15, originX, originY, scale, {
                top: '#d1fae5', left: '#6ee7b7', right: '#34d399'
              }, OUTLINE);
            }
          });

          // Vitrina de Trofeos en el Vestíbulo (gx = 4.2, gy = 8.4)
          renderables.push({
            depth: 4.5 + 8.6,
            draw: () => {
              drawIsoBox(ctx, 4.1, 7.6, 0, 1.2, 1.7, 0.85, originX, originY, scale, {
                top: '#b45309', left: '#92400e', right: '#78350f'
              }, OUTLINE);
              drawIsoBox(ctx, 4.2, 7.7, 0.85, 1.0, 1.5, 0.95, originX, originY, scale, {
                top: 'rgba(224, 242, 254, 0.82)', left: 'rgba(186, 230, 253, 0.78)', right: 'rgba(125, 211, 252, 0.78)'
              }, OUTLINE);
              // Copa dorada interior
              drawIsoBox(ctx, 4.5, 8.2, 0.92, 0.36, 0.36, 0.55, originX, originY, scale, {
                top: '#fde047', left: '#eab308', right: '#ca8a04'
              }, OUTLINE);
            }
          });

          // Pizarra Verde de Don Severo en la pared norte del Aula (gx = 3.5..6.0, gy = 0.05)
          renderables.push({
            depth: 4.8 + 0.25,
            draw: () => {
              // Marco de madera
              drawIsoBox(ctx, 3.4, 0.02, 0.82, 2.7, 0.16, 1.38, originX, originY, scale, {
                top: '#b45309', left: '#92400e', right: '#78350f'
              }, OUTLINE);
              // Superficie de la pizarra (verde oscuro con tiza o limpia brillante)
              const cleaned = this.npcs.severo.boardCleaned;
              drawIsoBox(ctx, 3.52, 0.06, 0.92, 2.46, 0.14, 1.18, originX, originY, scale, cleaned
                ? { top: '#10b981', left: '#059669', right: '#047857' }
                : { top: '#14532d', left: '#166534', right: '#052e16' }, OUTLINE);

              const pBoard = isoProject(4.75, 0.15, 1.62, originX, originY, scale);
              ctx.font = `bold ${Math.round(8.5 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              if (!cleaned) {
                ctx.fillStyle = '#ffffff';
                ctx.fillText('2x + CHORIZO = ∞', pBoard.x, pBoard.y);
              } else {
                ctx.fillStyle = '#fef08a';
                ctx.fillText('¡PIZARRA LIMPIA!', pBoard.x, pBoard.y);
              }
            }
          });

          // Pupitres escolares en el Aula (izquierda)
          [[1.2, 3.3], [3.3, 3.3], [1.2, 5.1], [3.3, 5.1]].forEach(([dx, dy]) => {
            renderables.push({
              depth: dx + 0.65 + dy + 0.45,
              draw: () => {
                // Mesa pupitre
                drawIsoBox(ctx, dx, dy, 0, 1.3, 0.85, 0.64, originX, originY, scale, {
                  top: '#fde68a', left: '#f59e0b', right: '#d97706'
                }, OUTLINE);
                // Silla detrás
                drawIsoBox(ctx, dx + 0.35, dy + 0.92, 0, 0.6, 0.45, 0.42, originX, originY, scale, {
                  top: '#34d399', left: '#10b981', right: '#059669'
                }, OUTLINE);
              }
            });
          });

          // Fila de Taquillas Metálicas en el Pasillo Superior (gx = 8.2..12.6, gy = 0.25)
          for (let i = 0; i < 5; i++) {
            const lx = 8.2 + i * 0.92;
            const isJammedLocker = (i === 4);
            const opened = this.npcs.anselmo.lockerOpened;
            renderables.push({
              depth: lx + 0.45 + 0.55,
              draw: () => {
                const col = isJammedLocker
                  ? (opened
                      ? { top: '#6ee7b7', left: '#10b981', right: '#059669' }
                      : { top: '#fca5a5', left: '#ef4444', right: '#b91c1c' })
                  : { top: '#bae6fd', left: '#38bdf8', right: '#0284c7' };
                drawIsoBox(ctx, lx, 0.25, 0, 0.84, 0.65, 1.85, originX, originY, scale, col, OUTLINE);

                if (isJammedLocker) {
                  const pLock = isoProject(lx + 0.42, 0.6, 2.05 + Math.sin(animTime * 4) * 0.06, originX, originY, scale);
                  ctx.font = `bold ${Math.round(8 * scale)}px "Press Start 2P", monospace`;
                  ctx.textAlign = 'center';
                  ctx.fillStyle = opened ? '#fef08a' : '#ffffff';
                  ctx.fillText(opened ? '¡DESATASCADA!' : 'TAQUILLA (!)', pLock.x, pLock.y);
                }
              }
            });
          }

          // Bebedero escolar en el pasillo (gx = 9.5, gy = 5.6)
          renderables.push({
            depth: 9.8 + 5.9,
            draw: () => {
              drawIsoBox(ctx, 9.4, 5.55, 0, 0.85, 0.65, 0.78, originX, originY, scale, {
                top: '#e0f2fe', left: '#7dd3fc', right: '#38bdf8'
              }, OUTLINE);
              drawIsoBox(ctx, 9.65, 5.7, 0.78, 0.35, 0.35, 0.22, originX, originY, scale, {
                top: '#fde047', left: '#eab308', right: '#ca8a04'
              }, OUTLINE);
            }
          });

          // Puerta de entrada desde la calle (abajo-izquierda, gx = 1.8..3.2, gy = 12.6)
          renderables.push({
            depth: 2.5 + 12.8,
            draw: () => {
              drawIsoBox(ctx, 1.7, 12.55, 0, 1.6, 0.32, 1.85, originX, originY, scale, {
                top: '#fb923c', left: '#ea580c', right: '#c2410c'
              }, OUTLINE);
              const pExit = isoProject(2.5, 12.7, 2.15, originX, originY, scale);
              ctx.font = `bold ${Math.round(8 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillStyle = '#fed7aa';
              ctx.fillText('SALIDA CALLE', pExit.x, pExit.y);
            }
          });

          // Campana Dorada y Puerta Doble al Patio del Recreo (abajo-derecha, gx = 14.8..16.6, gy = 12.55)
          renderables.push({
            depth: 15.6 + 12.8,
            draw: () => {
              // Doble puerta verde esmeralda al patio
              drawIsoBox(ctx, 14.8, 12.55, 0, 1.8, 0.32, 1.95, originX, originY, scale, {
                top: '#34d399', left: '#10b981', right: '#047857'
              }, OUTLINE);
              // Poste y Campana Dorada del Recreo junto a la puerta
              drawIsoBox(ctx, 16.75, 11.4, 0, 0.35, 0.35, 1.55, originX, originY, scale, {
                top: '#b45309', left: '#92400e', right: '#78350f'
              }, OUTLINE);
              const bellSwing = Math.sin(animTime * 6) * 0.05;
              drawIsoBox(ctx, 16.62 + bellSwing, 11.28, 1.55, 0.58, 0.58, 0.48, originX, originY, scale, {
                top: '#fef08a', left: '#facc15', right: '#eab308'
              }, OUTLINE);

              const pBell = isoProject(15.8, 11.9, 2.35 + Math.sin(animTime * 5) * 0.08, originX, originY, scale);
              ctx.font = `bold ${Math.round(9.5 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillStyle = '#fde047';
              ctx.fillText('TIMBRE RECREO', pBell.x, pBell.y);
            }
          });

          // NPC 1: Don Severo (Profesor de Matemáticas)
          const sev = this.npcs.severo;
          renderables.push({
            depth: sev.gx + sev.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: sev.gx, gy: sev.gy, gz: 0,
                originX, originY, scale,
                skinId: 'light', faceId: 'rascal_brow', hairColorId: 'white', hairStyleId: 'short', headId: 'normal',
                angle: sev.angle,
                walkCycle: sev.boardCleaned ? sev.stepAsideTimer : Math.sin(animTime * 2) * 0.25,
                strokeColor: OUTLINE,
                customOutfit: {
                  shirt: { top: '#059669', left: '#047857', right: '#065f46' },
                  pants: { top: '#1e293b', left: '#0f172a', right: '#020617' },
                  hasBackpack: false
                }
              });
              const pTag = isoProject(sev.gx, sev.gy, 1.92 + Math.sin(animTime * 4) * 0.05, originX, originY, scale);
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillStyle = sev.boardCleaned ? '#a7f3d0' : '#fde047';
              ctx.fillText(sev.boardCleaned ? '¡MI PIZARRA!' : 'Don Severo (!)', pTag.x, pTag.y);
            }
          });

          // NPC 2: Conserje Anselmo
          const ans = this.npcs.anselmo;
          renderables.push({
            depth: ans.gx + ans.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: ans.gx, gy: ans.gy, gz: 0,
                originX, originY, scale,
                skinId: 'tanned', faceId: 'boy_happy', hairColorId: 'brown', hairStyleId: 'short', headId: 'normal',
                angle: ans.angle,
                walkCycle: ans.lockerOpened ? ans.moveTimer : Math.cos(animTime * 2) * 0.2,
                strokeColor: OUTLINE,
                customOutfit: {
                  shirt: { top: '#38bdf8', left: '#0284c7', right: '#0369a1' },
                  pants: { top: '#1e3a8a', left: '#172554', right: '#0f172a' },
                  hasBackpack: false
                }
              });
              const pTag = isoProject(ans.gx, ans.gy, 1.92 + Math.sin(animTime * 4) * 0.05, originX, originY, scale);
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillStyle = ans.lockerOpened ? '#a7f3d0' : '#fde047';
              ctx.fillText(ans.lockerOpened ? '¡BUEN TRABAJO!' : 'Conserje Anselmo (!)', pTag.x, pTag.y);
            }
          });

          // NPC 3: Pepito el Chivato en el ala del recreo
          const pepC = this.npcs.pepitoCole;
          renderables.push({
            depth: pepC.gx + pepC.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: pepC.gx, gy: pepC.gy, gz: 0,
                originX, originY, scale,
                skinId: 'tanned', faceId: 'rascal_brow', hairColorId: 'black', hairStyleId: 'short', headId: 'normal',
                angle: pepC.angle,
                walkCycle: Math.sin(animTime * 2.5) * 0.25,
                strokeColor: OUTLINE,
                customOutfit: {
                  shirt: { top: '#fde047', left: '#eab308', right: '#ca8a04' },
                  pants: { top: '#7c2d12', left: '#5c1d05', right: '#431407' },
                  hasBackpack: true,
                  backpack: { top: '#ef4444', left: '#dc2626', right: '#b91c1c' }
                }
              });
              const pTag = isoProject(pepC.gx, pepC.gy, 1.9 + Math.sin(animTime * 4) * 0.05, originX, originY, scale);
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillStyle = '#fef9c3';
              ctx.fillText('Pepito el Chivato', pTag.x, pTag.y);
            }
          });

          // Protagonista
          renderables.push({
            depth: gameState.player.gx + gameState.player.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: gameState.player.gx,
                gy: gameState.player.gy,
                gz: 0,
                originX, originY, scale,
                skinId: gameState.skinId,
                faceId: gameState.faceId,
                hairColorId: gameState.hairColorId,
                hairStyleId: gameState.hairStyleId,
                headId: gameState.headId,
                angle: gameState.player.facingAngle,
                walkCycle: gameState.player.walkCycle,
                showShadow: true,
                strokeColor: OUTLINE,
                hero: true
              });
            }
          });

          renderables.sort((a, b) => a.depth - b.depth);
          renderables.forEach(r => r.draw());
          isoFlush(ctx);

          renderSchoolChalkDustAndSunbeams(ctx, ctx.canvas.width, ctx.canvas.height, animTime);
        }
      },

      despacho_director: {
        id: 'despacho_director',
        themeClass: 'theme-red',
        strokeColor: '#450a0a',
        badgeText: '🏢 Despacho del Director Sobrasado',
        gridCols: 9,
        gridRows: 9,
        spawn: { gx: 4.5, gy: 6.2, angle: -Math.PI * 0.5 },
        cameraFollow: false,
        stepIndex: 0,
        stains: [],
        dialogues: [],

        onEnter() {
          this.stepIndex = 0;
          this.stains = [
            { gx: 4.2, gy: 3.1, rx: 0.34, ry: 0.24 },
            { gx: 4.9, gy: 3.4, rx: 0.26, ry: 0.20 },
            { gx: 3.8, gy: 3.8, rx: 0.22, ry: 0.16 },
            { gx: 5.2, gy: 4.1, rx: 0.28, ry: 0.20 },
            { gx: 4.4, gy: 4.5, rx: 0.20, ry: 0.15 }
          ];
          const pName = gameState.playerName;
          this.dialogues = [
            {
              speaker: 'Director Sobrasado',
              text: `*PLOF* ¡Ya estamos en mi despacho, ${pName}! Perdona las manchas rojas, es que con el calor me derrito un poco...`
            },
            {
              speaker: 'Testigo (Sr. Churros)',
              text: 'Disculpen, yo solo pasaba por aquí comiendo unos churros... ¿Me puedo ir ya? Creo que se me están enfriando.'
            },
            {
              speaker: 'El Conserje',
              text: 'Quieto, ciudadano. Usted es el testigo oficial. Además alguien ha robado los 5 fuets sagrados del colegio.'
            },
            {
              speaker: 'Director Sobrasado',
              text: '¡EXACTO! Alguien muy cuco tuvo que robarlos justo cuando TODOS estábamos viendo la final del concurso "Me he llenado de pringue y no sé cómo".'
            },
            {
              speaker: 'Testigo (Sr. Churros)',
              text: 'Ah, qué final más emocionante... Oigan, de verdad, ¿me puedo ir? Los churros ya parecen suelas de zapato.'
            },
            {
              speaker: 'Director Sobrasado',
              text: `Como castigo, ${pName}, tendrás que encontrar y recuperar los 5 FUETS SAGRADOS antes de que termine el curso.`
            },
            {
              speaker: pName,
              text: '¡Pero si yo no he sido! Yo solo quería tocar la campana e irme al recreo... ¿No puede ir el conserje?'
            },
            {
              speaker: 'El Conserje',
              text: 'Imposible, joven. Tengo que fregar las manchas de sobrasada del director. Es un trabajo de 24 horas.'
            },
            {
              speaker: 'Testigo (Sr. Churros)',
              text: '¿Y yo? ¿Me puedo ir ya? Me está entrando una angustia con los churros fríos...'
            },
            {
              speaker: pName,
              text: '...Está bien, vale. Acepto el castigo. Buscaré los 5 fuets sagrados por Villa Chorizo.'
            },
            {
              speaker: 'Director Sobrasado',
              text: 'Así me gusta. Ahora márchate... ¡y cierra con cuidado la puerta, que das unos portazos y me ponen nervioso!'
            }
          ];
          updateQuestAndHotbarUI();
          this.showCurrentDialogue();
        },

        showCurrentDialogue() {
          const line = this.dialogues[this.stepIndex];
          if (line) {
            showDialogue(line.speaker, line.text);
          }
        },

        isBlocked(gx, gy) {
          if (gx < 0.55 || gx > 8.45 || gy < 0.55 || gy > 8.35) return true;
          // Escritorio central del Director Sobrasado
          if (gx > 3.1 && gx < 5.9 && gy > 1.8 && gy < 3.2) return true;
          // NPCs al fondo
          if (gx < 2.2 && gy < 2.5) return true; // Estantería / objetos raros
          if (gx > 6.8 && gy < 2.2) return true; // Neumático y caja
          return false;
        },

        getContextualTarget() {
          if (this.stepIndex < this.dialogues.length - 1) {
            return { type: 'next_dialogue', icon: '💬', label: `SIGUIENTE (${this.stepIndex + 1}/${this.dialogues.length})`, cssClass: 'ready' };
          }
          return { type: 'finish_scene', icon: '🚪', label: 'CERRAR DESPACHO', cssClass: 'ready-door' };
        },

        interact(ctxTarget) {
          if (ctxTarget.type === 'next_dialogue') {
            this.stepIndex++;
            sfx.click();
            const line = this.dialogues[this.stepIndex];
            if (line && line.speaker === 'Director Sobrasado') {
              this.stains.push({
                gx: 3.4 + Math.random() * 2.4,
                gy: 3.2 + Math.random() * 2.0,
                rx: 0.16 + Math.random() * 0.16,
                ry: 0.12 + Math.random() * 0.12
              });
            }
            this.showCurrentDialogue();
            updateQuestAndHotbarUI();
          } else if (ctxTarget.type === 'finish_scene') {
            sfx.doorOpen();
            gameState.missionFlags.misionFuetsAceptada = true;
            const { payload } = VillaChorizoStorage.save({
              nombre: gameState.playerName,
              custom: {
                skin: gameState.skinId,
                head: gameState.headId,
                face: gameState.faceId,
                hairColor: gameState.hairColorId,
                hairLength: gameState.hairStyleId
              },
              inventario: gameState.inventory,
              estadoMisiones: gameState.missionFlags,
              escenaActual: 'despacho_director'
            });
            gameState.phase = 'transition';
            const overlay = document.getElementById('transition-overlay');
            const loadingPhase = document.getElementById('loading-phase');
            const completeCard = document.getElementById('chapter2-complete-card');
            SceneManager.transitionTo('patio_infantil', {
              heading: 'Saliendo al Patio de Infantil...',
              subtext: 'Escena 6: El caos absoluto (en busca del primer fuet sagrado)'
            });
          }
        },

        render(ctx, originX, originY, scale, animTime) {
          const COLS = this.gridCols;
          const ROWS = this.gridRows;
          const OUTLINE = this.strokeColor; // #450a0a

          // 1. Suelo isométrico de parqué cálido/salmón con el mismo estilo de baldosas voxel
          for (let gx = 0; gx < COLS; gx++) {
            for (let gy = 0; gy < ROWS; gy++) {
              const isAlt = (gx + gy) % 2 === 0;
              drawIsoTile(ctx, gx, gy, 0, originX, originY, scale, isAlt ? '#fed7aa' : '#fdba74', OUTLINE);
            }
          }

          // Alfombra roja burdeos bajo el despacho del Director
          for (let gx = 2; gx <= 6; gx++) {
            for (let gy = 2; gy <= 5; gy++) {
              const isBorder = (gx === 2 || gx === 6 || gy === 2 || gy === 5);
              drawIsoTile(ctx, gx, gy, 0.01, originX, originY, scale, isBorder ? '#991b1b' : '#dc2626', OUTLINE);
            }
          }

          // 2. Manchas de sobrasada isométricas sobre el suelo/alfombra
          this.stains.forEach(s => {
            const p = isoProject(s.gx, s.gy, 0.02, originX, originY, scale);
            ctx.fillStyle = 'rgba(153, 27, 27, 0.85)';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, s.rx * ISO_TILE_W * 0.5 * scale, s.ry * ISO_TILE_H * 0.65 * scale, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
            ctx.beginPath();
            ctx.ellipse(p.x - 3 * scale, p.y - 1 * scale, s.rx * ISO_TILE_W * 0.25 * scale, s.ry * ISO_TILE_H * 0.32 * scale, 0, 0, Math.PI * 2);
            ctx.fill();
          });

          // 3. Pared trasera derecha (gy = 0) con grandes ventanales luminosos
          for (let gx = 0; gx < COLS; gx++) {
            drawIsoBox(ctx, gx, -0.35, 0, 1, 0.35, 1.0, originX, originY, scale, { top: '#fef3c7', left: '#fde68a', right: '#fcd34d' }, OUTLINE);
            if (gx === 1 || gx === 2 || gx === 6 || gx === 7) {
              // Hueco de ventanal luminoso
              drawIsoBox(ctx, gx, -0.35, 1.0, 1, 0.35, 1.25, originX, originY, scale, { top: '#ffffff', left: '#e0f2fe', right: '#bae6fd' }, OUTLINE);
              drawIsoBox(ctx, gx, -0.35, 2.25, 1, 0.35, 0.35, originX, originY, scale, { top: '#fef3c7', left: '#fde68a', right: '#fcd34d' }, OUTLINE);
            } else {
              drawIsoBox(ctx, gx, -0.35, 1.0, 1, 0.35, 1.6, originX, originY, scale, { top: '#fef3c7', left: '#fde68a', right: '#fcd34d' }, OUTLINE);
            }
          }

          // 4. Pared trasera izquierda (gx = 0)
          for (let gy = 0; gy < ROWS; gy++) {
            drawIsoBox(ctx, -0.35, gy, 0, 0.35, 1, 1.0, originX, originY, scale, { top: '#fef3c7', left: '#fde68a', right: '#fcd34d' }, OUTLINE);
            drawIsoBox(ctx, -0.35, gy, 1.0, 0.35, 1, 1.6, originX, originY, scale, { top: '#fef3c7', left: '#fde68a', right: '#fcd34d' }, OUTLINE);
          }

          // Cuadro torcido de un chorizo con corona en la pared trasera (gx = 4)
          drawIsoBox(ctx, 3.6, -0.14, 1.15, 1.8, 0.14, 1.1, originX, originY, scale, { top: '#7c2d12', left: '#451a03', right: '#290d02' }, OUTLINE);
          drawIsoBox(ctx, 3.8, -0.02, 1.32, 1.4, 0.08, 0.76, originX, originY, scale, { top: '#fee2e2', left: '#fecaca', right: '#fca5a5' }, OUTLINE);
          drawIsoBox(ctx, 4.1, 0.04, 1.56, 0.8, 0.08, 0.24, originX, originY, scale, { top: '#ef4444', left: '#dc2626', right: '#b91c1c' }, OUTLINE);

          // 5. Cola de profundidad isométrica (gx + gy)
          const renderables = [];

          // Objetos sin sentido: Estantería con bote gigante de pepinillos y caja misteriosa
          renderables.push({
            depth: 1.0 + 1.2,
            draw: () => {
              drawIsoBox(ctx, 0.2, 0.3, 0, 1.5, 0.8, 1.55, originX, originY, scale, { top: '#b45309', left: '#92400e', right: '#78350f' }, OUTLINE);
              // Bote de pepinillos verde gigante
              drawIsoBox(ctx, 0.45, 0.45, 1.55, 0.45, 0.45, 0.58, originX, originY, scale, { top: '#a3e635', left: '#84cc16', right: '#65a30d' }, OUTLINE);
              drawIsoBox(ctx, 0.42, 0.42, 2.13, 0.51, 0.51, 0.12, originX, originY, scale, { top: '#4d7c0f', left: '#365314', right: '#1a2e05' }, OUTLINE);
              // Pato raro en la estantería
              drawIsoItem(ctx, 'duck', 1.25, 0.7, 1.55, originX, originY, scale, 0, OUTLINE);
            }
          });

          // Más objetos sin sentido a la derecha: Caja y neumático/cubo negro
          renderables.push({
            depth: 7.4 + 1.3,
            draw: () => {
              drawIsoBox(ctx, 6.9, 0.6, 0, 1.0, 1.0, 0.7, originX, originY, scale, { top: '#fde047', left: '#eab308', right: '#ca8a04' }, OUTLINE);
              drawIsoBox(ctx, 7.1, 0.8, 0.7, 0.6, 0.6, 0.5, originX, originY, scale, { top: '#475569', left: '#334155', right: '#1e293b' }, OUTLINE);
            }
          });

          // Escritorio voxel del Director Sobrasado en el centro
          renderables.push({
            depth: 4.5 + 2.4,
            draw: () => {
              drawIsoBox(ctx, 3.2, 1.9, 0, 2.6, 1.1, 0.78, originX, originY, scale, { top: '#9a3412', left: '#7c2d12', right: '#451a03' }, OUTLINE);
              drawIsoBox(ctx, 3.1, 1.8, 0.78, 2.8, 1.3, 0.16, originX, originY, scale, { top: '#b45309', left: '#92400e', right: '#78350f' }, OUTLINE);
              // Trastos sin sentido sobre la mesa
              drawIsoItem(ctx, 'screw', 3.55, 2.45, 0.94, originX, originY, scale, 0, OUTLINE);
              drawIsoItem(ctx, 'sponge', 5.35, 2.35, 0.94, originX, originY, scale, 0, OUTLINE);
            }
          });

          // Director Sobrasado (personaje voxel con cabeza roja y pastosa goteando)
          renderables.push({
            depth: 4.5 + 1.4,
            draw: () => {
              const drip = Math.sin(animTime * 4) * 0.04;
              drawIsoCharacter(ctx, {
                gx: 4.5, gy: 1.4, gz: 0,
                originX, originY, scale,
                skinId: 'classic', faceId: 'rascal_brow', hairColorId: 'redhead', hairStyleId: 'short', headId: 'chorizo',
                angle: Math.PI * 0.25,
                walkCycle: animTime * 1.8,
                showShadow: true,
                strokeColor: OUTLINE,
                customOutfit: {
                  shirt: { top: '#374151', left: '#1f2937', right: '#111827' },
                  pants: { top: '#1f2937', left: '#111827', right: '#030712' },
                  hasBackpack: false
                }
              });
              // Gotas de sobrasada animadas
              const pDrip = isoProject(4.5, 1.4, 1.15 + drip, originX, originY, scale);
              ctx.fillStyle = '#dc2626';
              ctx.beginPath();
              ctx.arc(pDrip.x - 6 * scale, pDrip.y, 3.5 * scale, 0, Math.PI * 2);
              ctx.arc(pDrip.x + 8 * scale, pDrip.y + 4 * scale, 3 * scale, 0, Math.PI * 2);
              ctx.fill();

              const pTag = isoProject(4.5, 1.4, 2.05, originX, originY, scale);
              ctx.fillStyle = '#450a0a';
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillText('Director Sobrasado', pTag.x + 1, pTag.y + 1);
              ctx.fillStyle = '#fecaca';
              ctx.fillText('Director Sobrasado', pTag.x, pTag.y);
            }
          });

          // El Conserje (izquierda, voxel con fregona)
          renderables.push({
            depth: 2.3 + 2.5,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: 2.3, gy: 2.5, gz: 0,
                originX, originY, scale,
                skinId: 'classic', faceId: 'rascal_brow', hairColorId: 'black', hairStyleId: 'short', headId: 'normal',
                angle: Math.PI * 0.25,
                walkCycle: animTime * 1.4,
                showShadow: true,
                strokeColor: OUTLINE,
                customOutfit: {
                  shirt: { top: '#2563eb', left: '#1d4ed8', right: '#1e3a8a' },
                  pants: { top: '#1e40af', left: '#1e3a8a', right: '#172554' },
                  hasBackpack: false
                }
              });
              // Fregona voxel
              drawIsoBox(ctx, 1.9, 2.4, 0.2, 0.09, 0.09, 1.35, originX, originY, scale, { top: '#fdba74', left: '#fb923c', right: '#ea580c' }, OUTLINE);
              drawIsoBox(ctx, 1.75, 2.25, 0, 0.36, 0.36, 0.22, originX, originY, scale, { top: '#ffffff', left: '#e2e8f0', right: '#cbd5e1' }, OUTLINE);

              const pTag = isoProject(2.3, 2.5, 1.95, originX, originY, scale);
              ctx.fillStyle = '#450a0a';
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillText('El Conserje', pTag.x + 1, pTag.y + 1);
              ctx.fillStyle = '#fff7ed';
              ctx.fillText('El Conserje', pTag.x, pTag.y);
            }
          });

          // Testigo con bolsa de churros (derecha, voxel)
          renderables.push({
            depth: 6.7 + 2.5,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: 6.7, gy: 2.5, gz: 0,
                originX, originY, scale,
                skinId: 'light', faceId: 'boy_happy', hairColorId: 'brown', hairStyleId: 'short', headId: 'normal',
                angle: Math.PI * 0.45,
                walkCycle: animTime * 1.6,
                showShadow: true,
                strokeColor: OUTLINE,
                customOutfit: {
                  shirt: { top: '#10b981', left: '#059669', right: '#047857' },
                  pants: { top: '#475569', left: '#334155', right: '#1e293b' },
                  hasBackpack: false
                }
              });
              // Bolsa de churros voxel
              drawIsoBox(ctx, 6.25, 2.65, 0.55, 0.28, 0.24, 0.36, originX, originY, scale, { top: '#fef08a', left: '#fde047', right: '#eab308' }, OUTLINE);
              drawIsoBox(ctx, 6.32, 2.70, 0.90, 0.08, 0.08, 0.24, originX, originY, scale, { top: '#b45309', left: '#92400e', right: '#78350f' }, OUTLINE);

              const pTag = isoProject(6.7, 2.5, 1.95, originX, originY, scale);
              ctx.fillStyle = '#450a0a';
              ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
              ctx.textAlign = 'center';
              ctx.fillText('Sr. Churros', pTag.x + 1, pTag.y + 1);
              ctx.fillStyle = '#fef08a';
              ctx.fillText('Sr. Churros', pTag.x, pTag.y);
            }
          });

          // Protagonista voxel (en primer plano mirando hacia el Director)
          renderables.push({
            depth: gameState.player.gx + gameState.player.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: gameState.player.gx,
                gy: gameState.player.gy,
                gz: 0,
                originX, originY, scale,
                skinId: gameState.skinId,
                faceId: gameState.faceId,
                hairColorId: gameState.hairColorId,
                hairStyleId: gameState.hairStyleId,
                headId: gameState.headId,
                angle: gameState.player.facingAngle,
                walkCycle: gameState.player.walkCycle,
                showShadow: true,
                strokeColor: OUTLINE,
                hero: true
              });
            }
          });

          renderables.sort((a, b) => a.depth - b.depth);
          renderables.forEach(r => r.draw());
          isoFlush(ctx);

          // 6. Haces de luz por los ventanales con el mismo sistema de partículas de polvo
          renderWindowSunbeamAndDust(ctx, originX, originY, scale, animTime, 'blue');
        }
      }
,

      /**
       * ESCENA 5: Patio de Infantil (100% Isométrica 2.5D Voxel)
       * Niños pequeños locos perdidos: comiendo tierra, lamiendo paredes, subidos al árbol,
       * persiguiendo pájaros. Puzle de lógica absurda estilo Monkey Island para conseguir el 1er Fuet.
       */
      patio_infantil: {
        id: 'patio_infantil',
        themeClass: 'theme-yard',
        strokeColor: '#422006',
        badgeText: '🎪 Patio de Infantil (Caos Total)',
        gridCols: 14,
        gridRows: 14,
        spawn: { gx: 2.0, gy: 11.8, angle: -Math.PI * 0.25 },
        cameraFollow: true,

        onEnter() {
          this.rpsIntroDone = false;
          this.drawIntroDone = false;
          this.grammarIntroDone = false;
          this.rpsWon = false;
          this.drawWon = false;
          this.grammarWon = false;
          this.fuetClaimed = false;
          this.zeldaPoseTimer = 0;

          this.birdPos = { gx: 8.2, gy: 10.2 };
          this.chaserPos = { gx: 7.4, gy: 10.8 };

          updateQuestAndHotbarUI();
          showDialogue(
            gameState.playerName,
            'Empezaremos por aquí... por el caos absoluto de Infantil. Pregunta a los niños si han visto el fuet: arenero (izq.), columpios (centro) y árbol gigante (dcha.).'
          );
        },

        update(dt, t) {
          // Niño corriendo detrás del pájaro en círculos en la zona sur-este
          const r = 1.65;
          const cx = 8.4, cy = 10.2;
          this.birdPos.gx = cx + Math.cos(t * 2.1) * r;
          this.birdPos.gy = cy + Math.sin(t * 2.1) * r;
          this.chaserPos.gx = cx + Math.cos(t * 2.1 - 0.72) * r;
          this.chaserPos.gy = cy + Math.sin(t * 2.1 - 0.72) * r;

          if (this.zeldaPoseTimer > 0) {
            this.zeldaPoseTimer = Math.max(0, this.zeldaPoseTimer - dt);
          }
        },

        isBlocked(gx, gy) {
          if (gx < 0.55 || gx > 13.45 || gy < 0.55 || gy > 13.45) return true;
          // Arenero (gx 1.0..4.0, gy 2.0..4.8)
          if (gx > 1.0 && gx < 4.0 && gy > 2.0 && gy < 4.8) return true;
          // Tobogán (gx 1.0..3.2, gy 6.8..9.0)
          if (gx > 1.0 && gx < 3.2 && gy > 6.8 && gy < 9.0) return true;
          // Columpios (gx 5.0..7.8, gy 1.0..2.2)
          if (gx > 5.0 && gx < 7.8 && gy > 1.0 && gy < 2.2) return true;
          // Árbol gigante (gx 10.5..12.8, gy 2.0..4.2)
          if (gx > 10.5 && gx < 12.8 && gy > 2.0 && gy < 4.2) return true;
          // Fuente/Bebedero (gx 5.8..7.2, gy 5.8..7.2)
          if (gx > 5.8 && gx < 7.2 && gy > 5.8 && gy < 7.2) return true;
          return false;
        },

        getContextualTarget() {
          const p = gameState.player;
          // 1. Niño del arenero (Piedra, Papel, Tijera, Moco) — gx=2.5, gy=5.1
          if (Math.hypot(p.gx - 2.5, p.gy - 5.2) < 2.0) {
            if (!this.rpsIntroDone) {
              return { type: 'intro_rps', icon: '💬', label: 'PREGUNTAR FUET', cssClass: 'ready' };
            }
            if (!this.rpsWon) {
              return { type: 'play_rps', icon: '🟢', label: 'JUGAR P.P.T.M.', cssClass: 'ready-item' };
            }
            return { type: 'rps_done', icon: '😋', label: 'HABLAR ARENERO', cssClass: 'ready' };
          }
          // 2. Niña Artista (Dibujar Gato-Zorro por puntos) — gx=7.2, gy=3.0
          if (Math.hypot(p.gx - 7.2, p.gy - 3.0) < 2.0) {
            if (!this.drawIntroDone) {
              return { type: 'intro_draw', icon: '💬', label: 'PREGUNTAR FUET', cssClass: 'ready' };
            }
            if (!this.drawWon) {
              return { type: 'play_draw', icon: '🦊', label: 'DIBUJAR ZORRO', cssClass: 'ready-item' };
            }
            return { type: 'draw_done', icon: '🎨', label: 'HABLAR ARTISTA', cssClass: 'ready' };
          }
          // 3. Niño Sabio del Árbol (Cazar errores gramaticales -> ¡FUET!) — gx=11.4, gy=4.8
          if (Math.hypot(p.gx - 11.4, p.gy - 4.8) < 2.2) {
            if (!this.grammarIntroDone) {
              return { type: 'intro_grammar', icon: '💬', label: 'PREGUNTAR FUET', cssClass: 'ready' };
            }
            if (!this.grammarWon) {
              return { type: 'play_grammar', icon: '📝', label: 'PRUEBA TEXTO', cssClass: 'ready-item' };
            }
            return { type: 'go_servicio', icon: '🚻', label: 'IR AL SERVICIO', cssClass: 'ready-item' };
          }
          // 4. Niño corriendo detrás del pájaro
          if (Math.hypot(p.gx - this.chaserPos.gx, p.gy - this.chaserPos.gy) < 2.0) {
            return { type: 'bird_chaser', icon: '🐦', label: 'MIRAR LOCO', cssClass: 'ready' };
          }
          // 5. Fuente central
          if (Math.hypot(p.gx - 6.5, p.gy - 6.5) < 2.0) {
            return { type: 'fountain_yard', icon: '⛲', label: 'BEBEDERO', cssClass: '' };
          }
          return { type: 'none', icon: '✋', label: 'USAR / HABLAR', cssClass: '' };
        },

        interact(ctxTarget) {
          if (ctxTarget.type === 'intro_rps') {
            sfx.click();
            this.rpsIntroDone = true;
            showDialogue(
              'Niño del Arenero',
              '¿Un fuet? ¿Eso es un gusano con piel de talco? Yo estoy construyendo el castillo más grande de Europa para mis hormigas sindicalizadas. Si quieres pistas del embutido, ¡gáname a Piedra, Papel, Tijera, Moco! (Pulsa de nuevo para jugar)'
            );
          } else if (ctxTarget.type === 'play_rps') {
            openRpsMinigame();
          } else if (ctxTarget.type === 'rps_done') {
            sfx.click();
            showDialogue('Niño del Arenero', '¡Ya te lo dije! Yo no tengo ningún fuet, solo tierra con sabor a viernes. ¡Pregúntale a la niña artista que está junto a los columpios!');
          } else if (ctxTarget.type === 'intro_draw') {
            sfx.click();
            this.drawIntroDone = true;
            showDialogue(
              'Niña Artista',
              '¿Un fuet sagrado? Me suena a flauta medieval. Yo estoy retratando a mi tío abuelo cuando fue a la Luna en patinete. Ayúdame a dibujar un gato-zorro que maúlle y te digo lo que sé. (Pulsa de nuevo para dibujar)'
            );
          } else if (ctxTarget.type === 'play_draw') {
            openDrawMinigame();
          } else if (ctxTarget.type === 'draw_done') {
            sfx.click();
            showDialogue('Niña Artista', '¡Miau-guau! Tu gato-zorro es una obra maestra, pero yo tampoco tengo el fuet. ¡Ve al árbol gigante de la derecha!');
          } else if (ctxTarget.type === 'intro_grammar') {
            sfx.click();
            this.grammarIntroDone = true;
            showDialogue(
              'Sabio del Árbol',
              'Shhh... me escondo de la profesora de Lengua. Y sí, el mítico FUET SAGRADO obra en mi poder: lo uso como bastón de mando y rascador de espalda. ¡Caza los errores gramaticales y será tuyo! (Pulsa de nuevo para la prueba)'
            );
          } else if (ctxTarget.type === 'play_grammar') {
            openGrammarMinigame();
          } else if (ctxTarget.type === 'go_servicio') {
            SceneManager.transitionTo('servicio_ninos', {
              heading: 'Entrando al Servicio de Niños...',
              subtext: 'Escena 7: A por el segundo fuet (si sobrevives al olor a lejía)'
            });
          } else if (ctxTarget.type === 'bird_chaser') {
            sfx.bark();
            showDialogue('Niño Velociraptor', '¡PIO-GRRR! ¡Si atrapo a ese pájaro podré volar hasta el comedor y robar croquetas!');
          } else if (ctxTarget.type === 'fountain_yard') {
            sfx.click();
            showDialogue(gameState.playerName, 'El bebedero oficial del patio. Sale agua con un ligero retrogusto a tiza.');
          } else {
            sfx.click();
            showDialogue(gameState.playerName, 'Menudo patio enorme... Explora el arenero (izq.), los columpios (centro-norte) y el árbol gigante (dcha.).');
          }
        },

        render(ctx, originX, originY, scale, animTime) {
          const COLS = this.gridCols;
          const ROWS = this.gridRows;
          const OUTLINE = this.strokeColor;

          // 1. Suelo amplio: césped vibrante con camino de piedra y rayuela
          for (let gx = 0; gx < COLS; gx++) {
            for (let gy = 0; gy < ROWS; gy++) {
              let color = (gx + gy) % 2 === 0 ? '#bef264' : '#a3e635';
              // Camino de tierra/arena en forma de cruz
              if ((gx >= 5 && gx <= 7 && gy >= 2 && gy <= 12) || (gy >= 5 && gy <= 7 && gx >= 2 && gx <= 12)) {
                color = (gx + gy) % 2 === 0 ? '#fef08a' : '#fde047';
              }
              drawIsoTile(ctx, gx, gy, 0, originX, originY, scale, color, OUTLINE);
            }
          }

          // Rayuela pintada en el suelo (gx=4, gy=9..11)
          ['#f472b6', '#60a5fa', '#fbbf24'].forEach((c, i) => {
            drawIsoTile(ctx, 4, 9 + i, 0.01, originX, originY, scale, c, OUTLINE);
          });

          // Flores de colores repartidas por el césped
          [[1.2, 10.5], [12.5, 11.5], [11.0, 8.2], [3.5, 12.2], [9.4, 2.2]].forEach(([fx, fy], idx) => {
            const p = isoProject(fx, fy, 0.04, originX, originY, scale);
            ctx.fillStyle = idx % 2 === 0 ? '#f43f5e' : '#38bdf8';
            ctx.beginPath(); ctx.arc(p.x, p.y, 4 * scale, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(p.x, p.y, 1.8 * scale, 0, Math.PI * 2); ctx.fill();
          });

          // 2. Arenero grande con borde de madera (gx 1..3, gy 2..4)
          for (let gx = 1; gx <= 3; gx++) {
            for (let gy = 2; gy <= 4; gy++) {
              drawIsoTile(ctx, gx, gy, 0.03, originX, originY, scale, '#d97706', OUTLINE);
            }
          }

          // 3. Valla de madera y ladrillos en las paredes traseras
          for (let gx = 0; gx < COLS; gx++) {
            drawIsoBox(ctx, gx, -0.35, 0, 1, 0.35, 1.25, originX, originY, scale, { top: '#fca5a5', left: '#ef4444', right: '#dc2626' }, OUTLINE);
          }
          for (let gy = 0; gy < ROWS; gy++) {
            drawIsoBox(ctx, -0.35, gy, 0, 0.35, 1, 1.25, originX, originY, scale, { top: '#fde68a', left: '#fcd34d', right: '#f59e0b' }, OUTLINE);
          }

          const renderables = [];

          // Tobogán azul/amarillo (gx 1.2..2.8, gy 7.0..8.8)
          renderables.push({
            depth: 2.0 + 7.9,
            draw: () => {
              drawIsoBox(ctx, 1.2, 7.0, 0, 1.2, 0.8, 1.5, originX, originY, scale, { top: '#3b82f6', left: '#2563eb', right: '#1d4ed8' }, OUTLINE);
              drawIsoBox(ctx, 1.2, 7.8, 0.65, 1.2, 0.9, 0.25, originX, originY, scale, { top: '#fde047', left: '#facc15', right: '#eab308' }, OUTLINE);
              drawIsoBox(ctx, 1.2, 8.4, 0.15, 1.2, 0.6, 0.25, originX, originY, scale, { top: '#fde047', left: '#facc15', right: '#eab308' }, OUTLINE);
            }
          });

          // Columpios (gx 5.2..7.6, gy 1.1..1.9)
          renderables.push({
            depth: 6.4 + 1.5,
            draw: () => {
              drawIsoBox(ctx, 5.2, 1.3, 0, 0.2, 0.2, 1.9, originX, originY, scale, { top: '#94a3b8', left: '#64748b', right: '#475569' }, OUTLINE);
              drawIsoBox(ctx, 7.4, 1.3, 0, 0.2, 0.2, 1.9, originX, originY, scale, { top: '#94a3b8', left: '#64748b', right: '#475569' }, OUTLINE);
              drawIsoBox(ctx, 5.1, 1.3, 1.9, 2.6, 0.2, 0.2, originX, originY, scale, { top: '#f43f5e', left: '#e11d48', right: '#be123c' }, OUTLINE);
              const sw = Math.sin(animTime * 3) * 0.12;
              drawIsoBox(ctx, 5.8 + sw, 1.3, 0.55, 0.45, 0.35, 0.12, originX, originY, scale, { top: '#fde047', left: '#eab308', right: '#ca8a04' }, OUTLINE);
              drawIsoBox(ctx, 6.7 - sw, 1.3, 0.55, 0.45, 0.35, 0.12, originX, originY, scale, { top: '#38bdf8', left: '#0284c7', right: '#0369a1' }, OUTLINE);
            }
          });

          // Bebedero/Fuente en el centro (gx 6.0..7.0, gy 6.0..7.0)
          renderables.push({
            depth: 6.5 + 6.5,
            draw: () => {
              drawIsoBox(ctx, 5.9, 5.9, 0, 1.2, 1.2, 0.45, originX, originY, scale, { top: '#e2e8f0', left: '#cbd5e1', right: '#94a3b8' }, OUTLINE);
              drawIsoBox(ctx, 6.1, 6.1, 0.42, 0.8, 0.8, 0.16, originX, originY, scale, { top: '#38bdf8', left: '#0284c7', right: '#0369a1' }, OUTLINE);
            }
          });

          // 1. Niño del Arenero (Prueba 1: Piedra, Papel, Tijera, Moco)
          renderables.push({
            depth: 2.5 + 3.5,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: 2.5, gy: 3.5, gz: 0, originX, originY, scale: scale * 0.85,
                skinId: 'tanned', faceId: 'boy_happy', hairColorId: 'brown', hairStyleId: 'short', headId: 'normal',
                angle: Math.PI * 0.3, walkCycle: animTime * 4, showShadow: true, strokeColor: OUTLINE,
                customOutfit: { shirt: { top: '#a855f7', left: '#9333ea', right: '#7e22ce' }, pants: { top: '#78350f', left: '#451a03', right: '#290d02' }, hasBackpack: false }
              });
              const pTag = isoProject(2.5, 3.5, 1.75, originX, originY, scale);
              ctx.fillStyle = '#422006'; ctx.font = `bold ${Math.round(8.5 * scale)}px "Press Start 2P", monospace`; ctx.textAlign = 'center';
              ctx.fillText(this.rpsWon ? 'Sin Fuet (Arenero)' : '🟢 P.P.T. Moco', pTag.x, pTag.y);
            }
          });

          // 2. Niña Artista (Prueba 2: Dibujar Gato-Zorro)
          renderables.push({
            depth: 7.2 + 2.8,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: 7.2, gy: 2.8, gz: 0, originX, originY, scale: scale * 0.85,
                skinId: 'light', faceId: 'girl_freckle', hairColorId: 'redhead', hairStyleId: 'pigtails', headId: 'normal',
                angle: Math.PI * 0.4, walkCycle: animTime * 4.5, showShadow: true, strokeColor: OUTLINE,
                customOutfit: { shirt: { top: '#f43f5e', left: '#e11d48', right: '#be123c' }, pants: { top: '#334155', left: '#1e293b', right: '#0f172a' }, hasBackpack: false }
              });
              const pTag = isoProject(7.2, 2.8, 1.75, originX, originY, scale);
              ctx.fillStyle = '#422006'; ctx.font = `bold ${Math.round(8.5 * scale)}px "Press Start 2P", monospace`; ctx.textAlign = 'center';
              ctx.fillText(this.drawWon ? 'Sin Fuet (Artista)' : '🦊 Dibuja Gato-Zorro', pTag.x, pTag.y);
            }
          });

          // 3. Árbol gigante y Sabio del Árbol (Prueba 3: Texto absurdo -> ¡FUET!)
          renderables.push({
            depth: 11.4 + 3.1,
            draw: () => {
              drawIsoBox(ctx, 11.1, 2.6, 0, 0.8, 0.8, 1.9, originX, originY, scale, { top: '#92400e', left: '#78350f', right: '#451a03' }, OUTLINE);
              drawIsoBox(ctx, 10.1, 1.7, 1.85, 2.8, 2.5, 1.5, originX, originY, scale, { top: '#4ade80', left: '#22c55e', right: '#16a34a' }, OUTLINE);
              drawIsoCharacter(ctx, {
                gx: 11.4, gy: 3.1, gz: 2.85, originX, originY, scale: scale * 0.82,
                skinId: 'classic', faceId: 'rascal_brow', hairColorId: 'blonde', hairStyleId: 'short', headId: 'normal',
                angle: Math.PI * 0.4, walkCycle: animTime * 3, showShadow: false, strokeColor: OUTLINE,
                customOutfit: { shirt: { top: '#3b82f6', left: '#2563eb', right: '#1d4ed8' }, pants: { top: '#1e293b', left: '#0f172a', right: '#020617' }, hasBackpack: false }
              });
              if (!this.fuetClaimed) {
                drawIsoItem(ctx, 'fuet', 11.4, 3.55, 3.35 + Math.sin(animTime * 4) * 0.08, originX, originY, scale, 0, OUTLINE);
              }
              const pTag = isoProject(11.4, 3.1, 4.45, originX, originY, scale);
              ctx.fillStyle = '#422006'; ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`; ctx.textAlign = 'center';
              ctx.fillText(this.fuetClaimed ? 'Sin Fuet' : '📝 ¡EL FUET!', pTag.x, pTag.y);
            }
          });

          // Pájaro y niño corriendo detrás en círculos
          renderables.push({
            depth: this.birdPos.gx + this.birdPos.gy,
            draw: () => {
              drawIsoBox(ctx, this.birdPos.gx - 0.14, this.birdPos.gy - 0.14, 0.35 + Math.abs(Math.sin(animTime * 12)) * 0.25, 0.28, 0.28, 0.22, originX, originY, scale, { top: '#fde047', left: '#facc15', right: '#eab308' }, OUTLINE);
            }
          });
          renderables.push({
            depth: this.chaserPos.gx + this.chaserPos.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: this.chaserPos.gx, gy: this.chaserPos.gy, gz: 0, originX, originY, scale: scale * 0.82,
                skinId: 'classic', faceId: 'boy_happy', hairColorId: 'black', hairStyleId: 'short', headId: 'normal',
                angle: Math.atan2(this.birdPos.gy - this.chaserPos.gy, this.birdPos.gx - this.chaserPos.gx),
                walkCycle: animTime * 16, showShadow: true, strokeColor: OUTLINE,
                customOutfit: { shirt: { top: '#14b8a6', left: '#0d9488', right: '#0f766e' }, pants: { top: '#475569', left: '#334155', right: '#1e293b' }, hasBackpack: false }
              });
            }
          });

          // Protagonista + POSTURA TIPO ZELDA al conseguir el Fuet
          renderables.push({
            depth: gameState.player.gx + gameState.player.gy,
            draw: () => {
              const isZelda = this.zeldaPoseTimer > 0;
              drawIsoCharacter(ctx, {
                gx: gameState.player.gx, gy: gameState.player.gy, gz: isZelda ? 0.18 + Math.sin(animTime * 10) * 0.05 : 0, originX, originY, scale,
                skinId: gameState.skinId, faceId: gameState.faceId, hairColorId: gameState.hairColorId,
                hairStyleId: gameState.hairStyleId, headId: gameState.headId,
                angle: isZelda ? Math.PI * 0.25 : gameState.player.facingAngle,
                walkCycle: isZelda ? 0 : gameState.player.walkCycle, showShadow: true, strokeColor: OUTLINE,
                hero: true
              });
              if (isZelda) {
                // Fuet sagrado levantado en alto con halo dorado tipo Zelda
                const pHalo = isoProject(gameState.player.gx, gameState.player.gy, 2.35, originX, originY, scale);
                ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
                ctx.beginPath(); ctx.arc(pHalo.x, pHalo.y, 28 * scale, 0, Math.PI * 2); ctx.fill();
                drawIsoItem(ctx, 'fuet', gameState.player.gx, gameState.player.gy, 2.15, originX, originY, scale, 0, OUTLINE);
                ctx.fillStyle = '#422006'; ctx.font = `bold ${Math.round(10 * scale)}px "Press Start 2P", monospace`; ctx.textAlign = 'center';
                ctx.fillText('¡DA-DA-DA-DAAA!', pHalo.x, pHalo.y - 34 * scale);
              }
            }
          });

          renderables.sort((a, b) => a.depth - b.depth);
          renderables.forEach(r => r.draw());
          isoFlush(ctx);

          renderExteriorSunlightAndDust(ctx, ctx.canvas.width, ctx.canvas.height, animTime);
        }
      }

    ,

      /**
       * ESCENA 6: Servicio de Niños — Apagón, Ojos de Bombilla y Obstáculos Escatológicos
       */
            servicio_ninos: {
        id: 'servicio_ninos',
        themeClass: 'theme-toilet',
        strokeColor: '#0f172a',
        badgeText: '🚻 Servicio de Niños (Laberinto)',
        gridCols: 18,
        gridRows: 12,
        spawn: { gx: 1.5, gy: 10.3, angle: -Math.PI * 0.5 },
        cameraFollow: true,
        fuetClaimed: false,
        hazardCooldown: 0,
        dialogueAutoHide: null,
        obstacles: [],
        walls: [],
        holes: [],
        fuetPos: { gx: 16.05, gy: 1.85 },

        // Salto con arco horizontal real (alcance ~2.69 casillas, salva agujeros de ~1.44)
        jumpZ: 0,
        jumpVel: 0,
        jumpHorizSpeed: 3.6,
        jumpDirX: 0,
        jumpDirY: 0,
        isJumping: false,

        // Equilibrio en charcos largos de pipí
        slipTimer: 0,
        slipTotal: 2.9,
        slipDirX: 0,
        slipDirY: 0,
        balanceVal: 50,
        balanceDrift: 0,
        balanceHoldDir: 0,
        balanceTouchTarget: null,
        activePuddle: null,
        touchControlsBound: false,

        // Secuencia inicial: luz encendida -> parpadeo -> apagón -> ojos brillantitos
        introStage: 'lit',
        introTimer: 0,
        lightLevel: 1,
        eyeGlow: 0,
        lightCanvas: null,

        onEnter() {
          clearTimeout(this.dialogueAutoHide);
          this.fuetClaimed = false;
          this.hazardCooldown = 0;
          this.isJumping = false;
          this.jumpZ = 0;
          this.jumpVel = 0;
          this.slipTimer = 0;
          this.balanceVal = 50;
          this.balanceHoldDir = 0;
          this.balanceTouchTarget = null;
          this.activePuddle = null;

          const bo = document.getElementById('balance-overlay');
          if (bo) bo.classList.remove('active');

          // Laberinto en S de 5 pasillos (sin atajos hasta el fuet)
          this.walls = [
            { x: 3.2,  y: 2.6, w: 0.65, h: 9.4 },
            { x: 6.9,  y: 0.0, w: 0.65, h: 9.2 },
            { x: 10.6, y: 2.6, w: 0.65, h: 9.4 },
            { x: 14.1, y: 0.0, w: 0.65, h: 9.2 }
          ];

          // 3 agujeros pestilentes para saltar con SALTAR / Espacio
          this.holes = [
            { gx: 5.38,  gy: 4.55, r: 0.72 },
            { gx: 9.08,  gy: 3.70, r: 0.72 },
            { gx: 16.05, gy: 7.45, r: 0.70 }
          ];

          // Obstáculos y 4 charcos largos de pipí
          this.obstacles = [
            { id: 'poop1',  type: 'poop',  gx: 1.95, gy: 8.15, r: 0.50, msg: '¡PUAJ! ¡Un truño mutante custodiando la entrada!' },
            { id: 'paper1', type: 'paper', gx: 0.95, gy: 6.75, r: 0.48, msg: '¡Montaña de papel higiénico empapado!' },
            { id: 'pee1',   type: 'pee',   x: 0.68, y: 3.15, w: 2.38, h: 2.65, msg: '¡PIPIPÍ LARGO! ¡Desliza el dedo por la barra para no caer!' },

            { id: 'water1', type: 'water', gx: 5.35, gy: 2.45, r: 0.58, msg: '¡Chorro de tubería rota en toda la frente!' },
            { id: 'paper2', type: 'paper', gx: 4.25, gy: 4.55, r: 0.44, msg: '¡Atasco de papel! ¡Salta el agujero del centro!' },
            { id: 'paper3', type: 'paper', gx: 6.48, gy: 4.55, r: 0.44, msg: '¡Rollo pocho! ¡Pulsa SALTAR para cruzar!' },
            { id: 'pee2',   type: 'pee',   x: 4.02, y: 6.00, w: 2.72, h: 2.65, msg: '¡Otro charco enorme de pipí! ¡Aguanta el equilibrio!' },
            { id: 'poop2',  type: 'poop',  gx: 6.05, gy: 10.65, r: 0.48, msg: '¡Casi piso el regalito de la esquina!' },

            { id: 'poop3',  type: 'poop',  gx: 8.95, gy: 9.65, r: 0.50, msg: '¡PUAJ! ¡Truño estratégico bloqueando el giro!' },
            { id: 'pee3',   type: 'pee',   x: 7.72, y: 5.65, w: 2.72, h: 2.65, msg: '¡Pista de patinaje de pipí! ¡Centra la barra con el dedo!' },
            { id: 'water2', type: 'water', gx: 9.10, gy: 1.90, r: 0.56, msg: '¡Goteo helado del techo!' },

            { id: 'paper4', type: 'paper', gx: 11.95, gy: 2.85, r: 0.46, msg: '¡Torre de papel higiénico resbaloso!' },
            { id: 'poop4',  type: 'poop',  gx: 13.25, gy: 4.05, r: 0.48, msg: '¡Oh no! ¡Mina marrón en el pasillo 4!' },
            { id: 'pee4',   type: 'pee',   x: 11.42, y: 5.20, w: 2.52, h: 3.10, msg: '¡CHARCAZO GIGANTE DE PIPÍ! ¡Equilibrio al máximo!' },
            { id: 'water3', type: 'water', gx: 13.40, gy: 10.80, r: 0.54, msg: '¡Otra tubería reventada!' },

            { id: 'poop5',  type: 'poop',  gx: 15.35, gy: 5.05, r: 0.46, msg: '¡Ya casi llegas al fuet! ¡Esquiva esto!' },
            { id: 'paper5', type: 'paper', gx: 16.85, gy: 4.15, r: 0.46, msg: '¡Último obstáculo de papel mojado!' }
          ];

          this.fuetPos = { gx: 16.05, gy: 1.85 };
          this.bindBalanceTouchEvents();

          this.introStage = 'lit';
          this.introTimer = 0;
          this.lightLevel = 1;
          this.eyeGlow = 0;

          updateQuestAndHotbarUI();
          showDialogue(
            gameState.playerName,
            'Seguiremos por aquí, el servicio apestoso del colegio. Menos mal que hay buena luz para no pisar charcos de pi...'
          );
        },

        advanceIntro() {
          if (this.introStage === 'lit') {
            this.introStage = 'flicker';
            this.introTimer = 0;
            sfx.clank();
          } else if (this.introStage === 'flicker' || this.introStage === 'blackout') {
            this.introStage = 'glow_eyes';
            this.introTimer = 0;
            this.lightLevel = 0;
            sfx.fanfare();
            showDialogue(
              gameState.playerName,
              '¡Mecachis! Tendremos que sacar a flote mi poder de ojos brillantitos.'
            );
          } else if (this.introStage === 'glow_eyes') {
            this.introStage = 'done';
            this.eyeGlow = 1;
            this.lightLevel = 0;
            document.getElementById('dialogue-box').classList.add('hidden');
          }
        },

        bindBalanceTouchEvents() {
          if (this.touchControlsBound) return;
          this.touchControlsBound = true;

          const bar = document.getElementById('balance-bar');
          const leftBtn = document.getElementById('btn-bal-left');
          const rightBtn = document.getElementById('btn-bal-right');

          const setTouchFromEvent = (e) => {
            if (!bar || this.slipTimer <= 0) return;
            const rect = bar.getBoundingClientRect();
            const pct = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
            this.balanceTouchTarget = Math.max(0, Math.min(100, pct));
          };

          if (bar) {
            bar.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              try { bar.setPointerCapture(e.pointerId); } catch (_) {}
              setTouchFromEvent(e);
            });
            bar.addEventListener('pointermove', (e) => {
              if (this.balanceTouchTarget === null && e.buttons === 0) return;
              e.preventDefault();
              setTouchFromEvent(e);
            });
            const clearBar = () => { this.balanceTouchTarget = null; };
            bar.addEventListener('pointerup', clearBar);
            bar.addEventListener('pointercancel', clearBar);
          }

          if (leftBtn) {
            leftBtn.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              this.balanceHoldDir = -1;
              this.nudgeBalance(-10);
            });
            const stopL = () => { if (this.balanceHoldDir === -1) this.balanceHoldDir = 0; };
            leftBtn.addEventListener('pointerup', stopL);
            leftBtn.addEventListener('pointercancel', stopL);
            leftBtn.addEventListener('pointerleave', stopL);
          }
          if (rightBtn) {
            rightBtn.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              this.balanceHoldDir = 1;
              this.nudgeBalance(10);
            });
            const stopR = () => { if (this.balanceHoldDir === 1) this.balanceHoldDir = 0; };
            rightBtn.addEventListener('pointerup', stopR);
            rightBtn.addEventListener('pointercancel', stopR);
            rightBtn.addEventListener('pointerleave', stopR);
          }
        },

        showTimedDialogue(speaker, text, ms = 3000) {
          showDialogue(speaker, text);
          clearTimeout(this.dialogueAutoHide);
          this.dialogueAutoHide = setTimeout(() => {
            if (gameState.currentScene === 'servicio_ninos') {
              document.getElementById('dialogue-box').classList.add('hidden');
            }
          }, ms);
        },

        startJump() {
          if (this.introStage !== 'done' || this.isJumping || this.slipTimer > 0) return;
          this.isJumping = true;
          this.jumpVel = 5.6;
          this.jumpDirX = Math.cos(gameState.player.facingAngle);
          this.jumpDirY = Math.sin(gameState.player.facingAngle);
          sfx.click();
        },

        nudgeBalance(delta) {
          if (this.slipTimer <= 0) return;
          this.balanceVal = Math.max(0, Math.min(100, this.balanceVal + delta));
          sfx.step();
        },

        update(dt) {
          if (this.introStage !== 'done') {
            this.introTimer += dt;

            if (this.introStage === 'lit') {
              this.lightLevel = 1;
              this.eyeGlow = 0;
              if (this.introTimer >= 3.8) {
                this.introStage = 'flicker';
                this.introTimer = 0;
                sfx.clank();
              }
            } else if (this.introStage === 'flicker') {
              const pattern = [0.12, 0.92, 0.05, 0.78, 0.02, 0.38, 0.0];
              const idx = Math.min(pattern.length - 1, Math.floor((this.introTimer / 0.85) * pattern.length));
              this.lightLevel = pattern[idx];
              if (this.introTimer >= 0.85) {
                this.introStage = 'blackout';
                this.introTimer = 0;
                this.lightLevel = 0;
                sfx.playTone(90, 'sawtooth', 0.28, 0.14, 38);
                showDialogue(
                  gameState.playerName,
                  '¡Mecachis! Tendremos que sacar a flote mi poder de ojos brillantitos.'
                );
              }
            } else if (this.introStage === 'blackout') {
              this.lightLevel = 0;
              this.eyeGlow = 0;
              if (this.introTimer >= 2.5) {
                this.introStage = 'glow_eyes';
                this.introTimer = 0;
                sfx.fanfare();
              }
            } else if (this.introStage === 'glow_eyes') {
              this.lightLevel = 0;
              this.eyeGlow = Math.min(1, this.introTimer / 1.1);
              if (this.introTimer >= 1.35) {
                this.introStage = 'done';
                this.eyeGlow = 1;
                this.showTimedDialogue(
                  gameState.playerName,
                  '¡Toma ya! Con mis ojos brillantitos ilumino el laberinto. Salta los agujeros (SALTAR) y equilibra el dedo en el pipí largo.',
                  4200
                );
              }
            }
            return;
          }

          if (this.hazardCooldown > 0) this.hazardCooldown = Math.max(0, this.hazardCooldown - dt);

          if (this.isJumping) {
            this.jumpZ += this.jumpVel * dt;
            this.jumpVel -= 15.0 * dt;
            const p = gameState.player;
            const nx = p.gx + this.jumpDirX * this.jumpHorizSpeed * dt;
            const ny = p.gy + this.jumpDirY * this.jumpHorizSpeed * dt;
            if (!this.isBlocked(nx, p.gy)) p.gx = nx;
            if (!this.isBlocked(p.gx, ny)) p.gy = ny;
            if (this.jumpZ <= 0) {
              this.jumpZ = 0;
              this.jumpVel = 0;
              this.isJumping = false;
            }
          }

          if (this.slipTimer > 0) {
            this.slipTimer -= dt;
            const p = gameState.player;
            const nx = p.gx + this.slipDirX * 1.12 * dt;
            const ny = p.gy + this.slipDirY * 1.12 * dt;
            if (!this.isBlocked(nx, p.gy)) p.gx = nx;
            if (!this.isBlocked(p.gx, ny)) p.gy = ny;

            this.balanceVal += this.balanceDrift * dt;
            if (Math.random() < 0.045) {
              this.balanceDrift = (Math.random() < 0.5 ? -1 : 1) * (34 + Math.random() * 24);
            }
            if (this.balanceTouchTarget !== null) {
              this.balanceVal += (this.balanceTouchTarget - this.balanceVal) * Math.min(1, dt * 11);
            }
            if (this.balanceHoldDir !== 0) {
              this.balanceVal += this.balanceHoldDir * 95 * dt;
            }
            this.balanceVal = Math.max(0, Math.min(100, this.balanceVal));

            const marker = document.getElementById('balance-marker');
            const bar = document.getElementById('balance-bar');
            const prog = document.getElementById('balance-progress-fill');
            if (marker) marker.style.left = `${Math.max(3, Math.min(97, this.balanceVal))}%`;
            if (bar) bar.setAttribute('aria-valuenow', String(Math.round(this.balanceVal)));
            if (prog) {
              const pct = Math.max(0, Math.min(100, ((this.slipTotal - this.slipTimer) / this.slipTotal) * 100));
              prog.style.width = `${pct.toFixed(1)}%`;
            }

            if (this.balanceVal <= 4 || this.balanceVal >= 96) {
              this.slipTimer = 0;
              this.balanceTouchTarget = null;
              this.balanceHoldDir = 0;
              this.hazardCooldown = 1.6;
              const rx = p.gx - this.slipDirX * 0.9;
              const ry = p.gy - this.slipDirY * 0.9;
              if (!this.isBlocked(rx, ry)) {
                p.gx = rx;
                p.gy = ry;
              }
              document.getElementById('balance-overlay').classList.remove('active');
              sfx.splat();
              this.showTimedDialogue(gameState.playerName, '¡PLAF! ¡Perdí el equilibrio en el pipí largo y me di un culazo!', 2500);
            } else if (this.slipTimer <= 0) {
              this.balanceTouchTarget = null;
              this.balanceHoldDir = 0;
              this.hazardCooldown = 1.8;
              document.getElementById('balance-overlay').classList.remove('active');
              sfx.pickup();
              this.showTimedDialogue(gameState.playerName, '¡Uff! ¡Qué equilibrista! He cruzado el charcazo sin besar el suelo.', 2100);
            }
            return;
          }

          if (this.fuetClaimed) return;
          const p = gameState.player;

          if (!this.isJumping && this.hazardCooldown <= 0) {
            for (const hole of this.holes) {
              const dh = Math.hypot(p.gx - hole.gx, p.gy - hole.gy);
              if (dh < hole.r) {
                this.hazardCooldown = 1.3;
                sfx.splat();
                const pushAngle = Math.atan2(p.gy - hole.gy, p.gx - hole.gx);
                const nx = hole.gx + Math.cos(pushAngle) * 1.15;
                const ny = hole.gy + Math.sin(pushAngle) * 1.15;
                if (!this.isBlocked(nx, ny)) {
                  p.gx = nx;
                  p.gy = ny;
                }
                this.showTimedDialogue(gameState.playerName, '¡PUAJJJ! ¡Casi caigo al agujero! Pulsa SALTAR (o Espacio) para pasarlo volando.', 2600);
                return;
              }
            }
          }

          if (this.hazardCooldown <= 0 && !this.isJumping) {
            for (const ob of this.obstacles) {
              if (ob.type === 'pee') {
                const insidePee = (
                  p.gx >= ob.x - 0.1 && p.gx <= ob.x + ob.w + 0.1 &&
                  p.gy >= ob.y - 0.1 && p.gy <= ob.y + ob.h + 0.1
                );
                if (insidePee) {
                  walk.path = [];
                  walk.act = false;
                  this.activePuddle = ob;
                  this.slipTotal = 2.9;
                  this.slipTimer = this.slipTotal;
                  this.balanceVal = 50;
                  this.balanceTouchTarget = null;
                  this.balanceHoldDir = 0;
                  this.balanceDrift = (Math.random() < 0.5 ? -1 : 1) * 40;
                  const cy = ob.y + ob.h * 0.5;
                  this.slipDirX = 0;
                  this.slipDirY = p.gy > cy ? -1 : 1;
                  gameState.player.facingAngle = this.slipDirY < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
                  const prog = document.getElementById('balance-progress-fill');
                  if (prog) prog.style.width = '0%';
                  document.getElementById('balance-overlay').classList.add('active');
                  sfx.squeak();
                  this.showTimedDialogue(gameState.playerName, ob.msg, 2200);
                  break;
                }
              } else {
                const d = Math.hypot(p.gx - ob.gx, p.gy - ob.gy);
                if (d < ob.r) {
                  this.hazardCooldown = 1.5;
                  sfx.splat();
                  const pushAngle = Math.atan2(p.gy - ob.gy, p.gx - ob.gx);
                  const nx = p.gx + Math.cos(pushAngle) * 0.85;
                  const ny = p.gy + Math.sin(pushAngle) * 0.85;
                  if (!this.isBlocked(nx, p.gy)) p.gx = nx;
                  if (!this.isBlocked(p.gx, ny)) p.gy = ny;
                  this.showTimedDialogue(gameState.playerName, ob.msg, 2200);
                  break;
                }
              }
            }
          }
        },

        isBlocked(gx, gy) {
          if (this.introStage !== 'done') return true;
          if (gx < 0.55 || gx > this.gridCols - 0.55 || gy < 0.55 || gy > this.gridRows - 0.55) return true;
          for (const w of this.walls) {
            if (gx > w.x - 0.28 && gx < w.x + w.w + 0.28 && gy > w.y - 0.28 && gy < w.y + w.h + 0.28) {
              return true;
            }
          }
          return false;
        },

        getContextualTarget() {
          if (this.introStage !== 'done') {
            return { type: 'skip_intro', icon: '💬', label: 'CONTINUAR', cssClass: 'ready' };
          }
          const p = gameState.player;
          if (!this.fuetClaimed && p.gx > 14.8 && Math.hypot(p.gx - this.fuetPos.gx, p.gy - this.fuetPos.gy) < 1.75) {
            return { type: 'grab_fuet_2', icon: '🥖', label: '¡COGER 2º FUET!', cssClass: 'ready-item' };
          }
          if (Math.hypot(p.gx - 1.5, p.gy - 10.6) < 1.35) {
            return { type: 'back_yard', icon: '🎪', label: 'VOLVER PATIO', cssClass: 'ready-door' };
          }
          if (this.holes.some(h => Math.hypot(p.gx - h.gx, p.gy - h.gy) < 2.2)) {
            return { type: 'jump_hole', icon: '🦘', label: 'SALTAR AGUJERO', cssClass: 'ready-item' };
          }
          return { type: 'jump_hole', icon: '🦘', label: 'SALTAR', cssClass: 'ready' };
        },

        interact(ctxTarget) {
          if (ctxTarget.type === 'skip_intro') {
            this.advanceIntro();
            return;
          }
          if (ctxTarget.type === 'grab_fuet_2') {
            clearTimeout(this.dialogueAutoHide);
            document.getElementById('balance-overlay').classList.remove('active');
            this.fuetClaimed = true;
            gameState.missionFlags.fuetsEncontrados = Math.max(gameState.missionFlags.fuetsEncontrados || 0, 2);
            if (!gameState.inventory.some(i => i.id === 'fuet')) {
              gameState.inventory.push({ id: 'fuet', name: '2º Fuet Sagrado' });
            }
            sfx.zeldaFanfare();
            updateQuestAndHotbarUI();
            VillaChorizoStorage.save({
              nombre: gameState.playerName,
              custom: { skin: gameState.skinId, head: gameState.headId, face: gameState.faceId, hairColor: gameState.hairColorId, hairLength: gameState.hairStyleId },
              inventario: gameState.inventory,
              estadoMisiones: gameState.missionFlags,
              escenaActual: 'servicio_ninos'
            });
            showEpicFuetCutscene({
              title: '¡2º FUET SAGRADO CONSEGUIDO!',
              subtitle: '¡Has superado el laberinto apestoso con tus ojos brillantitos!',
              onContinue: () => showChapterCompleteCard()
            });
          } else if (ctxTarget.type === 'back_yard') {
            clearTimeout(this.dialogueAutoHide);
            document.getElementById('balance-overlay').classList.remove('active');
            SceneManager.transitionTo('patio_infantil', {
              heading: 'Saliendo al Patio de Infantil...',
              subtext: 'Volviendo al aire fresco...'
            });
          } else {
            this.startJump();
          }
        },

        render(ctx, originX, originY, scale, animTime) {
          const OUTLINE = this.strokeColor;

          for (let gx = 0; gx < this.gridCols; gx++) {
            for (let gy = 0; gy < this.gridRows; gy++) {
              let color = (gx + gy) % 2 === 0 ? '#e0f2fe' : '#bae6fd';
              if (gx >= 15 && gy <= 2) {
                color = (gx + gy) % 2 === 0 ? '#fef9c3' : '#fde047';
              }
              drawIsoTile(ctx, gx, gy, 0, originX, originY, scale, color, OUTLINE);
            }
          }

          for (let gx = 0; gx < this.gridCols; gx++) {
            drawIsoBox(ctx, gx, -0.35, 0, 1, 0.35, 2.2, originX, originY, scale, { top: '#f8fafc', left: '#cbd5e1', right: '#94a3b8' }, OUTLINE);
          }
          for (let gy = 0; gy < this.gridRows; gy++) {
            drawIsoBox(ctx, -0.35, gy, 0, 0.35, 1, 2.2, originX, originY, scale, { top: '#f8fafc', left: '#cbd5e1', right: '#94a3b8' }, OUTLINE);
          }

          this.obstacles.forEach((ob) => {
            if (ob.type === 'pee') {
              const p0 = isoProject(ob.x, ob.y, 0.025, originX, originY, scale);
              const p1 = isoProject(ob.x + ob.w, ob.y, 0.025, originX, originY, scale);
              const p2 = isoProject(ob.x + ob.w, ob.y + ob.h, 0.025, originX, originY, scale);
              const p3 = isoProject(ob.x, ob.y + ob.h, 0.025, originX, originY, scale);
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.lineTo(p3.x, p3.y);
              ctx.closePath();
              ctx.fillStyle = 'rgba(250, 204, 21, 0.90)';
              ctx.fill();
              ctx.strokeStyle = '#ca8a04';
              ctx.lineWidth = Math.max(1.5, 2.2 * scale);
              ctx.stroke();

              const pm = isoProject(ob.x + ob.w * 0.5, ob.y + ob.h * 0.5, 0.03, originX, originY, scale);
              const shim = Math.sin(animTime * 4 + ob.x) * 4 * scale;
              ctx.fillStyle = 'rgba(254, 249, 195, 0.65)';
              ctx.beginPath();
              ctx.ellipse(pm.x + shim, pm.y, 18 * scale, 7 * scale, -0.35, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            } else if (ob.type === 'water') {
              const p = isoProject(ob.gx, ob.gy, 0.028, originX, originY, scale);
              ctx.fillStyle = 'rgba(56, 189, 248, 0.88)';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y, 26 * scale, 13 * scale, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#0284c7';
              ctx.lineWidth = 2 * scale;
              ctx.stroke();
            }
          });

          this.holes.forEach((hole, hIdx) => {
            const pHole = isoProject(hole.gx, hole.gy, 0.022, originX, originY, scale);
            ctx.fillStyle = '#09090b';
            ctx.beginPath();
            ctx.ellipse(pHole.x, pHole.y, 32 * scale, 16 * scale, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#65a30d';
            ctx.lineWidth = 3 * scale;
            ctx.stroke();

            ctx.strokeStyle = 'rgba(132, 204, 22, 0.85)';
            ctx.lineWidth = 2.2 * scale;
            for (let i = -1; i <= 1; i++) {
              const sx = pHole.x + i * 13 * scale;
              const sy = pHole.y - 5 * scale;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.quadraticCurveTo(
                sx + Math.sin(animTime * 4 + i + hIdx) * 9 * scale,
                sy - 16 * scale,
                sx + Math.cos(animTime * 3 + i + hIdx) * 5 * scale,
                sy - 34 * scale
              );
              ctx.stroke();
            }
          });

          const renderables = [];

          renderables.push({
            depth: 1.5 + 0.1,
            draw: () => {
              drawIsoBox(ctx, 0.45, -0.05, 0, 2.35, 0.45, 0.85, originX, originY, scale, { top: '#ffffff', left: '#e2e8f0', right: '#cbd5e1' }, OUTLINE);
            }
          });

          this.walls.forEach(wall => {
            renderables.push({
              depth: (wall.x + wall.w * 0.5) + (wall.y + wall.h * 0.5),
              draw: () => {
                drawIsoBox(ctx, wall.x, wall.y, 0, wall.w, wall.h, 1.75, originX, originY, scale, {
                  top: '#93c5fd',
                  left: '#3b82f6',
                  right: '#1d4ed8'
                }, OUTLINE);
              }
            });
          });

          this.obstacles.forEach((ob) => {
            if (ob.type === 'poop') {
              renderables.push({
                depth: ob.gx + ob.gy,
                draw: () => {
                  drawIsoItem(ctx, 'poop', ob.gx, ob.gy, 0, originX, originY, scale, 0, OUTLINE);
                }
              });
            } else if (ob.type === 'paper') {
              renderables.push({
                depth: ob.gx + ob.gy,
                draw: () => {
                  drawIsoBox(ctx, ob.gx - 0.30, ob.gy - 0.30, 0, 0.60, 0.60, 0.38, originX, originY, scale, { top: '#f8fafc', left: '#e2e8f0', right: '#cbd5e1' }, OUTLINE);
                }
              });
            }
          });

          renderables.push({
            depth: this.fuetPos.gx + this.fuetPos.gy,
            draw: () => {
              drawIsoBox(ctx, this.fuetPos.gx - 0.55, this.fuetPos.gy - 0.55, 0, 1.10, 1.10, 0.34, originX, originY, scale, { top: '#fef08a', left: '#eab308', right: '#ca8a04' }, OUTLINE);
              if (!this.fuetClaimed) {
                const bob = Math.sin(animTime * 4.5) * 0.08;
                drawIsoItem(ctx, 'fuet', this.fuetPos.gx, this.fuetPos.gy, 0.42, originX, originY, scale, bob, OUTLINE);
                const pTag = isoProject(this.fuetPos.gx, this.fuetPos.gy, 1.38 + bob, originX, originY, scale);
                ctx.fillStyle = '#fef08a';
                ctx.font = `bold ${Math.round(9 * scale)}px "Press Start 2P", monospace`;
                ctx.textAlign = 'center';
                ctx.fillText('2º FUET', pTag.x, pTag.y);
              }
            }
          });

          const slipTiltX = this.slipTimer > 0 ? ((this.balanceVal - 50) / 50) * 0.14 : 0;
          renderables.push({
            depth: gameState.player.gx + gameState.player.gy,
            draw: () => {
              drawIsoCharacter(ctx, {
                gx: gameState.player.gx + slipTiltX,
                gy: gameState.player.gy,
                gz: this.jumpZ,
                originX, originY, scale,
                skinId: gameState.skinId,
                faceId: gameState.faceId,
                hairColorId: gameState.hairColorId,
                hairStyleId: gameState.hairStyleId,
                headId: gameState.headId,
                angle: gameState.player.facingAngle,
                walkCycle: gameState.player.walkCycle,
                showShadow: true,
                strokeColor: OUTLINE,
                hero: true
              });
            }
          });

          renderables.sort((a, b) => a.depth - b.depth);
          renderables.forEach(r => r.draw());
          isoFlush(ctx);

          const W = ctx.canvas.width;
          const H = ctx.canvas.height;
          if (this.lightLevel < 0.99) {
            if (!this.lightCanvas || this.lightCanvas.width !== W || this.lightCanvas.height !== H) {
              this.lightCanvas = document.createElement('canvas');
              this.lightCanvas.width = W;
              this.lightCanvas.height = H;
            }
            const lctx = this.lightCanvas.getContext('2d');
            const darkAlpha = this.introStage === 'flicker'
              ? (1 - this.lightLevel) * 0.95
              : (this.introStage === 'blackout' ? 0.97 : 0.92);

            lctx.globalCompositeOperation = 'source-over';
            lctx.clearRect(0, 0, W, H);
            lctx.fillStyle = `rgba(2, 6, 23, ${darkAlpha.toFixed(3)})`;
            lctx.fillRect(0, 0, W, H);

            const pHead = isoProject(gameState.player.gx + slipTiltX, gameState.player.gy, this.jumpZ + 1.18, originX, originY, scale);
            const lookDist = 4.6;
            const pLook = isoProject(
              gameState.player.gx + Math.cos(gameState.player.facingAngle) * lookDist,
              gameState.player.gy + Math.sin(gameState.player.facingAngle) * lookDist,
              this.jumpZ + 0.35,
              originX, originY, scale
            );
            const coneAngle = Math.atan2(pLook.y - pHead.y, pLook.x - pHead.x);

            if (this.eyeGlow > 0.01) {
              const pulse = Math.sin(animTime * 6) * 0.06;
              lctx.globalCompositeOperation = 'destination-out';

              const auraR = (128 + pulse * 40) * scale * this.eyeGlow;
              const aura = lctx.createRadialGradient(pHead.x, pHead.y, 18 * scale, pHead.x, pHead.y, auraR);
              aura.addColorStop(0, 'rgba(0,0,0,1)');
              aura.addColorStop(0.65, 'rgba(0,0,0,0.72)');
              aura.addColorStop(1, 'rgba(0,0,0,0)');
              lctx.fillStyle = aura;
              lctx.beginPath();
              lctx.arc(pHead.x, pHead.y, auraR, 0, Math.PI * 2);
              lctx.fill();

              const beamLen = (360 + pulse * 80) * scale * this.eyeGlow;
              const spread = 0.52;
              const beamGrad = lctx.createLinearGradient(
                pHead.x, pHead.y,
                pHead.x + Math.cos(coneAngle) * beamLen,
                pHead.y + Math.sin(coneAngle) * beamLen
              );
              beamGrad.addColorStop(0, 'rgba(0,0,0,0.96)');
              beamGrad.addColorStop(0.7, 'rgba(0,0,0,0.55)');
              beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
              lctx.fillStyle = beamGrad;
              lctx.beginPath();
              lctx.moveTo(pHead.x, pHead.y);
              lctx.lineTo(pHead.x + Math.cos(coneAngle - spread) * beamLen, pHead.y + Math.sin(coneAngle - spread) * beamLen);
              lctx.lineTo(pHead.x + Math.cos(coneAngle + spread) * beamLen, pHead.y + Math.sin(coneAngle + spread) * beamLen);
              lctx.closePath();
              lctx.fill();

              if (!this.fuetClaimed && gameState.player.gx > 14.8) {
                const pf = isoProject(this.fuetPos.gx, this.fuetPos.gy, 0.7, originX, originY, scale);
                const fGrad = lctx.createRadialGradient(pf.x, pf.y, 10 * scale, pf.x, pf.y, 110 * scale);
                fGrad.addColorStop(0, 'rgba(0,0,0,0.9)');
                fGrad.addColorStop(1, 'rgba(0,0,0,0)');
                lctx.fillStyle = fGrad;
                lctx.beginPath();
                lctx.arc(pf.x, pf.y, 110 * scale, 0, Math.PI * 2);
                lctx.fill();
              }
            }

            ctx.save();
            ctx.drawImage(this.lightCanvas, 0, 0);

            if (this.eyeGlow > 0.01) {
              const alpha = this.eyeGlow;
              const perpX = -Math.sin(coneAngle);
              const perpY = Math.cos(coneAngle);
              const eyeGap = 6.5 * scale;
              const eyeOffsets = [
                { x: pHead.x + perpX * eyeGap, y: pHead.y + perpY * eyeGap },
                { x: pHead.x - perpX * eyeGap, y: pHead.y - perpY * eyeGap }
              ];

              ctx.fillStyle = `rgba(254, 240, 138, ${(0.11 * alpha).toFixed(3)})`;
              const rayLen = 250 * scale * alpha;
              ctx.beginPath();
              ctx.moveTo(pHead.x, pHead.y);
              ctx.lineTo(pHead.x + Math.cos(coneAngle - 0.36) * rayLen, pHead.y + Math.sin(coneAngle - 0.36) * rayLen);
              ctx.lineTo(pHead.x + Math.cos(coneAngle + 0.36) * rayLen, pHead.y + Math.sin(coneAngle + 0.36) * rayLen);
              ctx.closePath();
              ctx.fill();

              eyeOffsets.forEach((e, idx) => {
                const halo = ctx.createRadialGradient(e.x, e.y, 1 * scale, e.x, e.y, 15 * scale);
                halo.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(2)})`);
                halo.addColorStop(0.4, `rgba(253, 224, 71, ${(0.85 * alpha).toFixed(2)})`);
                halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx.fillStyle = halo;
                ctx.beginPath();
                ctx.arc(e.x, e.y, 15 * scale, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(e.x, e.y, 4.2 * scale, 0, Math.PI * 2);
                ctx.fill();

                const star = (6 + Math.sin(animTime * 9 + idx * 2) * 2.5) * scale;
                ctx.strokeStyle = `rgba(254, 249, 195, ${alpha.toFixed(2)})`;
                ctx.lineWidth = Math.max(1.2, 1.8 * scale);
                ctx.beginPath();
                ctx.moveTo(e.x - star, e.y); ctx.lineTo(e.x + star, e.y);
                ctx.moveTo(e.x, e.y - star); ctx.lineTo(e.x, e.y + star);
                ctx.stroke();
              });
            }
            ctx.restore();
          }
        }
      }
    };

    
// ==================== 9. GESTOR DE ESCENAS (SceneManager) ====================
    const SceneManager = {
      getActiveScene() {
        return SceneDefinitions[gameState.currentScene] || SceneDefinitions.dormitorio;
      },

      loadScene(sceneId) {
        const scene = SceneDefinitions[sceneId] || SceneDefinitions.dormitorio;
        gameState.currentScene = scene.id;
        gameState.phase = 'playing';

        const gameScreen = document.getElementById('game-screen');
        gameScreen.classList.remove('theme-blue', 'theme-orange', 'theme-green', 'theme-red', 'theme-yard', 'theme-school', 'theme-toilet');
        gameScreen.classList.add(scene.themeClass);

        gameState.player.gx = scene.spawn.gx;
        gameState.player.gy = scene.spawn.gy;
        gameState.player.facingAngle = scene.spawn.angle;
        gameState.player.walkCycle = 0;
        gameState.player.isMoving = false;
        gameState.camera.x = 0;
        gameState.camera.y = 0;

        document.getElementById('scene-title-badge').innerHTML = scene.badgeText;

        const btnMap = {
          dormitorio: 'dev-btn-bedroom',
          exterior_villa_chorizo: 'dev-btn-street',
          aula_absurda: 'dev-btn-classroom',
          colegio_villa_chorizo: 'dev-btn-school',
          despacho_director: 'dev-btn-office',
          patio_infantil: 'dev-btn-yard',
          servicio_ninos: 'dev-btn-toilet'
        };
        Object.entries(btnMap).forEach(([sid, bid]) => {
          const el = document.getElementById(bid);
          if (el) el.classList.toggle('active', sid === scene.id);
        });

        const quizModalEl = document.getElementById('absurd-quiz-modal');
        if (quizModalEl) quizModalEl.style.display = 'none';
        const balOverlay = document.getElementById('balance-overlay');
        if (balOverlay) balOverlay.classList.remove('active');
        ['modal-rps', 'modal-draw', 'modal-grammar'].forEach(mid => {
          const m = document.getElementById(mid);
          if (m) m.classList.remove('active');
        });

        const pCtx = document.getElementById('dialogue-portrait').getContext('2d');
        drawPortraitHead2D(
          pCtx, 64, 64,
          gameState.skinId, gameState.faceId, gameState.hairColorId, gameState.hairStyleId, gameState.headId
        );

        walk.path = []; walk.act = false; walk.mark = null;
        ISO.solids = []; ISO.alpha.clear(); puffs.length = 0; sparks.length = 0;
        if (typeof scene.onEnter === 'function') scene.onEnter();

        const container = document.getElementById('canvas-container');
        if (scene.cameraFollow && container) {
          const baseScale = Math.min(1.16, Math.max(0.76, Math.min(container.clientWidth / 820, container.clientHeight / 620)));
          const pIso = isoProject(gameState.player.gx, gameState.player.gy, 0, 0, 0, baseScale);
          gameState.camera.x = container.clientWidth * 0.5 - pIso.x;
          gameState.camera.y = container.clientHeight * 0.56 - pIso.y;
        }

        VillaChorizoStorage.save({
          nombre: gameState.playerName,
          custom: {
            skin: gameState.skinId,
            head: gameState.headId,
            face: gameState.faceId,
            hairColor: gameState.hairColorId,
            hairLength: gameState.hairStyleId
          },
          inventario: gameState.inventory,
          estadoMisiones: gameState.missionFlags,
          escenaActual: scene.id
        });
      },

      transitionTo(targetSceneId, options = {}) {
        sfx.doorOpen();
        gameState.phase = 'transition';
        const overlay = document.getElementById('transition-overlay');
        const loadingPhase = document.getElementById('loading-phase');
        const summaryCard = document.getElementById('chapter2-complete-card');
        const bar = document.getElementById('loading-bar-fill');

        document.getElementById('transition-heading').innerHTML =
          `${options.heading || 'Cambiando de escena...'}<br><span style="color:#ffd6e7;">${options.subtext || targetSceneId}</span>`;
        document.getElementById('transition-subtext').textContent =
          'Guardando personaje e inventario en VillaChorizoStorage...';

        loadingPhase.style.display = 'flex';
        summaryCard.classList.remove('active');
        bar.style.width = '0%';
        overlay.classList.add('active');

        VillaChorizoStorage.save({
          nombre: gameState.playerName,
          custom: {
            skin: gameState.skinId,
            head: gameState.headId,
            face: gameState.faceId,
            hairColor: gameState.hairColorId,
            hairLength: gameState.hairStyleId
          },
          inventario: gameState.inventory,
          estadoMisiones: gameState.missionFlags,
          escenaActual: targetSceneId
        });

        let pct = 0;
        const iv = setInterval(() => {
          pct += 25;
          bar.style.width = Math.min(100, pct) + '%';
          if (pct >= 100) {
            clearInterval(iv);
            setTimeout(() => {
              overlay.classList.remove('active');
              gameState.camera.x = 0;
              gameState.camera.y = 0;
              gameState.phase = 'playing';
              this.loadScene(targetSceneId);
            }, 180);
          }
        }, 120);
      }
    };

    
function showDialogue(speaker, text) {
      const box = document.getElementById('dialogue-box');
      document.getElementById('dialogue-speaker-name').textContent = speaker;
      document.getElementById('dialogue-text-content').textContent = text;
      box.classList.remove('hidden');

      const pCanvas = document.getElementById('dialogue-portrait');
      const pCtx = pCanvas.getContext('2d');
      if (speaker === 'Doña Angustias') {
        drawPortraitHead2D(pCtx, 64, 64, 'light', 'girl_lashes', 'white', 'short', 'normal');
      } else if (speaker === 'Pepito el Chivato') {
        drawPortraitHead2D(pCtx, 64, 64, 'classic', 'rascal_brow', 'black', 'short', 'normal');
      } else if (speaker === 'Prof. Don Escobón') {
        // Retrato 2D de la escoba (sin ojos ni cara)
        pCtx.fillStyle = '#064e3b';
        pCtx.fillRect(0, 0, 64, 64);
        pCtx.fillStyle = '#f43f5e';
        pCtx.fillRect(28, 4, 8, 6);
        pCtx.fillStyle = '#fed7aa';
        pCtx.fillRect(29, 10, 6, 26);
        pCtx.fillStyle = '#ea580c';
        pCtx.fillRect(14, 36, 36, 7);
        pCtx.fillStyle = '#fde047';
        pCtx.fillRect(16, 43, 32, 16);
        pCtx.fillStyle = '#064e3b';
        pCtx.fillRect(23, 45, 2, 14);
        pCtx.fillRect(31, 45, 2, 14);
        pCtx.fillRect(39, 45, 2, 14);
      } else if (speaker === 'Director Sobrasado') {
        pCtx.fillStyle = '#450a0a';
        pCtx.fillRect(0, 0, 64, 64);
        pCtx.fillStyle = '#dc2626';
        pCtx.fillRect(10, 10, 44, 44);
        pCtx.fillStyle = '#b91c1c';
        pCtx.fillRect(16, 48, 8, 12);
        pCtx.fillRect(42, 46, 6, 14);
        pCtx.fillStyle = '#fff';
        pCtx.fillRect(18, 22, 10, 8);
        pCtx.fillRect(36, 22, 10, 8);
        pCtx.fillStyle = '#000';
        pCtx.fillRect(22, 24, 4, 4);
        pCtx.fillRect(40, 24, 4, 4);
      } else if (speaker === 'El Conserje') {
        drawPortraitHead2D(pCtx, 64, 64, 'classic', 'rascal_brow', 'black', 'short', 'normal');
        pCtx.fillStyle = '#1e40af';
        pCtx.fillRect(10, 6, 44, 12);
      } else if (speaker === 'Testigo (Sr. Churros)') {
        drawPortraitHead2D(pCtx, 64, 64, 'light', 'boy_happy', 'brown', 'short', 'normal');
        pCtx.fillStyle = '#fef08a';
        pCtx.fillRect(42, 34, 18, 24);
        pCtx.fillStyle = '#92400e';
        pCtx.fillRect(45, 22, 4, 16);
        pCtx.fillRect(52, 20, 4, 18);
      } else if (speaker === 'Prof. Barropiso' || speaker === 'Prof. Barropiso (Escoba)') {
        pCtx.fillStyle = '#064e3b';
        pCtx.fillRect(0, 0, 64, 64);
        pCtx.fillStyle = '#f43f5e';
        pCtx.fillRect(28, 4, 8, 6);
        pCtx.fillStyle = '#fed7aa';
        pCtx.fillRect(29, 10, 6, 26);
        pCtx.fillStyle = '#ea580c';
        pCtx.fillRect(14, 36, 36, 7);
        pCtx.fillStyle = '#fde047';
        pCtx.fillRect(16, 43, 32, 16);
      } else if (speaker === 'Don Severo (Mates)') {
        drawPortraitHead2D(pCtx, 64, 64, 'light', 'rascal_brow', 'white', 'short', 'normal');
      } else if (speaker === 'Conserje Anselmo') {
        drawPortraitHead2D(pCtx, 64, 64, 'classic', 'boy_happy', 'black', 'short', 'normal');
        pCtx.fillStyle = '#1e40af';
        pCtx.fillRect(10, 6, 44, 12);
      } else if (speaker === 'Doña Paca') {
        drawPortraitHead2D(pCtx, 64, 64, 'light', 'girl_lashes', 'brown', 'long', 'normal');
      } else if (speaker === 'Maestro Churrero') {
        drawPortraitHead2D(pCtx, 64, 64, 'classic', 'boy_happy', 'brown', 'short', 'normal');
        pCtx.fillStyle = '#fef3c7';
        pCtx.fillRect(10, 4, 44, 14);
      } else if (speaker === 'Toby el Perro Chorizo') {
        pCtx.fillStyle = '#5c1d05';
        pCtx.fillRect(0, 0, 64, 64);
        pCtx.fillStyle = '#ea580c';
        pCtx.fillRect(14, 16, 36, 32);
        pCtx.fillStyle = '#fde047';
        pCtx.fillRect(14, 42, 36, 8);
        pCtx.fillStyle = '#fff';
        pCtx.fillRect(20, 22, 8, 8);
        pCtx.fillRect(36, 22, 8, 8);
      } else {
        drawPortraitHead2D(
          pCtx, 64, 64,
          gameState.skinId,
          gameState.faceId,
          gameState.hairColorId,
          gameState.hairStyleId,
          gameState.headId
        );
      }
    }

    
function showToast(msg) {
      const toast = document.getElementById('mc-toast');
      toast.textContent = msg;
      toast.classList.add('show');
      toast.style.display = 'block';
      clearTimeout(toast._t);
      toast._t = setTimeout(() => {
        toast.classList.remove('show');
        toast.style.display = 'none';
      }, 3200);
    }

    function selectHotbarSlot(slotIndex) {
      if (slotIndex < 0 || slotIndex > 3) return;
      gameState.selectedSlot = slotIndex;
      sfx.click();
      updateQuestAndHotbarUI();
    }

    function updateQuestAndHotbarUI() {
      const questEl = document.getElementById('quest-status');
      const hintEl = document.getElementById('hotbar-hint');
      const scene = SceneManager.getActiveScene();

      if (scene.id === 'dormitorio') {
        const count = gameState.inventory.length;
        if (count < 4) {
          questEl.textContent = `Misión: Coge los 4 trastos de la mesa (${count}/4)`;
          hintEl.innerHTML = `${buildPixelIcon('joystick')} Acércate a la mesa con el JOYSTICK (o WASD) y pulsa <strong>COGER</strong>`;
        } else {
          questEl.textContent = 'Misión: ¡Sal por la puerta de abajo hacia Villa Chorizo!';
          hintEl.innerHTML = `${buildPixelIcon('door')} Ve a la puerta iluminada de abajo y pulsa <strong>SALIR A CALLE</strong>`;
        }
      } else if (scene.id === 'exterior_villa_chorizo') {
        const flags = gameState.missionFlags;
        if (!flags.angustiasAsustada) {
          questEl.textContent = 'Misión 1/3: Espanta a Doña Angustias (usa Caca de Broma)';
          hintEl.innerHTML = `${buildPixelIcon('poop')} Selecciona la <strong>CACA (slot 4)</strong>, acércate a Doña Angustias y pulsa <strong>USAR CACA</strong>`;
        } else if (!flags.tobyDistraido) {
          questEl.textContent = 'Misión 2/3: Distrae a Toby el Perro (usa Pato de Goma)';
          hintEl.innerHTML = `${buildPixelIcon('duck')} Selecciona el <strong>PATO (slot 1)</strong>, acércate a Toby y pulsa <strong>USAR PATO</strong>`;
        } else {
          questEl.textContent = 'Misión 3/3: ¡Entra al Colegio Público Villa Chorizo!';
          hintEl.innerHTML = `${buildPixelIcon('school')} Baja hasta la calle sur y entra por la puerta del Colegio a la derecha`;
        }
      } else if (scene.id === 'aula_absurda') {
        const flags = gameState.missionFlags;
        if (!flags.aulaAbsurdaCompletada) {
          questEl.textContent = 'Misión Aula 1/2: Siéntate en tu pupitre y supera el examen absurdo';
          hintEl.innerHTML = `${buildPixelIcon('school')} Acércate a tu <strong>PUPITRE AZUL</strong> de la derecha y pulsa <strong>SENTARSE</strong>`;
        } else {
          questEl.textContent = 'Misión Aula 2/2: ¡Sal al pasillo principal del Colegio!';
          hintEl.innerHTML = `${buildPixelIcon('door')} Ve a la puerta verde del fondo y pulsa <strong>IR AL PASILLO</strong>`;
        }
      } else if (scene.id === 'colegio_villa_chorizo') {
        const flags = gameState.missionFlags;
        if (!flags.pizarraBorrada) {
          questEl.textContent = 'Misión Pasillo 1/3: Borra la pizarra de Don Severo (Esponja)';
          hintEl.innerHTML = `${buildPixelIcon('sponge')} Selecciona la <strong>ESPONJA (slot 3)</strong>, acércate a Don Severo y pulsa <strong>USAR ESPONJA</strong>`;
        } else if (!flags.taquillaAbierta) {
          questEl.textContent = 'Misión Pasillo 2/3: Abre la taquilla del Conserje (Tornillo)';
          hintEl.innerHTML = `${buildPixelIcon('screw')} Selecciona el <strong>TORNILLO (slot 2)</strong>, acércate al Conserje y pulsa <strong>USAR TORNILLO</strong>`;
        } else {
          questEl.textContent = 'Misión Pasillo 3/3: ¡Toca la Campana Dorada para ir al Despacho!';
          hintEl.innerHTML = `${buildPixelIcon('bell')} Baja por el ala derecha hasta la Campana Dorada y pulsa <strong>TOCAR TIMBRE</strong>`;
        }
      } else if (scene.id === 'despacho_director') {
        questEl.textContent = 'Misión Despacho: Escucha al Director Sobrasado (Castigo: 5 Fuets)';
        hintEl.innerHTML = '💬 Pulsa <strong>SIGUIENTE</strong> (o Espacio) para avanzar el diálogo del despacho';
      } else if (scene.id === 'patio_infantil') {
        const fuets = gameState.missionFlags.fuetsEncontrados || 0;
        questEl.textContent = `Misión Patio: Supera los 3 retos y consigue el 1er Fuet (Fuets: ${fuets})`;
        hintEl.innerHTML = '🎪 Habla con el Niño del Arenero, la Niña Artista y el Sabio del Árbol';
      } else if (scene.id === 'servicio_ninos') {
        const fuets = gameState.missionFlags.fuetsEncontrados || 0;
        questEl.textContent = `Misión Servicio: ¡Salta los agujeros y coge el 2º Fuet! (Fuets: ${fuets})`;
        hintEl.innerHTML = '🦘 Usa <strong>SALTAR</strong> en los agujeros y desliza la barra (o <strong>A / D</strong>) en el pipí largo';
      }

      const sceneStroke = scene.strokeColor || '#1e1b2e';
      for (let i = 0; i < 4; i++) {
        const slotEl = document.querySelector(`.hotbar-slot[data-slot="${i}"]`);
        const canvas = document.getElementById(`slot-canvas-${i}`);
        const tip = document.getElementById(`slot-tip-${i}`);
        if (!slotEl || !canvas || !tip) continue;
        const sctx = canvas.getContext('2d');
        sctx.clearRect(0, 0, canvas.width, canvas.height);

        const invItem = gameState.inventory[i];
        slotEl.classList.toggle('selected-slot', i === gameState.selectedSlot && Boolean(invItem));

        if (invItem) {
          slotEl.classList.add('collected');
          const fullMeta = MASTER_ITEMS.find(m => m.id === invItem.id) || invItem;
          tip.textContent = fullMeta.desc || invItem.name;
          drawIsoItem(sctx, invItem.id, 0, 0, -0.15, 22, 28, 0.72, 0, sceneStroke);
        } else {
          slotEl.classList.remove('collected');
          tip.textContent = 'Ranura vacía';
        }
      }
    }

    function showSchoolCompleteSummary(savedPayload) {
      const overlay = document.getElementById('transition-overlay');
      const loadingPhase = document.getElementById('loading-phase');
      const summaryCard = document.getElementById('chapter2-complete-card');

      loadingPhase.style.display = 'none';
      document.getElementById('summary-player-name').textContent = gameState.playerName;
      document.getElementById('localstorage-preview').textContent = JSON.stringify(savedPayload || VillaChorizoStorage.load() || gameState.missionFlags, null, 2);

      summaryCard.classList.add('active');
      overlay.classList.add('active');
      refreshSavedMenuButton();
    }

    
// ==================== 11. CONTROLES: JOYSTICK, TECLADO Y BOTÓN INTERACTUAR ====================
    const inputVector = { x: 0, y: 0 };
    const keysPressed = {};
    let currentContextTarget = { type: 'none', icon: 'hand', label: 'USAR / COGER', cssClass: '' };

    function initControls() {
      const joyZone = document.getElementById('joystick-zone');
      const joyStick = document.getElementById('joystick-stick');
      const maxRadius = 40;
      let activeTouchId = null;

      function updateStickFromClient(clientX, clientY) {
        const rect = joyZone.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);

        if (dist > maxRadius) {
          dx = (dx / dist) * maxRadius;
          dy = (dy / dist) * maxRadius;
        }

        joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
        inputVector.x = dx / maxRadius;
        inputVector.y = dy / maxRadius;
        if (Math.hypot(inputVector.x, inputVector.y) > 0.1) walk.path = [];
      }

      function resetStick() {
        activeTouchId = null;
        joyZone.classList.remove('active');
        joyStick.style.transform = 'translate(0px, 0px)';
        inputVector.x = 0;
        inputVector.y = 0;
      }

      joyZone.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        sfx.init();
        activeTouchId = e.pointerId;
        joyZone.setPointerCapture(e.pointerId);
        joyZone.classList.add('active');
        updateStickFromClient(e.clientX, e.clientY);
      });

      joyZone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== activeTouchId) return;
        e.preventDefault();
        updateStickFromClient(e.clientX, e.clientY);
      });

      joyZone.addEventListener('pointerup', (e) => {
        if (e.pointerId === activeTouchId) resetStick();
      });
      joyZone.addEventListener('pointercancel', (e) => {
        if (e.pointerId === activeTouchId) resetStick();
      });

      window.addEventListener('keydown', (e) => {
        if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
        const k = e.key.toLowerCase();
        keysPressed[k] = true;
        keysPressed[e.code] = true;

        // Equilibrio en charcos de pipí (Escena 7: servicio_ninos) — corrige bug de e.code fuera de evento
        if (
          gameState.phase === 'playing' &&
          gameState.currentScene === 'servicio_ninos' &&
          SceneDefinitions.servicio_ninos &&
          SceneDefinitions.servicio_ninos.slipTimer > 0
        ) {
          if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
            e.preventDefault();
            SceneDefinitions.servicio_ninos.nudgeBalance(-18);
            return;
          }
          if (e.code === 'KeyD' || e.code === 'ArrowRight') {
            e.preventDefault();
            SceneDefinitions.servicio_ninos.nudgeBalance(18);
            return;
          }
        }

        const anyModalOpen = ['modal-rps', 'modal-draw', 'modal-grammar', 'epic-fuet-overlay'].some(id => {
          const el = document.getElementById(id);
          return el && el.classList.contains('active');
        }) || (document.getElementById('absurd-quiz-modal') && document.getElementById('absurd-quiz-modal').style.display === 'flex');
        if (anyModalOpen) return;

        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) walk.path = [];

        if (k === '1') selectHotbarSlot(0);
        if (k === '2') selectHotbarSlot(1);
        if (k === '3') selectHotbarSlot(2);
        if (k === '4') selectHotbarSlot(3);

        if ((k === 'e' || k === ' ' || k === 'enter') && gameState.phase === 'playing') {
          e.preventDefault();
          triggerPrimaryAction();
        }
      });

      window.addEventListener('keyup', (e) => {
        keysPressed[e.key.toLowerCase()] = false;
        keysPressed[e.code] = false;
      });

      document.getElementById('btn-interact').addEventListener('click', () => {
        if (gameState.phase !== 'playing') return;
        triggerPrimaryAction();
      });

      document.querySelectorAll('.hotbar-slot').forEach(slotEl => {
        slotEl.addEventListener('click', () => {
          const idx = Number(slotEl.dataset.slot);
          selectHotbarSlot(idx);
        });
      });

      // Tocar sobre el escenario lleva al personaje hasta allí (y actúa si tocaste algo interactivo)
      const canvas = document.getElementById('game-canvas');
      let drag = null;
      canvas.addEventListener('pointerdown', (e) => {
        if (gameState.phase !== 'playing') return;
        sfx.init();
        drag = { x: e.clientX, y: e.clientY, time: performance.now(), moved: false };
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!drag || drag.moved) return;
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 14) drag.moved = true;
      });
      canvas.addEventListener('pointerup', (e) => {
        if (!drag) return;
        const wasTap = !drag.moved && performance.now() - drag.time < 450;
        drag = null;
        if (!wasTap || gameState.phase !== 'playing' || !ISO.origin) return;
        const r = canvas.getBoundingClientRect();
        const sx = e.clientX - r.left, sy = e.clientY - r.top;
        const { originX, originY, scale } = ISO.origin;
        const scene = SceneManager.getActiveScene();

        let hit = null, best = 38 * scale;
        hotspots(scene).forEach(h => {
          const p = isoProject(h.gx, h.gy, h.gz, originX, originY, scale);
          const d = Math.hypot(sx - p.x, sy - p.y);
          if (d < best) { best = d; hit = h; }
        });

        let g = hit ? { gx: hit.tx, gy: hit.ty } : screenToGrid(sx, sy, originX, originY, scale);
        if (scene.isBlocked(g.gx, g.gy)) {
          let free = null, fd = Infinity;
          for (let rad = 0.25; rad <= 2 && !free; rad += 0.25) {
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
              const cx = g.gx + Math.cos(a) * rad, cy = g.gy + Math.sin(a) * rad;
              if (!scene.isBlocked(cx, cy)) {
                const d = Math.hypot(cx - gameState.player.gx, cy - gameState.player.gy);
                if (d < fd) { fd = d; free = { gx: cx, gy: cy }; }
              }
            }
          }
          if (!free) return;
          g = free;
        }
        walk.path = findPath(scene, gameState.player.gx, gameState.player.gy, g.gx, g.gy);
        walk.act = Boolean(hit);
        walk.mark = { gx: g.gx, gy: g.gy, t: 0.7 };
      });
    }

    function triggerPrimaryAction() {
      const scene = SceneManager.getActiveScene();
      scene.interact(currentContextTarget);
    }

    function getCombinedMovementVector() {
      let kx = 0, ky = 0;
      if (keysPressed['w'] || keysPressed['arrowup'])    ky -= 1;
      if (keysPressed['s'] || keysPressed['arrowdown'])  ky += 1;
      if (keysPressed['a'] || keysPressed['arrowleft'])  kx -= 1;
      if (keysPressed['d'] || keysPressed['arrowright']) kx += 1;

      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        return { x: kx / len, y: ky / len };
      }
      return { x: inputVector.x, y: inputVector.y };
    }

    function updateContextualActionButton() {
      const scene = SceneManager.getActiveScene();
      const nextTarget = scene.getContextualTarget();

      if (
        nextTarget.type !== currentContextTarget.type ||
        nextTarget.label !== currentContextTarget.label ||
        nextTarget.cssClass !== currentContextTarget.cssClass
      ) {
        currentContextTarget = nextTarget;
        const btn = document.getElementById('btn-interact');
        const iconEl = document.getElementById('interact-icon');
        if (PIXEL_ICON_MATRICES[nextTarget.icon]) {
          iconEl.innerHTML = buildPixelIcon(nextTarget.icon, 'px-icon-lg');
        } else {
          iconEl.textContent = nextTarget.icon || '';
        }
        document.getElementById('interact-label').textContent = nextTarget.label;
        btn.className = nextTarget.cssClass ? nextTarget.cssClass : '';
      }
    }

    
// ==================== 12. BUCLE PRINCIPAL DE SIMULACIÓN Y RENDERIZADO ====================
    let lastTime = performance.now();
    let stepSoundCooldown = 0;

    function mainGameLoop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const animTime = now / 1000;

      if (gameState.phase === 'playing') {
        const canvas = document.getElementById('game-canvas');
        const container = document.getElementById('canvas-container');
        if (canvas.width !== container.clientWidth || canvas.height !== container.clientHeight) {
          canvas.width = container.clientWidth;
          canvas.height = container.clientHeight;
        }
        const ctx = canvas.getContext('2d');
        const scene = SceneManager.getActiveScene();

        if (typeof scene.update === 'function') {
          scene.update(dt, animTime);
        }

        const p = gameState.player;
        const mv = getCombinedMovementVector();
        const isSlipping = scene.id === 'servicio_ninos' && scene.slipTimer > 0;
        const isBlockedIntro = scene.id === 'servicio_ninos' && scene.introStage !== 'done';
        const mag = (isSlipping || isBlockedIntro) ? 0 : Math.hypot(mv.x, mv.y);

        if (mag > 0.12) {
          const isoDx = mv.x + mv.y;
          const isoDy = mv.y - mv.x;
          const norm = Math.hypot(isoDx, isoDy) || 1;
          const moveSpeed = p.speed * Math.min(1, mag);

          const vx = (isoDx / norm) * moveSpeed * dt;
          const vy = (isoDy / norm) * moveSpeed * dt;

          if (!scene.isBlocked(p.gx + vx, p.gy)) p.gx += vx;
          if (!scene.isBlocked(p.gx, p.gy + vy)) p.gy += vy;

          p.facingAngle = Math.atan2(isoDy, isoDx);
          p.walkCycle += dt * 13 * Math.max(0.4, mag);
          p.isMoving = true;

          stepSoundCooldown -= dt;
          if (stepSoundCooldown <= 0) {
            sfx.step();
            puffs.push({ gx: p.gx, gy: p.gy, life: 0.45 });
            stepSoundCooldown = 0.27;
          }
        } else if (!isSlipping && !isBlockedIntro && walk.path.length) {
          const tgt = walk.path[0];
          const dx = tgt.x - p.gx, dy = tgt.y - p.gy;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.12) {
            walk.path.shift();
            if (!walk.path.length && walk.act) { walk.act = false; updateContextualActionButton(); triggerPrimaryAction(); }
          } else {
            const step = Math.min(dist, p.speed * dt);
            const vx = (dx / dist) * step, vy = (dy / dist) * step;
            let moved = false;
            if (!scene.isBlocked(p.gx + vx, p.gy)) { p.gx += vx; moved = true; }
            if (!scene.isBlocked(p.gx, p.gy + vy)) { p.gy += vy; moved = true; }
            if (!moved) { walk.path = []; walk.act = false; }
            else {
              p.facingAngle = Math.atan2(dy, dx);
              p.walkCycle += dt * 13;
              p.isMoving = true;
              stepSoundCooldown -= dt;
              if (stepSoundCooldown <= 0) { sfx.step(); puffs.push({ gx: p.gx, gy: p.gy, life: 0.45 }); stepSoundCooldown = 0.27; }
            }
          }
        } else {
          p.isMoving = false;
          p.walkCycle = 0;
        }
        updateParticles(dt);
        if (walk.mark && (walk.mark.t -= dt) <= 0) walk.mark = null;

        updateContextualActionButton();

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const baseScale = Math.min(1.16, Math.max(0.76, Math.min(canvas.width / 820, canvas.height / 620)));
        let originX, originY;

        if (scene.cameraFollow) {
          const pIso = isoProject(p.gx, p.gy, 0, 0, 0, baseScale);
          const targetCamX = canvas.width * 0.5 - pIso.x;
          const targetCamY = canvas.height * 0.56 - pIso.y;
          gameState.camera.x += (targetCamX - gameState.camera.x) * Math.min(1, dt * 8);
          gameState.camera.y += (targetCamY - gameState.camera.y) * Math.min(1, dt * 8);
          originX = gameState.camera.x;
          originY = gameState.camera.y;
        } else {
          originX = canvas.width * 0.5;
          originY = canvas.height * 0.27;
        }

        isoBegin(ctx, originX, originY, baseScale, canvas.width, canvas.height);
        scene.render(ctx, originX, originY, baseScale, animTime);
        drawSparks(ctx);
        if (walk.mark) {
          const mp = isoProject(walk.mark.gx, walk.mark.gy, 0.03, originX, originY, baseScale);
          ctx.save();
          ctx.strokeStyle = `rgba(255, 255, 85, ${Math.min(1, walk.mark.t * 2).toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(mp.x, mp.y, (14 + (0.7 - walk.mark.t) * 14) * baseScale, (7 + (0.7 - walk.mark.t) * 7) * baseScale, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        isoFlush(ctx);
        drawObjective(ctx, animTime);
        isoDrawLabels(ctx);
      }

      requestAnimationFrame(mainGameLoop);
    }

    
// ==================== ILUSTRACIÓN ÉPICA EN ESCORZO DEL FUET SAGRADO ====================
    let epicFuetAnimId = null;
    let epicFuetOnContinue = null;

    function showChapterCompleteCard() {
      const overlay = document.getElementById('transition-overlay');
      const loadingPhase = document.getElementById('loading-phase');
      const completeCard = document.getElementById('chapter2-complete-card');
      document.getElementById('summary-player-name').textContent = gameState.playerName;
      const saved = VillaChorizoStorage.load();
      document.getElementById('localstorage-preview').textContent = JSON.stringify(saved || gameState.missionFlags, null, 2);
      loadingPhase.style.display = 'none';
      completeCard.classList.add('active');
      overlay.classList.add('active');
      gameState.phase = 'transition';
    }

    function showEpicFuetCutscene({ title, subtitle, onContinue }) {
      const overlay = document.getElementById('epic-fuet-overlay');
      const canvas = document.getElementById('epic-fuet-canvas');
      document.getElementById('epic-fuet-title').textContent = title || '¡FUET SAGRADO CONSEGUIDO!';
      document.getElementById('epic-fuet-sub').textContent = subtitle || '¡DA-DA-DA-DAAA!';
      epicFuetOnContinue = onContinue || null;
      overlay.classList.add('active');

      let t = 0;
      function drawEpicFrame() {
        if (!overlay.classList.contains('active')) return;
        t += 0.03;
        if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const cx = w * 0.5;
        const cy = h * 0.56;
        const s = Math.min(w, h) / 620;

        const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.72);
        bg.addColorStop(0, '#fef08a');
        bg.addColorStop(0.26, '#f59e0b');
        bg.addColorStop(0.58, '#8f0e47');
        bg.addColorStop(1, '#2b091b');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.3);
        for (let i = 0; i < 16; i++) {
          ctx.rotate((Math.PI * 2) / 16);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.20)' : 'rgba(254, 240, 138, 0.12)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-42, -Math.max(w, h));
          ctx.lineTo(42, -Math.max(w, h));
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        [115, 165, 220, 275].forEach((baseR, idx) => {
          const r = (baseR + Math.sin(t * 3 + idx * 0.9) * 10) * s;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = idx % 2 === 0 ? 'rgba(254, 240, 138, 0.55)' : 'rgba(255, 148, 195, 0.40)';
          ctx.lineWidth = (idx === 0 ? 6 : 3.5) * s;
          ctx.stroke();
        });

        function drawStar(sx, sy, size, color) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.fillStyle = color;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const rad = i % 2 === 0 ? size : size * 0.26;
            const ang = (i * Math.PI) / 4;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        for (let i = 0; i < 14; i++) {
          const ang = t * 0.45 + (i * Math.PI * 2) / 14;
          const dist = (135 + (i % 3) * 55) * s;
          const sx = cx + Math.cos(ang) * dist;
          const sy = cy + Math.sin(ang) * dist;
          const size = (10 + (i % 3) * 6) * s * (0.7 + 0.3 * Math.sin(t * 6 + i));
          drawStar(sx, sy, size, i % 2 === 0 ? '#ffffff' : '#fef08a');
        }

        const charScale = Math.max(2.2, Math.min(3.5, Math.min(w, h) / 210));
        drawIsoCharacter(ctx, {
          gx: 0,
          gy: 0,
          gz: Math.sin(t * 4) * 0.06,
          originX: cx,
          originY: cy + 128 * s,
          scale: charScale,
          skinId: gameState.skinId,
          faceId: gameState.faceId,
          hairColorId: gameState.hairColorId,
          hairStyleId: gameState.hairStyleId,
          headId: gameState.headId,
          angle: Math.PI * 0.25 + Math.sin(t * 1.4) * 0.22,
          walkCycle: t * 3,
          showShadow: true,
          strokeColor: '#4a1230'
        });

        drawIsoItem(ctx, 'fuet', 0, 0, 2.05 + Math.sin(t * 5) * 0.09, cx, cy + 128 * s, charScale * 0.85, 0, '#4a1230');

        epicFuetAnimId = requestAnimationFrame(drawEpicFrame);
      }

      cancelAnimationFrame(epicFuetAnimId);
      drawEpicFrame();
    }

    document.getElementById('btn-epic-fuet-continue').addEventListener('click', () => {
      sfx.click();
      cancelAnimationFrame(epicFuetAnimId);
      document.getElementById('epic-fuet-overlay').classList.remove('active');
      const cb = epicFuetOnContinue;
      epicFuetOnContinue = null;
      if (typeof cb === 'function') cb();
    });

    
// ==================== LÓGICA DE LOS 3 MINIJUEGOS DEL PATIO ====================
    // 1. Piedra, Papel, Tijera, Moco
    let rpsPlayerScore = 0;
    let rpsCpuScore = 0;
    function openRpsMinigame() {
      rpsPlayerScore = 0;
      rpsCpuScore = 0;
      document.getElementById('rps-score').textContent = 'TÚ: 0 — NIÑO DEL ARENERO: 0';
      document.getElementById('rps-status').textContent = '¡Elige tu arma de recreo! (Gana 2 rondas)';
      document.getElementById('modal-rps').classList.add('active');
    }
    document.getElementById('btn-close-rps').addEventListener('click', () => {
      document.getElementById('modal-rps').classList.remove('active');
    });
    document.querySelectorAll('.rps-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const choices = ['piedra', 'papel', 'tijera', 'moco'];
        const p = btn.dataset.rps;
        const c = choices[Math.floor(Math.random() * choices.length)];
        const wins = {
          piedra: ['tijera'],
          papel:  ['piedra', 'moco'],
          tijera: ['papel'],
          moco:   ['piedra', 'tijera']
        };
        let msg = `Tú: ${p.toUpperCase()} vs Él: ${c.toUpperCase()}. `;
        if (p === c) {
          sfx.click();
          msg += '¡EMPATE!';
        } else if (wins[p].includes(c)) {
          rpsPlayerScore++;
          sfx.pickup();
          msg += '¡Punto para ti!';
        } else {
          rpsCpuScore++;
          sfx.locked();
          msg += '¡Te ganó el cometierras!';
        }
        document.getElementById('rps-score').textContent = `TÚ: ${rpsPlayerScore} — NIÑO DEL ARENERO: ${rpsCpuScore}`;
        document.getElementById('rps-status').textContent = msg;
        if (rpsPlayerScore >= 2) {
          setTimeout(() => {
            document.getElementById('modal-rps').classList.remove('active');
            const yard = SceneDefinitions.patio_infantil;
            yard.rpsWon = true;
            sfx.fanfare();
            showDialogue('Niño del Arenero', '¡Me has ganado al Piedra, Papel, Tijera, Moco! La verdad es que NO tengo ningún fuet... ¡pero pregúntale a la niña artista junto a los columpios!');
          }, 600);
        }
      });
    });

    // 2. Dibujar Gato-Zorro por puntos con tiempo límite
    const FOX_CAT_POINTS = [
      { x: 95,  y: 95 },  // 1 Oreja izq
      { x: 118, y: 125 }, // 2 Cabeza izq
      { x: 165, y: 125 }, // 3 Cabeza dcha
      { x: 185, y: 92 },  // 4 Oreja dcha
      { x: 175, y: 168 }, // 5 Pata delantera
      { x: 245, y: 170 }, // 6 Lomo
      { x: 315, y: 115 }, // 7 Cola de zorro punta
      { x: 280, y: 195 }, // 8 Pata trasera
      { x: 130, y: 215 }, // 9 Pata delantera izq
      { x: 95,  y: 95 }   // 10 Cierra en oreja izq
    ];
    let drawNextIdx = 0;
    let drawTimerInt = null;
    let drawTimeLeft = 20;

    function renderDrawCanvas() {
      const cv = document.getElementById('draw-canvas');
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);

      // Guía tenue
      ctx.strokeStyle = '#cbd5e1';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      FOX_CAT_POINTS.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
      ctx.setLineDash([]);

      // Líneas hechas por el jugador
      if (drawNextIdx > 0) {
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let i = 0; i < drawNextIdx; i++) {
          const pt = FOX_CAT_POINTS[i];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }

      // Puntos numerados
      FOX_CAT_POINTS.slice(0, 9).forEach((pt, i) => {
        const isCurrent = (i === drawNextIdx);
        const isDone = (i < drawNextIdx);
        ctx.fillStyle = isCurrent ? '#e11d74' : (isDone ? '#16a34a' : '#f59e0b');
        ctx.beginPath(); ctx.arc(pt.x, pt.y, isCurrent ? 14 : 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#422006'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), pt.x, pt.y);
      });
    }

    function openDrawMinigame() {
      drawNextIdx = 0;
      drawTimeLeft = 20;
      document.getElementById('draw-timer').textContent = `⏱ ${drawTimeLeft}s`;
      document.getElementById('draw-progress').textContent = 'Puntos: 0/10';
      document.getElementById('draw-feedback').textContent = 'Pulsa los puntos en orden (1 → 10)';
      document.getElementById('modal-draw').classList.add('active');
      renderDrawCanvas();
      clearInterval(drawTimerInt);
      drawTimerInt = setInterval(() => {
        drawTimeLeft--;
        document.getElementById('draw-timer').textContent = `⏱ ${drawTimeLeft}s`;
        if (drawTimeLeft <= 0) {
          clearInterval(drawTimerInt);
          drawNextIdx = 0;
          drawTimeLeft = 20;
          sfx.locked();
          document.getElementById('draw-feedback').textContent = '¡Se acabó el tiempo! Vuelve a empezar.';
          renderDrawCanvas();
        }
      }, 1000);
    }

    document.getElementById('draw-canvas').addEventListener('pointerdown', (e) => {
      const rect = e.target.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (e.target.width / rect.width);
      const y = (e.clientY - rect.top) * (e.target.height / rect.height);
      const target = FOX_CAT_POINTS[drawNextIdx];
      if (Math.hypot(x - target.x, y - target.y) < 28) {
        drawNextIdx++;
        sfx.pickup();
        document.getElementById('draw-progress').textContent = `Puntos: ${drawNextIdx}/10`;
        renderDrawCanvas();
        if (drawNextIdx >= FOX_CAT_POINTS.length) {
          clearInterval(drawTimerInt);
          document.getElementById('draw-feedback').textContent = '¡MIAU-GUAU! ¡Obra maestra!';
          setTimeout(() => {
            document.getElementById('modal-draw').classList.remove('active');
            SceneDefinitions.patio_infantil.drawWon = true;
            sfx.fanfare();
            showDialogue('Niña Artista', '¡Es el gato-zorro que maúlla más bonito que he visto! Pero yo NO tengo el fuet... ¡Ve al sabio del árbol gigante de la derecha!');
          }, 700);
        }
      }
    });

    document.getElementById('btn-reset-draw').addEventListener('click', openDrawMinigame);
    document.getElementById('btn-close-draw').addEventListener('click', () => {
      clearInterval(drawTimerInt);
      document.getElementById('modal-draw').classList.remove('active');
    });

    // 3. Detectar errores gramaticales de texto absurdo
    const GRAMMAR_WORDS = [
      { t: 'Ayer', err: false },
      { t: 'bino', err: true },
      { t: 'un', err: false },
      { t: 'chorizo', err: false },
      { t: 'bolador', err: true },
      { t: 'con', err: false },
      { t: 'un', err: false },
      { t: 'sombredo', err: true },
      { t: 'de', err: false },
      { t: 'gelatina', err: false },
      { t: 'que', err: false },
      { t: 'avia', err: true },
      { t: 'comprado', err: false },
      { t: 'en', err: false },
      { t: 'la', err: false },
      { t: 'futería', err: true },
      { t: 'de', err: false },
      { t: 'Villa', err: false },
      { t: 'Chorizo.', err: false }
    ];
    let grammarFound = 0;

    function openGrammarMinigame() {
      grammarFound = 0;
      const cont = document.getElementById('grammar-container');
      cont.innerHTML = '';
      document.getElementById('grammar-progress').textContent = 'Errores encontrados: 0 / 5';
      document.getElementById('grammar-feedback').textContent = '';

      GRAMMAR_WORDS.forEach(w => {
        const span = document.createElement('span');
        span.className = 'grammar-word';
        span.textContent = w.t;
        span.addEventListener('click', () => {
          if (span.classList.contains('found-error')) return;
          if (w.err) {
            span.classList.add('found-error');
            grammarFound++;
            sfx.pickup();
            document.getElementById('grammar-progress').textContent = `Errores encontrados: ${grammarFound} / 5`;
            document.getElementById('grammar-feedback').textContent = '¡Bien visto! ¡Vaya patada al diccionario!';
            if (grammarFound >= 5) {
              setTimeout(() => {
                document.getElementById('modal-grammar').classList.remove('active');
                const yard = SceneDefinitions.patio_infantil;
                yard.grammarWon = true;
                yard.fuetClaimed = true;
                yard.zeldaPoseTimer = 4.2;
                gameState.missionFlags.fuetsEncontrados = 1;
                if (!gameState.inventory.some(i => i.id === 'fuet')) {
                  gameState.inventory.push({ id: 'fuet', name: '1er Fuet Sagrado' });
                }
                sfx.zeldaFanfare();
                updateQuestAndHotbarUI();
                showDialogue(
                  'Sabio del Árbol',
                  '¡OH, MAGNÍFICO! ¡Has encontrado las 5 faltas de ortografía! Aquí tienes el 1er FUET SAGRADO... ¡DA-DA-DA-DAAA!'
                );
                setTimeout(() => {
                  showEpicFuetCutscene({
                    title: '¡1ER FUET SAGRADO CONSEGUIDO!',
                    subtitle: '¡El poder del embutido milenario fluye por tus venas!',
                    onContinue: () => {
                      SceneManager.transitionTo('servicio_ninos', {
                        heading: 'Entrando al Servicio de Niños...',
                        subtext: 'Escena 7: El reino del papel higiénico mojado'
                      });
                    }
                  });
                }, 800);
              }, 600);
            }
          } else {
            span.classList.add('wrong-word');
            sfx.locked();
            document.getElementById('grammar-feedback').textContent = '¡Esa palabra está bien escrita!';
            setTimeout(() => span.classList.remove('wrong-word'), 450);
          }
        });
        cont.appendChild(span);
        cont.appendChild(document.createTextNode(' '));
      });
      document.getElementById('modal-grammar').classList.add('active');
    }

    document.getElementById('btn-close-grammar').addEventListener('click', () => {
      document.getElementById('modal-grammar').classList.remove('active');
    });

  
// ==================== 13. INICIALIZACIÓN DE BOTONES Y FLUJO (7 ESCENAS) ====================
    function createEmptyMissionFlags() {
      return {
        dormitorioCompletado: false,
        angustiasAsustada: false,
        tobyDistraido: false,
        pepitoHablado: false,
        aulaAbsurdaCompletada: false,
        colegioAlcanzado: false,
        pizarraBorrada: false,
        taquillaAbierta: false,
        recreoAlcanzado: false,
        puertaPatioAbierta: false,
        campanaTocada: false,
        misionFuetsAceptada: false,
        fuetsEncontrados: 0
      };
    }

    function hydrateStaticPixelIcons() {
      document.querySelectorAll('[data-px-icon]').forEach(el => {
        const iconName = el.getAttribute('data-px-icon');
        const sizeCls = el.getAttribute('data-px-size') || '';
        el.innerHTML = buildPixelIcon(iconName, sizeCls);
      });
    }

    function initAppEvents() {
      const startScreen = document.getElementById('start-screen');
      const gameScreen = document.getElementById('game-screen');
      const modal = document.getElementById('customizer-lightbox');

      document.getElementById('btn-start-adventure').addEventListener('click', () => {
        sfx.click();
        gameState.currentScene = 'dormitorio';
        gameState.inventory = [];
        gameState.selectedSlot = 0;
        gameState.missionFlags = createEmptyMissionFlags();
        modal.classList.add('active');
      });

      document.getElementById('btn-continue-saved').addEventListener('click', () => {
        sfx.click();
        const saved = VillaChorizoStorage.load();
        if (saved) {
          applySavedDataToGameState(saved);
          document.getElementById('player-name-input').value = gameState.playerName;
          document.getElementById('preview-name-label').textContent = gameState.playerName;
          updateCustomizerSelections();
          startScreen.style.display = 'none';
          modal.classList.remove('active');
          gameScreen.classList.add('active');
          const targetScene = SceneDefinitions[saved.escenaActual] ? saved.escenaActual : 'dormitorio';
          SceneManager.loadScene(targetScene);
        }
      });

      document.getElementById('btn-how-to-play').addEventListener('click', () => {
        sfx.click();
        showToast('Joystick (o WASD) para moverte · Hotbar 1-4 para elegir objeto · Botón derecho (o E) para actuar');
      });

      document.getElementById('btn-close-modal').addEventListener('click', () => {
        sfx.click();
        modal.classList.remove('active');
      });

      document.getElementById('btn-random-char').addEventListener('click', () => {
        sfx.pickup();
        const names = ['Jaimito', 'Lola', 'Bartolo', 'Pili', 'Mili', 'Carlitos', 'Paquito', 'Maruja'];
        const randName = names[Math.floor(Math.random() * names.length)];
        const randFace = FACE_STYLES[Math.floor(Math.random() * FACE_STYLES.length)];
        const randSkin = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
        const randHairCol = HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)];
        const randHairSty = HAIR_STYLES[Math.floor(Math.random() * HAIR_STYLES.length)];
        const randHead = CRAZY_HEADS[Math.floor(Math.random() * CRAZY_HEADS.length)];

        gameState.playerName = randName;
        gameState.faceId = randFace.id;
        gameState.skinId = randSkin.id;
        gameState.hairColorId = randHairCol.id;
        gameState.hairStyleId = randHairSty.id;
        gameState.headId = randHead.id;

        document.getElementById('player-name-input').value = randName;
        document.getElementById('preview-name-label').textContent = randName;
        updateCustomizerSelections();
      });

      document.getElementById('btn-play-game').addEventListener('click', () => {
        sfx.fanfare();
        const rawName = document.getElementById('player-name-input').value.trim();
        gameState.playerName = rawName.length > 0 ? rawName : 'Jaimito';

        VillaChorizoStorage.save({
          nombre: gameState.playerName,
          custom: {
            skin: gameState.skinId,
            head: gameState.headId,
            face: gameState.faceId,
            hairColor: gameState.hairColorId,
            hairLength: gameState.hairStyleId
          },
          inventario: gameState.inventory,
          estadoMisiones: gameState.missionFlags,
          escenaActual: gameState.currentScene || 'dormitorio'
        });
        refreshSavedMenuButton();

        modal.classList.remove('active');
        startScreen.style.display = 'none';
        gameScreen.classList.add('active');
        SceneManager.loadScene(gameState.currentScene || 'dormitorio');
      });

      // Menú desplegable de niveles (7 escenas)
      const levelsMenuBtn = document.getElementById('btn-levels-menu');
      const levelsDropdown = document.getElementById('levels-dropdown');
      const levelMenuContainer = document.getElementById('level-menu-container');

      function closeLevelsMenu() {
        if (levelsDropdown) levelsDropdown.classList.remove('open');
        if (levelsMenuBtn) levelsMenuBtn.setAttribute('aria-expanded', 'false');
      }

      if (levelsMenuBtn && levelsDropdown) {
        levelsMenuBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          sfx.click();
          const isOpen = levelsDropdown.classList.toggle('open');
          levelsMenuBtn.setAttribute('aria-expanded', String(isOpen));
        });

        document.addEventListener('click', (e) => {
          if (levelMenuContainer && !levelMenuContainer.contains(e.target)) {
            closeLevelsMenu();
          }
        });

        levelsDropdown.querySelectorAll('.dev-scene-btn').forEach(btn => {
          btn.addEventListener('click', () => closeLevelsMenu());
        });
      }

      const sceneButtons = [
        ['dev-btn-bedroom', 'dormitorio'],
        ['dev-btn-street', 'exterior_villa_chorizo'],
        ['dev-btn-classroom', 'aula_absurda'],
        ['dev-btn-school', 'colegio_villa_chorizo'],
        ['dev-btn-office', 'despacho_director'],
        ['dev-btn-yard', 'patio_infantil'],
        ['dev-btn-toilet', 'servicio_ninos']
      ];
      sceneButtons.forEach(([bid, sid]) => {
        const btn = document.getElementById(bid);
        if (btn) {
          btn.addEventListener('click', () => {
            sfx.click();
            SceneManager.loadScene(sid);
          });
        }
      });

      // El equilibrio táctil del pipí lo gestiona SceneDefinitions.servicio_ninos.bindBalanceTouchEvents()
      document.getElementById('btn-close-dialogue').addEventListener('click', () => {
        sfx.click();
        if (gameState.currentScene === 'servicio_ninos' && SceneDefinitions.servicio_ninos && SceneDefinitions.servicio_ninos.introStage !== 'done') {
          SceneDefinitions.servicio_ninos.advanceIntro();
          return;
        }
        document.getElementById('dialogue-box').classList.add('hidden');
      });

      document.getElementById('btn-repeat-dialogue').addEventListener('click', () => {
        sfx.click();
        document.getElementById('dialogue-box').classList.remove('hidden');
      });

      document.getElementById('btn-toggle-sound').addEventListener('click', (e) => {
        gameState.soundEnabled = !gameState.soundEnabled;
        e.currentTarget.innerHTML = buildPixelIcon(gameState.soundEnabled ? 'sound_on' : 'sound_off');
        if (gameState.soundEnabled) sfx.click();
      });

      document.getElementById('btn-back-menu').addEventListener('click', () => {
        sfx.click();
        modal.classList.add('active');
      });

      document.getElementById('btn-keep-exploring').addEventListener('click', () => {
        sfx.click();
        document.getElementById('transition-overlay').classList.remove('active');
        document.getElementById('chapter2-complete-card').classList.remove('active');
        gameState.phase = 'playing';
      });

      document.getElementById('btn-replay-full').addEventListener('click', () => {
        sfx.click();
        document.getElementById('transition-overlay').classList.remove('active');
        document.getElementById('chapter2-complete-card').classList.remove('active');
        gameState.inventory = [];
        gameState.selectedSlot = 0;
        gameState.missionFlags = createEmptyMissionFlags();
        SceneManager.loadScene('dormitorio');
      });

      document.getElementById('btn-restart-all').addEventListener('click', () => {
        sfx.click();
        document.getElementById('transition-overlay').classList.remove('active');
        document.getElementById('chapter2-complete-card').classList.remove('active');
        gameScreen.classList.remove('active');
        startScreen.style.display = 'flex';
        gameState.phase = 'menu';
        refreshSavedMenuButton();
      });
    }

    // Arranque
    hydrateStaticPixelIcons();
    initCustomizerUI();
    initControls();
    initAppEvents();
    requestAnimationFrame(renderMenuBgLoop);
    requestAnimationFrame(renderPreviewLoop);
    requestAnimationFrame(mainGameLoop);
