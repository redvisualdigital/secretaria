/* Quando o lembrete pode sair. Normal: N horas antes (lembreteHoras).
   Opcional, por cliente: config/secretaria.lembreteVespera = { ate: '10:00', hora: '18:00' } → horários até "ate" (inclusive) saem na véspera, a partir de "hora". */
const ts = (data, hora) => Date.parse(`${data}T${hora || '00:00'}:00-03:00`);
const lembreteDesde = (data, hora, cfg) => {
  const v = cfg.lembreteVespera, tAg = ts(data, hora);
  if (v && v.ate && v.hora && hora && hora <= v.ate) return ts(data, v.hora) - 864e5;
  return tAg - (Number(cfg.lembreteHoras) || 24) * 3600e3;
};
const horaDoLembrete = (data, hora, cfg, agora) => agora >= lembreteDesde(data, hora, cfg) && agora < ts(data, hora);
module.exports = { lembreteDesde, horaDoLembrete };
