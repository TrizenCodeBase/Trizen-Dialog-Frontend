import {
  Activity,
  Building2,
  CalendarDays,
  FileText,
  GraduationCap,
  HeartPulse,
  Landmark,
  Megaphone,
  MessageSquare,
  MessagesSquare,
  PackageCheck,
  Plane,
  Plug,
  ShoppingBag,
  Shield,
  Webhook,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type LandingFeature = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const LANDING_FEATURES: LandingFeature[] = [
  {
    id: 'template-management',
    title: 'Template management',
    description:
      'Create and manage WhatsApp templates, sync them with Meta, and follow their approval status.',
    icon: FileText,
  },
  {
    id: 'delivery-tracking',
    title: 'Reliable delivery tracking',
    description:
      'Track message states from queued to delivered, with clear status and error information.',
    icon: MessagesSquare,
  },
  {
    id: 'api-integrations',
    title: 'API-first integrations',
    description:
      'Send approved template messages from your applications using scoped API keys.',
    icon: Plug,
  },
  {
    id: 'outbound-webhooks',
    title: 'Outbound webhooks',
    description:
      'Receive message delivery and read updates through signed webhook payloads.',
    icon: Webhook,
  },
  {
    id: 'multiple-numbers',
    title: 'Multiple WhatsApp numbers',
    description:
      'Connect WhatsApp Business accounts and manage their phone numbers in one workspace.',
    icon: MessageSquare,
  },
  {
    id: 'team-management',
    title: 'Built for teams',
    description:
      'Give teammates role-based access to shared WhatsApp messaging tools.',
    icon: Shield,
  },
];

export const LANDING_STEPS = [
  {
    step: '01',
    title: 'Connect WhatsApp',
    body: 'Connect your Meta WhatsApp Business account and sync a phone number.',
    icon: MessageSquare,
  },
  {
    step: '02',
    title: 'Prepare templates',
    body: 'Create or sync a template, then submit it to Meta for approval.',
    icon: FileText,
  },
  {
    step: '03',
    title: 'Send with the API',
    body: 'Create an API key and send approved templates with your customer data.',
    icon: Plug,
  },
  {
    step: '04',
    title: 'Track delivery',
    body: 'Follow message statuses in Dialog or receive updates through webhooks.',
    icon: Activity,
  },
] as const;

export const LANDING_USE_CASES = [
  {
    id: 'order-notifications',
    title: 'Order notifications',
    description: 'Send confirmations and delivery updates with approved templates.',
    icon: PackageCheck,
    preview: {
      message: 'Your order #2048 is confirmed. We’ll keep you updated.',
      detail: 'Example message',
      tone: 'emerald',
    },
  },
  {
    id: 'appointment-reminders',
    title: 'Appointment reminders',
    description: 'Confirm bookings and keep customers informed before their visit.',
    icon: CalendarDays,
    preview: {
      message: 'Reminder: your appointment is tomorrow at 10:30 AM.',
      detail: 'Example message',
      tone: 'sky',
    },
  },
  {
    id: 'customer-notifications',
    title: 'Customer notifications',
    description: 'Share timely service, account, and payment updates on WhatsApp.',
    icon: MessageSquare,
    preview: {
      message: 'Your payment was received. Thanks for choosing us!',
      detail: 'Example message',
      tone: 'violet',
    },
  },
  {
    id: 'marketing-campaigns',
    title: 'Marketing campaigns',
    description: 'Reach opted-in customers with approved WhatsApp campaigns.',
    icon: Megaphone,
    preview: {
      message: 'A little something for you: enjoy 20% off this week.',
      detail: 'Example message',
      tone: 'amber',
    },
  },
] satisfies {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  preview: { message: string; detail: string; tone: 'emerald' | 'sky' | 'violet' | 'amber' };
}[];

export const LANDING_INDUSTRIES = [
  {
    title: 'E-commerce',
    description: 'Share order confirmations, shipping updates, and delivery notices.',
    icon: ShoppingBag,
    image: '/industries/ecommerce.webp',
    imageAlt: 'Small-business owner packing an online customer order',
  },
  {
    title: 'Healthcare',
    description: 'Send appointment reminders and service updates to patients.',
    icon: HeartPulse,
    image: '/industries/healthcare.webp',
    imageAlt: 'Healthcare professional consulting with a patient',
  },
  {
    title: 'Education',
    description: 'Keep learners and families informed about schedules and important updates.',
    icon: GraduationCap,
    image: '/industries/education.webp',
    imageAlt: 'Teacher helping learners in a collaborative classroom',
  },
  {
    title: 'Financial services',
    description: 'Send payment confirmations and account-related notifications.',
    icon: Landmark,
    image: '/industries/finance.webp',
    imageAlt: 'Financial advisor consulting with a client',
  },
  {
    title: 'Travel & hospitality',
    description: 'Share booking confirmations, itinerary changes, and visit reminders.',
    icon: Plane,
    image: '/industries/travel.webp',
    imageAlt: 'Hotel staff assisting a traveler',
  },
  {
    title: 'Service businesses',
    description: 'Confirm appointments and keep customers updated on service requests.',
    icon: Building2,
    image: '/industries/services.webp',
    imageAlt: 'Home service professional speaking with a customer',
  },
] satisfies {
  title: string;
  description: string;
  icon: LucideIcon;
  image: string;
  imageAlt: string;
}[];

export const LANDING_FAQS = [
  {
    question: 'What do I need to start sending WhatsApp messages?',
    answer:
      'Connect a Meta WhatsApp Business account and phone number, prepare an approved template, and create an API key with message-sending access.',
  },
  {
    question: 'Can I send a template before Meta approves it?',
    answer:
      'No. The send API requires a template with approved status. You can create or sync templates in Dialog and submit eligible templates to Meta for review.',
  },
  {
    question: 'How can I track message delivery?',
    answer:
      'Check message status in Dialog or configure outbound webhooks for accepted, sent, delivered, read, and failed events.',
  },
  {
    question: 'Can I safely retry an API request?',
    answer:
      'Yes. Include a stable idempotency key with the send request to prevent a retry from creating a duplicate message.',
  },
  {
    question: 'How do I connect my WhatsApp Business account?',
    answer:
      'Connect your Meta WhatsApp Business account in Dialog, then sync the phone number you want to use for messaging.',
  },
  {
    question: 'Can I manage multiple WhatsApp numbers?',
    answer:
      'Dialog supports connecting WhatsApp Business accounts and managing their phone numbers from one workspace.',
  },
  {
    question: 'Does Trizen Dialog support voice calls today?',
    answer:
      'Trizen Dialog currently focuses on WhatsApp Business Messaging. Voice and calling capabilities, including virtual phone numbers and call management, are planned for future expansion.',
  },
];
