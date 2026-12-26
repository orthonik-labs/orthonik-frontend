import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { Brand } from '@/components/layout/AppSidebar';
import { DEMO_MODE } from '@/lib/config';

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[5fr_7fr]">
      <section className="hidden flex-col justify-between bg-forest p-12 text-ivory lg:flex">
        <p className="eyebrow !text-sage">Wallet and payments</p>
        <p className="font-heading text-5xl leading-[1.1] font-bold">Every taka and dollar, accounted for.</p>
        <p className="max-w-sm border-t border-sage-muted/50 pt-4 text-sm text-sage">A portfolio project. The payment source and bank are simulated. No real money moves.</p>
      </section>
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Brand />
          <h1 className="mt-10 mb-6 text-3xl font-bold">{title}</h1>
          {DEMO_MODE && <p className="mb-5 rounded-[10px] bg-sage p-3 text-sm">Demo mode: any email and a password of 8+ characters will work. Do not use a real password.</p>}
          {children}
        </div>
      </main>
    </div>
  );
}

type PasswordProps = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> };

export function PasswordInput(props: PasswordProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input {...props} type={visible ? 'text' : 'password'} className="control pr-12" />
      <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} className="absolute top-1.5 right-1.5 rounded-md p-2 text-muted hover:bg-sage">
        <Icon className="size-4.5" aria-hidden />
      </button>
    </div>
  );
}
