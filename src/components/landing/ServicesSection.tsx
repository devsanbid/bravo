import { BookOpen, Globe, FileText, Users, Award, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const services = [
  {
    icon: BookOpen,
    title: 'IELTS Preparation',
    description: 'Comprehensive IELTS training with expert instructors and proven strategies to achieve your target score.',
    features: ['Speaking Practice', 'Writing Feedback', 'Mock Tests', 'Score Guarantee']
  },
  {
    icon: Globe,
    title: 'TOEFL Training',
    description: 'Complete TOEFL preparation program designed to help you excel in all four sections of the exam.',
    features: ['Interactive Lessons', 'Practice Tests', 'Performance Analytics', 'Expert Guidance']
  },
  {
    icon: FileText,
    title: 'University Admission',
    description: 'End-to-end support for university applications, from selecting the right institution to securing admission.',
    features: ['University Selection', 'Application Support', 'Document Preparation', 'Interview Prep']
  },
  {
    icon: Users,
    title: 'Visa Guidance',
    description: 'Expert assistance with visa applications and documentation to ensure a smooth approval process.',
    features: ['Document Review', 'Application Filing', 'Interview Preparation', 'Status Tracking']
  },
  {
    icon: Award,
    title: 'Career Counseling',
    description: 'Professional guidance to help you choose the right career path and educational opportunities.',
    features: ['Career Assessment', 'Goal Setting', 'Skill Development', 'Industry Insights']
  },
  {
    icon: MessageCircle,
    title: 'Ongoing Support',
    description: '24/7 support and mentorship throughout your educational journey and beyond.',
    features: ['Live Chat Support', 'Regular Check-ins', 'Progress Monitoring', 'Alumni Network']
  }
]

export default function ServicesSection() {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Our Comprehensive Services
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From test preparation to university admission, we provide end-to-end support 
            for your international education journey.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const IconComponent = service.icon
            return (
              <div
                key={index}
                className="bg-white rounded-xl border border-gray-200 p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 to-purple-600 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <IconComponent className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  {service.title}
                </h3>
                
                <p className="text-gray-600 mb-6">
                  {service.description}
                </p>
                
                <ul className="space-y-2 mb-6">
                  {service.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-sm text-gray-600">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mr-3"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <Link href="/auth/register">
                  <Button 
                    variant="outline" 
                    className="w-full border-orange-500 text-orange-600 hover:bg-orange-50 group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-purple-600 group-hover:text-white group-hover:border-transparent transition-all duration-300"
                  >
                    Get Started
                  </Button>
                </Link>
              </div>
            )
          })}
        </div>

        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-orange-50 to-purple-50 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to Start Your Journey?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Join thousands of successful students who have achieved their dreams with our expert guidance and support.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register">
                <Button size="lg" className="bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 text-white px-8">
                  Register Now
                </Button>
              </Link>
              <Link href="#contact">
                <Button variant="outline" size="lg" className="border-orange-500 text-orange-600 hover:bg-orange-50 px-8">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}