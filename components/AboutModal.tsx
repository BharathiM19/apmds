import React from 'react';

interface AboutModalProps {
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ onClose }) => {
  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 text-gray-300 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
            About This Project
          </h2>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="space-y-6 prose prose-invert prose-p:text-gray-300 prose-h3:text-gray-100">
          <section>
            <h3>Introduction</h3>
            <p>
              Accurate pronunciation is key to effective communication, yet many language learners struggle despite knowing grammar and vocabulary. Existing tools lack support for regional languages and personalized feedback. This project introduces a free, web-based application that uses speech recognition to assess and improve pronunciation in English and regional languages.
            </p>
          </section>

          <section>
            <h3>Need & Scope</h3>
            <p>
              There is a growing demand for tools that help improve pronunciation, as clear speech is essential for effective communication. Many learners struggle with pronunciation despite knowing vocabulary and grammar. Existing tools mainly focus on global languages and lack support for regional language learners. Personalized, real-time feedback is rarely available in free, open-source platforms. This project aims to fill that gap by providing an accessible web-based system for automatic pronunciation mistake detection in both English and regional languages.
            </p>
          </section>

          <section>
            <h3>Societal Benefits</h3>
            <p>
                This project offers several societal benefits by improving the way people learn and practice pronunciation. It enhances communication skills, particularly for non-native speakers, making interactions in academic, professional, and social environments more effective. By supporting both English and regional languages, the tool also contributes to language preservation and cultural inclusion. As a free and open-source solution, it ensures accessibility for learners from all backgrounds, removing financial and technical barriers.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
