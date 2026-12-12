// Test regresji: wybór wariantu oferty → umowa, zyskowność, kolejność jak w PDF.
// Dane fikcyjne. Uruchom: node tests/wybrany-wariant.test.js
'use strict';
const assert = require('assert');
const { extractFunction } = require('./extract');

const FUNCS = ['crmQty', 'crmQtyText', 'crmFmtZl', 'variantNetTotal', 'hpVariantNetTotal', 'crmCustomVariantNet', 'crmOfferRange',
  'crmVariantKey', 'crmVariantScopeText', 'crmOfferVariantChoices', '_ctrImportFromOffer',
  'crmProfitFromOffer', 'prApplyPick', 'crmLoadAcceptances', 'crmActiveAcceptance', 'crmChooseAcceptedVariants',
  'crmAcceptanceTotals', 'crmAcceptedSales'];

function makeEnv() {
  const prelude = `
    var state = { vatRate: 8 };
    var DB = { split: [], multi_zew: [], multi_wew: [] };
    function getProductFromPool() { return null; }
    function getExtraTotalNet(e) { return Number(e && e.priceNet) || 0; }
    function roundUp(v) { return Math.round(v * 100) / 100; }
    function crmRound2(v) { return Math.round(v * 100) / 100; }
    const CRM_KIND_LABEL = { ac: 'klimatyzacja', split: 'klimatyzacja', multi: 'klimatyzacja', hp: 'pompa ciepła', hrv: 'rekuperacja' };
    var offersDb = [], _ctrEditing = null, _prEdit = null, toasts = [], confirms = [], pickLog = [];
    var confirmAnswer = true, pickRule = null, profitRows = [], accRows = [];
    let crmAcceptancesDb = null;
    function showToast(m) { toasts.push(m); }
    async function crmConfirm(m) { confirms.push(m); return confirmAnswer; }
    async function crmPickOfferVariant(list, title) { pickLog.push(list.map(c => c.label)); return pickRule ? pickRule(list) : null; }
    function _ctrRecalcTotals() {
      const net = (_ctrEditing.data.items || []).reduce((s, it) => s + (parseFloat(it.priceNet) || 0) * (parseFloat(it.qty) || 1), 0);
      _ctrEditing.total_net = Math.round(net * 100) / 100;
      _ctrEditing.total_gross = Math.round(net * (1 + (_ctrEditing.vat_rate || 23) / 100) * 100) / 100;
    }
    async function loadProductsFromSupabase() {} async function loadBrandMarginsFromSupabase() {}
    async function sbFetch(path) { return String(path).includes('offer_acceptances') ? accRows : profitRows; }
    function prEquipment() { return []; }
    function prSetEquipment() {} function prRenderEditor() {}
  `;
  const api = `return {
    set: (k, v) => { switch (k) { case 'offers': offersDb = v; break; case 'ctr': _ctrEditing = v; break; case 'pr': _prEdit = v; break;
      case 'pick': pickRule = v; break; case 'confirm': confirmAnswer = v; break; case 'rows': profitRows = v; break; case 'acc': accRows = v; crmAcceptancesDb = null; break; } },
    get ctr() { return _ctrEditing; }, get pr() { return _prEdit; }, toasts, confirms, pickLog,
    ${FUNCS.join(', ')} };`;
  return new Function(prelude + FUNCS.map(extractFunction).join('\n\n') + '\n' + api)();
}

const kit = (wzId, name, net, extra) => Object.assign({
  wzId, name, type: 'custom_kit', description: '', groups: [{ id: 'g1', name: 'System 1', kind: 'ac' }],
  customItems: [{ name: 'Klimatyzator testowy', qty: 1, unit: 'szt', priceNet: net - 1000, discount: 0, installPrice: 0 }],
  priceNet: net - 1000, installPrice: 1000, includeInstall: true, excludeInstall: false, variantDiscount: 0
}, extra || {});
const offerWith = variants => ({ id: 'OFF-T', offer_no: '4C-2026-9999', version_number: 1, client_id: 'K-T', status: 'accepted',
  offer_data: { state: { scope: 'custom', vatRate: 8, offerType: 'variants', extras: [{ priceNet: 500 }], variants } } });
const cheaper = list => list.reduce((a, b) => (b.net < a.net ? b : a));

let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('OK  ' + name); };

(async () => {
  await test('variantNetTotal liczy custom_kit tak jak PDF (nie 0)', () => {
    const e = makeEnv();
    assert.strictEqual(e.variantNetTotal(kit('a', 'A', 10000)), 10000);
  });

  await test('numeracja jak w PDF: Wariant 1 = najdroższy', () => {
    const e = makeEnv();
    const ch = e.crmOfferVariantChoices({ scope: 'custom', variants: [kit('a', 'Tańszy', 10000, { id: 1 }), kit('b', 'Droższy', 14000, { id: 2 })] });
    assert.deepStrictEqual(ch.map(c => [c.pdfNo, c.v.name, c.net]), [[1, 'Droższy', 14000], [2, 'Tańszy', 10000]]);
    assert.ok(ch[0].label.startsWith('Wariant 1'));
  });

  await test('klucz wariantu nie zależy od kolejności opcji', () => {
    const e = makeEnv();
    const A = kit('wz_A', 'A', 10000), B = kit('wz_B', 'B', 14000);
    const k1 = e.crmOfferVariantChoices({ variants: [A, B] }).find(c => c.v.name === 'A').key;
    const k2 = e.crmOfferVariantChoices({ variants: [B, A] }).find(c => c.v.name === 'A').key;
    assert.strictEqual(k1, k2);
  });

  await test('umowa: tylko tańszy wariant, 10 000 zł netto, VAT z oferty, bez prac wspólnych (PDF ich nie sumuje)', async () => {
    const e = makeEnv();
    e.set('offers', [offerWith([kit('a', 'Tańszy', 10000), kit('b', 'Droższy', 14000)])]);
    e.set('ctr', { vat_rate: 23, data: { items: [] } }); e.set('pick', cheaper);
    await e._ctrImportFromOffer('OFF-T');
    const items = e.ctr.data.items;
    assert.strictEqual(items.length, 1);
    assert.strictEqual(items[0].priceNet, 10000);
    assert.ok(/klimatyzacja/.test(items[0].name) && /Wariant 2/.test(items[0].name), items[0].name);
    assert.strictEqual(e.ctr.vat_rate, 8);
    assert.strictEqual(e.ctr.total_net, 10000);
    assert.strictEqual(e.ctr.total_gross, 10800);
    assert.strictEqual(e.ctr.offer_id, 'OFF-T');
    assert.strictEqual(e.ctr.data.offerSource.variants[0].net, 10000);
  });

  await test('ponowny import nie dubluje pozycji i zachowuje pozycje dodane ręcznie', async () => {
    const e = makeEnv();
    e.set('offers', [offerWith([kit('a', 'Tańszy', 10000), kit('b', 'Droższy', 14000)])]);
    e.set('ctr', { vat_rate: 8, data: { items: [{ name: 'Pozycja ręczna', unit: 'szt.', qty: 1, priceNet: 200 }] } }); e.set('pick', cheaper);
    await e._ctrImportFromOffer('OFF-T');
    await e._ctrImportFromOffer('OFF-T');
    const items = e.ctr.data.items;
    assert.strictEqual(items.length, 2);
    assert.deepStrictEqual(items.map(i => i.priceNet), [200, 10000]);
    assert.strictEqual(e.confirms.length, 0);
  });

  await test('ręcznie zmieniona pozycja z oferty: pytanie, a po odmowie brak zmian', async () => {
    const e = makeEnv();
    e.set('offers', [offerWith([kit('a', 'Tańszy', 10000), kit('b', 'Droższy', 14000)])]);
    e.set('ctr', { vat_rate: 8, data: { items: [] } }); e.set('pick', cheaper);
    await e._ctrImportFromOffer('OFF-T');
    e.ctr.data.items[0].priceNet = '9500';
    e.set('confirm', false);
    await e._ctrImportFromOffer('OFF-T');
    assert.strictEqual(e.confirms.length, 1);
    assert.strictEqual(e.ctr.data.items.length, 1);
    assert.strictEqual(e.ctr.data.items[0].priceNet, '9500');
  });

  await test('anulowanie wyboru wariantu nie zmienia umowy', async () => {
    const e = makeEnv();
    e.set('offers', [offerWith([kit('a', 'Tańszy', 10000), kit('b', 'Droższy', 14000)])]);
    e.set('ctr', { vat_rate: 23, data: { items: [] } }); e.set('pick', () => null);
    await e._ctrImportFromOffer('OFF-T');
    assert.strictEqual(e.ctr.data.items.length, 0);
    assert.strictEqual(e.ctr.vat_rate, 23);
  });

  await test('zyskowność oferty dowolnej: lista wariantów zamiast maksimum; wybór tańszego = 10 000 zł', async () => {
    const e = makeEnv();
    const o = offerWith([kit('a', 'Tańszy', 10000), kit('b', 'Droższy', 14000)]); o.scope = 'custom';
    e.set('rows', [o]); e.set('pr', { offer_id: 'OFF-T', costs: [] });
    await e.crmProfitFromOffer();
    const pick = e.pr._pick;
    assert.ok(pick, 'brak listy wyboru');
    assert.strictEqual(pick.items.length, 2);
    assert.strictEqual(pick.extras, 0);
    pick.items.find(x => x.net === 10000).on = true;
    e.prApplyPick();
    assert.strictEqual(e.pr.revenue_net, 10000);
  });

  await test('zapisany wybór: umowa bez pytania, tańszy wariant 10 000 zł', async () => {
    const e = makeEnv();
    const o = offerWith([kit('wz_a', 'Tańszy', 10000), kit('wz_b', 'Droższy', 14000)]);
    e.set('offers', [o]); e.set('ctr', { vat_rate: 23, data: { items: [] } });
    e.set('pick', () => { throw new Error('nie powinno pytać'); });
    e.set('acc', [{ id: 'A1', offer_id: 'OFF-T', variants: [{ group: 'ac', key: 'ac:wz:wz_a' }], total_net: 10000 }]);
    await e._ctrImportFromOffer('OFF-T');
    assert.strictEqual(e.pickLog.length, 0);
    assert.deepStrictEqual(e.ctr.data.items.map(i => i.priceNet), [10000]);
  });

  await test('zapisany wybór: zyskowność bierze 10 000 zł bez listy wyboru', async () => {
    const e = makeEnv();
    const o = offerWith([kit('wz_a', 'Tańszy', 10000), kit('wz_b', 'Droższy', 14000)]); o.scope = 'custom';
    e.set('rows', [o]); e.set('pr', { offer_id: 'OFF-T', costs: [] });
    e.set('acc', [{ id: 'A1', offer_id: 'OFF-T', variants: [{ group: 'ac', key: 'ac:wz:wz_a' }], total_net: 10000 }]);
    await e.crmProfitFromOffer();
    assert.strictEqual(e.pr._pick, null);
    assert.strictEqual(e.pr.revenue_net, 10000);
  });

  await test('kwoty akceptacji: 10 000 netto, VAT 8% = 10 800 brutto; sprzedaż miesiąca liczona raz', async () => {
    const e = makeEnv();
    const o = offerWith([kit('wz_a', 'Tańszy', 10000), kit('wz_b', 'Droższy', 14000)]);
    const ch = e.crmOfferVariantChoices(o.offer_data.state).filter(c => c.v.wzId === 'wz_a');
    assert.deepStrictEqual(e.crmAcceptanceTotals(o, ch), { net: 10000, vat: 8, gross: 10800 });
    const now = new Date(), ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    e.set('acc', [{ offer_id: 'X', total_gross: 10800, decided_on: ym + '-05' }, { offer_id: 'Y', total_gross: 54000, decided_on: ym + '-06' }, { offer_id: 'Z', total_gross: 1, decided_on: '2020-01-01' }]);
    await e.crmLoadAcceptances(true);
    assert.deepStrictEqual(e.crmAcceptedSales(now), { count: 2, gross: 64800 });
  });

  await test('ilości ułamkowe: 2,5 m × 100 zł = 250 zł (Audyt 07), format kwot', () => {
    const e = makeEnv();
    const v = kit('a', 'A', 1000, { customItems: [{ name: 'Metr instalacji', qty: '2,5', priceNet: 100, discount: 0 }], installPrice: 0 });
    assert.strictEqual(e.crmCustomVariantNet(v), 250);
    assert.strictEqual(e.crmQtyText('2.5'), '2,5');
    assert.strictEqual(e.crmQty(''), 1);
    assert.strictEqual(e.crmFmtZl(9600, 0), '9 600 zł');
    assert.strictEqual(e.crmFmtZl(12283.49), '12 283,49 zł');
  });

  await test('nowe oferty: numeracja wariantów jak w kreatorze (variantOrder = manual)', () => {
    const e = makeEnv();
    const ch = e.crmOfferVariantChoices({ scope: 'custom', variantOrder: 'manual', variants: [kit('a', 'Tańszy', 10000), kit('b', 'Droższy', 14000)] });
    assert.deepStrictEqual(ch.map(c => [c.pdfNo, c.v.name]), [[1, 'Tańszy'], [2, 'Droższy']]);
  });

  console.log(`\n${passed} testów zaliczonych`);
})().catch(err => { console.error('BŁĄD:', err.message); process.exit(1); });
