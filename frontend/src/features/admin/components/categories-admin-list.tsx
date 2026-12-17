"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Modal } from "@/components/modal";
import type { GlossaryCategory } from "@/lib/types";
import { deleteGlossaryCategoryAction } from "../category-actions";
import { CategoryForm } from "./category-form";

type ActiveModal =
  | { type: "create" }
  | { type: "edit"; category: GlossaryCategory }
  | { type: "delete"; category: GlossaryCategory }
  | null;

interface CategoriesAdminListProps {
  categories: GlossaryCategory[];
  initialCreateOpen?: boolean;
}

const primaryButtonClassName =
  "inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const controlClassName =
  "rounded-md px-1 text-sm underline underline-offset-4 opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function formatTermsCount(count: number): string {
  return count === 1 ? "1 término" : `${count} términos`;
}

export function CategoriesAdminList({
  categories,
  initialCreateOpen = false,
}: CategoriesAdminListProps) {
  const router = useRouter();
  const [modal, setModal] = useState<ActiveModal>(initialCreateOpen ? { type: "create" } : null);
  const [status, setStatus] = useState<string | null>(null);

  function clearCreateParam() {
    if (initialCreateOpen) {
      router.replace("/studio/admin/glossary-categories");
    }
  }

  function closeModal() {
    setModal(null);
    clearCreateParam();
  }

  function completeModal(message: string) {
    setModal(null);
    setStatus(message);
    clearCreateParam();
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="categorias" className="text-lg font-semibold">
          Categorías
        </h2>
        <button
          type="button"
          onClick={() => {
            setStatus(null);
            setModal({ type: "create" });
          }}
          className={primaryButtonClassName}
        >
          Nueva categoría
        </button>
      </div>

      {status ? (
        <p
          role="status"
          className="mt-4 rounded-md border border-success/30 bg-success/10 p-3 text-sm text-success"
        >
          {status}
        </p>
      ) : null}

      {categories.length === 0 ? (
        <p className="mt-4 text-sm opacity-70">Todavía no hay categorías.</p>
      ) : (
        <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
          {categories.map((category) => (
            <li key={category.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <p>
                <span className="font-medium">{category.name}</span>
                <span className="text-sm opacity-60">
                  {" "}
                  · {formatTermsCount(category.termsCount)}
                </span>
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setStatus(null);
                    setModal({ type: "edit", category });
                  }}
                  className={controlClassName}
                >
                  Renombrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatus(null);
                    setModal({ type: "delete", category });
                  }}
                  className={`${controlClassName} text-danger`}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modal?.type === "create" ? (
        <Modal
          title="Nueva categoría"
          description="Las categorías agrupan términos del glosario y permiten filtrarlos."
          onClose={closeModal}
          size="sm"
        >
          <CategoryForm
            key="create-category"
            onCancel={closeModal}
            onSuccess={() => completeModal("Categoría creada.")}
          />
        </Modal>
      ) : null}

      {modal?.type === "edit" ? (
        <Modal
          title="Renombrar categoría"
          description="El nuevo nombre se verá en los términos que usan esta categoría."
          onClose={closeModal}
          size="sm"
        >
          <CategoryForm
            key={`edit-category-${modal.category.id}`}
            category={modal.category}
            onCancel={closeModal}
            onSuccess={() => completeModal("Categoría actualizada.")}
          />
        </Modal>
      ) : null}

      {modal?.type === "delete" ? (
        <ConfirmDialog
          title="¿Eliminar la categoría?"
          description={
            <>
              Se eliminará «{modal.category.name}». Sus{" "}
              {formatTermsCount(modal.category.termsCount)} se mantienen en el glosario, sin
              categoría.
            </>
          }
          confirmLabel="Eliminar"
          pendingLabel="Eliminando..."
          action={deleteGlossaryCategoryAction}
          hiddenFields={{ id: modal.category.id }}
          onClose={closeModal}
          onSuccess={() => completeModal("Categoría eliminada.")}
        />
      ) : null}
    </>
  );
}
