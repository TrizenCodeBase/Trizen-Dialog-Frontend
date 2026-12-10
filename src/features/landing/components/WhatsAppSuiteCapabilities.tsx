import { FileText, Inbox, Megaphone, MessageSquare, Send, ShieldCheck, type LucideIcon } from 'lucide-react';

const sections: {
  id: string;
  title: string;
  summary: string;
  details: string[];
  result: string;
  icon: LucideIcon;
}[] = [
  {
    id: 'templates',
    title: 'Templates',
    summary: 'WhatsApp templates are reusable message formats for business-initiated conversations. Create a message once, add fields such as a customer name or order number, and use it consistently whenever that message is needed.',
    details: [
      'Create templates with the content and variables your messages need.',
      'Submit templates to Meta for review or sync templates from a connected WhatsApp Business account.',
      'Check template category and approval status before using it to send.',
    ],
    result: 'Your team can find approved content and know what is ready to send.',
    icon: FileText,
  },
  {
    id: 'messages',
    title: 'Messages',
    summary: 'Send an individual WhatsApp message from Dialog or trigger one from your own application. Choose a connected number and approved template, add the recipient and message values, then follow the message status.',
    details: [
      'Send template messages from the workspace or your backend using the API.',
      'Review message records by recipient, template, and status.',
      'Open a message to inspect its details and delivery progress.',
    ],
    result: 'Operations teams can see what was sent and investigate delivery issues.',
    icon: Send,
  },
  {
    id: 'delivery-tracking',
    title: 'Delivery tracking',
    summary: 'Messages move through delivery states as WhatsApp processes them. Dialog keeps those states with the message record so teams can distinguish messages still processing from delivered or failed sends.',
    details: [
      'Review delivery status alongside the recipient and template.',
      'Filter message history to find sends that need attention.',
      'Use API callbacks and webhooks to connect message events to your systems.',
    ],
    result: 'You get a clearer view of message outcomes instead of treating every send as a success.',
    icon: ShieldCheck,
  },
  {
    id: 'team-inbox',
    title: 'Team Inbox',
    summary: 'The Team Inbox brings customer WhatsApp conversations into one shared view. Open a conversation to read the thread and reply with the context of earlier messages in front of you.',
    details: [
      'Search conversations and filter to unread threads.',
      'Open a customer thread to review its conversation history.',
      'Reply in the conversation, using free-text replies when available or an approved template when needed.',
    ],
    result: 'Your team can keep customer replies together and reduce missed follow-ups.',
    icon: Inbox,
  },
  {
    id: 'campaigns',
    title: 'Campaigns',
    summary: 'Campaigns let you send one approved template to a list of recipients. Add recipient numbers, fill in template variables, preview the message, and start the send from the Dialog workspace.',
    details: [
      'Choose an approved template and the WhatsApp number to send from.',
      'Add recipient numbers and provide any required template values.',
      'Review per-recipient results and return to past sends in campaign history.',
    ],
    result: 'You can manage a batch send as one campaign and review how it went.',
    icon: Megaphone,
  },
];

export function WhatsAppSuiteCapabilities() {
  return (
    <>
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">What it is</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            A practical control centre for business messaging
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Trizen Dialog brings templates, outbound messages, customer conversations, and campaign sends into one workspace. Teams can manage day-to-day messaging there, while developers can connect existing systems through APIs and webhooks.
          </p>
        </div>
      </section>

      {sections.map((section, index) => {
        const Icon = section.icon;
        const reverseLayout = index % 2 === 1;
        return (
          <section
            id={section.id}
            key={section.id}
            tabIndex={-1}
            className={`scroll-mt-24 border-y border-slate-200 py-14 sm:py-16 ${
              index % 2 === 0 ? 'bg-slate-50' : 'bg-white'
            }`}
          >
            <div
              className={`mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:gap-16 lg:px-8 ${
                reverseLayout ? 'lg:grid-cols-[0.8fr_1.2fr]' : 'lg:grid-cols-[1.2fr_0.8fr]'
              }`}
            >
              <div className={reverseLayout ? 'lg:order-2' : undefined}>
                <div className="flex items-center gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <Icon className="size-5" />
                  </span>
                  <h2 className="text-3xl font-semibold tracking-tight text-slate-950">{section.title}</h2>
                </div>
                <p className="mt-4 text-base leading-7 text-slate-600">{section.summary}</p>
                <h3 className="mt-7 text-sm font-semibold text-slate-900">What you can do</h3>
                <ul className="mt-3 space-y-3">
                  {section.details.map((detail) => (
                    <li key={detail} className="flex gap-3 text-sm leading-6 text-slate-700">
                      <MessageSquare className="mt-1 size-4 shrink-0 text-indigo-600" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
              <aside
                className={`self-center rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-8 ${
                  reverseLayout ? 'lg:order-1' : ''
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">
                  Why it matters
                </p>
                <p className="mt-3 text-lg font-medium leading-7 text-slate-900">{section.result}</p>
              </aside>
            </div>
          </section>
        );
      })}
    </>
  );
}
