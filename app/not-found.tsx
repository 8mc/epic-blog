import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">这一页还没有被写下</h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
        链接可能已经失效，或者这篇文章仍在草稿箱中。
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> 返回首页
      </Link>
    </div>
  );
}
