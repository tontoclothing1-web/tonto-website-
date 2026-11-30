export default function NotFoundPage({ onNavigateHome, onNavigateCollection, onOpenSearch }) {
  return (
    <div className="editorial-404 editorial-masthead min-h-[60vh]">
      <div className="editorial-masthead__content">
        <p className="store-kicker">Page not found</p>
        <h1 className="editorial-title editorial-title--medium">This page is out of the lineup.</h1>
        <p className="editorial-lead">Find the current collection or search for a specific piece.</p>
        <div className="mt-7 flex items-center flex-wrap gap-4">
          <button type="button" className="store-button store-button--inverse" onClick={onNavigateCollection}>Explore the collection</button>
          <button type="button" className="store-text-link" onClick={onOpenSearch}>Search the catalog</button>
          <button type="button" className="store-text-link" onClick={onNavigateHome}>Return home</button>
        </div>
      </div>
    </div>
  );
}
