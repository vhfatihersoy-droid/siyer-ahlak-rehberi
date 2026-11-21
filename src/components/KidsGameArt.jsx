import React from 'react';
import { ShieldCheck, Compass, BookOpen, Cat, House, Smile, Puzzle, Search, Heart, Pencil, Droplets, Soup, Blocks, Flower2, Hand, MessagesSquare, Sprout, Gift, Star } from 'lucide-react';

const symbols = { mp1:ShieldCheck, mp2:Compass, mp3:BookOpen, mp4:Cat, mp5:House, mp6:Smile, sc1:Pencil, sc2:Smile, sc3:Droplets, sc4:Soup, sc5:Blocks, sc6:Flower2, senaryolar:MessagesSquare, eslestirme:Puzzle, bilmeceler:Search, gorevler:Heart, home:House, nature:Sprout, friends:Gift };

export function GameToken({ kind, className='' }) {
  const Icon=symbols[kind]||Star;
  return <svg className={`game-token ${className}`} viewBox="0 0 120 110" fill="none" aria-hidden="true"><ellipse cx="60" cy="98" rx="33" ry="5" fill="currentColor" opacity=".09"/><path d="M19 46C13 22 40 9 62 19C87 4 111 30 98 52C115 82 80 100 59 88C31 104 7 74 19 46Z" fill="currentColor" opacity=".14"/><rect x="29" y="25" width="65" height="62" rx="19" fill="white" transform="rotate(-8 60 55)"/><Icon x="38" y="34" width="44" height="44" strokeWidth="1.8"/><path d="M101 14V24M96 19H106" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><circle cx="17" cy="86" r="5" fill="#F4C55E"/></svg>;
}

export function GameScene({ kind='bilmeceler', className='' }) {
  const Icon=symbols[kind]||Search;
  return <svg className={`game-scene ${className}`} viewBox="0 0 480 270" fill="none" aria-hidden="true">
    <rect width="480" height="270" rx="24" fill="currentColor" opacity=".07"/>
    <circle cx="376" cy="59" r="30" fill="#FFD170"/><path d="M365 60Q376 72 387 60" stroke="#A17338" strokeWidth="3" strokeLinecap="round"/>
    <path d="M33 69C32 57 46 51 55 56C61 36 85 43 86 56C100 52 109 61 107 69Z" fill="white"/><path d="M310 111C308 99 319 90 330 95C332 75 359 76 363 94C375 90 387 102 383 111Z" fill="white"/>
    <path d="M0 220Q110 157 218 219Q343 149 480 221V270H0Z" fill="currentColor" opacity=".1"/><path d="M0 256Q155 211 271 251Q385 219 480 250V270H0Z" fill="currentColor" opacity=".12"/>
    <path d="M58 228V172M58 196L43 181M58 205L76 188" stroke="#79997A" strokeWidth="5" strokeLinecap="round"/><circle cx="55" cy="155" r="29" fill="#9BC6A9"/><circle cx="78" cy="173" r="20" fill="#76B693"/>
    <ellipse cx="248" cy="230" rx="90" ry="12" fill="currentColor" opacity=".09"/>
    <rect x="151" y="54" width="183" height="165" rx="33" fill="currentColor" opacity=".17" transform="rotate(-8 240 135)"/>
    <rect x="148" y="47" width="177" height="165" rx="33" fill="white"/><rect x="159" y="58" width="155" height="143" rx="25" stroke="currentColor" strokeWidth="2" strokeDasharray="4 7" opacity=".2"/>
    <Icon x="188" y="81" width="98" height="98" strokeWidth="1.5"/>
    <path d="M348 181L354 194L369 196L358 206L360 221L348 214L335 221L338 206L327 196L342 194Z" fill="#F5C65D"/>
    <path d="M115 111V127M107 119H123" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity=".5"/><circle cx="403" cy="210" r="6" fill="#EDADAF"/><path d="M402 250V231" stroke="#79997A" strokeWidth="3"/><path d="M392 232Q401 217 412 232Q402 246 392 232" fill="#EDADAF"/>
  </svg>;
}

export function ChoiceSymbol({ index, correct, wrong }) {
  return <span className={`choice-symbol ${correct?'symbol-correct':wrong?'symbol-retry':''}`} aria-hidden="true">{correct?<Star fill="currentColor"/>:wrong?<Hand/>:<span>{String.fromCharCode(65+index)}</span>}</span>;
}
