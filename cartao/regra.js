/* Regra do cartão fidelidade Essence Glam (30/12/2026). A mesma conta roda na agenda (navegador) e no robô (Node).
   Nada é gravado como "carimbo": tudo sai dos atendimentos concluídos. Reabriu ou cancelou, o carimbo some; não tem como duplicar.
   Só o uso do presente é gravado, no próprio horário: premioCartao = { cilios:true } e/ou { sobrancelhas:true }. */
(function (raiz) {
  const R = { META: 5, INICIO: '2026-12-30', BONUS_DE: '2026-12-30', BONUS_ATE: '2027-01-09', CILIOS: 'p-geovana', SOBRANCELHAS: 'p-lyslie' };
  const COLS = ['cilios', 'sobrancelhas'];
  const diaBR = iso => { const t = new Date(iso || NaN).getTime(); return isNaN(t) ? '' : new Date(t - 3 * 3600e3).toISOString().slice(0, 10); };
  /* sobrancelha: design, henna e brow. Buço, maquiagem, penteado, curso e o retorno gratuito do brow não carimbam */
  const nomeSobr = n => { n = String(n || ''); if (/retorno/i.test(n)) return ''; const m = n.match(/design com henna|design natural|brow lamination/i); if (m) return m[0]; return /design|henna|brow/i.test(n) ? n.replace(/\s*\([^)]*\)/g, '').trim() : ''; };
  const nomeCil = n => String(n || 'Cílios').replace(/\s*até \d+ dias/i, '').trim();
  /* em quais colunas esse horário carimba, e com qual serviço */
  function colunasDe(a, svc) {
    const o = {}; const ls = a.servicos && a.servicos.length ? a.servicos : [{ id: a.servicoId, nome: a.servicoNome }];
    for (const x of ls) {
      const s = (svc && svc(x.id)) || {}, nome = x.nome || s.nome || a.servicoNome || '', div = s.divisao && s.divisao.length ? s.divisao : (ls.length === 1 && a.divisao && a.divisao.length > 1 ? a.divisao : null);
      const profs = div ? div.map(d => d.profId) : [s.profId || a.profId];
      if (profs.includes(R.CILIOS) && !o.cilios) o.cilios = div ? 'Extensão de cílios' : nomeCil(nome);
      if (profs.includes(R.SOBRANCELHAS) && !o.sobrancelhas) { const n = nomeSobr(nome); if (n) o.sobrancelhas = n; }
    }
    return o;
  }
  const comBonus = a => { const c = diaBR(a.criadoEm); return c >= R.BONUS_DE && c <= R.BONUS_ATE && (a.adiantamentos || []).some(p => Number(p.valor) > 0 && String(p.data || c) <= R.BONUS_ATE); };
  /* o presente é o serviço que ela mais faz entre os 5; se empatar, aparecem os empatados */
  const presenteDe = ls => { const n = {}; ls.filter(x => !x.bonus).forEach(x => { n[x.servico] = (n[x.servico] || 0) + 1; }); const m = Math.max(0, ...Object.values(n)); return Object.keys(n).filter(k => n[k] === m); };
  function cartaoDe(ags, svc) {
    const ok = ags.filter(a => a.status === 'concluido' && a.data >= R.INICIO).sort((a, b) => (a.data + a.hora + a.id).localeCompare(b.data + b.hora + b.id)), out = {};
    for (const col of COLS) {
      const ls = []; let usados = 0, dobrou = false;
      for (const a of ok) {
        if (a.premioCartao && a.premioCartao[col]) { usados++; continue; }
        const servico = colunasDe(a, svc)[col]; if (!servico) continue;
        ls.push({ data: a.data, servico, agId: a.id });
        if (!dobrou && comBonus(a)) { dobrou = true; ls.push({ data: a.data, servico, agId: a.id, bonus: true }); }
      }
      const total = ls.length, atuais = ls.slice(usados * R.META), completo = atuais.length >= R.META;
      out[col] = { carimbos: atuais, n: Math.min(R.META, atuais.length), falta: Math.max(0, R.META - atuais.length), completo, presente: completo ? presenteDe(atuais.slice(0, R.META)) : [], usados, total };
    }
    return out;
  }
  /* o que o PDF precisa */
  const paraPdf = (c, nome, hoje) => ({ nome, hoje, cilios: c.cilios.carimbos.slice(0, R.META), sobrancelhas: c.sobrancelhas.carimbos.slice(0, R.META), premio: { cilios: c.cilios.presente.join(' ou '), sobrancelhas: c.sobrancelhas.presente.join(' ou ') } });
  /* frase que vai junto, só sobre o que mudou neste atendimento */
  function frase(c, a, svc) {
    const NOME = { cilios: 'cílios', sobrancelhas: 'sobrancelhas' }, cols = colunasDe(a, svc), usou = COLS.filter(k => a.premioCartao && a.premioCartao[k]), mudou = COLS.filter(k => cols[k] && !usou.includes(k)), f = [];
    const dobro = mudou.some(k => c[k].carimbos.some(x => x.agId === a.id && x.bonus));
    if (usou.length) f.push('Seu presente foi usado e um cartão novo já começou.');
    if (mudou.length) f.push(dobro ? 'O carimbo desse atendimento veio em dobro.' : 'Já está com o carimbo desse atendimento.');
    for (const k of mudou) f.push(c[k].completo ? `Você completou os 5 de ${NOME[k]} e o próximo é presente!` : `${c[k].falta === 1 ? 'Falta 1' : 'Faltam ' + c[k].falta} de ${NOME[k]} pro seu presente.`);
    return f.join(' ');
  }
  const api = { ...R, COLS, colunasDe, comBonus, cartaoDe, paraPdf, frase };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Cartao = api;
})(typeof window !== 'undefined' ? window : globalThis);
