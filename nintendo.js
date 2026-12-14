(function (root) {
  'use strict';

  // Altere para true para recolocar na interface os jogos sem versão Nintendo identificada.
  const MOSTRAR_FORA_DA_NINTENDO = false;
  const ORDEM = [
    'Nintendo Switch 2', 'Nintendo Switch', 'New Nintendo 3DS', 'Nintendo 3DS',
    'Nintendo DSi', 'Nintendo DS', 'Wii U', 'Wii', 'Pokemon Mini',
    'Nintendo GameCube', 'Game Boy Advance', '64DD', 'Game Boy Color',
    'Nintendo 64', 'Nintendo Virtual Boy', 'Satellaview',
    'Super Nintendo Entertainment System', 'Super Famicom', 'Game Boy',
    'Family Computer Disk System', 'Nintendo Entertainment System',
    'Family Computer', 'Game & Watch',
  ];

  const normalize = value => String(value || '').normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  function canonicalPlatform(value) {
    const name = normalize(value);
    if (!name) return null;
    if (name.includes('switch 2')) return 'Nintendo Switch 2';
    if (name.includes('nintendo switch') || name === 'switch 1' || name === 'switch') return 'Nintendo Switch';
    if (name.includes('new nintendo 3ds')) return 'New Nintendo 3DS';
    if (name.includes('nintendo 3ds') || name === '3ds') return 'Nintendo 3DS';
    if (name.includes('nintendo dsi') || name === 'dsi') return 'Nintendo DSi';
    if (name.includes('nintendo ds') || name === 'ds' || name === 'nds') return 'Nintendo DS';
    if (name === 'wii u' || name.includes('wii u')) return 'Wii U';
    if (name === 'wii' || name.startsWith('wii ')) return 'Wii';
    if (name.includes('game boy advance') || name === 'gba') return 'Game Boy Advance';
    if (name.includes('gamecube') || name.includes('game cube') || name === 'gcn') return 'Nintendo GameCube';
    if (name.includes('nintendo 64') || name === 'n64') return 'Nintendo 64';
    if (name.includes('super nintendo') || name === 'snes') return 'Super Nintendo Entertainment System';
    if (name.includes('super famicom') || name === 'sfc') return 'Super Famicom';
    if (name.includes('family computer disk') || name.includes('famicom disk')) return 'Family Computer Disk System';
    if (name.includes('nintendo entertainment system') || name === 'nes') return 'Nintendo Entertainment System';
    if (name.includes('game boy color') || name === 'gbc') return 'Game Boy Color';
    if (name === 'game boy' || name === 'gb') return 'Game Boy';
    if (name === 'family computer' || name === 'famicom') return 'Family Computer';
    if (name === '64dd' || name.includes('nintendo 64dd')) return '64DD';
    if (name.includes('satellaview')) return 'Satellaview';
    if (name.includes('virtual boy')) return 'Nintendo Virtual Boy';
    if (name.includes('game and watch') || name.includes('game watch')) return 'Game & Watch';
    if (name.includes('pokemon mini')) return 'Pokemon Mini';
    return null;
  }

  function linkedMetadata(game) {
    const catalog = root.NintendoCatalog;
    return catalog?.find?.(game?.bl || game?.backloggd, game?.name) || null;
  }

  function platforms(game) {
    const candidates = [game?.plat, game?.play?.method, game?.play?.how, game?.how,
      ...(Array.isArray(game?.plats) ? game.plats : []),
      ...(Array.isArray(game?.hltb?.platforms) ? game.hltb.platforms : []),
      ...(Array.isArray(game?.metacritic?.platforms) ? game.metacritic.platforms : []),
      ...(Array.isArray(game?.sources?.hltb?.data?.platforms) ? game.sources.hltb.data.platforms : []),
      ...(Array.isArray(game?.sources?.metacritic?.data?.platforms) ? game.sources.metacritic.data.platforms : []),
      ...(Array.isArray(game?.sources?.ign?.data?.platforms) ? game.sources.ign.data.platforms : []),
      ...(linkedMetadata(game)?.platforms || [])];
    return [...new Set(candidates.map(canonicalPlatform).filter(Boolean))];
  }

  function route(game) {
    const available = new Set(platforms(game));
    for (const editionPlatform of ORDEM) {
      if (!available.has(editionPlatform)) continue;
      if (editionPlatform === 'Nintendo Switch' && !available.has('Nintendo Switch 2')) {
        return { console: 'Nintendo Switch 2', editionPlatform, retrocompatible: true, platforms: [...available] };
      }
      return { console: editionPlatform, editionPlatform, retrocompatible: false, platforms: [...available] };
    }
    return null;
  }

  function visible(game) {
    return MOSTRAR_FORA_DA_NINTENDO || Boolean(route(game));
  }

  function physical(game, selectedRoute = route(game)) {
    const metadata = linkedMetadata(game);
    if (!metadata) return { status: 'unconfirmed', label: 'Mídia física não confirmada', platforms: [] };
    const complete = metadata.physicalComplete || [];
    const download = metadata.physicalDownload || [];
    const uncertain = metadata.physicalUnconfirmed || [];
    const edition = selectedRoute?.editionPlatform;
    if (edition && complete.includes(edition)) return { status: 'complete', label: 'Cartucho/disco completo', platforms: complete };
    if (edition && download.includes(edition)) return { status: 'download', label: 'Físico; exige download', platforms: download };
    if (edition && uncertain.includes(edition)) return { status: 'uncertain', label: 'Formato físico a confirmar', platforms: uncertain };
    if (complete.length) return { status: 'complete', label: 'Física completa em ' + complete.join(', '), platforms: complete };
    if (download.length) return { status: 'download', label: 'Físico; exige download em ' + download.join(', '), platforms: download };
    if (uncertain.length) return { status: 'uncertain', label: 'Formato físico a confirmar', platforms: uncertain };
    return { status: 'unconfirmed', label: 'Mídia física não confirmada', platforms: [] };
  }

  function purchaseLinks(game, selectedRoute = route(game)) {
    if (!selectedRoute) return [];
    const query = encodeURIComponent(game.name + ' ' + selectedRoute.editionPlatform + ' jogo');
    const store = selectedRoute.editionPlatform === 'Nintendo Switch 2'
      ? 'https://www.nintendo.com/pt-br/store/games/nintendo-switch-2-games/'
      : selectedRoute.editionPlatform === 'Nintendo Switch'
        ? 'https://www.nintendo.com/pt-br/store/games/nintendo-switch-games/'
        : 'https://www.nintendo.com/pt-br/store/games/';
    const links = [
      { label: 'Loja Nintendo', url: store },
      { label: 'Amazon · física', url: 'https://www.amazon.com.br/s?k=' + query },
      { label: 'Mercado Livre · física', url: 'https://lista.mercadolivre.com.br/' + query },
    ];
    if (selectedRoute.retrocompatible) {
      links.unshift({ label: 'Compatibilidade Switch 2', url: 'https://www.nintendo.com/pt-br/gaming-systems/switch-2/transfer-guide/compatible-games/' });
    }
    const metadata = linkedMetadata(game);
    if (metadata?.url) links.push({ label: 'Ficha no Top Backloggd', url: metadata.url });
    return links;
  }

  root.NintendoMode = { onlyNintendo: !MOSTRAR_FORA_DA_NINTENDO, order: ORDEM, normalize, canonicalPlatform, platforms, route, visible, physical, purchaseLinks, linkedMetadata };
})(typeof window === 'undefined' ? globalThis : window);
