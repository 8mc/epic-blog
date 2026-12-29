import { MarketingFooter } from "@/components/marketing-footer";
import { MarketingHeader } from "@/components/marketing-header";

export default function MarketingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
