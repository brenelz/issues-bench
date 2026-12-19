import { useNavigate, useSearchParams } from '@solidjs/router';
import { filterHref, parseFilter } from '@issues/shared/filter';

export default function SearchBox() {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  return (
    <input
      class="search"
      type="search"
      placeholder="Search titles"
      aria-label="Search titles"
      defaultValue={parseFilter(search).q}
      onInput={(event) => {
        const q = event.currentTarget.value;
        navigate(filterHref(parseFilter(search), { q }), { replace: true, scroll: false });
      }}
    />
  );
}
