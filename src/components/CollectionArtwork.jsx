import React from 'react';
import { BookOpen, Sunrise, Heart, Bookmark, MapPin, MessagesSquare, ListChecks, CalendarDays, GraduationCap } from 'lucide-react';
import { useLanguage } from '../services/i18n';

export function collectionVariant(id) {
  return ['semail','kronoloji','belgeler','sahabeler'].includes(id)?'history':['ayetler','dualar','hadisler','esma'].includes(id)?'faith':'life';
}

export function CollectionArtwork({ variant='life', className='' }) {
  const palette=variant==='history'?['#e9dec5','#c5ac79','#927442','#f8f0dd','#b29563']:variant==='faith'?['#254c51','#608080','#b4cfbf','#e0dfb4','#8bbaa7']:['#dce9df','#9cbea5','#527d65','#f5edcc','#86ab91'];
  const [bg,hill,ink,sun,detail]=palette;
  return <svg className={`collection-artwork artwork-${variant} ${className}`} viewBox="0 0 460 300" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
    <rect width="460" height="300" fill={bg}/><circle cx="315" cy="93" r="52" fill={sun}/><circle cx="315" cy="93" r="69" stroke={ink} opacity=".18"/>
    <path d="M-20 230Q90 151 224 214Q360 146 480 217V300H-20Z" fill={hill} opacity=".6"/><path d="M0 267Q133 209 265 258Q369 207 460 246V300H0Z" fill={detail} opacity=".6"/>
    {variant==='history'?<><path d="M104 300V128C104 54 224 54 224 128V300H104Z" fill={sun}/><path d="M118 300V131C118 72 210 72 210 131V300" stroke={ink} opacity=".6"/><path d="M138 300V146C138 108 190 108 190 146V300" fill={hill}/><path d="M148 300C170 246 249 241 281 206" stroke={sun} strokeWidth="25"/><path d="M323 241V144M324 177Q282 146 277 175Q295 196 324 177M325 164Q354 128 369 151Q363 176 325 164" stroke={ink} strokeWidth="4" strokeLinejoin="round"/><path d="M303 246H348" stroke={ink} opacity=".5"/></>:variant==='faith'?<><path d="M111 256V137Q167 50 224 137V256" stroke={sun} strokeWidth="2" opacity=".6"/><path d="M124 256V142Q168 70 211 142V256" stroke={sun} opacity=".35"/><path d="M146 189Q178 176 211 190V244Q178 230 146 244V189Z" fill={sun}/><path d="M211 190Q241 175 274 189V244Q241 231 211 244V190Z" fill="#fff6df"/><path d="M211 193V246" stroke={ink}/><path d="M160 204L198 204M160 217L192 217M225 204L260 204M225 217L254 217" stroke={ink} opacity=".45" strokeWidth="2"/><path d="M83 80V92M77 86H89M360 182V194M354 188H366" stroke={sun} strokeWidth="2"/><path d="M148 257H275" stroke={sun} opacity=".55"/></>:<><path d="M174 259V107M175 216Q117 176 126 148Q164 148 175 216M174 172Q226 117 245 144Q232 182 174 172M174 128Q137 102 148 82Q177 84 174 128" stroke={ink} strokeWidth="3"/><path d="M175 216Q117 176 126 148Q164 148 175 216M174 172Q226 117 245 144Q232 182 174 172M174 128Q137 102 148 82Q177 84 174 128" fill={detail}/><path d="M142 247H209L199 283H153L142 247Z" fill={sun}/><path d="M276 247V202M276 220Q251 207 253 192Q275 195 276 220M276 210Q295 190 305 201Q296 216 276 210" stroke={ink} strokeWidth="2"/><path d="M258 242H295L289 266H264Z" fill={sun}/></>}
    <path d="M32 25H88M32 25V81M428 275H373M428 275V219" stroke={ink} opacity=".25"/><path d="M53 123Q64 113 75 123M75 123Q86 113 97 123" stroke={ink} strokeWidth="2" opacity=".6"/>
  </svg>;
}

export const toolPictures={times:MapPin,intro:BookOpen,cases:MessagesSquare,habits:ListChecks,anchors:Sunrise,curriculum:CalendarDays,quiz:GraduationCap};
export const toolDescriptions={
  times:['Gününü planla, bulunduğun şehrin vakitlerini gör.','Plan your day with the times for your city.'],
  intro:['Bir hayatı ve taşıdığı değerleri yakından tanı.','Discover a life and its enduring values.'],
  cases:['Gündelik kararlarını farklı bir gözle değerlendir.','Reflect on everyday choices from a fresh perspective.'],
  habits:['Küçük adımlarını takip et, düzenli bir ritim oluştur.','Track small steps and build a steady rhythm.'],
  anchors:['Beş vakit etrafında düşünmeye ve iyiliğe yer aç.','Make room for reflection throughout the day.'],
  curriculum:['Okumalarını ve çalışmalarını haftana yay.','Make space for reading and learning in your week.'],
  quiz:['Öğrendiklerini sorularla yeniden hatırla.','Revisit what you have learned with a quiz.']
};

export function ToolPageHeader({tool,onBack,backLabel}) {
  const {isEn,t}=useLanguage();
  const Icon=toolPictures[tool?.id]||BookOpen;
  return <div className="tool-page-intro"><button className="back-link" onClick={onBack}>{backLabel}</button><header className="professional-tool-cover"><div><span className="eyebrow"><Icon size={18}/>{t('GÜNLÜK HAYAT VE ÖĞRENME','EVERYDAY LIFE & LEARNING')}</span><h1>{tool?.title[isEn?1:0]||t('Çalışma alanı','Your study space')}</h1><p>{toolDescriptions[tool?.id]?.[isEn?1:0]}</p></div><CollectionArtwork variant={tool?.id==='times'||tool?.id==='anchors'?'faith':'life'}/></header></div>;
}
