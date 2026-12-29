// Źródła piktogramów funkcji Split i Multisplit.
// Uruchomienie z katalogu projektu: node tools/air-icons.cjs [--check]
// Narzędzie deweloperskie wymaga sharp 0.35.6. CRM odczytuje wyłącznie gotowe PNG.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const sharp = require('sharp')

const ink = '#113952', teal = '#008894', ice = '#d9f5f2', paper = '#f8fcfd'
const line = (d, color = ink, fill = 'none') =>
  '<path d="' + d + '" stroke="' + color + '" fill="' + fill + '"/>'
const accent = (d, fill) => line(d, teal, fill)
const rect = (x,y,w,h,r=2.5,color=ink,fill='none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" stroke="${color}" fill="${fill}"/>`
const circle = (x,y,r,color=ink,fill='none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" fill="${fill}"/>`
const dot = (x,y,r=1.1,color=teal) => circle(x,y,r,'none',color)
const group = (transform,svg) => '<g transform="'+transform+'">'+svg+'</g>'
const rotate = (angle,svg) => group('rotate('+angle+' 16 16)',svg)
const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('')
const star = (x,y,r) => group(`translate(${x} ${y})`,
  accent(`M0 ${-r} Q.65 -.65 ${r} 0 Q.65 .65 0 ${r} Q-.65 .65 ${-r} 0 Q-.65 -.65 0 ${-r}Z`,ice))
const plus = (x,y,r=2) => accent(`M${x-r} ${y}h${2*r} M${x} ${y-r}v${2*r}`)
const drop = (x,y,r,color=teal) => group(`translate(${x} ${y})`,
  line(`M0 ${-1.6*r} C${r*.36} ${-r} ${r} ${-.46*r} ${r} 0 A${r} ${r} 0 0 1 ${-r} 0 C${-r} ${-.46*r} ${-.36*r} ${-r} 0 ${-1.6*r}Z`,color,ice))
const ac = rect(3,5,26,10,2.6,ink,'white') + line('M7 15v-3h18v3') + accent('M22 8.5h2.5')
// Linie siatki kończą się przed znakiem funkcji. Każda ma zaokrągloną końcówkę.
const mesh = (right,middle,lower,top,bottom) =>
  line(`M${bottom} 27H7a2.5 2.5 0 0 1-2.5-2.5v-17A2.5 2.5 0 0 1 7 5H22a2.5 2.5 0 0 1 2.5 2.5V${right}
    M11 5v22 M17.5 5V${middle} M4.5 12.5H${top} M4.5 19.5H${lower}`)
const person = circle(16,21,2.5) + line('M11.5 29v-.5a4.5 3 0 0 1 9 0v.5')
const shield = (d) => accent('M23 14.5l7 3v4c0 4-3 6.7-7 8.5-4-1.8-7-4.5-7-8.5v-4Z',ice) + line(d)
const power = line('M9.5 5.8a12.7 12.7 0 1 0 13 0') + accent('M16 2v13')
const moon = line('M13 3.5a13 13 0 1 0 15.5 16A13.2 13.2 0 0 1 13 3.5Z', ink,'white')
const pictograms = {
  // Sterowanie i łączność
  phone: rect(7,1.5,18,29,3.2,ink,'white') + line('M13.5 5h5 M14 27h4') +
    accent('M10.5 14a8 8 0 0 1 11 0 M13 17a4.5 4.5 0 0 1 6 0') + dot(16,20.2,1.35),
  wifi: line('M2 11a21 21 0 0 1 28 0 M6 16a15 15 0 0 1 20 0') +
    accent('M10.3 20.8a8.6 8.6 0 0 1 11.4 0') + dot(16,25.5,2.25),
  mic: rect(10.5,2,11,17,5.5,ink,'white') + line('M16 24v5.5 M11.5 29.5h9') +
    accent('M5.5 13.5a10.5 10.5 0 0 0 21 0 M15 7h2 M15 11h2'),
  // Oczyszczanie i wilgotność
  pure: line('M3 11h11a4 4 0 1 0-4-4 M1.5 16.5h12 M4.5 22H12a3.5 3.5 0 1 1-3.5 3.5') +
    star(23,19,7) + dot(25,7.5),
  clean: line('M15 27H7a2.5 2.5 0 0 1-2.5-2.5v-17A2.5 2.5 0 0 1 7 5h12 M11 5v22 M17.5 5v7.5 M4.5 12.5h14 M4.5 19.5H13') +
    star(23,21,7) + plus(25,7.5,2.5),
  coil: line('M20 5H8a4.5 4.5 0 0 0 0 9h6 M8 14a4.5 4.5 0 0 0 0 9h5') +
    drop(22.5,20.5,7) + accent('M19.5 20.5a3 3 0 0 0 3 3'),
  freeze: repeat(6,i=>rotate(i*60,line('M16 16V2',i%3===0?teal:ink)+accent('M12.5 5.5 16 9l3.5-3.5'))) +
    circle(16,16,3,teal,ice),
  heatclean: line('M6 27h19 M7 22c-6-6 6-10 0-17 M14 22c-6-6 6-10 0-17') + star(24,13,6),
  five: repeat(5,i=>rotate(i*72,line('M10 4.4a13.1 13.1 0 0 1 12 0'))) +
    drop(16,18,6) + accent('M13.6 18a2.4 2.4 0 0 0 2.4 2.4'),
  dry: line('M21 10.5 14.5 2C10 8 4 14 4 19a10.5 10.5 0 0 0 17 8.2 M8.5 19a6 6 0 0 0 3 5.2') +
    accent('M16 19h14 M25 14l5 5-5 5'),
  humidity: line('M16 1.5C12 7 5 13 5 19a11 11 0 0 0 22 0C27 13 20 7 16 1.5Z',ink,'white') +
    accent('M11.5 23 20.5 14') + dot(12,14.5,1.8) + dot(20,22.5,1.8),
  // Energia i temperatura
  fan: repeat(4,i=>rotate(i*90,line('M14 13C9 9 10 2.5 16 2.5c5.8 0 7 3.6 4.8 6.4L17 14Z',ink,i%2?ice:'white'))) +
    circle(16,16,3.4,teal,paper),
  leaf: line('M7.5 24.5C-1 10 15 9 26.5 4.5 28 20 24 30 11 26.5',ink,ice) +
    accent('M5 27 21 13 M12 21v-6 M16.5 17h5'),
  gauge: line('M4 26h24 M6.5 21V12 M13 21V7 M19.5 21v-5 M26 21v-2') +
    accent('M18 4l9 9 M20 13h7V6'),
  boost: line('M4.6 26a13.5 13.5 0 1 1 22.8 0Z M6.5 17h1.7 M9 10l1.3 1.3 M16 7.5v2 M24 17h1.5') +
    accent('M16 19 22.5 11') + circle(16,19,2.7,teal,ice),
  heatboost: line('M4.5 21a12.8 12.8 0 1 1 23 0') +
    accent('M10 16l6-6 6 6 M10 22.5l6-6 6 6 M10 29l6-6 6 6'),
  soft: line('M3 10C11 1 21 19 29 10 M3 22C11 13 21 31 29 22') +
    accent('M2 16C11 7 21 25 30 16'),
  still: ac + repeat(6,i=>dot(6+4*i,19,0.95)) + repeat(5,i=>dot(8+4*i,22.5,0.95)) +
    accent('M6 27c6-4 14 4 20 0'),
  comfort: line('M4 6h15a9 9 0 0 1 9 9 M4 11h10a5 5 0 0 1 5 5 M4 16h5a4 4 0 0 1 4 4') +
    circle(21.5,21,2.8,teal,ice) + accent('M16.5 28c0-4.5 10-4.5 10 0'),
  ceiling: line('M5 5h20 M5 9h5a2 2 0 0 1 2 2v8H5Z M5 16h3.5') +
    accent('M12 16C17 16 16 11.5 23 11.5h6 M26 8.5l3 3-3 3') +
    circle(21,20,3) + line('M15.5 28c0-5.5 11-5.5 11 0'),
  coanda: line('M5 25V5h20 M5 9h6a2 2 0 0 1 2 2v6H5') +
    accent('M13 14c5 0 4-3 10-3h6 M26 8l3 3-3 3 M10 17v4q0 6 6 6h7 M20 24l3 3-3 3'),
  swing: ac + accent('M4 22h24 M7.5 18.5 4 22l3.5 3.5 M24.5 18.5 28 22l-3.5 3.5 M16 18v11.5 M12.5 26l3.5 3.5 3.5-3.5'),
  vertical: line('M3 9h11 M2 16h14 M3 23h11') +
    accent('M23 4.5v23 M18.5 9 23 4.5 27.5 9 M18.5 23l4.5 4.5 4.5-4.5'),
  blades: rect(4,5.5,24,10,2.5) + line('M16 5.5v10 M8 11.5h4 M20 11.5h4') +
    accent('M12 19 5 26 M5 21v5h5 M20 19l7 7 M22 26h5v-5'),
  twin: ac + accent('M12 18v1q0 6-7 6 M8 21.5 4.5 25 8 28.5 M22 18v11 M18 25l4 4 4-4'),
  diverge: ac + person +
    accent('M10 18c-4 .5-5 4-5 8 M2 23l3 3 3-3 M22 18c4 .5 5 4 5 8 M24 23l3 3 3-3'),
  four: rect(10,10,12,12,3,ink,'white') +
    repeat(4,i=>rotate(90*i,accent('M16 10V1.5 M12.5 5 16 1.5 19.5 5'))) + dot(16,16,2),
  round: line('M6.5 25a13 13 0 1 1 7 3.75 M6.5 19v6h6') +
    circle(16,16,6.3,teal,ice) + dot(16,16,1.7),
  target: circle(16,16,11.3) + repeat(4,i=>rotate(90*i,accent('M16 1v7'))) + circle(16,16,3.5,teal,ice),
  updown: rect(4,12,24,8,2,ink,'white') + line('M8 16h16') +
    repeat(2,i=>rotate(180*i,accent('M16 9V1.5 M11.5 6 16 1.5 20.5 6'))),
  floor: line('M5 27.5h21 M17 4h6.5a2 2 0 0 1 2 2v16H17Z M17 17h8.5') +
    accent('M13 9v4a6 6 0 0 1-6 6H3 M7 15l-4 4 4 4'),
  radiant: rect(4,5,10,22,2.5,ink,'white') + line('M7.5 9h3') +
    accent('M19 10a8.5 8.5 0 0 1 0 12 M23 6a14 14 0 0 1 0 20'),
  heat: line('M5 27h22') + repeat(3,i=>group('translate('+i*8+' 0)',accent('M8 21C1 14 15 11 8 4'))),
  duct: line('M4 5h11a12 12 0 0 1 12 12v1H16v-1a2 2 0 0 0-2-2H4Z M9 5v10 M13 18h17') +
    accent('M16 22v4 M21.5 22v7 M27 22v4'),
  air: line('M4 10h11a4 4 0 1 0-4-4 M5 22h9a3.8 3.8 0 1 1-3.8 3.8') +
    accent('M1.5 16h24a4.5 4.5 0 1 1-4.5 4.5'),
  // Komfort, harmonogramy i czujniki
  quiet: line('M3 12h5l8-6v20l-8-6H3Z',ink,'white') +
    accent('M21 12a6 6 0 0 1 0 8 M25 8a11 11 0 0 1 0 16'),
  moon: moon + star(22.5,9.5,5) + dot(29,15,1),
  calendar: rect(4,5.5,24,23,3,ink,'white') + line('M4 12h24') +
    accent('M10 3v5 M22 3v5 M10.5 20l4 4 7-7.5'),
  clock: circle(16,16,13,ink,'white') + repeat(4,i=>rotate(i*90,line('M16 5.5V7'))) +
    accent('M16 10v6l5 3') + dot(16,16,1.3),
  person: repeat(4,i=>rotate(i*90,line('M4 11V7a3 3 0 0 1 3-3h4'))) +
    circle(16,12.5,4.2,teal,ice) + accent('M9 24v-1a7 5 0 0 1 14 0v1'),
  scan: ac + accent('M10 19h12l5 9H5Z',ice) + accent('M16 19v9 M8 23.5h16'),
  sense: rect(4.5,6.5,13,22,2.5,ink,'white') + rect(8,10,6,5.5,0.8,ink,ice) +
    dot(9,19.5,0.95,ink) + dot(13,19.5,0.95,ink) + line('M9 24h4') +
    accent('M8 3a6 6 0 0 1 6 0 M22.5 19.5v-9a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Z',ice),
  therm: line('M10.5 17V6a3.5 3.5 0 0 1 7 0v11a6.7 6.7 0 1 1-7 0Z',ink,'white') +
    accent('M14 11v12 M22 7h4 M22 12h2 M22 17h4') + dot(14,22.7,2.5),
  home: line('M2 14 16 3l14 11 M6 11v15a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V11') +
    accent('M10 18h12 M18 14l4 4-4 4'),
  bookmark: line('M6.5 29V6a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v23L16 23Z',ink,'white') +
    accent('M10.5 13.5l4 4 7-7'),
  auto: repeat(2,i=>rotate(180*i,line('M3 14a13.2 13.2 0 0 1 24.5-4 M27.5 5v5h-5'))) +
    accent('M12 21 16 11l4 10 M13.5 18h5'),
  power,
  // Filtry, jonizacja i dezynfekcja
  filter: rect(4,4,24,24,3,ink,'white') + line('M12 4v24 M20 4v24') +
    accent('M4.5 12h23 M4.5 20h23'),
  washfilter: mesh(10,13,14,18.5,15) + drop(23,22.5,5.8) + accent('M20.5 22.5a2.5 2.5 0 0 0 2.5 2.5'),
  pm: rect(4,5,14,22,2) + line('M11 5v22 M4 12.5h14 M4 19.5h14') +
    circle(24,9,2,teal,ice) + circle(26.5,21,3,teal,ice) + dot(22.5,15,1.15) + dot(22,26,1.2),
  smell: rect(4,5,13,22,2) + line('M10.5 5v22 M4 12.5h13 M4 19.5h13') +
    accent('M21 23c5-5-3-9 2-14 M26 23c5-5-3-9 2-14'),
  plasma: line('M9 28H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h6 M23 4h2a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3h-6') +
    accent('M19 2 9 18h7l-3 12 10-16h-7Z',ice),
  ion: circle(9.5,10.5,7) + plus(9.5,10.5,3.2) + circle(22.5,21.5,7) +
    accent('M19.5 21.5h6') + dot(8,24,1.7) + dot(23.5,7,1.7),
  uv: rect(5,5,22,6,2.8,ink,'white') + line('M9.5 5v6 M22.5 5v6') +
    accent('M9 15l-5 8 M13.5 15l-2 13 M18.5 15l2 13 M23 15l5 8'),
  uvion: rect(5,5,22,5.5,2.5) + line('M10 5v5.5 M22 5v5.5') +
    accent('M8 14l-2 2.5 M16 14v3 M24 14l2 2.5') +
    circle(9.5,23.5,5.3,teal,ice) + circle(22.5,23.5,5.3,teal,ice) +
    line('M7.5 23.5h4 M9.5 21.5v4 M20.5 23.5h4'),
  brush: line('M12 27H7a2.5 2.5 0 0 1-2.5-2.5v-17A2.5 2.5 0 0 1 7 5h16 M11 5v22 M17.5 5v3 M4.5 12.5H15 M4.5 19.5H11') + rect(14,19,14,5,1.25,teal,ice) +
    accent('M19 19v-7a2 2 0 0 1 4 0v7 M16.5 24v4 M21 24v4 M25.5 24v4'),
  pump: drop(11.5,18.3,8.5,ink) + line('M7.5 18.5a4 4 0 0 0 4 4') +
    accent('M18.5 28h3.8a3.2 3.2 0 0 0 3.2-3.2V9 M21 13.5 25.5 9l4.5 4.5'),
  panel: rect(4,4,24,24,3,ink,'white') + rect(8.5,9,15,8,1,teal,ice) +
    dot(10,22,1.2,ink) + dot(16,22,1.2,ink) + dot(22,22,1.2,ink),
  remote: rect(8,2,16,28,3,ink,'white') + rect(12,6,8,7,1,teal,ice) +
    dot(13.5,17.5,1.1,ink) + dot(18.5,17.5,1.1,ink) + accent('M13.5 23h5'),
  photo: rect(3,5.5,26,21,3,ink,'white') + accent('M4 22l8-8 7 7 4-4 5 5') +
    circle(21,11.5,2.5,teal,ice),
  light: ac + circle(12,23.5,5.3,ink,'white') +
    line('M12 18.2a5.3 5.3 0 1 0 0 10.6Z',ink,ice) +
    accent('M24 18v9 M20 23l4 4 4-4'),
  wind: ac + person + accent('M4 18l5 5 M4 23h5v-5 M28 18l-5 5 M28 23h-5v-5'),
  triple: line('M2.5 10 16 3.3 29.5 10 16 16.7Z M2.5 22 16 28.7 29.5 22',ink) +
    accent('M2.5 16 16 22.7 29.5 16 M12 10l4 2 4-2'),
  pollen: mesh(9,12.5,11,17.5,12) + circle(22,21,5.7,teal,ice) +
    repeat(8,i=>group('rotate('+45*i+' 22 21)',accent('M22 15.3v-2.7'))) +
    dot(21,19.7,1,ink) + dot(24,22.5,1,ink),
  // Funkcje charakterystyczne dla poszczególnych serii
  chip: rect(6,6,20,20,3,ink,'white') +
    repeat(4,i=>rotate(90*i,line('M10 2.5V6 M16 2.5V6 M22 2.5V6'))) +
    accent('M12.5 19.5C9 12 16 13 21 10.5c1 6-1.2 11.5-8.5 9Z',ice) +
    accent('M10.5 22l6.5-6'),
  uvled: rect(5,4.5,22,5,2.5,ink,'white') + line('M3 23h26 M5 27h22 M8 21v8 M16 21v8 M24 21v8') +
    accent('M9 13l-4 5 M16 13v5 M23 13l4 5'),
  sleep3: moon + repeat(3,i=>rect(17.5+i*4.5,10.5-i*3,2.6,3+i*3,1.3,'none',teal)),
  silver: mesh(11,13,13,18,15) + circle(23.5,21.5,7,teal,ice) +
    plus(23.5,21.5,3.25),
  streamer: line('M5 8h7 M1.5 15h6 M4 22h6') +
    accent('M20.5 2 10 18h6l-3.5 12 11-16h-6.3Z',ice) +
    plus(27,8.5,2.2) + plus(25,23.5,2.8),
  twoZone: ac + line('M16 19v2 M16 25v2') +
    circle(8.5,21,2.5,teal,ice) + accent('M4.5 27c0-4.3 8-4.3 8 0 M21 19l6.5 6.5 M22.5 25.5h5v-5'),
  threeZone: ac + person + accent('M9.5 18v2 M9.5 24v2 M22.5 18v2 M22.5 24v2 M4 19v5 M28 19v5'),
  ifd: line('M15 27H7a2.5 2.5 0 0 1-2.5-2.5v-17A2.5 2.5 0 0 1 7 5h17 M11 5v22 M17.5 5v4 M4.5 12.5h13 M4.5 19.5H12') + accent('M24 9 15 21h6l-1.5 8L29 16h-6Z',ice),
  lcd: rect(4,4,24,24,2.5,ink,'white') + rect(8,8,16,13,1) + line('M12 24.5h8') +
    accent('M8.5 18l5-5 6.5 7') + dot(19.5,12.5,1.5),
  isee: ac + line('M13 15a3 3 0 0 0 6 0') +
    accent('M10 20a9 9 0 0 0 12 0 M6 23a14 14 0 0 0 20 0 M9 30h14'),
  vblock: mesh(11,12.5,12.5,17.5,14) + shield('M19.5 22l2.5 2.5 4.5-5'),
  nanoe: line('M6 15l10-9 8 7 M6 15l5 11 13-4') +
    circle(16,6,4,ink,paper) + circle(6,15,3.8,ink,paper) + circle(11,26,3.3,ink,paper) +
    drop(24,21.5,5.5) + plus(14.5,16,1.8),
  wings: line('M5 5h21 M5 5v13h8v-7a2 2 0 0 0-2-2H5 M5 14h4 M6 24l9-4 M10 28l9-4') +
    accent('M17 15C20 11 23 10 29 10 M20 19a16 16 0 0 1 9-3 M23 23a12 12 0 0 1 5-2'),
  smart: circle(20,12,4.2,ink,'white') + line('M12 26v-1c0-7.5 16-7.5 16 0v1') +
    accent('M3 11h5a3 3 0 1 0-3-3 M2 16h9 M4 21h3')
}

// Jedna siatka 32 × 32, oś w (16,16). Ramka jest wspólna dla całej serii.
// Render w 8× i redukcja do 2× dla gładkich łuków w docelowych 48 px.
function svg(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 48 48">
  <circle cx="24" cy="24" r="23" stroke="#c7dfe7" stroke-width="1" fill="${paper}"/>
  <g transform="translate(8 8)" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</g>
  </svg>`
}

// Mierzymy sam znak bez jasnego otoku. Między nimi musi pozostać co najmniej 5 px.
async function checkGeometry(data,id) {
  const {data: pixels, info} = await sharp(data).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  assert.deepEqual([info.width,info.height],[96,96],id)
  let radius = 0
  for (let y=0;y<96;y++) for (let x=0;x<96;x++) {
    const i = 4*(96*y+x)
    const r = Math.hypot(x-47.5,y-47.5)/2
    if (r >= 24) assert.ok(pixels[i+3] < 25,id)
    if (r < 22 && pixels[i+1] < 185) radius = Math.max(radius,r)
  }
  assert.ok(radius >= 13.5 && radius <= 17.5, id+' – sprawdź wielkość znaku i odstęp od obwódki')
}

async function generate() {
  const file = path.join(__dirname,'..','crm-air-mail-v1.js')
  const src = fs.readFileSync(file,'utf8')
  const marker = / const icons=(\{[\s\S]*?\n \})\n/
  const [,before] = src.match(marker)
  const ids = Object.keys(JSON.parse(before))
  assert.deepEqual(Object.keys(pictograms).sort(),[...ids].sort())
  const entries = []
  const unique = new Set()
  for (const id of ids) {
    const data = await sharp(Buffer.from(svg(pictograms[id]))).resize(96,96)
      .png({palette:true,colours:128,quality:99,dither:0,compressionLevel:9,effort:8}).toBuffer()
    await checkGeometry(data,id)
    const encoded = data.toString('base64')
    assert.ok(!unique.has(encoded),'Powtórzony znak: '+id)
    unique.add(encoded)
    entries.push('  "' + id + '": "data:image/png;base64,' + encoded + '"')
  }
  const after = '{\n' + entries.join(',\n') + '\n }'
  if (process.argv.includes('--check')) {
    assert.ok(before === after, 'Uruchom node tools/air-icons.cjs, aby odświeżyć ikony.')
  } else {
    fs.writeFileSync(file,src.replace(before,after))
  }
  console.log(ids.length + ' ikon, ' + after.length + ' bajtów w module ofert.')
}
generate().catch(error=>{console.error(error);process.exitCode=1})
