"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { ExternalLink } from "@/components/external-link";
import { Modal } from "@/components/modal";
import type { GlossaryCategoryRef, GlossaryTerm } from "@/lib/types";
import { deleteGlossaryTermAction } from "../glossary-actions";
import { GlossaryTermForm } from "./glossary-term-form";

type ActiveModal =
  | { type: "create" }
  | { type: "edit"; term: GlossaryTerm }
  | { type: "delete"; term: GlossaryTerm }
  | null;

interface GlossaryAdminListProps {
  terms: GlossaryTerm[];
  categories: GlossaryCategoryRef[];
  initialCreateOpen?: boolean;
}

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

const primaryButtonClassName =
  "inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const controlClassName =
  "rounded-md px-1 text-sm underline underline-offset-4 opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function GlossaryAdminList({
  terms,
  categories,
  initialCreateOpen = false,
}: GlossaryAdminListProps) {
  const router = useRouter();
  const [modal, setModal] = useState<ActiveModal>(initialCreateOpen ? { type: "create" } : null);
  const [status, setStatus] = useState<string | null>(null);

  function clearCreateParam() {
    if (initialCreateOpen) {
      router.replace("/studio/admin/glossary");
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
        <h2 id="terminos" className="text-lg font-semibold">
          Términos del glosario
        </h2>
        <button
          type="button"
          onClick={() => {
            setStatus(null);
            setModal({ type: "create" });
          }}
          className={primaryButtonClassName}
        >
          Agregar término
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

      {terms.length === 0 ? (
        <p className="mt-4 text-sm opacity-70">Todavía no hay términos en el glosario.</p>
      ) : (
        <ol className="mt-4 flex flex-col gap-4">
          {terms.map((term) => (
            <li key={term.id}>
              <article id={term.slug} className="scroll-mt-24 rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold">
                    <a
                      href={`/glossary#${term.slug}`}
                      className="rounded-md underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {term.term}
                    </a>
                  </h3>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setStatus(null);
                        setModal({ type: "edit", term });
                      }}
                      className={controlClassName}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStatus(null);
                        setModal({ type: "delete", term });
                      }}
                      className={`${controlClassName} text-danger`}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-line opacity-80">
                  {term.definition}
                </p>
                {term.externalUrl ? (
                  <ExternalLink href={term.externalUrl} className="mt-2" />
                ) : null}
                <p className="mt-3 text-xs opacity-60">
                  {term.category ? `${term.category.name} · ` : ""}
                  Agregado el {dateFormatter.format(new Date(term.createdAt))}
                </p>
              </article>
            </li>
          ))}
        </ol>
      )}

      {modal?.type === "create" ? (
        <Modal
          title="Agregar término"
          description="Completá los datos para sumar un término nuevo al glosario del club."
          onClose={closeModal}
          size="md"
        >
          <GlossaryTermForm
            key="create-term"
            categories={categories}
            onCancel={closeModal}
            onSuccess={() => completeModal("Término agregado al glosario.")}
          />
        </Modal>
      ) : null}

      {modal?.type === "edit" ? (
        <Modal
          title="Editar término"
          description="Modificá los datos del término en el glosario."
          onClose={closeModal}
          size="md"
        >
          <GlossaryTermForm
            key={`edit-term-${modal.term.id}`}
            term={modal.term}
            categories={categories}
            onCancel={closeModal}
            onSuccess={() => completeModal("Término actualizado.")}
          />
        </Modal>
      ) : null}

      {modal?.type === "delete" ? (
        <ConfirmDialog
          title="¿Eliminar el término?"
          description={
            <>
              Se eliminará «{modal.term.term}» del glosario. Esta acción no se puede deshacer y el
              enlace directo dejará de funcionar.
            </>
          }
          confirmLabel="Eliminar"
          pendingLabel="Eliminando..."
          action={deleteGlossaryTermAction}
          hiddenFields={{ id: modal.term.id }}
          onClose={closeModal}
          onSuccess={() => completeModal("Término eliminado.")}
        />
      ) : null}
    </>
  );
}
