import { ArrowUpDown, ListFilter } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { ChoiceMenu } from '../../../shared/ui/choice-menu.js';
import type { ChoiceGroup } from '../../../shared/ui/choice-menu.js';
import { KIND_FILTERS, SORT_FIELDS } from '../constants.js';
import type { Arrangement } from '../types.js';

type ArrangeMenusProps = { arrangement: Arrangement };

/** The order of core has no field of its own. */
const USUAL_ORDER = 'usual';

/** Which items to show, and in which order. */
export function ArrangeMenus({
  arrangement: { filter, setFilter, setSort, sort },
}: ArrangeMenusProps): ReactElement {
  const { messages } = useFilegrove();
  const filters: ChoiceGroup = {
    label: messages.filterLabel,
    onChange: (value) => {
      setFilter(KIND_FILTERS.find((name) => name === value) ?? 'all');
    },
    options: KIND_FILTERS.map((value) => ({
      label: messages.filters[value],
      value,
    })),
    value: filter,
  };

  return (
    <>
      <ChoiceMenu
        groups={[filters]}
        icon={ListFilter}
        isActive={filter !== 'all'}
        label={messages.filterLabel}
      />
      <SortMenu setSort={setSort} sort={sort} />
    </>
  );
}

function SortMenu({
  setSort,
  sort,
}: Pick<Arrangement, 'setSort' | 'sort'>): ReactElement {
  const { messages } = useFilegrove();
  const fields: ChoiceGroup = {
    label: messages.sortLabel,
    onChange: (value) => {
      const field = SORT_FIELDS.find((name) => name === value);

      setSort(
        field ? { direction: sort?.direction ?? 'ascending', field } : null,
      );
    },
    options: [
      { label: messages.usualOrder, value: USUAL_ORDER },
      ...SORT_FIELDS.map((value) => ({
        label: value === 'kind' ? messages.type : messages.columns[value],
        value,
      })),
    ],
    value: sort?.field ?? USUAL_ORDER,
  };
  const directions: ChoiceGroup = {
    label: messages.sortDirection,
    onChange: (value) => {
      setSort(
        sort && {
          ...sort,
          direction: value === 'descending' ? 'descending' : 'ascending',
        },
      );
    },
    options: [
      { label: messages.ascending, value: 'ascending' },
      { label: messages.descending, value: 'descending' },
    ],
    value: sort?.direction ?? 'ascending',
  };

  return (
    <ChoiceMenu
      groups={sort ? [fields, directions] : [fields]}
      icon={ArrowUpDown}
      isActive={sort !== null}
      label={messages.sortLabel}
    />
  );
}
