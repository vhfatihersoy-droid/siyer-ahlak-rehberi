import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePortalRoute, portalRouteHash, portalSections } from '../src/data/portalNavigation.js';
import { filterPortalSearch } from '../src/data/portalSearch.js';
import { propheticLettersData } from '../src/data/siyerData.js';
import { presentPropheticLetter } from '../src/data/contentPresentation.js';

test('every section and subsection round-trips through a shareable URL', () => {
  for (const section of portalSections) for (const view of section.views || ['']) {
    const route = { tab: section.id, view, mode: 'adult' };
    assert.deepEqual(parsePortalRoute(portalRouteHash(route)), route);
  }
  for (const mode of ['kids','discover']) {
    const route = { tab:'ana-sayfa', view:'', mode };
    assert.deepEqual(parsePortalRoute(portalRouteHash(route)),route);
  }
});
test('unknown links fall back to an existing page without rendering an empty view', () => {
  assert.equal(parsePortalRoute('#missing').tab, 'ana-sayfa');
  assert.equal(parsePortalRoute('#ahlak/invalid').view, 'tematik');
  assert.equal(parsePortalRoute('#rehber/dualar').view, 'dualar');
  assert.equal(portalRouteHash({tab:'missing'}),'#ana-sayfa');
});

test('search handles incomplete records and Turkish keyboard variants', () => {
  const items = [{title:undefined,group:'letters'}, {title:'Öğretmen ve İyilik'}, ...propheticLettersData.map(presentPropheticLetter)];
  assert.equal(filterPortalSearch(items,'ogretmen')[0].title,'Öğretmen ve İyilik');
  assert.ok(filterPortalSearch(items,'herakleios').length > 0);
  assert.doesNotThrow(()=>filterPortalSearch(items,'kalem'));
  for(const letter of propheticLettersData.map(presentPropheticLetter)) assert.ok(letter.title && letter.year && letter.diplomaticPrinciple);
});
