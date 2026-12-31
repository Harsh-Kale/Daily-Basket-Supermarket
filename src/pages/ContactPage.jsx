import { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/contact', {
        method: 'POST',
        body: { name, email, subject, message },
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Message sent! We will reply shortly.');
    } catch (err) {
      setError(err.message || 'Could not send message. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us – DailyBasket"
        description="Get in touch with DailyBasket customer support for order enquiries, store feedback, or local partnerships."
        canonicalPath="/contact"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 mb-3">Contact Us</h1>
            <p className="text-slate-600 mb-8">
              Have a question about an order, product availability, or one of our neighbourhood
              stores? Send us a message and our team will respond promptly.
            </p>

            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-slate-200">
                <MapPin className="w-5 h-5 text-brand-600 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-bold text-slate-900">Head Office</h2>
                  <p>42, 100 Feet Road, Indiranagar, Bengaluru 560038</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-slate-200">
                <Phone className="w-5 h-5 text-brand-600 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-bold text-slate-900">Customer Care</h2>
                  <p>+91 80 4123 8910 (Mon–Sun, 8 AM – 8 PM)</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-slate-200">
                <Mail className="w-5 h-5 text-brand-600 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-bold text-slate-900">Email</h2>
                  <p>support@dailybasket.local</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Send a Message</h2>

            {submitted && (
              <div
                role="status"
                className="mb-4 p-4 rounded-xl bg-brand-50 border border-brand-200 text-brand-900 text-sm flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" aria-hidden="true" />
                <span>Thank you! Your message has been received.</span>
              </div>
            )}

            {error && (
              <div role="alert" className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 mb-1">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700 mb-1">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 mb-1">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-brand-600 text-white font-bold hover:bg-brand-700 disabled:bg-slate-400"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
