import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Menu, X, Play, Star, Check, ArrowRight, Zap, Globe, BarChart3, Brain, Target, Trophy, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import ModernFirebaseAuth from './ModernFirebaseAuth';
import { ThemeToggle } from './ThemeToggle';

export default function LandingPage() {
  // All hooks must be called at the top level, before any conditional logic
  const { currentUser, loading, loginWithGoogle } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // useEffect must be called before any conditional returns
  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Handle redirect for authenticated users
  if (currentUser) {
    return <Navigate to="/app" replace />;
  }

  const openAuthModal = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    try {
      await loginWithGoogle();
    } catch (error) {
      // Error is handled in AuthContext with toast
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="font-sans bg-background text-foreground overflow-x-hidden min-h-screen">
      {/* Clean Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isHeaderScrolled 
          ? 'bg-white/90 backdrop-blur-md shadow-sm border-b border-gray-200' 
          : 'bg-white/80 backdrop-blur-sm'
      }`}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
                P
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">PronouncePro AI</h1>
                <p className="text-xs text-gray-600">AI Language Learning</p>
              </div>
            </div>

            <nav className="hidden lg:flex space-x-1">
              {[
                { name: 'Features', href: '#features' },
                { name: 'Languages', href: '#languages' },
                { name: 'Testimonials', href: '#testimonials' },
                { name: 'Pricing', href: '#pricing' }
              ].map((item) => (
                <Button
                  key={item.name}
                  variant="ghost"
                  className="text-gray-600 hover:text-gray-900 font-medium"
                  asChild
                >
                  <a href={item.href}>{item.name}</a>
                </Button>
              ))}
            </nav>

            <div className="flex items-center space-x-3">
              <ThemeToggle />
              <Button
                variant="ghost"
                onClick={() => openAuthModal('login')}
                className="hidden sm:flex text-gray-600 hover:text-gray-900"
              >
                Sign In
              </Button>
              <Button onClick={() => openAuthModal('signup')}>
                Start Free
              </Button>

              {/* Mobile menu button */}
              <Button 
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-white border-t border-gray-200 shadow-sm">
              <div className="px-6 py-4 space-y-1">
                {['Features', 'Languages', 'Testimonials', 'Pricing'].map((item) => (
                  <Button
                    key={item}
                    variant="ghost"
                    className="w-full justify-start text-gray-600 hover:text-gray-900"
                    onClick={() => setMobileMenuOpen(false)}
                    asChild
                  >
                    <a href={`#${item.toLowerCase()}`}>{item}</a>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="relative">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="relative z-10 text-center pt-20 pb-16">
              {/* Badge */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex justify-center mb-8"
              >
                <Badge variant="secondary" className="px-4 py-2 text-sm bg-blue-100 text-blue-700 border-blue-200">
                  <Zap className="w-4 h-4 mr-2" />
                  AI-POWERED • TRUSTED BY 100K+ LEARNERS
                </Badge>
              </motion.div>

              {/* Hero headline */}
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-4xl sm:text-5xl lg:text-7xl font-bold leading-tight mb-8 text-foreground"
              >
                Master Pronunciation
                <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  with AI Power
                </span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-lg sm:text-xl text-muted-foreground mb-12 max-w-4xl mx-auto leading-relaxed"
              >
                Revolutionary speech AI analyzes your pronunciation in real-time across{' '}
                <span className="text-blue-600 font-semibold">15+ languages</span>, 
                providing instant feedback that adapts to your learning style.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
              >
                <Button
                  size="lg"
                  onClick={() => openAuthModal('signup')}
                  className="w-full sm:w-auto hover:scale-105 transition-transform"
                >
                  Start Learning Free
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => openAuthModal('login')}
                  className="w-full sm:w-auto hover:scale-105 transition-transform"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Watch Demo
                </Button>
              </motion.div>

              {/* Debug button - remove in production */}
              <div className="mb-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGoogleSignIn}
                  disabled={authLoading}
                  className="text-xs bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100"
                >
                  🔧 Debug Google Sign-In
                </Button>
                <p className="text-xs text-gray-500 mt-2">Development only - Check console for detailed logs</p>
              </div>

              {/* Trust indicators */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-6 text-gray-500 text-sm"
              >
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>No Credit Card Required</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>7-Day Free Trial</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Cancel Anytime</span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Floating elements */}
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/4 left-4 lg:left-10 w-16 h-16 bg-blue-100 rounded-full opacity-60" 
          />
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-1/4 right-4 lg:right-10 w-12 h-12 bg-purple-100 rounded-full opacity-60" 
          />
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 lg:py-32 bg-background relative">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="text-center mb-16 lg:mb-20">
              <div className="flex justify-center mb-6">
                <Badge variant="outline" className="text-blue-600 border-blue-200">
                  NEXT-GEN FEATURES
                </Badge>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                AI That Understands How You Learn
              </h2>
              <p className="text-lg sm:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Our revolutionary speech AI combines advanced machine learning with personalized coaching.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {[
                {
                  icon: Brain,
                  title: "Neural Speech Analysis",
                  description: "Advanced AI models provide instant, precise feedback on pronunciation, rhythm, and intonation.",
                  iconBg: "bg-blue-100",
                  iconColor: "text-blue-600"
                },
                {
                  icon: Target,
                  title: "Personalized Learning",
                  description: "Adaptive algorithms create custom practice sessions based on your progress and goals.",
                  iconBg: "bg-purple-100",
                  iconColor: "text-purple-600"
                },
                {
                  icon: BarChart3,
                  title: "Real-Time Analytics",
                  description: "Detailed progress tracking with phonetic analysis and improvement metrics.",
                  iconBg: "bg-green-100",
                  iconColor: "text-green-600"
                },
                {
                  icon: Globe,
                  title: "Multi-Language Support",
                  description: "Practice in 15+ languages with native speaker models and accent training.",
                  iconBg: "bg-orange-100",
                  iconColor: "text-orange-600"
                },
                {
                  icon: Zap,
                  title: "Instant Corrections",
                  description: "Get immediate feedback with visual waveforms and pronunciation scoring.",
                  iconBg: "bg-cyan-100",
                  iconColor: "text-cyan-600"
                },
                {
                  icon: Trophy,
                  title: "Gamified Progress",
                  description: "Unlock achievements and track your journey with engaging rewards.",
                  iconBg: "bg-yellow-100",
                  iconColor: "text-yellow-600"
                }
              ].map((feature, index) => (
                <Card key={index} className="h-full border-gray-200 hover:shadow-lg transition-all duration-300 hover:scale-105">
                  <CardHeader className="pb-4">
                    <div className={`w-12 h-12 rounded-lg ${feature.iconBg} flex items-center justify-center mb-4`}>
                      <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
                    </div>
                    <CardTitle className="text-xl text-gray-900">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Languages Section */}
        <section id="languages" className="py-20 lg:py-32 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="text-center mb-16 lg:mb-20">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                Speak Any Language Like a Native
              </h2>
              <p className="text-lg sm:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Choose from our comprehensive collection of languages with native speaker models.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 lg:gap-6">
              {[
                { flag: '🇺🇸', name: 'English', speakers: '1.5B' },
                { flag: '🇪🇸', name: 'Spanish', speakers: '500M' },
                { flag: '🇫🇷', name: 'French', speakers: '280M' },
                { flag: '🇩🇪', name: 'German', speakers: '100M' },
                { flag: '🇮🇹', name: 'Italian', speakers: '65M' },
                { flag: '🇵🇹', name: 'Portuguese', speakers: '260M' },
                { flag: '🇯🇵', name: 'Japanese', speakers: '125M' },
                { flag: '🇰🇷', name: 'Korean', speakers: '77M' },
                { flag: '🇨🇳', name: 'Mandarin', speakers: '918M' },
                { flag: '🇷🇺', name: 'Russian', speakers: '258M' },
                { flag: '🇳🇱', name: 'Dutch', speakers: '24M' },
                { flag: '🇸🇪', name: 'Swedish', speakers: '10M' }
              ].map((lang, index) => (
                <Card key={index} className="text-center hover:shadow-lg transition-all duration-200 border-gray-200 hover:scale-105">
                  <CardContent className="p-4 lg:p-6">
                    <div className="text-2xl lg:text-3xl mb-3">{lang.flag}</div>
                    <h4 className="font-semibold text-gray-900 mb-1 text-sm lg:text-base">{lang.name}</h4>
                    <p className="text-xs lg:text-sm text-gray-600">{lang.speakers} speakers</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-20 lg:py-32 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="text-center mb-16 lg:mb-20">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                Loved by Learners Worldwide
              </h2>
              <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">Real results from real users</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {[
                {
                  name: "Sarah Chen",
                  role: "Business Executive",
                  text: "PronouncePro AI revolutionized my presentations. The real-time feedback helped me perfect my pronunciation for international clients.",
                  rating: 5,
                  improvement: "92% improvement"
                },
                {
                  name: "Marco Rodriguez",
                  role: "Language Student",
                  text: "Learning French became incredibly engaging. It caught errors I never knew I had and helped me sound almost native in 3 months.",
                  rating: 5,
                  improvement: "87% fluency boost"
                },
                {
                  name: "Yuki Tanaka",
                  role: "Travel Blogger",
                  text: "Being able to practice multiple languages with perfect coaching has been game-changing. The progress tracking keeps me motivated!",
                  rating: 5,
                  improvement: "5 languages mastered"
                }
              ].map((testimonial, index) => (
                <Card key={index} className="h-full border-gray-200 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <blockquote className="text-gray-900 mb-6 leading-relaxed">
                      "{testimonial.text}"
                    </blockquote>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                        <p className="text-sm text-gray-600">{testimonial.role}</p>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                        {testimonial.improvement}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 lg:py-32 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="text-center mb-16 lg:mb-20">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                Choose Your Learning Journey
              </h2>
              <p className="text-lg sm:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                Start free and upgrade when you're ready to unlock the full power of AI-driven learning
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
              {[
                {
                  name: "Starter",
                  price: "Free",
                  period: "Forever",
                  description: "Perfect for trying out the basics",
                  features: [
                    "5 minutes daily practice",
                    "Basic pronunciation feedback",
                    "3 languages available",
                    "Progress tracking"
                  ],
                  buttonText: "Start Free",
                  popular: false
                },
                {
                  name: "Pro",
                  price: "$19",
                  period: "per month",
                  description: "For serious learners who want results",
                  features: [
                    "Unlimited practice time",
                    "Advanced AI feedback",
                    "All 15+ languages",
                    "Detailed analytics",
                    "Custom exercises",
                    "Priority support"
                  ],
                  buttonText: "Start 7-Day Free Trial",
                  popular: true
                },
                {
                  name: "Enterprise",
                  price: "Custom",
                  period: "per organization",
                  description: "For teams and institutions",
                  features: [
                    "Everything in Pro",
                    "Team management",
                    "Custom branding",
                    "API access",
                    "Dedicated support",
                    "Advanced reporting"
                  ],
                  buttonText: "Contact Sales",
                  popular: false
                }
              ].map((plan, index) => (
                <div key={index} className="relative">
                  <Card className={`h-full transition-all duration-300 hover:scale-105 ${plan.popular ? 'border-blue-500 shadow-xl ring-2 ring-blue-500/20' : 'border-gray-200 hover:shadow-lg'}`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <Badge className="bg-blue-600 text-white">Most Popular</Badge>
                      </div>
                    )}
                    
                    <CardHeader className="text-center pb-4">
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      <div className="mt-4">
                        <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                        {plan.price !== "Free" && plan.price !== "Custom" && (
                          <span className="text-gray-600">/{plan.period}</span>
                        )}
                      </div>
                      <CardDescription className="mt-2">{plan.description}</CardDescription>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="space-y-3 mb-8">
                        {plan.features.map((feature, i) => (
                          <div key={i} className="flex items-center space-x-3">
                            <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span className="text-sm text-gray-600">{feature}</span>
                          </div>
                        ))}
                      </div>
                      
                      <Button
                        className="w-full"
                        variant={plan.popular ? "default" : "outline"}
                        onClick={() => openAuthModal('signup')}
                      >
                        {plan.buttonText}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 lg:py-32 bg-gradient-to-r from-blue-600 to-purple-600 bg-blue-500">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-white">
                Ready to Sound Like a Native Speaker?
              </h2>
              <p className="text-lg sm:text-xl mb-12 text-blue-100 max-w-4xl mx-auto">
                Join over 100,000 learners worldwide who are mastering pronunciation with our AI coach.
              </p>
              
              <div className="flex justify-center mb-12">
                <Button 
                  size="lg"
                  onClick={() => openAuthModal('signup')}
                  variant="secondary"
                  className="w-full sm:w-auto"
                >
                  Begin Your Journey
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-blue-100 text-sm max-w-2xl mx-auto">
                <div className="flex items-center justify-center space-x-2">
                  <Check className="w-4 h-4" />
                  <span>No Credit Card Required</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Check className="w-4 h-4" />
                  <span>7-Day Premium Trial</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Check className="w-4 h-4" />
                  <span>Cancel Anytime</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-background border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-16 lg:py-20">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-1 sm:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold">
                  P
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">PronouncePro AI</h3>
                  <p className="text-muted-foreground text-sm">AI Language Learning</p>
                </div>
              </div>
              <p className="text-muted-foreground mb-6 max-w-md">
                Revolutionizing language learning with AI-powered pronunciation coaching.
              </p>
            </div>
            
            {[
              {
                title: 'Product',
                links: ['Features', 'Languages', 'Pricing', 'API']
              },
              {
                title: 'Company',
                links: ['About', 'Blog', 'Careers', 'Contact']
              }
            ].map((section, i) => (
              <div key={i}>
                <h4 className="text-foreground font-semibold mb-4">{section.title}</h4>
                <ul className="space-y-3">
                  {section.links.map((link, j) => (
                    <li key={j}>
                      <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="border-t border-border pt-8 text-center text-muted-foreground text-sm">
            © 2024 PronouncePro AI. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <ModernFirebaseAuth
            onClose={() => setAuthModalOpen(false)}
            defaultMode={authMode}
          />
        </div>
      )}
    </div>
  );
}