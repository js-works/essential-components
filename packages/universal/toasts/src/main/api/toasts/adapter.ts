import type { ToastType } from "./toast.js";

export type { ToastAdapter, ToastAdapterFactory, ToastAppearance, ToastView };

type ToastAppearance = "light" | "dark" | "solid";

interface ToastView<C> {
  id: number;
  type: ToastType;
  duration: number;
  dismissLabel: string;
  iconMode: "custom" | "default" | "none";
  icon: C | null;
  /** A visually hidden text before the message for screen readers (`"Error: "`); `null` when the title says it. */
  severityLabel: string | null;
  title: C | string | null;
  message: C;
  actions: { label: C | string }[];
  dismissible: boolean;
  appearance: ToastAppearance;
}

interface ToastAdapter<C> {
  render(views: ToastView<C>[]): void;
  destroy?(): void;
}

type ToastAdapterFactory<C> = (context: {
  container: HTMLElement;
  tag: string;
}) => ToastAdapter<C>;
