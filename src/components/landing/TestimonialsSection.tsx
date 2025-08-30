import { Star, Quote } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const testimonials = [
  {
    name: 'Sarah Johnson',
    country: 'Nepal',
    university: 'Harvard University',
    program: 'Computer Science',
    score: 'IELTS 8.5',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20headshot%20of%20young%20Nepalese%20woman%20student%2C%20confident%20smile%2C%20graduation%20cap%2C%20university%20background%2C%20natural%20lighting%2C%20photorealistic%20portrait&image_size=square',
    testimonial: 'Bravo International transformed my dreams into reality. Their IELTS preparation was exceptional, and the university application guidance was invaluable. I never thought I could get into Harvard!',
    rating: 5
  },
  {
    name: 'Rajesh Patel',
    country: 'India',
    university: 'University of Toronto',
    program: 'Engineering',
    score: 'TOEFL 110',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20headshot%20of%20young%20Indian%20man%20student%2C%20confident%20expression%2C%20formal%20shirt%2C%20university%20campus%20background%2C%20natural%20lighting%2C%20photorealistic%20portrait&image_size=square',
    testimonial: 'The personalized attention and expert guidance I received was outstanding. From test preparation to visa processing, every step was handled professionally. Highly recommended!',
    rating: 5
  },
  {
    name: 'Maria Rodriguez',
    country: 'Philippines',
    university: 'University of Melbourne',
    program: 'Business Administration',
    score: 'IELTS 7.5',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20headshot%20of%20young%20Filipino%20woman%20student%2C%20warm%20smile%2C%20business%20attire%2C%20modern%20university%20building%20background%2C%20natural%20lighting%2C%20photorealistic%20portrait&image_size=square',
    testimonial: 'The mock tests and practice sessions were incredibly helpful. The instructors were patient and provided detailed feedback that helped me improve significantly.',
    rating: 5
  },
  {
    name: 'Ahmed Hassan',
    country: 'Bangladesh',
    university: 'University of British Columbia',
    program: 'Medicine',
    score: 'IELTS 8.0',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20headshot%20of%20young%20Bangladeshi%20man%20student%2C%20confident%20smile%2C%20medical%20coat%2C%20hospital%20or%20university%20background%2C%20natural%20lighting%2C%20photorealistic%20portrait&image_size=square',
    testimonial: 'Bravo International made my medical school dream come true. Their comprehensive support from application to visa approval was exceptional. Forever grateful!',
    rating: 5
  },
  {
    name: 'Priya Sharma',
    country: 'Nepal',
    university: 'Stanford University',
    program: 'Data Science',
    score: 'TOEFL 115',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20headshot%20of%20young%20Nepalese%20woman%20student%2C%20intelligent%20expression%2C%20casual%20academic%20attire%2C%20tech%20campus%20background%2C%20natural%20lighting%2C%20photorealistic%20portrait&image_size=square',
    testimonial: 'The quality of education and support at Bravo International is unmatched. They helped me achieve my highest TOEFL score and secure admission to my dream university.',
    rating: 5
  },
  {
    name: 'David Kim',
    country: 'South Korea',
    university: 'MIT',
    program: 'Artificial Intelligence',
    score: 'IELTS 8.5',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20headshot%20of%20young%20Korean%20man%20student%2C%20focused%20expression%2C%20tech%20casual%20wear%2C%20modern%20university%20lab%20background%2C%20natural%20lighting%2C%20photorealistic%20portrait&image_size=square',
    testimonial: 'From the initial consultation to getting my student visa, the entire process was smooth and well-guided. The team truly cares about student success.',
    rating: 5
  }
]

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Student Success Stories
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Hear from our successful students who achieved their dreams of studying abroad 
            with our expert guidance and support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-orange-50 to-purple-50 rounded-xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group relative overflow-hidden"
            >
              <div className="absolute top-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity duration-300">
                <Quote className="w-12 h-12 text-orange-500" />
              </div>
              
              <div className="flex items-center mb-4">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-white shadow-md"
                />
                <div>
                  <h3 className="font-bold text-gray-900">{testimonial.name}</h3>
                  <p className="text-sm text-gray-600">{testimonial.country}</p>
                  <div className="flex items-center mt-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                </div>
              </div>
              
              <blockquote className="text-gray-700 mb-4 italic leading-relaxed">
                "{testimonial.testimonial}"
              </blockquote>
              
              <div className="border-t border-gray-200 pt-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">University:</span>
                    <p className="font-semibold text-gray-900 truncate">{testimonial.university}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Score:</span>
                    <p className="font-semibold text-orange-600">{testimonial.score}</p>
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-gray-500">Program:</span>
                  <p className="font-semibold text-purple-600">{testimonial.program}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-orange-500 to-purple-600 rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">
              Ready to Write Your Success Story?
            </h3>
            <p className="mb-6 max-w-2xl mx-auto opacity-90">
              Join thousands of successful students who have achieved their international education dreams. 
              Your journey to success starts here.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register">
                <Button size="lg" variant="secondary" className="bg-white text-orange-600 hover:bg-gray-100 px-8">
                  Start Your Journey
                </Button>
              </Link>
              <Link href="/gallery">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-8">
                  View More Stories
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-500 mb-2">5000+</div>
              <div className="text-gray-600">Students Guided</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">95%</div>
              <div className="text-gray-600">Success Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-500 mb-2">50+</div>
              <div className="text-gray-600">Countries</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">15+</div>
              <div className="text-gray-600">Years Experience</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}