import { cn } from '@/lib/utils'
import {
  Mail,
  MapPin,
  Phone,
  Clock,
  ArrowRight,
  MessageCircle,
  Send,
} from 'lucide-react'

// Contact information
const contactInfo = [
  { icon: Mail, label: 'Email', value: 'hello@veltora.io', href: 'mailto:hello@veltora.io' },
  { icon: Phone, label: 'Phone', value: '+31 20 123 4567', href: 'tel:+31201234567' },
  { icon: Clock, label: 'Hours', value: 'Mon-Fri, 9am-6pm CET', href: null },
]

// Messengers
const messengers = [
  { name: 'Telegram', handle: '@veltora_support', href: 'https://t.me/veltora_support', color: 'bg-[#0088cc]' },
  { name: 'WhatsApp', handle: '+31 20 123 4567', href: 'https://wa.me/31201234567', color: 'bg-[#25D366]' },
  { name: 'Viber', handle: '+31 20 123 4567', href: 'viber://chat?number=31201234567', color: 'bg-[#7360F2]' },
]

// Map coordinates
const OFFICE_COORDS = {
  lat: 52.35830673864716,
  lng: 4.889259069420968,
}

export function ContactPage() {
  return (
    <div className="flex flex-col overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute top-20 right-10 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl animate-blob" />
        <div className="absolute bottom-20 left-10 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl animate-blob" style={{ animationDelay: '2s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 text-brand-600 text-sm font-medium bg-brand-50 px-4 py-2 rounded-full mb-6 border border-brand-100">
            <MessageCircle className="h-4 w-4" />
            Get in Touch
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 tracking-tight leading-tight">
            Contact <span className="text-gradient-warm">Us</span>
          </h1>
          <p className="mt-6 text-xl text-neutral-600 leading-relaxed max-w-2xl mx-auto">
            We're here to help. Reach out through any convenient channel.
          </p>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Contact Info Card */}
            <div className="bg-gradient-to-br from-brand-500 to-brand-600 rounded-2xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-bl-full" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-brand-400/30 rounded-tr-full blur-xl" />

              <div className="relative">
                <h3 className="text-xl font-bold mb-6">Contact Information</h3>
                <div className="space-y-6">
                  {contactInfo.map((item) => (
                    <div key={item.label} className="flex items-start gap-4">
                      <div className="h-10 w-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <item.icon className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-brand-100 text-sm">{item.label}</p>
                        {item.href ? (
                          <a href={item.href} className="text-white font-medium hover:underline">
                            {item.value}
                          </a>
                        ) : (
                          <p className="text-white font-medium">{item.value}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Messengers Card */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
                <Send className="h-5 w-5 text-brand-500" />
                Messengers
              </h3>
              <div className="space-y-4">
                {messengers.map((messenger) => (
                  <a
                    key={messenger.name}
                    href={messenger.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-xl bg-neutral-50 hover:bg-neutral-100 transition-colors group"
                  >
                    <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold", messenger.color)}>
                      {messenger.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-neutral-900">{messenger.name}</p>
                      <p className="text-sm text-neutral-500">{messenger.handle}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-neutral-400 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
                  </a>
                ))}
              </div>
            </div>

            {/* Address Card */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-brand-500" />
                Office Address
              </h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-neutral-50">
                  <p className="font-medium text-neutral-900 mb-2">Veltora HQ</p>
                  <p className="text-neutral-600">
                    Stadhouderskade 64<br />
                    1072 AE Amsterdam<br />
                    Netherlands
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${OFFICE_COORDS.lat},${OFFICE_COORDS.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-brand-600 font-medium hover:gap-3 transition-all"
                >
                  Get directions
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              {/* Response time */}
              <div className="mt-6 pt-6 border-t border-neutral-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-3 w-3 rounded-full bg-success-500 animate-pulse" />
                  <span className="text-success-700 font-medium">We're online</span>
                </div>
                <p className="text-neutral-500 text-sm">
                  Average response: <strong className="text-neutral-700">under 3 hours</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="relative h-[450px] bg-neutral-100 overflow-hidden">
        <iframe
          title="Veltora Office Location"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${OFFICE_COORDS.lng - 0.01}%2C${OFFICE_COORDS.lat - 0.005}%2C${OFFICE_COORDS.lng + 0.01}%2C${OFFICE_COORDS.lat + 0.005}&layer=mapnik&marker=${OFFICE_COORDS.lat}%2C${OFFICE_COORDS.lng}`}
          className="absolute inset-0 w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />

        <div className="absolute bottom-6 left-6 right-6 sm:right-auto sm:max-w-sm">
          <div className="bg-white rounded-2xl p-6 shadow-2xl border border-neutral-200">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900 mb-1">Veltora HQ</h3>
                <p className="text-neutral-600 text-sm">
                  Stadhouderskade 64, Amsterdam
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
