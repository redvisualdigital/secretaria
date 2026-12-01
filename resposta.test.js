const { classifica } = require('./resposta.js');
const casos = {
  sim: ['sim','Sim!','SIMMMM','s','ss','Sim sim','sim, confirmado','Confirmado','confirmo','Confirmadíssimo!','pode confirmar','Pode sim','pode','ok','Ok obrigada','okk','blz','Beleza!','fechado','combinado','Claro','claro que sim!','com certeza','certo','tá bom','ta certo','Tá confirmado','isso','isso mesmo','perfeito','positivo','vou sim','vou','Estarei aí','estarei lá sim','irei','to indo','uhum','aham','show','opa, confirmado','👍','✅','🥰','❤️','👍🏻'.replace('🏻',''),'Sim! Não vejo a hora 😍','não vou faltar','sem problema, estarei aí','Bom dia! Sim','oi, sim','Oii! Confirmado sim 💗','Obrigada, confirmo','tem problema não','sem problemas','tranquilo, estarei aí','Simmm','pode sim','Pode sim!','Simmm 💗'],
  nao: ['não','Não','nao','NAO','n','nn','naum','não vou','não posso','Não vou conseguir ir','não vai dar','não consigo','infelizmente não','Infelizmente não vou poder','pode cancelar','cancela por favor','quero desmarcar','tive um imprevisto','surgiu um imprevisto, não vou','vou faltar','negativo','👎','❌','sim, mas não vou conseguir ir','Bom dia! Não vou poder ir amanhã','oi, não vou conseguir'],
  nulo: ['bom dia','kkkk','não sei ainda','talvez','vou ver e te aviso','posso remarcar?','dá pra mudar o horário?','pode ser mais tarde?','pode ser às 15h?','qual o valor?','onde fica?','quem é?','tá chegando ao fim do mês né','oi','só preciso ajeitar os cachorros'],
};
let ok = 0, erro = 0;
for (const [esp, L] of Object.entries(casos)) for (const t of L) { const r = classifica(t); const e = esp === 'nulo' ? null : esp; if (r === e) ok++; else { erro++; console.log('ERRO', JSON.stringify(t), '→', r, 'esperado', e); } }
console.log(ok, 'ok,', erro, 'erro');
