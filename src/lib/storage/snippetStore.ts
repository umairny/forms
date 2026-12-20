import type { SectionCard } from '../../types/formPack';

export interface SavedCardSnippet {
  id: string;
  name: string;
  builtIn?: boolean;
  card: SectionCard;
}

const SNIPPETS_STORAGE_KEY = 'formforge_saved_snippets_v1';

export const BUILT_IN_SNIPPETS: SavedCardSnippet[] = [
  {
    id: 'snippet-address',
    name: 'Address Block',
    builtIn: true,
    card: {
      id: 'snip_address',
      title: 'Mailing & Service Address',
      variant: 'header_bar_card',
      blocks: [
        {
          type: 'field_grid',
          columns: 2,
          fields: [
            { name: 'street_address', label: 'Street Address', type: 'text' },
            { name: 'apt_suite', label: 'Apt / Suite', type: 'text' },
            { name: 'city_state', label: 'City & State', type: 'text' },
            { name: 'postal_code', label: 'ZIP / Postal Code', type: 'text' },
          ],
        },
      ],
    },
  },
  {
    id: 'snippet-payment-terms',
    name: 'Payment Terms',
    builtIn: true,
    card: {
      id: 'snip_payment',
      title: 'Payment Terms & Schedule',
      variant: 'tinted_callout',
      blocks: [
        {
          type: 'numbered_clauses',
          badgeStyle: 'plain_number',
          items: [
            {
              number: '1',
              title: 'Deposit & Retainer',
              body: 'A 50% deposit is required to reserve dates and begin work. Remaining balance is due upon completion.',
              includeCheckbox: true,
            },
            {
              number: '2',
              title: 'Late Payments',
              body: 'Invoices past 15 days from the due date may incur a 1.5% monthly late fee.',
              includeCheckbox: false,
            },
          ],
        },
      ],
    },
  },
  {
    id: 'snippet-signature',
    name: 'Signature Block',
    builtIn: true,
    card: {
      id: 'snip_signature',
      title: 'Authorization & Signatures',
      variant: 'frameless',
      blocks: [
        {
          type: 'signature_row',
          signers: [
            { label: 'Client Signature', includeDate: true },
            { label: 'Authorized Representative', includeDate: true },
          ],
        },
      ],
    },
  },
];

export function loadSavedSnippets(): SavedCardSnippet[] {
  if (typeof window === 'undefined') return BUILT_IN_SNIPPETS;
  try {
    const raw = window.localStorage.getItem(SNIPPETS_STORAGE_KEY);
    if (!raw) return BUILT_IN_SNIPPETS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return BUILT_IN_SNIPPETS;
    const userSnippets = parsed.filter(
      (item): item is SavedCardSnippet =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as SavedCardSnippet).id === 'string' &&
        typeof (item as SavedCardSnippet).name === 'string' &&
        Boolean((item as SavedCardSnippet).card),
    );
    return [...userSnippets, ...BUILT_IN_SNIPPETS];
  } catch {
    return BUILT_IN_SNIPPETS;
  }
}

export function saveUserSnippet(name: string, card: SectionCard): SavedCardSnippet[] {
  const existing = loadSavedSnippets().filter((s) => !s.builtIn);
  const nextItem: SavedCardSnippet = {
    id: `snippet_${Date.now().toString(36)}`,
    name: name.trim() || card.title?.trim() || 'Saved Card',
    card: structuredClone(card),
  };
  const userList = [nextItem, ...existing].slice(0, 30);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(userList));
    }
  } catch {
    // ignore quota errors for snippets
  }
  return [...userList, ...BUILT_IN_SNIPPETS];
}

export function deleteUserSnippet(snippetId: string): SavedCardSnippet[] {
  const userList = loadSavedSnippets().filter((s) => !s.builtIn && s.id !== snippetId);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(userList));
    }
  } catch {
    // ignore
  }
  return [...userList, ...BUILT_IN_SNIPPETS];
}
