import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import API, { trackVisitor } from '@/lib/api';

export default function FAQPage() {
  const [faqs, setFaqs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    trackVisitor('/faq');
    API.get('/faqs').then(r => setFaqs(r.data.faqs)).catch(() => {});
  }, []);

  const filtered = searchQuery
    ? faqs.filter(f => f.question.toLowerCase().includes(searchQuery.toLowerCase()) || f.answer.toLowerCase().includes(searchQuery.toLowerCase()))
    : faqs;

  return (
    <div className="min-h-screen py-12 md:py-20" data-testid="faq-page">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-heading text-3xl md:text-4xl font-extrabold">Frequently Asked Questions</h1>
          <p className="text-muted-foreground mt-2">Everything you need to know about NearbyNow</p>
        </motion.div>

        <div className="relative mb-8">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
          <Input
            placeholder="Search questions..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-10 h-12 rounded-full"
            data-testid="faq-search"
          />
        </div>

        <Accordion type="single" collapsible className="space-y-3">
          {filtered.map((faq, i) => (
            <motion.div key={faq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <AccordionItem value={faq.id} className="border rounded-2xl px-5 data-[state=open]:bg-accent/30">
                <AccordionTrigger className="text-left font-heading font-semibold text-base py-4 hover:no-underline" data-testid={`faq-q-${faq.id}`}>
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            </motion.div>
          ))}
        </Accordion>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No matching questions found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
