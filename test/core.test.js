const test = require('node:test');
const assert = require('node:assert/strict');
const {
  UF_LIST,
  PROFESSIONALS,
  getInitials,
  pickAvatarColor,
  getCitiesForState,
  filterProfessionals,
  computeFrameCount,
  frameIndexForProgress,
  interpolateColor,
  overlayOpacity
} = require('../public/js/core.js');

test('UF_LIST has all 27 unique Brazilian states', () => {
  assert.equal(UF_LIST.length, 27);
  assert.equal(new Set(UF_LIST).size, 27);
});

test('PROFESSIONALS has 10 entries with all required fields', () => {
  assert.equal(PROFESSIONALS.length, 10);
  const requiredFields = ['nome', 'cidade', 'uf', 'genero', 'especialidade', 'registro', 'modalidade', 'email', 'telefone'];
  for (const p of PROFESSIONALS) {
    for (const field of requiredFields) {
      assert.ok(p[field], `${p.nome} is missing field "${field}"`);
    }
  }
});

test('getInitials returns first and last name initials, uppercase', () => {
  assert.equal(getInitials('Mariana Albuquerque'), 'MA');
  assert.equal(getInitials('Pedro Henrique Lima'), 'PL');
});

test('pickAvatarColor cycles through the palette', () => {
  assert.equal(pickAvatarColor(0), pickAvatarColor(8));
  assert.notEqual(pickAvatarColor(0), pickAvatarColor(1));
});

test('getCitiesForState returns sorted, deduped cities for a given UF', () => {
  assert.deepEqual(getCitiesForState('SP'), ['Campinas', 'São Paulo']);
});

test('getCitiesForState with empty string returns all cities sorted', () => {
  const todas = getCitiesForState('');
  const esperado = Array.from(new Set(PROFESSIONALS.map(p => p.cidade))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  assert.deepEqual(todas, esperado);
});

test('filterProfessionals with no filters returns the full list', () => {
  assert.equal(filterProfessionals(PROFESSIONALS, {}).length, 10);
});

test('filterProfessionals filters by uf', () => {
  const resultado = filterProfessionals(PROFESSIONALS, { uf: 'SP' });
  assert.equal(resultado.length, 2);
  assert.ok(resultado.every(p => p.uf === 'SP'));
});

test('filterProfessionals filters by genero', () => {
  const resultado = filterProfessionals(PROFESSIONALS, { genero: 'Não-binário' });
  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].nome, 'Júlia Fernandes');
});

test('filterProfessionals matches free text against nome, especialidade, cidade and uf', () => {
  assert.equal(filterProfessionals(PROFESSIONALS, { text: 'psiquiatra' }).length, 2);
  assert.equal(filterProfessionals(PROFESSIONALS, { text: 'curitiba' }).length, 1);
  assert.equal(filterProfessionals(PROFESSIONALS, { text: 'mariana' }).length, 1);
});

test('filterProfessionals combines filters with AND', () => {
  const resultado = filterProfessionals(PROFESSIONALS, { uf: 'SP', text: 'neuro' });
  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].nome, 'Ana Yumi Sato');
});

test('computeFrameCount samples at ~12fps and caps at 72 frames', () => {
  assert.equal(computeFrameCount(6), 72);
  assert.equal(computeFrameCount(4), 48);
});

test('computeFrameCount never returns less than 1', () => {
  assert.equal(computeFrameCount(0), 1);
});

test('frameIndexForProgress maps scroll progress to a frame index', () => {
  assert.equal(frameIndexForProgress(0, 72), 0);
  assert.equal(frameIndexForProgress(1, 72), 71);
  assert.equal(frameIndexForProgress(0.5, 72), 35);
});

test('interpolateColor blends from ciano to roxo', () => {
  assert.equal(interpolateColor('#6FCCDD', '#7D62AB', 0), 'rgb(111, 204, 221)');
  assert.equal(interpolateColor('#6FCCDD', '#7D62AB', 1), 'rgb(125, 98, 171)');
  assert.equal(interpolateColor('#6FCCDD', '#7D62AB', 0.5), 'rgb(118, 151, 196)');
});

test('overlayOpacity is 0 before the start of its range', () => {
  assert.equal(overlayOpacity(0.05, 0.10, 0.32), 0);
});

test('overlayOpacity fades in across the first 15% of the range', () => {
  const fade = (0.32 - 0.10) * 0.15;
  assert.equal(overlayOpacity(0.10, 0.10, 0.32), 0);
  assert.ok(Math.abs(overlayOpacity(0.10 + fade / 2, 0.10, 0.32) - 0.5) < 0.001);
  assert.equal(overlayOpacity(0.10 + fade, 0.10, 0.32), 1);
});

test('overlayOpacity stays at 1 in the middle and fades out to 0 at the end', () => {
  assert.equal(overlayOpacity(0.20, 0.10, 0.32), 1);
  assert.equal(overlayOpacity(0.32, 0.10, 0.32), 0);
});

test('overlayOpacity with hold stays at 1 after fading in, including at progress 1', () => {
  assert.equal(overlayOpacity(0.78, 0.78, 1.0, { hold: true }), 0);
  assert.equal(overlayOpacity(1, 0.78, 1.0, { hold: true }), 1);
});
