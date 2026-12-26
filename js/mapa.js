/* mapa real (Leaflet + OpenStreetMap). Posições aproximadas. Sem internet fica o mapa desenhado. */
const GEO=[[-22.861,-43.243],[-22.822,-43.364],[-22.868,-43.508],[-22.822,-43.343],[-22.817,-43.296],[-22.916,-43.205],[-22.861,-43.270],[-22.842,-43.276],[-22.887,-43.258],[-22.903,-43.238],[-22.898,-43.192],[-22.988,-43.248],[-22.994,-43.233],[-22.949,-43.362],[-22.812,-43.366],[-22.860,-43.570],[-22.916,-43.684],[-22.972,-43.332]];
const limpo=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const contornos=Promise.resolve(window.FAVELAS||null);
HOODS.forEach((h,k)=>{const c=(window.CENTROS||{})[h[0]];if(c)GEO[k]=c});
let vista=null,mapaReal=null,ultimo=null;
function montaMapa(){const svg=document.querySelector('#app svg.map');if(!svg||!window.L)return;
 if(mapaReal){mapaReal.remove();mapaReal=null}
 const div=document.createElement('div');div.className='map real';svg.after(div);svg.style.display='none';
 const i=sel==null?S.fav:sel,cor=['#d9433f','#178a5a','#c77d00'];
 const m=mapaReal=L.map(div,{zoomControl:false}).setView(vista?vista[0]:GEO[i],vista?vista[1]:12);
 const camada=L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-3857/default/g/{z}/{y}/{x}.jpg',{maxZoom:17,maxNativeZoom:14,attribution:'<a href="https://s2maps.eu">Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016) · © colaboradores do OpenStreetMap'}).addTo(m);
 let carregou=false;camada.on('tileload',()=>carregou=true);
 camada.on('tileerror',()=>{if(!carregou){svg.style.display='';div.style.display='none'}});
 const temContorno={};
 GEO.forEach((g,k)=>{const meu=S.mine.includes(k),c=meu?'#1d4ed8':cor[S.own[k]],on=k===i;
  const a=L.circle(g,{radius:on?750:550,color:on?'#14213d':c,weight:on?3:2,fillColor:c,fillOpacity:on?.65:.4}).addTo(m);
  temContorno[k]=a;
  a.on('click',()=>{vista=[m.getCenter(),m.getZoom()];sel=k;draw()});
  if(on||k===S.fav||meu)a.bindTooltip(HOODS[k][0],{permanent:true,direction:'top',className:'rotulo'})});
 contornos.then(j=>{if(!j||mapaReal!==m)return;HOODS.forEach((h,k)=>{const f=j.features.filter(f=>Object.values(f.properties||{}).some(v=>limpo(v)===limpo(h[0])));if(!f.length)return;
  const meu=S.mine.includes(k),c=meu?'#1d4ed8':cor[S.own[k]];
  L.geoJSON(f,{style:{color:c,weight:k===i?4:2,fillColor:c,fillOpacity:.5}}).on('click',()=>{sel=k;draw()}).addTo(m);temContorno[k].setStyle({opacity:0,fillOpacity:0})})});
 m.on('moveend',()=>vista=[m.getCenter(),m.getZoom()]);}
new MutationObserver(()=>{const svg=document.querySelector('#app svg.map');if(svg&&svg!==ultimo){ultimo=svg;montaMapa()}}).observe(document.getElementById('app'),{childList:true,subtree:true});
