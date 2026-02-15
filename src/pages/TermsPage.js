import { trackVisitor } from '@/lib/api';
import { useEffect } from 'react';

export default function TermsPage() {
  useEffect(() => { trackVisitor('/terms'); }, []);

  return (
    <div className="min-h-screen py-12 md:py-20" data-testid="terms-page">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl prose prose-sm">
        <h1 className="font-heading text-3xl md:text-4xl font-extrabold mb-8 not-prose">Terms & Conditions</h1>
        <p className="text-sm text-muted-foreground mb-6">Last updated: February 2026</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">1. Acceptance of Terms</h2>
        <p className="text-muted-foreground leading-relaxed">By accessing and using NearbyNow, you agree to be bound by these Terms & Conditions. If you do not agree, please do not use our platform.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">2. Service Description</h2>
        <p className="text-muted-foreground leading-relaxed">NearbyNow is a marketplace platform that connects customers with local service businesses. We facilitate discovery and contact — we do not provide the services directly.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">3. Business Partner Responsibilities</h2>
        <ul className="list-disc list-inside text-muted-foreground space-y-1">
          <li>Ensure all business information is accurate and up to date</li>
          <li>Maintain appropriate licenses, insurance, and certifications</li>
          <li>Update availability status honestly and in real-time</li>
          <li>Comply with all applicable Australian laws and regulations</li>
          <li>Not misrepresent services, pricing, or qualifications</li>
        </ul>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">4. Customer Use</h2>
        <p className="text-muted-foreground leading-relaxed">Customers use NearbyNow to find and contact service providers. We do not guarantee the quality, safety, or reliability of any listed business. Customers are responsible for their own due diligence.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">5. Subscription Plans</h2>
        <ul className="list-disc list-inside text-muted-foreground space-y-1">
          <li><strong>Free Plan:</strong> Basic listing with limited lead visibility</li>
          <li><strong>Pro Plan ($50/month):</strong> Unlimited leads, priority listing, analytics</li>
        </ul>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">6. Limitation of Liability</h2>
        <p className="text-muted-foreground leading-relaxed">NearbyNow is a listing and lead-generation platform. We are not liable for any disputes, damages, or issues arising from interactions between customers and service providers.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">7. Intellectual Property</h2>
        <p className="text-muted-foreground leading-relaxed">All content, branding, and technology on the NearbyNow platform are owned by NearbyNow. Businesses retain ownership of their own content and images.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">8. Governing Law</h2>
        <p className="text-muted-foreground leading-relaxed">These terms are governed by the laws of the State of Victoria, Australia.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">9. Contact</h2>
        <p className="text-muted-foreground leading-relaxed">For any questions about these Terms, contact us at hello@nearbynow.com.au.</p>
      </div>
    </div>
  );
}
