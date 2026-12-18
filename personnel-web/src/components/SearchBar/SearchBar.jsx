import SearchIcon from '../Icons/SearchIcon'

// the search box over the lists, filters while typing
export default function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="list-search-bar">
      <div className="search-input-wrapper">
        <SearchIcon className="search-input-icon" />
        <input
          type="text"
          className="search-input"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  )
}
