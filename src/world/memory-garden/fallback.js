export function createGardenFallback(mount) {
  mount.innerHTML = `<div class="garden-fallback" aria-hidden="true"><div class="garden-fallback__moon"></div><div class="garden-fallback__arch garden-fallback__arch--back"></div><div class="garden-fallback__arch garden-fallback__arch--front"></div><div class="garden-fallback__haze"></div><div class="garden-fallback__pond"><i></i><i></i><i></i></div><div class="garden-fallback__bottle"><i></i><b></b></div><div class="garden-fallback__path"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="garden-fallback__flowers"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="garden-fallback__stars"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>`
  mount.dataset.renderer = 'css-fallback'
  return { dispose() { mount.replaceChildren(); delete mount.dataset.renderer } }
}
