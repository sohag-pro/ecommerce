import AdminTabs from '@/components/admin/AdminTabs';

export default function AdminPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Admin</h1>
      <AdminTabs />
    </div>
  );
}
