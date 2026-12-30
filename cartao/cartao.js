/* Cartão fidelidade Essence Glam em PDF. O mesmo código roda no robô (Node) e na agenda (navegador).
   montaCartao({PDFDocument, rgb, fontkit}, recursos, {nome, cilios:[{data}], sobrancelhas:[{data}], hoje, premio:{cilios, sobrancelhas}}) → bytes */
(function (raiz) {
  const META = 5;
  async function montaCartao({ PDFDocument, rgb }, fontkit, R, d) {
    const cor = h => rgb(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
    const MARFIM = cor('#FBF5EA'), CAFE = cor('#4A2C17'), OURO = cor('#A9782F'), CLARO = cor('#DCC394'), MEIO = cor('#7A5B40'), BRANCO = cor('#FFFDF8');
    const W = 405, H = 720, pdf = await PDFDocument.create(); pdf.registerFontkit(fontkit);
    pdf.setTitle('Cartão fidelidade · Stúdio Essence Glam'); pdf.setAuthor('Stúdio Essence Glam');
    const [T, TB, S, SB] = await Promise.all([R.titulo, R.tituloB, R.texto, R.textoB].map(f => pdf.embedFont(f, { subset: true }))), logo = await pdf.embedPng(R.emblema);
    const p = pdf.addPage([W, H]); const y = v => H - v;
    const larg = (t, f, s, e) => f.widthOfTextAtSize(t, s) + (e || 0) * Math.max(0, [...t].length - 1);
    /* texto centralizado, com espaço entre letras opcional */
    const meio = (t, cx, v, f, s, c, e) => { let x = cx - larg(t, f, s, e) / 2; if (!e) return p.drawText(t, { x, y: y(v), font: f, size: s, color: c }); for (const l of t) { p.drawText(l, { x, y: y(v), font: f, size: s, color: c }); x += f.widthOfTextAtSize(l, s) + e; } };
    const caber = (t, f, s, max) => { while (s > 9 && larg(t, f, s) > max) s -= .5; return s; };
    const linha = (x1, v1, x2, v2, w, c) => p.drawLine({ start: { x: x1, y: y(v1) }, end: { x: x2, y: y(v2) }, thickness: w, color: c || CLARO });
    p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: MARFIM });
    p.drawRectangle({ x: 13, y: 13, width: W - 26, height: H - 26, borderColor: OURO, borderWidth: 1 });
    p.drawRectangle({ x: 17, y: 17, width: W - 34, height: H - 34, borderColor: CLARO, borderWidth: .5 });
    const lw = 104, lh = lw * logo.height / logo.width; p.drawImage(logo, { x: W / 2 - lw / 2, y: y(32 + lh), width: lw, height: lh });
    meio('Cartão Fidelidade', W / 2, 166, T, 25, CAFE);
    const nome = String(d.nome || '').trim(); const sn = caber(nome, SB, 16, 300); meio(nome, W / 2, 192, SB, sn, OURO);
    linha(W / 2, 220, W / 2, 604, .6);
    const coluna = (cx, titulo, prof, lista, premio) => {
      meio(titulo, cx, 236, TB, caber(titulo, TB, 15, 166), CAFE); meio('com ' + prof, cx, 253, S, 11.5, MEIO);
      const r = 33, n = Math.min(META, lista.length);
      for (let i = 0; i < 6; i++) {
        const x = cx + (i % 2 ? 41 : -41), v = 303 + Math.floor(i / 2) * 104, c = lista[i];
        if (i === META) { /* 6º: o presente */
          const ganhou = n >= META; p.drawCircle({ x, y: y(v), size: r, color: ganhou ? CAFE : BRANCO, borderColor: ganhou ? CAFE : OURO, borderWidth: 1.4 });
          p.drawCircle({ x, y: y(v), size: r - 4, borderColor: ganhou ? CLARO : CLARO, borderWidth: .5 });
          meio('6º', x, v - 1, TB, 16, ganhou ? MARFIM : OURO); meio(ganhou ? 'é seu!' : 'grátis', x, v + 13, SB, 10.5, ganhou ? MARFIM : OURO);
          continue;
        }
        if (i < n) {
          const novo = c.data === d.hoje; p.drawCircle({ x, y: y(v), size: r, color: BRANCO, borderColor: OURO, borderWidth: novo ? 2 : 1.2 });
          const ew = 50, eh = ew * logo.height / logo.width; p.drawImage(logo, { x: x - ew / 2, y: y(v + eh / 2), width: ew, height: eh });
          meio(c.bonus ? 'em dobro' : c.data.slice(8, 10) + '/' + c.data.slice(5, 7), x, v + r + 15, novo ? SB : S, 11, novo ? CAFE : MEIO);
        } else { p.drawCircle({ x, y: y(v), size: r, borderColor: CLARO, borderWidth: 1, borderDashArray: [3, 3] }); meio(String(i + 1), x, v + 6, T, 17, CLARO); }
      }
      const falta = META - n; meio(falta ? (falta === 1 ? 'Falta 1' : 'Faltam ' + falta) + ' para o presente' : 'Presente liberado', cx, 594, SB, 11.5, falta ? CAFE : OURO);
      if (!falta && premio) meio(premio, cx, 609, S, caber(premio, S, 10.5, 168), MEIO);
    };
    coluna(W / 4 + 8, 'Cílios', 'Geovana', d.cilios || [], (d.premio || {}).cilios);
    coluna(W * 3 / 4 - 8, 'Sobrancelhas', 'Lyslie', d.sobrancelhas || [], (d.premio || {}).sobrancelhas);
    linha(40, 626, W - 40, 626, .6);
    meio('A cada 5 serviços na mesma coluna, o 6º é presente', W / 2, 648, S, 12, CAFE); meio('do serviço que você já costuma fazer.', W / 2, 664, S, 12, CAFE);
    meio('Stúdio Essence Glam · Arcos-MG', W / 2, 688, S, 10.5, MEIO);
    return pdf.save();
  }
  if (typeof module !== 'undefined') module.exports = { montaCartao, META }; else raiz.montaCartao = montaCartao;
})(typeof window !== 'undefined' ? window : globalThis);
