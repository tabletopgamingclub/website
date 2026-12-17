import Link from "next/link";

import type { GlossaryCategory } from "@/lib/types";

interface GlossarySearchProps {
  categories: GlossaryCategory[];
  query?: string;
  category?: string;
}

const chipClassName =
  "inline-flex min-h-9 items-center rounded-full border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function getFilterHref(query: string | undefined, category: string | undefined): string {
  const params = new URLSearchParams();

  if (query) {
    params.set("q", query);
  }

  if (category) {
    params.set("category", category);
  }

  const search = params.toString();

  return search ? `/glossary?${search}` : "/glossary";
}

export function GlossarySearch({ categories, query, category }: GlossarySearchProps) {
  return (
    <div className="flex flex-col gap-4">
      <form action="/glossary" role="search" className="flex flex-wrap gap-3">
        <label htmlFor="glossary-query" className="sr-only">
          Buscar en el glosario
        </label>
        <input
          id="glossary-query"
          name="q"
          type="search"
          maxLength={100}
          defaultValue={query ?? ""}
          placeholder="Buscar un término o una palabra de la definición"
          className="min-w-0 flex-1 rounded-md border border-border-strong bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
        />
        {category ? <input type="hidden" name="category" value={category} /> : null}
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Buscar
        </button>
        {query || category ? (
          <Link
            href="/glossary"
            className="self-center text-sm underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            Limpiar
          </Link>
        ) : null}
      </form>

      {categories.length > 0 ? (
        <nav aria-label="Filtrar por categoría">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href={getFilterHref(query, undefined)}
                aria-current={category ? undefined : "page"}
                className={`${chipClassName} ${
                  category
                    ? "border-border-strong hover:bg-muted"
                    : "border-primary bg-primary text-primary-foreground"
                }`}
              >
                Todas
              </Link>
            </li>
            {categories.map((item) => {
              const isCurrent = item.slug === category;

              return (
                <li key={item.id}>
                  <Link
                    href={getFilterHref(query, item.slug)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`${chipClassName} ${
                      isCurrent
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border-strong hover:bg-muted"
                    }`}
                  >
                    {item.name}
                    <span className="ml-1.5 opacity-70">{item.termsCount}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
