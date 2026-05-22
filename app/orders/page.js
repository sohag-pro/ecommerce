import OrderList from '@/components/OrderList';

export default function OrdersPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">Orders</h1>
      <OrderList />
    </div>
  );
}
