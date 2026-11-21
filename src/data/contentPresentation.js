// Both the original Turkish data and English overlays use these display fields.
export function moodSpeech(mood, lang = 'tr') {
  return `${mood.title}. ${mood.content} ${lang === 'en' ? 'Advice:' : 'Tavsiye:'} ${mood.advice}`;
}

export function presentQuranVerse(verse) {
  return {
    ...verse,
    surah: verse.surah ?? verse.surahVerse,
    title: verse.title ?? verse.theme,
    tafsirNote: verse.tafsirNote ?? verse.tafsir,
  };
}

export function presentSocialRole(role) {
  return {
    ...role,
    role: role.role ?? role.roleTitle,
    sahabeModel: role.sahabeModel ?? role.sahabeExample,
  };
}

export function presentPropheticLetter(letter) {
  return {
    ...letter,
    title: letter.title ?? letter.recipient,
    year: letter.year ?? letter.date,
    diplomaticPrinciple: letter.diplomaticPrinciple ?? letter.diplomaticLesson,
  };
}
