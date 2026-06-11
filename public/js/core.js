(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.PUFCore = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const UF_LIST = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

  const PROFESSIONALS = [
    { nome: 'Mariana Albuquerque', cidade: 'São Paulo', uf: 'SP', genero: 'Feminino', especialidade: 'Psicóloga Clínica', registro: 'CRP 06/123456', modalidade: 'Online e presencial', email: 'mariana.albuquerque@example.com', telefone: '(11) 91234-5678' },
    { nome: 'Rafael Tanaka', cidade: 'Curitiba', uf: 'PR', genero: 'Masculino', especialidade: 'Psicólogo Infantil', registro: 'CRP 08/987654', modalidade: 'Presencial', email: 'rafael.tanaka@example.com', telefone: '(41) 99876-5432' },
    { nome: 'Beatriz Nascimento', cidade: 'Salvador', uf: 'BA', genero: 'Feminino', especialidade: 'Psiquiatra', registro: 'CRM 17/45678', modalidade: 'Online', email: 'beatriz.nascimento@example.com', telefone: '(71) 98765-4321' },
    { nome: 'Lucas Pereira', cidade: 'Porto Alegre', uf: 'RS', genero: 'Masculino', especialidade: 'Terapeuta Familiar', registro: 'CRP 07/234567', modalidade: 'Presencial', email: 'lucas.pereira@example.com', telefone: '(51) 99123-4567' },
    { nome: 'Ana Yumi Sato', cidade: 'Campinas', uf: 'SP', genero: 'Feminino', especialidade: 'Neuropsicóloga', registro: 'CRP 06/345678', modalidade: 'Online e presencial', email: 'ana.sato@example.com', telefone: '(19) 98234-5678' },
    { nome: 'Gabriel Souza', cidade: 'Belo Horizonte', uf: 'MG', genero: 'Masculino', especialidade: 'Psicólogo Clínico', registro: 'CRP 04/456789', modalidade: 'Online', email: 'gabriel.souza@example.com', telefone: '(31) 99345-6789' },
    { nome: 'Camila Ribeiro', cidade: 'Recife', uf: 'PE', genero: 'Feminino', especialidade: 'Psicanalista', registro: 'CRP 02/567890', modalidade: 'Presencial', email: 'camila.ribeiro@example.com', telefone: '(81) 98456-7890' },
    { nome: 'Thiago Martins', cidade: 'Brasília', uf: 'DF', genero: 'Masculino', especialidade: 'Psicólogo Escolar', registro: 'CRP 01/678901', modalidade: 'Online', email: 'thiago.martins@example.com', telefone: '(61) 99567-8901' },
    { nome: 'Júlia Fernandes', cidade: 'Florianópolis', uf: 'SC', genero: 'Não-binário', especialidade: 'Terapeuta Cognitivo-Comportamental', registro: 'CRP 12/789012', modalidade: 'Online e presencial', email: 'julia.fernandes@example.com', telefone: '(48) 98678-9012' },
    { nome: 'Pedro Henrique Lima', cidade: 'Fortaleza', uf: 'CE', genero: 'Masculino', especialidade: 'Psiquiatra', registro: 'CRM 08/56789', modalidade: 'Presencial', email: 'pedro.lima@example.com', telefone: '(85) 99789-0123' }
  ];

  const AVATAR_COLORS = ['#F68F51', '#3FAE49', '#6FCBDC', '#EE5081', '#F7D95D', '#E6463B', '#7D62AA', '#992372'];

  function getInitials(nome) {
    const partes = nome.trim().split(/\s+/);
    const primeira = partes[0][0];
    const ultima = partes[partes.length - 1][0];
    return (primeira + ultima).toUpperCase();
  }

  function pickAvatarColor(index) {
    return AVATAR_COLORS[index % AVATAR_COLORS.length];
  }

  function getCitiesForState(uf) {
    const cidades = PROFESSIONALS
      .filter(function (p) { return !uf || p.uf === uf; })
      .map(function (p) { return p.cidade; });
    return Array.from(new Set(cidades)).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
  }

  function filterProfessionals(lista, filtros) {
    filtros = filtros || {};
    const texto = (filtros.text || '').trim().toLowerCase();
    return lista.filter(function (p) {
      if (filtros.uf && p.uf !== filtros.uf) return false;
      if (filtros.cidade && p.cidade !== filtros.cidade) return false;
      if (filtros.genero && p.genero !== filtros.genero) return false;
      if (!texto) return true;
      const alvo = (p.nome + ' ' + p.especialidade + ' ' + p.cidade + ' ' + p.uf).toLowerCase();
      return alvo.indexOf(texto) !== -1;
    });
  }

  function computeFrameCount(durationSeconds) {
    const fps = 12;
    const maxFrames = 72;
    return Math.max(1, Math.min(maxFrames, Math.round(durationSeconds * fps)));
  }

  function frameIndexForProgress(progress, totalFrames) {
    const clamped = Math.min(1, Math.max(0, progress));
    return Math.floor(clamped * (totalFrames - 1));
  }

  function hexToRgb(hex) {
    const partes = hex.replace('#', '').match(/.{2}/g);
    return partes.map(function (h) { return parseInt(h, 16); });
  }

  function interpolateColor(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const clamped = Math.min(1, Math.max(0, t));
    const rgb = a.map(function (c, i) { return Math.round(c + (b[i] - c) * clamped); });
    return 'rgb(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ')';
  }

  function overlayOpacity(progress, start, end, opts) {
    opts = opts || {};
    const fade = typeof opts.fade === 'number' ? opts.fade : (end - start) * 0.15;
    if (progress <= start) return 0;
    if (progress < start + fade) return (progress - start) / fade;
    if (opts.hold) return 1;
    if (progress <= end - fade) return 1;
    if (progress < end) return (end - progress) / fade;
    return 0;
  }

  return {
    UF_LIST: UF_LIST,
    PROFESSIONALS: PROFESSIONALS,
    getInitials: getInitials,
    pickAvatarColor: pickAvatarColor,
    getCitiesForState: getCitiesForState,
    filterProfessionals: filterProfessionals,
    computeFrameCount: computeFrameCount,
    frameIndexForProgress: frameIndexForProgress,
    hexToRgb: hexToRgb,
    interpolateColor: interpolateColor,
    overlayOpacity: overlayOpacity
  };
});
