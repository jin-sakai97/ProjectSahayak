'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, CheckCircle, Zap, Shield, Target, Users } from 'lucide-react'
import { PremiumButton } from '@/components/ui/premium-button'
import { PremiumCard } from '@/components/ui/premium-card'
import { Footer } from '@/components/Footer'
import { FlipLink } from '@/components/ui/text-effect-flipper'

const features = [
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Smart Matching",
    description: "AI-powered algorithm finds schemes you're most likely to qualify for"
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: "Verified Schemes",
    description: "All schemes are verified and updated with latest requirements"
  },
  {
    icon: <Target className="w-6 h-6" />,
    title: "Personalized Results",
    description: "Get recommendations based on your specific profile and needs"
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Expert Support",
    description: "Our team helps you navigate complex application processes"
  }
]

const stats = [
  { number: "10,000+", label: "Schemes Available" },
  { number: "50,000+", label: "Success Stories" },
  { number: "₹100Cr+", label: "Benefits Claimed" },
  { number: "99%", label: "Accuracy Rate" }
]

export default function HomePage() {
  return (
    <div className="min-h-screen">
                   {/* Hero Section */}
             <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-slate-50 min-h-screen flex items-center pt-32">
               {/* Subtle Background Elements */}
               <div className="absolute inset-0">
                 <motion.div
                   className="absolute top-20 left-10 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl"
                   animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
                   transition={{ duration: 20, repeat: Infinity }}
                 />
                 <motion.div
                   className="absolute bottom-20 right-10 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl"
                   animate={{ x: [0, -80, 0], y: [0, 40, 0] }}
                   transition={{ duration: 25, repeat: Infinity }}
                 />
               </div>

               <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                 {/* Main Heading with FlipLink Text Flipper Effect */}
                 <motion.div
                   initial={{ opacity: 0, y: 30 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8 }}
                   className="mb-16"
                 >
                   <h1 className="text-6xl md:text-8xl font-display font-bold leading-tight mb-12 text-gray-900">
                     Find Government Benefits You Deserve
                   </h1>
                   
                   <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
                     Discover and apply to government schemes tailored for you. 
                     Our AI-powered platform makes finding benefits simple and fast.
                   </p>
                 </motion.div>

                 {/* CTA Buttons */}
                 <motion.div
                   initial={{ opacity: 0, y: 30 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8, delay: 0.2 }}
                   className="flex flex-col sm:flex-row gap-8 justify-center items-center mb-20"
                 >
                   <Link href="/quiz">
                     <PremiumButton size="xl" icon={<ArrowRight />}>
                       Check Your Eligibility
                     </PremiumButton>
                   </Link>
                   
                   <Link href="/dashboard">
                     <motion.button
                       whileHover={{ scale: 1.05 }}
                       className="px-10 py-5 text-lg font-medium text-gray-700 border-2 border-gray-300 rounded-xl hover:bg-gray-100 hover:border-gray-400 transition-all duration-300"
                     >
                       Explore Dashboard
                     </motion.button>
                   </Link>
                 </motion.div>

                 {/* Stats */}
                 <motion.div
                   initial={{ opacity: 0, y: 30 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8, delay: 0.4 }}
                   className="grid grid-cols-2 md:grid-cols-4 gap-10 max-w-5xl mx-auto"
                 >
                   {stats.map((stat, index) => (
                     <motion.div
                       key={stat.label}
                       initial={{ scale: 0 }}
                       animate={{ scale: 1 }}
                       transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                       className="text-center"
                     >
                       <div className="text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent mb-3">
                         {stat.number}
                       </div>
                       <div className="text-gray-600 font-medium text-lg">{stat.label}</div>
                     </motion.div>
                   ))}
                 </motion.div>
               </div>
             </section>

                   {/* Features Section */}
             <section className="py-32 bg-gray-50">
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                 <motion.div
                   initial={{ opacity: 0, y: 30 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8 }}
                   className="text-center mb-20"
                 >
                   <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-8">
                     Why Choose <span className="gradient-text">SchemeMatch</span>?
                   </h2>
                   <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                     We're revolutionizing how people discover and access government benefits
                   </p>
                 </motion.div>

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <PremiumCard>
            <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center text-white mb-6 mx-auto">
                      {feature.icon}
              </div>
                    <h3 className="text-xl font-display font-semibold text-gray-900 mb-4">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
              </p>
            </div>
                </PremiumCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

                   {/* How It Works Section */}
             <section className="py-32">
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                 <motion.div
                   initial={{ opacity: 0, y: 30 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8 }}
                   className="text-center mb-20"
                 >
                   <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-8">
                     How It <span className="gradient-text">Works</span>
                   </h2>
                   <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                     Getting your benefits is just three simple steps away
                   </p>
                 </motion.div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              {
                step: "01",
                title: "Take Our Quick Quiz",
                description: "Answer a few questions about your background, income, and needs. Our smart algorithm analyzes your profile.",
              },
              {
                step: "02", 
                title: "Get Personalized Matches",
                description: "Receive a curated list of government schemes you're eligible for, ranked by relevance and benefit amount.",
              },
              {
                step: "03",
                title: "Apply with Confidence",
                description: "Follow our step-by-step checklist and apply directly to the schemes with all required documents.",
              }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="relative"
              >
                <div className="text-center">
                  <div className="text-6xl font-display font-bold gradient-text mb-6">
                    {item.step}
              </div>
                  <h3 className="text-2xl font-display font-semibold text-gray-900 mb-4">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {item.description}
              </p>
            </div>

                {/* Connecting Line */}
                {index < 2 && (
                  <div className="hidden md:block absolute top-8 -right-6 w-12 h-0.5 bg-gradient-to-r from-primary to-secondary" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

                   {/* CTA Section */}
             <section className="py-32 bg-gradient-to-br from-gray-100 to-slate-100">
               <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
                 <motion.div
                   initial={{ opacity: 0, y: 30 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8 }}
                   className="space-y-8"
                 >
                   <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900">
                     Ready to Discover Your <span className="gradient-text">Benefits</span>?
                   </h2>
                   <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                     Join thousands of Indians who have successfully claimed government benefits through our platform
                   </p>
                   
                   <div className="pt-4">
                     <Link href="/quiz">
                       <PremiumButton size="xl" icon={<ArrowRight />}>
                         Start Your Journey Today
                       </PremiumButton>
                     </Link>
                   </div>
                 </motion.div>
               </div>
             </section>

      {/* Footer */}
      <Footer />
    </div>
  )
}
