import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { HomeHeroStats } from '@/components/home/home-hero-stats';

export const metadata = {
  title: 'GigConnect - Find Nearby Gigs & Short-term Work',
  description: 'Find nearby gigs and short-term work around you. Hire local people for any type of gig. GigConnect is your local neighborhood gig marketplace.',
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-primary">GigConnect</div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/auth/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 md:py-32">
        <div className="space-y-8 text-center">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold text-balance">
              Find Nearby Gigs, <span className="text-primary">Earn Money</span>
            </h1>
            <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
              Discover short-term work opportunities around you. Whether you need local help or want to earn extra money, GigConnect connects people in your neighborhood.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="w-full sm:w-auto">
                Find Nearby Gigs
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Post a Gig
              </Button>
            </Link>
          </div>

          <HomeHeroStats />
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-card border-y border-border py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold">Why Choose GigConnect?</h2>
            <p className="text-muted-foreground text-lg">A local marketplace for any type of short-term work</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: '📍',
                title: 'Location-Based Search',
                description: 'Find gigs within your preferred distance radius',
              },
              {
                icon: '🎯',
                title: 'Any Type of Work',
                description: 'Post or find any type of short-term local gig',
              },
              {
                icon: '💵',
                title: 'Flexible Pricing',
                description: 'Set your own rates and negotiate directly with clients',
              },
              {
                icon: '⭐',
                title: 'Community Ratings',
                description: 'Build trust with transparent ratings and reviews',
              },
            ].map((feature, i) => (
              <Card key={i}>
                <CardContent className="pt-6 text-center space-y-3">
                  <div className="text-4xl">{feature.icon}</div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold">How It Works</h2>
          <p className="text-muted-foreground text-lg">Simple steps to find or post a gig</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* For Job Seekers */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold">Find Work Near You</h3>
            <div className="space-y-4">
              {[
                { step: 1, title: 'Sign Up', desc: 'Create your profile and tell us about yourself' },
                { step: 2, title: 'Find Nearby Gigs', desc: 'Browse gigs around you by distance and category' },
                { step: 3, title: 'Apply or Negotiate', desc: 'Apply for gigs or message the poster' },
                { step: 4, title: 'Complete & Get Paid', desc: 'Do the work and get paid when finished' },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    {item.step}
                  </div>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* For Job Givers */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold">Hire Local Help</h3>
            <div className="space-y-4">
              {[
                { step: 1, title: 'Post Your Gig', desc: 'Describe the work you need done and your budget' },
                { step: 2, title: 'Get Applications', desc: 'Receive applications from local people' },
                { step: 3, title: 'Review & Choose', desc: 'Check profiles and pick the right person' },
                { step: 4, title: 'Pay Upon Completion', desc: 'Pay securely once the work is done' },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    {item.step}
                  </div>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-4xl font-bold">Join Your Local Gig Community</h2>
          <p className="text-lg opacity-90">
            Find nearby gigs and short-term work. Hire local people for any type of gig.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" variant="secondary">
                Browse Gigs
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button size="lg" variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                Hire Talent
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-lg mb-4">GigConnect</h4>
              <p className="text-sm text-muted-foreground">Connecting opportunities with talent</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Job Seekers</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/auth/signup" className="hover:text-foreground">Browse Jobs</Link></li>
                <li><Link href="/auth/login" className="hover:text-foreground">Sign In</Link></li>
                <li><Link href="/job-seeker/browse-jobs" className="hover:text-foreground">Find Gigs</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Job Givers</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/auth/signup" className="hover:text-foreground">Post a Job</Link></li>
                <li><Link href="/job-giver/post-job" className="hover:text-foreground">Post a Gig</Link></li>
                <li><Link href="/auth/login" className="hover:text-foreground">Employer Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/about" className="hover:text-foreground">About</Link></li>
                <li><Link href="/contact" className="hover:text-foreground">Contact</Link></li>
                <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 flex items-center justify-between text-sm text-muted-foreground">
            <p>&copy; 2025 GigConnect. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-foreground">Twitter</a>
              <a href="#" className="hover:text-foreground">LinkedIn</a>
              <a href="#" className="hover:text-foreground">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
