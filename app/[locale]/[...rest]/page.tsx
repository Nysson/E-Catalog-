import { notFound } from 'next/navigation';

/** Til prefiksi ostidagi mavjud boʻlmagan har qanday manzil 404 beradi. */
export default function CatchAllPage() {
  notFound();
}
