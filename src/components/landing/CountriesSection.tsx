import { MapPin, GraduationCap, DollarSign, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const countries = [
  {
    name: 'United States',
    flag: '🇺🇸',
    universities: '4,000+',
    avgCost: '$30,000-60,000',
    duration: '4 years',
    highlights: ['Top-ranked universities', 'Research opportunities', 'Diverse programs', 'Post-study work visa'],
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Modern%20American%20university%20campus%20with%20iconic%20buildings%2C%20students%20walking%20on%20green%20lawns%2C%20autumn%20colors%2C%20bright%20sunny%20day%2C%20photorealistic%20style&image_size=landscape_4_3'
  },
  {
    name: 'United Kingdom',
    flag: '🇬🇧',
    universities: '130+',
    avgCost: '£15,000-35,000',
    duration: '3 years',
    highlights: ['Historic institutions', 'Shorter duration', 'Research excellence', 'Cultural diversity'],
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Historic%20British%20university%20with%20Gothic%20architecture%2C%20stone%20buildings%2C%20students%20in%20academic%20robes%2C%20green%20courtyards%2C%20overcast%20sky%2C%20photorealistic%20style&image_size=landscape_4_3'
  },
  {
    name: 'Canada',
    flag: '🇨🇦',
    universities: '200+',
    avgCost: 'CAD 20,000-40,000',
    duration: '4 years',
    highlights: ['Immigration pathways', 'Affordable education', 'Safe environment', 'Bilingual advantage'],
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Canadian%20university%20campus%20with%20modern%20buildings%2C%20snow-capped%20mountains%20in%20background%2C%20students%20with%20winter%20clothing%2C%20clear%20blue%20sky%2C%20photorealistic%20style&image_size=landscape_4_3'
  },
  {
    name: 'Australia',
    flag: '🇦🇺',
    universities: '40+',
    avgCost: 'AUD 25,000-45,000',
    duration: '3-4 years',
    highlights: ['Work while studying', 'High quality of life', 'Innovation focus', 'Post-study opportunities'],
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Modern%20Australian%20university%20with%20contemporary%20architecture%2C%20palm%20trees%2C%20students%20studying%20outdoors%2C%20bright%20sunshine%2C%20coastal%20setting%2C%20photorealistic%20style&image_size=landscape_4_3'
  },
  {
    name: 'Germany',
    flag: '🇩🇪',
    universities: '400+',
    avgCost: '€0-20,000',
    duration: '3-4 years',
    highlights: ['Low/No tuition fees', 'Engineering excellence', 'Strong economy', 'Central Europe location'],
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=German%20university%20with%20classical%20European%20architecture%2C%20students%20cycling%20on%20campus%2C%20autumn%20leaves%2C%20historic%20buildings%2C%20photorealistic%20style&image_size=landscape_4_3'
  },
  {
    name: 'New Zealand',
    flag: '🇳🇿',
    universities: '8+',
    avgCost: 'NZD 22,000-35,000',
    duration: '3-4 years',
    highlights: ['Beautiful landscapes', 'Small class sizes', 'Research opportunities', 'Safe environment'],
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=New%20Zealand%20university%20campus%20with%20mountains%20and%20lakes%20in%20background%2C%20modern%20buildings%2C%20students%20on%20green%20grass%2C%20clear%20blue%20sky%2C%20photorealistic%20style&image_size=landscape_4_3'
  }
]

export default function CountriesSection() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Study Destinations
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Explore top study destinations around the world and find the perfect country 
            that matches your academic goals and career aspirations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {countries.map((country, index) => (
            <div
              key={index}
              className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={country.image}
                  alt={`Study in ${country.name}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 flex items-center space-x-2">
                  <span className="text-2xl">{country.flag}</span>
                  <span className="font-semibold text-gray-900">{country.name}</span>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <GraduationCap className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                    <div className="text-sm font-semibold text-gray-900">{country.universities}</div>
                    <div className="text-xs text-gray-600">Universities</div>
                  </div>
                  <div className="text-center">
                    <DollarSign className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                    <div className="text-sm font-semibold text-gray-900">{country.avgCost}</div>
                    <div className="text-xs text-gray-600">Avg. Cost</div>
                  </div>
                  <div className="text-center">
                    <Clock className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                    <div className="text-sm font-semibold text-gray-900">{country.duration}</div>
                    <div className="text-xs text-gray-600">Duration</div>
                  </div>
                </div>
                
                <div className="space-y-2 mb-6">
                  {country.highlights.map((highlight, highlightIndex) => (
                    <div key={highlightIndex} className="flex items-center text-sm text-gray-600">
                      <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-purple-600 rounded-full mr-3"></div>
                      {highlight}
                    </div>
                  ))}
                </div>
                
                <Link href="/auth/register">
                  <Button className="w-full bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 text-white">
                    <MapPin className="w-4 h-4 mr-2" />
                    Explore {country.name}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Not Sure Which Country to Choose?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Our expert counselors will help you find the perfect study destination based on 
              your academic background, career goals, and budget.
            </p>
            <Link href="/auth/register">
              <Button size="lg" className="bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700 text-white px-8">
                Get Personalized Guidance
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}