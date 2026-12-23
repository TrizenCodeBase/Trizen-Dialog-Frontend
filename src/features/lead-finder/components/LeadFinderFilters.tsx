import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MAX_LEAD_LIMIT, type LeadSearchFilters } from '@/features/lead-finder/constants';

type LeadFinderFiltersProps = {
  value: LeadSearchFilters;
  onChange: (value: LeadSearchFilters) => void;
  onSearch: () => void;
  isSearching: boolean;
};

export function LeadFinderFilters({
  value,
  onChange,
  onSearch,
  isSearching,
}: LeadFinderFiltersProps) {
  return (
    <form
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(13rem,1.2fr)_minmax(13rem,1fr)_minmax(14rem,1fr)_minmax(8rem,0.6fr)_auto] xl:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="lead-city">City</Label>
        <Input
          id="lead-city"
          required
          autoComplete="address-level2"
          placeholder="Hyderabad, Telangana, India"
          value={value.city}
          onChange={(event) => onChange({ ...value, city: event.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="lead-area">Area / sector (optional)</Label>
        <Input
          id="lead-area"
          autoComplete="address-level3"
          placeholder="Madhapur, Gachibowli"
          value={value.area}
          onChange={(event) => onChange({ ...value, area: event.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="lead-industry">Industry (optional)</Label>
        <Input
          id="lead-industry"
          placeholder="Cafe, salon, gym, clinic…"
          value={value.industry}
          onChange={(event) => onChange({ ...value, industry: event.target.value })}
          aria-describedby="lead-industry-hint"
        />
        <p id="lead-industry-hint" className="text-xs text-muted-foreground">
          Leave blank for all. Separate multiple industries with commas.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="lead-limit">Maximum rows</Label>
        <Input
          id="lead-limit"
          type="number"
          min={1}
          max={MAX_LEAD_LIMIT}
          step={1}
          required
          value={value.limit}
          onChange={(event) => {
            const nextLimit = Number(event.target.value);
            onChange({
              ...value,
              limit: Number.isFinite(nextLimit) ? nextLimit : 1,
            });
          }}
          aria-describedby="lead-limit-hint"
        />
        <p id="lead-limit-hint" className="text-xs text-muted-foreground">
          1–{MAX_LEAD_LIMIT.toLocaleString()}
        </p>
      </div>

      <Button type="submit" disabled={isSearching} className="w-full xl:w-auto">
        <Search />
        {isSearching ? 'Searching…' : 'Find businesses'}
      </Button>
    </form>
  );
}
