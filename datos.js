/* Lee un Google Takeout de YouTube en el navegador y calcula los datos de la web.
   Nada sale del dispositivo: los archivos se leen aquí y se olvidan al cerrar.
   No depende del idioma de la cuenta: vídeo o búsqueda se sabe por el enlace,
   los anuncios por la sección de detalles y las fechas se leen en varios idiomas. */
(function (root) {
  const DAY = 86400000;

  // Prefijos de mes en es, en, ca, fr, pt, it, de, nl, sv/da, pl, tr y ru (sin tildes);
  // los más largos primero
  const MONTHS = [
    ['мар', 2], ['мая', 4], ['маи', 4], ['янв', 0], ['фев', 1], ['апр', 3], ['июн', 5],
    ['июл', 6], ['авг', 7], ['сен', 8], ['окт', 9], ['ноя', 10], ['дек', 11],
    ['sty', 0], ['lut', 1], ['kwi', 3], ['maj', 4], ['cze', 5], ['lip', 6], ['sie', 7],
    ['wrz', 8], ['paz', 9], ['lis', 10], ['gru', 11],
    ['oca', 0], ['sub', 1], ['nis', 3], ['haz', 5], ['tem', 6], ['agu', 7], ['eyl', 8],
    ['eki', 9], ['kas', 10], ['ara', 11],
    ['juin', 5], ['juil', 6], ['ene', 0], ['jan', 0], ['gen', 0], ['feb', 1], ['fev', 1],
    ['mar', 2], ['mrt', 2], ['abr', 3], ['apr', 3], ['avr', 3], ['may', 4], ['mai', 4],
    ['mag', 4], ['mei', 4], ['jun', 5], ['giu', 5], ['jul', 6], ['lug', 6], ['ago', 7],
    ['aug', 7], ['aou', 7], ['ag', 7], ['sep', 8], ['set', 8], ['oct', 9], ['out', 9],
    ['okt', 9], ['ott', 9], ['nov', 10], ['dic', 11], ['dec', 11], ['dez', 11], ['des', 11]
  ];

  // "22 oct 2026, 22:05:30 CEST", "Oct 22, 2026, 10:05:30 PM CEST", "22.10.2026, 22:05:30 MEZ",
  // "2026年10月22日 22:05:30 JST"… → fecha en hora local (la zona se ignora)
  function parseDate(raw) {
    const s = raw.replace(/[\u202f\u00a0]/g, ' ').trim();
    const tm = s.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\s?m\.?)?/i);
    const ym = s.match(/(^|\D)(\d{4})(\D|$)/);
    if (!tm || !ym) return null;
    let h = +tm[1];
    if (tm[4] && /p/i.test(tm[4]) && h < 12) h += 12;
    if (tm[4] && /a/i.test(tm[4]) && h === 12) h = 0;

    const part = s.slice(0, tm.index);
    const year = +ym[2];
    let mon = -1;
    let day = -1;
    let n = part.match(/(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/);
    if (n) {
      mon = +n[2] - 1;
      day = +n[3];
    } else if ((n = part.match(/(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*\d{4}/))) {
      // shortcut: con fecha numérica asume día primero (Europa); en/US con números no se distingue
      day = +n[1];
      mon = +n[2] - 1;
    } else {
      const words = part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/\p{L}+/gu) || [];
      for (const w of words) {
        const hit = MONTHS.find(([p]) => w.startsWith(p));
        if (hit) {
          mon = hit[1];
          break;
        }
      }
      const nums = (part.match(/\d+/g) || []).filter((x) => x.length <= 2);
      if (nums.length) day = +nums[0];
    }
    if (mon < 0 || mon > 11 || day < 1 || day > 31) return null;
    const d = new Date(year, mon, day, h, +tm[2], +(tm[3] || 0));
    return isNaN(d) ? null : d.getTime();
  }

  // Huella corta del enlace: guardar el texto retendría en memoria el archivo entero
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  const LINK = /href="https?:\/\/(?:www\.|m\.)?youtube\.com\/(watch\?v=[^"&]+|results\?search_query=[^"]*)"/;
  const WHEN = /<br>([^<>]*\d{1,2}:\d{2}[^<>]*)<br>\s*<\/div>/;

  // Takeout en HTML: una tarjeta "outer-cell" por actividad
  function readHtml(text, out) {
    let i = text.indexOf('outer-cell');
    while (i !== -1) {
      const j = text.indexOf('outer-cell', i + 10);
      const block = text.slice(i, j === -1 ? text.length : j);
      i = j;
      const m = block.match(LINK);
      if (!m) continue;
      const search = m[1].charCodeAt(0) === 114; // 'r' de results
      // Los anuncios traen una sección más en el pie (Productos, Detalles, Por qué…)
      const cap = block.indexOf('typography--caption');
      const bolds = cap === -1 ? 0 : (block.slice(cap).match(/<b>/g) || []).length;
      if (!search && bolds >= 3) {
        out.ads++;
        continue;
      }
      const w = block.match(WHEN);
      const t = w && parseDate(w[1]);
      if (t) out.events.push({ t, s: search, u: hash(m[1]) });
      else out.undated++;
    }
  }

  // Archivos grandes por trozos: en el móvil, leer 100 MB de golpe hace que el
  // navegador recargue la página. El decodificador en modo stream no rompe tildes.
  const CHUNK = 4 * 1024 * 1024;
  async function readHtmlChunked(file, out, onChunk) {
    const dec = new TextDecoder('utf-8');
    let carry = '';
    for (let a = 0; a < file.size; a += CHUNK) {
      const more = a + CHUNK < file.size;
      const text = carry + dec.decode(await file.slice(a, a + CHUNK).arrayBuffer(), { stream: more });
      // Se procesa hasta la última tarjeta completa; el resto pasa al siguiente trozo
      const cut = more ? text.lastIndexOf('outer-cell') : text.length;
      if (cut <= 0) {
        carry = text;
        continue;
      }
      readHtml(text.slice(0, cut), out);
      carry = text.slice(cut);
      if (onChunk) onChunk(Math.min(1, (a + CHUNK) / file.size));
      await new Promise((r) => setTimeout(r, 0));
    }
    if (carry) readHtml(carry, out);
  }

  // Takeout en JSON: lista de objetos con titleUrl, time y details (solo anuncios)
  function readJson(text, out) {
    let list;
    try {
      list = JSON.parse(text);
    } catch (e) {
      return;
    }
    if (!Array.isArray(list)) return;
    for (const o of list) {
      const m = o && typeof o.titleUrl === 'string' && o.titleUrl.match(/^https?:\/\/(?:www\.|m\.)?youtube\.com\/(watch\?v=[^&]+|results\?search_query=.*)$/);
      if (!m) continue;
      const search = m[1].charCodeAt(0) === 114;
      if (!search && Array.isArray(o.details) && o.details.length) {
        out.ads++;
        continue;
      }
      const t = Date.parse(o.time);
      if (!isNaN(t)) out.events.push({ t, s: search, u: hash(m[1]) });
    }
  }

  // canal.csv / channel.csv: UNA fila con el ID (UC…) y el título del canal.
  // suscripciones.csv tiene las mismas columnas pero muchas filas: se descarta.
  function readChannel(text) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
    if (lines.length !== 2) return null;
    const cells = (l) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"').trim());
    const head = cells(lines[0]);
    const row = cells(lines[1]);
    // suscripciones.csv (en cualquier idioma) lleva la URL del canal; canal.csv no
    if (head.some((h) => /url/i.test(h))) return null;
    if (!row.some((c) => /^UC[\w-]{20,}$/.test(c))) return null;
    const k = head.findIndex((h) => /t[ií]tulo|title|titel|titre|titolo/i.test(h));
    return k >= 0 && row[k] ? row[k] : null;
  }

  function stats(raw, name) {
    // Fuera duplicados entre archivos (las mismas tarjetas salen en los dos historiales)
    const seen = new Set();
    const ev = [];
    for (const e of raw.events) {
      const key = (e.s ? 's' : 'w') + e.t + e.u;
      if (seen.has(key)) continue;
      seen.add(key);
      ev.push(e);
    }
    ev.sort((a, b) => a.t - b.t);
    const plays = ev.filter((e) => !e.s);
    const searches = ev.filter((e) => e.s).map((e) => e.t);
    if (plays.length < 30) return null;

    const firstSearch = searches.length ? searches[0] : Infinity;
    const Y = new Map();
    const hours = new Array(24).fill(0);
    let si = 0;
    let prev = -Infinity;
    for (const p of plays) {
      const d = new Date(p.t);
      const y = d.getFullYear();
      if (!Y.has(y)) Y.set(y, { year: y, plays: 0, searches: 0, chosen: 0, measured: 0, days: new Map(), first: p.t, last: p.t });
      const a = Y.get(y);
      a.plays++;
      a.last = p.t;
      hours[d.getHours()]++;
      const dk = d.toDateString();
      a.days.set(dk, (a.days.get(dk) || 0) + 1);
      // Elegido = hubo búsqueda en los 2 min previos y ningún vídeo entre medias
      while (si < searches.length && searches[si] <= p.t) si++;
      const s = si ? searches[si - 1] : -Infinity;
      if (p.t >= firstSearch) {
        a.measured++;
        if (p.t - s <= 120000 && prev < s) a.chosen++;
      }
      prev = p.t;
    }
    for (const t of searches) {
      const y = new Date(t).getFullYear();
      if (Y.has(y)) Y.get(y).searches++;
    }

    // Un año con muy pocos días (p. ej. exportar el 3 de enero) no puede ser capítulo
    // ni veredicto; si solo hay años cortos, se aceptan
    const enough = [...Y.values()].filter((a) => a.plays >= 30);
    const long = enough.filter((a) => a.last - a.first >= 30 * DAY);
    let years = (long.length ? long : enough).sort((a, b) => a.year - b.year).slice(-7);
    if (!years.length) return null;
    const overall = years.reduce((t, a) => t + a.chosen, 0) / Math.max(1, years.reduce((t, a) => t + a.measured, 0));
    years = years.map((a) => {
      const span = Math.max(1, Math.round((a.last - a.first) / DAY) + 1);
      let rec = 0;
      for (const v of a.days.values()) rec = Math.max(rec, v);
      // Sin búsquedas medibles ese año, se usa la media de los años que sí las tienen
      const share = a.measured >= 30 ? a.chosen / a.measured : overall;
      return {
        year: a.year,
        plays: a.plays,
        searches: a.searches,
        vps: a.searches ? a.plays / a.searches : 0,
        algo: Math.max(1, Math.min(99, Math.round(100 - share * 100))),
        perDay: a.plays / span,
        record: rec,
        notChosen: Math.round(a.plays * (1 - share))
      };
    });
    const max = Math.max(...hours) || 1;
    const last = years[years.length - 1];
    return {
      name: name || 'tu canal',
      years,
      hours: hours.map((h) => Math.round((h / max) * 100) / 100),
      peakHour: hours.indexOf(Math.max(...hours)),
      totals: { events: plays.length + searches.length + raw.ads, plays: plays.length, searches: searches.length },
      noSearches: !searches.length,
      verdict: {
        year: last.year,
        algo: last.algo,
        vps: last.vps,
        notChosen: years.reduce((t, a) => t + a.notChosen, 0),
        range: years[0].year === last.year ? String(last.year) : `${years[0].year}—${String(last.year).slice(-2)}`
      }
    };
  }

  // files: lista de { name, text } o File. Devuelve el perfil o null si no hay historial
  // opts.jsonMax: tope para leer un JSON entero (en el móvil, más bajo)
  async function read(files, onProgress, opts = {}) {
    const jsonMax = opts.jsonMax || 400e6;
    let tooBig = false;
    const raw = { events: [], ads: 0, undated: 0 };
    let name = null;
    // El HTML se lee por trozos (cualquier tamaño); el JSON se lee entero, con tope
    const useful = [...files].filter((f) => {
      if (/\.(html?|csv)$/i.test(f.name)) return true;
      if (!/\.json$/i.test(f.name)) return false;
      if (f.size != null && f.size >= jsonMax) {
        tooBig = true;
        return false;
      }
      return true;
    });
    for (let k = 0; k < useful.length; k++) {
      const f = useful[k];
      const step = (x) => onProgress && onProgress((k + x) / useful.length, f.name);
      step(0);
      // Un Takeout de todos los productos trae HTML/JSON enormes que no son de YouTube:
      // se mira el principio y se saltan sin leerlos enteros
      if (!/\.csv$/i.test(f.name)) {
        const head = typeof f.slice === 'function' ? await f.slice(0, 262144).text() : String(f.text).slice(0, 262144);
        if (!head.includes('youtube.com')) continue;
      }
      if (/\.html?$/i.test(f.name) && typeof f.slice === 'function' && f.size > CHUNK) {
        await readHtmlChunked(f, raw, step);
        continue;
      }
      const text = typeof f.text === 'function' ? await f.text() : f.text;
      if (/\.csv$/i.test(f.name)) {
        // El archivo del canal manda sobre cualquier otro CSV de una sola fila
        const own = /^(canal|channel)\.csv$/i.test(f.name);
        const found = readChannel(text);
        if (found && (own || !name)) name = found;
      }
      else if (/\.json$/i.test(f.name)) readJson(text, raw);
      else readHtml(text, raw);
      // Deja respirar a la página entre archivo y archivo
      await new Promise((r) => setTimeout(r, 0));
    }
    const profile = stats(raw, name);
    // Hay historial pero no se han podido leer sus fechas (idioma no reconocido)
    if (!profile && raw.undated >= 30) return { error: 'dates' };
    // El historial está en un JSON demasiado grande para leerlo entero aquí
    if (!profile && tooBig) return { error: 'json-size' };
    return profile;
  }

  const api = { read, parseDate, readChannel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TakeoutReader = api;
})(typeof window !== 'undefined' ? window : globalThis);
