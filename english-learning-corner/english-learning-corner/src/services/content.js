// Nguồn dữ liệu bài học (JSON tĩnh). Sau này có thể đổi sang tải từ Supabase.
import categories from '../data/categories.json';
import vocabulary from '../data/vocabulary.json';
import grammar from '../data/grammar.json';
import questions from '../data/questions.json';

export { categories, vocabulary, grammar, questions };

export const wordsById = Object.fromEntries(vocabulary.map((w) => [w.id, w]));
export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));
export const grammarById = Object.fromEntries(grammar.map((g) => [g.id, g]));

export function wordsOf(categoryId) {
  return vocabulary.filter((w) => w.category === categoryId);
}

export function questionsOfGrammar(grammarId) {
  return questions.filter((q) => q.grammarId === grammarId);
}
