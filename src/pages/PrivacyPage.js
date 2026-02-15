import { trackVisitor } from '@/lib/api';
import { useEffect } from 'react';

export default function PrivacyPage() {
  useEffect(() => { trackVisitor('/privacy'); }, []);

  return (
    <div className="min-h-screen py-12 md:py-20" data-testid="privacy-page">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl prose prose-sm">
        <h1 className="font-heading text-3xl md:text-4xl font-extrabold mb-8 not-prose">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mb-6">Last updated: February 2026</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">1. Information We Collect</h2>
        <p className="text-muted-foreground leading-relaxed">NearbyNow collects the following types of information:</p>
        <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2">
          <li><strong>Business Partners:</strong> Business name, ABN, contact details, address, services offered, operating hours, and staff information provided during registration.</li>
          <li><strong>Customers:</strong> We do not require customer accounts. We may collect phone numbers for OTP verification and track anonymised interactions (clicks on Call, WhatsApp, Book buttons).</li>
          <li><strong>Visitors:</strong> We collect anonymised page visit data, browser information, and approximate location (if permitted).</li>
        </ul>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">2. How We Use Information</h2>
        <ul className="list-disc list-inside text-muted-foreground space-y-1">
          <li>To display business listings and availability to customers</li>
          <li>To facilitate direct contact between customers and businesses</li>
          <li>To track leads and provide analytics to business partners</li>
          <li>To improve our platform and user experience</li>
          <li>To send authentication links to business partners</li>
        </ul>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">3. Data Security</h2>
        <p className="text-muted-foreground leading-relaxed">We implement industry-standard security measures including encrypted data transmission (HTTPS), secure authentication (magic links, JWT tokens), and rate limiting to protect against abuse.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">4. Third-Party Services</h2>
        <p className="text-muted-foreground leading-relaxed">We use Resend for email delivery. We do not sell or share your personal information with third parties for marketing purposes.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">5. Your Rights</h2>
        <p className="text-muted-foreground leading-relaxed">Under Australian Privacy Principles (APPs), you have the right to access, correct, and request deletion of your personal information. Contact us at hello@nearbynow.com.au to exercise these rights.</p>

        <h2 className="font-heading text-xl font-bold mt-8 mb-3">6. Contact</h2>
        <p className="text-muted-foreground leading-relaxed">For privacy-related inquiries, contact us at hello@nearbynow.com.au or through our Contact Us page.</p>
      </div>
    </div>
  );
}
