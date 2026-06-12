const SearchInput = ({ placeholder, value, onChange, className = '' }) => (
  <div className={`relative ${className}`}>
    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
      search
    </span>
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder || 'Search...'}
      className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-body-md"
    />
  </div>
);

export default SearchInput;
