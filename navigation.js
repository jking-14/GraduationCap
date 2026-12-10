'use strict';
// Native details remain usable without JavaScript; this adds single-open menus.
const capCategoryIds=['categoryAnimations','categoryGames','categoryResponsive'];
const capFeatureIds=['menuScenes','menuPlaylist','menuRetro','menuLabyrinth','menuFireflies','menuPond','menuSand','menuDrawing','menuPlasma','menuCamera'];
for(const ids of [capCategoryIds,capFeatureIds])for(const id of ids){
 const menu=document.getElementById(id);
 menu.addEventListener('toggle',()=>{
  if(!menu.open)return;
  for(const other of ids)if(other!==id)document.getElementById(other).open=false;
 });
}
