// Muestra la cara del personaje elegido en el botón «Mi cuenta» de la cabecera.
import {avatarSvg} from './avatar.js?v=20261210-fotogramas';

const SERVICIO = 'https://script.google.com/macros/s/AKfycbzmig6AICLgEwQEpHXZt1Mkgc3opXDwvyDG1hSLKZMzZMzZqyf4ALBCoiL9AyapN4YC/exec';
const CLAVE = 'oaoa-cara';

const botones = () => [...document.querySelectorAll('body > header #pupil-link, body > header [data-panel="Mi cuenta"]')];
const PERSONAJES = ['boy', 'girl', 'curly', 'bob', 'vulpi', 'amina', 'bruno'];
function personajeDe(avatar) {
  let datos = avatar;
  if (typeof datos === 'string') { try { datos = JSON.parse(datos) } catch { datos = {} } }
  const id = datos?.character;
  return PERSONAJES.includes(id) ? id : 'boy';
}
const leer = () => { try { return JSON.parse(sessionStorage.getItem(CLAVE) || 'null') } catch { return null } };

function pintar(avatar) {
  for (const boton of botones()) {
    let cara = boton.querySelector('.cara-cuenta');
    if (!avatar) { cara?.remove(); boton.classList.remove('con-cara'); continue }
    if (!cara) {
      cara = document.createElement('span');
      cara.className = 'cara-cuenta';
      cara.setAttribute('aria-hidden', 'true');
      boton.prepend(cara);
    }
    const personaje = personajeDe(avatar);
    if (cara.dataset.personaje !== personaje) {
      cara.dataset.personaje = personaje;
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.src = new URL(`./assets/characters/cabeza-${personaje}.webp?v=1`, import.meta.url).href;
      img.onerror = () => { cara.innerHTML = avatarSvg(avatar, ''); };
      cara.replaceChildren(img);
    }
    boton.classList.add('con-cara');
  }
}

export function caraCuenta(cuenta) {
  const avatar = cuenta ? (cuenta.avatar || {}) : null;
  try { avatar ? sessionStorage.setItem(CLAVE, JSON.stringify(avatar)) : sessionStorage.removeItem(CLAVE) } catch {}
  pintar(avatar);
}
window.oaoaCaraCuenta = caraCuenta;

// Si el botón se vuelve a crear, le devolvemos la cara.
const cabecera = document.querySelector('body > header');
if (cabecera) new MutationObserver(() => {
  const avatar = leer();
  if (avatar && botones().some(b => !b.querySelector('.cara-cuenta'))) pintar(avatar);
}).observe(cabecera, {childList: true, subtree: true});

// Para los juegos que no cargan las cuentas al abrir la página.
export async function iniciarCara() {
  let token = '';
  try { token = sessionStorage.getItem('oaoa-session') || '' } catch {}
  if (!token) return caraCuenta(null);
  const guardada = leer();
  if (guardada) pintar(guardada);
  try {
    const respuesta = await fetch(SERVICIO, {
      method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, credentials: 'omit',
      body: JSON.stringify({path: '/api/accounts', method: 'GET', query: {}, body: null, headers: {}, token}),
      signal: AbortSignal.timeout(15000)
    }).then(r => r.json());
    caraCuenta(respuesta.body?.account || null);
  } catch {}
}
