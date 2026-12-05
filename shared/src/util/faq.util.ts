/**
 * Build-time helpers for the FAQ page.
 *
 * Astro components cannot inspect their children; slot content is only available
 * as rendered HTML. The FAQ overview is therefore derived from that HTML:
 * every category serializes its summary into one attribute
 * ({@link FAQ_CATEGORY_ATTRIBUTE}) and every question carries a marker attribute
 * ({@link FAQ_QUESTION_ATTRIBUTE}).
 */

/** Marker attribute on the `<details>` element of every FAQ question. */
export const FAQ_QUESTION_ATTRIBUTE = "data-faq-item";

/** Attribute holding the JSON-serialized {@link FaqCategorySummary} of a FAQ category. */
export const FAQ_CATEGORY_ATTRIBUTE = "data-faq-category";

/** Summary of a FAQ category shown in the topic overview. */
export interface FaqCategorySummary {
  /** Anchor id of the category section. */
  id: string;
  /** Category title. */
  title: string;
  /** Number of questions in the category. */
  count: number;
}

const htmlEntities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

/** Reverts the escaping Astro applies to attribute values. */
function decodeHtmlAttribute(value: string): string {
  return value.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => htmlEntities[entity] ?? entity);
}

/** Counts the FAQ questions contained in rendered HTML. */
export function countFaqQuestions(html: string): number {
  const questionPattern = new RegExp(`<details\\b[^>]*\\s${FAQ_QUESTION_ATTRIBUTE}\\b`, "g");
  return html.match(questionPattern)?.length ?? 0;
}

/** Serializes a category summary for the {@link FAQ_CATEGORY_ATTRIBUTE} attribute. */
export function serializeFaqCategory(summary: FaqCategorySummary): string {
  return JSON.stringify(summary);
}

/** Reads all category summaries from rendered HTML, in document order. */
export function extractFaqCategories(html: string): FaqCategorySummary[] {
  const categoryPattern = new RegExp(`\\s${FAQ_CATEGORY_ATTRIBUTE}="([^"]*)"`, "g");

  return Array.from(
    html.matchAll(categoryPattern),
    ([, value = ""]) => JSON.parse(decodeHtmlAttribute(value)) as FaqCategorySummary,
  );
}
