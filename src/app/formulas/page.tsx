import AppLayout from '../_components/layout';
import FormulaSearchPage from '../_components/formula-search-page';

export default function FormulasPage() {
  return (
    <AppLayout>
      <div className="bg-background/70 min-h-screen -m-4 sm:-m-6">
        <FormulaSearchPage />
      </div>
    </AppLayout>
  );
}
