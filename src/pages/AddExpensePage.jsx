import { useSearchParams } from 'react-router-dom';
import { AddExpenseForm } from '../components/AddExpenseForm.jsx';

export function AddExpensePage() {
  const [searchParams] = useSearchParams();
  const initialGroupId = searchParams.get('group') ?? undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Add an expense
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Split equally, by percentage, or by exact custom amounts with live share preview.
        </p>
      </div>

      <AddExpenseForm initialGroupId={initialGroupId} />
    </div>
  );
}
