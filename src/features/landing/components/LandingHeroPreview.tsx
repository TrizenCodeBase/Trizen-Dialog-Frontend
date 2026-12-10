import { CheckCheck } from 'lucide-react';

export function LandingHeroPreview() {
  return (
    <figure className="landing-chat-float relative mx-auto w-full max-w-md" aria-label="Illustrative WhatsApp conversation preview">
      <div
        className="pointer-events-none absolute -inset-5 rounded-3xl bg-primary/15 blur-3xl"
        aria-hidden
      />
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-card shadow-xl shadow-slate-900/10">
        <div className="flex items-center gap-3 border-b bg-white px-5 py-4">
          <div className="flex size-10 items-center justify-center rounded-full bg-[#dcfce7] text-xs font-bold text-[#15803d]">
            YB
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">Your Business</p>
            <p className="text-xs text-slate-500">WhatsApp Business API</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
            Message preview
          </span>
        </div>
        <div
          className="space-y-3 bg-slate-50 p-5 dark:bg-muted/40"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'0.06\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          }}
        >
          <div className="landing-msg landing-msg-1 ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-[#dcf8c6] px-3 py-2 text-sm shadow-sm dark:bg-primary/20">
            <p className="font-medium text-foreground">Order confirmed</p>
            <p className="mt-1 text-foreground/90">
              Hi Alex, your order #2048 is confirmed. We&apos;ll send updates here.
            </p>
            <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
              <span>10:42</span>
              <CheckCheck className="size-3.5 text-sky-600" />
            </div>
          </div>
          <div className="landing-msg landing-msg-2 max-w-[85%] rounded-lg rounded-tl-none bg-card px-3 py-2 text-sm shadow-sm">
            <p className="text-foreground/90">Thanks for the update!</p>
            <p className="mt-1 text-right text-[10px] text-muted-foreground">10:43</p>
          </div>
          <div className="landing-msg landing-msg-3 ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-[#dcf8c6] px-3 py-2 text-sm shadow-sm dark:bg-primary/20">
            <p className="text-foreground/90">Your order is on its way.</p>
            <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
              <span>10:44</span>
              <CheckCheck className="size-3.5 text-sky-600" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 border-t bg-white px-4 py-3 text-xs font-medium text-slate-600">
          <CheckCheck className="size-3.5 text-primary" />
          Sample WhatsApp message · illustrative preview
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">
        Sample content only · not connected to live message data.
      </figcaption>
    </figure>
  );
}
