export const metadata = { title: 'Administración — moquegua.info', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-5xl px-5 py-10">{children}</div>;
}
