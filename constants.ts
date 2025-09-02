import { Language } from './types';

export const LANGUAGES: Language[] = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'kn-IN', name: 'Kannada' },
  { code: 'ta-IN', name: 'Tamil' },
  { code: 'fr-FR', name: 'French' },
];

export const SENTENCES: Record<string, string[]> = {
  'en-US': [
    "The quick brown fox jumps over the lazy dog.",
    "She sells seashells by the seashore.",
    "Peter Piper picked a peck of pickled peppers.",
    "How much wood would a woodchuck chuck if a woodchuck could chuck wood?",
    "A proper cup of coffee from a proper copper coffee pot.",
  ],
  'es-ES': [
    "El rápido zorro marrón salta sobre el perro perezoso.",
    "Tres tristes tigres tragaban trigo en un trigal.",
    "Camarón caramelo, caramelo camarón.",
    "El perro de San Roque no tiene rabo porque Ramón Ramírez se lo ha cortado.",
    "Busco al vasco bizco que come quesos.",
  ],
  'hi-IN': [
    "समझ समझ के समझ को समझो, समझ समझना भी एक समझ है।",
    "कच्चा पापड़, पक्का पापड़।",
    "पके पेड़ पर पका पपीता, पका पेड़ या पका पपीता।",
    "जो जो को खोजो तो तो मिलत, जो जो खोजे सो सो न मिलत।",
    "नदी किनारे किराने की दुकान है।",
  ],
   'kn-IN': [
    "ಕಾಗೆ ಪುಕ್ಕ ಗುಬ್ಬಿ ಪುಕ್ಕ.",
    "ಬೆಂಗಳೂರು ಕರ್ನಾಟಕದ ರಾಜಧಾನಿ.",
    "ಅರಮನೆ ನೋಡಲು ತುಂಬಾ ಸುಂದರವಾಗಿತ್ತು.",
    "ನಾಳೆ ನಮ್ಮ ಶಾಲೆಯಲ್ಲಿ ವಾರ್ಷಿಕೋತ್ಸವವಿದೆ.",
    "ಮಳೆಗಾಲದಲ್ಲಿ ಹಸಿರು ಎಲ್ಲೆಡೆ ಕಂಗೊಳಿಸುತ್ತದೆ."
  ],
  'ta-IN': [
    "யார் தைத்த சட்டை இது? என் தாத்தா தைத்த சட்டை.",
    "தமிழ் எங்கள் உயிருக்கு நேர்.",
    "சென்னை தமிழ்நாட்டின் தலைநகரம் ஆகும்.",
    "வாழைப்பழம் உடலுக்கு நல்லது.",
    "அழகான பூந்தோட்டம் ஒன்றைக் கண்டேன்."
  ],
  'fr-FR': [
    "Le renard brun et rapide saute par-dessus le chien paresseux.",
    "Les chaussettes de l'archiduchesse sont-elles sèches, archi-sèches ?",
    "Un chasseur sachant chasser doit savoir chasser sans son chien.",
    "Cinq chiens chassent six chats.",
    "Si mon tonton tond ton tonton, ton tonton sera tondu.",
  ],
};