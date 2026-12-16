/**
 * TYPE 1 — Featured Website Live Demos (Strictly 3 Showcases on Home Page)
 * ---------------------------------------------------------------------------
 * Each featured demo opens its own dedicated live demo URL in a new browser tab.
 * Never falls back to lax360.in.
 */
export const FEATURED_DEMOS = [
  {
    id: 'corporate-ecosystem',
    name: 'LAX360 Corporate Ecosystem',
    category: 'Business Web Platform',
    shortDescription:
      'Interactive multi-branch corporate digital platform showcasing integrated software engineering, AI automation, and live operations telemetry.',
    demoUrl: '/live-demo/corporate-ecosystem',
    imageUrl: '',
    accentColor: '#1B4332',
    previewType: 'corporate',
    highlights: ['Multi-branch architecture', 'Editorial typography', '360° service showcase'],
  },
  {
    id: 'industrial-export',
    name: 'Industrial Export & Digital Catalogue',
    category: 'Manufacturing & Trade',
    shortDescription:
      'Export-ready B2B web showcase with structured SKU specification tables, instant RFQ routing, and international buyer experience.',
    demoUrl: '/live-demo/industrial-export',
    accentColor: '#2563EB',
    previewType: 'industrial',
    highlights: ['B2B specification tables', 'Global buyer UX', 'Fast static delivery'],
  },
  {
    id: 'ai-service-portal',
    name: 'AI & Automation Service Portal',
    category: 'SaaS & Workflow Showcase',
    shortDescription:
      'Interactive web portal demonstrating automated document routing, WhatsApp/n8n triggers, and real-time client onboarding flows.',
    demoUrl: '/live-demo/ai-service-portal',
    accentColor: '#7C3AED',
    previewType: 'portal',
    highlights: ['Interactive intake flow', 'Automation triggers', 'Responsive client portal'],
  },
];
