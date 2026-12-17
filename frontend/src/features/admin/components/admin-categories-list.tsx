"use client";

import { Alert, EmptyState } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Modal } from "@/components/modal";
import type { GlossaryCategory } from "@/lib/types";
import { deleteGlossaryCategoryAction } from "../category-actions";
import { AdminCategoryForm } from "./admin-category-form";

type ActiveModal =
  | { type: "create" }
  | { type: "edit"; category: GlossaryCategory }
  | { type: "delete"; category: GlossaryCategory }
  | null;

interface AdminCategoriesListProps {
  categories: GlossaryCategory[];
  initialCreateOpen?: boolean;
}

function formatTermsCount(count: number): string {
  return count === 1 ? "1 término" : `${count} términos`;
}

export function AdminCategoriesList({
  categories,
  initialCreateOpen = false,
}: AdminCategoriesListProps) {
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
        <Button
          type="button"
          onClick={() => {
            setStatus(null);
            setModal({ type: "create" });
          }}
        >
          Nueva categoría
        </Button>
      </div>

      {status ? (
        <Alert tone="success" className="mt-4">
          {status}
        </Alert>
      ) : null}

      {categories.length === 0 ? (
        <EmptyState className="mt-4" title="Todavía no hay categorías." />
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
                <Button
                  type="button"
                  variant="text"
                  onClick={() => {
                    setStatus(null);
                    setModal({ type: "edit", category });
                  }}
                >
                  Renombrar
                </Button>
                <Button
                  type="button"
                  variant="text"
                  className="text-danger"
                  onClick={() => {
                    setStatus(null);
                    setModal({ type: "delete", category });
                  }}
                >
                  Eliminar
                </Button>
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
          <AdminCategoryForm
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
          <AdminCategoryForm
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
