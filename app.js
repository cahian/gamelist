function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function safeUrl(value) {
  try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; }
}
function compare(a,b,ascending=false) {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1;
  if (b == null || b === '') return -1;
  const result = typeof a === 'string' ? a.localeCompare(b,'pt-BR',{numeric:true}) : Number(a)-Number(b);
  return ascending ? result : -result;
}
if (typeof module !== 'undefined' && module.exports) module.exports = {escapeHtml, safeUrl, compare};

(function (root) {
  'use strict';
  if (!root.document || !root.NintendoMode) return;
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const url = value => { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
  const labels = {B:'Backlog',W:'Wishlist',P:'Jogando',Z:'Pausado',Q:'Desisti'};
  const times = {main:'Campanha',extras:'Campanha + extras',complete:'100%'};
  const state = {list:'*',key:'critic',asc:false,q:'',device:'',format:'',time:'main'};
  const allNintendo = GAMES.filter(game => NintendoMode.visible(game));
  const num = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
  const hours = value => value == null || !Number.isFinite(Number(value)) ? '–' : `${num.format(Number(value))} h`;
  const score = (value, max) => {
    if (value == null || !Number.isFinite(Number(value))) return '<span class="score">–</span>';
    const n = Number(value), cls = n / max >= .75 ? 'good' : n / max >= .5 ? 'mid' : '';
    return `<span class="score ${cls}">${esc(n)}</span>`;
  };
  const link = (href, label) => url(href) ? `<a href="${esc(url(href))}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : '';
  const compare = (a,b,ascending=false) => {
    if (a == null || a === '') return b == null || b === '' ? 0 : 1;
    if (b == null || b === '') return -1;
    const result = typeof a === 'string' ? a.localeCompare(b,'pt-BR',{numeric:true}) : Number(a)-Number(b);
    return ascending ? result : -result;
  };
  const routeFor = game => NintendoMode.route(game);
  const routeValue = game => routeFor(game)?.console || '';
  const listValue = game => labels[game.list] || 'Catálogo';

  function detail(game, route, physical) {
    const platforms = NintendoMode.platforms(game);
    const metadata = NintendoMode.linkedMetadata(game);
    const sourcePlatform = game.sources?.metacritic?.data?.platform || game.metacritic?.platform;
    const links = [];
    if (game.hltb?.url) links.push(link(game.hltb.url,'HowLongToBeat'));
    if (game.metacritic?.url) links.push(link(game.metacritic.url,'Metacritic'));
    if (metadata?.url) links.push(link(metadata.url,'Ficha no Top Backloggd'));
    const caution = route?.retrocompatible
      ? '<p class="status-line">A edição identificada é de Nintendo Switch e foi direcionada ao Switch 2 por retrocompatibilidade. A Nintendo pode indicar exceções por jogo; confira a lista oficial antes de comprar.</p>' : '';
    return `<details class="detail"><summary>Detalhes</summary>
      <p>Plataformas Nintendo identificadas: ${esc(platforms.join(', ') || 'nenhuma')}.</p>
      <p>Formato físico: ${esc(physical.label)}.</p>
      ${sourcePlatform ? `<p>Plataforma da nota Metacritic: ${esc(sourcePlatform)}.</p>` : ''}
      ${caution}${links.length ? `<p>${links.join(' · ')}</p>` : ''}
    </details>`;
  }

  function render() {
    const selected = allNintendo.filter(game =>
      (state.list === '*' || (state.list === 'R' ? (root.currentRotation || []).includes(RotationEngine.gameId(game)) : game.list === state.list)) &&
      (!state.q || game.name.toLocaleLowerCase('pt-BR').includes(state.q)) &&
      (!state.device || routeValue(game) === state.device) &&
      (!state.format || NintendoMode.physical(game).status === state.format)
    );
    selected.sort((a,b) => {
      const get = game => state.key === 'name' ? game.name : state.key === 'list' ? listValue(game) : state.key === 'device' ? routeValue(game) : state.key === 'time' ? game.hltb?.[state.time] : game[state.key];
      return compare(get(a),get(b),state.asc) || a.name.localeCompare(b.name,'pt-BR');
    });
    $('tb').innerHTML = selected.map(game => {
      const route = routeFor(game), physical = NintendoMode.physical(game,route), links = NintendoMode.purchaseLinks(game,route);
      const mcLink = game.metacritic?.url || (game.mslug ? `https://www.metacritic.com/game/${game.mslug}/` : '');
      const title = url(mcLink) ? `<a class="game-title" href="${esc(url(mcLink))}" target="_blank" rel="noopener noreferrer">${esc(game.name)}</a>` : `<strong class="game-title">${esc(game.name)}</strong>`;
      const duration = game.hltb ? hours(game.hltb[state.time]) : '–';
      const pills = links.map(item => link(item.url,item.label)).filter(Boolean).join('');
      const physicalClass = physical.status === 'complete' ? 'current' : ['download','uncertain'].includes(physical.status) ? 'warn' : '';
      const retro = route?.retrocompatible ? '<span class="pill warn">Switch 1 por retrocompatibilidade</span>' : '';
      return `<tr data-game="${esc(RotationEngine.gameId(game))}">
        <td class="game">${title}${detail(game,route,physical)}</td>
        <td>${esc(listValue(game))}</td><td>${score(game.critic,100)}</td><td>${score(game.user,10)}</td>
        <td>${game.hltb?.url ? link(game.hltb.url,duration) : duration}</td>
        <td class="where">${route ? `<strong>${esc(route.console)}</strong><span>${esc(route.editionPlatform)}${route.retrocompatible ? ' · retrocompatível' : ''}</span>${retro}` : '<span>Sem console identificado</span>'}</td>
        <td class="physical"><span class="pill ${physicalClass}">${esc(physical.label)}</span>${physical.platforms?.length ? `<span>${esc(physical.platforms.join(', '))}</span>` : ''}</td>
        <td class="buy"><div class="links">${pills || '<span class="status-line">Links não disponíveis</span>'}</div></td>
      </tr>`;
    }).join('');
    if (!selected.length) $('tb').innerHTML = '<tr><td colspan="8" class="empty">Nenhum jogo com esses filtros.</td></tr>';
    const measured = selected.filter(game => Number.isFinite(Number(game.hltb?.[state.time])));
    $('cnt').textContent = `${selected.length} ${selected.length === 1 ? 'jogo' : 'jogos'}`;
    $('total').textContent = `${times[state.time]}: ${hours(measured.reduce((sum,game) => sum + Number(game.hltb[state.time]),0))} em ${measured.length} jogos com duração disponível.`;
    $('sort-key').value = state.key;
    $('sort-direction').textContent = ['name','list','device'].includes(state.key) ? (state.asc ? 'A → Z' : 'Z → A') : (state.asc ? 'Menor primeiro ↑' : 'Maior primeiro ↓');
    document.querySelectorAll('th[data-k]').forEach(th => {
      th.classList.toggle('on', th.dataset.k === state.key);
      th.setAttribute('aria-sort',th.dataset.k === state.key ? (state.asc ? 'ascending' : 'descending') : 'none');
    });
    document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('on',tab.dataset.list === state.list));
  }

  const devices = [...new Set(allNintendo.map(routeValue).filter(Boolean))].sort((a,b) => NintendoMode.order.indexOf(a)-NintendoMode.order.indexOf(b));
  for (const device of devices) { const option=document.createElement('option'); option.value=option.textContent=device; $('device').append(option); }
  const wishlist = GAMES.filter(game => game.list === 'W').length;
  const hidden = GAMES.length - allNintendo.length;
  $('coverage').textContent = `${allNintendo.length} de ${GAMES.length} jogos têm uma plataforma Nintendo identificada; ${hidden} ficam ocultos. A lista pessoal inclui ${wishlist} jogos na Wishlist.`;
  $('gen').textContent = typeof GENERATED === 'string' ? new Date(GENERATED).toLocaleString('pt-BR') : 'data registrada';
  $('freshness').textContent = ` · ${allNintendo.length} visíveis em consoles Nintendo`;
  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click',() => { state.list=tab.dataset.list; render(); }));
  document.querySelectorAll('th[data-k] button').forEach(button => button.addEventListener('click',() => {
    const key=button.closest('th').dataset.k;
    if (state.key === key) state.asc=!state.asc;
    else { state.key=key; state.asc=['name','list','time','device'].includes(key); }
    render();
  }));
  for (const id of ['device','format']) $(id).addEventListener('change',event => { state[id]=event.target.value; render(); });
  $('time-mode').addEventListener('change',event => { state.time=event.target.value; render(); });
  $('sort-key').addEventListener('change',event => { state.key=event.target.value; state.asc=['name','time','device'].includes(state.key); render(); });
  $('sort-direction').addEventListener('click',() => { state.asc=!state.asc; render(); });
  $('q').addEventListener('input',event => { state.q=event.target.value.toLocaleLowerCase('pt-BR').trim(); render(); });
  document.addEventListener('rotationchange',render);
  render();
})(typeof window === 'undefined' ? globalThis : window);
