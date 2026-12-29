const a = require('assert'); const { horaDoLembrete: h } = require('./lembrete');
const t = s => Date.parse(s + ':00-03:00'); const R = { lembreteHoras: 6, lembreteVespera: { ate: '10:00', hora: '18:00' } };
const c = (d, hr, cfg, em, esp) => a.strictEqual(h(d, hr, cfg, t(em)), esp, `${d} ${hr} em ${em}`);
c('2027-01-02', '07:30', R, '2027-01-01T17:59', false); c('2027-01-02', '07:30', R, '2027-01-01T18:00', true); c('2027-01-02', '07:30', R, '2027-01-02T07:30', false);
c('2027-01-02', '10:00', R, '2027-01-01T18:00', true); c('2027-01-02', '10:01', R, '2027-01-01T18:00', false); c('2027-01-02', '10:30', R, '2027-01-02T07:00', true);
c('2026-12-30', '14:00', R, '2026-12-30T07:59', false); c('2026-12-30', '14:00', R, '2026-12-30T08:00', true);
/* sem lembreteVespera: igual a antes (Lyslie e Carol, 24 h) */
c('2026-12-30', '09:00', {}, '2026-12-29T08:59', false); c('2026-12-30', '09:00', {}, '2026-12-29T09:00', true); c('2026-12-30', '09:00', {}, '2026-12-30T09:00', false);
console.log('lembrete ok');
