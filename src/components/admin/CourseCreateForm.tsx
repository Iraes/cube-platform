"use client";

import { useActionState } from "react";
import { createCourseAction, type ActionState } from "@/lib/actions/admin";

const INITIAL: ActionState = {};

export function CourseCreateForm() {
  const [state, formAction, pending] = useActionState(createCourseAction, INITIAL);

  return (
    <form action={formAction} className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-1 text-[14px] font-semibold text-text">Новый курс</h2>
      <p className="mb-3 text-[12.5px] text-muted">
        Курс — верхний уровень программы: внутри него блоки, в блоках модули.
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          name="title"
          required
          placeholder="Название, например «React»"
          className="h-9 min-w-56 flex-1 rounded-md border border-border bg-bg px-3 text-[13.5px] text-text outline-none focus:border-accent"
        />
        <input
          name="description"
          placeholder="Короткое описание для карточки (необязательно)"
          className="h-9 min-w-64 flex-[1.5] rounded-md border border-border bg-bg px-3 text-[13.5px] text-text outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-9 rounded-md bg-accent px-4 text-[13.5px] font-semibold text-accent-fg hover:bg-accent-strong disabled:opacity-60"
        >
          {pending ? "Создаём…" : "Создать курс"}
        </button>
      </div>
      {state.ok && <p className="mt-2 text-[13px] text-ok">{state.ok}</p>}
      {state.error && <p className="mt-2 text-[13px] text-err">{state.error}</p>}
    </form>
  );
}
