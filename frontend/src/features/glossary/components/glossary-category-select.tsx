import type { GlossaryCategoryRef } from "@/lib/types";

interface GlossaryCategorySelectProps {
  id: string;
  categories: GlossaryCategoryRef[];
  defaultValue?: string;
  error?: string;
  className: string;
}

export function GlossaryCategorySelect({
  id,
  categories,
  defaultValue = "",
  error,
  className,
}: GlossaryCategorySelectProps) {
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        Categoría <span className="font-normal opacity-70">(opcional)</span>
      </label>
      <select
        id={id}
        name="categoryId"
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={className}
      >
        <option value="">Sin categoría</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
