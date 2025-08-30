import { Quote, Award, Users, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function DirectorMessageSection() {
  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="relative z-10">
              <img
                src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20portrait%20of%20middle-aged%20South%20Asian%20education%20director%20in%20formal%20business%20suit%2C%20confident%20smile%2C%20office%20background%20with%20certificates%20and%20awards%2C%20warm%20lighting%2C%20photorealistic%20style&image_size=portrait_4_3"
                alt="Director of Bravo International"
                className="rounded-2xl shadow-2xl w-full h-auto"
              />
            </div>
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-r from-purple-500 to-orange-600 rounded-full opacity-20 animate-pulse"></div>
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-r from-orange-500 to-purple-600 rounded-full opacity-20 animate-pulse delay-1000"></div>
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Quote className="w-8 h-8 text-orange-500" />
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
                  A Message from Our Director
                </h2>
              </div>
              
              <blockquote className="text-lg text-gray-700 leading-relaxed italic border-l-4 border-orange-500 pl-6">
                "At Bravo International, we believe that every student deserves the opportunity to pursue their dreams, 
                regardless of their background or circumstances. Over the past 15 years, we have dedicated ourselves to 
                providing world-class education consulting services that transform lives and open doors to global opportunities."
              </blockquote>
              
              <blockquote className="text-lg text-gray-700 leading-relaxed italic border-l-4 border-purple-600 pl-6">
                "Our success is measured not just by the number of students we've helped, but by the impact we've made 
                on their lives and communities. Every success story motivates us to continue our mission of making 
                international education accessible to all."
              </blockquote>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center mb-4">
                <img
                  src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20headshot%20of%20middle-aged%20South%20Asian%20man%20in%20business%20suit%2C%20warm%20smile%2C%20confident%20expression%2C%20office%20background%2C%20natural%20lighting%2C%20photorealistic%20portrait&image_size=square"
                  alt="Dr. Rajesh Kumar"
                  className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-orange-500"
                />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Dr. Rajesh Kumar</h3>
                  <p className="text-orange-600 font-semibold">Founder & Director</p>
                  <p className="text-sm text-gray-600">PhD in Education, 15+ Years Experience</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="text-center">
                  <Users className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                  <div className="text-lg font-bold text-gray-900">5000+</div>
                  <div className="text-xs text-gray-600">Students Guided</div>
                </div>
                <div className="text-center">
                  <Award className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <div className="text-lg font-bold text-gray-900">50+</div>
                  <div className="text-xs text-gray-600">Awards Won</div>
                </div>
                <div className="text-center">
                  <Globe className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                  <div className="text-lg font-bold text-gray-900">25+</div>
                  <div className="text-xs text-gray-600">Countries</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-900">Our Commitment to Excellence</h3>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-700">Personalized guidance tailored to each student's unique goals and aspirations</span>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-700">Comprehensive support from test preparation to visa approval and beyond</span>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-700">Transparent processes with regular updates and clear communication</span>
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-gray-700">Continuous innovation in our teaching methods and service delivery</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/auth/register">
                <Button size="lg" className="bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 text-white px-8">
                  Start Your Journey Today
                </Button>
              </Link>
              <Link href="#contact">
                <Button variant="outline" size="lg" className="border-orange-500 text-orange-600 hover:bg-orange-50 px-8">
                  Schedule a Consultation
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-16 bg-white rounded-2xl p-8 shadow-lg">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Why Choose Bravo International?
            </h3>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Our proven track record and commitment to student success sets us apart in the education consulting industry.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Proven Excellence</h4>
              <p className="text-gray-600">15+ years of experience with a 95% success rate in student placements and visa approvals.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Expert Team</h4>
              <p className="text-gray-600">Certified counselors and experienced instructors dedicated to your academic success.</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Global Network</h4>
              <p className="text-gray-600">Strong partnerships with universities and institutions worldwide for better opportunities.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}