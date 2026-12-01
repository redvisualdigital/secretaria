/* Entende a resposta da cliente ao lembrete: 'sim', 'nao' ou null (não ficou claro → vira aviso na agenda).
   Pedido da Lyslie (01/12/2026): considerar todas as formas de dizer sim ou não, não só a palavra exata
   (ex.: a Júlia mandou "Simmm" e a Cristiellen "pode sim", e nenhum dos dois tinha contado). */
const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/(.)\1{2,}/g, '$1$1')            // "simmmm" → "simm", "naaao" → "naao"
  .replace(/\s+/g, ' ').trim();
const so = t => t.replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

const EMOJI_SIM = /^[\s👍👌✅🙏❤️❤💗💖💕💓💞🥰😍😘😊☺️🙂😉🤩👏🫶✔️✌️🤝💋🌸✨🏻🏼🏽🏾🏿]+$/u;
const EMOJI_NAO = /^[\s👎❌🚫😢😔😞🥺😭🏻🏼🏽🏾🏿]+$/u;

/* frases com "não" que são positivas */
const NAO_POSITIVO = /\b(nao vejo a hora|nao esqueci|nao vou esquecer|nao vou faltar|nao vou atrasar|nao tem problema|nao tem erro|sem problemas?|tem problema nao|problema nenhum|de boa|tranquil[oa]|suave|sem duvida|nao precisa nem perguntar)\b/;
/* cancelamento claro, em qualquer parte da mensagem */
const CANCELA = /\b(cancel\w*|desmarc\w*|nao (vou|vai|irei|poderei|posso|consigo|conseguirei|da|dara|tenho como|estarei|comparecerei|quero mais)|n vou|n posso|n consigo|n vai dar|nao rola|imprevisto|infelizmente|vou faltar)\b/;
/* cumprimento no começo ("bom dia! sim", "oii, confirmado") não atrapalha */
const CUMPRIMENTO = /^((bom dia|boa tarde|boa noite|oi+e?|ola|ei|eai|e ai|opa|hey|obrigada|obrigado|obg) )+/;
/* "não" logo no começo */
const NAO_INICIO = /^(na+o+|n|nn|naum|nop|nope|negativo)\b/;
/* dúvida ou pedido de mudança: deixa pra profissional responder */
const DUVIDA = /\b(nao sei|talvez|acho que|vou ver|deixa eu ver|te aviso|te falo|vou confirmar|confirmo depois|depois confirmo|remarc\w*|mudar|trocar|outro horario|outro dia|outra data|mais tarde|mais cedo|atras\w*|adiant\w*|pode ser (as|a|pra|para)|que horas|qual horario|quanto|valor|preco|endereco|onde fica)\b/;
/* sim forte: vale no começo de qualquer mensagem */
const SIM = /^(si+m+|s|ss|si|yes|claro|com certeza|certeza|ok+|okay|oki|blz|beleza|fechado|combinado|confirm\w*|pode confirmar|pode sim|isso mesmo|exato|perfeito|positivo|ta bom|ta certo|ta otimo|ta confirmado|ta joia|joia|uhum|aham|ahan|vou sim|vou estar|estarei|irei|to indo|estou indo|ja to indo|la estarei|ai estarei|tudo certo|ta tudo certo|otimo|maravilha)\b/;
/* sim fraco: só vale se a mensagem for curta ("pode", "vou", "isso", "show") */
const SIM_CURTO = /^(pode|pode ser|vou|isso|ta|show|certo|certinho|bora|vamos|vamo|obrigada|obg|obrigado|amem)\b/;

function classifica(texto) {
  const bruto = String(texto || '').trim();
  if (!bruto) return null;
  if (EMOJI_SIM.test(bruto)) return 'sim';
  if (EMOJI_NAO.test(bruto)) return 'nao';
  const n = norm(bruto), t = so(n);
  if (!t) return null;
  if (NAO_POSITIVO.test(t)) return 'sim';
  if (CANCELA.test(t)) return 'nao';
  const r = t.replace(CUMPRIMENTO, '').trim() || t;
  if (NAO_INICIO.test(r) && !/^nao sei\b/.test(r)) return 'nao';
  if (DUVIDA.test(t) || /\?\s*$/.test(n)) return null;
  if (SIM.test(r)) return 'sim';
  if (SIM_CURTO.test(r) && r.split(' ').length <= 3) return 'sim';
  return null;
}
module.exports = { classifica };
