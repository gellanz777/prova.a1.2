// script.js — consumo da The Dog API
junte// Três métodos demonstrados:
// 1) GET /v1/breeds -> listar raças (sem filtro)
// 2) GET /v1/breeds/search?q= -> buscar por nome (com filtro)
// 3) GET /v1/images/search?breed_id= -> imagens por raça (detalhe)


const API_BASE = 'https://api.thedogapi.com/v1live_ZzHdPCFLiayMVoZIrDn57yLRi3Q5BrklhAjdMFTryflebGaK8zofFbZjKayjmt62';
const breedListEl = document.getElementById('breedList');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');
const breedDetail = document.getElementById('breedDetail');
const detailContent = document.getElementById('detailContent');
const closeDetailBtn = document.getElementById('closeDetail');


// Carregar todas as raças (método 1)
async function loadBreeds(){
try{
breedListEl.innerHTML = '<p>Carregando raças...</p>';
const resp = await fetch(`${API_BASE}/breeds`);
if(!resp.ok) throw new Error('Erro ao buscar raças');
const data = await resp.json();


renderBreeds(data);
}catch(err){
breedListEl.innerHTML = `<p>Falha: ${err.message}</p>`;
}
}


// Renderiza lista de raças (exibição com repetição)
function renderBreeds(breeds){
if(!breeds || breeds.length === 0){
breedListEl.innerHTML = '<p>Nenhuma raça encontrada.</p>';
return;
}


breedListEl.innerHTML = breeds.map(b => `
<article class="card" data-breed-id="${b.id}">
<img src="${b.image?.url || 'https://via.placeholder.com/400x300?text=Sem+imagem'}" alt="${escapeHtml(b.name)}">
<div class="body">
<h2>${escapeHtml(b.name)}</h2>
<p>${escapeHtml(b.temperament || b.origin || 'Informações não disponíveis')}</p>
<div class="actions">
<button class="btn details" data-id="${b.id}">Ver detalhes</button>
<button class="btn images" data-id="${b.id}">Ver imagens</button>
</div>
</div>
</article>
`).join('');


// delegação de eventos para os botões dentro dos cards
breedListEl.querySelectorAll('.btn.details').forEach(btn => btn.addEventListener('click', onShowDetails));
breedListEl.querySelectorAll('.btn.images').forEach(btn => btn.addEventListener('click', onShowImages));
}


// Buscar por nome (método 2 — com filtro)
async function searchBreeds(q){
try{
breedListEl.innerHTML = '<p>Buscando...</p>';
const resp = await fetch(`${API_BASE}/breeds/search?q=${encodeURIComponent(q)}`);
if(!resp.ok) throw new Error('Erro na busca');
const data = await resp.json();


// A rota /breeds/search retorna objetos sem "image" — faremos um merge com /breeds para tentar trazer imagem
if(data.length === 0){
breedListEl.innerHTML = '<p>Nenhuma raça encontrada para esse termo.</p>';
return;
}


// Obter lista completa para complementar dados de imagem
const allResp = await fetch(`${API_BASE}/breeds`);
const allBreeds = await allResp.json();


const merged = data.map(s => {
const found = allBreeds.find(x => x.id === s.id || x.name.toLowerCase() === s.name.toLowerCase());
return {...found, ...s};
});


renderBreeds(merged);
}catch(err){
breedListEl.innerHTML = `<p>Falha na busca: ${err.message}</p>`;
}
}


loadBreeds();
// buscar automaticamente a cada tecla digitada
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim();
  if (q.length > 2) searchBreeds(q);
  else if (q.length === 0) loadBreeds();
});
