import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Globe, 
  Check, 
  Star, 
  TrendingUp,
  Users,
  BookOpen
} from 'lucide-react';
import { LanguageService, LanguageConfig } from '../services/firebaseDataService';

interface LanguageSelectorProps {
  selectedLanguage?: string;
  onLanguageSelect: (languageCode: string) => void;
  showStats?: boolean;
  className?: string;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageSelect,
  showStats = true,
  className = ''
}) => {
  const [languages, setLanguages] = useState<LanguageConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredLanguage, setHoveredLanguage] = useState<string | null>(null);

  useEffect(() => {
    loadLanguages();
  }, []);

  const loadLanguages = async () => {
    try {
      const availableLanguages = await LanguageService.getAvailableLanguages();
      setLanguages(availableLanguages);
    } catch (error) {
      console.error('Error loading languages:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-700 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getDifficultyStars = (difficulty: string) => {
    const stars = difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 2 : 3;
    return Array.from({ length: 3 }, (_, i) => (
      <Star 
        key={i} 
        className={`w-3 h-3 ${i < stars ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ));
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Globe className="w-5 h-5" />
            <span>Select Language</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-lg h-32"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Globe className="w-5 h-5" />
          <span>Select Language</span>
        </CardTitle>
        <p className="text-sm text-gray-600">
          Choose your target language for practice and challenges
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {languages.map((language) => (
              <motion.div
                key={language.code}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="relative"
                onHoverStart={() => setHoveredLanguage(language.code)}
                onHoverEnd={() => setHoveredLanguage(null)}
              >
                <Button
                  variant={selectedLanguage === language.code ? "default" : "outline"}
                  className={`
                    w-full h-auto p-0 overflow-hidden transition-all duration-200
                    ${selectedLanguage === language.code 
                      ? 'ring-2 ring-blue-500 ring-offset-2' 
                      : 'hover:shadow-md'
                    }
                  `}
                  onClick={() => onLanguageSelect(language.code)}
                >
                  <div className="w-full p-4 text-left">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{language.flag}</span>
                        <div>
                          <h3 className="font-semibold text-sm">{language.name}</h3>
                          <div className="flex items-center space-x-1 mt-1">
                            {getDifficultyStars(language.difficulty)}
                          </div>
                        </div>
                      </div>
                      {selectedLanguage === language.code && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="bg-blue-500 text-white rounded-full p-1"
                        >
                          <Check className="w-3 h-3" />
                        </motion.div>
                      )}
                    </div>

                    {/* Difficulty Badge */}
                    <Badge 
                      variant="outline" 
                      className={`text-xs mb-3 ${getDifficultyColor(language.difficulty)}`}
                    >
                      {language.difficulty}
                    </Badge>

                    {/* Stats */}
                    {showStats && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-gray-600">
                          <div className="flex items-center space-x-1">
                            <BookOpen className="w-3 h-3" />
                            <span>Phonemes</span>
                          </div>
                          <span className="font-medium">{language.phonemes.length}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-600">
                          <div className="flex items-center space-x-1">
                            <TrendingUp className="w-3 h-3" />
                            <span>Challenges</span>
                          </div>
                          <span className="font-medium">
                            {language.challenges.words.length + 
                             language.challenges.phrases.length + 
                             language.challenges.tongueTwisters.length}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Hover Details */}
                    <AnimatePresence>
                      {hoveredLanguage === language.code && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 pt-3 border-t border-gray-200"
                        >
                          <div className="text-xs text-gray-600 space-y-1">
                            <div>Words: {language.challenges.words.length}</div>
                            <div>Phrases: {language.challenges.phrases.length}</div>
                            <div>Tongue Twisters: {language.challenges.tongueTwisters.length}</div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Selected Language Info */}
        {selectedLanguage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200"
          >
            <div className="flex items-center space-x-2 mb-2">
              <Check className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-blue-900">
                Selected: {languages.find(l => l.code === selectedLanguage)?.name}
              </span>
            </div>
            <p className="text-sm text-blue-700">
              You'll receive daily challenges and mini-games in this language. 
              You can change this anytime in your settings.
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
};

export default LanguageSelector;