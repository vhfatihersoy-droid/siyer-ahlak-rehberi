// Server rendering checks only; these do not replace browser interaction or visual QA.
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { buildReadingCatalog } from '../src/data/readingCatalog.js';
import { resolvePlan } from '../src/data/dailyJourney.js';

let language = 'tr';
globalThis.window = { localStorage:{ getItem:key => key === 'siyer_lang' ? JSON.stringify(language) : null } };
const server = await createServer({ server:{ middlewareMode:true, hmr:false, ws:false, watch:null }, appType:'custom', logLevel:'error' });
try {
  const { PortalHome } = await server.ssrLoadModule('/src/components/PortalHome.jsx');
  const { PersonalLibrary, ReadingCollection } = await server.ssrLoadModule('/src/components/ReadingLibrary.jsx');
  const { LanguageProvider } = await server.ssrLoadModule('/src/services/i18n.jsx');
  const noop = () => {};
  for (language of ['tr','en']) {
    const catalog = buildReadingCatalog(language);
    const journey = { journal:{ '2026-11-27':{ goodActionDone:true, reflection:'A quiet moment <script>alert(1)</script>' } }, activePlanId:'kindness', storageAvailable:true, updateDay:noop, setActivePlanId:noop };
    const base = { catalog, onNavigate:noop, onResume:noop, favorites:[], completed:['gun-01'], notes:{}, onFavorite:noop, onComplete:noop, onVisit:noop, onSaveNote:noop, onOpenCard:noop, onSearch:noop, journey };
    const render = (component, props) => renderToStaticMarkup(React.createElement(LanguageProvider, null, React.createElement(component, props)));
    const home = render(PortalHome, { ...base, now:new Date(2026,10,27,12), lastVisited:{ item:'gun-01', title:'Resume' } });
    assert.match(home, language === 'tr' ? /Bugünün okumasına başla/ : /Start today’s reading/);
    assert.match(home, language === 'tr' ? /Bugün bu iyiliği yaptım/ : /I did this kindness today/);
    assert.equal((home.match(/class="journey-plan-option"/g) || []).length, 3);
    assert.equal((home.match(/class="journey-step-marker"/g) || []).length, 7);
    assert.doesNotMatch(home, /NaN|undefined|\[object Object\]/);
    const personal = render(PersonalLibrary, base);
    assert.match(personal, /A quiet moment &lt;script&gt;/);
    assert.doesNotMatch(personal, /<script>alert/);
    assert.match(personal, language === 'tr' ? /Günlük notların/ : /Your daily reflections/);
    const collection = catalog.find(c => c.id === 'sunnet');
    const reader = render(ReadingCollection, { ...base, plan:resolvePlan(catalog, journey.activePlanId, base.completed), collection, itemId:'gun-02' });
    assert.match(reader, language === 'tr' ? /Tamamla ve devam et/ : /Complete and continue/);
    const finished = render(ReadingCollection, { ...base, completed:collection.items.map(x => x.id), plan:resolvePlan(catalog,'kindness',collection.items.map(x => x.id)), collection, itemId:'gun-07' });
    assert.match(finished, language === 'tr' ? /Bu okumayı tamamladın/ : /You have completed this reading/);
    assert.doesNotMatch(finished, /class="reader-plan-next"/);
    console.log(`${language}: home, saved reflections, active reader and completed plan rendered successfully`);
  }
} finally { await server.close(); delete globalThis.window; }
