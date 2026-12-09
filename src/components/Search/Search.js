import React, { useState } from "react";
import { AsyncPaginate } from "react-select-async-paginate";
import { searchCities } from "../../api";

const Search = ({ onSearchChange }) => {
  const [search, setSearch] = useState(null);

  const handleOnChange = (searchData) => {
    setSearch(searchData);
    if (searchData) onSearchChange(searchData);
  };

  const loadOptions = async (inputValue) => {
    try {
      return { options: await searchCities(inputValue) };
    } catch {
      return { options: [] };
    }
  };

  return (
    <AsyncPaginate
      aria-label="Search for a city"
      className="city-search"
      classNamePrefix="city-select"
      placeholder="Search for a city"
      debounceTimeout={600}
      value={search}
      onChange={handleOnChange}
      loadOptions={loadOptions}
    />
  );
};

export default Search;
