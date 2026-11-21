import React from 'react';
import { BookOpen, Sprout, Gamepad2, Puzzle, Lightbulb, Heart, MessagesSquare, Compass, Star } from 'lucide-react';

const pictures = { kissalar:BookOpen, ogren:Sprout, oyna:Gamepad2, '32farz':Star, kahramanlar:Compass, senaryolar:MessagesSquare, eslestirme:Puzzle, bilmeceler:Lightbulb, gorevler:Heart };
export function KidsActivityArt({ kind='kissalar', className='' }) {
  const Icon=pictures[kind]||BookOpen;
  return <svg className={`kids-activity-art ${className}`} viewBox="0 0 200 140" fill="none" aria-hidden="true">
    <path d="M33 104C10 78 28 35 57 32C70 5 124 13 143 35C177 29 192 62 176 90C178 121 133 132 113 121C75 143 42 130 33 104Z" fill="currentColor" opacity=".12"/>
    <circle cx="149" cy="30" r="8" fill="#FFC85F"/><path d="M37 31V43M31 37H43" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".65"/>
    <path d="M162 96L166 105L176 106L169 113L171 123L162 118L153 123L155 113L148 106L158 105Z" fill="#FFC85F"/>
    <rect x="60" y="36" width="84" height="80" rx="23" transform="rotate(-9 102 76)" fill="currentColor" opacity=".2"/>
    <rect x="55" y="30" width="84" height="80" rx="23" fill="white"/>
    <Icon x="74" y="46" width="47" height="47" strokeWidth="1.8"/>
    <circle cx="37" cy="100" r="5" fill="currentColor" opacity=".5"/><path d="M57 121H136" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".15"/>
  </svg>;
}

export function KidsGardenScene() {
  return <svg className="kids-garden-scene" viewBox="0 0 500 350" fill="none" aria-hidden="true">
    <circle cx="293" cy="173" r="153" fill="#C6E7EF"/>
    <g stroke="#E8AC35" strokeWidth="4" strokeLinecap="round"><path d="M383 23V13M423 40L431 32M440 77H451M423 113L432 122M345 38L337 30M329 76H317"/></g>
    <circle cx="383" cy="75" r="35" fill="#FFD16D"/>
    <path d="M370 74V78M394 74V78" stroke="#805E36" strokeWidth="4" strokeLinecap="round"/><path d="M375 88Q383 96 391 88" stroke="#805E36" strokeWidth="3" strokeLinecap="round"/>
    <path d="M107 72C105 60 116 51 127 54C129 35 157 35 162 52C177 47 189 60 186 72H107Z" fill="white"/>
    <path d="M296 137C294 123 308 114 319 119C322 97 350 98 355 115C370 111 382 122 379 137H296Z" fill="white" opacity=".85"/>
    <path d="M35 299Q123 204 250 278Q367 206 480 298V332H35V299Z" fill="#A4D6B5"/>
    <path d="M40 323Q207 250 468 318V342H40V323Z" fill="#74B497"/>
    <path d="M340 269C340 235 340 208 339 169" stroke="#98764F" strokeWidth="12" strokeLinecap="round"/>
    <path d="M339 219L315 196M341 205L362 181" stroke="#98764F" strokeWidth="7" strokeLinecap="round"/>
    <circle cx="337" cy="155" r="42" fill="#57AA8A"/><circle cx="303" cy="175" r="29" fill="#76BE94"/><circle cx="368" cy="172" r="33" fill="#459976"/>
    <circle cx="319" cy="149" r="7" fill="#FFCC77"/><circle cx="355" cy="169" r="6" fill="#FFB3A0"/><circle cx="306" cy="183" r="6" fill="#FFCC77"/>
    <g transform="rotate(-8 185 230)"><path d="M88 183Q139 164 190 193Q239 166 291 184V294Q239 277 190 306Q140 277 88 294V183Z" fill="#6276BB"/><path d="M98 173Q147 161 190 187Q235 161 281 174V282Q239 270 190 296Q144 270 98 282V173Z" fill="#FFF9EC"/><path d="M190 188V294" stroke="#E4D4BB" strokeWidth="3"/><path d="M114 199Q145 193 173 209M114 218Q145 212 173 228M114 237Q145 231 162 240" stroke="#C7BBA7" strokeWidth="4" strokeLinecap="round"/><path d="M211 210Q223 196 235 209Q250 195 258 209Q263 222 235 240Q208 222 211 210Z" fill="#EE9A85"/><path d="M212 260Q238 251 265 254" stroke="#C7BBA7" strokeWidth="4" strokeLinecap="round"/></g>
    <g><path d="M177 100C177 86 200 79 214 90C224 90 231 98 229 109C217 120 188 117 177 100Z" fill="#EFA17C"/><path d="M210 96Q201 90 192 96Q201 108 210 96Z" fill="#F7C399"/><circle cx="218" cy="97" r="2" fill="#735344"/><path d="M229 100L239 104L228 108" fill="#DBA33E"/><path d="M179 98L165 85L165 106Z" fill="#DB8D69"/></g>
    <g stroke="#478F73" strokeWidth="3" strokeLinecap="round"><path d="M68 309V282M431 310V283M399 323V307"/></g>
    <g fill="#ED9F9D"><circle cx="68" cy="276" r="8"/><circle cx="60" cy="282" r="8"/><circle cx="76" cy="282" r="8"/><circle cx="68" cy="289" r="8"/></g><circle cx="68" cy="282" r="5" fill="#FFD173"/>
    <g fill="#F7CE72"><circle cx="431" cy="277" r="7"/><circle cx="424" cy="283" r="7"/><circle cx="438" cy="283" r="7"/><circle cx="431" cy="290" r="7"/></g><circle cx="431" cy="283" r="4" fill="#CE9358"/>
    <path d="M399 301L402 307L409 308L404 313L405 320L399 317L393 320L394 313L389 308L396 307Z" fill="#E7B5CE"/>
    <path d="M80 135L84 144L94 145L86 151L88 161L80 155L72 161L74 151L67 145L77 144Z" fill="#EBC674"/>
  </svg>;
}
